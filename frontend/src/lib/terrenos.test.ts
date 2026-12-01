import { describe, expect, it } from "vitest";
import type { TSellingPage } from "@/queries/type";
import { parseDimensions, parsePeriod, parsePrice, toTerrenoPage, uploadSrc } from "./terrenos";

describe("parsePrice", () => {
    it("reads the editor's free-text price", () => {
        expect(parsePrice("$150,000")).toBe(150000);
        expect(parsePrice("$1,250,000.50 MXN")).toBe(1250000.5);
    });
    it("returns 0 when there is no number", () => {
        expect(parsePrice("")).toBe(0);
        expect(parsePrice("Consultar")).toBe(0);
    });
});

describe("parseDimensions", () => {
    it("reads A x B measurements", () => {
        expect(parseDimensions("6m x 15m")).toEqual([6, 15]);
        expect(parseDimensions("7.5 × 20 m")).toEqual([7.5, 20]);
        expect(parseDimensions("Lote de 8X16")).toEqual([8, 16]);
    });
    it("returns null without a measurement", () => {
        expect(parseDimensions("")).toBeNull();
        expect(parseDimensions("90 m²")).toBeNull();
    });
});

describe("parsePeriod", () => {
    it("reads down payment and months", () => {
        expect(parsePeriod("50% de anticipo y 1 mes para liquidar")).toEqual({
            downPct: 50,
            months: 1,
        });
        expect(parsePeriod("30 % de enganche, 6 meses")).toEqual({ downPct: 30, months: 6 });
    });
    it("leaves out what the text does not state", () => {
        expect(parsePeriod("Exclusivo contado")).toEqual({ downPct: null, months: null });
        expect(parsePeriod("100% contado")).toEqual({ downPct: null, months: null });
    });
});

describe("uploadSrc", () => {
    it("resolves editor uploads and keeps absolute URLs", () => {
        expect(uploadSrc("a.png")).toBe("/static/uploads/a.png");
        expect(uploadSrc("/static/media/x/w480.webp")).toBe("/static/media/x/w480.webp");
        expect(uploadSrc("")).toBe("");
    });
});

describe("toTerrenoPage", () => {
    const base = { id: "1", slug: "s", name: "N" } as TSellingPage;

    it("coerces jsonb fields and drops empty entries", () => {
        const page = toTerrenoPage({
            ...base,
            offerFeatures: ["Agua", "", 3],
            cards: [{ title: "A", description: "d", image: "c.png" }, {}],
            steps: [{ icon: "coins", step: 2, title: "Pago", description: ["x", ""] }, null],
            locationChips: [{ text: "Cerca" }, { text: " " }],
        } as unknown as TSellingPage);
        expect(page.offerFeatures).toEqual(["Agua"]);
        expect(page.cards).toEqual([{ title: "A", description: "d", image: "c.png" }]);
        expect(page.steps).toEqual([
            { icon: "coins", step: 2, title: "Pago", description: ["x"] },
        ]);
        expect(page.locationChips).toEqual([{ text: "Cerca" }]);
    });

    it("survives a payload with every optional field missing", () => {
        const page = toTerrenoPage(base);
        expect(page.cards).toEqual([]);
        expect(page.locationLat).toBeNull();
        expect(page.heroAsset).toBeNull();
        expect(page.heroCtaLabel).toBe("Agenda tu visita");
    });

    it("extracts a Google Maps URL from a pasted <iframe> snippet", () => {
        const page = toTerrenoPage({
            ...base,
            locationMapEmbed:
                '<iframe width="100%" src="https://www.google.com/maps/embed/v1/place?key=K&amp;q=Durango" allowfullscreen></iframe>',
        } as TSellingPage);
        expect(page.locationMapEmbed).toBe(
            "https://www.google.com/maps/embed/v1/place?key=K&q=Durango",
        );
    });

    it("rejects embeds that are not Google Maps", () => {
        const page = toTerrenoPage({
            ...base,
            locationMapEmbed: "https://evil.example/x",
        } as TSellingPage);
        expect(page.locationMapEmbed).toBe("");
    });
});
