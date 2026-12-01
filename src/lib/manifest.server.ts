import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { CinematicManifest } from "./cinematic/manifest";

/** Lee public/cinematic/manifest.json en el build (generado por cinematic:prepare). */
export function readManifest(): CinematicManifest {
  try {
    const file = path.join(process.cwd(), "public", "cinematic", "manifest.json");
    return JSON.parse(fs.readFileSync(file, "utf8")) as CinematicManifest;
  } catch {
    return { version: "0", generatedAt: "", scenes: {} };
  }
}
