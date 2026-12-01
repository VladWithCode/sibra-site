import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { ArrowLeft, Check, MapPin, MessageCircle, Navigation, Share2 } from "lucide-react";
import { trackPixel } from "@/lib/metaPixel";
import {
    productMetaTags,
    propertyDescription,
    propertyTitle,
    propertyUrl,
    viewContentParams,
} from "@/lib/metaCatalog";
import { removeServerHead } from "@/lib/serverHead";
import { getPropertyBySlugOpts } from "@/queries/properties";
import { HttpError } from "@/queries/httpError";
import type { TProperty } from "@/queries/type";
import {
    DEFAULT_AGENT_PHONE,
    cardTitle,
    contractLabel,
    formatPrice,
    propertyLocation,
    propertyMedia,
    typeLabel,
    waLink,
} from "@/lib/siteFormat";
import { PropertyMarkdown } from "@/components/properties/PropertyMarkdown";
import { Gallery, type GalleryItem } from "@/components/site/Gallery";
import { ContactPanel } from "@/components/site/ContactPanel";
import { PropertyCard } from "@/components/site/PropertyCard";
import { SingleMap } from "@/components/site/SiteMap";
import { FavoriteButton, Reveal, SpecList } from "@/components/site/ui";

export const Route = createFileRoute("/_public/propiedades/_detail/$contract/$slug")({
    component: DetailPage,
    loader: async ({ context, params }) => {
        try {
            return await context.queryClient.ensureQueryData(
                getPropertyBySlugOpts(params.slug, params.contract),
            );
        } catch (err) {
            if (err instanceof HttpError && err.status === 404) throw notFound();
            throw err;
        }
    },
    // Title, description, canonical, OpenGraph and Meta catalog product tags.
    // The Meta Pixel reads the product tags from the DOM, and in production
    // nginx serves index.html for this page unless it passes it to Go, so they
    // must come from here. When the request reaches Go,
    // internal/routes/property_seo.go injects the same set for crawlers and
    // link previews, and DetailPage removes it so none are duplicated.
    // This set must stay complete on its own.
    head: ({ loaderData }) => {
        const property = loaderData?.property;
        if (!property) return {};
        const origin = window.location.origin;
        return {
            meta: [
                { title: `${propertyTitle(property)} | Sibra Inmobiliaria` },
                { name: "description", content: propertyDescription(property) },
                ...productMetaTags(property, origin),
            ],
            links: [{ rel: "canonical", href: propertyUrl(property, origin) }],
        };
    },
    pendingComponent: DetailSkeleton,
    pendingMs: 150,
});

/** Gallery items: main image first, then the gallery in order; captions from named images. */
function galleryItems(p: TProperty): GalleryItem[] {
    const captions = new Map<string, string>();
    for (const n of p.namedImages ?? []) {
        const item = p.media?.find((m) => m.id === n.mediaId);
        if (item && n.caption) captions.set(item.asset.id, n.caption);
    }
    return propertyMedia(p).map((asset) => ({
        id: asset.id,
        asset,
        caption: captions.get(asset.id),
    }));
}

function DetailPage() {
    const { contract, slug } = Route.useParams();
    const { data } = useSuspenseQuery(getPropertyBySlugOpts(slug, contract));
    const p = data.property;

    // The route head renders the full set of tags the server injected; drop
    // the server's copy before the pixel loads (it does on the first tracked
    // event, from a passive effect) so it never sees both.
    useLayoutEffect(() => {
        removeServerHead();
    }, []);

    useEffect(() => {
        trackPixel("ViewContent", viewContentParams(p));
    }, [p.id]);

    const nearby = (data.nearbyProperties ?? []).filter((n) => n.id !== p.id).slice(0, 8);
    const title = cardTitle(p);
    const items = useMemo(() => galleryItems(p), [p]);
    const hasCoords = !!(p.lat && p.lon);
    const extras = [
        ...(p.features ?? []).map((f) => ({
            key: `f-${f.id}`,
            title: f.title,
            description: f.description,
        })),
        ...(p.amenities ?? []).map((a) => ({
            key: `a-${a.id}`,
            title: a.title,
            description: "",
        })),
    ].filter((x) => x.title?.trim());
    const details = [...(p.details ?? [])]
        .filter((d) => d.name && d.value)
        .sort((a, b) => a.position - b.position);
    const place = [p.address?.trim(), p.city?.trim(), p.state?.trim()]
        .filter(Boolean)
        .join(", ");

    return (
        <MotionConfig transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
            <div className="site bg-canvas pb-28 pt-24 sm:pt-28 lg:pb-0">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    {/* Wayfinding: where am I, how do I get back */}
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <Link
                            to="/propiedades"
                            className="pressable -ml-2 inline-flex h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink-2 hover:bg-ink/5 hover:text-ink"
                        >
                            <ArrowLeft className="size-4" /> Propiedades
                        </Link>
                        <div className="flex gap-2">
                            <ShareButton title={title} />
                            <FavoriteButton id={p.id} tone="plain" />
                        </div>
                    </div>

                    <Gallery items={items} title={title} />

                    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
                        <div className="min-w-0">
                            {/* Header */}
                            <div className="flex flex-wrap gap-2">
                                <span className="chip bg-sbr-green text-sbr-navy-950">
                                    {contractLabel(p.contract)}
                                </span>
                                <span className="chip bg-sbr-blue-50 text-sbr-blue">
                                    {typeLabel(p.propertyType)}
                                </span>
                                {p.featured && (
                                    <span className="chip bg-[#fff4d6] text-[#7a5200]">
                                        Destacada
                                    </span>
                                )}
                            </div>
                            <h1 className="mt-4 text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold">
                                {title}
                            </h1>
                            <p className="mt-3 flex items-start gap-1.5 text-ink-2">
                                <MapPin className="mt-1 size-4 shrink-0 text-sbr-blue" />
                                <span>
                                    {propertyLocation(p)}
                                    {p.zip ? `, C.P. ${p.zip}` : ""}
                                </span>
                            </p>
                            <p className="font-display mt-5 text-4xl font-extrabold tracking-tight tabular-nums lg:hidden">
                                {formatPrice(p.price)}
                            </p>

                            <section className="mt-8" aria-labelledby="ficha">
                                <h2 id="ficha" className="sr-only">
                                    Ficha técnica
                                </h2>
                                <SpecList p={p} size="lg" />
                            </section>

                            {p.description?.trim() && (
                                <Reveal>
                                    <section className="mt-12" aria-labelledby="desc">
                                        <h2 id="desc" className="text-2xl font-bold">
                                            Sobre esta propiedad
                                        </h2>
                                        <PropertyMarkdown
                                            content={p.description.trim()}
                                            className="mt-4 text-[1.0625rem] leading-relaxed text-ink-2"
                                        />
                                    </section>
                                </Reveal>
                            )}

                            {(extras.length > 0 || details.length > 0) && (
                                <Reveal>
                                    <section className="mt-12" aria-labelledby="carac">
                                        <h2 id="carac" className="text-2xl font-bold">
                                            Características
                                        </h2>
                                        {details.length > 0 && (
                                            <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">
                                                {details.map((d, i) => (
                                                    <div
                                                        key={d.id ?? i}
                                                        className="flex justify-between gap-4 border-b border-line py-3 text-[0.9375rem]"
                                                    >
                                                        <dt className="text-ink-3">{d.name}</dt>
                                                        <dd className="text-right font-semibold text-ink">
                                                            {d.value}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        )}
                                        {extras.length > 0 && (
                                            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                                                {extras.map((f) => (
                                                    <li
                                                        key={f.key}
                                                        className="flex items-start gap-3 text-[0.9375rem]"
                                                    >
                                                        <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-sbr-green-50 text-sbr-green-ink">
                                                            <Check
                                                                className="size-3.5"
                                                                strokeWidth={3}
                                                            />
                                                        </span>
                                                        <span className="min-w-0">
                                                            {f.title}
                                                            {f.description?.trim() && (
                                                                <span className="mt-0.5 block text-sm text-ink-3">
                                                                    {f.description}
                                                                </span>
                                                            )}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </section>
                                </Reveal>
                            )}

                            <Reveal>
                                <section className="mt-12" aria-labelledby="ubic">
                                    <div className="flex flex-wrap items-end justify-between gap-3">
                                        <div>
                                            <h2 id="ubic" className="text-2xl font-bold">
                                                Ubicación
                                            </h2>
                                            {place && (
                                                <p className="mt-1 text-ink-2">{place}</p>
                                            )}
                                        </div>
                                        {hasCoords && (
                                            <a
                                                href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="btn btn-ghost min-h-10 text-sm"
                                            >
                                                <Navigation className="size-4" /> Cómo llegar
                                            </a>
                                        )}
                                    </div>
                                    {hasCoords && (
                                        <div className="mt-5 h-80 isolate overflow-hidden rounded-xl ring-1 ring-line">
                                            <SingleMap
                                                lat={p.lat}
                                                lon={p.lon}
                                                className="size-full"
                                            />
                                        </div>
                                    )}
                                </section>
                            </Reveal>
                        </div>

                        <aside
                            className="lg:sticky lg:top-28 lg:self-start"
                            aria-label="Contacto"
                        >
                            <ContactPanel p={p} />
                        </aside>
                    </div>
                </div>

                {nearby.length > 0 && <Nearby items={nearby} />}

                <MobileActionBar p={p} />
            </div>
        </MotionConfig>
    );
}

function Nearby({ items }: { items: TProperty[] }) {
    return (
        <section className="mt-20 bg-white py-16 sm:py-20" aria-labelledby="cerca">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <p className="eyebrow">También te puede interesar</p>
                <h2 id="cerca" className="mt-2 text-3xl font-extrabold">
                    Propiedades cercanas
                </h2>
            </div>
            <div className="mx-auto max-w-7xl">
                <div className="snap-row mt-8 auto-cols-[min(82vw,340px)] gap-5 px-5 pb-4 [scroll-padding-inline:1.25rem] sm:px-8 sm:[scroll-padding-inline:2rem]">
                    {items.map((n) => (
                        <PropertyCard key={n.id} p={n} />
                    ))}
                </div>
            </div>
        </section>
    );
}

function MobileActionBar({ p }: { p: TProperty }) {
    const phone = p.agentData?.phone?.replace(/\D/g, "") || DEFAULT_AGENT_PHONE;
    return (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
            <div className="material flex items-center gap-3 rounded-2xl p-2 pl-4 shadow-[var(--shadow-float)]">
                <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-ink-3">
                        {contractLabel(p.contract)}
                    </p>
                    <p className="font-display truncate text-lg font-extrabold leading-tight tabular-nums">
                        {formatPrice(p.price)}
                    </p>
                </div>
                <a
                    href={waLink(phone, `Hola, me interesa "${cardTitle(p)}".`)}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable grid size-11 place-items-center rounded-full bg-[#25d366] text-white"
                    aria-label="WhatsApp"
                >
                    <MessageCircle className="size-5" />
                </a>
                <a href="#contacto" className="btn btn-primary">
                    Contactar
                </a>
            </div>
        </div>
    );
}

function ShareButton({ title }: { title: string }) {
    const [copied, setCopied] = useState(false);
    return (
        <button
            type="button"
            onClick={async () => {
                const url = location.href;
                try {
                    if (navigator.share) await navigator.share({ title, url });
                    else {
                        await navigator.clipboard.writeText(url);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1800);
                    }
                } catch {
                    /* user dismissed */
                }
            }}
            className="pressable inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold hover:bg-canvas"
        >
            {copied ? (
                <Check className="size-4 text-sbr-green-ink" />
            ) : (
                <Share2 className="size-4" />
            )}
            <span className="hidden sm:inline">{copied ? "Enlace copiado" : "Compartir"}</span>
        </button>
    );
}

function DetailSkeleton() {
    return (
        <div
            className="site mx-auto max-w-7xl px-5 pt-28 sm:px-8"
            aria-busy="true"
            aria-label="Cargando propiedad"
        >
            <div className="skeleton h-10 w-40 rounded-full" />
            <div className="skeleton mt-5 h-[min(64vh,600px)] rounded-xl" />
            <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
                <div className="space-y-4">
                    <div className="skeleton h-12 w-2/3 rounded-lg" />
                    <div className="skeleton h-5 w-1/2 rounded" />
                    <div className="grid grid-cols-4 gap-3 pt-4">
                        {Array.from({ length: 4 }, (_, i) => (
                            <div key={i} className="skeleton h-24 rounded-lg" />
                        ))}
                    </div>
                </div>
                <div className="skeleton h-96 rounded-xl" />
            </div>
        </div>
    );
}
