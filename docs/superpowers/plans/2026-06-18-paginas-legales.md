# Páginas Legales Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 3 legal pages (Términos, Privacidad, Cookies) with a "Legal" dropdown in the Navbar and links in the Footer.

**Architecture:** Server Components for static legal content + client-side Navbar modification for dropdown. All pages use existing root layout. No new dependencies.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, shadcn/ui

---

### Task 1: Navbar — Agregar dropdown "Legal"

**Files:**
- Modify: `src/components/Navbar.tsx`

- [ ] **Step 1: Add legal links constant and ChevronDown import**

Edit `src/components/Navbar.tsx`:
- Add `import { ChevronDown } from "lucide-react";` to the lucide-react import
- Add `legalLinks` array after `navLinks`:

```typescript
const legalLinks = [
  { href: "/terminos", label: "Términos y Condiciones" },
  { href: "/privacidad", label: "Política de Privacidad" },
  { href: "/cookies", label: "Política de Cookies" },
];
```

- [ ] **Step 2: Add desktop dropdown to the nav**

After the `navLinks.map(...)` block inside `<nav className="hidden md:flex...">`, add:

```tsx
<div className="relative group">
  <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
    Legal
    <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
  </button>
  <div className="absolute left-0 top-full mt-1 w-56 rounded-lg border border-border/40 bg-background/95 backdrop-blur-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-lg">
    <div className="py-2">
      {legalLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {link.label}
        </Link>
      ))}
    </div>
  </div>
</div>
```

- [ ] **Step 3: Add legal links to mobile menu**

After the `navLinks.map(...)` block inside the mobile nav, add a separator and legal links:

```tsx
<div className="mt-2 border-t border-border/40 pt-2">
  <span className="mb-2 block text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
    Legal
  </span>
  {legalLinks.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      onClick={() => setMobileOpen(false)}
    >
      {link.label}
    </Link>
  ))}
</div>
```

- [ ] **Step 4: Verify no TypeScript errors**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 2: Footer — Agregar sección Legal

**Files:**
- Modify: `src/components/Footer.tsx`

- [ ] **Step 1: Add Link import and legal links**

Edit `src/components/Footer.tsx`:
- Add `import Link from "next/link";` at top
- Replace the Enlaces section `<a href="#">` with proper `<Link>` components:

```tsx
<div>
  <h3 className="font-heading text-sm font-semibold text-foreground">Enlaces</h3>
  <ul className="mt-3 space-y-2">
    <li>
      <Link href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        Inicio
      </Link>
    </li>
    <li>
      <Link href="/productos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        Productos
      </Link>
    </li>
  </ul>
</div>
```

- [ ] **Step 2: Add Legal column to footer grid**

Change `sm:grid-cols-2 lg:grid-cols-3` to `sm:grid-cols-2 lg:grid-cols-4` in the grid container div.

Add a new div after the Enlaces div:

```tsx
<div>
  <h3 className="font-heading text-sm font-semibold text-foreground">Legal</h3>
  <ul className="mt-3 space-y-2">
    <li>
      <Link href="/terminos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        Términos y Condiciones
      </Link>
    </li>
    <li>
      <Link href="/privacidad" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        Política de Privacidad
      </Link>
    </li>
    <li>
      <Link href="/cookies" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        Política de Cookies
      </Link>
    </li>
  </ul>
</div>
```

---

### Task 3: Crear página /terminos

**Files:**
- Create: `src/app/terminos/page.tsx`

- [ ] **Step 1: Create page file with metadata**

```typescript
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
```

---

### Task 4: Crear página /privacidad

**Files:**
- Create: `src/app/privacidad/page.tsx`

- [ ] **Step 1: Create privacy policy page**

```typescript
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
```

---

### Task 5: Crear página /cookies

**Files:**
- Create: `src/app/cookies/page.tsx`

- [ ] **Step 1: Create cookies policy page**

```typescript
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
```

---

### Task 6: Actualizar Sitemap

**Files:**
- Modify: `src/app/sitemap.ts`

- [ ] **Step 1: Add legal page entries**

Add after the `staticEntries` array declaration:

```typescript
const legalEntries: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/terminos`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  { url: `${SITE_URL}/privacidad`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  { url: `${SITE_URL}/cookies`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
];
```

Then include them in the return:

```typescript
return [...staticEntries, ...legalEntries, ...productEntries, ...categoryEntries];
```

---

### Task 7: Build & Verify

- [ ] **Step 1: Run TypeScript check**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 2: Run build**

Run: `pnpm build`
Expected: Build succeeds with no errors

- [ ] **Step 3: Verify routes**

Verify that navigating to `/terminos`, `/privacidad`, and `/cookies` renders the correct pages.
