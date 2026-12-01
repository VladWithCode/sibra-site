import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

/** In-article call to action, placed where authors write [[cta-contacto]]. */
export function BlogCta() {
    return (
        <aside className="not-prose relative isolate my-10 overflow-hidden rounded-xl bg-sbr-navy px-6 py-7 text-white sm:px-8">
            <div className="pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-sbr-blue-light/30 blur-3xl" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sbr-green">
                Sibra Inmobiliaria
            </p>
            <p className="font-display mt-2 text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
                ¿Te interesa comprar, vender o invertir?
            </p>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/75">
                Agenda una asesoría con Sibra y encuentra la propiedad ideal para ti.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
                <Link to="/contacto" className="btn btn-green no-underline">
                    Contactar a un agente <ArrowRight className="size-4" />
                </Link>
                <Link to="/propiedades" className="btn btn-glass no-underline">
                    Ver propiedades
                </Link>
            </div>
        </aside>
    );
}
