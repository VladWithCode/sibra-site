import { Link, createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRight, Heart } from "lucide-react";
import { useSavedPropertiesStore } from "@/hooks/useSavedProperties";
import { getPropertyFilteredListingOpts } from "@/queries/properties";
import { SitePage } from "@/components/site/SitePage";
import { PageHero } from "@/components/site/PageHero";
import { PropertyCard, PropertyCardSkeleton } from "@/components/site/PropertyCard";
import { ProjectCard } from "@/components/site/ProjectCard";

export const Route = createFileRoute("/_public/favoritos")({
    component: SavedPage,
    head: () => ({ meta: [{ title: "Guardadas | Sibra Inmobiliaria" }] }),
});

function SavedPage() {
    const ids = useSavedPropertiesStore((s) => s.savedPropertyIDs);
    const projects = useSavedPropertiesStore((s) => s.savedProjects);
    // Without saved ids there is nothing to ask the API for.
    const { data, isPending, isError, refetch } = useQuery({
        ...getPropertyFilteredListingOpts({ ids, perPage: Math.max(ids.length, 1) }),
        enabled: ids.length > 0,
        // Unsaving changes the key; keep the cards on screen so the removed one animates out.
        placeholderData: keepPreviousData,
    });
    const loading = ids.length > 0 && isPending;
    // Keep the order the visitor saved them in; unsaving removes the card at once.
    const properties = (data?.properties ?? [])
        .filter((p) => ids.includes(p.id))
        .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    const empty = !loading && !isError && properties.length === 0 && projects.length === 0;
    const count = properties.length + projects.length;

    return (
        <SitePage hero={false} className="pb-24">
            <PageHero
                variant="plain"
                eyebrow="Guardadas"
                title="Tus propiedades guardadas"
                sub={
                    loading
                        ? "Cargando…"
                        : count > 0
                          ? `${count} ${count === 1 ? "guardada" : "guardadas"} en este dispositivo.`
                          : "Toca el corazón en cualquier propiedad para guardarla aquí."
                }
            />

            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                {isError ? (
                    <div className="py-16 text-center">
                        <p className="text-ink-2">
                            No pudimos cargar tus propiedades guardadas.
                        </p>
                        <button className="btn btn-primary mt-6" onClick={() => refetch()}>
                            Reintentar
                        </button>
                    </div>
                ) : empty ? (
                    <div className="mx-auto grid max-w-md justify-items-center rounded-xl bg-white px-6 py-16 text-center ring-1 ring-line/70">
                        <span className="grid size-16 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                            <Heart className="size-7" />
                        </span>
                        <h2 className="mt-5 text-2xl font-bold">Aún no guardas nada</h2>
                        <p className="mt-2 text-ink-2">
                            Guarda las propiedades que te interesan para compararlas después.
                        </p>
                        <Link to="/propiedades" className="btn btn-primary mt-6">
                            Explorar propiedades <ArrowRight className="size-4" />
                        </Link>
                    </div>
                ) : (
                    <LayoutGroup>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                            {loading && ids.map((id) => <PropertyCardSkeleton key={id} />)}
                            <AnimatePresence mode="popLayout" initial={false}>
                                {properties.map((p) => (
                                    <motion.div
                                        key={p.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.97 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.97 }}
                                        transition={{
                                            type: "spring",
                                            bounce: 0,
                                            duration: 0.4,
                                        }}
                                    >
                                        <PropertyCard p={p} />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {projects.map((p) => (
                                <ProjectCard key={p.slug} project={p} />
                            ))}
                        </div>
                    </LayoutGroup>
                )}
            </div>
        </SitePage>
    );
}
