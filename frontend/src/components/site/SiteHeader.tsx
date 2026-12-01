import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Phone, X } from "lucide-react";
import { useSavedPropertiesStore } from "@/hooks/useSavedProperties";
import { useUIStore } from "@/stores/uiStore";
import { useScrolledPast } from "./scroll";

const NAV = [
    { to: "/propiedades", label: "Propiedades" },
    { to: "/proyectos", label: "Terrenos y proyectos" },
    { to: "/vende-tu-casa", label: "Vende tu casa" },
    { to: "/blog", label: "Blog" },
] as const;

// Redesigned pages that float under the header but open on a light surface.
const LIGHT_PAGES = /^\/propiedades(\/|$)/;

/** Floating translucent bar. Over a full-bleed hero it starts as dark glass and
 *  materializes into light glass once the page scrolls. */
export function SiteHeader() {
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    const headerFloating = useUIStore((s) => s.headerFloating);
    // Pages that open on a full-bleed dark hero start with dark glass.
    const overHero = headerFloating && !LIGHT_PAGES.test(pathname);
    const scrolled = useScrolledPast(24);
    const [open, setOpen] = useState(false);
    const saved = useSavedPropertiesStore((s) => s.savedPropertyIDs.length);

    useEffect(() => setOpen(false), [pathname]);

    const dark = overHero && !scrolled && !open;

    return (
        <header className="site fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
            <div
                className={`mx-auto flex h-16 max-w-7xl items-center gap-2 rounded-2xl pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-5 ${
                    dark
                        ? "material-dark text-white"
                        : "material text-ink shadow-[var(--shadow-float)]"
                }`}
            >
                <Link
                    to="/"
                    className="pressable mr-auto flex items-center gap-2"
                    aria-label="Sibra Inmobiliaria — inicio"
                >
                    <img
                        src={dark ? "/sibra_logo_white_256.webp" : "/sibra_logo_256.webp"}
                        alt="Sibra"
                        width={96}
                        height={32}
                        className="h-8 w-auto"
                    />
                </Link>

                <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
                    {NAV.map((item) => (
                        <Link
                            key={item.label}
                            to={item.to}
                            className={`pressable rounded-full px-3.5 py-2 text-sm font-medium ${dark ? "hover:bg-white/10" : "hover:bg-ink/5"}`}
                            activeProps={{
                                className: dark
                                    ? "bg-white/15"
                                    : "bg-sbr-blue-50 text-sbr-blue",
                            }}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <Link
                    to="/favoritos"
                    className={`pressable relative grid size-11 place-items-center rounded-full ${dark ? "hover:bg-white/10" : "hover:bg-ink/5"}`}
                    aria-label={`Guardadas (${saved})`}
                >
                    <Heart className="size-5" />
                    {saved > 0 && (
                        <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-sbr-green px-1 text-[10px] font-bold leading-4 text-sbr-navy-950">
                            {saved}
                        </span>
                    )}
                </Link>
                <Link
                    to="/contacto"
                    className={`btn hidden sm:inline-flex ${dark ? "btn-glass" : "btn-primary"}`}
                >
                    <Phone className="size-4" /> Contacto
                </Link>
                <button
                    type="button"
                    className={`pressable grid size-11 place-items-center rounded-full lg:hidden ${dark ? "hover:bg-white/10" : "hover:bg-ink/5"}`}
                    aria-expanded={open}
                    aria-controls="mobile-nav"
                    aria-label={open ? "Cerrar menú" : "Abrir menú"}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X className="size-5" /> : <Menu className="size-5" />}
                </button>
            </div>

            {/* Mobile menu grows out of the bar that triggered it (anchored origin) */}
            <AnimatePresence>
                {open && (
                    <motion.nav
                        id="mobile-nav"
                        aria-label="Móvil"
                        initial={{ opacity: 0, scale: 0.96, y: -8, filter: "blur(8px)" }}
                        animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, scale: 0.96, y: -8, filter: "blur(8px)" }}
                        transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                        style={{ transformOrigin: "top right" }}
                        className="material mx-auto mt-2 max-w-7xl rounded-2xl p-2 text-ink shadow-[var(--shadow-float)] lg:hidden"
                    >
                        {NAV.map((item) => (
                            <Link
                                key={item.label}
                                to={item.to}
                                className="pressable block rounded-xl px-4 py-3.5 text-base font-semibold hover:bg-ink/5"
                            >
                                {item.label}
                            </Link>
                        ))}
                        <Link to="/contacto" className="btn btn-primary mt-2 w-full">
                            <Phone className="size-4" /> Contactar a un agente
                        </Link>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
