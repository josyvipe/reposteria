import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad | Llau Dì",
  description:
    "Política de Privacidad de Llau Dì. Conoce cómo recopilamos, utilizamos y protegemos tus datos personales de acuerdo con la Ley 29733.",
};

export default function PrivacidadPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Política de Privacidad
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última actualización: Junio 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">1. Responsable del Tratamiento</h2>
          <p>
            <strong>Llau Dì</strong>, con domicilio en Lima, Perú, es el responsable del tratamiento de los datos 
            personales recopilados a través de este sitio web, en cumplimiento de la Ley 29733, Ley de Protección 
            de Datos Personales, y su Reglamento.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">2. Datos que Recopilamos</h2>
          <p>
            Para procesar tus pedidos y brindarte una experiencia personalizada, recopilamos la siguiente 
            información:
          </p>
          <ul className="mt-2 list-disc pl-6 space-y-1">
            <li>Nombre y apellidos</li>
            <li>Dirección de correo electrónico</li>
            <li>Número de teléfono</li>
            <li>Dirección de entrega</li>
            <li>Historial de compras</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">3. Finalidad del Tratamiento</h2>
          <p>Tus datos personales serán utilizados para las siguientes finalidades:</p>
          <ul className="mt-2 list-disc pl-6 space-y-1">
            <li>Gestión y procesamiento de pedidos</li>
            <li>Comunicación sobre el estado de tu pedido</li>
            <li>Envío de información promocional (previa autorización)</li>
            <li>Mejora de nuestros productos y servicios</li>
            <li>Cumplimiento de obligaciones legales y fiscales</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">4. Base Legal</h2>
          <p>
            El tratamiento de tus datos personales se basa en tu consentimiento expreso al aceptar esta Política 
            de Privacidad, así como en la ejecución del contrato de compraventa de productos.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">5. Derechos ARCO</h2>
          <p>
            De acuerdo con la Ley 29733, tienes derecho a ejercer los derechos de Acceso, Rectificación, 
            Cancelación y Oposición (ARCO) sobre tus datos personales. Para ejercer estos derechos, 
            puedes contactarnos a través de los canales dispuestos en nuestro sitio web.
          </p>
          <p className="mt-2">
            Tu solicitud será atendida en un plazo máximo de 30 días hábiles, de conformidad con la normativa 
            aplicable.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">6. Plazo de Conservación</h2>
          <p>
            Conservaremos tus datos personales durante el tiempo necesario para cumplir con las finalidades 
            descritas en esta política, y durante los plazos legales establecidos por la normativa peruana 
            aplicable.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">7. Medidas de Seguridad</h2>
          <p>
            Implementamos medidas de seguridad técnicas, organizativas y legales para proteger tus datos 
            personales contra el acceso no autorizado, la pérdida, la alteración o la divulgación indebida.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">8. Transferencia de Datos</h2>
          <p>
            No compartimos tus datos personales con terceros, excepto cuando sea necesario para el procesamiento 
            de pedidos (empresas de delivery) o por obligación legal.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">9. Contacto</h2>
          <p>
            Si tienes preguntas sobre esta Política de Privacidad o deseas ejercer tus derechos ARCO, 
            puedes contactarnos a través de los medios dispuestos en nuestro sitio web.
          </p>
        </section>
      </div>
    </article>
  );
}
