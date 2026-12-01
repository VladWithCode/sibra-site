import { Link } from "@tanstack/react-router";

const Facebook = (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={p.className}>
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
    </svg>
);
const Instagram = (p: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden
        className={p.className}
    >
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
);

const COLS = [
    {
        title: "Explorar",
        links: [
            ["Propiedades en venta", "/propiedades"],
            ["Terrenos y proyectos", "/proyectos"],
            ["Guardadas", "/favoritos"],
            ["Blog", "/blog"],
        ],
    },
    {
        title: "Servicios",
        links: [
            ["Vende tu casa", "/vende-tu-casa"],
            ["Precalificaciones", "/precalificaciones"],
            ["Contacto", "/contacto"],
            ["Acerca de nosotros", "/nosotros"],
        ],
    },
    {
        title: "Legal",
        links: [
            ["Términos y condiciones", "/terminos-y-condiciones"],
            ["Política de privacidad", "/politica-de-privacidad"],
        ],
    },
] as const;

export function SiteFooter() {
    return (
        <footer className="site bg-sbr-navy-950 text-white/70">
            <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
                <div>
                    <img
                        src="/sibra_logo_white_256.webp"
                        alt="Sibra"
                        className="h-9 w-auto"
                        width={108}
                        height={36}
                        loading="lazy"
                    />
                    <p className="mt-5 max-w-xs text-sm leading-relaxed">
                        Tu solución inteligente en bienes raíces. Casas, departamentos y
                        terrenos en Durango y el norte de México.
                    </p>
                    <div className="mt-6 flex gap-2">
                        <a
                            href="https://www.facebook.com/sibramx"
                            aria-label="Facebook"
                            className="pressable grid size-11 place-items-center rounded-full bg-white/5 hover:bg-white/10"
                        >
                            <Facebook className="size-5" />
                        </a>
                        <a
                            href="https://www.instagram.com/sibra_mx/"
                            aria-label="Instagram"
                            className="pressable grid size-11 place-items-center rounded-full bg-white/5 hover:bg-white/10"
                        >
                            <Instagram className="size-5" />
                        </a>
                    </div>
                </div>
                {COLS.map((col) => (
                    <div key={col.title}>
                        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
                            {col.title}
                        </h2>
                        <ul className="mt-4 space-y-1">
                            {col.links.map(([label, to]) => (
                                <li key={label}>
                                    <Link
                                        to={to}
                                        className="inline-block py-1.5 text-sm hover:text-white"
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div className="border-t border-white/10">
                <p className="mx-auto max-w-7xl px-5 py-6 text-xs sm:px-8">
                    © {new Date().getFullYear()} Sibra Inmobiliaria. Todos los derechos
                    reservados.
                </p>
            </div>
        </footer>
    );
}
