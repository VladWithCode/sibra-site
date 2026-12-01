import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { useScrollLock } from "./scroll";

/** Full-screen plan viewer. Tap to zoom into the spot you tapped; tap again to fit. */
export function PlanViewer({
    src,
    title,
    open,
    onClose,
}: {
    src: string;
    title: string;
    open: boolean;
    onClose: () => void;
}) {
    const [zoom, setZoom] = useState(false);
    const boxRef = useRef<HTMLDivElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    useScrollLock(open);

    const close = useCallback(() => onClose(), [onClose]);

    // The control that opened the dialog gets focus back on close. Captured
    // while rendering, before autoFocus moves focus into the dialog.
    const openerRef = useRef<HTMLElement | null>(null);
    const wasOpen = useRef(false);
    if (open && !wasOpen.current)
        openerRef.current = document.activeElement as HTMLElement | null;
    wasOpen.current = open;

    useEffect(() => {
        if (!open) return;
        setZoom(false);
        const opener = openerRef.current;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
            // Keep Tab inside the dialog.
            if (e.key === "Tab" && dialogRef.current) {
                const items = dialogRef.current.querySelectorAll<HTMLElement>("button");
                if (!items.length) return;
                const first = items[0];
                const last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            opener?.focus?.();
        };
    }, [open, close]);

    const zoomAt = (rx: number, ry: number) => {
        const box = boxRef.current;
        const next = !zoom;
        setZoom(next);
        if (next && box)
            requestAnimationFrame(() => {
                box.scrollLeft = rx * box.scrollWidth - box.clientWidth / 2;
                box.scrollTop = ry * box.scrollHeight - box.clientHeight / 2;
            });
    };

    const toggleZoom = (e: MouseEvent<HTMLImageElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        zoomAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Plano de disponibilidad — ${title}`}
                    className="site fixed inset-0 z-[80] flex flex-col bg-[#05101d]/95 text-white backdrop-blur-xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                        <p className="text-sm font-semibold text-white/80">
                            Plano de disponibilidad · {title}
                        </p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => zoomAt(0.5, 0.5)}
                                className="pressable grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                                aria-label={zoom ? "Alejar" : "Acercar"}
                            >
                                {zoom ? (
                                    <ZoomOut className="size-5" />
                                ) : (
                                    <ZoomIn className="size-5" />
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={close}
                                autoFocus
                                className="pressable grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                                aria-label="Cerrar"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                    </div>
                    <motion.div
                        ref={boxRef}
                        className={`min-h-0 flex-1 overflow-auto overscroll-contain px-2 pb-4 sm:px-6 ${zoom ? "" : "grid place-items-center"}`}
                        initial={{ scale: 0.96 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.96 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    >
                        <img
                            src={src}
                            alt={`Plano de lotes de ${title}`}
                            onClick={toggleZoom}
                            draggable={false}
                            className={`select-none rounded-lg bg-white ${zoom ? "max-w-none cursor-zoom-out" : "max-h-[calc(100dvh-6rem)] max-w-full cursor-zoom-in object-contain"}`}
                            style={zoom ? { width: "max(220%, 1400px)" } : undefined}
                        />
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    );
}
