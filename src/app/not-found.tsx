import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-6 text-display-md font-semibold">Esta página no existe.</h1>
      <Link href="/" className="btn-primary mt-10">Volver al inicio</Link>
    </section>
  );
}
