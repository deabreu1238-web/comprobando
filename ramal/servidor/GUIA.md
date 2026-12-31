# Ramal: puesta en marcha

Hay dos versiones con el mismo motor.

- **La del link de Claude**: es para vos. Usa la IA de tu cuenta de Claude y ya funciona.
- **La del sitio propio**: es la que se vende. Tiene página de venta, registro, cobro mensual, panel tuyo y conexión con Meta. Hay que subirla a un hosting, y esta guía es para eso.

Ninguna clave se pega en un chat ni en GitHub. Todas van en las variables del hosting. La lista está en `.env.ejemplo`.

## 1. Subirlo

1. Creá un proyecto en Vercel a partir de este repositorio. En **Root Directory** poné `ramal/servidor` y dejá activada la opción que incluye los archivos de afuera de esa carpeta.
2. Sumá una base Postgres desde Storage (Neon sirve). Te carga sola `DATABASE_URL`.
3. Cargá las variables obligatorias: `APP_URL`, `APP_SECRET`, `SETUP_KEY`, `ANTHROPIC_API_KEY`, `CRON_SECRET` y `NODEJS_HELPERS=0`.
4. Publicá. Entrá a `/entrar` y creá tu cuenta de dueño con la `SETUP_KEY`. Hacelo apenas publiques.

El plan gratuito de Vercel no permite uso comercial: para vender necesitás uno pago. También anda en cualquier hosting con Node 20: `npm install && npm start`.

## 2. Cobrar

1. En mercadopago.com.ar/developers creá una aplicación de **Suscripciones**.
2. Copiá el Access Token de producción a `MP_ACCESS_TOKEN`.
3. En Webhooks poné `https://tudominio.com/api/mp/aviso` y marcá **Planes y suscripciones**. La clave secreta que te da va en `MP_WEBHOOK_SECRET`.
4. Volvé a publicar y entrá a `/panel`. Poné el precio de cada plan. **Un plan sin precio no aparece a la venta.**
5. Antes de vender, comprate vos el plan con otra cuenta de Mercado Pago y un precio chico. Fijate que el pago aparezca en el panel, cancelalo y devolvételo.

Cómo funciona el acceso:

- Cuando alguien autoriza la suscripción entra por tres días, mientras Mercado Pago hace el primer cobro.
- Cada cobro aprobado da un mes más tres días de margen, por si la tarjeta falla y se reintenta.
- Si cancela, entra hasta el final de lo que pagó. Si vence, ve y baja su trabajo pero no usa los agentes.
- A quien te paga por transferencia le das días desde el panel, con **Dar días**.
- Cobra en pesos, con cuentas de Mercado Pago de Argentina. Para vender afuera hay que sumar otro medio de pago.

## 3. Prueba gratis y mails

Con una cuenta de Resend y tu dominio verificado, cargá `RESEND_API_KEY` y `MAIL_FROM`. Eso prende la confirmación por mail, la prueba gratis y el cambio de contraseña. Sin mails no hay prueba, a propósito: cualquiera sacaría pruebas sin fin.

## 4. Cuánto te cuesta la IA

Cada plan tiene un tope mensual en dólares: es lo máximo que ese abonado te puede gastar en IA. Los topes que vienen (US$ 10 y US$ 30, y US$ 3 la prueba) son un punto de partida. Una vuelta completa con investigación, revisor y correcciones hace bastantes más pedidos que antes: calculo entre US$ 2 y US$ 6, pero **no está medido con uso real**. El ritmo «Borrador» gasta mucho menos. Hacé tres proyectos, mirá el gasto en el panel y recién ahí poné precio.

La cuenta para no perder: precio del plan, menos comisión de Mercado Pago, menos impuestos, menos tope de IA, menos hosting. Lo que queda tiene que ser positivo aunque el abonado use todo.

## 5. Meta

1. En developers.facebook.com creá una app de tipo negocio y sumale Marketing API e Inicio de sesión con Facebook.
2. Dirección de vuelta: `https://tudominio.com/api/volver/meta`.
3. Dirección de baja: `https://tudominio.com/api/meta/baja`. De borrado de datos: `https://tudominio.com/api/meta/borrar-datos`.
4. Cargá `META_APP_ID` y `META_APP_SECRET`.

Con tus propias cuentas anda enseguida, con la app en modo desarrollo. **Para que la usen tus abonados, Meta tiene que aprobar la app** y verificar tu negocio. Eso lleva días o semanas y puede volver con pedidos de cambios. Mientras tanto, los abonados bajan las placas y pegan la tabla de resultados.

Todo lo que se sube queda en pausa. Ramal no prende anuncios.

El Radar funciona pegando la página de la Biblioteca de anuncios. Con `META_BIBLIOTECA_TOKEN` también trae solo lo que corre en España. La puerta oficial de Meta no entrega anuncios comerciales de Argentina.

## 6. Lo que trabaja solo

- **Agentes de fondo.** Trabajan en el servidor, por tramos de tres minutos que se encadenan. Si uno se corta, el siguiente retoma sin volver a pagar lo ya hecho. Al terminar, o cuando necesitan una decisión, mandan un mail si no hay nadie mirando. Necesitan `APP_URL` bien puesta, porque el servidor se llama a sí mismo.
- **Vigía.** Una vez por día lee las campañas que se subieron desde Ramal y deja avisos: qué apagar, qué escalar, qué rechazó Meta, si dejó de gastar o si gasta sin registrar ventas. Pausar o subir un 20 % se hace recién cuando el administrador lo confirma, y nunca prende nada.
- **Próxima ronda.** Si el abonado lo tilda en el mapa, cuando llegan resultados nuevos los agentes preparan ángulos y anuncios. Quedan para revisar, no se suben.

El horario del repaso diario está en `vercel.json`: 7:20 de la mañana en Argentina. Usa `CRON_SECRET`. En otro hosting, `npm start` lo hace solo.

## 7. Tu método y tus clases

En `/panel` cargás tus textos y tus clases. El chat usa los textos para contestarles a los abonados, y ellos ven solo el título en que se apoyó. Alguien insistente puede sacarle pedazos a la IA preguntando: no cargues nada que sea secreto. Los videos de las clases van en YouTube oculto o Vimeo.

## 8. Antes de vender

- El nombre **Ramal** es provisorio y no está revisado en INPI. Para cambiarlo, poné otro en `BRAND_NAME` y volvé a publicar.
- `/privacidad`, `/terminos` y `/arrepentimiento` son borradores. Que los mire un abogado. Los pedidos de arrepentimiento te aparecen en el panel; la devolución la hacés desde Mercado Pago.
- La facturación a tus abonados no está incluida.
- Con Claude Opus 5.6, Anthropic guarda los pedidos hasta 30 días. La política de privacidad ya lo dice.

## Probar sin cuentas reales

```bash
npm test
```

Levanta el servidor entero contra versiones de mentira de Mercado Pago, Resend, Meta y Claude.
