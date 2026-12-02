// Lo único que tenés que tocar. Guardá el archivo y volvé a subir la carpeta a Netlify.
// Las secciones que dejes vacías (mentor, casos, cupos) no aparecen en la página.
window.MESA = {
  // Link del video largo: YouTube (puede ser "no listado"), Vimeo o un archivo .mp4.
  // Ejemplo: "https://youtu.be/abc123XYZ"
  video: "vsl-horizontal.mp4",
  videoPortada: "vsl-horizontal-portada.jpg",
  // Versión para celular (opcional): si la cargás, en pantallas chicas se usa esta.
  videoMovil: "",
  videoMovilPortada: "vsl-portada.jpg",
  formatoMovil: "9:16",

  // "16:9" si lo grabaste horizontal, "9:16" si lo grabaste con el celular parado.
  formato: "16:9",

  // Tu WhatsApp con código de país y área, sin + ni espacios. Ejemplo: "5491122334455".
  // Aparece en la página de gracias para que te escriban apenas aplican.
  whatsapp: "5491155789187",

  // Mensaje que se escribe solo cuando tocan "Confirmar por WhatsApp" en la página de gracias.
  // Podés usar: {nombre} {facturacion} {pauta} {lineas} {freno}. Los saltos de línea van con \n
  mensajeWhatsApp: "[LA MESA CHICA] Hola Fran! Soy {nombre}, recién apliqué a la mentoría desde la web y quiero confirmar mi aplicación.\n\nFacturación: {facturacion}\nPauta por mes: {pauta}\nLíneas: {lineas}\nLo que más me frena: {freno}",

  // ID de tu píxel de Meta (solo números). Marca "Lead" cuando alguien envía la aplicación.
  pixel: "985938324124371",

  // Video corto para la página de gracias (opcional): qué va a pasar en la llamada y cómo prepararse.
  // Mismo formato que el de arriba. Si lo dejás vacío, la sección no aparece.
  videoGracias: "llamada.mp4",
  formatoGracias: "16:9",
  videoGraciasPortada: "llamada-portada.jpg",

  // Lugares por mes. Aparece arriba de todo, en "Qué incluye" y arriba del formulario.
  // Poné solo un número real. Con 0 no se muestra.
  cupos: 5,

  // Mail de contacto para la política de privacidad (para pedir ver o borrar datos). Si lo dejás vacío, se usa el WhatsApp.
  email: "",

  // Quién enseña. Subí tu foto a la carpeta (ej. "mentor.jpg") y poné el nombre del archivo.
  mentor: {
    nombre: "Fran",
    foto: "",
    rol: "Fundador y mentor de La Mesa Chica",
    historia: "Hace 6 años que vivo adentro del administrador de anuncios. Manejé más de 600 mil dólares en pauta para clientes y vi de todo: líneas que se caen, campañas que no escalan y dueños que laburan como locos pero siguen clavados en el mismo número.\n\nY me di cuenta de algo: el problema casi nunca es la plata ni las ganas. Es que nadie te enseña a armar el sistema.\n\nPor eso armé La Mesa Chica. Para sentarme con vos, mostrarte cómo lo hago yo y que lo apliques en tu panel. Sin humo y con los números sobre la mesa.",
    // Hasta 3 datos tuyos, reales. Ejemplo: [["+4 años", "manejando pauta"], ["+USD 500.000", "invertidos en pauta para clientes"]]
    datos: [["6 años", "manejando pauta"], ["+USD 600k", "invertidos en pauta para clientes"], ["+100", "casos de éxito"]]
  },

  // Casos reales de alumnos, con su permiso. Subí cada captura a la carpeta "casos" y poné la ruta.
  // Ejemplo: { nombre: "Juan", panel: "@panelnorte", texto: "Ordené mis líneas en dos semanas...", foto: "casos/juan.jpg" }
  testimonios: []
};
