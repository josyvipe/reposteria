import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Cookies | Llau Dì",
  description:
    "Política de Cookies de Llau Dì. Información sobre el uso de cookies en nuestro sitio web y cómo gestionarlas.",
};

export default function CookiesPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Política de Cookies
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última actualización: Junio 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">1. ¿Qué son las Cookies?</h2>
          <p>
            Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas un
            sitio web. Permiten que el sitio recuerde tus preferencias y mejorar tu experiencia de navegación.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">2. Tipos de Cookies que Utilizamos</h2>
          <div className="mt-2 space-y-4">
            <div>
              <h3 className="font-heading text-base font-semibold text-foreground">Cookies Técnicas</h3>
              <p>
                Son necesarias para el funcionamiento del sitio web y permiten la navegación y el uso de
                sus funcionalidades, como el carrito de compras.
              </p>
            </div>
            <div>
              <h3 className="font-heading text-base font-semibold text-foreground">Cookies Analíticas</h3>
              <p>
                Nos permiten analizar cómo los usuarios interactúan con nuestro sitio web, recopilando
                información anónima para mejorar su funcionamiento y contenido.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">3. Cookies Específicas</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="py-2 pr-4 font-semibold text-foreground">Cookie</th>
                  <th className="py-2 pr-4 font-semibold text-foreground">Tipo</th>
                  <th className="py-2 font-semibold text-foreground">Propósito</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/40">
                  <td className="py-2 pr-4">cart_items</td>
                  <td className="py-2 pr-4">Técnica</td>
                  <td className="py-2">Almacena los productos en el carrito de compras</td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-2 pr-4">_ga</td>
                  <td className="py-2 pr-4">Analítica</td>
                  <td className="py-2">Identifica a usuarios únicos (Google Analytics)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">4. Gestión de Cookies</h2>
          <p>
            Puedes gestionar o deshabilitar las cookies desde la configuración de tu navegador. A continuación,
            los enlaces para hacerlo en los navegadores más comunes:
          </p>
          <ul className="mt-2 list-disc pl-6 space-y-1">
            <li>Google Chrome: Configuración &rarr; Privacidad y seguridad &rarr; Cookies</li>
            <li>Mozilla Firefox: Opciones &rarr; Privacidad y seguridad &rarr; Cookies</li>
            <li>Safari: Preferencias &rarr; Privacidad &rarr; Cookies</li>
            <li>Microsoft Edge: Configuración &rarr; Cookies y permisos del sitio</li>
          </ul>
          <p className="mt-2">
            Si deshabilitas las cookies técnicas, algunas funcionalidades del sitio podrían verse afectadas.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">5. Cookies de Terceros</h2>
          <p>
            Utilizamos servicios de terceros, como Google Analytics, que pueden establecer cookies propias
            para recopilar información anónima sobre el uso del sitio web. Estos terceros tienen sus propias
            políticas de cookies.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">6. Actualizaciones</h2>
          <p>
            Esta Política de Cookies puede ser actualizada periódicamente. Te recomendamos revisarla
            regularmente para estar informado sobre cómo utilizamos las cookies.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">7. Contacto</h2>
          <p>
            Si tienes dudas sobre nuestra Política de Cookies, puedes contactarnos a través de los medios
            dispuestos en nuestro sitio web.
          </p>
        </section>
      </div>
    </article>
  );
}
