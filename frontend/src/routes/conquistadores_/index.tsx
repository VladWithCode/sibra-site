import { PublicLayout } from "@/components/layout/publicLayout";
import { useUIStore } from "@/stores/uiStore";
import { createFileRoute } from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import { TerrenoLanding } from "@/components/terreno/TerrenoLanding";
import { conquistadoresPage } from "./-conquistadoresDefaults";

export const Route = createFileRoute("/conquistadores_/")({
    component: RouteComponent,
    head: () => ({
        meta: [
            { title: conquistadoresPage.seoTitle },
            { name: "description", content: conquistadoresPage.seoDescription },
        ],
        links: [
            {
                rel: "preload",
                as: "image",
                href: "/conq_video_poster.webp",
            },
        ],
    }),
});

function RouteComponent() {
    const { setHeaderFloating, setHeaderComplement } = useUIStore();

    useLayoutEffect(() => {
        setHeaderFloating(true);
        setHeaderComplement("none");
    }, []);

    return (
        <PublicLayout>
            <noscript>
                <img
                    height="1"
                    width="1"
                    style={{ display: "none" }}
                    src="https://www.facebook.com/tr?id=1585549779476712&ev=PageView&noscript=1"
                />
            </noscript>
            <TerrenoLanding page={conquistadoresPage} />
        </PublicLayout>
    );
}
