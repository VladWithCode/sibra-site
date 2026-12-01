import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Compass } from "lucide-react";
import { getProjectsOpts } from "@/queries/projects";
import { SitePage } from "@/components/site/SitePage";
import { PageHero, SectionTitle } from "@/components/site/PageHero";
import { ProjectCard } from "@/components/site/ProjectCard";
import { PropertyCardSkeleton } from "@/components/site/PropertyCard";
import { Reveal } from "@/components/site/ui";
import { ClosingBand } from "@/components/site/ClosingBand";

export const Route = createFileRoute("/_public/proyectos/")({
    component: ProjectsPage,
    head: () => ({
        meta: [{ title: "Terrenos y proyectos | Sibra Inmobiliaria" }],
        links: [{ rel: "preload", href: "/proyectos.jpg", as: "image", fetchPriority: "high" }],
    }),
    loader: ({ context }) => {
        context.queryClient.prefetchQuery(getProjectsOpts);
    },
});

function ProjectsPage() {
    const { data, isPending, isError } = useQuery(getProjectsOpts);
    const projects = data?.projects ?? [];

    return (
        <SitePage hero>
            <PageHero
                variant="photo"
                image="/proyectos.jpg"
                eyebrow="Terrenos y proyectos"
                title="Construyendo el futuro de tu patrimonio."
                sub="Desarrollos y comunidades planificadas en las zonas de mayor proyección de la ciudad."
            />

            <section className="bg-canvas py-20 sm:py-28">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <Reveal>
                        <SectionTitle
                            eyebrow="Desarrollos"
                            title="Proyectos destacados"
                            sub="Adquisiciones estratégicas de terrenos y comunidades planificadas en curso."
                        />
                    </Reveal>
                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                        {isPending
                            ? Array.from({ length: 3 }, (_, i) => (
                                  <PropertyCardSkeleton key={i} />
                              ))
                            : projects.map((p, i) => (
                                  <Reveal
                                      key={p.id}
                                      delay={Math.min(i, 3) * 0.06}
                                      className="h-full"
                                  >
                                      <ProjectCard project={p} priority={i < 3} />
                                  </Reveal>
                              ))}
                        <Reveal className="sm:col-span-2 lg:col-span-3">
                            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-strong px-6 py-12 text-center">
                                <span className="grid size-12 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                                    <Compass className="size-6" />
                                </span>
                                <h3 className="text-xl font-bold">
                                    {isError
                                        ? "No pudimos cargar los proyectos"
                                        : "Próximos desarrollos"}
                                </h3>
                                <p className="max-w-md text-[0.9375rem] text-ink-2">
                                    {isError
                                        ? "Revisa tu conexión e inténtalo de nuevo en unos momentos."
                                        : "Estamos trabajando en nuevos proyectos. Pronto tendremos más ofertas para ti."}
                                </p>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>

            <ClosingBand
                title="¿Quieres invertir en terreno?"
                body="Un asesor te explica la disponibilidad, los precios y las formas de pago de cada desarrollo."
                cta={{ to: "/contacto", label: "Hablar con un asesor" }}
            />
        </SitePage>
    );
}
