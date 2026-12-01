import { createFileRoute } from "@tanstack/react-router";
import { Building2, Landmark, ShieldCheck } from "lucide-react";
import { waLink } from "@/lib/siteFormat";
import { SitePage } from "@/components/site/SitePage";
import { PageHero, SectionTitle } from "@/components/site/PageHero";
import { LeadForm, sendContactRequest } from "@/components/site/LeadForm";
import { Reveal } from "@/components/site/ui";
import { ClosingBand } from "@/components/site/ClosingBand";

export const Route = createFileRoute("/_public/precalificaciones")({
    component: PrequalifyPage,
    head: () => ({
        meta: [{ title: "Precalificaciones | Sibra Inmobiliaria" }],
        links: [
            {
                rel: "preload",
                href: "/agent_showcase_4.webp",
                as: "image",
                fetchPriority: "high",
            },
        ],
    }),
});

const CREDITS = [
    {
        icon: Building2,
        title: "Infonavit",
        body: "Revisamos tus puntos y el monto al que tienes acceso para que sepas qué casa puedes comprar.",
    },
    {
        icon: ShieldCheck,
        title: "Fovissste",
        body: "Si trabajas en el sector público, te orientamos en cada requisito de tu crédito.",
    },
    {
        icon: Landmark,
        title: "Crédito bancario",
        body: "Comparamos opciones para que elijas el financiamiento que mejor se ajusta a ti.",
    },
];

function PrequalifyPage() {
    return (
        <SitePage hero>
            <PageHero
                variant="photo"
                image="/agent_showcase_4.webp"
                eyebrow="Precalificaciones"
                title={
                    <>
                        Cuéntanos sobre tu <span className="text-sbr-green">expectativa.</span>
                    </>
                }
                sub="Nuestro equipo está listo para apoyarte en el proceso de precalificación, sin costo."
                aside={
                    <LeadForm
                        title="Precalifícate gratis"
                        description="Déjanos tus datos y un asesor te explicará tus opciones."
                        submitLabel="Enviar datos"
                        send={sendContactRequest("precalificacion")}
                        fallback={(d) =>
                            waLink(
                                "6181941145",
                                `Hola, soy ${d.name}. Me gustaría precalificarme para un crédito. Mi teléfono: ${d.phone}.`,
                            )
                        }
                    />
                }
            />

            <section className="bg-white py-20 sm:py-28">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <Reveal>
                        <SectionTitle
                            eyebrow="Financiamiento"
                            title="Te asesoramos para financiar tu casa"
                            sub="Trabajamos con los principales esquemas de crédito en México."
                        />
                    </Reveal>
                    <div className="mt-12 grid gap-4 md:grid-cols-3">
                        {CREDITS.map((c, i) => {
                            const Icon = c.icon;
                            return (
                                <Reveal key={c.title} delay={i * 0.06} className="h-full">
                                    <article className="flex h-full flex-col rounded-xl bg-canvas p-6 ring-1 ring-line/70">
                                        <span className="grid size-12 place-items-center rounded-2xl bg-white text-sbr-blue shadow-sm">
                                            <Icon className="size-6" />
                                        </span>
                                        <h3 className="mt-6 text-xl font-bold">{c.title}</h3>
                                        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
                                            {c.body}
                                        </p>
                                    </article>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            <ClosingBand
                title="¿Ya sabes lo que buscas?"
                body="Explora las propiedades disponibles y agenda una visita con un asesor."
                cta={{ to: "/propiedades", label: "Ver propiedades" }}
            />
        </SitePage>
    );
}
