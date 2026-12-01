import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Grid2x2, Play, X } from "lucide-react";
import { stillSrc, videoSrc, type TMediaAsset } from "@/lib/media";
import { FadeImage, SmartImage } from "./ui";
import { useScrollLock } from "./scroll";

/** An encoded asset (image or video), or a plain image URL (editor uploads). */
export type GalleryItem = { id: string; asset?: TMediaAsset; src?: string; caption?: string };

const isVideo = (m: GalleryItem) => m.asset?.kind === "video";
const fullSrc = (m: GalleryItem, width: number) =>
    m.asset ? stillSrc(m.asset, width) : (m.src ?? "");

function Still({
    item,
    sizes,
    target,
    ...rest
}: { item: GalleryItem; sizes: string; target: number } & Omit<
    ComponentProps<typeof FadeImage>,
    "src" | "sizes"
>) {
    return item.asset ? (
        <SmartImage asset={item.asset} sizes={sizes} target={target} {...rest} />
    ) : (
        <FadeImage src={item.src ?? ""} {...rest} />
    );
}

function VideoBadge() {
    return (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="material grid size-12 place-items-center rounded-full text-ink shadow-md">
                <Play className="size-5 translate-x-px" />
            </span>
        </span>
    );
}

/** Desktop: 1 + 4 mosaic. Mobile: swipeable, snap-scrolling strip (native momentum). */
export function Gallery({ items, title }: { items: GalleryItem[]; title: string }) {
    const [open, setOpen] = useState<number | null>(null);
    const [mobileIndex, setMobileIndex] = useState(0);
    const stripRef = useRef<HTMLDivElement>(null);

    const onStripScroll = () => {
        const el = stripRef.current;
        if (!el) return;
        setMobileIndex(Math.round(el.scrollLeft / el.clientWidth));
    };

    if (!items.length)
        return (
            <div
                className="aspect-[16/9] rounded-xl bg-gradient-to-br from-sbr-blue-100 to-sbr-blue-50"
                aria-label="Sin fotos"
            />
        );

    const tiles = items.slice(0, 5);
    const photos = items.filter((m) => !isVideo(m)).length;
    const videos = items.length - photos;
    const countLabel =
        videos > 0
            ? `Ver ${photos} ${photos === 1 ? "foto" : "fotos"} · ${videos} ${videos === 1 ? "video" : "videos"}`
            : `Ver las ${items.length} fotos`;
    return (
        <>
            {/* Mobile strip */}
            <div className="relative -mx-5 sm:-mx-8 md:hidden">
                <div
                    ref={stripRef}
                    onScroll={onStripScroll}
                    className="snap-row auto-cols-[100%]"
                    aria-label="Fotos"
                >
                    {items.map((m, i) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => setOpen(i)}
                            className="relative aspect-[4/3]"
                            aria-label={`Ver ${isVideo(m) ? "video" : "foto"} ${i + 1} de ${items.length}`}
                        >
                            <Still
                                item={m}
                                sizes="100vw"
                                target={1080}
                                priority={i === 0}
                                alt={i === 0 ? title : (m.caption ?? "")}
                                className="size-full"
                            />
                            {isVideo(m) && <VideoBadge />}
                        </button>
                    ))}
                </div>
                <span className="chip absolute bottom-4 right-4 bg-black/60 text-white tabular-nums backdrop-blur">
                    {mobileIndex + 1} / {items.length}
                </span>
            </div>

            {/* Desktop mosaic */}
            <div
                className={`relative hidden h-[min(64vh,600px)] gap-2 overflow-hidden rounded-xl md:grid ${tiles.length >= 5 ? "grid-cols-4 grid-rows-2" : tiles.length >= 3 ? "grid-cols-3 grid-rows-2" : "grid-cols-2"}`}
            >
                {tiles.map((m, i) => (
                    <button
                        key={m.id}
                        type="button"
                        onClick={() => setOpen(i)}
                        className={`group relative overflow-hidden bg-sbr-blue-50 focus-visible:z-10 ${
                            i === 0
                                ? tiles.length >= 3
                                    ? "col-span-2 row-span-2"
                                    : "row-span-2"
                                : ""
                        } ${tiles.length === 1 ? "col-span-2" : ""}`}
                        aria-label={`Ver ${isVideo(m) ? "video" : "foto"} ${i + 1} de ${items.length}`}
                    >
                        <Still
                            item={m}
                            sizes={i === 0 ? "(min-width: 1280px) 640px, 50vw" : "320px"}
                            target={i === 0 ? 1600 : 480}
                            priority={i === 0}
                            alt={i === 0 ? title : (m.caption ?? "")}
                            className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
                        />
                        <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
                        {isVideo(m) && <VideoBadge />}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => setOpen(0)}
                    className="btn material absolute bottom-4 right-4 min-h-10 text-sm text-ink shadow-md"
                >
                    <Grid2x2 className="size-4" /> {countLabel}
                </button>
            </div>

            <Lightbox items={items} index={open} onClose={() => setOpen(null)} title={title} />
        </>
    );
}

function Lightbox({
    items,
    index,
    onClose,
    title,
}: {
    items: GalleryItem[];
    index: number | null;
    onClose: () => void;
    title: string;
}) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState(index ?? 0);
    const open = index !== null;
    useScrollLock(open);

    // The control that opened the lightbox gets focus back on close. Captured
    // while rendering, before autoFocus moves focus into the dialog.
    const openerRef = useRef<HTMLElement | null>(null);
    const wasOpen = useRef(false);
    if (open && !wasOpen.current)
        openerRef.current = document.activeElement as HTMLElement | null;
    wasOpen.current = open;

    // Jump to the tapped photo without animation when opening.
    useEffect(() => {
        if (index === null) return;
        setCurrent(index);
        requestAnimationFrame(() => {
            const el = trackRef.current;
            if (el)
                el.scrollTo({
                    left: index * el.clientWidth,
                    behavior: "instant" as ScrollBehavior,
                });
        });
    }, [index]);

    const go = useCallback(
        (dir: 1 | -1) => {
            const el = trackRef.current;
            if (!el) return;
            const next = Math.max(
                0,
                Math.min(items.length - 1, Math.round(el.scrollLeft / el.clientWidth) + dir),
            );
            setCurrent(next); // update the counter immediately, don't wait for scroll events
            el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
        },
        [items.length],
    );

    useEffect(() => {
        if (!open) return;
        const opener = openerRef.current;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            opener?.focus?.();
        };
    }, [open, onClose, go]);

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Fotos de ${title}`}
                    className="site fixed inset-0 z-[80] flex flex-col bg-[#05101d]/95 text-white backdrop-blur-xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                        <p className="min-w-0 truncate text-sm font-semibold tabular-nums text-white/80">
                            {current + 1} / {items.length}
                            {items[current]?.caption && (
                                <span className="font-normal text-white/65">
                                    {" "}
                                    · {items[current].caption}
                                </span>
                            )}
                        </p>
                        <button
                            type="button"
                            onClick={onClose}
                            autoFocus
                            className="pressable grid size-11 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                            aria-label="Cerrar"
                        >
                            <X className="size-5" />
                        </button>
                    </div>

                    <motion.div
                        ref={trackRef}
                        onScroll={(e) =>
                            setCurrent(
                                Math.round(
                                    e.currentTarget.scrollLeft / e.currentTarget.clientWidth,
                                ),
                            )
                        }
                        className="snap-row min-h-0 flex-1 auto-cols-[100%]"
                        initial={{ scale: 0.96 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.96 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    >
                        {items.map((m, i) => (
                            <div
                                key={m.id}
                                className="grid min-h-0 place-items-center px-2 sm:px-20"
                            >
                                {isVideo(m) ? (
                                    <LightboxVideo
                                        asset={m.asset!}
                                        active={i === current}
                                        near={Math.abs(i - current) <= 1}
                                    />
                                ) : (
                                    <img
                                        src={fullSrc(m, 2400)}
                                        alt={m.caption || `${title} — foto ${i + 1}`}
                                        loading={Math.abs(i - current) <= 1 ? "eager" : "lazy"}
                                        className="max-h-full max-w-full select-none rounded-lg object-contain"
                                        draggable={false}
                                    />
                                )}
                            </div>
                        ))}
                    </motion.div>

                    <button
                        type="button"
                        onClick={() => go(-1)}
                        disabled={current === 0}
                        className="pressable absolute left-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 sm:grid"
                        aria-label="Anterior"
                    >
                        <ChevronLeft className="size-6" />
                    </button>
                    <button
                        type="button"
                        onClick={() => go(1)}
                        disabled={current === items.length - 1}
                        className="pressable absolute right-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 sm:grid"
                        aria-label="Siguiente"
                    >
                        <ChevronRight className="size-6" />
                    </button>

                    {/* Thumbnails */}
                    <div className="snap-row auto-cols-[64px] justify-center gap-2 px-4 py-4">
                        {items.map((m, i) => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                    setCurrent(i);
                                    trackRef.current?.scrollTo({
                                        left: i * trackRef.current.clientWidth,
                                        behavior: "smooth",
                                    });
                                }}
                                className={`relative aspect-square overflow-hidden rounded-md transition-[opacity,box-shadow] ${i === current ? "opacity-100 ring-2 ring-white" : "opacity-50 hover:opacity-80"}`}
                                aria-label={`${isVideo(m) ? "Video" : "Foto"} ${i + 1}`}
                                aria-current={i === current}
                            >
                                <img
                                    src={fullSrc(m, 480)}
                                    alt=""
                                    className="size-full object-cover"
                                    loading="lazy"
                                />
                                {isVideo(m) && (
                                    <Play className="absolute inset-0 m-auto size-4 fill-white text-white" />
                                )}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    );
}

/**
 * Video slide. The file attaches only once the slide is current or a
 * neighbour, so opening the lightbox never downloads every video. The current
 * slide plays (muted the first time); every other one pauses.
 */
function LightboxVideo({
    asset,
    active,
    near,
}: {
    asset: TMediaAsset;
    active: boolean;
    near: boolean;
}) {
    const ref = useRef<HTMLVideoElement>(null);
    const [attached, setAttached] = useState(false);
    const [src] = useState(() =>
        videoSrc(asset, window.matchMedia("(min-width: 1024px)").matches ? 1080 : 720),
    );
    useEffect(() => {
        if (near) setAttached(true);
    }, [near]);
    useEffect(() => {
        if (ref.current) ref.current.muted = true;
    }, []);
    useEffect(() => {
        const video = ref.current;
        if (!video || !attached) return;
        if (active) video.play().catch(() => {});
        else video.pause();
    }, [active, attached]);
    return (
        <video
            ref={ref}
            src={attached ? src : undefined}
            poster={stillSrc(asset, 1600)}
            controls
            playsInline
            loop
            preload="metadata"
            className="max-h-full max-w-full rounded-lg bg-black"
        />
    );
}
