import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import LegalPageShell from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description:
    "Conoce cómo Llau Dì recopila, utiliza y protege tus datos personales de acuerdo con la Ley 29733.",
};

export default function PrivacidadPage() {
  return (
    <LegalPageShell
      activePage="privacidad"
      eyebrow="Tus datos, con transparencia"
      title="Política de Privacidad"
      description="Aquí explicamos qué información necesitamos para atender tus pedidos, para qué la usamos y qué derechos tienes sobre ella."
      updated="Julio de 2026"
      icon={<ShieldCheck className="size-8" aria-hidden="true" />}
    >
      <section>
        <h2>1. Responsable del tratamiento</h2>
        <p>
          <strong>Llau Dì</strong>, con atención en la provincia de Abancay, Perú, es responsable del
          tratamiento de los datos personales recopilados a través de este sitio web, de conformidad con
          la Ley N.º 29733, Ley de Protección de Datos Personales, y su Reglamento.
        </p>
      </section>

      <section>
        <h2>2. Datos que recopilamos</h2>
        <p>Para procesar tus pedidos y brindarte una atención adecuada podemos solicitar:</p>
        <ul className="list-disc">
          <li>Nombre y apellidos.</li>
          <li>Dirección de correo electrónico y número de teléfono.</li>
          <li>Dirección de entrega en Abancay o Tamburco.</li>
          <li>Información e historial de pedidos.</li>
        </ul>
      </section>

      <section>
        <h2>3. Finalidad del tratamiento</h2>
        <p>Tus datos personales podrán ser utilizados para:</p>
        <ul className="list-disc">
          <li>Gestionar, procesar y entregar tus pedidos.</li>
          <li>Comunicarte el estado de la compra o resolver consultas.</li>
          <li>Enviar información promocional únicamente con tu autorización.</li>
          <li>Mejorar nuestros productos, la atención y la experiencia del sitio.</li>
          <li>Cumplir obligaciones legales y fiscales aplicables.</li>
        </ul>
      </section>

      <section>
        <h2>4. Base legal</h2>
        <p>
          El tratamiento se sustenta en tu consentimiento, cuando corresponda, y en la ejecución de la
          relación de compraventa necesaria para preparar, cobrar y entregar el pedido solicitado.
        </p>
      </section>

      <section>
        <h2>5. Derechos ARCO</h2>
        <p>
          Puedes ejercer tus derechos de Acceso, Rectificación, Cancelación y Oposición sobre tus datos
          personales a través de los canales de contacto disponibles en el sitio. Atenderemos la solicitud
          dentro de los plazos previstos por la normativa peruana aplicable.
        </p>
      </section>

      <section>
        <h2>6. Conservación de la información</h2>
        <p>
          Conservaremos tus datos solo durante el tiempo necesario para las finalidades informadas y por
          los periodos adicionales que exijan las obligaciones legales o fiscales correspondientes.
        </p>
      </section>

      <section>
        <h2>7. Seguridad</h2>
        <p>
          Aplicamos medidas técnicas y organizativas razonables para reducir el riesgo de acceso no
          autorizado, pérdida, alteración o divulgación indebida de la información personal.
        </p>
      </section>

      <section>
        <h2>8. Proveedores necesarios</h2>
        <p>
          Determinados datos podrán ser tratados por proveedores indispensables para operar el servicio,
          como la plataforma de pagos, autenticación y almacenamiento. Solo se comparte la información
          necesaria para cumplir la función correspondiente o una obligación legal.
        </p>
      </section>

      <section>
        <h2>9. Contacto</h2>
        <p>
          Si tienes preguntas sobre esta política o deseas ejercer tus derechos, utiliza los medios de
          contacto disponibles en Llau Dì e identifica claramente tu solicitud.
        </p>
      </section>
    </LegalPageShell>
  );
}
