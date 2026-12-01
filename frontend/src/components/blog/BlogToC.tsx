import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, List } from "lucide-react";
import type { TocEntry } from "./BlogMarkdown";

interface Props {
    entries: TocEntry[];
    /** `collapsible` folds the list behind a toggle (mobile, above the article). */
    collapsible?: boolean;
}

// Minimum headings required to show the ToC
const MIN_ENTRIES = 2;

/** Article contents. Highlights the heading currently being read. */
export function BlogToC({ entries, collapsible = false }: Props) {
    const [open, setOpen] = useState(!collapsible);
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const els = entries
            .map((e) => document.getElementById(e.id))
            .filter((e): e is HTMLElement => !!e);
        const io = new IntersectionObserver(
            (items) => {
                for (const it of items) if (it.isIntersecting) setActive(it.target.id);
            },
            { rootMargin: "-20% 0px -70% 0px" },
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [entries]);

    if (entries.length < MIN_ENTRIES) return null;

    const list = (
        <ul className="space-y-0.5 py-2">
            {entries.map((entry) => {
                const on = entry.id === active;
                return (
                    <li key={entry.id}>
                        <a
                            href={`#${entry.id}`}
                            aria-current={on ? "location" : undefined}
                            className={`relative block rounded-lg py-1.5 pr-3 text-sm leading-snug transition-colors ${
                                entry.level === 2 ? "pl-4 font-medium" : "pl-7 text-[13px]"
                            } ${on ? "bg-sbr-blue-50 text-sbr-blue" : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink"}`}
                        >
                            {on && (
                                <span className="absolute inset-y-1.5 left-1.5 w-0.5 rounded-full bg-sbr-blue" />
                            )}
                            {entry.text}
                        </a>
                    </li>
                );
            })}
        </ul>
    );

    return (
        <nav
            aria-label="Contenido del artículo"
            className="rounded-xl bg-white p-2 ring-1 ring-line/70"
        >
            {collapsible ? (
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    className="pressable flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold"
                >
                    <span className="flex items-center gap-2">
                        <List className="size-4 text-sbr-blue" /> Contenido
                    </span>
                    <ChevronDown
                        className={`size-4 text-ink-3 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                </button>
            ) : (
                <p className="flex items-center gap-2 px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">
                    <List className="size-4 text-sbr-blue" /> Contenido
                </p>
            )}
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={collapsible ? { height: 0, opacity: 0 } : false}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                        className="overflow-hidden"
                    >
                        {list}
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
