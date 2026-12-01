import { CinematicExperience } from "@/components/cinematic/CinematicExperience";
import { About } from "@/components/sections/About";
import { SeinsegHomeShowcase } from "@/components/sections/SeinsegHomeShowcase";
import { ServicesEditorial } from "@/components/sections/ServicesEditorial";
import { Contact } from "@/components/sections/Contact";
import { readManifest } from "@/lib/manifest.server";

export default function HomePage() {
  const manifest = readManifest();
  const showBadges =
    process.env.NEXT_PUBLIC_SHOW_ASSET_BADGES === "true" ||
    (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_SHOW_ASSET_BADGES !== "false");
  return (
    <>
      <h1 className="sr-only">SEINSEG — Seguridad residencial y corporativa en Honduras</h1>
      <CinematicExperience manifest={manifest} showBadges={showBadges} />
      <About />
      <SeinsegHomeShowcase />
      <ServicesEditorial />
      <Contact />
    </>
  );
}
