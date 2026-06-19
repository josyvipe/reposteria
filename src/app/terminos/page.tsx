import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos y Condiciones | Llau Dì",
  description:
    "Términos y Condiciones de uso del sitio web Llau Dì. Información sobre compras, envíos, devoluciones y más.",
};

export default function TerminosPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Términos y Condiciones
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última actualización: Junio 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">1. Identificación del Titular</h2>
          <p>
            El presente sitio web es operado por <strong>Llau Dì</strong>, con domicilio en Lima, Perú. 
            El acceso y uso del sitio web atribuye la condición de usuario e implica la aceptación plena 
            y sin reservas de todas y cada una de las disposiciones incluidas en estos Términos y Condiciones.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">2. Objeto</h2>
          <p>
            A través de nuestro sitio web, ofrecemos a los usuarios la posibilidad de adquirir postres artesanales 
            en vaso, elaborados con ingredientes de alta calidad, para su entrega a domicilio en Lima, Perú.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">3. Proceso de Compra</h2>
          <p>
            Para realizar una compra, el usuario deberá seguir el proceso de navegación y agregar los productos 
            deseados al carrito de compras. Una vez confirmado el pedido, se enviará un correo electrónico de 
            confirmación con los detalles de la compra.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">4. Precios y Formas de Pago</h2>
          <p>
            Todos los precios se muestran en Soles Peruanos (S/) e incluyen el Impuesto General a las Ventas (IGV). 
            Nos reservamos el derecho de modificar los precios en cualquier momento, sin previo aviso. 
            Los medios de pago disponibles se indicarán durante el proceso de compra.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">5. Envíos y Entregas</h2>
          <p>
            Realizamos entregas en Lima Metropolitana. Los plazos de entrega se indicarán durante el proceso de compra 
            y pueden variar según la ubicación y la disponibilidad de productos. No nos responsabilizamos por retrasos 
            causados por terceros o por fuerza mayor.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">6. Derecho de Desistimiento</h2>
          <p>
            El usuario tiene derecho a desistir del contrato dentro de los 7 días hábiles siguientes a la recepción 
            del producto, de acuerdo con la normativa peruana aplicable. Los productos deben ser devueltos en su 
            estado original. Los gastos de devolución correrán por cuenta del usuario, salvo que el producto 
            presente defectos.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">7. Devoluciones y Reclamaciones</h2>
          <p>
            Para proceder con una devolución o reclamación, el usuario deberá contactarnos a través de los canales 
            habilitados en el sitio web dentro de las 48 horas siguientes a la recepción del pedido. Evaluaremos 
            cada caso de forma individual y buscaremos la mejor solución.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">8. Propiedad Intelectual</h2>
          <p>
            Todos los contenidos del sitio web, incluyendo imágenes, textos, logotipos y diseños, son propiedad 
            de Llau Dì o cuentan con la autorización correspondiente para su uso. Queda prohibida la reproducción, 
            distribución o modificación sin autorización expresa.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">9. Legislación Aplicable</h2>
          <p>
            Estos Términos y Condiciones se rigen por la legislación de la República del Perú. Cualquier 
            controversia derivada del uso del sitio web será sometida a la jurisdicción de los tribunales 
            de Lima, Perú.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">10. Contacto</h2>
          <p>
            Para cualquier consulta relacionada con estos Términos y Condiciones, puede contactarnos a través 
            de los medios dispuestos en nuestro sitio web.
          </p>
        </section>
      </div>
    </article>
  );
}
