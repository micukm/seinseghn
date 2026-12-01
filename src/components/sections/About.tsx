import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";

const pillars = [
  {
    title: "Personas",
    text: "Guardias de seguridad profesionales, con presencia, disciplina y trato respetuoso hacia residentes, colaboradores y visitantes.",
  },
  {
    title: "Tecnología",
    text: "Control de accesos, barreras vehiculares, cámaras CCTV, grabación DVR/NVR y nuestra app SEINSEG HOME, integrados en una sola solución.",
  },
  {
    title: "Compromiso",
    text: "Diseñamos cada servicio según el lugar, su gente y su operación, y lo acompañamos de cerca.",
  },
];

export function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="relative scroll-mt-[var(--nav-h)] overflow-hidden bg-navy-950 py-28 md:py-40">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-7">
          <p data-reveal className="eyebrow mb-8">Nosotros</p>
          <h2 id="nosotros-title" data-reveal className="text-display-md font-semibold text-white">
            Somos SEINSEG, una empresa hondureña de seguridad que integra{" "}
            <span className="font-serif font-normal italic text-sun-soft">personas y tecnología</span> para proteger hogares,
            comunidades y empresas.
          </h2>
          <p data-reveal className="mt-8 max-w-2xl text-lg leading-relaxed text-white/70">
            Desde Tegucigalpa brindamos seguridad residencial y corporativa con guardias de seguridad profesionales y soluciones
            tecnológicas de control de accesos, videovigilancia y monitoreo. Nuestro propósito es simple: que nuestros clientes vivan y
            trabajen con tranquilidad.
          </p>
        </Reveal>

        <Reveal className="relative lg:col-span-5" y={60}>
          <div data-reveal className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image
              src="/media/services/guardias-de-seguridad.webp"
              alt="Guardia de seguridad de SEINSEG con uniforme institucional al amanecer."
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[68%_40%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
          </div>
        </Reveal>
      </div>

      <Reveal as="ul" className="container-x mt-24 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-3">
        {pillars.map((p, i) => (
          <li key={p.title} data-reveal className="bg-navy-950 p-8 md:p-10">
            <span className="font-mono text-xs text-sun">0{i + 1}</span>
            <h3 className="mt-6 text-2xl font-semibold">{p.title}</h3>
            <p className="mt-4 leading-relaxed text-white/65">{p.text}</p>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
