import { useState, type ComponentProps, type ReactNode } from "react";
import { motion } from "motion/react";
import { Bath, BedDouble, Heart, Ruler, Trees } from "lucide-react";
import { isReady, stillSrc, stillSrcSet, type TMediaAsset } from "@/lib/media";
import { formatArea, isLand } from "@/lib/siteFormat";
import { useSavedPropertiesStore } from "@/hooks/useSavedProperties";
import type { TProperty } from "@/queries/type";

const materialize = (loaded: boolean) =>
    `bg-sbr-blue-50 object-cover transition-[filter,opacity,transform] duration-700 ease-[var(--ease-out-soft)] ${
        loaded ? "opacity-100 blur-0" : "opacity-0 blur-md"
    }`;

/** Image that materializes (blur → sharp) once decoded instead of popping in.
 *  Shows the still of an encoded asset: the image itself or a video's poster. */
export function SmartImage({
    asset,
    sizes,
    target = 960,
    className = "",
    alt,
    priority,
    ...rest
}: {
    asset: TMediaAsset | null | undefined;
    sizes: string;
    target?: number;
    priority?: boolean;
} & Omit<ComponentProps<"img">, "src" | "srcSet">) {
    const [loaded, setLoaded] = useState(false);
    const src = isReady(asset) ? stillSrc(asset, target) : "";
    if (!src || !asset)
        return (
            <div
                className={`bg-gradient-to-br from-sbr-blue-100 to-sbr-blue-50 ${className}`}
                aria-hidden
            />
        );
    return (
        <img
            src={src}
            srcSet={stillSrcSet(asset)}
            sizes={sizes}
            alt={alt ?? ""}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`${materialize(loaded)} ${className}`}
            {...rest}
        />
    );
}

/** Same materialize-on-decode behavior as SmartImage, for plain URLs (editor uploads). */
export function FadeImage({
    src,
    className = "",
    alt = "",
    priority,
    ...rest
}: { src: string; priority?: boolean } & Omit<ComponentProps<"img">, "src">) {
    const [loaded, setLoaded] = useState(false);
    return (
        <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`${materialize(loaded)} ${className}`}
            {...rest}
        />
    );
}

export function FavoriteButton({
    id,
    className = "",
    tone = "glass",
}: {
    id: string;
    className?: string;
    tone?: "glass" | "plain";
}) {
    const active = useSavedPropertiesStore((s) => s.savedPropertyIDs.includes(id));
    const add = useSavedPropertiesStore((s) => s.addProperty);
    const remove = useSavedPropertiesStore((s) => s.removeProperty);
    return (
        <motion.button
            type="button"
            aria-pressed={active}
            aria-label={active ? "Quitar de guardadas" : "Guardar propiedad"}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (active) remove(id);
                else add(id);
            }}
            className={`grid size-11 place-items-center rounded-full ${
                tone === "glass"
                    ? "material text-ink shadow-sm"
                    : "border border-line bg-white text-ink hover:bg-canvas"
            } ${className}`}
        >
            <motion.span
                key={String(active)}
                initial={{ scale: active ? 0.4 : 1 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.45 }}
            >
                <Heart className={`size-5 ${active ? "fill-[#e5484d] text-[#e5484d]" : ""}`} />
            </motion.span>
        </motion.button>
    );
}

type TSpecFields = Pick<TProperty, "propertyType" | "beds" | "baths" | "sqMt" | "lotSize">;

export function SpecList({ p, size = "sm" }: { p: TSpecFields; size?: "sm" | "lg" }) {
    const land = isLand(p);
    const items: { icon: ReactNode; label: string; value: string }[] = [];
    if (!land) {
        items.push({ icon: <BedDouble />, label: "Recámaras", value: String(p.beds) });
        items.push({ icon: <Bath />, label: "Baños", value: String(p.baths) });
    }
    if (p.sqMt)
        items.push({
            icon: <Ruler />,
            label: land ? "Superficie" : "Construcción",
            value: formatArea(p.sqMt),
        });
    if (p.lotSize && (land ? !p.sqMt : p.lotSize !== p.sqMt))
        items.push({
            icon: <Trees />,
            label: land ? "Superficie" : "Terreno",
            value: formatArea(p.lotSize),
        });

    if (size === "sm")
        return (
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
                {items.map((it) => (
                    <li
                        key={it.label}
                        className="flex items-center gap-1.5 [&_svg]:size-4 [&_svg]:text-ink-3"
                        title={it.label}
                    >
                        {it.icon}
                        <span className="font-medium tabular-nums">{it.value}</span>
                        <span className="sr-only">{it.label}</span>
                    </li>
                ))}
            </ul>
        );
    return (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((it) => (
                <div key={it.label} className="rounded-lg border border-line bg-white p-4">
                    <dt className="flex items-center gap-2 text-xs font-medium text-ink-3 [&_svg]:size-4 [&_svg]:text-sbr-blue">
                        {it.icon}
                        {it.label}
                    </dt>
                    <dd className="font-display mt-2 text-2xl font-bold tracking-tight tabular-nums">
                        {it.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/** Scroll reveal: short, critically-damped rise. Respects reduced motion via MotionConfig. */
export function Reveal({
    children,
    delay = 0,
    className = "",
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ type: "spring", bounce: 0, duration: 0.7, delay }}
        >
            {children}
        </motion.div>
    );
}

export function Segmented<T extends string>({
    value,
    onChange,
    options,
    label,
    tone = "light",
    layoutId,
}: {
    value: T;
    onChange: (v: T) => void;
    options: { value: T; label: ReactNode; icon?: ReactNode; ariaLabel?: string }[];
    label: string;
    tone?: "light" | "glass";
    layoutId: string;
}) {
    return (
        <div
            role="radiogroup"
            aria-label={label}
            className={`inline-flex rounded-full p-1 ${tone === "glass" ? "bg-white/15" : "bg-ink/[0.06]"}`}
        >
            {options.map((o) => {
                const active = o.value === value;
                return (
                    <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-label={o.ariaLabel}
                        aria-checked={active}
                        onClick={() => onChange(o.value)}
                        className={`relative flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors [&_svg]:size-4 ${
                            active
                                ? "text-ink"
                                : tone === "glass"
                                  ? "text-white/85 hover:text-white"
                                  : "text-ink-2 hover:text-ink"
                        }`}
                    >
                        {active && (
                            <motion.span
                                layoutId={layoutId}
                                className="absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_rgb(8_51_87/0.15)]"
                                transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                            />
                        )}
                        <span className="relative flex items-center gap-1.5">
                            {o.icon}
                            {o.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
