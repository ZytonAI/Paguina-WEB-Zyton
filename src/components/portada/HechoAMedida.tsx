import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Reveal from "../Reveal";

// La oferta de valor: si al CRM le falta algo que tu empresa necesita, se
// construye sin costo adicional. Va en la portada, en /precios y en la FAQ:
// si cambia la promesa, cambia en los tres sitios.
const pasos = [
  {
    numero: "1",
    titulo: "Nos cuentas qué te falta",
    texto: "Un campo, un reporte, un paso de tu proceso que el CRM todavía no tiene.",
  },
  {
    numero: "2",
    titulo: "Lo diseñamos contigo",
    texto: "Lo armamos con tu forma de trabajar, no con la de otra empresa.",
  },
  {
    numero: "3",
    titulo: "Lo usas en tu CRM",
    texto: "Dentro del mismo sistema y sin costo adicional: va incluido en tu plan.",
  },
];

export default function HechoAMedida() {
  return (
    <section className="pb-24 sm:pb-32">
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-16">
        <Reveal variant="panel">
          <div className="relative overflow-hidden rounded-[2rem] bg-surface px-7 py-14 sm:px-12 sm:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.25em] text-accent-strong">
                  Hecho a tu medida
                </p>
                <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                  ¿Te falta algo? Lo construimos para tu empresa, sin costo adicional
                </h2>
                <p className="mt-5 max-w-xl leading-relaxed text-muted">
                  Si tu negocio necesita una función que el CRM todavía no tiene,
                  la desarrollamos para ti. No pagas extra por ella.
                </p>
              </div>

              {/* La mascota con la llave inglesa: está construyendo. */}
              <div className="relative mx-auto w-32 sm:w-40">
                <div aria-hidden className="absolute inset-x-4 bottom-4 top-10 rounded-full bg-accent/25 blur-2xl" />
                <Image
                  src="/mascota/mascota-herramientas.webp"
                  alt="La mascota de Zyton Platform construyendo con una llave inglesa"
                  width={640}
                  height={850}
                  className="animate-float relative h-auto w-full drop-shadow-[0_18px_24px_rgba(10,15,26,0.2)]"
                />
              </div>
            </div>

            <ol className="mt-12 grid gap-8 sm:grid-cols-3">
              {pasos.map((p) => (
                <li key={p.numero}>
                  <span className="flex size-9 items-center justify-center rounded-full bg-accent-strong text-sm font-semibold text-white">
                    {p.numero}
                  </span>
                  <h3 className="mt-4 font-semibold">{p.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.texto}</p>
                </li>
              ))}
            </ol>

            <div className="mt-12 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contacto"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent-strong px-7 py-3.5 font-medium text-white transition-colors hover:bg-[#0f4fb8]"
              >
                Cuéntanos qué necesitas
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/precios"
                className="inline-flex items-center justify-center rounded-full border border-border bg-background px-7 py-3.5 font-medium transition-colors hover:border-accent-strong hover:text-accent-strong"
              >
                Prueba Pro gratis 7 días
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
