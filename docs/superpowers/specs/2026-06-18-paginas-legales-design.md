# Diseño: Páginas Legales + Dropdown en Header

## Resumen

Agregar 3 páginas legales (Términos y Condiciones, Política de Privacidad, Política de Cookies) al ecommerce Llau Di, con un dropdown "Legal" en el Navbar y enlaces en el Footer.

## Estructura de rutas

| Ruta | Título | Server Component | SEO |
|---|---|---|---|
| `/terminos` | Términos y Condiciones | `src/app/terminos/page.tsx` | `noindex` |
| `/privacidad` | Política de Privacidad | `src/app/privacidad/page.tsx` | `noindex` |
| `/cookies` | Política de Cookies | `src/app/cookies/page.tsx` | `noindex` |

## Cambios en componentes

### Navbar (`src/components/Navbar.tsx`)
- Agregar dropdown "Legal" entre "Productos" y el carrito
- Dropdown con 3 items: Términos, Privacidad, Cookies
- Implementación CSS nativa (hover/focus state) sin dependencias nuevas
- Consistente con el estilo actual (backdrop blur, colores del tema)

### Footer (`src/components/Footer.tsx`)
- Reemplazar links `#` de "Categorías" con rutas reales
- Agregar sección "Legal" con las 3 páginas

### Sitemap (`src/app/sitemap.ts`)
- Agregar las 3 rutas legales con `changefreq: "monthly"`, `priority: 0.3`

## Contenido de páginas

Cada página será un Server Component con:
- Título principal con Playfair Display
- Contenido con Geist (texto legal)
- Diseño responsivo (max-w-4xl, padding consistente)
- `export const metadata = { title, description }` para SEO

### Términos y Condiciones
Basado en legislación peruana:
- Identificación del titular (Llau Di, Lima, Perú)
- Objeto y ámbito de aplicación
- Proceso de compra y registro
- Precios (S/.) y formas de pago
- Envíos y entregas (Lima y provincias)
- Derecho de desistimiento (7 días hábiles)
- Devoluciones y reclamaciones
- Propiedad intelectual
- Limitación de responsabilidad
- Legislación aplicable (Perú)

### Política de Privacidad
Basada en Ley 29733:
- Responsable del tratamiento (Llau Di)
- Datos recopilados (nombre, email, teléfono, dirección)
- Finalidad del tratamiento (gestión de pedidos, comunicaciones)
- Base legal (consentimiento, ejecución contractual)
- Derechos ARCO (Acceso, Rectificación, Cancelación, Oposición)
- Procedimiento para ejercer derechos
- Plazo de conservación de datos
- Medidas de seguridad
- Transferencia de datos

### Política de Cookies
- Qué son las cookies
- Tipos utilizados (técnicas, analíticas)
- Cookies específicas del sitio
- Gestión de cookies (configuración del navegador)
- Cookies de terceros

## No incluido (fuera de alcance)

- Banner de consentimiento de cookies (puede agregarse después)
- Formulario de contacto para derechos ARCO (se usa email por ahora)
- i18n / multi-idioma

## Archivos a modificar

1. `src/components/Navbar.tsx` — agregar dropdown Legal
2. `src/components/Footer.tsx` — agregar sección Legal
3. `src/app/sitemap.ts` — agregar rutas legales

## Archivos a crear

1. `src/app/terminos/page.tsx`
2. `src/app/privacidad/page.tsx`
3. `src/app/cookies/page.tsx`
