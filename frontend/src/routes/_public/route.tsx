import { PublicLayout } from "@/components/layout/publicLayout";
import { SiteNotFound } from "@/components/site/NotFound";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_public")({
    component: RouteComponent,
    notFoundComponent: SiteNotFound,
});

function RouteComponent() {
    return (
        <PublicLayout>
            <Outlet />
        </PublicLayout>
    );
}
