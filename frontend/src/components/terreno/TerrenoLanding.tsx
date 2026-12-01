import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
} from "motion/react";
import {
    ArrowRight,
    Check,
    Clock,
    Map as MapIcon,
    MapPin,
    Maximize2,
    MessageCircle,
    Navigation,
    Phone,
} from "lucide-react";
import { DynamicIcon, iconNames, type IconName } from "lucide-react/dynamic";
import { stillSrc, videoSrc, type TMediaAsset } from "@/lib/media";
import { formatArea, formatPrice } from "@/lib/siteFormat";
import {
    parseDimensions,
    parsePeriod,
    parsePrice,
    uploadSrc,
    type TerrenoPage,
} from "@/lib/terrenos";
import { createConqsQuote } from "@/queries/quotes";
import { HAS_MAPS_API } from "@/maps";
import { FadeImage, Reveal, Segmented, SmartImage } from "@/components/site/ui";
import { LeadForm } from "@/components/site/LeadForm";
import { SingleMap } from "@/components/site/SiteMap";
import { useScrollContainer } from "@/components/site/scroll";
import { PlanViewer } from "@/components/site/PlanViewer";

/* ------------------------------------------------------------------
   Derived offer facts — everything here comes from the editor's free
   text, so parsing is defensive and every consumer has a fallback.
   ------------------------------------------------------------------ */
function useOffer(p: TerrenoPage) {
    return useMemo(() => {
        const price = parsePrice(p.offerPrice);
        const dims = parseDimensions(p.offerDimensions);
        const area = dims ? dims[0] * dims[1] : null;
        const { downPct, months } = parsePeriod(p.offerPeriod);
        return { price, dims, area, downPct, months };
    }, [p.offerPrice, p.offerDimensions, p.offerPeriod]);
}

const ALL_SECTIONS = [
    { id: "lote", label: "El lote" },
    { id: "por-que", label: "Por qué aquí" },
    { id: "precio", label: "Precio" },
    { id: "proceso", label: "Proceso" },
    { id: "ubicacion", label: "Ubicación" },
    { id: "contacto", label: "Contacto" },
] as const;
type SectionId = (typeof ALL_SECTIONS)[number]["id"];
type Section = (typeof ALL_SECTIONS)[number];

const waHref = (p: TerrenoPage, text = p.whatsappMessage) =>
    p.whatsappNumber
        ? `https://wa.me/${p.whatsappNumber}?text=${encodeURIComponent(text)}`
        : "";

const hasLocation = (p: TerrenoPage) =>
    !!((p.locationLat && p.locationLng) || p.locationImg || p.locationMapEmbed);

/** Sections with content, in page order. Empty CMS sections are skipped. */
function presentSections(p: TerrenoPage): Section[] {
    const present: Record<SectionId, boolean> = {
        lote: !!p.availabilityImg,
        "por-que": p.cards.length > 0,
        precio: !!(p.financingHeading || p.financingBody || p.offerPrice),
        proceso: p.steps.length > 0,
        ubicacion: hasLocation(p),
        contacto: true,
    };
    return ALL_SECTIONS.filter((s) => present[s.id]);
}

/**
 * The terreno landing page. `preview` renders it inside the panel editor:
 * no page-level chrome (section nav, floating buttons, mobile bar), no
 * parallax, and the form never submits.
 */
export function TerrenoLanding({
    page: p,
    preview = false,
}: {
    page: TerrenoPage;
    preview?: boolean;
}) {
    const [planOpen, setPlanOpen] = useState(false);
    const sections = useMemo(() => presentSections(p), [p]);
    const active = useActiveSection(sections, preview);
    const openPlan = p.availabilityPlanImg ? () => setPlanOpen(true) : undefined;
    const wa = waHref(p);
    const ids = new Set(sections.map((s) => s.id));

    return (
        // Springs default to critically damped; "user" honors prefers-reduced-motion.
        <MotionConfig
            reducedMotion="user"
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
        >
            <div className="site relative bg-canvas">
                <Hero p={p} onPlan={openPlan} preview={preview} />
                {!preview && <SectionNav sections={sections} active={active} />}
                {ids.has("lote") && <LotSection p={p} onPlan={openPlan} />}
                {ids.has("por-que") && <WhySection p={p} />}
                {ids.has("precio") && <PriceSection p={p} />}
                {ids.has("proceso") && <ProcessSection p={p} preview={preview} />}
                {ids.has("ubicacion") && <LocationSection p={p} />}
                <ContactSection p={p} preview={preview} />
                {!preview && (
                    <>
                        <MobileActionBar
                            p={p}
                            hidden={active === null || active === "contacto"}
                        />
                        {wa && (
                            <a
                                href={wa}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Escríbenos por WhatsApp"
                                className="pressable fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_32px_-10px_rgb(37_211_102/0.8)] hover:brightness-105 lg:grid"
                            >
                                <MessageCircle className="size-6" />
                            </a>
                        )}
                    </>
                )}
                {p.availabilityPlanImg && (
                    <PlanViewer
                        src={uploadSrc(p.availabilityPlanImg)}
                        title={p.name}
                        open={planOpen}
                        onClose={() => setPlanOpen(false)}
                    />
                )}
            </div>
        </MotionConfig>
    );
}

/* ------------------------------------------------------------------ */

function Eyebrow({
    children,
    tone = "blue",
}: {
    children: ReactNode;
    tone?: "blue" | "green";
}) {
    return <p className={`eyebrow ${tone === "green" ? "text-sbr-green" : ""}`}>{children}</p>;
}

function SectionTitle({
    eyebrow,
    title,
    sub,
    center,
}: {
    eyebrow: string;
    title: string;
    sub?: string;
    center?: boolean;
}) {
    return (
        <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-extrabold">{title}</h2>
            {sub && <p className="mt-4 text-lg leading-relaxed text-ink-2">{sub}</p>}
        </div>
    );
}

/* ------------------------------------------------------------------
   1 · Hero — the whole offer at a glance: promise on the left,
   a glass "ticket" with the numbers on the right.
   ------------------------------------------------------------------ */
function Hero({
    p,
    onPlan,
    preview,
}: {
    p: TerrenoPage;
    onPlan?: () => void;
    preview: boolean;
}) {
    const { price, dims, area, downPct } = useOffer(p);
    const reduce = useReducedMotion();
    const container = useScrollContainer();
    const { scrollY } = useScroll({ container });
    const y = useTransform(scrollY, [0, 900], [0, 140]);
    const stats = [
        area ? { label: "Superficie", value: formatArea(area) } : null,
        dims ? { label: "Medidas", value: `${dims[0]}×${dims[1]} m` } : null,
        downPct ? { label: "Enganche", value: `${downPct}%` } : null,
    ].filter((s): s is { label: string; value: string } => !!s);
    const hasTicket = !!(p.offerPrice || stats.length || p.offerFeatures.length);

    return (
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-sbr-navy-950 pb-14 pt-32 sm:pb-20">
            <motion.div
                className="absolute inset-0 -z-10"
                style={reduce || preview ? undefined : { y }}
            >
                <motion.div
                    className="size-full"
                    initial={{ scale: 1.08, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0, duration: 1.6 }}
                >
                    <HeroMedia p={p} />
                </motion.div>
            </motion.div>
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(4_25_44/0.6)_0%,rgb(4_25_44/0.1)_32%,rgb(4_25_44/0.35)_58%,rgb(4_25_44/0.94)_100%)]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(4_25_44/0.8)_0%,rgb(4_25_44/0.4)_45%,transparent_75%)]" />

            <div
                className={`mx-auto grid w-full max-w-7xl items-end gap-10 px-5 sm:px-8 lg:gap-16 ${hasTicket ? "lg:grid-cols-[minmax(0,1fr)_360px]" : ""}`}
            >
                <div>
                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur"
                    >
                        <span className="size-1.5 rounded-full bg-sbr-green" /> Desarrollo
                        residencial
                        {p.name && ` · ${p.name}`}
                    </motion.p>
                    {p.heroTitle && (
                        <motion.h1
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.22, duration: 0.8 }}
                            className="mt-5 max-w-4xl text-[clamp(2.5rem,6.4vw,5.25rem)] font-extrabold text-white"
                        >
                            {p.heroTitle}
                        </motion.h1>
                    )}
                    {p.heroSubtitle && (
                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.32 }}
                            className="mt-6 max-w-xl text-lg leading-relaxed text-white/80"
                        >
                            {p.heroSubtitle}
                        </motion.p>
                    )}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.42 }}
                        className="mt-9 flex flex-wrap gap-3"
                    >
                        <a href="#contacto" className="btn btn-green h-13 px-7 text-base">
                            {p.heroCtaLabel} <ArrowRight className="size-4" />
                        </a>
                        {onPlan && (
                            <button
                                type="button"
                                onClick={onPlan}
                                className="btn btn-glass h-13 px-6 text-base"
                            >
                                <MapIcon className="size-4" /> Ver plano
                            </button>
                        )}
                    </motion.div>
                </div>

                {/* Offer ticket */}
                {hasTicket && (
                    <motion.aside
                        aria-label="Resumen de la oferta"
                        initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="material-dark rounded-[1.5rem] p-6 text-white shadow-[var(--shadow-float)]"
                    >
                        {p.offerPrice && (
                            <>
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                                    Desde
                                </p>
                                <p className="font-display mt-1 text-5xl font-extrabold tracking-[-0.035em] tabular-nums">
                                    {price ? formatPrice(price) : p.offerPrice}
                                    {price > 0 && (
                                        <span className="ml-1.5 text-base font-semibold tracking-normal text-white/70">
                                            MXN{p.offerPriceSuffix && ` ${p.offerPriceSuffix}`}
                                        </span>
                                    )}
                                </p>
                            </>
                        )}
                        {stats.length > 0 && (
                            <dl
                                className="mt-5 grid divide-x divide-white/15 rounded-xl bg-white/[0.06] py-3 text-center"
                                style={{
                                    gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`,
                                }}
                            >
                                {stats.map((s) => (
                                    <TicketStat key={s.label} label={s.label} value={s.value} />
                                ))}
                            </dl>
                        )}
                        {p.offerFeatures.length > 0 && (
                            <ul className="mt-5 flex flex-wrap gap-2">
                                {p.offerFeatures.map((f) => (
                                    <li key={f} className="chip bg-white/10 text-white">
                                        <Check
                                            className="size-3.5 text-sbr-green"
                                            strokeWidth={3}
                                        />{" "}
                                        {f}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {p.offerFinePrint && (
                            <p className="mt-4 text-xs text-white/60">{p.offerFinePrint}</p>
                        )}
                    </motion.aside>
                )}
            </div>
        </section>
    );
}

/** Encoded hero (image or video), else the legacy upload. */
function HeroMedia({ p }: { p: TerrenoPage }) {
    const asset = p.heroAsset;
    if (asset?.kind === "video") return <HeroVideo asset={asset} />;
    if (asset)
        return (
            <SmartImage
                asset={asset}
                sizes="100vw"
                target={2400}
                priority
                className="size-full"
            />
        );
    if (!p.heroMedia) return null;
    const src = uploadSrc(p.heroMedia);
    return p.heroMediaType === "video" ? (
        <video
            className="size-full object-cover"
            src={src}
            poster={p.heroPoster ? uploadSrc(p.heroPoster) : undefined}
            muted
            autoPlay
            loop
            playsInline
            preload="metadata"
            aria-hidden
        />
    ) : (
        <FadeImage src={src} priority className="size-full" />
    );
}

/** The poster paints first (preloaded by the route); the rendition that fits plays muted. */
function HeroVideo({ asset }: { asset: TMediaAsset }) {
    const ref = useRef<HTMLVideoElement>(null);
    const [src] = useState(() =>
        videoSrc(asset, window.matchMedia("(min-width: 1024px)").matches ? 1080 : 720),
    );
    useEffect(() => {
        const video = ref.current;
        if (!video) return;
        video.muted = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        video.play().catch(() => {
            /* Autoplay refused: the poster stays. */
        });
    }, []);
    return (
        <video
            ref={ref}
            className="size-full object-cover"
            src={src}
            poster={stillSrc(asset, 1600)}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
        />
    );
}

function TicketStat({ label, value }: { label: string; value: string }) {
    return (
        <div className="px-2">
            <dt className="text-[11px] font-medium text-white/65">{label}</dt>
            <dd className="font-display mt-0.5 text-lg font-bold tracking-tight tabular-nums">
                {value}
            </dd>
        </div>
    );
}

/* ------------------------------------------------------------------
   Section nav — floating glass pill that answers "where am I" on a
   long single page. Active pill slides between items (shared layout).
   ------------------------------------------------------------------ */
function useActiveSection(sections: Section[], disabled: boolean) {
    const [active, setActive] = useState<SectionId | null>(null);
    const container = useScrollContainer();
    const key = sections.map((s) => s.id).join();

    useEffect(() => {
        if (disabled) return;
        const els = sections
            .map((s) => document.getElementById(s.id))
            .filter((e): e is HTMLElement => !!e);
        const io = new IntersectionObserver(
            (entries) => {
                for (const e of entries)
                    if (e.isIntersecting) setActive(e.target.id as SectionId);
            },
            { rootMargin: "-45% 0px -50% 0px" },
        );
        els.forEach((el) => io.observe(el));
        // Above the first section nothing is active.
        const scroller = container.current;
        const onScroll = () => {
            const first = els[0];
            if (first && first.getBoundingClientRect().top > window.innerHeight * 0.5)
                setActive(null);
        };
        scroller?.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            io.disconnect();
            scroller?.removeEventListener("scroll", onScroll);
        };
    }, [key, disabled, container]);
    return active;
}

function SectionNav({ sections, active }: { sections: Section[]; active: SectionId | null }) {
    const listRef = useRef<HTMLUListElement>(null);

    // Keep the active item visible on narrow screens without moving the page.
    useEffect(() => {
        const list = listRef.current;
        const item = active && list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
        if (!list || !item) return;
        list.scrollTo({
            left: item.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2,
            behavior: "smooth",
        });
    }, [active]);

    return (
        <div className="pointer-events-none sticky top-[5.25rem] z-40 h-0 sm:top-[5.75rem]">
            <nav aria-label="Secciones" className="flex justify-center px-3 pt-3">
                <ul
                    ref={listRef}
                    className="material pointer-events-auto flex max-w-full gap-0.5 overflow-x-auto rounded-full p-1 shadow-[var(--shadow-float)] [scrollbar-width:none]"
                >
                    {sections.map((s) => {
                        const on = s.id === active;
                        return (
                            <li key={s.id} data-id={s.id} className="shrink-0">
                                <a
                                    href={`#${s.id}`}
                                    aria-current={on ? "location" : undefined}
                                    className={`relative block rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${on ? "text-white" : "text-ink-2 hover:text-ink"}`}
                                >
                                    {on && (
                                        <motion.span
                                            layoutId="terreno-nav"
                                            className="absolute inset-0 rounded-full bg-sbr-navy"
                                            transition={{
                                                type: "spring",
                                                bounce: 0.15,
                                                duration: 0.4,
                                            }}
                                        />
                                    )}
                                    <span className="relative">{s.label}</span>
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </div>
    );
}

/* ------------------------------------------------------------------
   2 · El lote — the photo of the site next to a drawn plot, so
   "90 m²" becomes something you can picture.
   ------------------------------------------------------------------ */
function LotSection({ p, onPlan }: { p: TerrenoPage; onPlan?: () => void }) {
    const { dims, area } = useOffer(p);
    return (
        <section id="lote" className="scroll-mt-28 bg-white pb-20 pt-28 sm:pb-28 sm:pt-36">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
                <Reveal>
                    <div className="relative">
                        <FadeImage
                            src={uploadSrc(p.availabilityImg)}
                            alt={`Vista del desarrollo ${p.name}`}
                            className="aspect-[4/3] w-full rounded-xl"
                        />
                        {p.locationCaption && (
                            <span className="material absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ink">
                                <MapPin className="size-3.5 text-sbr-blue" />{" "}
                                {p.locationCaption}
                            </span>
                        )}
                        {/* Plot drawing overlaps the photo on desktop: depth without another section */}
                        {dims && area && (
                            <div className="relative z-10 mx-4 -mt-16 sm:mx-10 lg:absolute lg:-bottom-10 lg:-right-10 lg:mx-0 lg:mt-0 lg:w-[22rem]">
                                <LotDiagram w={dims[0]} h={dims[1]} area={area} />
                            </div>
                        )}
                    </div>
                </Reveal>
                <Reveal delay={0.08}>
                    <SectionTitle
                        eyebrow="Disponibilidad"
                        title="Encuentra tu lote ideal"
                        sub="Consulta los lotes disponibles y elige el que mejor se adapte a tu proyecto. Los lugares son limitados."
                    />
                    {onPlan && (
                        <button
                            type="button"
                            onClick={onPlan}
                            className="group pressable mt-8 flex w-full items-center gap-4 rounded-xl bg-canvas p-3 pr-5 text-left ring-1 ring-line hover:ring-line-strong"
                        >
                            <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-white">
                                <FadeImage
                                    src={uploadSrc(p.availabilityPlanImg)}
                                    alt=""
                                    className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold">
                                    Plano de disponibilidad
                                </span>
                                <span className="mt-0.5 block text-sm text-ink-3">
                                    Lotes marcados en amarillo · toca para ampliar
                                </span>
                            </span>
                            <Maximize2 className="size-5 text-sbr-blue transition-transform group-hover:scale-110" />
                        </button>
                    )}
                    {!onPlan && p.heroCtaLabel && (
                        <a href="#contacto" className="btn btn-primary mt-8">
                            {p.heroCtaLabel} <ArrowRight className="size-4" />
                        </a>
                    )}
                </Reveal>
            </div>
        </section>
    );
}

/** Plot outline with dimension lines. Draws itself in when it scrolls into view. */
function LotDiagram({ w, h, area }: { w: number; h: number; area: number }) {
    // Long side runs horizontally; keep the real proportion.
    const long = Math.max(w, h);
    const short = Math.min(w, h);
    const W = 240;
    const H = Math.max(24, Math.round((W * short) / long));
    const x0 = 44;
    const y0 = 30;
    const draw = {
        hidden: { pathLength: 0, opacity: 0 },
        show: {
            pathLength: 1,
            opacity: 1,
            transition: { type: "spring" as const, bounce: 0, duration: 1.4 },
        },
    };
    return (
        <figure className="rounded-xl bg-white p-5 shadow-[var(--shadow-lift)] ring-1 ring-line/70">
            <figcaption className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">
                    Tu lote
                </span>
                <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums">
                    {formatArea(area)}
                </span>
            </figcaption>
            <motion.svg
                viewBox={`0 0 ${W + x0 + 20} ${H + y0 + 34}`}
                className="mt-3 w-full"
                role="img"
                aria-label={`Lote de ${short} metros de frente por ${long} metros de fondo`}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            >
                <defs>
                    <pattern
                        id="lot-hatch"
                        width="8"
                        height="8"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                    >
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="8"
                            stroke="var(--color-sbr-green)"
                            strokeOpacity="0.28"
                            strokeWidth="3"
                        />
                    </pattern>
                </defs>
                <motion.rect
                    x={x0}
                    y={y0}
                    width={W}
                    height={H}
                    rx="3"
                    fill="url(#lot-hatch)"
                    variants={{
                        hidden: { opacity: 0 },
                        show: { opacity: 1, transition: { delay: 0.6, duration: 0.6 } },
                    }}
                />
                <motion.rect
                    x={x0}
                    y={y0}
                    width={W}
                    height={H}
                    rx="3"
                    fill="none"
                    stroke="var(--color-sbr-green-ink)"
                    strokeWidth="2.5"
                    variants={draw}
                />
                {/* Top dimension: fondo */}
                <motion.g
                    variants={{
                        hidden: { opacity: 0 },
                        show: { opacity: 1, transition: { delay: 0.9 } },
                    }}
                    stroke="var(--color-ink-3)"
                    strokeWidth="1"
                >
                    <line x1={x0} y1={y0 - 14} x2={x0 + W} y2={y0 - 14} />
                    <line x1={x0} y1={y0 - 19} x2={x0} y2={y0 - 9} />
                    <line x1={x0 + W} y1={y0 - 19} x2={x0 + W} y2={y0 - 9} />
                    {/* Left dimension: frente */}
                    <line x1={x0 - 14} y1={y0} x2={x0 - 14} y2={y0 + H} />
                    <line x1={x0 - 19} y1={y0} x2={x0 - 9} y2={y0} />
                    <line x1={x0 - 19} y1={y0 + H} x2={x0 - 9} y2={y0 + H} />
                </motion.g>
                <motion.g
                    variants={{
                        hidden: { opacity: 0 },
                        show: { opacity: 1, transition: { delay: 1 } },
                    }}
                    fontFamily="var(--font-sans)"
                    fontSize="12"
                    fontWeight="600"
                    fill="var(--color-ink-2)"
                >
                    <text x={x0 + W / 2} y={y0 - 19} textAnchor="middle">
                        {long} m · fondo
                    </text>
                    <text
                        x={x0 - 20}
                        y={y0 + H / 2}
                        textAnchor="middle"
                        transform={`rotate(-90 ${x0 - 20} ${y0 + H / 2})`}
                    >
                        {short} m
                    </text>
                    <text
                        x={x0 + W / 2}
                        y={y0 + H + 24}
                        textAnchor="middle"
                        fill="var(--color-ink-3)"
                        fontWeight="500"
                    >
                        Frente a la calle · {short} m
                    </text>
                </motion.g>
            </motion.svg>
        </figure>
    );
}

/* ------------------------------------------------------------------
   3 · Por qué aquí — bento instead of four equal cards: the lead
   reason gets the most room, the rest vary in shape.
   ------------------------------------------------------------------ */
// Card shapes for the 12-column bento: 7/5 on the first row, 6/6 on the second.
const BENTO: { span: string; layout: "col" | "fill" | "row" }[] = [
    { span: "lg:col-span-7", layout: "col" },
    { span: "lg:col-span-5", layout: "fill" },
    { span: "lg:col-span-6", layout: "row" },
    { span: "lg:col-span-6", layout: "row" },
];

function WhySection({ p }: { p: TerrenoPage }) {
    return (
        <section id="por-que" className="scroll-mt-28 bg-canvas py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle
                        eyebrow="Por qué aquí"
                        title="Todo lo que tu patrimonio merece"
                        sub="Construye con tranquilidad sobre bases sólidas."
                    />
                </Reveal>
                <div className="mt-12 grid gap-4 lg:grid-cols-12">
                    {p.cards.map((card, i) => {
                        // Past the designed four, cards keep pairing up 6/6.
                        const shape = BENTO[i] ?? {
                            span: "lg:col-span-6",
                            layout: "row" as const,
                        };
                        // A lone last card on a 6/6 row takes the full width.
                        const lone = i >= 2 && i === p.cards.length - 1 && i % 2 === 0;
                        return (
                            <WhyCard
                                key={i}
                                card={card}
                                index={i}
                                className={lone ? "lg:col-span-12" : shape.span}
                                layout={shape.layout}
                            />
                        );
                    })}
                </div>

                {/* A light conversion point where the original page had a second form */}
                <Reveal>
                    <div className="mt-4 flex flex-col items-start justify-between gap-5 rounded-xl bg-sbr-blue px-6 py-6 text-white sm:flex-row sm:items-center sm:px-8">
                        <p className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                            ¿Quieres verlo en persona? Te llevamos al predio.
                        </p>
                        <a
                            href="#contacto"
                            className="btn shrink-0 bg-white text-sbr-blue hover:bg-sbr-blue-50"
                        >
                            Agenda tu visita <ArrowRight className="size-4" />
                        </a>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function WhyCard({
    card,
    index,
    className = "",
    layout = "col",
}: {
    card: TerrenoPage["cards"][number];
    index: number;
    className?: string;
    /** col: image on top at its native 16:9 · fill: image stretches to match its row (anchored to the
     *  bottom, where the editor's artwork puts its caption) · row: image beside the text. */
    layout?: "col" | "fill" | "row";
}) {
    // Card artwork carries baked-in captions, so 16:9 images are never cropped.
    const media =
        layout === "row"
            ? "aspect-video sm:w-[52%] sm:shrink-0 sm:self-start"
            : layout === "fill"
              ? "aspect-video lg:aspect-auto lg:min-h-64 lg:flex-1"
              : "aspect-video";
    return (
        <Reveal delay={(index % 2) * 0.06} className={`h-full ${className}`}>
            <article
                className={`group flex h-full overflow-hidden rounded-xl bg-white ring-1 ring-line/70 transition-shadow duration-300 hover:shadow-[var(--shadow-card)] ${
                    layout === "row" ? "flex-col sm:flex-row" : "flex-col"
                }`}
            >
                {card.image && (
                    <div className={`relative overflow-hidden ${media}`}>
                        <FadeImage
                            src={uploadSrc(card.image)}
                            alt=""
                            className={`absolute inset-0 size-full transition-transform duration-700 group-hover:scale-[1.04] ${layout === "fill" ? "object-bottom" : ""}`}
                        />
                    </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col p-6">
                    <span className="font-display text-sm font-bold tabular-nums text-sbr-green-ink">
                        {String(index + 1).padStart(2, "0")}
                    </span>
                    {card.title && <h3 className="mt-2 text-xl font-bold">{card.title}</h3>}
                    {card.description && (
                        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
                            {card.description}
                        </p>
                    )}
                </div>
            </article>
        </Reveal>
    );
}

/* ------------------------------------------------------------------
   4 · Precio — financing pitch and the offer card share one dark
   stage; the 50/50 split is drawn, not just described.
   ------------------------------------------------------------------ */
function PriceSection({ p }: { p: TerrenoPage }) {
    const { price, dims, downPct, months } = useOffer(p);
    const down = downPct ? Math.round((price * downPct) / 100) : 0;
    const rest = price - down;
    const hasOffer = !!(p.offerPrice || p.offerFeatures.length);
    return (
        <section
            id="precio"
            className="relative scroll-mt-28 overflow-hidden bg-sbr-navy py-20 text-white sm:py-28"
        >
            <div className="pointer-events-none absolute -left-40 -top-40 size-[36rem] rounded-full bg-sbr-blue-light/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-48 right-0 size-[28rem] rounded-full bg-sbr-green/10 blur-3xl" />
            <div
                className={`relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:gap-20 ${hasOffer ? "lg:grid-cols-[1fr_minmax(0,30rem)]" : ""}`}
            >
                <Reveal>
                    <Eyebrow tone="green">Financiamiento</Eyebrow>
                    {p.financingHeading && (
                        <h2 className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-extrabold text-white">
                            {p.financingHeading}
                        </h2>
                    )}
                    {p.financingBody && (
                        <p className="mt-6 max-w-xl whitespace-pre-line text-lg leading-relaxed text-white/75">
                            {p.financingBody}
                        </p>
                    )}
                    <a href="#contacto" className="btn btn-glass mt-10">
                        Solicita información <ArrowRight className="size-4" />
                    </a>
                </Reveal>

                {hasOffer && (
                    <Reveal delay={0.08}>
                        <div className="overflow-hidden rounded-[1.5rem] bg-white text-ink shadow-[var(--shadow-lift)]">
                            {p.offerLandImg && (
                                <div className="relative h-44 sm:h-52">
                                    <FadeImage
                                        src={uploadSrc(p.offerLandImg)}
                                        alt={
                                            p.offerDimensions
                                                ? `Lote de ${p.offerDimensions}`
                                                : ""
                                        }
                                        className="size-full"
                                    />
                                    {p.offerFinePrint && (
                                        <span className="chip absolute left-4 top-4 bg-sbr-green text-sbr-navy-950">
                                            {p.offerFinePrint}
                                        </span>
                                    )}
                                </div>
                            )}
                            <div className="p-6 sm:p-7">
                                <p className="eyebrow">La oferta · Una inversión a tu medida</p>
                                {p.offerPrice && (
                                    <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
                                        <span className="text-sm text-ink-3">Desde</span>
                                        <span className="font-display text-5xl font-extrabold tracking-[-0.035em] tabular-nums">
                                            {price ? formatPrice(price) : p.offerPrice}
                                        </span>
                                        {p.offerPriceSuffix && (
                                            <span className="text-base font-semibold text-ink-3">
                                                {p.offerPriceSuffix}
                                            </span>
                                        )}
                                    </div>
                                )}
                                {p.offerDimensions && (
                                    <p className="mt-1 text-sm text-ink-2">
                                        Dimensiones:{" "}
                                        <strong className="font-semibold text-ink">
                                            {dims
                                                ? `${dims[0]} m × ${dims[1]} m`
                                                : p.offerDimensions}
                                        </strong>
                                    </p>
                                )}

                                {price > 0 && downPct ? (
                                    <div className="mt-6" aria-label={p.offerPeriod}>
                                        <div className="flex h-3 gap-1 overflow-hidden rounded-full">
                                            <motion.span
                                                className="h-full rounded-full bg-sbr-green"
                                                initial={{ width: 0 }}
                                                whileInView={{ width: `${downPct}%` }}
                                                viewport={{ once: true }}
                                                transition={{
                                                    type: "spring",
                                                    bounce: 0,
                                                    duration: 1,
                                                    delay: 0.2,
                                                }}
                                            />
                                            <span className="h-full flex-1 rounded-full bg-[repeating-linear-gradient(135deg,var(--color-sbr-blue-100)_0_6px,var(--color-sbr-blue-50)_6px_12px)]" />
                                        </div>
                                        <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <dt className="flex items-center gap-1.5 text-ink-3">
                                                    <span className="size-2 rounded-full bg-sbr-green" />{" "}
                                                    Hoy · {downPct}% de enganche
                                                </dt>
                                                <dd className="font-display mt-0.5 text-xl font-bold tabular-nums">
                                                    {formatPrice(down)}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="flex items-center gap-1.5 text-ink-3">
                                                    <span className="size-2 rounded-full bg-sbr-blue-100 ring-1 ring-sbr-blue/30" />{" "}
                                                    {months
                                                        ? `En ${months} ${months === 1 ? "mes" : "meses"}`
                                                        : "Para liquidar"}
                                                </dt>
                                                <dd className="font-display mt-0.5 text-xl font-bold tabular-nums">
                                                    {formatPrice(rest)}
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>
                                ) : (
                                    p.offerPeriod && (
                                        <p className="mt-4 text-sm text-ink-2">
                                            {p.offerPeriod}
                                        </p>
                                    )
                                )}

                                {p.offerFeatures.length > 0 && (
                                    <ul className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                                        {p.offerFeatures.map((f) => (
                                            <li
                                                key={f}
                                                className="chip bg-sbr-green-50 py-1.5 text-sm text-sbr-green-ink"
                                            >
                                                <Check className="size-3.5" strokeWidth={3} />{" "}
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <a href="#contacto" className="btn btn-primary mt-6 w-full">
                                    Aparta tu lote <ArrowRight className="size-4" />
                                </a>
                            </div>
                        </div>
                    </Reveal>
                )}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------
   5 · Proceso — a track that fills 1:1 with scroll, lighting each
   step as you reach it.
   ------------------------------------------------------------------ */
const ICON_NAMES = new Set<string>(iconNames);

function StepIcon({ name }: { name: string }) {
    // Editors pick any lucide icon by name; unknown names fall back to a check.
    if (!ICON_NAMES.has(name)) return <Check className="size-6" />;
    return (
        <DynamicIcon
            name={name as IconName}
            className="size-6"
            fallback={() => <span className="size-6" />}
        />
    );
}

const NUMBER_WORDS = ["", "Un", "Dos", "Tres", "Cuatro", "Cinco", "Seis"];

function ProcessSection({ p, preview }: { p: TerrenoPage; preview: boolean }) {
    const ref = useRef<HTMLOListElement>(null);
    const container = useScrollContainer();
    const { scrollYProgress } = useScroll({
        target: ref,
        container,
        offset: ["start 80%", "end 55%"],
    });
    const n = p.steps.length;
    const [scrolled, setReached] = useState(0);
    // The panel preview scrolls its own pane, not the page: show every step lit.
    const reached = preview ? n : scrolled;
    useMotionValueEvent(scrollYProgress, "change", (v) =>
        setReached(v <= 0.001 ? 0 : Math.min(n, Math.floor(v * Math.max(1, n - 1) + 0.05) + 1)),
    );
    const cols = [
        "",
        "lg:grid-cols-1",
        "lg:grid-cols-2",
        "lg:grid-cols-3",
        "lg:grid-cols-4",
        "lg:grid-cols-5",
        "lg:grid-cols-6",
    ][Math.min(n, 6)];
    const inset = `${50 / Math.min(n, 6)}%`;

    return (
        <section id="proceso" className="scroll-mt-28 bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle
                        center
                        eyebrow="Proceso"
                        title="Adquirirlo es muy sencillo"
                        sub={`${NUMBER_WORDS[n] ?? n} ${n === 1 ? "paso" : "pasos"} para tener tu terreno.`}
                    />
                </Reveal>

                <ol ref={ref} className={`relative mt-14 grid gap-0 lg:mt-20 ${cols}`}>
                    {/* Desktop track: icon-center to icon-center */}
                    {n > 1 && (
                        <div
                            className="absolute top-7 hidden h-0.5 rounded-full bg-line lg:block"
                            style={{ left: inset, right: inset }}
                            aria-hidden
                        >
                            <motion.div
                                className="h-full origin-left rounded-full bg-sbr-green"
                                style={{ scaleX: preview ? 1 : scrollYProgress }}
                            />
                        </div>
                    )}

                    {p.steps.map((s, i) => {
                        const on = i < reached;
                        return (
                            <li
                                key={i}
                                className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:items-center lg:px-5 lg:pb-0 lg:text-center"
                            >
                                {/* Mobile connector to the next step */}
                                {i < n - 1 && (
                                    <span
                                        aria-hidden
                                        className="absolute bottom-0 left-7 top-14 w-0.5 -translate-x-1/2 bg-line lg:hidden"
                                    >
                                        <span
                                            className={`block h-full origin-top bg-sbr-green transition-transform duration-500 ${i + 1 < reached ? "scale-y-100" : "scale-y-0"}`}
                                        />
                                    </span>
                                )}
                                <span
                                    className={`relative z-10 grid size-14 shrink-0 place-items-center rounded-full ring-4 ring-white transition-[background-color,color,box-shadow] duration-500 ${
                                        on
                                            ? "bg-sbr-green text-sbr-navy-950 shadow-[0_8px_20px_-8px_rgb(0_191_90/0.8)]"
                                            : "bg-canvas text-ink-3"
                                    }`}
                                >
                                    <StepIcon name={s.icon} />
                                </span>
                                <div className="min-w-0 pt-1 lg:pt-6">
                                    <p className="font-display text-sm font-bold tabular-nums text-ink-3">
                                        Paso {String(s.step).padStart(2, "0")}
                                    </p>
                                    {s.title && (
                                        <h3 className="mt-1 text-xl font-bold">{s.title}</h3>
                                    )}
                                    {s.description.map((d) => (
                                        <p
                                            key={d}
                                            className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2"
                                        >
                                            {d}
                                        </p>
                                    ))}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------
   6 · Ubicación — one framed stage that switches between the live
   map and the annotated reference sketch.
   ------------------------------------------------------------------ */
type MapView = "mapa" | "croquis";

function LocationSection({ p }: { p: TerrenoPage }) {
    const hasCoords = !!(p.locationLat && p.locationLng);
    const hasMap = (hasCoords && HAS_MAPS_API) || !!p.locationMapEmbed;
    const hasSketch = !!p.locationImg;
    const [view, setView] = useState<MapView>(hasMap ? "mapa" : "croquis");
    const chipsText = p.locationChips.map((c) => c.text).join(", ");

    return (
        <section id="ubicacion" className="scroll-mt-28 bg-canvas py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <SectionTitle
                            eyebrow="Ubicación"
                            title="En el lugar correcto"
                            sub={p.locationCaption || undefined}
                        />
                        {hasMap && hasSketch && (
                            <Segmented<MapView>
                                label="Vista de ubicación"
                                layoutId="terreno-map-view"
                                value={view}
                                onChange={setView}
                                options={[
                                    { value: "mapa", label: "Mapa", icon: <MapIcon /> },
                                    { value: "croquis", label: "Croquis", icon: <MapPin /> },
                                ]}
                            />
                        )}
                    </div>
                </Reveal>

                <Reveal>
                    {/* isolate: keep the map's z-indexed layers below the floating chrome */}
                    <div className="relative isolate mt-10 h-[min(72vh,620px)] min-h-[420px] overflow-hidden rounded-xl bg-[#e8edf4] ring-1 ring-line">
                        {hasCoords && HAS_MAPS_API ? (
                            <SingleMap
                                lat={p.locationLat!}
                                lon={p.locationLng!}
                                className="size-full"
                            />
                        ) : p.locationMapEmbed ? (
                            <iframe
                                src={p.locationMapEmbed}
                                title={`Mapa de ${p.name}`}
                                className="size-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        ) : null}
                        <AnimatePresence initial={false}>
                            {hasSketch && view === "croquis" && (
                                <motion.div
                                    key="croquis"
                                    className="absolute inset-0 z-[900] grid place-items-center bg-[#eef1ec]"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <img
                                        src={uploadSrc(p.locationImg)}
                                        alt={`Croquis de ubicación${chipsText ? `: ${chipsText}` : ""}`}
                                        loading="lazy"
                                        className="h-full w-auto max-w-full object-contain"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="material absolute inset-x-3 bottom-3 z-[1000] rounded-2xl p-4 shadow-[var(--shadow-float)] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[22rem] sm:p-5">
                            <p className="font-display text-lg font-bold tracking-tight">
                                {p.name}
                            </p>
                            {p.locationChips.length > 0 && (
                                <ul className="mt-2 flex flex-wrap gap-2">
                                    {p.locationChips.map((c) => (
                                        <li
                                            key={c.text}
                                            className="chip bg-sbr-blue-50 text-sbr-blue"
                                        >
                                            <MapPin className="size-3.5" /> {c.text}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {hasCoords && (
                                <a
                                    href={`https://www.google.com/maps/dir/?api=1&destination=${p.locationLat},${p.locationLng}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-primary mt-4 min-h-10 w-full text-sm"
                                >
                                    <Navigation className="size-4" /> Cómo llegar
                                </a>
                            )}
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------
   7 · Contacto — single, final form over the street photo.
   ------------------------------------------------------------------ */
function ContactSection({ p, preview }: { p: TerrenoPage; preview: boolean }) {
    const phoneDigits = p.contactPhone.replace(/\D/g, "").slice(-10);
    const wa = waHref(p);
    return (
        <section
            id="contacto"
            className="relative isolate scroll-mt-28 overflow-hidden bg-sbr-navy-950 pb-32 pt-20 text-white sm:py-28"
        >
            {p.contactBgImg && (
                <FadeImage
                    src={uploadSrc(p.contactBgImg)}
                    alt=""
                    aria-hidden
                    className="absolute inset-0 -z-10 size-full"
                />
            )}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(4_25_44/0.94)_0%,rgb(4_25_44/0.8)_45%,rgb(4_25_44/0.55)_100%)]" />

            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-20">
                <Reveal>
                    <Eyebrow tone="green">Contacto</Eyebrow>
                    <h2 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-extrabold text-white">
                        {p.contactHeading}
                    </h2>
                    <ul className="mt-8 space-y-4 text-white/85">
                        {p.contactAddress && (
                            <InfoRow icon={<MapPin />}>{p.contactAddress}</InfoRow>
                        )}
                        {p.contactHours && <InfoRow icon={<Clock />}>{p.contactHours}</InfoRow>}
                        {phoneDigits && (
                            <InfoRow icon={<Phone />}>
                                <a
                                    href={`tel:+52${phoneDigits}`}
                                    className="font-semibold text-white tabular-nums hover:underline"
                                >
                                    {p.contactPhone}
                                </a>
                            </InfoRow>
                        )}
                    </ul>
                    <div className="mt-10 flex flex-wrap gap-3">
                        {wa && (
                            <a
                                href={wa}
                                target="_blank"
                                rel="noreferrer"
                                className="btn bg-[#25d366] text-white hover:brightness-105"
                            >
                                <MessageCircle className="size-4" /> Escríbenos por WhatsApp
                            </a>
                        )}
                        {phoneDigits && (
                            <a href={`tel:+52${phoneDigits}`} className="btn btn-glass">
                                <Phone className="size-4" /> Llamar
                            </a>
                        )}
                    </div>
                </Reveal>
                <Reveal delay={0.08}>
                    <TerrenoLeadForm p={p} preview={preview} />
                </Reveal>
            </div>
        </section>
    );
}

function InfoRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <li className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-sbr-green [&_svg]:size-4">
                {icon}
            </span>
            <span className="pt-1.5">{children}</span>
        </li>
    );
}

function TerrenoLeadForm({ p, preview }: { p: TerrenoPage; preview: boolean }) {
    return (
        <LeadForm
            disabled={preview}
            successTitle="¡Cita solicitada!"
            send={(d) =>
                createConqsQuote({
                    quoteData: {
                        name: d.name,
                        phone: d.phone,
                        consent: true,
                        pageSlug: p.slug,
                        pageName: p.name,
                    } as Parameters<typeof createConqsQuote>[0]["quoteData"],
                })
            }
            // Only when the endpoint fails: hand the same lead over through WhatsApp.
            fallback={(d) =>
                waHref(
                    p,
                    `Hola, soy ${d.name || "un cliente"}. Me interesa un lote en ${p.name}${p.offerPrice ? ` (${p.offerPrice})` : ""}. ¿Me agendan una visita? Mi teléfono: ${d.phone}.`,
                )
            }
        />
    );
}

/* ------------------------------------------------------------------ */

function MobileActionBar({ p, hidden }: { p: TerrenoPage; hidden: boolean }) {
    const { price } = useOffer(p);
    const wa = waHref(p);
    return (
        <AnimatePresence>
            {!hidden && (
                <motion.div
                    initial={{ y: 96, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 96, opacity: 0 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
                >
                    <div className="material flex items-center gap-3 rounded-2xl p-2 pl-4 shadow-[var(--shadow-float)]">
                        <div className="min-w-0 flex-1">
                            {p.offerPrice ? (
                                <>
                                    <p className="text-[11px] font-medium text-ink-3">
                                        Lotes desde
                                    </p>
                                    <p className="font-display truncate text-lg font-extrabold leading-tight tabular-nums">
                                        {price ? formatPrice(price) : p.offerPrice}
                                        {p.offerPriceSuffix && (
                                            <span className="ml-1 text-sm font-semibold text-ink-3">
                                                {p.offerPriceSuffix}
                                            </span>
                                        )}
                                    </p>
                                </>
                            ) : (
                                <p className="font-display truncate text-base font-bold leading-tight">
                                    {p.name}
                                </p>
                            )}
                        </div>
                        {wa && (
                            <a
                                href={wa}
                                target="_blank"
                                rel="noreferrer"
                                className="pressable grid size-11 place-items-center rounded-full bg-[#25d366] text-white"
                                aria-label="WhatsApp"
                            >
                                <MessageCircle className="size-5" />
                            </a>
                        )}
                        <a href="#contacto" className="btn btn-primary">
                            Agendar visita
                        </a>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
