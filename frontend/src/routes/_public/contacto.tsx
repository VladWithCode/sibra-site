import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { getAgentsOpts } from "@/queries/users";
import type { TPublicUser } from "@/queries/type";
import { waLink } from "@/lib/siteFormat";
import { uploadSrc } from "@/lib/terrenos";
import { SitePage } from "@/components/site/SitePage";
import { PageHero, SectionTitle } from "@/components/site/PageHero";
import { LeadForm, sendContactRequest } from "@/components/site/LeadForm";
import { FadeImage, Reveal } from "@/components/site/ui";

export const Route = createFileRoute("/_public/contacto")({
    component: ContactPage,
    head: () => ({
        meta: [{ title: "Contacto | Sibra Inmobiliaria" }],
        links: [
            {
                rel: "preload",
                href: "/agent_showcase_2.webp",
                as: "image",
                fetchPriority: "high",
            },
        ],
    }),
    loader: ({ context }) => {
        // Agents load below the fold; never block the page on them.
        context.queryClient.prefetchQuery(getAgentsOpts());
    },
});

const PHONES = [
    { city: "Durango", display: "(618) 194 1145", digits: "6181941145" },
    { city: "Mazatlán", display: "(669) 112 9742", digits: "6691129742" },
];

const HOURS = [
    { days: "Lunes a viernes", time: "10:00 a.m. – 7:00 p.m." },
    { days: "Sábado", time: "10:00 a.m. – 2:00 p.m." },
];

const OFFICES = [
    {
        title: "Matriz Durango",
        address: "C. Cáncer 132, Fracc. Sahop, 34190 Durango, Dgo.",
        mapSrc: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3644.8457070902837!2d-104.66324402462155!3d24.001224979100773!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x869bc7ffdb768fa5%3A0x2ab21e09ae62252f!2sC%C3%A1ncer%20132%2C%20Sahop%2C%2034190%20Durango%2C%20Dgo.!5e0!3m2!1sen!2smx!4v1757905868906!5m2!1sen!2smx",
    },
    {
        title: "Oficina Mazatlán",
        address: "Av. Ejército Mexicano 1102B, Sembradores de la Amistad, 82146 Mazatlán, Sin.",
        mapSrc: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3666.245102084866!2d-106.42603622464132!3d23.234166308398777!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x869f536e84530b25%3A0x35c1072887e44762!2sAv.%20Ej%C3%A9rcito%20Mexicano%201102B%2C%20Sembradores%20de%20la%20Amistad%2C%2082146%20Mazatl%C3%A1n%2C%20Sin.!5e0!3m2!1sen!2smx!4v1757906268437!5m2!1sen!2smx",
    },
];

const GREETING = "¡Hola! Me gustaría hablar con un agente Sibra.";

function ContactPage() {
    return (
        <SitePage hero>
            <PageHero
                variant="photo"
                image="/agent_showcase_2.webp"
                eyebrow="Contacto"
                title="Hablemos de tu próxima inversión."
                sub="Nuestro equipo está listo para ayudarte a comprar, vender o invertir con tranquilidad."
                aside={
                    <LeadForm
                        title="Escríbenos"
                        description="Déjanos tus datos y un asesor Sibra te contactará."
                        submitLabel="Solicitar contacto"
                        send={sendContactRequest("informacion")}
                        fallback={(d) =>
                            waLink(
                                PHONES[0].digits,
                                `${GREETING} Soy ${d.name}, mi teléfono es ${d.phone}.`,
                            )
                        }
                    />
                }
            >
                <a
                    href={waLink(PHONES[0].digits, GREETING)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn bg-[#25d366] text-white hover:brightness-105"
                >
                    <MessageCircle className="size-4" /> WhatsApp
                </a>
                <a href={`tel:+52${PHONES[0].digits}`} className="btn btn-glass">
                    <Phone className="size-4" /> Llamar
                </a>
            </PageHero>

            <ContactChannels />
            <Offices />
            <Agents />
        </SitePage>
    );
}

/** Hours and phone lines: the two facts people come to this page for. */
function ContactChannels() {
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
                <Reveal>
                    <SectionTitle
                        eyebrow="Atención"
                        title="Estamos a tus órdenes"
                        sub="Llámanos, escríbenos por WhatsApp o visítanos en cualquiera de nuestras oficinas."
                    />
                    <div className="mt-8 flex gap-2">
                        <SocialLink href="https://www.facebook.com/sibramx" label="Facebook">
                            <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
                        </SocialLink>
                        <SocialLink
                            href="https://www.instagram.com/sibra_mx/"
                            label="Instagram"
                            stroke
                        >
                            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle
                                cx="17.2"
                                cy="6.8"
                                r="1"
                                fill="currentColor"
                                stroke="none"
                            />
                        </SocialLink>
                    </div>
                </Reveal>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Reveal className="h-full">
                        <div className="h-full rounded-xl bg-canvas p-6 ring-1 ring-line/70">
                            <span className="grid size-11 place-items-center rounded-2xl bg-white text-sbr-blue shadow-sm">
                                <Clock className="size-5" />
                            </span>
                            <h3 className="mt-5 text-lg font-bold">Horario</h3>
                            <dl className="mt-3 space-y-3 text-[0.9375rem]">
                                {HOURS.map((h) => (
                                    <div key={h.days}>
                                        <dt className="text-ink-3">{h.days}</dt>
                                        <dd className="font-semibold tabular-nums">{h.time}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </Reveal>
                    <Reveal delay={0.06} className="h-full">
                        <div className="h-full rounded-xl bg-sbr-navy p-6 text-white">
                            <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-sbr-green">
                                <Phone className="size-5" />
                            </span>
                            <h3 className="mt-5 text-lg font-bold text-white">
                                Teléfonos y WhatsApp
                            </h3>
                            <ul className="mt-3 space-y-4">
                                {PHONES.map((p) => (
                                    <li
                                        key={p.city}
                                        className="flex items-center justify-between gap-3"
                                    >
                                        <div>
                                            <p className="text-sm text-white/65">{p.city}</p>
                                            <a
                                                href={`tel:+52${p.digits}`}
                                                className="font-semibold tabular-nums text-white hover:underline"
                                            >
                                                {p.display}
                                            </a>
                                        </div>
                                        <a
                                            href={waLink(p.digits, GREETING)}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={`WhatsApp ${p.city}`}
                                            className="pressable grid size-11 shrink-0 place-items-center rounded-full bg-[#25d366] text-white"
                                        >
                                            <MessageCircle className="size-5" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

function SocialLink({
    href,
    label,
    stroke,
    children,
}: {
    href: string;
    label: string;
    stroke?: boolean;
    children: ReactNode;
}) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className="pressable grid size-11 place-items-center rounded-full border border-line bg-white text-ink hover:bg-canvas"
        >
            <svg
                viewBox="0 0 24 24"
                className="size-5"
                aria-hidden
                {...(stroke
                    ? { fill: "none", stroke: "currentColor", strokeWidth: 1.8 }
                    : { fill: "currentColor" })}
            >
                {children}
            </svg>
        </a>
    );
}

function Offices() {
    return (
        <section className="bg-canvas py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle eyebrow="Oficinas" title="Encuéntranos" />
                </Reveal>
                <div className="mt-12 grid gap-5 md:grid-cols-2">
                    {OFFICES.map((o, i) => (
                        <Reveal key={o.title} delay={i * 0.06} className="h-full">
                            <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white ring-1 ring-line/70">
                                {/* isolate: keep the embedded map below the floating chrome */}
                                <div className="isolate aspect-[16/9] bg-[#e8edf4]">
                                    <iframe
                                        src={o.mapSrc}
                                        title={`Mapa de ${o.title}`}
                                        className="size-full border-0"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    />
                                </div>
                                <div className="flex flex-1 flex-wrap items-end justify-between gap-4 p-6">
                                    <div className="min-w-0">
                                        <h3 className="text-xl font-bold">{o.title}</h3>
                                        <p className="mt-1.5 flex items-start gap-1.5 text-[0.9375rem] text-ink-2">
                                            <MapPin className="mt-1 size-4 shrink-0 text-sbr-blue" />
                                            {o.address}
                                        </p>
                                    </div>
                                    <a
                                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.address)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-ghost min-h-10 text-sm"
                                    >
                                        <Navigation className="size-4" /> Cómo llegar
                                    </a>
                                </div>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Agents() {
    const { data, isPending, isError } = useQuery(getAgentsOpts());
    // Only advisors with a photo: the endpoint also lists internal accounts
    // (admin, root) that should never appear on the public site.
    const agents = (data?.users ?? []).filter((a) => a.img?.trim());
    if (isError || (!isPending && agents.length === 0)) return null;
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle
                        eyebrow="Asesores"
                        title="Habla con un experto"
                        sub="Contamos con agentes dedicados a cada etapa de tu compra, venta o inversión."
                    />
                </Reveal>
                <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {isPending
                        ? Array.from({ length: 4 }, (_, i) => (
                              <li key={i} aria-hidden className="rounded-xl bg-canvas p-4">
                                  <div className="skeleton aspect-square rounded-lg" />
                                  <div className="skeleton mt-4 h-5 w-2/3 rounded" />
                              </li>
                          ))
                        : agents.map((a, i) => <AgentCard key={`${a.name}-${i}`} agent={a} />)}
                </ul>
            </div>
        </section>
    );
}

function AgentCard({ agent }: { agent: TPublicUser }) {
    const digits = agent.phone?.replace(/\D/g, "") ?? "";
    return (
        <li className="flex flex-col rounded-xl bg-canvas p-3 ring-1 ring-line/70 sm:p-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-sbr-blue-50">
                <FadeImage src={uploadSrc(agent.img)} alt={agent.name} className="size-full" />
            </div>
            <p className="mt-4 font-semibold leading-snug">{agent.name}</p>
            <p className="text-xs text-ink-3">Asesor inmobiliario</p>
            {digits.length >= 10 && (
                <div className="mt-4 flex gap-2">
                    <a
                        href={waLink(digits, GREETING)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`WhatsApp a ${agent.name}`}
                        className="pressable grid size-11 place-items-center rounded-full bg-[#25d366] text-white"
                    >
                        <MessageCircle className="size-[18px]" />
                    </a>
                    <a
                        href={`tel:+52${digits.slice(-10)}`}
                        aria-label={`Llamar a ${agent.name}`}
                        className="pressable grid size-11 place-items-center rounded-full border border-line bg-white hover:bg-canvas"
                    >
                        <Phone className="size-[18px]" />
                    </a>
                </div>
            )}
        </li>
    );
}
