import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import type { TProject } from "@/queries/type";
import { formatArea } from "@/lib/siteFormat";
import { uploadSrc } from "@/lib/terrenos";
import { FadeImage } from "./ui";

/** Development card: photo, name, summary and the two numbers buyers ask first. */
export function ProjectCard({ project, priority }: { project: TProject; priority?: boolean }) {
    const lots = project.lot_count > 0;
    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[var(--shadow-card)] ring-1 ring-line/70 transition-[box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
            <div className="relative aspect-[16/10] overflow-hidden">
                {project.main_img ? (
                    <FadeImage
                        src={uploadSrc(project.main_img)}
                        alt=""
                        priority={priority}
                        className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                    />
                ) : (
                    <div className="size-full bg-gradient-to-br from-sbr-blue-100 to-sbr-blue-50" />
                )}
                {lots && (
                    <span className="chip absolute left-3 top-3 bg-sbr-green text-sbr-navy-950">
                        {project.available_lots > 0
                            ? `${project.available_lots} ${project.available_lots === 1 ? "lote disponible" : "lotes disponibles"}`
                            : "Agotado"}
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-xl font-bold">
                    {/* Stretched link: the whole card is the target */}
                    <Link
                        to="/proyectos/$project"
                        params={{ project: project.slug }}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-sbr-blue-light"
                    >
                        {project.name}
                    </Link>
                </h3>
                {project.location && (
                    <p className="mt-1.5 flex items-center gap-1 text-sm text-ink-3">
                        <MapPin className="size-3.5 shrink-0" />
                        <span className="line-clamp-1">{project.location}</span>
                    </p>
                )}
                {project.summary && (
                    <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-relaxed text-ink-2">
                        {project.summary}
                    </p>
                )}
                <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                    <div>
                        <dt className="text-ink-3">Superficie</dt>
                        <dd className="font-display mt-0.5 font-bold tabular-nums">
                            {project.total_area > 0 ? formatArea(project.total_area) : "—"}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-3">Lotes</dt>
                        <dd className="font-display mt-0.5 font-bold tabular-nums">
                            {lots ? `${project.available_lots} de ${project.lot_count}` : "—"}
                        </dd>
                    </div>
                </dl>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sbr-blue">
                    Ver desarrollo
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
            </div>
        </article>
    );
}
