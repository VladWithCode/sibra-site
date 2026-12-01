import { trackPixel } from "@/lib/metaPixel";
import { TerrenoLanding } from "@/components/terreno/TerrenoLanding";
import { SiteNotFound } from "@/components/site/NotFound";
import { toTerrenoPage, uploadSrc } from "@/lib/terrenos";
import { getSellingPageBySlugOpts, HttpError } from "@/queries/sellingPages";
import { useUIStore } from "@/stores/uiStore";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { isReady, stillSrc, stillSrcSet } from "@/lib/media";
import { useEffect, useLayoutEffect, useMemo } from "react";

export const Route = createFileRoute("/_public/terrenos/$slug")({
    component: RouteComponent,
    errorComponent: SellingPageError,
    notFoundComponent: SiteNotFound,
    loader: async ({ context, params }) => {
        try {
            return await context.queryClient.ensureQueryData(
                getSellingPageBySlugOpts(params.slug),
            );
        } catch (err) {
            // Unknown or unpublished slug: 404 page.
            if (err instanceof HttpError && err.status === 404) throw notFound();
            throw err;
        }
    },
    head: ({ loaderData }) => {
        const page = loaderData?.page;
        const links = [];
        if (isReady(page?.heroAsset)) {
            // The hero still (image or video poster) is the LCP element.
            links.push({
                rel: "preload",
                as: "image",
                href: stillSrc(page.heroAsset, 1600),
                imageSrcSet: stillSrcSet(page.heroAsset),
                imageSizes: "100vw",
            });
        } else if (page?.heroMedia) {
            links.push({
                rel: "preload",
                as: page.heroMediaType === "video" ? "video" : "image",
                href: uploadSrc(page.heroMedia),
            });
        }
        return {
            meta: [
                { title: page?.seoTitle || page?.name || "Terreno | SIBRA" },
                {
                    name: "description",
                    content: page?.seoDescription || "",
                },
            ],
            links,
        };
    },
});

function RouteComponent() {
    const { slug } = Route.useParams();
    const { setHeaderFloating, setHeaderComplement } = useUIStore();
    const { data } = useSuspenseQuery(getSellingPageBySlugOpts(slug));

    useLayoutEffect(() => {
        setHeaderFloating(true);
        setHeaderComplement("none");
    }, []);

    useEffect(() => {
        trackPixel("ViewContent", { content_category: "terreno", content_name: slug });
    }, [slug]);

    const page = useMemo(() => toTerrenoPage(data.page), [data.page]);

    return <TerrenoLanding page={page} />;
}

function SellingPageError() {
    return (
        <main className="site flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 pt-28 text-center">
            <p className="eyebrow">Error</p>
            <h1 className="text-3xl font-bold">No pudimos cargar esta página</h1>
            <p className="text-ink-2">Revisa tu conexión e inténtalo de nuevo.</p>
            <Link to="/" className="btn btn-primary mt-4">
                Volver al inicio
            </Link>
        </main>
    );
}
