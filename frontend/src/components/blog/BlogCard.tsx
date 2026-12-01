import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import type { TBlogPost } from "@/queries/type";
import { uploadSrc } from "@/lib/terrenos";
import { FadeImage } from "@/components/site/ui";

const dateFmt = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
});

export const formatPostDate = (iso: string) => (iso ? dateFmt.format(new Date(iso)) : "");

/** Article card. `lead` renders the first post of the listing wide, image beside text. */
export function BlogCard({ post, lead = false }: { post: TBlogPost; lead?: boolean }) {
    const date = formatPostDate(post.publishedAt);
    return (
        <article
            className={`group relative flex h-full overflow-hidden rounded-xl bg-white shadow-[var(--shadow-card)] ring-1 ring-line/70 transition-[box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${
                lead ? "flex-col md:flex-row" : "flex-col"
            }`}
        >
            <div
                className={`relative overflow-hidden ${lead ? "aspect-video md:aspect-auto md:w-[58%] md:shrink-0" : "aspect-video"}`}
            >
                {post.coverImage ? (
                    <FadeImage
                        src={uploadSrc(post.coverImage)}
                        alt=""
                        priority={lead}
                        className="absolute inset-0 size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                    />
                ) : (
                    <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-sbr-blue-100 to-sbr-blue-50">
                        <BookOpen className="size-10 text-sbr-blue/40" />
                    </div>
                )}
            </div>
            <div
                className={`flex min-w-0 flex-1 flex-col ${lead ? "p-6 sm:p-8 md:justify-center" : "p-5 sm:p-6"}`}
            >
                {post.tags?.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 3).map((t) => (
                            <li key={t.id} className="chip bg-sbr-blue-50 text-sbr-blue">
                                {t.name}
                            </li>
                        ))}
                    </ul>
                )}
                <h3
                    className={`mt-3 font-bold ${lead ? "text-[clamp(1.5rem,2.6vw,2.25rem)]" : "text-xl"}`}
                >
                    <Link
                        to="/blog/$slug"
                        params={{ slug: post.slug }}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-sbr-blue-light"
                    >
                        {post.title}
                    </Link>
                </h3>
                {post.snippet && (
                    <p
                        className={`mt-2 leading-relaxed text-ink-2 ${lead ? "line-clamp-4 text-lg" : "line-clamp-3 text-[0.9375rem]"}`}
                    >
                        {post.snippet}
                    </p>
                )}
                <p className="mt-auto flex flex-wrap gap-x-3 pt-5 text-sm text-ink-3">
                    {date && <time dateTime={post.publishedAt}>{date}</time>}
                    {post.readingTime > 0 && <span>{post.readingTime} min de lectura</span>}
                </p>
            </div>
        </article>
    );
}
