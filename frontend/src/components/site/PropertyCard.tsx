import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { TProperty } from "@/queries/type";
import {
    cardTitle,
    contractLabel,
    formatPrice,
    propertyHref,
    propertyLocation,
    typeLabel,
} from "@/lib/siteFormat";
import { FavoriteButton, SmartImage, SpecList } from "./ui";

export function PropertyCard({
    p,
    priority,
    highlighted,
    onHover,
    layout = "grid",
}: {
    p: TProperty;
    priority?: boolean;
    highlighted?: boolean;
    onHover?: (id: string | null) => void;
    layout?: "grid" | "rail";
}) {
    const title = cardTitle(p);
    const photos = (p.media?.length ?? 0) || (p.mainImage ? 1 : 0);
    return (
        <article
            onPointerEnter={() => onHover?.(p.id)}
            onPointerLeave={() => onHover?.(null)}
            className={`group relative flex flex-col overflow-hidden rounded-xl bg-white shadow-[var(--shadow-card)] ring-1 transition-[box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${
                highlighted ? "ring-2 ring-sbr-blue-light" : "ring-line/70"
            } ${layout === "rail" ? "w-[min(82vw,340px)]" : ""}`}
        >
            <div className="relative aspect-[4/3] overflow-hidden">
                <SmartImage
                    asset={p.mainImage}
                    sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 90vw"
                    target={960}
                    priority={priority}
                    className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />
                <div className="absolute left-3 top-3 flex gap-1.5">
                    <span className="chip bg-white/95 text-ink">
                        {typeLabel(p.propertyType)}
                    </span>
                    <span className="chip bg-sbr-green text-sbr-navy-950">
                        {contractLabel(p.contract)}
                    </span>
                </div>
                <FavoriteButton id={p.id} className="absolute right-3 top-3 z-10" />
                {photos > 1 && (
                    <span className="chip absolute bottom-3 right-3 bg-black/55 text-white backdrop-blur">
                        {photos} fotos
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                <p className="font-display text-[1.375rem] font-bold leading-none tracking-tight text-ink tabular-nums">
                    {formatPrice(p.price)}
                </p>
                <h3 className="line-clamp-1 text-[0.9375rem] font-semibold text-ink">
                    {/* Stretched link: whole card is the target, favorite stays separately clickable */}
                    <Link
                        {...propertyHref(p)}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-sbr-blue-light"
                    >
                        {title}
                    </Link>
                </h3>
                <p className="flex items-center gap-1 text-sm text-ink-3">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="line-clamp-1">{propertyLocation(p)}</span>
                </p>
                <div className="mt-auto border-t border-line pt-3">
                    <SpecList p={p} />
                </div>
            </div>
        </article>
    );
}

export function PropertyCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-xl bg-white ring-1 ring-line/70" aria-hidden>
            <div className="skeleton aspect-[4/3]" />
            <div className="space-y-3 p-5">
                <div className="skeleton h-6 w-1/2 rounded" />
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-4 w-2/3 rounded" />
            </div>
        </div>
    );
}
