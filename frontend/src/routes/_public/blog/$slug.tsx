import { useMemo } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { getPublicBlogPostBySlugOpts } from "@/queries/blog";
import { HttpError } from "@/queries/httpError";
import { uploadSrc } from "@/lib/terrenos";
import { BlogMarkdown, extractToc } from "@/components/blog/BlogMarkdown";
import { BlogShareButtons } from "@/components/blog/BlogShareButtons";
import { BlogToC } from "@/components/blog/BlogToC";
import { formatPostDate } from "@/components/blog/BlogCard";
import { SitePage } from "@/components/site/SitePage";
import { PageHero } from "@/components/site/PageHero";
import { ClosingBand } from "@/components/site/ClosingBand";

export const Route = createFileRoute("/_public/blog/$slug")({
    component: ArticlePage,
    loader: async ({ context, params }) => {
        try {
            return await context.queryClient.ensureQueryData(
                getPublicBlogPostBySlugOpts(params.slug),
            );
        } catch (err) {
            if (err instanceof HttpError && err.status === 404) throw notFound();
            throw err;
        }
    },
    head: ({ loaderData }) => ({
        meta: [
            {
                title: loaderData?.post
                    ? `${loaderData.post.title} | Sibra Inmobiliaria`
                    : "Blog | Sibra",
            },
            { name: "description", content: loaderData?.post?.snippet ?? "" },
        ],
    }),
    pendingComponent: ArticleSkeleton,
    pendingMs: 150,
});

function ArticlePage() {
    const { slug } = Route.useParams();
    const { data } = useSuspenseQuery(getPublicBlogPostBySlugOpts(slug));
    const { post, content } = data;
    const toc = useMemo(() => (content ? extractToc(content) : []), [content]);
    const date = formatPostDate(post.publishedAt);
    const meta = [date, post.readingTime > 0 ? `${post.readingTime} min de lectura` : ""]
        .filter(Boolean)
        .join(" · ");
    const url = `${window.location.origin}/blog/${post.slug}`;
    const hasToc = toc.length >= 2;

    const back = (
        <Link
            to="/blog"
            search={{}}
            className="pressable inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white/85 hover:bg-white/10 hover:text-white"
        >
            <ArrowLeft className="size-4" /> Volver al blog
        </Link>
    );

    return (
        <SitePage hero>
            {post.coverImage ? (
                <PageHero
                    variant="photo"
                    image={uploadSrc(post.coverImage)}
                    eyebrow={meta || "Blog"}
                    title={post.title}
                >
                    {back}
                </PageHero>
            ) : (
                <PageHero variant="navy" eyebrow={meta || "Blog"} title={post.title}>
                    {back}
                </PageHero>
            )}

            <section className="bg-white py-14 sm:py-20">
                <div
                    className={`mx-auto max-w-7xl px-5 sm:px-8 ${hasToc ? "lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16" : ""}`}
                >
                    <article className={hasToc ? "min-w-0" : "mx-auto max-w-[70ch]"}>
                        {post.tags?.length > 0 && (
                            <ul className="mb-8 flex flex-wrap gap-1.5">
                                {post.tags.map((t) => (
                                    <li
                                        key={t.id}
                                        className="chip bg-sbr-blue-50 text-sbr-blue"
                                    >
                                        {t.name}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {hasToc && (
                            <div className="mb-10 lg:hidden">
                                <BlogToC entries={toc} collapsible />
                            </div>
                        )}
                        {post.snippet && (
                            <p className="font-display mb-10 max-w-[60ch] text-[1.375rem] font-medium leading-snug tracking-[-0.01em] text-ink">
                                {post.snippet}
                            </p>
                        )}
                        {content ? (
                            <BlogMarkdown content={content} />
                        ) : (
                            <p className="py-12 text-center text-ink-3">
                                Este artículo aún no tiene contenido.
                            </p>
                        )}
                        <BlogShareButtons url={url} title={post.title} />
                    </article>

                    {hasToc && (
                        <aside className="hidden lg:block">
                            <div className="sticky top-28">
                                <BlogToC entries={toc} />
                            </div>
                        </aside>
                    )}
                </div>
            </section>

            <ClosingBand
                title="¿Te interesa comprar, vender o invertir?"
                body="Agenda una asesoría con Sibra y encuentra la propiedad ideal para ti."
                cta={{ to: "/contacto", label: "Contactar a un agente" }}
            />
        </SitePage>
    );
}

function ArticleSkeleton() {
    return (
        <div className="site" aria-busy="true" aria-label="Cargando artículo">
            <div className="bg-sbr-navy pb-16 pt-36">
                <div className="mx-auto max-w-7xl space-y-4 px-5 sm:px-8">
                    <div className="h-6 w-40 rounded-full bg-white/10" />
                    <div className="h-14 w-2/3 rounded-lg bg-white/10" />
                </div>
            </div>
            <div className="mx-auto max-w-[70ch] space-y-4 px-5 py-16">
                {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="skeleton h-4 rounded" />
                ))}
            </div>
        </div>
    );
}
