// Display helpers for the redesigned public pages (ported from the reference
// sibra-again/src/lib/format.ts, typed against the production API).
import { isReady, type TMediaAsset } from "@/lib/media";
import type { TProperty } from "@/queries/type";

const mxn = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

export const formatPrice = (n: number) => mxn.format(n);
export const formatArea = (n: number) => `${num.format(n)} m²`;
export const formatCompactPrice = (n: number) =>
    n >= 1_000_000
        ? `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 2).replace(/\.?0+$/, "")} M`
        : `$${num.format(Math.round(n / 1000))} mil`;

const TYPE_LABEL: Record<string, string> = {
    casa: "Casa",
    apartamento: "Departamento",
    departamento: "Departamento",
    terreno: "Terreno",
    local: "Local comercial",
    oficina: "Oficina",
    bodega: "Bodega",
};
export const typeLabel = (t: string) =>
    TYPE_LABEL[t?.toLowerCase()] ?? (t ? t[0].toUpperCase() + t.slice(1) : "Propiedad");

const PLURAL: Record<string, string> = {
    casa: "Casas",
    apartamento: "Deptos.",
    departamento: "Deptos.",
    terreno: "Terrenos",
    local: "Locales",
    oficina: "Oficinas",
    bodega: "Bodegas",
};
export const pluralType = (t: string) => PLURAL[t?.toLowerCase()] ?? typeLabel(t);

export const contractLabel = (c: string) => (c === "renta" ? "En renta" : "En venta");

const clean = (s: string) =>
    s
        .replace(/\s+/g, " ")
        .replace(/\s+([,.])/g, "$1")
        .replace(/[,.\s]+$/, "")
        .trim();

type TTitleFields = Pick<TProperty, "title" | "address" | "propertyType">;
type TLocationFields = Pick<TProperty, "address" | "city" | "state" | "title"> &
    Partial<Pick<TProperty, "neighborhood">>;

/** Listings often have an empty title; fall back to the first clause of the address. */
export function cardTitle(p: TTitleFields) {
    if (p.title?.trim()) return clean(p.title);
    const first = clean(p.address ?? "").split(",")[0];
    return first || typeLabel(p.propertyType);
}

export function propertyLocation(p: TLocationFields) {
    const addr = clean(p.address ?? "");
    const parts = addr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    // When the title already came from the address, show the remainder + city.
    const neighborhood =
        p.neighborhood?.trim() ||
        (p.title?.trim() ? parts[parts.length - 1] : parts.slice(1).join(", "));
    const city = [clean(p.city ?? ""), clean(p.state ?? "")].filter(Boolean);
    const uniq = [...new Set([neighborhood, city[0]].filter(Boolean))];
    return uniq.join(" · ") || city.join(", ");
}

export const isLand = (p: Pick<TProperty, "propertyType" | "beds" | "baths">) =>
    p.propertyType === "terreno" || (p.beds === 0 && p.baths === 0);

/** Ready gallery assets, main image first (images and videos). */
export function propertyMedia(p: TProperty): TMediaAsset[] {
    const media = (p.media ?? [])
        .filter((m) => isReady(m.asset))
        .sort((a, b) => a.position - b.position)
        .map((m) => m.asset);
    const main = p.mainImage;
    if (isReady(main) && !media.some((m) => m.id === main.id)) media.unshift(main);
    return media;
}

export const propertyHref = (p: Pick<TProperty, "contract" | "slug">) => ({
    to: "/propiedades/$contract/$slug" as const,
    params: { contract: p.contract || "venta", slug: p.slug },
});

/** wa.me link for a 10-digit Mexican number (country code added). */
export const waLink = (phone: string, text: string) =>
    `https://wa.me/52${phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(text)}`;

export const DEFAULT_AGENT_PHONE = "6182298042";
