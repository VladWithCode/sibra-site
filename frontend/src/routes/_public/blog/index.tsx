import type { ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import * as z from "zod/mini";
import { getPublicBlogPostsOpts } from "@/queries/blog";
import { SitePage } from "@/components/site/SitePage";
import { PageHero } from "@/components/site/PageHero";
import { BlogCard } from "@/components/blog/BlogCard";
import { Reveal } from "@/components/site/ui";
import { ClosingBand } from "@/components/site/ClosingBand";

const BlogSearchSchema = z.object({
    page: z.optional(z.number().check(z.int(), z.positive())),
    limit: z.optional(z.number().check(z.int(), z.positive(), z.lte(20))),
});

type TBlogSearch = z.infer<typeof BlogSearchSchema>;

const toFilters = (s: TBlogSearch) => ({ page: s.page ?? 1, limit: s.limit ?? 9 });

export const Route = createFileRoute("/_public/blog/")({
    component: BlogIndex,
    validateSearch: (search) => BlogSearchSchema.parse(search),
    loaderDeps: ({ search }) => toFilters(search),
    loader: ({ context, deps }) => {
        context.queryClient.prefetchQuery(getPublicBlogPostsOpts(deps));
    },
    head: () => ({
        meta: [
            { title: "Blog inmobiliario | Sibra Inmobiliaria" },
            {
                name: "description",
                content:
                    "Consejos, tendencias y noticias del mercado inmobiliario en Durango y Mazatlán.",
            },
        ],
    }),
});

function BlogIndex() {
    const search = Route.useSearch();
    const filters = toFilters(search);
    const navigate = useNavigate({ from: Route.fullPath });
    const { data, isPending, isError, refetch } = useQuery({
        ...getPublicBlogPostsOpts(filters),
        placeholderData: keepPreviousData,
    });
    const posts = data?.posts ?? [];
    const pagination = data?.pagination;
    const totalPages = pagination
        ? Math.max(1, Math.ceil(pagination.total / pagination.perPage))
        : 1;
    // The newest post leads the first page.
    const [lead, ...rest] = filters.page === 1 ? posts : [undefined, ...posts];

    const goTo = (page: number) =>
        navigate({ search: (prev) => ({ ...prev, page: page <= 1 ? undefined : page }) });

    return (
        <SitePage hero>
            <PageHero
                variant="navy"
                eyebrow="Blog"
                title="Artículos y noticias"
                sub="Consejos, tendencias y noticias del mercado inmobiliario."
            />

            <section className="bg-canvas py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    {isPending ? (
                        <div
                            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                            aria-busy="true"
                        >
                            {Array.from({ length: 6 }, (_, i) => (
                                <div
                                    key={i}
                                    className="overflow-hidden rounded-xl bg-white ring-1 ring-line/70"
                                >
                                    <div className="skeleton aspect-video" />
                                    <div className="space-y-3 p-5">
                                        <div className="skeleton h-6 w-3/4 rounded" />
                                        <div className="skeleton h-4 w-full rounded" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : isError ? (
                        <Empty
                            title="No pudimos cargar los artículos"
                            body="Revisa tu conexión e inténtalo de nuevo."
                            action={
                                <button className="btn btn-primary" onClick={() => refetch()}>
                                    Reintentar
                                </button>
                            }
                        />
                    ) : posts.length === 0 ? (
                        <Empty
                            title="Aún no hay artículos publicados"
                            body="Pronto publicaremos contenido sobre el mercado inmobiliario. Vuelve pronto."
                        />
                    ) : (
                        <>
                            {lead && (
                                <Reveal className="mb-5">
                                    <BlogCard post={lead} lead />
                                </Reveal>
                            )}
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                                {rest.map(
                                    (p, i) =>
                                        p && (
                                            <Reveal
                                                key={p.id}
                                                delay={Math.min(i, 3) * 0.06}
                                                className="h-full"
                                            >
                                                <BlogCard post={p} />
                                            </Reveal>
                                        ),
                                )}
                            </div>
                        </>
                    )}

                    {pagination && totalPages > 1 && (
                        <nav
                            aria-label="Paginación"
                            className="mt-12 flex items-center justify-center gap-3"
                        >
                            <button
                                type="button"
                                disabled={!pagination.hasPrev}
                                onClick={() => goTo(pagination.page - 1)}
                                className="btn btn-ghost disabled:opacity-40"
                            >
                                <ChevronLeft className="size-4" /> Anterior
                            </button>
                            <span className="text-sm tabular-nums text-ink-3">
                                Página {pagination.page} de {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={!pagination.hasNext}
                                onClick={() => goTo(pagination.page + 1)}
                                className="btn btn-ghost disabled:opacity-40"
                            >
                                Siguiente <ChevronRight className="size-4" />
                            </button>
                        </nav>
                    )}
                </div>
            </section>

            <ClosingBand
                title="¿Buscas tu próxima propiedad?"
                body="Casas, departamentos y terrenos con asesoría de principio a fin."
                cta={{ to: "/propiedades", label: "Ver propiedades" }}
            />
        </SitePage>
    );
}

function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
    return (
        <div className="mx-auto grid max-w-md justify-items-center py-16 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                <BookOpen className="size-7" />
            </span>
            <h2 className="mt-5 text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-ink-2">{body}</p>
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}
