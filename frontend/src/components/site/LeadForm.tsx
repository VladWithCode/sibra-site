import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { createContactRequest } from "@/queries/quotes";
import type { TContactRequestType } from "@/queries/type";
import { ConsentField, ERROR_TEXT, TextField } from "./Field";

export type LeadData = { name: string; phone: string };

/**
 * The site's one lead form: name, 10-digit phone, consent. Inline errors on
 * blur and on submit, then a success state. `fallback` builds a WhatsApp link
 * offered only when sending fails, so no lead is lost.
 */
export function LeadForm({
    send,
    title = "¡Agenda tu cita!",
    description = "Al enviar, uno de nuestros asesores te llamará para confirmar tu visita.",
    submitLabel = "Enviar",
    successTitle = "¡Solicitud enviada!",
    fallback,
    disabled = false,
}: {
    send: (data: LeadData) => Promise<unknown>;
    title?: string;
    description?: string;
    submitLabel?: string;
    successTitle?: string;
    fallback?: (data: LeadData) => string;
    /** Renders the form but never sends it (panel previews). */
    disabled?: boolean;
}) {
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [consent, setConsent] = useState(false);
    const [touched, setTouched] = useState({ name: false, phone: false, submit: false });
    const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
    const [error, setError] = useState("");
    const digits = phone.replace(/\D/g, "");
    const phoneOk = digits.length === 10;
    const nameOk = name.trim().length > 0;
    const showName = (touched.name || touched.submit) && !nameOk;
    const showPhone = (touched.phone || touched.submit) && !phoneOk;
    const data = { name: name.trim(), phone: digits };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setTouched((t) => ({ ...t, submit: true }));
        if (!nameOk || !phoneOk || !consent || disabled) return;
        setState("sending");
        try {
            await send(data);
            setState("done");
        } catch (err) {
            setError(err instanceof Error ? err.message : "");
            setState("error");
        }
    };

    const reset = () => {
        setName("");
        setPhone("");
        setConsent(false);
        setTouched({ name: false, phone: false, submit: false });
        setState("idle");
    };

    const waHref = state === "error" && fallback ? fallback(data) : "";

    return (
        <div className="rounded-[1.5rem] bg-white p-6 text-ink shadow-[var(--shadow-lift)] sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
                {state === "done" ? (
                    <motion.div
                        key="done"
                        role="status"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="grid justify-items-center py-10 text-center"
                    >
                        <motion.span
                            initial={{ scale: 0.4 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", bounce: 0.45, duration: 0.5 }}
                        >
                            <CheckCircle2 className="size-14 text-sbr-green-ink" />
                        </motion.span>
                        <p className="mt-4 text-xl font-bold">{successTitle}</p>
                        <p className="mt-1 text-sm text-ink-2">
                            Un asesor Sibra te llamará al{" "}
                            {digits.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}.
                        </p>
                        <button
                            type="button"
                            onClick={reset}
                            className="mt-5 text-sm font-semibold text-sbr-blue hover:underline"
                        >
                            Enviar otra solicitud
                        </button>
                    </motion.div>
                ) : (
                    <motion.form
                        key="form"
                        onSubmit={submit}
                        noValidate
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4"
                    >
                        <div>
                            <h3 className="text-2xl font-extrabold">{title}</h3>
                            {description && (
                                <p className="mt-1.5 text-sm text-ink-2">{description}</p>
                            )}
                        </div>
                        <TextField
                            label="Nombre"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={() => name && setTouched((t) => ({ ...t, name: true }))}
                            autoComplete="name"
                            placeholder="Tu nombre"
                            error={showName && "Escribe tu nombre."}
                        />
                        <TextField
                            label="Teléfono"
                            className="[&_input]:tabular-nums"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            onBlur={() => phone && setTouched((t) => ({ ...t, phone: true }))}
                            inputMode="tel"
                            autoComplete="tel-national"
                            placeholder="618 123 4567"
                            error={showPhone && "Escribe un teléfono de 10 dígitos."}
                            hint="Te contactamos por WhatsApp o llamada."
                        />
                        <ConsentField
                            checked={consent}
                            onChange={setConsent}
                            error={
                                touched.submit &&
                                !consent &&
                                "Necesitamos tu autorización para contactarte."
                            }
                        />
                        <button
                            type="submit"
                            disabled={state === "sending"}
                            className="btn btn-primary w-full disabled:opacity-60"
                        >
                            {state === "sending" ? "Enviando…" : submitLabel}{" "}
                            <Send className="size-4" />
                        </button>
                        {state === "error" && (
                            <div role="alert" className="space-y-3 text-center">
                                <p className={`text-sm font-medium ${ERROR_TEXT}`}>
                                    {error || "No pudimos enviar tu solicitud."} Intenta de
                                    nuevo
                                    {waHref ? " o escríbenos por WhatsApp." : "."}
                                </p>
                                {waHref && (
                                    <a
                                        href={waHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn w-full bg-[#25d366] text-white hover:brightness-105"
                                    >
                                        <MessageCircle className="size-4" /> Enviar por WhatsApp
                                    </a>
                                )}
                            </div>
                        )}
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Sends a general lead to /api/contacto (contact, sell, pre-qualify, project). */
export const sendContactRequest = (type: TContactRequestType) => (d: LeadData) =>
    createContactRequest({ contactRequest: { name: d.name, phone: d.phone, type } });
