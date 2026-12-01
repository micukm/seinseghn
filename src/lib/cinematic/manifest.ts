/**
 * Manifest generado por scripts/prepare-cinematic.mjs.
 * Describe qué recursos existen para cada escena. Si una escena no aparece,
 * el motor usa un placeholder de desarrollo claramente etiquetado.
 */

export type MediaSize = { width: number; height: number };

export type VideoVariant = MediaSize & { src: string; duration: number };

export type SequenceVariant = MediaSize & {
  /** Patrón con {frame} (número con ceros a la izquierda, `pad` dígitos). */
  pattern: string;
  count: number;
  pad: number;
  fps: number;
};

export type ManifestScene = {
  id: string;
  kind: "video" | "still";
  poster?: { desktop: string; mobile?: string } & MediaSize;
  video?: { desktop: VideoVariant; mobile?: VideoVariant };
  sequence?: { desktop: SequenceVariant; mobile?: SequenceVariant };
};

export type CinematicManifest = {
  version: string;
  generatedAt: string;
  scenes: Record<string, ManifestScene>;
};

const EMPTY: CinematicManifest = { version: "0", generatedAt: "", scenes: {} };

export async function loadManifest(url: string): Promise<CinematicManifest> {
  try {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) return EMPTY;
    const data = (await res.json()) as CinematicManifest;
    return data && data.scenes ? data : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function withVersion(src: string, version: string) {
  return version && version !== "0" ? `${src}${src.includes("?") ? "&" : "?"}v=${version}` : src;
}

export function frameUrl(seq: SequenceVariant, frame: number, version: string) {
  const n = String(frame + 1).padStart(seq.pad, "0");
  return withVersion(seq.pattern.replace("{frame}", n), version);
}
