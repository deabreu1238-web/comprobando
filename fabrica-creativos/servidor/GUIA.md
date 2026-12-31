# Subir la Fábrica a tu propio sitio

Seguí los pasos en orden. Con los pasos 1 a 5 ya entrás. El 6 prende Meta, que es la conexión importante. El resto lo sumás cuando quieras.

**Regla de oro:** las claves se pegan en el hosting y en ningún otro lado. Ni en un chat, ni en un mail, ni a mí.

## 1. Base de datos (gratis para arrancar)

1. Creá una cuenta en neon.com y un proyecto nuevo.
2. Copiá la dirección que empieza con `postgresql://`. Esa es tu `DATABASE_URL`.

Las tablas se crean solas la primera vez.

## 2. Clave de Claude

1. Entrá a console.anthropic.com, cargá saldo y creá una clave. Esa es tu `ANTHROPIC_API_KEY`.
2. Poné un límite de gasto mensual ahí mismo.

La IA de tu sitio se paga aparte de tu plan de Claude. El modelo que viene puesto guarda los pedidos 30 días en Anthropic; si un cliente exige retención cero, usá `AI_MODEL=claude-opus-5-5`.

## 3. Hosting

**Vercel (recomendado).** Hace falta el plan Pro: el gratuito no permite uso comercial.

1. En Vercel: Add New, Project, y elegí tu repositorio de GitHub.
2. En **Root Directory** poné `fabrica-creativos/servidor`.
3. Dejá activada la opción de incluir archivos de afuera de esa carpeta (viene así).
4. En **Environment Variables** cargá las obligatorias del paso 4 y tocá Deploy.

**Otra opción:** Render, Railway o un VPS con Node 20 o más. Misma carpeta raíz, comando de armado `npm install && npm run build`, comando de inicio `npm start`. Tiene que quedar prendido siempre para que la actualización diaria corra.

## 4. Variables obligatorias

| Variable | Qué va |
|---|---|
| `APP_URL` | La dirección final de tu sitio, con https y sin barra al final |
| `DATABASE_URL` | La del paso 1 |
| `ANTHROPIC_API_KEY` | La del paso 2 |
| `APP_SECRET` | 40 caracteres al azar (usá el generador de contraseñas del navegador) |
| `SETUP_KEY` | 12 caracteres o más, inventada por vos |
| `CRON_SECRET` | 16 caracteres o más, al azar |
| `NODEJS_HELPERS` | `0`. Solo en Vercel, para que las firmas de los avisos se controlen bien |
| `BRAND_NAME`, `LEGAL_NAME`, `CONTACT_EMAIL` | Salen en privacidad y términos. Meta los revisa |

Guardá `APP_SECRET` en un lugar seguro: con esa clave se cifran los permisos de Meta y de las tiendas. Si la perdés, hay que volver a conectar todo.

Cada vez que cambies una variable, volvé a publicar.

## 5. Tu cuenta de dueño

1. Abrí tu sitio. Te pide la `SETUP_KEY`, tu mail y una contraseña.
2. En **Agencia, Conexiones, Cuentas y equipo** creás un espacio por marca o por alumno. Cada uno tiene su tope de IA por mes y no ve nada de los demás.

Lo que tenías armado en el link de Claude queda ahí: el sitio nuevo arranca vacío.

## 6. Meta

1. En developers.facebook.com creá una app de tipo negocio, con el caso de uso de anuncios (Marketing API). Los nombres de los menús cambian seguido.
2. Sumá el inicio de sesión con Facebook y cargá esta dirección de vuelta: `https://TU-SITIO/api/volver/meta`
3. En la configuración básica cargá:
   - Política de privacidad: `https://TU-SITIO/privacidad`
   - Condiciones: `https://TU-SITIO/terminos`
   - Eliminación de datos: `https://TU-SITIO/api/meta/borrar-datos`
   - Cancelar autorización: `https://TU-SITIO/api/meta/baja`
4. Copiá el identificador y la clave secreta de la app a `META_APP_ID` y `META_APP_SECRET`, y volvé a publicar.
5. En la Fábrica: Conexiones, Meta Ads, Conectar. Elegí la cuenta publicitaria del cliente.

**Quién puede conectarse**

- **Hoy mismo, sin aprobación:** vos y las personas que sumes con un rol en la app, con las cuentas publicitarias que ya manejan. Si tus clientes te dieron acceso a sus cuentas, ya las podés usar todas.
- **Para que un desconocido entre con su propio Facebook:** Meta pide verificar tu empresa y aprobar los permisos `ads_read`, `ads_management`, `business_management`, `pages_show_list` y `pages_read_engagement`. Piden un video mostrando cada permiso en uso. La demora y la aprobación dependen de Meta.

**Que no se corte:** el permiso de una persona dura unos 60 días y se renueva solo mientras el sitio lo use. Si preferís algo más estable, creá un usuario del sistema en la Configuración del negocio, generá su token para tu app y pegalo en "Usar token del sistema".

## 7. Las otras conexiones

Cada una necesita su propia app. La dirección de vuelta es siempre `https://TU-SITIO/api/volver/` y el nombre.

| Conexión | Dónde se crea | Dirección de vuelta | Ojo con |
|---|---|---|---|
| Tiendanube | partners.tiendanube.com | `/tiendanube` | Permisos: leer pedidos y productos. Avisos de privacidad: `/api/tiendanube/privacidad` |
| Shopify | Panel de desarrolladores de Shopify | `/shopify` | Permisos: `read_orders`, `read_products`, `read_inventory`. Avisos de privacidad: `/api/shopify/privacidad` |
| TikTok | business-api.tiktok.com | `/tiktok` | Revisan la app |
| Google Ads | console.cloud.google.com | `/google` | Necesita además el token de desarrollador, que se pide en una cuenta administradora de Google Ads |
| Telegram | Hablale a @BotFather | No lleva | Solo el token del bot |
| Make, Zapier, n8n | No lleva app | No lleva | Pegás la dirección en Conexiones |

## 8. Antes de cobrarle a alguien

- Probá con una cuenta tuya: conectar, traer los números y compararlos con el Administrador de anuncios.
- Mandá un anuncio y revisá que aparezca **pausado**, con la página y el botón correctos.
- Hacé revisar privacidad y términos por alguien que sepa de leyes. Lo que viene es un borrador.
- Activá las copias de seguridad de la base.

## Qué hace y qué no

- **Sube anuncios siempre pausados.** Para prender o apagar hay que escribir la palabra en pantalla, uno por uno, y queda registrado quién fue.
- **No cambia presupuestos** ni crea campañas.
- **No espía a la competencia en Argentina.** La biblioteca de anuncios de Meta no entrega por esta vía los avisos comerciales de acá.
- **No manda eventos a Meta** (API de conversiones). Eso ya lo hacen Tiendanube y Shopify desde su propia integración.
- **Las ventas son las que se atribuye cada plataforma.** Por eso conviene conectar la tienda y mirar la pauta por venta real.
- **Los videos originales no se guardan en tu servidor.** Quedan en la compu de quien los carga. En la nube van los clientes, las tandas y los resultados.

## Si algo falla

| Qué ves | Qué hacer |
|---|---|
| "Falta terminar la instalación" | Cargá las variables que nombra y volvé a publicar |
| Meta dice que la dirección no está permitida | La del paso 6.2 tiene que ser idéntica, con https |
| "Se venció el permiso" | Conexiones, Volver a conectar |
| "Este espacio ya usó…" | Subí el tope en Cuentas y equipo |

Para probar el servidor sin cuentas reales:

```bash
npm install && npm test
```
