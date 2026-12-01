#!/usr/bin/env node
/**
 * SEINSEG — preparación de recursos cinematográficos.
 *
 * Toma los masters de Higgsfield (o cualquier video/imagen) desde
 *   media-src/cinematic/<id>.(mp4|mov|webm|mkv|png|jpg|jpeg|webp)
 * y genera en public/cinematic/:
 *   <id>.mp4                         video H.264 de escritorio (GOP corto, sin audio, faststart)
 *   mobile/<id>.mp4                  video recortado 3:4 para móvil
 *   frames/<id>/desktop/0001.webp…   secuencia WebP de escritorio (canvas)
 *   frames/<id>/mobile/0001.webp…    secuencia WebP móvil (recorte 3:4)
 *   posters/<id>.webp                primer cuadro / imagen fija (escritorio)
 *   posters/<id>-mobile.webp         primer cuadro / imagen fija (móvil)
 *   manifest.json                    inventario leído por el motor
 *
 * Los IDs, puntos focales y calidades están en src/config/cinematic-assets.json.
 *
 * Uso:
 *   npm run cinematic:prepare                  # procesa todo lo que cambió
 *   npm run cinematic:prepare -- --only=03-qr-access
 *   npm run cinematic:prepare -- --force       # reprocesa aunque no haya cambios
 *   npm run cinematic:prepare -- --no-frames   # solo videos y posters
 *   npm run cinematic:prepare -- --no-video    # solo secuencias y posters
 *   npm run cinematic:manifest                 # solo regenera manifest.json
 *   SRC=/ruta/a/masters npm run cinematic:prepare
 *
 * Requiere ffmpeg y ffprobe en el PATH.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(fs.readFileSync(path.join(root, "src/config/cinematic-assets.json"), "utf8"));
const args = new Set(process.argv.slice(2));
const opt = (name) => [...args].find((a) => a.startsWith(`--${name}=`))?.split("=")[1];

const SRC = path.resolve(process.env.SRC || path.join(root, "media-src/cinematic"));
const OUT = path.join(root, "public/cinematic");
const PUBLIC_BASE = "/cinematic";
const VIDEO_EXT = [".mp4", ".mov", ".webm", ".mkv", ".m4v"];
const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".webp"];
const PAD = 4;

const manifestOnly = args.has("--manifest-only");
const force = args.has("--force");
const noFrames = args.has("--no-frames");
const noVideo = args.has("--no-video");
const only = opt("only");

function have(bin) {
  return spawnSync(bin, ["-version"], { stdio: "ignore" }).status === 0;
}

function ffmpeg(argv) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...argv], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`ffmpeg falló: ffmpeg ${argv.join(" ")}`);
}

function probe(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height:format=duration",
    "-of", "json", file,
  ]).toString();
  const j = JSON.parse(out);
  const s = j.streams?.[0] ?? {};
  return { width: s.width, height: s.height, duration: Number(j.format?.duration) || 0 };
}

function findSource(id) {
  for (const ext of [...VIDEO_EXT, ...IMAGE_EXT]) {
    const f = path.join(SRC, id + ext);
    if (fs.existsSync(f)) return { file: f, kind: VIDEO_EXT.includes(ext) ? "video" : "still" };
  }
  return null;
}

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}

function mkdirp(p) {
  fs.mkdirSync(p, { recursive: true });
}

function fingerprint(file, scene) {
  const st = fs.statSync(file);
  return createHash("sha1")
    .update(`${st.size}:${st.mtimeMs}:${JSON.stringify(scene)}:${JSON.stringify(config.output)}:${noFrames}:${noVideo}`)
    .digest("hex")
    .slice(0, 12);
}

/** Filtro de recorte 3:4 centrado en el punto focal horizontal. */
function mobileCrop(scene, aspect = config.output.mobile.aspect) {
  const [aw, ah] = aspect.split(":").map(Number);
  const fx = scene.focalX ?? 0.5;
  // Si la fuente ya es vertical, no se recorta horizontalmente.
  return `crop='min(iw,ih*${aw}/${ah})':ih:'(iw-min(iw,ih*${aw}/${ah}))*${fx}':0`;
}

function processScene(scene) {
  const src = findSource(scene.id);
  if (!src) {
    console.log(`  · ${scene.id}: sin master en ${path.relative(root, SRC)} (se usará placeholder)`);
    return;
  }
  const stamp = path.join(root, "media-src", ".stamps", `${scene.id}.txt`);
  const fp = fingerprint(src.file, scene);
  if (!force && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === fp) {
    console.log(`  ✓ ${scene.id}: sin cambios`);
    return;
  }
  console.log(`  ▶ ${scene.id} (${src.kind}) ← ${path.relative(root, src.file)}`);
  const { desktop: D, mobile: M } = config.output;
  const crop = mobileCrop(scene);

  // Limpia salidas previas de esta escena.
  rmrf(path.join(OUT, `${scene.id}.mp4`));
  rmrf(path.join(OUT, "mobile", `${scene.id}.mp4`));
  rmrf(path.join(OUT, "frames", scene.id));
  mkdirp(path.join(OUT, "posters"));

  // Posters (siempre).
  const posterInput = src.kind === "video" ? ["-ss", "0", "-i", src.file, "-frames:v", "1"] : ["-i", src.file, "-frames:v", "1"];
  ffmpeg([...posterInput, "-vf", "scale='min(1920,iw)':-2", "-c:v", "libwebp", "-quality", "82", path.join(OUT, "posters", `${scene.id}.webp`)]);
  ffmpeg([...posterInput, "-vf", `${crop},scale='min(${M.width + 132},iw)':-2`, "-c:v", "libwebp", "-quality", "80", path.join(OUT, "posters", `${scene.id}-mobile.webp`)]);

  if (src.kind === "video") {
    if (!noVideo) {
      mkdirp(path.join(OUT, "mobile"));
      // GOP corto (keyframe cada 6 cuadros) => búsqueda precisa al hacer scrub.
      const common = ["-an", "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", "6", "-keyint_min", "6", "-sc_threshold", "0", "-movflags", "+faststart"];
      ffmpeg(["-i", src.file, "-vf", `scale='min(${D.videoWidth},iw)':-2`, "-crf", String(D.videoCrf), ...common, path.join(OUT, `${scene.id}.mp4`)]);
      ffmpeg(["-i", src.file, "-vf", `${crop},scale=${M.videoWidth}:-2`, "-crf", String(M.videoCrf), ...common, path.join(OUT, "mobile", `${scene.id}.mp4`)]);
    }
    if (!noFrames) {
      const dDir = path.join(OUT, "frames", scene.id, "desktop");
      const mDir = path.join(OUT, "frames", scene.id, "mobile");
      mkdirp(dDir);
      mkdirp(mDir);
      ffmpeg(["-i", src.file, "-vf", `fps=${D.fps},scale=${D.width}:-2`, "-c:v", "libwebp", "-quality", String(D.webpQuality), "-compression_level", "5", path.join(dDir, `%0${PAD}d.webp`)]);
      ffmpeg(["-i", src.file, "-vf", `fps=${M.fps},${crop},scale=${M.width}:-2`, "-c:v", "libwebp", "-quality", String(M.webpQuality), "-compression_level", "5", path.join(mDir, `%0${PAD}d.webp`)]);
    }
  }

  mkdirp(path.dirname(stamp));
  fs.writeFileSync(stamp, fp);
}

/** Construye manifest.json a partir de lo que existe en public/cinematic. */
function buildManifest() {
  const scenes = {};
  const hash = createHash("sha1");
  for (const scene of config.scenes) {
    const id = scene.id;
    const entry = { id, kind: "still" };
    const poster = path.join(OUT, "posters", `${id}.webp`);
    const posterM = path.join(OUT, "posters", `${id}-mobile.webp`);
    if (fs.existsSync(poster)) {
      const p = probe(poster);
      entry.poster = { desktop: `${PUBLIC_BASE}/posters/${id}.webp`, width: p.width, height: p.height };
      if (fs.existsSync(posterM)) entry.poster.mobile = `${PUBLIC_BASE}/posters/${id}-mobile.webp`;
      hash.update(String(fs.statSync(poster).mtimeMs));
    }
    const vD = path.join(OUT, `${id}.mp4`);
    const vM = path.join(OUT, "mobile", `${id}.mp4`);
    if (fs.existsSync(vD)) {
      const p = probe(vD);
      entry.kind = "video";
      entry.video = { desktop: { src: `${PUBLIC_BASE}/${id}.mp4`, width: p.width, height: p.height, duration: p.duration } };
      if (fs.existsSync(vM)) {
        const q = probe(vM);
        entry.video.mobile = { src: `${PUBLIC_BASE}/mobile/${id}.mp4`, width: q.width, height: q.height, duration: q.duration };
      }
      hash.update(String(fs.statSync(vD).mtimeMs));
    }
    for (const variant of ["desktop", "mobile"]) {
      const dir = path.join(OUT, "frames", id, variant);
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir).filter((f) => f.endsWith(".webp")).sort();
      if (!files.length) continue;
      const p = probe(path.join(dir, files[0]));
      const fps = variant === "desktop" ? config.output.desktop.fps : config.output.mobile.fps;
      entry.kind = "video";
      entry.sequence ??= {};
      entry.sequence[variant] = {
        pattern: `${PUBLIC_BASE}/frames/${id}/${variant}/{frame}.webp`,
        count: files.length,
        pad: PAD,
        fps,
        width: p.width,
        height: p.height,
      };
      hash.update(`${variant}:${files.length}:${fs.statSync(path.join(dir, files[0])).mtimeMs}`);
    }
    if (entry.sequence && !entry.sequence.desktop) {
      entry.sequence.desktop = entry.sequence.mobile;
    }
    if (entry.poster || entry.video || entry.sequence) scenes[id] = entry;
  }
  const manifest = { version: hash.digest("hex").slice(0, 10), generatedAt: new Date().toISOString(), scenes };
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  return manifest;
}

function main() {
  if (!have("ffprobe") || (!manifestOnly && !have("ffmpeg"))) {
    console.error("✗ Se requiere ffmpeg/ffprobe en el PATH (https://ffmpeg.org/download.html).");
    process.exit(1);
  }
  mkdirp(OUT);
  if (!manifestOnly) {
    console.log(`SEINSEG · preparando escenas desde ${path.relative(root, SRC) || SRC}`);
    for (const scene of config.scenes) {
      if (only && scene.id !== only) continue;
      processScene(scene);
    }
  }
  const m = buildManifest();
  const summary = config.scenes.map((s) => {
    const e = m.scenes[s.id];
    if (!e) return `  ${s.id}: placeholder`;
    const parts = [e.sequence ? `secuencia ${e.sequence.desktop.count}f` : null, e.video ? `video ${e.video.desktop.duration.toFixed(1)}s` : null, e.poster ? "poster" : null].filter(Boolean);
    return `  ${s.id}: ${parts.join(" + ")}`;
  });
  console.log(`\nmanifest.json (v${m.version})\n${summary.join("\n")}`);
}

main();
