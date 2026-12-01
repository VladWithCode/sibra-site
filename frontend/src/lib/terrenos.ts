// Landing pages for land developments ("terrenos").
// `TerrenoPage` is the public payload of GET /api/terrenos/public/:slug
// ({ page: TSellingPage }) with its jsonb fields coerced into typed arrays.

import type { IconName } from "lucide-react/dynamic";
import { isReady, type TMediaAsset } from "@/lib/media";
import type { TSellingPage } from "@/queries/type";

export type TerrenoCard = { image: string; title: string; description: string };
export type TerrenoStep = {
    icon: IconName | string;
    step: number;
    title: string;
    description: string[];
};
export type TerrenoChip = { text: string };

export type TerrenoPage = {
    id: string;
    slug: string;
    name: string;
    seoTitle: string;
    seoDescription: string;
    whatsappNumber: string; // already includes the 52 country code
    whatsappMessage: string;
    /** Encoded hero image or video; null until encoded. */
    heroAsset: TMediaAsset | null;
    /** Legacy hero upload, used while the page has no encoded hero. */
    heroMedia: string;
    heroMediaType: string;
    /** Poster of a legacy hero video (static pages only; the API has none). */
    heroPoster?: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCtaLabel: string;
    availabilityImg: string;
    availabilityPlanImg: string;
    contactBgImg: string;
    contactHeading: string;
    financingHeading: string;
    financingBody: string;
    /** Intentionally unused by the redesign: stock photo with "LLAMA YA" baked in. */
    financingImg: string;
    offerPrice: string;
    /** Unit after the price, e.g. "/ mes" when the price is a monthly payment (static pages only). */
    offerPriceSuffix?: string;
    offerPeriod: string;
    offerDimensions: string;
    offerFinePrint: string;
    offerLandImg: string;
    offerFeatures: string[];
    cards: TerrenoCard[];
    steps: TerrenoStep[];
    locationImg: string;
    locationMapEmbed: string;
    locationLat: number | null;
    locationLng: number | null;
    locationCaption: string;
    locationChips: TerrenoChip[];
    contactAddress: string;
    contactHours: string;
    contactPhone: string;
};

/** Files uploaded through the landing-page editor live under /static/uploads. */
export const uploadSrc = (file: string) =>
    !file
        ? ""
        : file.startsWith("/") || file.startsWith("http")
          ? file
          : `/static/uploads/${file}`;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
/** The editor stores either an embed URL or the whole `<iframe>` snippet
 *  Google hands out; keep only a Google Maps https URL. */
function embedSrc(v: unknown): string {
    const raw = str(v);
    const url = (raw.match(/src=["']([^"']+)["']/i)?.[1] ?? raw).replace(/&amp;/g, "&").trim();
    return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\//i.test(url) ? url : "";
}
const coord = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) && v !== 0 ? v : null;

/** Coerces the API payload; never throws on missing or malformed fields. */
export function toTerrenoPage(api: TSellingPage): TerrenoPage {
    return {
        id: str(api.id),
        slug: str(api.slug),
        name: str(api.name),
        seoTitle: str(api.seoTitle),
        seoDescription: str(api.seoDescription),
        whatsappNumber: str(api.whatsappNumber).replace(/\D/g, ""),
        whatsappMessage: str(api.whatsappMessage) || "Hola, me interesa más información.",
        heroAsset: isReady(api.heroAsset) ? api.heroAsset : null,
        heroMedia: str(api.heroMedia),
        heroMediaType: str(api.heroMediaType),
        heroTitle: str(api.heroTitle),
        heroSubtitle: str(api.heroSubtitle),
        heroCtaLabel: str(api.heroCtaLabel) || "Agenda tu visita",
        availabilityImg: str(api.availabilityImg),
        availabilityPlanImg: str(api.availabilityPlanImg),
        contactBgImg: str(api.contactBgImg),
        contactHeading: str(api.contactHeading) || "Agenda tu cita hoy",
        financingHeading: str(api.financingHeading),
        financingBody: str(api.financingBody),
        financingImg: str(api.financingImg),
        offerPrice: str(api.offerPrice),
        offerPeriod: str(api.offerPeriod),
        offerDimensions: str(api.offerDimensions),
        offerFinePrint: str(api.offerFinePrint),
        offerLandImg: str(api.offerLandImg),
        offerFeatures: arr<unknown>(api.offerFeatures).map(str).filter(Boolean),
        cards: arr<Partial<TerrenoCard>>(api.cards)
            .map((c) => ({
                image: str(c?.image),
                title: str(c?.title),
                description: str(c?.description),
            }))
            .filter((c) => c.title || c.description || c.image),
        steps: arr<Partial<TerrenoStep>>(api.steps)
            .map((s, i) => ({
                icon: str(s?.icon),
                step: typeof s?.step === "number" ? s.step : i + 1,
                title: str(s?.title),
                description: arr<unknown>(s?.description).map(str).filter(Boolean),
            }))
            .filter((s) => s.title || s.description.length > 0),
        locationImg: str(api.locationImg),
        locationMapEmbed: embedSrc(api.locationMapEmbed),
        locationLat: coord(api.locationLat),
        locationLng: coord(api.locationLng),
        locationCaption: str(api.locationCaption),
        locationChips: arr<Partial<TerrenoChip>>(api.locationChips)
            .map((c) => ({ text: str(c?.text) }))
            .filter((c) => c.text),
        contactAddress: str(api.contactAddress),
        contactHours: str(api.contactHours),
        contactPhone: str(api.contactPhone),
    };
}

/** "$150,000" → 150000. The editor stores price as free text. */
export const parsePrice = (s: string) => Number(s.replace(/[^\d.]/g, "")) || 0;

/** "6m x 15m" → [6, 15]; null when the text has no "A x B" measurement. */
export function parseDimensions(s: string): [number, number] | null {
    const m = s.match(/(\d+(?:\.\d+)?)\s*m?\s*[x×]\s*(\d+(?:\.\d+)?)/i);
    return m ? [Number(m[1]), Number(m[2])] : null;
}

/** "50% de anticipo y 1 mes para liquidar" → { downPct: 50, months: 1 }. */
export function parsePeriod(s: string): { downPct: number | null; months: number | null } {
    const pct = s.match(/(\d+(?:\.\d+)?)\s*%/)?.[1];
    const months = s.match(/(\d+)\s*mes/i)?.[1];
    const downPct = pct ? Number(pct) : null;
    return {
        downPct: downPct && downPct > 0 && downPct < 100 ? downPct : null,
        months: months ? Number(months) : null,
    };
}
