import type { Metadata } from "next";
import { FileText } from "lucide-react";
import LegalPageShell from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description:
    "Condiciones de compra, pago y delivery de Llau Dì en los distritos de Abancay y Tamburco.",
};

export default function TerminosPage() {
  return (
    <LegalPageShell
      activePage="terminos"
      eyebrow="Reglas claras para tu pedido"
      title="Términos y Condiciones"
      description="Estas condiciones explican cómo comprar, pagar y recibir los postres de Llau Dì mediante nuestro sitio web."
      updated="Julio de 2026"
      icon={<FileText className="size-8" aria-hidden="true" />}
    >
      <section>
        <h2>1. Identificación del titular</h2>
        <p>
          Este sitio web es operado por <strong>Llau Dì</strong>, con atención en la provincia de Abancay,
          Perú. Al navegar o comprar en el sitio aceptas estos Términos y Condiciones.
        </p>
      </section>

      <section>
        <h2>2. Objeto</h2>
        <p>
          A través del sitio ofrecemos postres artesanales y bebidas para su compra en línea y posterior
          entrega dentro de nuestra zona de cobertura.
        </p>
      </section>

      <section>
        <h2>3. Proceso de compra</h2>
        <p>
          El usuario selecciona productos, cantidades y complementos, revisa el carrito y proporciona la
          información necesaria para completar el pago y la entrega. Antes de confirmar, se muestra el
          detalle del consumo y el costo de delivery.
        </p>
      </section>

      <section>
        <h2>4. Precios y formas de pago</h2>
        <p>
          Los precios se muestran en soles peruanos (S/). El importe final aparece antes del pago e incluye
          los productos seleccionados, complementos y el delivery cuando corresponda. Los medios habilitados
          se informan durante el proceso de compra.
        </p>
      </section>

      <section className="ring-1 ring-primary/15">
        <h2>5. Delivery en Abancay y Tamburco</h2>
        <p>
          El delivery funciona únicamente en los distritos de <strong>Abancay y Tamburco</strong>, provincia
          de Abancay. Tiene un recargo fijo de <strong>S/ 5</strong>, añadido al monto de consumo y visible
          antes de pagar. El tiempo de entrega puede variar según la dirección, demanda, disponibilidad de
          productos y circunstancias ajenas a nuestro control.
        </p>
      </section>

      <section>
        <h2>6. Cambios y cancelaciones</h2>
        <p>
          Debido a que los productos son alimentos preparados, cualquier cambio o cancelación debe
          solicitarse cuanto antes y antes de que comience la preparación. Su aceptación dependerá del
          estado del pedido.
        </p>
      </section>

      <section>
        <h2>7. Incidencias y reclamaciones</h2>
        <p>
          Si el pedido llega incompleto, equivocado o en condiciones inadecuadas, contáctanos mediante los
          canales disponibles, de preferencia inmediatamente después de recibirlo. Evaluaremos el caso y
          ofreceremos una solución según corresponda.
        </p>
      </section>

      <section>
        <h2>8. Propiedad intelectual</h2>
        <p>
          Las imágenes, textos, logotipos y diseños del sitio pertenecen a Llau Dì o se utilizan con la
          autorización correspondiente. No pueden reproducirse o modificarse sin permiso expreso.
        </p>
      </section>

      <section>
        <h2>9. Legislación aplicable</h2>
        <p>
          Estos términos se rigen por la legislación de la República del Perú. Cualquier controversia se
          atenderá conforme a las normas y autoridades competentes aplicables.
        </p>
      </section>

      <section>
        <h2>10. Contacto</h2>
        <p>
          Para consultas relacionadas con una compra o con estas condiciones, utiliza los canales de
          atención disponibles en el sitio e indica, si corresponde, el número o detalle del pedido.
        </p>
      </section>
    </LegalPageShell>
  );
}
