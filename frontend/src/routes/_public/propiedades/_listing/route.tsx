import { useUIStore } from "@/stores/uiStore";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useLayoutEffect } from "react";

export const Route = createFileRoute("/_public/propiedades/_listing")({
    component: RouteComponent,
});

function RouteComponent() {
    const { setHeaderFloating } = useUIStore();
    // The redesigned pages draw their own top offset under the floating header.
    useLayoutEffect(() => {
        setHeaderFloating(true);
    }, []);

    return (
        <>
            <Outlet />
        </>
    );
}
