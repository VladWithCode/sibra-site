import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMutation, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
    ArrowRight,
    BadgeCheck,
    ChevronDown,
    FileText,
    Images,
    KeyRound,
    MapPin,
    Maximize2,
    Star,
    TrendingUp,
} from "lucide-react";
import { DynamicIcon, iconNames, type IconName } from "lucide-react/dynamic";
import { trackPixel } from "@/lib/metaPixel";
import { formatArea, waLink } from "@/lib/siteFormat";
import { uploadSrc } from "@/lib/terrenos";
import {
    checkProjectAccess,
    getProjectBySlugOpts,
    getProjectDocsOpts,
} from "@/queries/projects";
import { createQuote } from "@/queries/quotes";
import { HttpError } from "@/queries/httpError";
import type { TProject, TProjectAssociate, TProjectSection, TQuote } from "@/queries/type";
import { SitePage } from "@/components/site/SitePage";
import { PageHero, SectionTitle } from "@/components/site/PageHero";
import { Gallery, type GalleryItem } from "@/components/site/Gallery";
import { PlanViewer } from "@/components/site/PlanViewer";
import { LeadForm } from "@/components/site/LeadForm";
import { ERROR_TEXT, TextField } from "@/components/site/Field";
import { FadeImage, Reveal } from "@/components/site/ui";
import { PalapaIcon, PlaygroundIcon, PoolIcon } from "@/components/icons/icons";

export const Route = createFileRoute("/_public/proyectos/$project")({
    component: ProjectPage,
    loader: async ({ context, params }) => {
        try {
            return await context.queryClient.ensureQueryData(
                getProjectBySlugOpts(params.project),
            );
        } catch (err) {
            if (err instanceof HttpError && err.status === 404) throw notFound();
            throw err;
        }
    },
    head: ({ loaderData }) => ({
        meta: [
            {
                title: loaderData?.project
                    ? `${loaderData.project.name} | Sibra Inmobiliaria`
                    : "Proyecto | Sibra",
            },
            { name: "description", content: loaderData?.project?.summary?.slice(0, 155) ?? "" },
        ],
    }),
});

const SALES_PHONE = "6181941145";

function ProjectPage() {
    const { project: slug } = Route.useParams();
    const { data } = useSuspenseQuery(getProjectBySlugOpts(slug));
    const p = data.project;

    useEffect(() => {
        trackPixel("ViewContent", {
            content_ids: [p.id],
            content_type: "product",
            content_category: "proyecto",
            content_name: p.name,
        });
    }, [p.id]);

    const photos = useMemo<GalleryItem[]>(
        () =>
            [p.main_img, ...(p.gallery ?? [])]
                .filter(Boolean)
                .filter((f, i, all) => all.indexOf(f) === i)
                .map((f) => ({ id: f, src: uploadSrc(f) })),
        [p.main_img, p.gallery],
    );
    const sections = (p.sections ?? []).filter(
        (s) => s.title.trim() || s.body.trim() || s.image.trim(),
    );

    return (
        <SitePage hero>
            <PageHero
                variant="photo"
                image={p.main_img ? uploadSrc(p.main_img) : "/proyectos.jpg"}
                tall
                eyebrow={p.location ? `Desarrollo · ${p.location}` : "Desarrollo"}
                title={p.name}
                sub={p.quote || undefined}
                aside={<FactsCard p={p} />}
            >
                <a href="#contacto" className="btn btn-green h-13 px-7 text-base">
                    Agenda una visita <ArrowRight className="size-4" />
                </a>
                {photos.length > 1 && (
                    <a href="#galeria" className="btn btn-glass h-13 px-6 text-base">
                        <Images className="size-4" /> Ver galería
                    </a>
                )}
            </PageHero>

            <Overview p={p} />
            {sections.length > 0 && <Sections sections={sections} name={p.name} />}
            <MasterPlan p={p} />
            {photos.length > 0 && <GallerySection photos={photos} name={p.name} />}
            {p.appeal_list?.length > 0 && <Appeal p={p} />}
            <OwnersPortal p={p} />
            <ContactSection p={p} />
        </SitePage>
    );
}

/* ------------------------------------------------------------------ */

function FactsCard({ p }: { p: TProject }) {
    const stats = [
        p.total_area > 0
            ? { label: "Superficie total", value: formatArea(p.total_area) }
            : null,
        p.lot_count > 0
            ? { label: "Lotes disponibles", value: `${p.available_lots} de ${p.lot_count}` }
            : null,
    ].filter((s): s is { label: string; value: string } => !!s);
    if (!stats.length) return null;
    return (
        <aside
            aria-label="Datos del desarrollo"
            className="material-dark rounded-[1.5rem] p-6 text-white shadow-[var(--shadow-float)]"
        >
            <dl className="grid gap-5">
                {stats.map((s) => (
                    <div key={s.label}>
                        <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                            {s.label}
                        </dt>
                        <dd className="font-display mt-1 text-4xl font-extrabold tracking-[-0.03em] tabular-nums">
                            {s.value}
                        </dd>
                    </div>
                ))}
            </dl>
            {p.lot_count > 0 && (
                <div className="mt-5">
                    <div className="h-2 overflow-hidden rounded-full bg-white/15">
                        <motion.div
                            className="h-full rounded-full bg-sbr-green"
                            initial={{ width: 0 }}
                            animate={{
                                width: `${Math.min(100, (p.available_lots / p.lot_count) * 100)}%`,
                            }}
                            transition={{ type: "spring", bounce: 0, duration: 1, delay: 0.8 }}
                        />
                    </div>
                    <p className="mt-2 text-xs text-white/65">Lotes aún disponibles</p>
                </div>
            )}
        </aside>
    );
}

function Overview({ p }: { p: TProject }) {
    const paragraphs = (p.summary ?? "")
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
    if (!paragraphs.length && !p.quote_img) return null;
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
                <Reveal>
                    <SectionTitle eyebrow="El desarrollo" title={`Conoce ${p.name}`} />
                    <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-ink-2">
                        {paragraphs.map((t, i) => (
                            <p key={i}>{t}</p>
                        ))}
                    </div>
                </Reveal>
                {p.quote_img && (
                    <Reveal delay={0.08}>
                        <div className="relative">
                            <FadeImage
                                src={uploadSrc(p.quote_img)}
                                alt={`Detalle de ${p.name}`}
                                className="aspect-[4/5] w-full rounded-xl"
                            />
                            {p.lot_count > 0 && (
                                <div className="absolute -bottom-6 left-6 rounded-xl bg-sbr-navy px-6 py-5 text-white shadow-[var(--shadow-lift)]">
                                    <p className="font-display text-4xl font-extrabold leading-none tabular-nums">
                                        {p.lot_count}
                                    </p>
                                    <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                                        Lotes totales
                                    </p>
                                </div>
                            )}
                        </div>
                    </Reveal>
                )}
            </div>
        </section>
    );
}

/** Editor-authored blocks: text, image, or both (image side set in the panel). */
function Sections({ sections, name }: { sections: TProjectSection[]; name: string }) {
    return (
        <section className="bg-canvas py-20 sm:py-28">
            <div className="mx-auto max-w-7xl space-y-20 px-5 sm:px-8 lg:space-y-28">
                {sections.map((s) => {
                    const hasText = !!(s.title.trim() || s.body.trim());
                    const hasImage = !!s.image.trim();
                    const paragraphs = s.body
                        .split(/\n{2,}/)
                        .map((t) => t.trim())
                        .filter(Boolean);
                    const text = hasText && (
                        <div className={hasImage ? "" : "mx-auto max-w-3xl"}>
                            {s.title.trim() && (
                                <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold">
                                    {s.title.trim()}
                                </h2>
                            )}
                            <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink-2">
                                {paragraphs.map((t, i) => (
                                    <p key={i}>{t}</p>
                                ))}
                            </div>
                        </div>
                    );
                    const image = hasImage && (
                        <FadeImage
                            src={uploadSrc(s.image)}
                            alt={s.title.trim() || name}
                            className={`w-full rounded-xl ${hasText ? "aspect-[4/5]" : "aspect-[16/10]"}`}
                        />
                    );
                    return (
                        <Reveal key={s.id}>
                            {hasText && hasImage ? (
                                <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                                    {/* Text first in the DOM; image side is visual only */}
                                    <div
                                        className={s.image_side === "left" ? "lg:order-2" : ""}
                                    >
                                        {text}
                                    </div>
                                    <div
                                        className={s.image_side === "left" ? "lg:order-1" : ""}
                                    >
                                        {image}
                                    </div>
                                </article>
                            ) : (
                                <article className="mx-auto max-w-4xl">{text || image}</article>
                            )}
                        </Reveal>
                    );
                })}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */

const ICON_NAMES = new Set<string>(iconNames);

function AmenityIcon({ icon }: { icon: string }) {
    const cls = "size-5";
    if (icon === "pool") return <PoolIcon className={cls} />;
    if (icon === "playground") return <PlaygroundIcon className={cls} />;
    if (icon === "palapa") return <PalapaIcon className={cls} />;
    if (ICON_NAMES.has(icon)) return <DynamicIcon name={icon as IconName} className={cls} />;
    return <BadgeCheck className={cls} />;
}

function MasterPlan({ p }: { p: TProject }) {
    const [planOpen, setPlanOpen] = useState(false);
    const amenities = p.amenities ?? [];
    if (!p.availability_img && !amenities.length) return null;
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle
                        eyebrow="Plan maestro"
                        title="Disponibilidad y amenidades"
                        sub="Lotes distribuidos para dar privacidad y ventilación a cada familia."
                    />
                </Reveal>
                <div
                    className={`mt-12 grid gap-6 ${p.availability_img && amenities.length ? "lg:grid-cols-[1.6fr_1fr]" : ""}`}
                >
                    {p.availability_img && (
                        <Reveal>
                            <button
                                type="button"
                                onClick={() => setPlanOpen(true)}
                                className="group pressable relative block w-full overflow-hidden rounded-xl bg-canvas ring-1 ring-line"
                                aria-label="Ampliar plano de disponibilidad"
                            >
                                <FadeImage
                                    src={uploadSrc(p.availability_img)}
                                    alt={`Plano de disponibilidad de ${p.name}`}
                                    className="aspect-video w-full object-contain transition-transform duration-700 group-hover:scale-[1.02]"
                                />
                                <span className="btn material absolute bottom-4 right-4 min-h-10 text-sm text-ink shadow-md">
                                    <Maximize2 className="size-4" /> Ampliar plano
                                </span>
                            </button>
                        </Reveal>
                    )}
                    {amenities.length > 0 && (
                        <Reveal delay={0.08}>
                            <div className="h-full rounded-xl bg-sbr-navy p-6 text-white">
                                <h3 className="text-lg font-bold text-white">Amenidades</h3>
                                <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    {amenities.map((a) => (
                                        <li key={a.id} className="flex items-center gap-3">
                                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-sbr-green">
                                                <AmenityIcon icon={a.icon} />
                                            </span>
                                            <span className="font-medium">{a.name}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Reveal>
                    )}
                </div>
            </div>
            {p.availability_img && (
                <PlanViewer
                    src={uploadSrc(p.availability_img)}
                    title={p.name}
                    open={planOpen}
                    onClose={() => setPlanOpen(false)}
                />
            )}
        </section>
    );
}

function GallerySection({ photos, name }: { photos: GalleryItem[]; name: string }) {
    return (
        <section id="galeria" className="scroll-mt-28 bg-canvas py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle eyebrow="Galería" title="Recorre el desarrollo" />
                </Reveal>
                <div className="mt-10">
                    <Gallery items={photos} title={name} />
                </div>
            </div>
        </section>
    );
}

const APPEAL_ICONS = [BadgeCheck, TrendingUp, MapPin, Star] as const;

function Appeal({ p }: { p: TProject }) {
    return (
        <section className="relative overflow-hidden bg-sbr-navy py-20 text-white sm:py-28">
            <div className="pointer-events-none absolute -left-40 -top-40 size-[36rem] rounded-full bg-sbr-blue-light/30 blur-3xl" />
            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle
                        tone="dark"
                        eyebrow="Por qué invertir"
                        title="Razones para elegir este desarrollo"
                    />
                </Reveal>
                <div className="mt-12 grid gap-4 md:grid-cols-3">
                    {p.appeal_list.map((item, i) => {
                        const Icon = APPEAL_ICONS[i % APPEAL_ICONS.length];
                        return (
                            <Reveal key={item.id} delay={(i % 3) * 0.06} className="h-full">
                                <article className="h-full rounded-xl bg-white/[0.06] p-6 ring-1 ring-white/10">
                                    <span className="grid size-12 place-items-center rounded-2xl bg-sbr-green text-sbr-navy-950">
                                        <Icon className="size-6" />
                                    </span>
                                    <h3 className="mt-6 text-xl font-bold text-white">
                                        {item.name}
                                    </h3>
                                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/75">
                                        {item.description}
                                    </p>
                                </article>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------
   Owners' portal — associates verify with CURP/RFC, lot and block to
   see the project's documents.
   ------------------------------------------------------------------ */
function OwnersPortal({ p }: { p: TProject }) {
    const [open, setOpen] = useState(false);
    const [associate, setAssociate] = useState<TProjectAssociate | null>(null);

    // A previous verification lives in a cookie: reuse it.
    useEffect(() => {
        fetch(`/api/proyectos/${p.id}/acceso`, { credentials: "include" })
            .then((r) => r.json())
            .then((d) => {
                if (d?.authorized) setAssociate(d.associate);
            })
            .catch(() => {});
    }, [p.id]);

    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-3xl px-5 sm:px-8">
                <Reveal>
                    <div className="rounded-xl bg-canvas p-6 ring-1 ring-line/70 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-5">
                            <div className="flex items-start gap-4">
                                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-sbr-blue shadow-sm">
                                    <KeyRound className="size-6" />
                                </span>
                                <div>
                                    <h2 className="text-2xl font-bold">
                                        Portal de propietarios
                                    </h2>
                                    <p className="mt-1 text-[0.9375rem] text-ink-2">
                                        Consulta los documentos del proyecto: asambleas,
                                        comprobantes, recibos.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen((v) => !v)}
                                aria-expanded={open}
                                aria-controls="portal-propietarios"
                                className="btn btn-primary"
                            >
                                Soy socio
                                <ChevronDown
                                    className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
                                />
                            </button>
                        </div>
                        <AnimatePresence initial={false}>
                            {open && (
                                <motion.div
                                    id="portal-propietarios"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                                    className="overflow-hidden"
                                >
                                    <div className="mt-6 border-t border-line pt-6">
                                        {associate ? (
                                            <Documents p={p} associate={associate} />
                                        ) : (
                                            <VerifyForm p={p} onVerified={setAssociate} />
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function VerifyForm({
    p,
    onVerified,
}: {
    p: TProject;
    onVerified: (a: TProjectAssociate) => void;
}) {
    const [idcode, setIdcode] = useState("");
    const [lotNum, setLotNum] = useState("");
    const [appleNum, setAppleNum] = useState("");
    const [touched, setTouched] = useState(false);
    const mut = useMutation({ mutationFn: checkProjectAccess });
    const code = idcode.trim().toUpperCase();
    // CURP is 18 characters, RFC 13 (12 for companies).
    const codeOk = [12, 13, 18].includes(code.length);
    const lotOk = lotNum.trim() !== "";
    const appleOk = appleNum.trim() !== "";

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setTouched(true);
        if (!codeOk || !lotOk || !appleOk) return;
        mut.mutate(
            { projectId: p.id, idcode: code, lotNum: lotNum.trim(), appleNum: appleNum.trim() },
            { onSuccess: (d) => d.authorized && onVerified(d.associate) },
        );
    };
    const denied = mut.isSuccess && !mut.data.authorized;

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <TextField
                label="CURP o RFC"
                value={idcode}
                onChange={(e) => setIdcode(e.target.value)}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="CURP de 18 o RFC de 13 caracteres"
                error={touched && !codeOk && "Escribe tu CURP (18 caracteres) o RFC (13)."}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    label="Lote"
                    value={lotNum}
                    onChange={(e) => setLotNum(e.target.value)}
                    inputMode="numeric"
                    error={touched && !lotOk && "Escribe tu número de lote."}
                />
                <TextField
                    label="Manzana"
                    value={appleNum}
                    onChange={(e) => setAppleNum(e.target.value)}
                    inputMode="numeric"
                    error={touched && !appleOk && "Escribe tu número de manzana."}
                />
            </div>
            <button
                type="submit"
                disabled={mut.isPending}
                className="btn btn-primary w-full disabled:opacity-60"
            >
                {mut.isPending ? "Verificando…" : "Verificar acceso"}
            </button>
            {(mut.isError || denied) && (
                <p role="alert" className={`text-center text-sm font-medium ${ERROR_TEXT}`}>
                    {mut.error?.message ||
                        "No encontramos un socio con esos datos. Revisa e intenta de nuevo."}
                </p>
            )}
        </form>
    );
}

function Documents({ p, associate }: { p: TProject; associate: TProjectAssociate }) {
    const { data, isPending, isError } = useQuery(getProjectDocsOpts(p.id));
    const docs = data?.docs ?? [];
    return (
        <div>
            <p className="font-semibold">Hola, {associate.name}.</p>
            {associate.pendingPayment && (
                <p className="mt-3 rounded-lg bg-[#fff4d6] px-4 py-3 text-sm font-medium text-[#7a5200]">
                    Tienes un saldo pendiente. Comunícate con tu asesor para regularizarlo.
                </p>
            )}
            {isPending ? (
                <ul className="mt-5 space-y-2" aria-busy="true">
                    {Array.from({ length: 3 }, (_, i) => (
                        <li key={i} className="skeleton h-14 rounded-lg" />
                    ))}
                </ul>
            ) : isError ? (
                <p className={`mt-5 text-sm font-medium ${ERROR_TEXT}`}>
                    No pudimos cargar los documentos.
                </p>
            ) : docs.length === 0 ? (
                <p className="mt-5 text-[0.9375rem] text-ink-2">
                    Aún no hay documentos disponibles para este proyecto.
                </p>
            ) : (
                <ul className="mt-5 space-y-2">
                    {docs.map((d) => (
                        <li key={d.id}>
                            <a
                                href={uploadSrc(d.name)}
                                target="_blank"
                                rel="noreferrer"
                                className="pressable flex items-center gap-3 rounded-lg bg-white p-3 ring-1 ring-line hover:ring-line-strong"
                            >
                                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sbr-blue-50 text-sbr-blue">
                                    <FileText className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-semibold">
                                        {d.name}
                                    </span>
                                    {d.description && (
                                        <span className="block truncate text-sm text-ink-3">
                                            {d.description}
                                        </span>
                                    )}
                                </span>
                                <ArrowRight className="size-4 text-ink-3" />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */

function ContactSection({ p }: { p: TProject }) {
    return (
        <section
            id="contacto"
            className="relative isolate scroll-mt-28 overflow-hidden bg-sbr-navy-950 py-20 text-white sm:py-28"
        >
            {p.main_img && (
                <FadeImage
                    src={uploadSrc(p.main_img)}
                    alt=""
                    aria-hidden
                    className="absolute inset-0 -z-10 size-full"
                />
            )}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(4_25_44/0.94)_0%,rgb(4_25_44/0.8)_45%,rgb(4_25_44/0.55)_100%)]" />
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-20">
                <Reveal>
                    <p className="eyebrow text-sbr-green">Contacto</p>
                    <h2 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-extrabold text-white">
                        Conoce {p.name} en persona
                    </h2>
                    <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/80">
                        Un asesor te muestra los lotes disponibles, los precios y las formas de
                        pago.
                    </p>
                    {p.location && (
                        <p className="mt-6 flex items-center gap-2 text-white/85">
                            <MapPin className="size-4 text-sbr-green" /> {p.location}
                        </p>
                    )}
                </Reveal>
                <Reveal delay={0.08}>
                    <LeadForm
                        submitLabel="Agendar visita"
                        successTitle="¡Cita solicitada!"
                        // A visit request naming the project: the sales team's notice says which one.
                        send={(d) =>
                            createQuote({
                                name: d.name,
                                phone: d.phone,
                                type: "cita",
                                project: p.name,
                                propType: "proyecto",
                            } as TQuote)
                        }
                        fallback={(d) =>
                            waLink(
                                SALES_PHONE,
                                `Hola, soy ${d.name}. Me interesa ${p.name}. ¿Me agendan una visita? Mi teléfono: ${d.phone}.`,
                            )
                        }
                    />
                </Reveal>
            </div>
        </section>
    );
}
