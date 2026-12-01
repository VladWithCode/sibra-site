import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/_public/politica-de-privacidad")({
    component: PrivacyPage,
    head: () => ({ meta: [{ title: "Política de privacidad | Sibra Inmobiliaria" }] }),
});

function PrivacyPage() {
    return (
        <LegalPage
            current="/politica-de-privacidad"
            title="Política de privacidad"
            intro="En cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), SIBRA informa lo siguiente."
        >
            <h2>1. Datos personales que se recaban</h2>
            <p>Podemos recabar los siguientes datos personales de los usuarios:</p>
            <ul>
                <li>Nombre completo</li>
                <li>Correo electrónico</li>
                <li>Teléfono de contacto</li>
                <li>Información de identificación oficial (cuando aplique)</li>
                <li>
                    Datos financieros y patrimoniales estrictamente necesarios para formalizar
                    operaciones
                </li>
            </ul>

            <h2>2. Finalidad del uso de los datos</h2>
            <p>
                Los datos personales recabados serán utilizados para las siguientes finalidades:
            </p>
            <ul>
                <li>Brindar información sobre propiedades, promociones y servicios</li>
                <li>Formalizar procesos de compra, venta o renta de inmuebles</li>
                <li>Dar cumplimiento a obligaciones legales y contractuales</li>
                <li>Atender dudas, quejas y aclaraciones</li>
            </ul>

            <h2>3. Uso de cookies y tecnologías similares</h2>
            <p>
                Nuestro sitio utiliza cookies y tecnologías similares para mejorar la
                experiencia del usuario, analizar tráfico y recordar preferencias.
            </p>
            <p>
                El usuario puede deshabilitar las cookies desde la configuración de su
                navegador, aunque esto puede limitar algunas funciones del sitio.
            </p>

            <h2>4. Derechos ARCO</h2>
            <p>El titular de los datos personales tiene derecho a:</p>
            <ul>
                <li>
                    <strong>Acceder</strong> a sus datos en posesión de SIBRA
                </li>
                <li>
                    <strong>Rectificar</strong> datos inexactos o incompletos
                </li>
                <li>
                    <strong>Cancelar</strong> el uso de sus datos cuando sea posible legalmente
                </li>
                <li>
                    <strong>Oponerse</strong> al tratamiento de sus datos por motivos legítimos
                </li>
            </ul>
            <p>
                Para ejercer estos derechos, el usuario deberá enviar una solicitud al correo{" "}
                <a href="mailto:sibramx.business@gmail.com">sibramx.business@gmail.com</a>,
                adjuntando copia de identificación oficial.
            </p>

            <h2>5. Medidas de seguridad implementadas</h2>
            <p>
                SIBRA adopta medidas administrativas, técnicas y físicas razonables para
                proteger los datos personales contra pérdida, uso indebido, acceso no
                autorizado, divulgación o alteración.
            </p>

            <h2>6. Mecanismo de contacto</h2>
            <p>
                Para cualquier aclaración, duda o ejercicio de derechos relacionados con datos
                personales, el usuario puede comunicarse al correo{" "}
                <a href="mailto:sibramx.business@gmail.com">sibramx.business@gmail.com</a> o al
                teléfono <a href="tel:+526181941145">+52 618 194 1145</a>.
            </p>
        </LegalPage>
    );
}
