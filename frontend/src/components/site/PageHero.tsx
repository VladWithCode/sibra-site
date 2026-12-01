import type { ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useScrollContainer } from "./scroll";

type Common = {
    eyebrow?: ReactNode;
    title: ReactNode;
    sub?: ReactNode;
    /** Actions under the copy (CTAs, back links). */
    children?: ReactNode;
    /** Right column on desktop: a form, a facts card... */
    aside?: ReactNode;
};

/**
 * Page header shared by every secondary page.
 * - `photo`: full-bleed dark photo (needs `headerFloating`), like the home and terreno heroes.
 * - `navy`: brand-dark band for pages without a photo (needs `headerFloating`).
 * - `plain`: light header under the layout's spacer (`headerFloating` off).
 */
export function PageHero(
    props: Common &
        (
            | { variant: "photo"; image: string; imageAlt?: string; tall?: boolean }
            | { variant: "navy" }
            | { variant: "plain" }
        ),
) {
    const { eyebrow, title, sub, children, aside } = props;

    if (props.variant === "plain") {
        return (
            <header className="mx-auto max-w-7xl px-5 pb-10 pt-6 sm:px-8 sm:pt-10">
                <Copy eyebrow={eyebrow} title={title} sub={sub} tone="light">
                    {children}
                </Copy>
            </header>
        );
    }

    const dark = (
        <div
            className={`mx-auto grid w-full max-w-7xl items-end gap-10 px-5 sm:px-8 lg:gap-16 ${aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]" : ""}`}
        >
            <Copy eyebrow={eyebrow} title={title} sub={sub} tone="dark">
                {children}
            </Copy>
            {aside && (
                <motion.div
                    initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.45, duration: 0.8 }}
                >
                    {aside}
                </motion.div>
            )}
        </div>
    );

    if (props.variant === "navy") {
        return (
            <section className="relative isolate overflow-hidden bg-sbr-navy pb-16 pt-36 text-white sm:pb-20 sm:pt-40">
                <div className="pointer-events-none absolute -left-40 -top-40 -z-10 size-[36rem] rounded-full bg-sbr-blue-light/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-48 right-0 -z-10 size-[28rem] rounded-full bg-sbr-green/10 blur-3xl" />
                {dark}
            </section>
        );
    }

    return (
        <section
            className={`relative isolate flex items-end overflow-hidden bg-sbr-navy-950 pb-14 pt-36 sm:pb-20 ${props.tall ? "min-h-[100svh]" : "min-h-[72svh]"}`}
        >
            <PhotoBackdrop src={props.image} alt={props.imageAlt} />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(4_25_44/0.6)_0%,rgb(4_25_44/0.1)_32%,rgb(4_25_44/0.35)_58%,rgb(4_25_44/0.94)_100%)]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(4_25_44/0.8)_0%,rgb(4_25_44/0.4)_45%,transparent_75%)]" />
            {dark}
        </section>
    );
}

/** Photo that settles in on load and drifts a little slower than the page. */
function PhotoBackdrop({ src, alt = "" }: { src: string; alt?: string }) {
    const reduce = useReducedMotion();
    const container = useScrollContainer();
    const { scrollY } = useScroll({ container });
    const y = useTransform(scrollY, [0, 900], [0, 140]);
    return (
        <motion.div className="absolute inset-0 -z-10" style={reduce ? undefined : { y }}>
            <motion.img
                src={src}
                alt={alt}
                aria-hidden={alt ? undefined : true}
                fetchPriority="high"
                initial={{ scale: 1.08, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0, duration: 1.6 }}
                className="size-full object-cover"
            />
        </motion.div>
    );
}

function Copy({
    eyebrow,
    title,
    sub,
    children,
    tone,
}: Pick<Common, "eyebrow" | "title" | "sub" | "children"> & { tone: "dark" | "light" }) {
    const dark = tone === "dark";
    return (
        <div>
            {eyebrow &&
                (dark ? (
                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur"
                    >
                        <span className="size-1.5 rounded-full bg-sbr-green" /> {eyebrow}
                    </motion.p>
                ) : (
                    <p className="eyebrow">{eyebrow}</p>
                ))}
            <motion.h1
                initial={{ opacity: 0, y: dark ? 24 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: dark ? 0.22 : 0.05, duration: 0.8 }}
                className={
                    dark
                        ? "mt-5 max-w-4xl text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold text-white"
                        : "mt-2 max-w-3xl text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold"
                }
            >
                {title}
            </motion.h1>
            {sub && (
                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: dark ? 0.32 : 0.1 }}
                    className={`max-w-xl text-lg leading-relaxed ${dark ? "mt-6 text-white/80" : "mt-4 text-ink-2"}`}
                >
                    {sub}
                </motion.p>
            )}
            {children && (
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: dark ? 0.42 : 0.15 }}
                    className="mt-9 flex flex-wrap items-center gap-3"
                >
                    {children}
                </motion.div>
            )}
        </div>
    );
}

/** Section heading used across the secondary pages (mirrors the home/terreno ones). */
export function SectionTitle({
    eyebrow,
    title,
    sub,
    center,
    tone = "light",
}: {
    eyebrow?: string;
    title: ReactNode;
    sub?: ReactNode;
    center?: boolean;
    tone?: "light" | "dark";
}) {
    return (
        <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
            {eyebrow && (
                <p className={`eyebrow ${tone === "dark" ? "text-sbr-green" : ""}`}>
                    {eyebrow}
                </p>
            )}
            <h2
                className={`mt-3 text-[clamp(2rem,4vw,3rem)] font-extrabold ${tone === "dark" ? "text-white" : ""}`}
            >
                {title}
            </h2>
            {sub && (
                <p
                    className={`mt-4 text-lg leading-relaxed ${tone === "dark" ? "text-white/75" : "text-ink-2"}`}
                >
                    {sub}
                </p>
            )}
        </div>
    );
}
