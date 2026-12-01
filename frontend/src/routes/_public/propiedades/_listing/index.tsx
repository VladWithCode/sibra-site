import { useDeferredValue, useEffect, useState, type ReactNode } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import {
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
    Map as MapIcon,
    RotateCcw,
    Search,
    SearchX,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { trackPixel } from "@/lib/metaPixel";
import {
    PropertyListingSearchSchema,
    propertyListingSearchToFilters,
    type TListingSearch,
} from "@/components/properties/propertyListingSearch";
import { getPropertyFilteredListingOpts } from "@/queries/properties";
import type { TPropertyType } from "@/queries/type";
import { formatPrice, pluralType, typeLabel } from "@/lib/siteFormat";
import { PropertyCard, PropertyCardSkeleton } from "@/components/site/PropertyCard";
import { PropertyMap } from "@/components/site/SiteMap";
import { Segmented } from "@/components/site/ui";

type Sort = NonNullable<TListingSearch["orden"]>;
type Vista = "list" | "map";

const SORTS: { value: Sort; label: string }[] = [
    { value: "recientes", label: "Más recientes" },
    { value: "precio-asc", label: "Menor precio" },
    { value: "precio-desc", label: "Mayor precio" },
    { value: "superficie", label: "Mayor superficie" },
];
const TYPES: TPropertyType[] = ["casa", "apartamento", "terreno"];
const PRICE_STEPS = [500_000, 1_000_000, 2_000_000, 3_500_000, 5_000_000];
// One page holds the whole catalog today; the pager appears if it outgrows it.
const PER_PAGE = 48;
// Filters with no control in the toolbar still narrow results when they come in the URL.
const EXTRA_FILTERS = [
    "contract",
    "minPrice",
    "baths",
    "minSqMt",
    "maxSqMt",
    "minLotSize",
    "maxLotSize",
    "minYearBuilt",
] as const;

const listQuery = (search: TListingSearch) =>
    getPropertyFilteredListingOpts({
        ...propertyListingSearchToFilters(search),
        perPage: search.perPage ?? PER_PAGE,
    });

export const Route = createFileRoute("/_public/propiedades/_listing/")({
    component: ListingPage,
    validateSearch: (search) => PropertyListingSearchSchema.parse(search),
    loaderDeps: ({ search }) => ({ search }),
    loader: ({ context, deps }) => {
        // Prefetch without blocking: the toolbar renders at once, results stream in.
        context.queryClient.prefetchQuery(listQuery(deps.search));
    },
});

function ListingPage() {
    const search = Route.useSearch();
    const navigate = useNavigate({ from: Route.fullPath });
    const set = (patch: Partial<TListingSearch>) =>
        navigate({
            // Any filter change starts over at page 1.
            search: (prev) => ({ ...prev, page: undefined, ...patch }),
            replace: true,
            resetScroll: false,
        });

    // Text field updates instantly; the server query follows the deferred value.
    const [text, setText] = useState(search.q ?? "");
    const deferredText = useDeferredValue(text);
    useEffect(() => {
        const t = setTimeout(() => {
            if ((search.q ?? "") !== deferredText.trim())
                set({ q: deferredText.trim() || undefined });
        }, 250);
        return () => clearTimeout(t);
    }, [deferredText]);

    // Report each distinct search (filters only; view, sort and paging are not searches).
    const { view: _v, page: _p, perPage: _pp, orden: _o, ...searchFilters } = search;
    const searchString = Object.entries(searchFilters)
        .filter(([, v]) => v !== undefined && v !== "")
        .map(([k, v]) => `${k}=${v}`)
        .join(" ");
    useEffect(() => {
        if (searchString) trackPixel("Search", { search_string: searchString });
    }, [searchString]);

    const { data, isPending, isFetching, isError, refetch } = useQuery({
        ...listQuery(search),
        placeholderData: keepPreviousData,
    });
    const results = data?.properties ?? [];
    const pagination = data?.pagination;
    const [hovered, setHovered] = useState<string | null>(null);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const vista: Vista = search.view ?? "list";
    const extraActive = EXTRA_FILTERS.filter((k) => search[k] !== undefined).length;
    const activeFilters =
        Number(!!search.propType) +
        Number(search.beds !== undefined) +
        Number(!!search.maxPrice) +
        extraActive;
    const clearFilters = {
        propType: undefined,
        beds: undefined,
        maxPrice: undefined,
        ...Object.fromEntries(EXTRA_FILTERS.map((k) => [k, undefined])),
    };
    const heading =
        search.contract === "renta" ? "Propiedades en renta" : "Propiedades en venta";

    return (
        <MotionConfig transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
            <div className="site bg-canvas pt-24 sm:pt-28">
                {/* Page heading */}
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <p className="eyebrow">Catálogo</p>
                    <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold">
                            {heading}
                        </h1>
                        <p className="pb-2 text-sm text-ink-3" aria-live="polite">
                            {isPending
                                ? "Cargando…"
                                : `${pagination?.total ?? results.length} ${pagination?.total === 1 ? "propiedad" : "propiedades"}`}
                        </p>
                    </div>
                </div>

                {/* Sticky translucent toolbar */}
                <div className="sticky top-[5.5rem] z-30 mt-6 px-3 sm:top-24 sm:px-5">
                    <div className="material mx-auto flex max-w-7xl flex-wrap items-center gap-2 rounded-2xl p-2 shadow-[var(--shadow-float)]">
                        <label className="relative min-w-0 flex-1 basis-full sm:basis-60">
                            <span className="sr-only">Buscar propiedades</span>
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-3" />
                            <input
                                type="search"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Buscar colonia, calle, ciudad…"
                                className="h-11 w-full rounded-xl bg-ink/[0.05] pl-10 pr-10 text-[0.9375rem] placeholder:text-ink-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sbr-blue-light/50"
                            />
                            {isFetching && !isPending && (
                                <span
                                    className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-sbr-blue/30 border-t-sbr-blue"
                                    aria-hidden
                                />
                            )}
                        </label>

                        <div className="hidden md:block">
                            <Segmented<"todas" | TPropertyType>
                                label="Tipo"
                                layoutId="list-tipo"
                                value={search.propType ?? "todas"}
                                onChange={(v) =>
                                    set({ propType: v === "todas" ? undefined : v })
                                }
                                options={[
                                    { value: "todas", label: "Todas" },
                                    ...TYPES.map((t) => ({ value: t, label: pluralType(t) })),
                                ]}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setFiltersOpen((v) => !v)}
                            aria-expanded={filtersOpen}
                            className={`pressable relative flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold sm:flex-none ${filtersOpen ? "bg-sbr-blue text-white" : "bg-ink/[0.05] hover:bg-ink/[0.08]"}`}
                        >
                            <SlidersHorizontal className="size-4" /> Filtros
                            {activeFilters > 0 && (
                                <span
                                    className={`grid size-5 place-items-center rounded-full text-[11px] ${filtersOpen ? "bg-white text-sbr-blue" : "bg-sbr-blue text-white"}`}
                                >
                                    {activeFilters}
                                </span>
                            )}
                        </button>

                        <label className="relative hidden h-11 items-center rounded-xl bg-ink/[0.05] hover:bg-ink/[0.08] sm:flex">
                            <span className="sr-only">Ordenar</span>
                            <ArrowUpDown className="pointer-events-none absolute left-3.5 size-4" />
                            <select
                                value={search.orden ?? "recientes"}
                                onChange={(e) =>
                                    set({
                                        orden:
                                            e.target.value === "recientes"
                                                ? undefined
                                                : (e.target.value as Sort),
                                    })
                                }
                                className="h-full cursor-pointer appearance-none bg-transparent pl-9 pr-4 text-sm font-semibold focus:outline-none"
                            >
                                {SORTS.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <Segmented<Vista>
                            label="Vista"
                            layoutId="list-vista"
                            value={vista}
                            onChange={(v) =>
                                set({ view: v === "list" ? undefined : v, page: search.page })
                            }
                            options={[
                                {
                                    value: "list",
                                    label: <span className="hidden sm:inline">Lista</span>,
                                    ariaLabel: "Lista",
                                    icon: <LayoutGrid />,
                                },
                                {
                                    value: "map",
                                    label: <span className="hidden sm:inline">Mapa</span>,
                                    ariaLabel: "Mapa",
                                    icon: <MapIcon />,
                                },
                            ]}
                        />

                        {/* Filters panel unfolds from the toolbar that owns it */}
                        <AnimatePresence initial={false}>
                            {filtersOpen && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                                    className="w-full overflow-hidden"
                                >
                                    <div className="grid gap-5 border-t border-line/80 px-2 pb-2 pt-4 sm:grid-cols-[auto_auto_1fr] sm:items-end">
                                        <fieldset className="sm:hidden">
                                            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-3">
                                                Ordenar por
                                            </legend>
                                            <ChipGroup
                                                value={search.orden ?? "recientes"}
                                                onChange={(v) =>
                                                    set({
                                                        orden:
                                                            !v || v === "recientes"
                                                                ? undefined
                                                                : (v as Sort),
                                                    })
                                                }
                                                options={SORTS}
                                            />
                                        </fieldset>
                                        <fieldset className="md:hidden">
                                            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-3">
                                                Tipo
                                            </legend>
                                            <ChipGroup
                                                value={search.propType}
                                                onChange={(v) =>
                                                    set({
                                                        propType: v as
                                                            | TPropertyType
                                                            | undefined,
                                                    })
                                                }
                                                options={TYPES.map((t) => ({
                                                    value: t,
                                                    label: typeLabel(t),
                                                }))}
                                            />
                                        </fieldset>
                                        <fieldset>
                                            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-3">
                                                Recámaras
                                            </legend>
                                            <ChipGroup
                                                value={
                                                    search.beds
                                                        ? String(search.beds)
                                                        : undefined
                                                }
                                                onChange={(v) =>
                                                    set({ beds: v ? Number(v) : undefined })
                                                }
                                                options={[1, 2, 3, 4].map((n) => ({
                                                    value: String(n),
                                                    label: `${n}+`,
                                                }))}
                                            />
                                        </fieldset>
                                        <fieldset>
                                            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-3">
                                                Precio máximo
                                            </legend>
                                            <ChipGroup
                                                value={
                                                    search.maxPrice
                                                        ? String(search.maxPrice)
                                                        : undefined
                                                }
                                                onChange={(v) =>
                                                    set({ maxPrice: v ? Number(v) : undefined })
                                                }
                                                options={PRICE_STEPS.map((n) => ({
                                                    value: String(n),
                                                    label: formatPrice(n)
                                                        .replace(",000,000", " M")
                                                        .replace(",500,000", ".5 M")
                                                        .replace(",000", " mil"),
                                                }))}
                                            />
                                        </fieldset>
                                        {activeFilters > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => set(clearFilters)}
                                                className="pressable inline-flex h-9 items-center gap-1.5 justify-self-start rounded-full px-3 text-sm font-semibold text-sbr-blue hover:bg-sbr-blue-50 sm:justify-self-end"
                                            >
                                                <RotateCcw className="size-4" /> Limpiar filtros
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Results */}
                <div className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8">
                    {isError ? (
                        <EmptyState
                            title="No pudimos cargar las propiedades"
                            body="Revisa tu conexión e inténtalo de nuevo."
                            action={
                                <button className="btn btn-primary" onClick={() => refetch()}>
                                    Reintentar
                                </button>
                            }
                        />
                    ) : vista === "map" ? (
                        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                            <div className="order-2 grid content-start gap-5 sm:grid-cols-2 lg:order-1">
                                {isPending
                                    ? Array.from({ length: 4 }, (_, i) => (
                                          <PropertyCardSkeleton key={i} />
                                      ))
                                    : results.map((p) => (
                                          <PropertyCard
                                              key={p.id}
                                              p={p}
                                              highlighted={hovered === p.id}
                                              onHover={setHovered}
                                          />
                                      ))}
                            </div>
                            <div className="order-1 lg:order-2">
                                {/* isolate: keep the map's z-indexed layers below the floating chrome */}
                                <div className="sticky top-44 isolate h-[55vh] overflow-hidden rounded-xl shadow-[var(--shadow-card)] ring-1 ring-line lg:h-[calc(100dvh-12rem)]">
                                    <PropertyMap
                                        properties={results}
                                        activeId={hovered}
                                        onHover={setHovered}
                                        className="size-full"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : isPending ? (
                        <Grid>
                            {Array.from({ length: 6 }, (_, i) => (
                                <PropertyCardSkeleton key={i} />
                            ))}
                        </Grid>
                    ) : results.length === 0 ? (
                        <EmptyState
                            title="Sin coincidencias"
                            body={
                                search.q
                                    ? `No encontramos propiedades para “${search.q}” con estos filtros.`
                                    : "Ninguna propiedad coincide con estos filtros."
                            }
                            action={
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => {
                                        setText("");
                                        set({ q: undefined, ...clearFilters });
                                    }}
                                >
                                    <X className="size-4" /> Quitar búsqueda y filtros
                                </button>
                            }
                        />
                    ) : (
                        <LayoutGroup>
                            <Grid>
                                <AnimatePresence mode="popLayout" initial={false}>
                                    {results.map((p, i) => (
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
                                            <PropertyCard p={p} priority={i < 3} />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </Grid>
                        </LayoutGroup>
                    )}

                    {pagination && (pagination.hasNext || pagination.hasPrev) && (
                        <nav
                            aria-label="Paginación"
                            className="mt-10 flex items-center justify-center gap-3"
                        >
                            <button
                                type="button"
                                disabled={!pagination.hasPrev}
                                onClick={() =>
                                    set({
                                        page:
                                            pagination.page - 1 > 1
                                                ? pagination.page - 1
                                                : undefined,
                                    })
                                }
                                className="btn btn-ghost disabled:opacity-40"
                            >
                                <ChevronLeft className="size-4" /> Anterior
                            </button>
                            <span className="text-sm tabular-nums text-ink-3">
                                Página {pagination.page} de{" "}
                                {Math.ceil(pagination.total / pagination.perPage)}
                            </span>
                            <button
                                type="button"
                                disabled={!pagination.hasNext}
                                onClick={() => set({ page: pagination.page + 1 })}
                                className="btn btn-ghost disabled:opacity-40"
                            >
                                Siguiente <ChevronRight className="size-4" />
                            </button>
                        </nav>
                    )}
                </div>

                <SellBanner />
            </div>
        </MotionConfig>
    );
}

function Grid({ children }: { children: ReactNode }) {
    return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{children}</div>;
}

function ChipGroup({
    value,
    onChange,
    options,
}: {
    value?: string;
    onChange: (v: string | undefined) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {options.map((o) => {
                const active = value === o.value;
                return (
                    <button
                        key={o.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(active ? undefined : o.value)}
                        className={`pressable h-9 rounded-full border px-3.5 text-sm font-semibold ${
                            active
                                ? "border-sbr-blue bg-sbr-blue text-white"
                                : "border-line bg-white text-ink-2 hover:border-line-strong"
                        }`}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
}

function EmptyState({
    title,
    body,
    action,
}: {
    title: string;
    body: string;
    action?: ReactNode;
}) {
    return (
        <div className="mx-auto grid max-w-md justify-items-center py-20 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                <SearchX className="size-7" />
            </span>
            <h2 className="mt-5 text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-ink-2">{body}</p>
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}

function SellBanner() {
    return (
        <section className="bg-sbr-navy">
            <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-extrabold text-white">
                        ¿Quieres vender tu propiedad?
                    </h2>
                    <p className="mt-2 max-w-xl text-white/75">
                        Te ayudamos a vender rápido y al mejor precio. Nuestro equipo se encarga
                        de todo el proceso.
                    </p>
                </div>
                <Link to="/vende-tu-casa" className="btn btn-green shrink-0">
                    Vende tu casa
                </Link>
            </div>
        </section>
    );
}
