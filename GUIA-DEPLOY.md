# Guía de Implementación y Despliegue — Llau Dì

> Esta guía cubre todo lo que **debes hacer fuera de Visual Studio Code** para que la
> tienda funcione en producción. Todo el código ya está implementado; estos pasos son
> de configuración externa (Supabase, Google, Brevo, Mercado Pago, hosting).

---

## 0. Antes de empezar

En el proyecto ya está implementado:

- Correos de pedido vía **Brevo** (antes Resend).
- Login con **Google** + asistente `/completar-perfil` (teléfono, distrito, dirección).
- Búsqueda en la navbar, **favoritos** (corazón), **cupones** y **puntos de fidelidad**.
- **Reseñas** de productos con estrellas.
- **Detalle de pedido** `/pedidos/[id]` con seguimiento en vivo (Supabase Realtime),
  botones de **cancelar/reembolsar**.
- **PWA**: instalable en el celular (manifest + service worker + iconos).
- **Migración SQL** completa en `supabase/migrations/20260811_features_completas.sql`
  **aún NO ejecutada** en la base de datos.

Prerequisito local: el comando `npm run build` debe terminar sin errores (ya validado).
Archivo de variables: `.env.local` (ya tiene Supabase y Mercado Pago, solo falta Brevo).

---

## 1. Supabase (tabla, permisos, Realtime)

### 1.1 Crear el proyecto
1. Entra a https://supabase.com → **New project**.
2. Elige una contraseña de base de datos segura y una región cercana (p. ej. `sa-east-1` São Paulo).
3. Espera a que termine la creación.

> Si ya existía el proyecto con las tablas base (`products`, `categories`, `orders`, etc.),
> solo ejecuta la migración del punto 1.2 y continúa.

### 1.2 Ejecutar la migración de features
1. En el panel del proyecto abre **SQL Editor** → **New query**.
2. Copia TODO el contenido de `supabase/migrations/20260811_features_completas.sql`.
3. Pega y pulsa **Run**. Debe terminar sin errores rojos.

Esto crea/actualiza:
- Tabla `favorites` (y RLS).
- Columnas de cupón/puntos en `orders` y `points_balance` en `profiles`.
- Tablas `coupons`, `reviews`, `points_ledger`.
- Funciones `redeem_points` y `restore_redeemed_points`, trigger `manage_order_points` (otorga puntos al aprobar y los revierte al cancelar/reembolsar).
- Política para que cada usuario lea su propio `order_events`.
- Publicación Realtime de la tabla `orders`.
- Backfill de puntos a usuarios existentes.

### 1.3 Activar Google como proveedor de login
1. En **Authentication → Providers → Google**, pulsa **Enable** y pega las credenciales de Google (punto 2).
2. Guarda los valores que Supabase te da (Callback URL) para Google.

### 1.4 URLs permitidas (redirección de auth)
En **Authentication → URL Configuration → Redirect URLs**, agrega:
- `http://localhost:3000/**` (desarrollo)
- `https://TUDOMINIO.com/**` (producción)
- `https://TUDOMINIO.com/completar-perfil` (muy importante: ahí vuele el usuario tras el login con Google)

### 1.5 Realtime
La migración ya agrega `orders` a `supabase_realtime`. Verificación:
**Database → Replication** y comprueba que la tabla `orders` esté marcada para **supabase_realtime** (si no, actívala manualmente).

---

## 2. Google Cloud (login "Continuar con Google")

1. Ve a https://console.cloud.google.com → crea un proyecto (o usa uno existente).
2. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
3. Tipo de aplicación: **Web application**.
4. **Authorized redirect URIs**: pega la **Callback URL** que te mostró Supabase en el paso 1.3 (formato `https://<tu-proyecto>.supabase.co/auth/v1/callback`).
5. Crea las credenciales y copia el **Client ID** y **Client Secret** → pégalos en Supabase (paso 1.3).
6. Si es primera vez, en **OAuth consent screen** añade tu correo del negocio como *Testing user* mientras haces pruebas.

> Nota: mientras probamos en localhost, la URL de redirección de Google debe incluir también
> `http://localhost:3000/auth/v1/callback` **SOLO si usas localhost** como origin; en producción
> usa el dominio real.

---

## 3. Mercado Pago (pagos)

1. Crea una cuenta en https://www.mercadopago.com.pe (categoría: comercio).
2. Panel → **Tus integraciones** → la aplicación existente (o crea una).
3. Copia:
   - **Access token** (privado, empieza con `APP_USR-...`) → `MP_ACCESS_TOKEN`
   - **Public key** → `NEXT_PUBLIC_MP_PUBLIC_KEY`
4. Productivo/crédito: completa los datos fiscales de tu negocio en Mercado Pago.
5. **Webhooks**: en Mercado Pago configura la URL de notificación:
   - `https://TUDOMINIO.com/api/webhook/mercadopago`
   - Evento: **payment**. Crea un **secret** para verificar firmas → `MP_WEBHOOK_SECRET`.

> ⚠️ El webhook tiene firma valida (`x-signature`). Si no configuras `MP_WEBHOOK_SECRET`, la verificación
> se desactiva automáticamente (funciona igual, pero se recomienda activarla en producción).

---

## 4. Brevo (correos de pedido)

1. Crea una cuenta en https://app.brevo.com.
2. **SMTP & API → API Keys** → crea una key → `BREVO_API_KEY`.
3. **Sender Identity** → verifica el dominio (DNS) o el correo remitente (p. ej. `pedidos@llau-di.pe`)
   → pon ese correo en `EMAIL_FROM`:
   `EMAIL_FROM=Llau Dì <pedidos@llau-di.pe>`
4. Copia ambos valores a `.env.local`.

> Sin `BREVO_API_KEY` la app funciona igual pero **no envía correos** (los registros `order_events`
> siguen funcionando; se marca `sent: false` sin romper el pedido).

---

## 5. Variables de entorno (resumen `.env.local`)

```
NEXT_PUBLIC_SUPABASE_URL=...            # ya está
NEXT_PUBLIC_SUPABASE_ANON_KEY=...       # ya está
SUPABASE_SERVICE_ROLE_KEY=...           # ya está
MP_ACCESS_TOKEN=...                     # ya está
NEXT_PUBLIC_MP_PUBLIC_KEY=...           # ya está
NEXT_PUBLIC_SITE_URL=http://localhost:3000   # en producción = https://TUDOMINIO.com
BREVO_API_KEY=                          # PASO 4
EMAIL_FROM=Llau Dì <pedidos@llau-di.pe> # PASO 4
MP_WEBHOOK_SECRET=                      # PASO 3 (opcional)
```

> En producción `NEXT_PUBLIC_SITE_URL` controla los `back_urls` de Mercado Pago y los emails.

---

## 6. Despliegue

### Opción A — Vercel (más simple, recomendada si no tienes VPS)
1. Sube el proyecto a GitHub (el repo ya es git).
2. En https://vercel.com → **Import Project** → conecta el repo.
3. En **Environment Variables** pega todas las variables del punto 5 (con `NEXT_PUBLIC_SITE_URL=https://tudominio.com`).
4. Framework automático: **Next.js**. Pulsa **Deploy**.
5. Añade dominio propio en **Settings → Domains** y deja que Vercel emita el SSL.

### Opción B — VPS Hostinger (self-hosted, Node + pm2 + nginx)
Requisitos: VPS con Ubuntu 22.04/24.04, dominio apuntando (DNS A) a la IP del VPS.

1. **Instalar Node.js 20+** y pm2:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs
   sudo npm i -g pm2
   ```
2. **Clonar y preparar**:
   ```bash
   cd /var/www
   sudo git clone <TU_REPO> llau-di && cd llau-di
   sudo npm ci
   # crea /var/www/llau-di/.env.local con el punto 5 (NEXT_PUBLIC_SITE_URL=https://tudominio.com)
   sudo npm run build
   ```
3. **Arrancar con pm2**:
   ```bash
   pm2 start npm --name llau-di -- start --port=3000
   pm2 save
   pm2 startup   # copia y ejecuta el comando que imprime
   ```
4. **Nginx como proxy inverso** (`/etc/nginx/sites-available/llau-di`):
   ```nginx
   server {
     listen 80;
     server_name tudominio.com www.tudominio.com;
     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection "upgrade";   # necesario para Realtime (WebSocket)
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
       proxy_read_timeout 120s;
     }
   }
   ```
   Enable: `sudo ln -s /etc/nginx/sites-available/llau-di /etc/nginx/sites-enabled/` → `sudo nginx -t` → `sudo systemctl reload nginx`.
5. **HTTPS con Let's Encrypt**:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d tudominio.com -d www.tudominio.com
   ```

> ⚠️ Importante con Realtime: el proxy Nginx DEBE pasar `Connection: upgrade` (ya está en el bloque)
> y en el plan de Hostinger no debe haber firewall bloqueando WebSockets en el puerto 443.
> Si usas la opción **http-proxy** de Hostinger con su IP dedicada, puntos 4 y 5 se configuran
> desde el panel (más fácil).

---

## 7. Verificación final (checklist)

- [ ] Migración SQL ejecutada sin errores.
- [ ] Login con Google funciona y tras el primer login llega a `/completar-perfil`.
- [ ] Correo de confirmación llega a la bandeja (después 24h de verificación de dominio Brevo).
- [ ] Crear un cupón en `/admin/cupones` y aplicarlo en el carrito.
- [ ] Comprar con Mercado Pago (test/crédito) y ver el pedido en `/pedidos` + su detalle.
- [ ] Pasar el pedido por estados desde `/admin/pedidos` y ver el avance en tiempo real en el teléfono.
- [ ] Cancela un pedido pendiente/aprobado y ver que los puntos se devuelven.
- [ ] En el celular: "Agregar a pantalla de inicio" instala la PWA.
- [ ] Webhook de Mercado Pago: recibir una notificación real y que cambie el estado a `approved`.

---

## 8. Notas del webhook y estados

| Estado Mercado Pago | Estado en la app | Visible al cliente |
|---------------------|------------------|--------------------|
| `approved`          | `approved`       | Sí (stepper)       |
| `rejected`          | `rejected`       | Sí (banner)        |
| `cancelled`         | `cancelled`      | Sí (banner)        |
| `refunded`          | `refunded`       | Sí (banner)        |
| `pending` / `in_process` | igual | Sí (stepper)   |

Los estados de preparación (`ready`, `on_way`, `delivered`) los cambia el admin desde `/admin/pedidos` y el cliente los ve actualizarse **en vivo** gracias a Realtime. Las cancelaciones del cliente (botón "Cancelar pedido") devuelven los puntos automáticamente y notifican a Mercado Pago.