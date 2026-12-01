import { useLayoutEffect, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { useUIStore } from "@/stores/uiStore";

/**
 * Root of a redesigned page: the `.site` token scope, critically damped
 * springs by default, and the header mode. `hero` pages draw under the
 * floating header (dark glass over their photo); the rest get the layout's
 * spacer and a light header.
 */
export function SitePage({
    hero,
    children,
    className = "",
}: {
    hero: boolean;
    children: ReactNode;
    className?: string;
}) {
    const setHeaderFloating = useUIStore((s) => s.setHeaderFloating);
    const setHeaderComplementProps = useUIStore((s) => s.setHeaderComplementProps);
    useLayoutEffect(() => {
        setHeaderFloating(hero);
        setHeaderComplementProps({ complementType: "none" });
    }, [hero, setHeaderFloating, setHeaderComplementProps]);

    return (
        <MotionConfig transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
            <div className={`site bg-canvas ${className}`}>{children}</div>
        </MotionConfig>
    );
}
