import type { Metadata } from "next";
import { Cookie } from "lucide-react";
import LegalPageShell from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description:
    "Información sobre cookies, almacenamiento técnico y gestión de preferencias en el sitio web de Llau Dì.",
};

export default function CookiesPage() {
  return (
    <LegalPageShell
      activePage="cookies"
      eyebrow="Tecnología explicada sin vueltas"
      title="Política de Cookies"
      description="Te contamos qué información técnica puede guardar el sitio para funcionar y cómo puedes administrarla desde tu navegador."
      updated="Julio de 2026"
      icon={<Cookie className="size-8" aria-hidden="true" />}
    >
      <section>
        <h2>1. ¿Qué son las cookies?</h2>
        <p>
          Las cookies son pequeños archivos que un sitio puede guardar en tu dispositivo para recordar una
          sesión o preferencia. También existen tecnologías similares, como el almacenamiento local del
          navegador, que cumplen funciones técnicas parecidas.
        </p>
      </section>

      <section>
        <h2>2. Tecnologías que utiliza el sitio</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-muted/35 p-4">
            <h3>Autenticación</h3>
            <p className="mt-1">
              El servicio de autenticación mantiene la sesión cuando inicias sesión y ayuda a proteger el
              acceso a tu perfil y pedidos.
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted/35 p-4">
            <h3>Preferencias técnicas</h3>
            <p className="mt-1">
              El navegador puede conservar datos indispensables para recordar estados básicos y permitir el
              funcionamiento correcto de la experiencia.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2>3. Resumen de uso</h2>
        <div
          className="overflow-x-auto rounded-xl border border-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          role="region"
          aria-label="Resumen de tecnologías utilizadas"
          tabIndex={0}
        >
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-muted/60">
              <tr>
                <th className="px-4 py-3 font-semibold text-foreground">Tecnología</th>
                <th className="px-4 py-3 font-semibold text-foreground">Tipo</th>
                <th className="px-4 py-3 font-semibold text-foreground">Finalidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-muted-foreground">
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Sesión de usuario</td>
                <td className="px-4 py-3">Necesaria</td>
                <td className="px-4 py-3">Mantener la autenticación y proteger el acceso.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Almacenamiento técnico</td>
                <td className="px-4 py-3">Necesario</td>
                <td className="px-4 py-3">Conservar estados indispensables de la aplicación.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs sm:hidden">Desliza la tabla hacia un lado para ver todas las columnas.</p>
        <p className="mt-3">
          Actualmente el proyecto no integra cookies publicitarias ni Google Analytics.
        </p>
      </section>

      <section>
        <h2>4. Cómo gestionar estos datos</h2>
        <p>
          Puedes borrar cookies y datos del sitio desde la configuración de privacidad de tu navegador.
          También puedes bloquearlos, aunque hacerlo puede cerrar tu sesión o impedir que algunas funciones
          trabajen correctamente.
        </p>
        <ul className="list-disc">
          <li>Chrome y Edge: Configuración → Privacidad y seguridad.</li>
          <li>Firefox: Ajustes → Privacidad y seguridad.</li>
          <li>Safari: Configuración → Privacidad.</li>
        </ul>
      </section>

      <section>
        <h2>5. Servicios de terceros</h2>
        <p>
          Para autenticación, almacenamiento y pagos utilizamos proveedores tecnológicos que pueden procesar
          identificadores técnicos indispensables para prestar su servicio. Cada proveedor aplica sus propias
          condiciones y medidas de seguridad.
        </p>
      </section>

      <section>
        <h2>6. Actualizaciones</h2>
        <p>
          Esta política puede actualizarse si incorporamos nuevas funciones o proveedores. La fecha visible
          en la cabecera permite identificar la versión más reciente.
        </p>
      </section>

      <section>
        <h2>7. Contacto</h2>
        <p>
          Si tienes dudas sobre el uso de cookies o tecnologías similares, contáctanos mediante los canales
          de atención disponibles en Llau Dì.
        </p>
      </section>
    </LegalPageShell>
  );
}
