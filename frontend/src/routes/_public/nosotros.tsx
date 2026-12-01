import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Gem, LandPlot, Mountain, PenTool } from "lucide-react";
import { getTeamMembersOpts, type TTeamMember } from "@/queries/team";
import { SitePage } from "@/components/site/SitePage";
import { PageHero, SectionTitle } from "@/components/site/PageHero";
import { FadeImage, Reveal } from "@/components/site/ui";
import { ClosingBand } from "@/components/site/ClosingBand";

export const Route = createFileRoute("/_public/nosotros")({
    component: AboutPage,
    head: () => ({
        meta: [{ title: "Acerca de nosotros | Sibra Inmobiliaria" }],
        links: [
            {
                rel: "preload",
                href: "/acercadenosotrosimg.webp",
                as: "image",
                fetchPriority: "high",
            },
        ],
    }),
    loader: ({ context }) => {
        context.queryClient.prefetchQuery(getTeamMembersOpts);
    },
});

const PHILOSOPHY = [
    {
        icon: PenTool,
        title: "Diseño intencionado",
        body: "Cada línea, material y fuente de luz es deliberada. Impulsamos espacios que respiran y funcionan con gracia natural.",
    },
    {
        icon: Gem,
        title: "La verdad del material",
        body: "Honramos la autenticidad de los materiales. La piedra, la madera y el acero se valoran por sus características, que embellecen con el tiempo.",
    },
    {
        icon: Mountain,
        title: "Armonía con el entorno",
        body: "Un edificio debe dialogar con su entorno. Nuestras propiedades se integran de forma natural con su contexto urbano o natural.",
    },
];

function AboutPage() {
    return (
        <SitePage hero>
            <PageHero
                variant="photo"
                image="/acercadenosotrosimg.webp"
                eyebrow="Acerca de nosotros"
                title="Forjando legado."
                sub="Creamos espacios que trascienden lo funcional, diseñando entornos donde cada detalle eleva el estándar de vida."
            />
            <Essence />
            <Philosophy />
            <Team />
            <ClosingBand
                title="Descubre la colección"
                body="Explora nuestro portafolio de propiedades, donde el buen diseño se encuentra con la calidad sin concesiones."
                cta={{ to: "/propiedades", label: "Ver propiedades" }}
            />
        </SitePage>
    );
}

function Essence() {
    const points = [
        "Estrategias de compra totalmente personalizadas",
        "Acceso a oportunidades antes de que salgan al mercado",
        "Acompañamiento legal y financiero de principio a fin",
    ];
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
                <Reveal>
                    <SectionTitle
                        eyebrow="Nuestra esencia"
                        title="Un compromiso con la solidez del diseño y la poesía del espacio."
                    />
                    <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-ink-2">
                        <p>
                            Desde nuestros inicios, Sibra ha entendido el mundo inmobiliario no
                            como simples transacciones, sino como la creación del escenario de
                            la vida. Creemos que la arquitectura tiene la capacidad de moldear
                            la experiencia humana.
                        </p>
                        <p>
                            Nuestro portafolio es testimonio de esta convicción: espacios
                            seleccionados por su calidad, su visión y su valor perdurable.
                        </p>
                    </div>
                    <ul className="mt-8 space-y-3">
                        {points.map((t) => (
                            <li key={t} className="flex gap-3">
                                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sbr-green-50 text-sbr-green-ink">
                                    <Check className="size-3.5" strokeWidth={3} />
                                </span>
                                <span className="text-ink">{t}</span>
                            </li>
                        ))}
                    </ul>
                </Reveal>
                <Reveal delay={0.08}>
                    <div
                        className="grid aspect-[5/4] grid-cols-5 grid-rows-5 gap-3"
                        aria-hidden
                    >
                        <div className="col-span-3 row-span-5 overflow-hidden rounded-xl bg-sbr-blue-50">
                            <img
                                src="/hero.webp"
                                alt=""
                                loading="lazy"
                                className="size-full object-cover object-[30%_center]"
                            />
                        </div>
                        <div className="col-span-2 row-span-3 grid place-content-center rounded-xl bg-sbr-green p-6 text-sbr-navy-950">
                            <p className="font-display text-[clamp(3rem,6vw,5rem)] font-extrabold leading-none tracking-[-0.05em]">
                                15+
                            </p>
                            <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em]">
                                Años de excelencia
                            </p>
                        </div>
                        <div className="col-span-2 row-span-2 flex flex-col justify-end rounded-xl bg-sbr-navy p-5">
                            <LandPlot className="size-7 text-sbr-green" />
                            <p className="mt-3 text-sm font-semibold leading-snug text-white">
                                Durango, Mazatlán y en crecimiento
                            </p>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function Philosophy() {
    return (
        <section className="bg-canvas py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle
                        eyebrow="Filosofía"
                        title="Lo que guía cada propiedad que elegimos"
                    />
                </Reveal>
                <div className="mt-12 grid gap-4 md:grid-cols-3">
                    {PHILOSOPHY.map((p, i) => {
                        const Icon = p.icon;
                        return (
                            <Reveal key={p.title} delay={i * 0.06} className="h-full">
                                <article className="flex h-full flex-col rounded-xl bg-white p-6 ring-1 ring-line/70">
                                    <span className="grid size-12 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                                        <Icon className="size-6" />
                                    </span>
                                    <h3 className="mt-6 text-xl font-bold">{p.title}</h3>
                                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
                                        {p.body}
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

function Team() {
    const { data, isPending } = useQuery(getTeamMembersOpts);
    const members = [...(data ?? [])].sort((a, b) => a.position - b.position);
    if (!isPending && members.length === 0) return null;
    return (
        <section className="bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <SectionTitle eyebrow="Equipo" title="Las personas detrás de Sibra" />
                </Reveal>
                <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {isPending
                        ? Array.from({ length: 3 }, (_, i) => (
                              <li key={i} aria-hidden>
                                  <div className="skeleton aspect-[4/5] rounded-xl" />
                                  <div className="skeleton mt-4 h-6 w-1/2 rounded" />
                              </li>
                          ))
                        : members.map((m, i) => <Member key={m.id} member={m} index={i} />)}
                </ul>
            </div>
        </section>
    );
}

function Member({ member, index }: { member: TTeamMember; index: number }) {
    return (
        <li>
            <Reveal delay={(index % 3) * 0.06}>
                <div className="aspect-[4/5] overflow-hidden rounded-xl bg-sbr-blue-50">
                    {member.photoUrl ? (
                        <FadeImage
                            src={member.photoUrl}
                            alt={`${member.name}, ${member.role}`}
                            className="size-full"
                        />
                    ) : (
                        <span className="font-display grid size-full place-items-center text-6xl font-bold text-sbr-blue">
                            {member.name.trim()[0]}
                        </span>
                    )}
                </div>
                <h3 className="mt-5 text-xl font-bold">{member.name}</h3>
                {member.role && (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-sbr-blue">
                        {member.role}
                    </p>
                )}
                {member.bio && (
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-2">
                        {member.bio}
                    </p>
                )}
            </Reveal>
        </li>
    );
}
