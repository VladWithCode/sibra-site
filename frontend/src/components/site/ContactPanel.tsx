import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, CheckCircle2, MessageCircle, Phone, Send } from "lucide-react";
import { createPropInfoRequest, createQuote } from "@/queries/quotes";
import type { TProperty, TQuote } from "@/queries/type";
import { DEFAULT_AGENT_PHONE, cardTitle, formatPrice, waLink } from "@/lib/siteFormat";
import { Segmented } from "./ui";

type Mode = "contacto" | "cita";
const SLOTS = ["10:00", "12:00", "16:00", "18:00"];
const ERROR = "text-[#c62828]";

export function ContactPanel({ p }: { p: TProperty }) {
    const [mode, setMode] = useState<Mode>("contacto");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [consent, setConsent] = useState(false);
    const [touched, setTouched] = useState(false);
    const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
    const [error, setError] = useState("");

    const days = useMemo(() => {
        const out: Date[] = [];
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        for (let i = 1; out.length < 14; i++) {
            const n = new Date(d);
            n.setDate(d.getDate() + i);
            out.push(n);
        }
        return out;
    }, []);
    const [day, setDay] = useState(0);
    const [slot, setSlot] = useState<string | null>(null);

    const digits = phone.replace(/\D/g, "");
    const phoneOk = digits.length === 10;
    // Information requests need a name (the API requires it); visits don't.
    const nameOk = mode === "cita" || name.trim().length > 0;
    const agentPhone = p.agentData?.phone?.replace(/\D/g, "") || DEFAULT_AGENT_PHONE;
    const title = cardTitle(p);
    const dayFmt = new Intl.DateTimeFormat("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setTouched(true);
        if (!phoneOk || !nameOk || !consent || (mode === "cita" && !slot)) return;
        setState("sending");
        try {
            if (mode === "cita") {
                const [h, m] = slot!.split(":").map(Number);
                const when = new Date(days[day]);
                when.setHours(h, m, 0, 0);
                await createQuote({
                    name: name.trim(),
                    phone: digits,
                    type: "cita",
                    scheduledDate: when.toISOString(),
                    property: p.id,
                    propType: "propiedad",
                } as TQuote);
            } else {
                await createPropInfoRequest({
                    infoRequest: { name: name.trim(), phone: digits, property: p.id },
                });
            }
            setState("done");
        } catch (err) {
            setError(err instanceof Error ? err.message : "");
            setState("error");
        }
    };

    // Only when the endpoint fails: hand the same lead over through WhatsApp.
    const fallback = waLink(
        agentPhone,
        mode === "cita" && slot
            ? `Hola, soy ${name.trim() || "un cliente"}. Me gustaría agendar una visita a "${title}" (${formatPrice(p.price)}) el ${dayFmt.format(days[day])} a las ${slot}. Mi teléfono: ${digits}.`
            : `Hola, soy ${name.trim() || "un cliente"}. Me interesa "${title}" (${formatPrice(p.price)}). Mi teléfono: ${digits}. ${location.href}`,
    );

    return (
        <div
            id="contacto"
            className="scroll-mt-28 rounded-xl bg-white p-5 shadow-[var(--shadow-lift)] ring-1 ring-line/70 sm:p-6"
        >
            <p className="text-sm text-ink-3">
                {p.contract === "renta" ? "Precio de renta" : "Precio de venta"}
            </p>
            <p className="font-display text-[2.25rem] font-extrabold leading-tight tracking-tight tabular-nums">
                {formatPrice(p.price)}
            </p>

            <div className="mt-5">
                <Segmented<Mode>
                    label="Tipo de solicitud"
                    layoutId="contact-mode"
                    value={mode}
                    onChange={(m) => {
                        setMode(m);
                        setState("idle");
                    }}
                    options={[
                        { value: "contacto", label: "Pedir informes", icon: <MessageCircle /> },
                        { value: "cita", label: "Agendar visita", icon: <CalendarDays /> },
                    ]}
                />
            </div>

            <AnimatePresence mode="wait" initial={false}>
                {state === "done" ? (
                    <motion.div
                        key="done"
                        role="status"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="mt-6 grid justify-items-center rounded-lg bg-sbr-green-50 px-4 py-8 text-center"
                    >
                        <motion.span
                            initial={{ scale: 0.4 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", bounce: 0.45, duration: 0.5 }}
                        >
                            <CheckCircle2 className="size-12 text-sbr-green-ink" />
                        </motion.span>
                        <p className="mt-3 text-lg font-bold">
                            {mode === "cita" ? "¡Visita solicitada!" : "¡Listo!"}
                        </p>
                        <p className="mt-1 text-sm text-ink-2">
                            Un asesor Sibra te contactará muy pronto al{" "}
                            {digits.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setTouched(false);
                                setSlot(null);
                                setState("idle");
                            }}
                            className="mt-4 text-sm font-semibold text-sbr-blue hover:underline"
                        >
                            Enviar otra solicitud
                        </button>
                    </motion.div>
                ) : (
                    <motion.form
                        key={mode}
                        onSubmit={submit}
                        noValidate
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                        className="mt-5 space-y-3"
                    >
                        {mode === "cita" && (
                            <fieldset>
                                <legend className="mb-2 text-sm font-semibold">
                                    ¿Qué día te queda bien?
                                </legend>
                                <div className="snap-row -mx-1 auto-cols-[64px] gap-2 px-1 pb-1">
                                    {days.map((d, i) => {
                                        const active = i === day;
                                        return (
                                            <button
                                                key={d.toISOString()}
                                                type="button"
                                                aria-pressed={active}
                                                aria-label={dayFmt.format(d)}
                                                onClick={() => setDay(i)}
                                                className={`pressable grid h-[76px] content-center justify-items-center rounded-lg border text-center ${
                                                    active
                                                        ? "border-sbr-blue bg-sbr-blue text-white"
                                                        : "border-line bg-white hover:border-line-strong"
                                                }`}
                                            >
                                                <span
                                                    className={`text-[11px] font-semibold uppercase ${active ? "text-white/80" : "text-ink-3"}`}
                                                >
                                                    {d
                                                        .toLocaleDateString("es-MX", {
                                                            weekday: "short",
                                                        })
                                                        .replace(".", "")}
                                                </span>
                                                <span className="font-display text-xl font-bold leading-tight tabular-nums">
                                                    {d.getDate()}
                                                </span>
                                                <span
                                                    className={`text-[11px] ${active ? "text-white/80" : "text-ink-3"}`}
                                                >
                                                    {d
                                                        .toLocaleDateString("es-MX", {
                                                            month: "short",
                                                        })
                                                        .replace(".", "")}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <p className="mb-2 mt-4 text-sm font-semibold">Horario</p>
                                <div className="grid grid-cols-4 gap-2">
                                    {SLOTS.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            aria-pressed={slot === s}
                                            onClick={() => setSlot(s)}
                                            className={`pressable h-11 rounded-lg border text-sm font-semibold tabular-nums ${
                                                slot === s
                                                    ? "border-sbr-blue bg-sbr-blue-50 text-sbr-blue"
                                                    : "border-line hover:border-line-strong"
                                            }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                                {touched && !slot && (
                                    <p className={`mt-1.5 text-xs font-medium ${ERROR}`}>
                                        Elige un horario.
                                    </p>
                                )}
                            </fieldset>
                        )}

                        <label className="block">
                            <span className="mb-1.5 block text-sm font-semibold">Nombre</span>
                            <input
                                className="field"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                placeholder="Tu nombre"
                                aria-invalid={touched && !nameOk}
                            />
                            {touched && !nameOk && (
                                <span className={`mt-1.5 block text-xs font-medium ${ERROR}`}>
                                    Escribe tu nombre.
                                </span>
                            )}
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-semibold">Teléfono</span>
                            <input
                                className="field tabular-nums"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                onBlur={() => phone && setTouched(true)}
                                inputMode="tel"
                                autoComplete="tel-national"
                                placeholder="618 123 4567"
                                aria-invalid={touched && !phoneOk}
                                aria-describedby="phone-hint"
                            />
                            <span
                                id="phone-hint"
                                className={`mt-1.5 block text-xs ${touched && !phoneOk ? `font-medium ${ERROR}` : "text-ink-3"}`}
                            >
                                {touched && !phoneOk
                                    ? "Escribe un teléfono de 10 dígitos."
                                    : "Te contactamos por WhatsApp o llamada."}
                            </span>
                        </label>
                        <label className="flex items-start gap-2.5 py-1 text-sm text-ink-2">
                            <input
                                type="checkbox"
                                checked={consent}
                                onChange={(e) => setConsent(e.target.checked)}
                                className="mt-0.5 size-4 accent-sbr-blue"
                            />
                            Acepto que se me contacte por WhatsApp o llamada telefónica.
                        </label>
                        {touched && !consent && (
                            <p className={`-mt-2 text-xs font-medium ${ERROR}`}>
                                Necesitamos tu autorización para contactarte.
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={state === "sending"}
                            className="btn btn-primary w-full disabled:opacity-60"
                        >
                            {state === "sending"
                                ? "Enviando…"
                                : mode === "cita"
                                  ? "Solicitar visita"
                                  : "Solicitar informes"}
                            <Send className="size-4" />
                        </button>
                        {state === "error" && (
                            <div role="alert" className="space-y-3 text-center">
                                <p className={`text-sm font-medium ${ERROR}`}>
                                    {error || "No pudimos enviar tu solicitud."} Intenta de
                                    nuevo o escríbenos por WhatsApp.
                                </p>
                                <a
                                    href={fallback}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn w-full bg-[#25d366] text-white hover:brightness-105"
                                >
                                    <MessageCircle className="size-4" /> Enviar por WhatsApp
                                </a>
                            </div>
                        )}
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="mt-5 flex items-center gap-3 border-t border-line pt-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sbr-blue-50 font-display font-bold text-sbr-blue">
                    {(p.agentData?.name?.trim() || "Sibra")[0]}
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                        {p.agentData?.name?.trim() || "Asesor Sibra"}
                    </p>
                    <p className="text-xs text-ink-3">Asesor inmobiliario</p>
                </div>
                <a
                    href={`tel:+52${agentPhone.slice(-10)}`}
                    className="pressable grid size-11 place-items-center rounded-full border border-line hover:bg-canvas"
                    aria-label="Llamar al asesor"
                >
                    <Phone className="size-[18px]" />
                </a>
                <a
                    href={waLink(agentPhone, `Hola, me interesa "${title}".`)}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable grid size-11 place-items-center rounded-full bg-[#25d366] text-white hover:brightness-105"
                    aria-label="WhatsApp"
                >
                    <MessageCircle className="size-[18px]" />
                </a>
            </div>
            <Link
                to="/precalificaciones"
                className="mt-4 block rounded-lg bg-canvas px-4 py-3 text-center text-sm font-semibold text-sbr-blue hover:bg-sbr-blue-50"
            >
                ¿Necesitas crédito? Precalifícate gratis →
            </Link>
        </div>
    );
}
