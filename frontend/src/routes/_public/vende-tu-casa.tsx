import { createFileRoute } from "@tanstack/react-router";
import { FileText, Handshake, PhoneCall } from "lucide-react";
import { waLink } from "@/lib/siteFormat";
import { SitePage } from "@/components/site/SitePage";
import { PageHero, SectionTitle } from "@/components/site/PageHero";
import { LeadForm, sendContactRequest } from "@/components/site/LeadForm";
import { Steps } from "@/components/site/Steps";
import { Reveal } from "@/components/site/ui";
import { ClosingBand } from "@/components/site/ClosingBand";

export const Route = createFileRoute("/_public/vende-tu-casa")({
    component: SellPage,
    head: () => ({
        meta: [{ title: "Vende tu casa | Sibra Inmobiliaria" }],
        links: [
            {
                rel: "preload",
                href: "/agent_showcase_3.webp",
                as: "image",
                fetchPriority: "high",
            },
        ],
    }),
});

function SellPage() {
    return (
        <SitePage hero>
            <PageHero
                variant="photo"
                image="/agent_showcase_3.webp"
                eyebrow="Vende con Sibra"
                title={
                    <>
                        Cuéntanos sobre tu <span className="text-sbr-green">propiedad.</span>
                    </>
                }
                sub="Nuestro equipo de expertos está listo para conseguir el comprador de tu propiedad, de forma rápida y al mejor precio."
                aside={
                    <LeadForm
                        title="Déjanos tus datos"
                        description="Un asesor te llamará para conocer tu propiedad."
                        submitLabel="Enviar datos"
                        send={sendContactRequest("venta")}
                        fallback={(d) =>
                            waLink(
                                "6181941145",
                                `Hola, soy ${d.name}. Quiero vender mi propiedad. Mi teléfono: ${d.phone}.`,
                            )
                        }
                    />
                }
            />

            <section className="bg-white py-20 sm:py-28">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <Reveal>
                        <SectionTitle
                            eyebrow="Cómo funciona"
                            title="Nosotros nos encargamos de todo el proceso"
                        />
                    </Reveal>
                    <div className="mt-12">
                        <Steps
                            steps={[
                                {
                                    icon: FileText,
                                    title: "Déjanos tus datos",
                                    body: "Llena el formulario con tu nombre y teléfono. Toma menos de un minuto.",
                                },
                                {
                                    icon: PhoneCall,
                                    title: "Conocemos tu propiedad",
                                    body: "Un asesor te llama para entender lo que vendes y acordar los siguientes pasos.",
                                },
                                {
                                    icon: Handshake,
                                    title: "Te acompañamos hasta la venta",
                                    body: "Promovemos tu propiedad y te acompañamos hasta cerrar con el comprador.",
                                },
                            ]}
                        />
                    </div>
                </div>
            </section>

            <ClosingBand
                title="¿Buscas comprar en lugar de vender?"
                body="Explora casas, departamentos y terrenos disponibles en Durango y Mazatlán."
                cta={{ to: "/propiedades", label: "Ver propiedades" }}
            />
        </SitePage>
    );
}
