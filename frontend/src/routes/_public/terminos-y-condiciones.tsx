import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/_public/terminos-y-condiciones")({
    component: TermsPage,
    head: () => ({ meta: [{ title: "Términos y condiciones | Sibra Inmobiliaria" }] }),
});

function TermsPage() {
    return (
        <LegalPage
            current="/terminos-y-condiciones"
            title="Términos y condiciones de uso"
            intro="Estos términos de servicio rigen el uso de nuestros servicios inmobiliarios."
        >
            <h2>1. Identificación de la empresa</h2>
            <p>
                El presente sitio web es operado por <strong>consorcio SIBRA</strong> (en
                adelante, “SIBRA”), con domicilio en Cáncer 132, Sahop, 34190 Durango, Dgo.,
                correo electrónico de contacto{" "}
                <a href="mailto:sibramx.business@gmail.com">sibramx.business@gmail.com</a> y
                teléfono <a href="tel:+526181941145">+52 618 194 1145</a>.
            </p>

            <h2>2. Objeto y alcance de los servicios</h2>
            <p>
                A través de este sitio web, SIBRA pone a disposición de los usuarios información
                y servicios relacionados con bienes raíces, incluyendo la promoción, venta y
                renta de propiedades.
            </p>
            <p>
                El acceso y uso del sitio implica la aceptación plena de los presentes Términos
                y Condiciones.
            </p>

            <h2>3. Uso permitido y restricciones</h2>
            <ul>
                <li>
                    El usuario se compromete a hacer uso del sitio de manera lícita, sin
                    contravenir las disposiciones legales aplicables en México.
                </li>
                <li>
                    Queda prohibido modificar, copiar, distribuir, transmitir, publicar,
                    reproducir, crear obras derivadas o comercializar cualquier contenido del
                    sitio sin autorización expresa de SIBRA.
                </li>
                <li>El uso indebido del sitio podrá dar lugar a acciones legales.</li>
            </ul>

            <h2>4. Limitación de responsabilidad y garantías</h2>
            <ul>
                <li>
                    SIBRA no garantiza que los servicios estén libres de interrupciones, errores
                    técnicos o fallas de seguridad, aunque implementa medidas para minimizar
                    dichos riesgos.
                </li>
                <li>
                    La información publicada sobre propiedades es meramente informativa y puede
                    variar sin previo aviso.
                </li>
                <li>
                    SIBRA no será responsable de daños directos o indirectos derivados del uso
                    del sitio o de la información contenida en él.
                </li>
            </ul>

            <h2>5. Propiedad intelectual</h2>
            <p>
                Todo el contenido de este sitio, incluyendo logotipos, textos, imágenes, videos,
                bases de datos, software y diseños, es propiedad de SIBRA y se encuentra
                protegido por las leyes mexicanas de derechos de autor y propiedad industrial.
            </p>
            <p>Queda prohibida su reproducción total o parcial sin autorización expresa.</p>

            <h2>6. Jurisdicción y leyes aplicables</h2>
            <p>
                Estos Términos y Condiciones se regirán e interpretarán conforme a las leyes
                vigentes en los Estados Unidos Mexicanos.
            </p>
            <p>
                En caso de controversia, las partes se someten a la jurisdicción de los
                tribunales competentes de Victoria de Durango, Durango, México.
            </p>
        </LegalPage>
    );
}
