import { useRef } from "react";
import { MotionConfig } from "motion/react";
import { useUIStore } from "@/stores/uiStore";
import { cn } from "@/lib/utils";
import { SiteHeader } from "../site/SiteHeader";
import { SiteFooter } from "../site/SiteFooter";
import { ScrollContainerContext } from "../site/scroll";

export function PublicLayout({ children }: {} & React.PropsWithChildren) {
    const { headerFloating } = useUIStore();
    const scrollRef = useRef<HTMLDivElement>(null);

    return (
        <ScrollContainerContext.Provider value={scrollRef}>
            {/* "user" honors prefers-reduced-motion for every Motion animation. */}
            <MotionConfig reducedMotion="user">
                <div
                    ref={scrollRef}
                    id="main-content"
                    className={cn(
                        "relative h-screen w-screen grid grid-cols-1 z-0 overflow-x-hidden overflow-y-auto scroll-pt-24",
                        headerFloating ? "grid-rows-[1fr_auto]" : "grid-rows-[auto_1fr_auto]",
                    )}
                >
                    <a
                        href="#contenido"
                        className="site btn btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
                    >
                        Saltar al contenido
                    </a>
                    <SiteHeader />
                    {/* The header floats over the page; pages without a hero
                        under it get a spacer of the header's height. */}
                    {!headerFloating && <div aria-hidden className="h-[5.5rem] sm:h-24" />}
                    <div id="contenido" tabIndex={-1} className="min-w-0 outline-none">
                        {children}
                    </div>
                    <SiteFooter />
                </div>
            </MotionConfig>
        </ScrollContainerContext.Provider>
    );
}
