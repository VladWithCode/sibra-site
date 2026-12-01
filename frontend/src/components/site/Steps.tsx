import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

export type Step = { icon: LucideIcon; title: string; body: string };

/** Numbered process row ("how it works"); stacks on mobile. */
export function Steps({ steps }: { steps: Step[] }) {
    return (
        <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => {
                const Icon = s.icon;
                return (
                    <motion.li
                        key={s.title}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                        transition={{
                            type: "spring",
                            bounce: 0,
                            duration: 0.7,
                            delay: i * 0.06,
                        }}
                        className="flex h-full flex-col rounded-xl bg-white p-6 ring-1 ring-line/70"
                    >
                        <div className="flex items-center justify-between">
                            <span className="grid size-12 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                                <Icon className="size-6" />
                            </span>
                            <span className="font-display text-sm font-bold tabular-nums text-ink-3">
                                Paso {String(i + 1).padStart(2, "0")}
                            </span>
                        </div>
                        <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
                        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
                            {s.body}
                        </p>
                    </motion.li>
                );
            })}
        </ol>
    );
}
