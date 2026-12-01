import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./ui";

/** Last section of a secondary page: one sentence and one way forward. */
export function ClosingBand({
    title,
    body,
    cta,
}: {
    title: string;
    body?: string;
    cta: {
        to: "/propiedades" | "/contacto" | "/proyectos" | "/vende-tu-casa" | "/blog";
        label: string;
    };
}) {
    return (
        <section className="bg-sbr-navy">
            <Reveal className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-extrabold text-white">{title}</h2>
                    {body && <p className="mt-2 max-w-xl text-white/75">{body}</p>}
                </div>
                <Link to={cta.to} className="btn btn-green shrink-0">
                    {cta.label} <ArrowRight className="size-4" />
                </Link>
            </Reveal>
        </section>
    );
}
