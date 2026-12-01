import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SitePage } from "./SitePage";
import { PageHero } from "./PageHero";

const DOCS = [
    { to: "/terminos-y-condiciones", label: "Términos y condiciones" },
    { to: "/politica-de-privacidad", label: "Política de privacidad" },
] as const;

/** Shell for legal documents: light header, one readable column, sibling links. */
export function LegalPage({
    title,
    intro,
    current,
    children,
}: {
    title: string;
    intro?: string;
    current: (typeof DOCS)[number]["to"];
    children: ReactNode;
}) {
    return (
        <SitePage hero={false} className="pb-24">
            <PageHero variant="plain" eyebrow="Legal" title={title} sub={intro} />
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
                    <article className="prose-site rounded-xl bg-white p-6 ring-1 ring-line/70 sm:p-10">
                        {children}
                    </article>
                    <nav aria-label="Documentos legales" className="lg:pt-2">
                        <div className="lg:sticky lg:top-28">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">
                                Documentos
                            </p>
                            <ul className="mt-3 space-y-1">
                                {DOCS.map((d) => (
                                    <li key={d.to}>
                                        <Link
                                            to={d.to}
                                            aria-current={d.to === current ? "page" : undefined}
                                            className={`pressable block rounded-lg px-3 py-2 text-sm font-medium ${
                                                d.to === current
                                                    ? "bg-sbr-blue-50 text-sbr-blue"
                                                    : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink"
                                            }`}
                                        >
                                            {d.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-6 text-sm text-ink-3">
                                ¿Dudas? Escríbenos a{" "}
                                <a
                                    href="mailto:sibramx.business@gmail.com"
                                    className="font-medium text-sbr-blue hover:underline"
                                >
                                    sibramx.business@gmail.com
                                </a>
                            </p>
                        </div>
                    </nav>
                </div>
            </div>
        </SitePage>
    );
}
