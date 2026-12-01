import { useLayoutEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useUIStore } from "@/stores/uiStore";

/** 404 inside the public layout (header and footer come from PublicLayout). */
export function SiteNotFound() {
    const setHeaderFloating = useUIStore((s) => s.setHeaderFloating);
    // Light page: solid header with the layout's spacer above the content.
    useLayoutEffect(() => setHeaderFloating(false), [setHeaderFloating]);
    return (
        <div className="site mx-auto grid min-h-[60vh] max-w-xl place-content-center px-6 py-16 text-center">
            <p className="eyebrow">404</p>
            <h1 className="mt-3 text-4xl font-bold">No encontramos esta página</h1>
            <Link to="/propiedades" className="btn btn-primary mx-auto mt-8">
                Ver propiedades
            </Link>
        </div>
    );
}
