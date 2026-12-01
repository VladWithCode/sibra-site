import { useUIStore } from "@/stores/uiStore";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useLayoutEffect } from "react";

export const Route = createFileRoute("/_public/propiedades/_detail")({
    component: RouteComponent,
});

function RouteComponent() {
    const { setHeaderFloating, setHeaderComplementProps } = useUIStore();
    // The redesigned pages draw their own top offset under the floating header.
    useLayoutEffect(() => {
        setHeaderFloating(true);
        setHeaderComplementProps({ complementType: "none" });
    }, []);

    return (
        <>
            <Outlet />
        </>
    );
}
