import { useLayoutEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    Building2,
    Calculator,
    Check,
    ChevronDown,
    Home as HomeIcon,
    KeyRound,
    LandPlot,
    MapPin,
    Search,
    Tag,
} from "lucide-react";
import {
    featuredImageSrc,
    featuredKindLabel,
    getFeaturedContentOpts,
    type TResolvedFeaturedItem,
} from "@/queries/featured";
import { getPropertyFilteredListingOpts } from "@/queries/properties";
import { useUIStore } from "@/stores/uiStore";
import { formatArea, formatPrice } from "@/lib/siteFormat";
import { FadeImage, Reveal, Segmented, SmartImage } from "@/components/site/ui";
import { PropertyCardSkeleton } from "@/components/site/PropertyCard";
import { useFeaturedVideo } from "@/components/home/FeaturedVideo";

// Total count only: one property per page keeps the payload tiny.
const countQuery = getPropertyFilteredListingOpts({ perPage: 1 });

export const Route = createFileRoute("/_public/")({
    component: HomePage,
    loader: ({ context }) => {
        // Kick off both requests without blocking first paint of the hero.
        context.queryClient.prefetchQuery(getFeaturedContentOpts);
        context.queryClient.prefetchQuery(countQuery);
    },
    head: () => ({
        links: [
            {
                rel: "preload",
                href: "/hero.webp",
                as: "image",
                fetchPriority: "high",
            },
        ],
    }),
});

type Tipo = "todas" | "casa" | "terreno" | "apartamento";

function HomePage() {
    const { setHeaderFloating, setHeaderComplementProps } = useUIStore();
    useLayoutEffect(() => {
        setHeaderFloating(true);
        setHeaderComplementProps({ complementType: "none" });
    }, []);

    return (
        <MotionConfig transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
            <div className="site bg-canvas">
                <Hero />
                <Featured />
                <Services />
                <Legacy />
                <FinalCta />
            </div>
        </MotionConfig>
    );
}

/* ------------------------------------------------------------------ */

function Hero() {
    const navigate = useNavigate();
    const [tipo, setTipo] = useState<Tipo>("todas");
    const [q, setQ] = useState("");
    const { data } = useQuery(countQuery);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        navigate({
            to: "/propiedades",
            search: {
                q: q.trim() || undefined,
                propType: tipo === "todas" ? undefined : tipo,
            },
        });
    };

    return (
        <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-sbr-navy-950 pb-10 pt-32 sm:pb-16">
            <motion.img
                src="/hero.webp"
                alt=""
                aria-hidden
                fetchPriority="high"
                initial={{ scale: 1.08, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0, duration: 1.6 }}
                className="absolute inset-0 -z-10 size-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(4_25_44/0.55)_0%,rgb(4_25_44/0.05)_30%,rgb(4_25_44/0.3)_55%,rgb(4_25_44/0.92)_100%)]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(4_25_44/0.78)_0%,rgb(4_25_44/0.45)_40%,transparent_70%)]" />

            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
                <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
                    <div>
                        <motion.p
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur"
                        >
                            <span className="size-1.5 rounded-full bg-sbr-green" /> Sibra
                            Inmobiliaria · Durango
                        </motion.p>
                        <motion.h1
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.22, duration: 0.8 }}
                            className="mt-5 max-w-3xl text-[clamp(2.75rem,8vw,6.25rem)] font-extrabold text-white"
                        >
                            Casas en todo <span className="text-sbr-green">Durango</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.32 }}
                            className="mt-5 max-w-xl text-lg leading-relaxed text-white/80"
                        >
                            Encuentra casa, departamento o terreno con asesoría de principio a
                            fin — y precalificación incluida.
                        </motion.p>

                        {/* Search is the hero's primary action, not a decoration */}
                        <motion.form
                            onSubmit={submit}
                            role="search"
                            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            transition={{ delay: 0.42, duration: 0.7 }}
                            className="material-dark mt-8 max-w-2xl rounded-[1.5rem] p-2.5 shadow-[var(--shadow-float)]"
                        >
                            <div className="px-1.5 pb-2.5 pt-1">
                                <Segmented<Tipo>
                                    label="Tipo de propiedad"
                                    tone="glass"
                                    layoutId="hero-tipo"
                                    value={tipo}
                                    onChange={setTipo}
                                    options={[
                                        { value: "todas", label: "Todas" },
                                        { value: "casa", label: "Casas" },
                                        { value: "terreno", label: "Terrenos" },
                                        { value: "apartamento", label: "Deptos." },
                                    ]}
                                />
                            </div>
                            <div className="flex gap-2">
                                <label className="relative flex-1">
                                    <span className="sr-only">
                                        Buscar por colonia, calle o ciudad
                                    </span>
                                    <MapPin className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
                                    <input
                                        value={q}
                                        onChange={(e) => setQ(e.target.value)}
                                        placeholder="Colonia, calle o ciudad"
                                        className="h-14 w-full rounded-2xl bg-white pl-12 pr-4 text-base text-ink placeholder:text-ink-3 focus:outline-none focus:ring-4 focus:ring-sbr-blue-light/40"
                                    />
                                </label>
                                <button
                                    type="submit"
                                    className="btn btn-green h-14 rounded-2xl px-5 sm:px-7"
                                >
                                    <Search className="size-5" />
                                    <span className="hidden sm:inline">Buscar</span>
                                </button>
                            </div>
                        </motion.form>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/80"
                        >
                            <Link
                                to="/vende-tu-casa"
                                className="group inline-flex items-center gap-1.5 font-semibold text-white"
                            >
                                ¿Quieres vender? Valuamos tu casa
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <Link to="/precalificaciones" className="hover:text-white">
                                Precalifícate gratis
                            </Link>
                        </motion.div>
                    </div>

                    {/* Live facts card */}
                    <motion.dl
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.55 }}
                        className="material-dark hidden grid-cols-2 divide-x divide-white/15 rounded-2xl text-white lg:grid"
                    >
                        <div className="px-6 py-5">
                            <dt className="text-xs uppercase tracking-[0.12em] text-white/70">
                                Años de experiencia
                            </dt>
                            <dd className="font-display mt-1 text-4xl font-bold tracking-tight">
                                15+
                            </dd>
                        </div>
                        <div className="px-6 py-5">
                            <dt className="text-xs uppercase tracking-[0.12em] text-white/70">
                                Disponibles hoy
                            </dt>
                            <dd className="font-display mt-1 text-4xl font-bold tracking-tight tabular-nums">
                                {data?.pagination.total ?? "—"}
                            </dd>
                        </div>
                    </motion.dl>
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */

function SectionHeader({
    eyebrow,
    title,
    action,
}: {
    eyebrow: string;
    title: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
                <p className="eyebrow">{eyebrow}</p>
                <h2 className="mt-2 text-[clamp(2rem,4vw,3rem)] font-extrabold">{title}</h2>
            </div>
            {action}
        </div>
    );
}

function Featured() {
    const { data, isPending, isError } = useQuery(getFeaturedContentOpts);
    const [expanded, setExpanded] = useState(false);
    const all = data?.items ?? [];
    const visibleCount = data?.visibleCount || 6;
    const items = all.slice(0, visibleCount);
    const more = all.slice(visibleCount);
    if (isError || (!isPending && all.length === 0)) return null;
    return (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal>
                <SectionHeader
                    eyebrow="Oportunidades únicas"
                    title="Destacados para ti"
                    action={
                        <Link to="/propiedades" className="btn btn-ghost">
                            Ver todas las propiedades <ArrowRight className="size-4" />
                        </Link>
                    }
                />
            </Reveal>
            <div className="snap-row -mx-5 mt-10 auto-cols-[min(84vw,380px)] gap-5 px-5 pb-4 [scroll-padding-inline:1.25rem] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible lg:px-0">
                {isPending
                    ? Array.from({ length: 3 }, (_, i) => <PropertyCardSkeleton key={i} />)
                    : items.map((it, i) => <FeaturedCard key={it.id} item={it} index={i} />)}
            </div>

            {/* Items past the panel's visible count unfold on request */}
            <AnimatePresence initial={false}>
                {expanded && more.length > 0 && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                        className="overflow-hidden"
                    >
                        <div className="grid gap-5 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                            {more.map((it, i) => (
                                <FeaturedCard key={it.id} item={it} index={visibleCount + i} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {more.length > 0 && (
                <div className="mt-8 flex justify-center">
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        className="btn btn-ghost"
                    >
                        {expanded ? "Ver menos destacados" : "Ver más destacados"}
                        <ChevronDown
                            className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                    </button>
                </div>
            )}
        </section>
    );
}

function FeaturedCard({ item, index }: { item: TResolvedFeaturedItem; index: number }) {
    const m = item.meta;
    const isProperty = item.kind === "property" && !!m;
    const land = isProperty && !m?.beds && !m?.baths;
    // Featured order decides which cover video plays first.
    const { containerRef, videoElement, controls } = useFeaturedVideo(item.video, index);
    const inner = (
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
            {item.imageAsset ? (
                <SmartImage
                    asset={item.imageAsset}
                    sizes="(min-width: 1024px) 400px, 84vw"
                    target={1080}
                    alt={item.title}
                    className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                />
            ) : item.image ? (
                <FadeImage
                    src={featuredImageSrc(item.image) ?? ""}
                    alt={item.title}
                    className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                />
            ) : (
                <div className="size-full bg-gradient-to-br from-sbr-blue-100 to-sbr-blue-50" />
            )}
            {videoElement}
            <div className="absolute inset-0 bg-gradient-to-t from-sbr-navy-950/90 via-sbr-navy-950/10 to-transparent" />
            <span className="chip absolute left-4 top-4 bg-sbr-green text-sbr-navy-950">
                {isProperty
                    ? m?.contract === "renta"
                        ? "Renta"
                        : "Venta"
                    : featuredKindLabel(item.kind)}
            </span>
            {!item.video && (
                <span className="material absolute right-4 top-4 grid size-10 place-items-center rounded-full text-ink opacity-0 transition-opacity group-hover:opacity-100">
                    <ArrowUpRight className="size-5" />
                </span>
            )}
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                {isProperty && m?.price ? (
                    <>
                        <p className="font-display text-3xl font-extrabold tracking-tight tabular-nums">
                            {formatPrice(m.price)}
                        </p>
                        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold text-white">
                            {item.title}
                        </h3>
                    </>
                ) : (
                    <h3 className="line-clamp-2 text-2xl font-extrabold text-white">
                        {item.title}
                    </h3>
                )}
                {isProperty ? (
                    <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-white/80">
                        {!land && <span>{m?.beds} rec.</span>}
                        {!land && <span>{m?.baths} baños</span>}
                        {(m?.sqMt ?? 0) > 0 && <span>{formatArea(m!.sqMt!)}</span>}
                        {land && <span>Terreno</span>}
                    </p>
                ) : (
                    item.subtitle && (
                        <p className="mt-2 line-clamp-2 text-sm text-white/80">
                            {item.subtitle}
                        </p>
                    )
                )}
            </div>
        </div>
    );
    return (
        <Reveal delay={Math.min(index, 3) * 0.06}>
            {/* Video controls sit beside the link, not inside it (no buttons in <a>). */}
            <div ref={containerRef} className="relative">
                {item.external ? (
                    <a
                        href={item.href}
                        className="group pressable block"
                        target="_blank"
                        rel="noreferrer"
                    >
                        {inner}
                    </a>
                ) : (
                    <Link to={item.href} className="group pressable block">
                        {inner}
                    </Link>
                )}
                {controls}
            </div>
        </Reveal>
    );
}

/* ------------------------------------------------------------------ */

const SERVICES = [
    {
        icon: KeyRound,
        title: "Comprar",
        body: "Casas, departamentos y viviendas para ti y tu familia, con un asesor que te acompaña en cada visita.",
        to: "/propiedades",
        cta: "Explorar propiedades",
        tone: "blue",
    },
    {
        icon: Tag,
        title: "Vender",
        body: "Vende tu propiedad de forma rápida y al mejor precio. Nosotros nos encargamos de todo el proceso.",
        to: "/vende-tu-casa",
        cta: "Valuar mi casa",
        tone: "green",
    },
    {
        icon: Calculator,
        title: "Precalificaciones",
        body: "Te asesoramos para financiar tu casa: Infonavit, Fovissste o crédito bancario.",
        to: "/precalificaciones",
        cta: "Precalificarme",
        tone: "plain",
    },
    {
        icon: Building2,
        title: "Desarrollos",
        body: "Conoce los terrenos y desarrollos que el equipo Sibra tiene en la ciudad.",
        to: "/proyectos",
        cta: "Ver proyectos",
        tone: "plain",
    },
] as const;

function Services() {
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionHeader
                        eyebrow="Nuestros servicios"
                        title="Todo lo que necesitas, en un solo lugar"
                    />
                </Reveal>
                <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {SERVICES.map((s, i) => {
                        const Icon = s.icon;
                        const styles =
                            s.tone === "blue"
                                ? "bg-sbr-blue text-white [--muted:rgb(255_255_255/0.78)]"
                                : s.tone === "green"
                                  ? "bg-sbr-green text-sbr-navy-950 [--muted:rgb(4_25_44/0.75)]"
                                  : "bg-canvas text-ink ring-1 ring-line [--muted:var(--color-ink-2)]";
                        return (
                            <Reveal key={s.title} delay={i * 0.06} className="h-full">
                                <Link
                                    to={s.to}
                                    className={`group pressable flex h-full min-h-72 flex-col rounded-xl p-6 ${styles}`}
                                >
                                    <span
                                        className={`grid size-12 place-items-center rounded-2xl ${s.tone === "plain" ? "bg-white text-sbr-blue shadow-sm" : "bg-white/20"}`}
                                    >
                                        <Icon className="size-6" />
                                    </span>
                                    <h3 className="mt-6 text-2xl font-bold">{s.title}</h3>
                                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--muted)]">
                                        {s.body}
                                    </p>
                                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                                        {s.cta}
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                    </span>
                                </Link>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */

function Legacy() {
    const points = [
        "Estrategias de compra totalmente personalizadas",
        "Acceso a oportunidades antes de que salgan al mercado",
        "Acompañamiento legal y financiero de principio a fin",
    ];
    return (
        <section className="relative overflow-hidden bg-sbr-navy text-white">
            <div className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-sbr-blue-light/30 blur-3xl" />
            <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:items-center">
                <Reveal>
                    <div className="relative">
                        <div
                            className="grid aspect-[5/4] grid-cols-5 grid-rows-5 gap-3"
                            aria-hidden
                        >
                            <div className="col-span-3 row-span-5 overflow-hidden rounded-xl bg-white/5">
                                <img
                                    src="/hero.webp"
                                    alt=""
                                    className="size-full object-cover object-[30%_center]"
                                    loading="lazy"
                                />
                            </div>
                            <div className="col-span-2 row-span-3 grid place-content-center rounded-xl bg-sbr-green p-6 text-sbr-navy-950">
                                <p className="font-display text-[clamp(3.5rem,7vw,5.5rem)] font-extrabold leading-none tracking-[-0.05em]">
                                    15+
                                </p>
                                <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em]">
                                    Años de excelencia
                                </p>
                            </div>
                            <div className="col-span-2 row-span-2 flex flex-col justify-end rounded-xl bg-white/10 p-5">
                                <LandPlot className="size-7 text-sbr-green" />
                                <p className="mt-3 text-sm font-semibold leading-snug text-white">
                                    Durango, Mazatlán y en crecimiento
                                </p>
                            </div>
                        </div>
                    </div>
                </Reveal>
                <Reveal delay={0.08}>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sbr-green">
                        Legado Sibra
                    </p>
                    <h2 className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-extrabold text-white">
                        Más que metros cuadrados. Espacios que elevan tu estilo de vida.
                    </h2>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
                        Una propiedad no es solo una inversión: es el escenario donde se
                        construye tu vida. Combinamos análisis del mercado local con una
                        selección cuidada para ofrecerte espacios pensados para destacar.
                    </p>
                    <ul className="mt-8 space-y-4">
                        {points.map((t) => (
                            <li key={t} className="flex gap-3">
                                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sbr-green text-sbr-navy-950">
                                    <Check className="size-4" strokeWidth={3} />
                                </span>
                                <span className="text-white/90">{t}</span>
                            </li>
                        ))}
                    </ul>
                    <Link to="/nosotros" className="btn btn-glass mt-10">
                        Conoce nuestra historia <ArrowRight className="size-4" />
                    </Link>
                </Reveal>
            </div>
        </section>
    );
}

function FinalCta() {
    return (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal>
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sbr-blue to-sbr-blue-light px-6 py-16 text-center text-white sm:px-16">
                    <HomeIcon className="pointer-events-none absolute -bottom-10 -left-6 size-56 text-white/[0.06]" />
                    <h2 className="mx-auto max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold text-white">
                        ¿Listo para enamorarte a primera vista de tu próxima propiedad?
                    </h2>
                    <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">
                        Únete a nuestra red y sé el primero en conocer las nuevas oportunidades,
                        antes de que nadie más pueda acceder a ellas.
                    </p>
                    <div className="mt-9 flex flex-wrap justify-center gap-3">
                        <Link to="/propiedades" className="btn btn-green">
                            Explorar propiedades <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            to="/contacto"
                            className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20"
                        >
                            Contactar a un agente
                        </Link>
                    </div>
                </div>
            </Reveal>
        </section>
    );
}
