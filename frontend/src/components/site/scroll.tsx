import { createContext, useContext, useEffect, useState, type RefObject } from "react";

/**
 * The public layout scrolls `#main-content`, not the window (see
 * PublicLayout). Scroll-linked effects (Motion `useScroll`, scroll listeners,
 * scroll locks) read the container from here.
 */
export const ScrollContainerContext = createContext<RefObject<HTMLElement | null>>({
    current: null,
});

export function useScrollContainer() {
    return useContext(ScrollContainerContext);
}

/** Calls `onScroll(scrollTop)` on every scroll of the page container, and once on mount. */
export function useContainerScroll(onScroll: (top: number) => void) {
    const ref = useScrollContainer();
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const handler = () => onScroll(el.scrollTop);
        handler();
        el.addEventListener("scroll", handler, { passive: true });
        return () => el.removeEventListener("scroll", handler);
    }, [ref]);
}

/** True once the page container has scrolled past `threshold` px. */
export function useScrolledPast(threshold: number) {
    const [past, setPast] = useState(false);
    useContainerScroll((top) => setPast(top > threshold));
    return past;
}

/** Locks scrolling of the page container while `locked` (modal dialogs). */
export function useScrollLock(locked: boolean) {
    const ref = useScrollContainer();
    useEffect(() => {
        if (!locked) return;
        const el = ref.current ?? document.body;
        const prev = el.style.overflow;
        el.style.overflow = "hidden";
        return () => {
            el.style.overflow = prev;
        };
    }, [locked, ref]);
}
