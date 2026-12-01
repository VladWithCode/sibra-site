import { useId, type ComponentProps, type ReactNode } from "react";

export const ERROR_TEXT = "text-[#c62828]";

/**
 * Labeled text input. The error (or hint) sits under the field and is tied
 * to it with aria-describedby, so screen readers announce it with the field.
 */
export function TextField({
    label,
    error,
    hint,
    className = "",
    ...input
}: {
    label: ReactNode;
    /** Shown instead of the hint once the field is invalid. */
    error?: string | false;
    hint?: ReactNode;
} & ComponentProps<"input">) {
    const id = useId();
    const noteId = `${id}-note`;
    const note = error || hint;
    return (
        <label className={`block ${className}`}>
            <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
            <input
                className="field"
                aria-invalid={error ? true : undefined}
                aria-describedby={note ? noteId : undefined}
                {...input}
            />
            {note && (
                <span
                    id={noteId}
                    className={`mt-1.5 block text-xs ${error ? `font-medium ${ERROR_TEXT}` : "text-ink-3"}`}
                >
                    {note}
                </span>
            )}
        </label>
    );
}

/** Consent checkbox with its own inline error. */
export function ConsentField({
    checked,
    onChange,
    error,
    children = "Acepto que se me contacte a través de WhatsApp o llamada telefónica.",
}: {
    checked: boolean;
    onChange: (v: boolean) => void;
    error?: string | false;
    children?: ReactNode;
}) {
    const id = useId();
    return (
        <div>
            <label className="flex items-start gap-2.5 py-1 text-sm text-ink-2">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="mt-0.5 size-4 shrink-0 accent-sbr-blue"
                />
                {children}
            </label>
            {error && (
                <p id={`${id}-error`} className={`mt-1 text-xs font-medium ${ERROR_TEXT}`}>
                    {error}
                </p>
            )}
        </div>
    );
}
