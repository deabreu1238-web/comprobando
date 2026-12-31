"""Contenido del ebook «Primeros mil». Lo arma armar.py."""
from dibujos import cuadro, telefono, luz, portfolio

def tira(*cs):
    return '<div class="tira">' + ''.join(f'<figure>{cuadro(k)}<figcaption><b>{t}</b>{x}</figcaption></figure>' for k, t, x in cs) + '</div>'

def cap(n, color, titulo, q, fin, d1, d2):
    dias = ''.join(f'<i class="{"on" if d1 <= d <= d2 else ""}"></i>' for d in range(1, 31))
    rot = f'Día {d1}' if d1 == d2 else f'Días {d1} a {d2}'
    return f'''<section class="plena cap {color}" id="c{n}"><div class="n">{n}</div><h1>{titulo}</h1><div class="q">{q}</div>
<div class="fin"><b>Cuando termines el capítulo tenés</b>{fin}</div><div class="dias">{dias}</div><div class="dl"><span>{rot} del plan</span><span>30</span></div></section>'''

CAPS = ['El negocio, en limpio', 'La cuenta de los mil', 'Elegí tu rubro', 'Tu set con el celular', 'El video que una marca compra',
        'Ganchos y guiones', 'Portfolio en siete días', 'Cuánto cobrar', 'Dónde están las marcas', 'Mensajes que abren la charla',
        'Cerrar, grabar y entregar', 'Cobrar sin sustos', 'Tu plan de 30 días']

def tapa(sub):
    return f'<section class="plena tapa"><h1>Primeros<b>mil</b></h1><div class="sub">{sub}</div>{telefono()}</section>'

SUB = 'Cómo llegar a tus primeros USD 1.000 grabando videos para marcas, sin tener seguidores'
SUB_ADS = 'Cómo grabar, cotizar y venderles videos a marcas, sin tener seguidores'

def libro(pags):
    ind = ''.join(f'<a href="#c{i}"><span>{i}</span><span>{t}</span><span>{pags.get(i, "")}</span></a>' for i, t in enumerate(CAPS, 1))
    return tapa(SUB) + f'''
<section class="ini"><h2>Antes de empezar</h2>
<p class="lead">Las marcas necesitan videos nuevos todas las semanas. Vos tenés un celular. Este libro es el puente entre esas dos cosas.</p>
<p>No te voy a hablar de «vivir de tus sueños». Vas a encontrar cuentas, guiones, precios y mensajes para copiar. La idea es que lo leas con el celular en la mano y termines cada capítulo con algo hecho.</p>
<h3>Cómo usarlo</h3>
<ul><li><b>Primera pasada, una tarde.</b> Leelo entero para entender el juego.</li><li><b>Segunda pasada, 30 días.</b> Andá al capítulo 13 y seguí el plan. Cada día te manda a la página que necesitás.</li><li><b>Lo que está <u>marcado así</u></b> lo reemplazás con tus datos.</li><li><b>La planilla que viene con el libro</b> te calcula precios y te avisa a quién volver a escribirle.</li></ul>
<div class="caja a"><h3>Lo que este libro no promete</h3><p>Llegar a USD 1.000 es una meta, no una garantía. Depende de cuánto contactes, de cómo grabes y del rubro que elijas. Puede llevarte un mes, tres, o no darse. En el capítulo 2 vas a ver la cuenta completa, incluso la versión fea.</p></div>
<p>Los precios y porcentajes salen de guías y reportes publicados en 2026, listados al final. Muchos son de empresas del rubro y no siempre coinciden, así que usalos como punto de partida.</p></section>
<section class="corte ini"><h2>Índice</h2><div class="ind">{ind}</div></section>

{cap(1,'c1','El negocio, en limpio','No te pagan por tu fama. Te pagan por un archivo de video que la marca usa para vender.','La idea clara de qué vendés, a quién y por qué te lo compran.',1,1)}
<h2 class="pri">Qué es UGC y qué no es</h2>
<p>UGC viene de <i>user generated content</i>: contenido que parece hecho por un cliente común. Vos grabás el video, se lo entregás a la marca y ella lo publica o lo pone como anuncio. <b>Tu cuenta no interviene.</b> Por eso no importa cuántos seguidores tenés.</p>
<table><thead><tr><th></th><th>Influencer</th><th>Creador UGC</th></tr></thead><tr><td><b>Qué vende</b></td><td>Llegada a su audiencia</td><td>El video</td></tr><tr><td><b>Dónde sale</b></td><td>En su cuenta</td><td>En la cuenta o los anuncios de la marca</td></tr><tr><td><b>Qué miran para contratar</b></td><td>Seguidores e interacción</td><td>Portfolio y cumplimiento</td></tr><tr><td><b>Qué te hace crecer</b></td><td>Más audiencia</td><td>Mejores videos y clientes que repiten</td></tr></table>
<p>¿Y «modelo UGC»? Es la misma búsqueda dicha de otra forma. La diferencia es que a una modelo la dirigen, y vos además pensás el gancho, grabás y editás. Eso es lo que te deja cobrar más.</p>
<h2>Por qué una marca te necesita</h2>
<p>Una marca que hace publicidad en Instagram o TikTok muestra el mismo anuncio miles de veces. En algún momento la gente se cansa y el anuncio deja de rendir. Necesita otro, y otro. Producir cada uno con estudio y modelos es caro y lento.</p>
<p>Vos resolvés eso: videos que parecen reales, rápidos de hacer y baratos de probar. Si uno vende, la marca vuelve.</p>
<div class="caja"><h3>Lo que la marca compra de verdad</h3><ul><li><b>Variedad:</b> varias ideas para probar, no una obra maestra.</li><li><b>Velocidad:</b> días, no semanas.</li><li><b>Tranquilidad:</b> que respondas, que cumplas la fecha y que no haya que perseguirte.</li></ul></div>
<p>El tercer punto es tu ventaja si recién arrancás. Hay mucha gente que graba lindo y desaparece. Contestar el mismo día y entregar cuando dijiste te pone adelante de muchos con mejor cámara.</p>
<h2>¿Está saturado? ¿Y la inteligencia artificial?</h2>
<p>Hay más creadores que antes, sí. La mayoría manda el mismo mensaje copiado, sin portfolio y sin haber mirado la marca. Contra eso competís.</p>
<p>La inteligencia artificial ya hace avatares que hablan a cámara. Donde te sigue costando ganarle es en el video genérico de alguien leyendo un texto. Donde llevás ventaja es en lo que exige tocar el producto: textura, ropa puesta, comida, una casa real, una reacción. <b>Vendé eso.</b></p>

{cap(2,'c2','La cuenta de los mil','Mil dólares no es un sueño. Es una cantidad de videos, a un precio, para una cantidad de marcas.','Tu ruta elegida y el número de marcas que tenés que contactar por día.',1,2)}
<h2 class="pri">Tres rutas para llegar</h2>
<p>Para quien arranca en Argentina, las guías publicadas en 2026 ubican el video entre <b>USD 40 y USD 150</b>. Acá uso USD 45, tirando a bajo a propósito.</p>
<table><thead><tr><th>Ruta</th><th>Cómo se compone</th><th class="r">Total</th></tr></thead>
<tr><td><b>A. Packs sueltos</b></td><td>6 packs de 3 videos. Cada pack: USD 135 más 30 % por uso en anuncios, USD 176</td><td class="r">USD 1.056</td></tr>
<tr><td><b>B. Clientes mensuales</b></td><td>3 marcas con 6 videos al mes. Cada una: USD 270 más 30 %, USD 351</td><td class="r">USD 1.053</td></tr>
<tr><td><b>C. Marcas de afuera</b></td><td>8 videos a USD 120 más 30 %, con 15 % de comisión de plataforma</td><td class="r">USD 1.061</td></tr></table>
<p><b>Mi recomendación: empezá por la A y convertila en B.</b> Con un pack la marca te prueba con poco riesgo. Si le sirvió, le ofrecés el mes. La C paga mejor por video, pero suele pedir inglés y portfolio más armado.</p>
<div class="caja"><h3>Mirá lo que cambia vender packs</h3><p>De a un video suelto de USD 45 necesitás 23 ventas. Con packs, 6. Es casi el mismo trabajo de grabación, con muchas menos marcas que convencer.</p></div>
<h2>Cuántas marcas hay que contactar</h2>
<p>Esta es la parte que casi nunca se muestra. Un análisis de más de 29.000 propuestas encontró que las tandas chicas y bien elegidas tuvieron <b>8,1 % de respuesta</b>, y las masivas de más de 250 marcas, <b>1,8 %</b>. Otras guías hablan de entre 1 venta cada 30 contactos y 1 cada 100.</p>
<table><thead><tr><th>Escenario</th><th>Una venta cada</th><th class="r">Contactos para 6 packs</th><th class="r">A 15 por día</th></tr></thead><tr><td><b>Bueno</b></td><td>30 contactos</td><td class="r">180</td><td class="r">12 días</td></tr><tr><td><b>Intermedio</b></td><td>50 contactos</td><td class="r">300</td><td class="r">20 días</td></tr><tr><td><b>Difícil</b></td><td>100 contactos</td><td class="r">600</td><td class="r">40 días</td></tr></table>
<p>Son días de contacto. Sumale el tiempo de cerrar, grabar y cobrar. Si cada marca te compra dos packs, necesitás la mitad de los contactos: por eso el capítulo 11 trata sobre que vuelvan.</p>
<div class="caja v"><h3>Tu único número diario</h3><p>15 marcas bien elegidas por día, de lunes a viernes. No controlás quién te contesta. Controlás eso.</p></div>
<h3>Cuentas que te conviene hacer ahora</h3>
<ul class="chk"><li>Mi precio por video para arrancar: USD ________</li><li>Mi pack de 3 con uso en anuncios: USD ________</li><li>Packs que necesito para llegar a 1.000: ________</li><li>Horario fijo en el que voy a contactar: ________</li></ul>

{cap(3,'c3','Elegí tu rubro','Grabar «de todo» te hace invisible. Con dos rubros una marca entiende en cinco segundos si servís para ella.','Dos rubros elegidos con puntaje y una lista de 30 marcas reales.',2,3)}
<h2 class="pri">La prueba de los cuatro puntos</h2>
<p>Ponele de 1 a 5 a cada rubro que te tiente. Quedate con los dos que más sumen.</p>
<ul><li><b>Lo uso.</b> ¿Ya tenés productos en tu casa y podés hablar sin inventar?</li><li><b>Pautan.</b> ¿Ves anuncios de ese rubro todos los días?</li><li><b>Se muestra.</b> ¿El producto hace algo visible en cámara?</li><li><b>Repiten.</b> ¿La marca lanza cosas seguido?</li></ul>
<table><thead><tr><th>Rubro</th><th>Qué piden seguido</th><th>Qué necesitás</th></tr></thead>
<tr><td><b>Cuidado de la piel</b></td><td>Textura, rutina, uso en el baño</td><td>Buena luz de frente y espejo limpio</td></tr>
<tr><td><b>Maquillaje y pelo</b></td><td>Aplicación, resultado, comparación de tonos</td><td>Primer plano nítido</td></tr>
<tr><td><b>Ropa</b></td><td>Probador, tres looks, cómo calza</td><td>Espejo de cuerpo entero y trípode</td></tr>
<tr><td><b>Comida y bebida</b></td><td>Preparación, primer bocado, receta</td><td>Cocina prolija y luz de ventana</td></tr>
<tr><td><b>Casa y organización</b></td><td>Problema, solución, orden</td><td>Un rincón real para mostrar</td></tr>
<tr><td><b>Mascotas</b></td><td>Reacción, uso, paseo</td><td>Paciencia y el animal, claro</td></tr>
<tr><td><b>Bebés y maternidad</b></td><td>Rutina, practicidad, bolso</td><td>Cuidar la exposición de los chicos</td></tr>
<tr><td><b>Apps y servicios</b></td><td>Pantalla del celular con tu voz</td><td>Hablar claro y grabar pantalla</td></tr></table>
<div class="caja a"><h3>Cuidado con salud y suplementos</h3><p>Pagan, pero tienen reglas más estrictas. No digas que un producto cura, adelgaza o trata algo. Si la marca te pide esa frase, no la grabes: tu cara queda pegada a esa promesa.</p></div>
<h2>Tu lista de 30 marcas</h2>
<p>Buscá marcas <b>medianas</b>: ya hacen publicidad, pero todavía no tienen un equipo que produzca todo. Las grandes trabajan con agencias y las muy chicas suelen ofrecer solo canje.</p>
<ol><li>Abrí la <a href="https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=AR">Biblioteca de anuncios de Meta</a>, elegí Argentina y buscá palabras de tu rubro: «sérum», «zapatillas», «organizador».</li><li>Anotá las marcas que tienen varios anuncios activos.</li><li>Entrá a cada una y respondé: ¿hay videos con gente real?, ¿se repite siempre la misma cara?, ¿son todas fotos?</li><li>Esa respuesta es tu motivo para escribirle. Guardala en la planilla.</li></ol>
<p>Una marca que solo usa fotos, o que hace meses usa el mismo video, es una oportunidad clara.</p>

{cap(4,'c4','Tu set con el celular','La marca te perdona una cámara común. No te perdona que no se te escuche.','Un rincón listo para grabar y los ajustes del celular hechos.',3,4)}
<h2 class="pri">El orden en que conviene gastar</h2>
<table><thead><tr><th>Prioridad</th><th>Qué</th><th>Para qué</th></tr></thead><tr><td><b>1. Gratis</b></td><td>Ventana, celular, pila de libros</td><td>Alcanza para todo el portfolio</td></tr><tr><td><b>2. Primero</b></td><td>Micrófono corbatero para celular</td><td>El mal sonido es de los motivos de rechazo más citados</td></tr><tr><td><b>3. Después</b></td><td>Trípode con soporte vertical</td><td>Manos libres y planos firmes</td></tr><tr><td><b>4. Con el primer cobro</b></td><td>Panel de luz LED regulable</td><td>Grabar de noche o en días nublados</td></tr></table>
<p><b>No compres nada antes de tener el portfolio.</b> Si a la semana seguís con ganas, recién ahí el micrófono.</p>
<h2>Cómo ubicarte</h2>{luz()}<p class="pie">La ventana te ilumina de frente o en diagonal. Nunca atrás tuyo.</p>
<ul><li><b>Celular a la altura de los ojos.</b> Desde abajo te deforma la cara.</li><li><b>Un metro y medio entre vos y la pared.</b> Le da profundidad al fondo.</li><li><b>Fondo con dos o tres cosas,</b> coherente con el producto. Una crema va en el baño, no delante del placard.</li><li><b>Ambiente con tela:</b> cortinas, cama, alfombra. Baja el eco.</li></ul>
<h2>Ajustes del celular</h2>
<ul class="chk"><li>Video vertical, 1080 × 1920, 30 cuadros por segundo.</li><li>Cámara de atrás siempre que puedas.</li><li>Lente limpio, cada vez.</li><li>Enfoque y exposición trabados: dejá apretado sobre tu cara.</li><li>HDR apagado, para que los colores no cambien al editar.</li><li>Modo avión y 10 GB libres.</li></ul>
<div class="caja"><h3>La prueba de los diez segundos</h3><p>Grabá diez segundos, escuchalos con auriculares y miralos con el brillo al máximo. Hacelo antes de cada video. Te ahorra rehacer una tarde entera.</p></div>

{cap(5,'c1','El video que una marca compra','Un buen UGC no parece un anuncio, pero está armado como uno.','La estructura de cuatro partes y los cinco formatos para tu portfolio.',4,5)}
<h2 class="pri">Las cuatro partes</h2>
{tira(('cara','0 a 3 s: gancho','Frena el dedo. Una frase, una imagen rara o un problema.'),('problema','3 a 10 s: problema','Lo que le pasa a quien mira, con un detalle concreto.'),('manos','10 a 22 s: prueba','El producto funcionando. Acá se decide la venta.'),('texto','22 a 30 s: cierre','Una sola acción: entrar, probar, pedir.'))}
<p><b>La prueba es lo que más se descuida.</b> No digas «es súper cremosa»: mostrá la crema cayendo. No digas «entra todo»: metelo adentro. Si se puede ver, no lo cuentes.</p>
<h3>Ritmo</h3>
<ul><li>Un plano nuevo cada dos o tres segundos.</li><li>Cortá todos los silencios y los «eh».</li><li>Subtítulos grandes, lejos de los bordes: abajo tapan los botones de la app.</li><li>Entre 20 y 35 segundos para empezar.</li></ul>
<h2>Los cinco formatos que más vas a grabar</h2>
<h3>1. Problema y solución</h3><p>Mostrás la molestia y después cómo se resuelve. Sirve para casa, belleza y accesorios. Yo arrancaría el portfolio por acá.</p>
<h3>2. Demostración con voz en off</h3><p>Manos y producto, tu voz encima. Ideal si no querés mostrar la cara.</p>
<h3>3. Opinión a cámara</h3><p>Hablás como a una amiga. Solo sobre lo que probaste de verdad.</p>
<h3>4. Unboxing con criterio</h3><p>Abrir la caja no alcanza. Contá qué esperabas y qué te sorprendió.</p>
<h3>5. Tres razones</h3><p>Lista corta, un plano por razón. Fácil de editar y fácil de variar, por eso les sirve a las marcas para probar.</p>
<div class="caja v"><h3>El truco que te hace valer más</h3><p>Grabá cada video con <b>tres ganchos distintos</b> y el mismo cuerpo. Son diez minutos más para vos y tres anuncios para probar para la marca. Lo cobrás aparte.</p></div>
<h2 class="corte pri">Editalo en cinco pasadas</h2>
<p>Con CapCut o cualquier editor gratis del celular. Una pasada por cosa, sin mezclar.</p>
<ol><li><b>Corte.</b> Sacá silencios, errores y todo lo que no empuje la historia.</li><li><b>Planos.</b> Tapá los cortes con manos, producto y detalle.</li><li><b>Sonido.</b> Voz pareja y bien al frente. Escuchalo con auriculares y con el parlante del celular.</li><li><b>Texto.</b> Subtítulos de dos líneas como máximo y el gancho escrito en grande.</li><li><b>Salida.</b> 1080 × 1920, sin marca de agua del editor.</li></ol>
<div class="caja"><h3>Miralo una vez sin sonido</h3><p>Si no se entiende, falta mostrar o falta texto. Mucha gente lo va a ver así.</p></div>
<h2>Lo que hace que te rechacen</h2>
<ul><li>Sonido con eco, viento o música tapando la voz.</li><li>Leer. Si los ojos se mueven, se nota.</li><li>Logo tapado, etiqueta al revés o producto fuera de foco.</li><li>Música con derechos. Entregá sin música y que la marca elija.</li><li>Decir algo que el producto no hace.</li></ul>

{cap(6,'c2','Ganchos y guiones','Cuarenta primeras frases y seis guiones listos. Cambiá el producto y grabá.','Los guiones de tus seis piezas de portfolio.',5,7)}
<h2 class="pri">Cuarenta ganchos</h2>
<div class="junto"><h3>De problema</h3><ul class="gan"><li>Si te pasa <u>esto</u> todas las mañanas, mirá.</li><li>Pensé que era normal que <u>se me cayera</u>. No.</li><li>Nadie te avisa lo que pasa cuando <u>lavás así</u>.</li><li>Tengo <u>30</u> años y recién ahora aprendo a <u>hacer esto</u>.</li><li>¿Por qué <u>las zapatillas blancas</u> duran blancas dos días?</li><li>Me cansé de <u>tirar plata en organizadores</u>.</li><li>Esto es lo que más me molestaba de <u>mi cocina</u>.</li><li>Si vivís en un departamento chico, esto es para vos.</li></ul></div>
<div class="junto"><h3>De curiosidad</h3><ul class="gan"><li>No sabía que esto existía hasta la semana pasada.</li><li>Lo compré por el envase. Me lo quedé por otra cosa.</li><li>Mirá lo que hace cuando le agrego <u>agua</u>.</li><li>Me lo pidieron tres veces en el mismo día.</li><li>Todavía no entiendo cómo entra todo acá.</li><li>Esperá a ver la parte de atrás.</li><li>Le puse un nombre y todo.</li><li>Esto parece una pavada hasta que lo usás.</li></ul></div>
<div class="junto"><h3>De opinión</h3><ul class="gan"><li>Opinión impopular: <u>no necesitás diez pasos</u>.</li><li>Lo que me gusta y lo que no de <u>este producto</u>.</li><li>Lo usé <u>14</u> días antes de grabar esto.</li><li>No iba a hacer este video.</li><li>¿Vale lo que sale? Vamos a ver.</li><li>Le tenía cero fe.</li><li>Si solo pudiera quedarme con uno, sería este.</li><li>Tres cosas que me hubiera gustado saber antes de comprarlo.</li></ul></div>
<div class="junto"><h3>De demostración</h3><ul class="gan"><li>Mirá esta textura.</li><li>Un lado con, un lado sin.</li><li>Lo voy a probar con lo peor que tengo en casa.</li><li>Cronometrame.</li><li>De esto, a esto.</li><li>Lo metí en la cartera más chica que tengo.</li><li>Acá no hay filtro, es luz de ventana.</li><li>Así lo uso yo, paso por paso.</li></ul></div>
<div class="junto"><h3>De identificación</h3><ul class="gan"><li>Cosas que compré y ahora no presto.</li><li>Para la que siempre llega tarde.</li><li>Si tu <u>perro</u> también <u>hace esto</u>, bienvenida.</li><li>Lo que uso un día común, sin producción.</li><li>Vení que te muestro lo que me salvó <u>la mudanza</u>.</li><li>Regalo fácil para alguien difícil.</li><li>Mi mamá me lo robó.</li><li>Arreglate conmigo en tres minutos.</li></ul></div>
<div class="caja a"><h3>Usá solo lo que sea cierto</h3><p>Si no lo usaste 14 días, no lo digas. En las piezas de muestra elegí ganchos de demostración, que no necesitan inventar nada.</p></div>
<h2>Escribí el tuyo</h2>
<div class="caja"><p><b>Para quién es:</b> ____________________________</p><p><b>Qué le molesta hoy:</b> ______________________</p><p><b>Gancho 1, 2 y 3:</b> ________________________</p><p><b>Qué se ve que lo prueba:</b> __________________</p><p><b>Qué hace al final:</b> _______________________</p></div>
<h2 class="corte pri">Seis guiones para grabar</h2>
<div class="junto"><h3>Guion 1. Crema o sérum, demostración</h3>
{tira(('gota','Gancho','«Mirá esta textura.» Gota cayendo sobre la mano.'),('manos','Uso','«Se absorbe mientras me lavo los dientes.»'),('cara','Detalle','«No me deja la cara brillosa, que era mi problema.»'),('producto','Cierre','«Te dejo el link para que veas los tonos.»'))}</div>
<div class="junto"><h3>Guion 2. Organizador, problema y solución</h3>
{tira(('problema','Gancho','«Este cajón me daba vergüenza.» Cajón abierto.'),('manos','Giro','«Saqué todo y puse esto.» Manos armando.'),('producto','Prueba','«Entró lo mismo y sobra lugar.» Plano de arriba.'),('texto','Cierre','«Medí tu cajón antes de pedirlo.»'))}</div>
<div class="junto"><h3>Guion 3. Ropa, tres looks</h3>
{tira(('cuerpo','Gancho','«Un pantalón, tres salidas.» De frente al espejo.'),('cuerpo2','Looks','Corte en cada giro: trabajo, sábado, noche.'),('manos','Prueba','«No se marca y tiene bolsillos de verdad.»'),('texto','Cierre','«Soy <u>talle</u> y uso <u>talle</u>. Fijate la tabla.»'))}</div>
<div class="junto"><h3>Guion 4. Comida, voz en off</h3>
<table><thead><tr><th>Segundos</th><th>Se ve</th><th>Se escucha</th></tr></thead><tr><td>0 a 3</td><td>Heladera vacía, mano que la cierra</td><td>«Son las nueve y no hay nada.»</td></tr><tr><td>3 a 9</td><td>Producto saliendo del freezer, etiqueta de frente</td><td>«Tengo esto para los días así.»</td></tr><tr><td>9 a 20</td><td>Cocción, vapor, corte por la mitad</td><td>«Van al horno directo. Mirá cómo queda por dentro.»</td></tr><tr><td>20 a 27</td><td>Primer bocado</td><td>Sonido real, sin voz</td></tr><tr><td>27 a 30</td><td>Caja en la mesa</td><td>«Pedilos y dejalos en el freezer.»</td></tr></table></div>
<div class="junto"><h3>Guion 5. App, pantalla y cara</h3>
<table><thead><tr><th>Segundos</th><th>Se ve</th><th>Se escucha</th></tr></thead><tr><td>0 a 3</td><td>Cara, celular en la mano</td><td>«Anoto los gastos en tres segundos. Mirá.»</td></tr><tr><td>3 a 14</td><td>Pantalla grabada, un gasto cargado</td><td>«Monto, categoría, listo.»</td></tr><tr><td>14 a 24</td><td>Resumen del mes</td><td>«A fin de mes veo en qué se me fue.»</td></tr><tr><td>24 a 30</td><td>Cara y nombre de la app en texto</td><td>«Bajala y cargá lo de hoy.»</td></tr></table></div>
<div class="junto"><h3>Guion 6. Tres razones</h3>
<table><thead><tr><th>Segundos</th><th>Se ve</th><th>Se escucha</th></tr></thead><tr><td>0 a 3</td><td>Producto en la mano, zoom rápido</td><td>«Tres motivos por los que esta botella va conmigo.»</td></tr><tr><td>3 a 10</td><td>Botella dada vuelta en la mochila</td><td>«Uno: no pierde.»</td></tr><tr><td>10 a 17</td><td>Hielo adentro, hora en pantalla</td><td>«Dos: el hielo sigue ahí.»</td></tr><tr><td>17 a 24</td><td>Se desarma y va a la bacha</td><td>«Tres: se lava fácil.»</td></tr><tr><td>24 a 30</td><td>Tres colores</td><td>«Elegí color.»</td></tr></table></div>

{cap(7,'c3','Portfolio en siete días','No necesitás clientes para tener portfolio. Necesitás seis videos y un link.','Un link con seis piezas para mandarle a cualquier marca.',5,11)}
<h2 class="pri">Las seis piezas</h2>
<p>Usá productos que ya tenés en tu casa. Tres por cada rubro que elegiste.</p>
<table><thead><tr><th>Pieza</th><th>Formato</th><th>Qué demuestra</th></tr></thead><tr><td><b>1</b></td><td>Problema y solución</td><td>Que sabés vender</td></tr><tr><td><b>2</b></td><td>Demostración con voz en off</td><td>Que iluminás y mostrás bien el producto</td></tr><tr><td><b>3</b></td><td>Opinión a cámara</td><td>Que hablás natural</td></tr><tr><td><b>4</b></td><td>Tres razones</td><td>Que editás con ritmo</td></tr><tr><td><b>5</b></td><td>La pieza 1 con otros dos ganchos</td><td>Que pensás en anuncios</td></tr><tr><td><b>6</b></td><td>El formato que mejor te salga</td><td>Tu estilo</td></tr></table>
<div class="caja v"><h3>No simules clientes</h3><p>Escribí «pieza de muestra» en cada video hecho por tu cuenta y no pongas logos como si te hubieran contratado. Una muestra buena no necesita disimularse. Una mentira descubierta te cierra esa puerta y las de al lado.</p></div>
<h2>Cómo se arma el link</h2>{portfolio()}<p class="pie">Una sola página. Los videos arriba, el texto después.</p>
<ul><li><b>Dónde:</b> una página de Canva publicada, Notion o una carpeta de Drive ordenada. Gratis alcanza.</li><li><b>Primera línea:</b> «Hago videos para marcas de <u>rubro 1</u> y <u>rubro 2</u>». Nada de «apasionada por crear».</li><li><b>Los dos mejores primero.</b> Muchos no pasan del segundo.</li><li><b>Servicios sin precio,</b> con un «desde» si querés filtrar.</li><li><b>Contacto con un toque:</b> WhatsApp y mail.</li></ul>
<h3 class="corte" style="margin-top:0">Revisalo como si fueras la marca</h3>
<ul class="chk"><li>Abre en menos de tres segundos desde el celular de otra persona.</li><li>Los videos se ven sin pedir permiso ni descargar.</li><li>Se entiende qué hacés sin deslizar.</li><li>Hay al menos una pieza del rubro de esa marca.</li><li>Nadie dudaría si las piezas son muestras.</li></ul>
<h2>Tu perfil de Instagram</h2>
<p>La marca lo va a mirar. No necesita seguidores, necesita coherencia. Nombre: «<u>Tu nombre</u> | Creación UGC». Descripción: rubros, ciudad y link. Subí tus seis piezas y tenelo público.</p>

{cap(8,'c4','Cuánto cobrar','El precio no sale de tu autoestima. Sale de una cuenta que podés explicar.','Tu tarifario con tres packs, listo para mandar.',10,12)}
<h2 class="pri">Los números del mercado</h2>
<table><thead><tr><th>Referencia de 2026</th><th class="r">Por video</th></tr></thead><tr><td>Argentina, quien empieza, estimación baja</td><td class="r">USD 33 a 53</td></tr><tr><td>Argentina, quien empieza, según una agencia</td><td class="r">USD 40 a 150</td></tr><tr><td>Argentina, referente citado en El Día</td><td class="r">USD 70 a 80</td></tr><tr><td>Mercado internacional, promedio pagado en Collabstr</td><td class="r">USD 154</td></tr></table>
<p>No hay tarifario oficial en la región. Mi sugerencia: <b>arrancá en USD 45 y subí 20 % cada tres clientes</b> que te digan que sí sin discutir. Si nadie discute tu precio, está bajo.</p>
<h3>Cuánto te queda por hora</h3>
<p>Un pack de tres, cuando ya le agarraste la mano, puede llevarte unas ocho horas entre guion, grabación, edición y mensajes. A USD 176 son USD 22 por hora. Tomá tu tiempo real en el primer trabajo y hacé la misma cuenta: es la que te dice cuándo subir.</p>
<div class="caja"><h3>Cotizá primero el uso</h3><p>Antes de decir un número preguntá: «¿es para el perfil o para anuncios?». Un video que va a tener plata atrás vale más que uno que se publica una vez.</p></div>
<h2 class="corte pri">Precio base más extras</h2>
<p>El base cubre guion, grabación, edición y una ronda de cambios. Lo demás se suma.</p>
<table><thead><tr><th>Extra</th><th>Qué es</th><th class="r">Cuánto</th></tr></thead><tr><td><b>Uso en anuncios</b></td><td>La marca lo pone como publicidad por 30 días</td><td class="r">+30 %</td></tr><tr><td><b>Uso por 12 meses</b></td><td>Lo mismo, un año</td><td class="r">+70 a 100 %</td></tr><tr><td><b>Anuncio desde tu cuenta</b></td><td>Pautan con tu perfil</td><td class="r">+30 % al mes</td></tr><tr><td><b>Gancho extra</b></td><td>Otro comienzo, mismo cuerpo</td><td class="r">USD 10</td></tr><tr><td><b>Material crudo</b></td><td>Todas las tomas sin editar</td><td class="r">+30 %</td></tr><tr><td><b>Exclusividad</b></td><td>No trabajás con la competencia</td><td class="r">+50 % al mes</td></tr><tr><td><b>Urgente</b></td><td>Menos de 72 horas</td><td class="r">+25 %</td></tr></table>
<p class="pie">Los porcentajes de uso en anuncios y de pauta desde tu cuenta siguen rangos publicados en 2026. Gancho, crudo, exclusividad y urgencia son mi sugerencia para arrancar.</p>
<div class="caja"><h3>Ejemplo hecho</h3><table style="margin:0"><tr><td>3 videos a USD 45</td><td class="r">135</td></tr><tr><td>Uso en anuncios 30 días, +30 %</td><td class="r">41</td></tr><tr><td>2 ganchos extra</td><td class="r">20</td></tr><tr class="tot"><td>Total</td><td class="r">USD 196</td></tr></table></div>
<h2>Tu tarifario</h2>
<table><thead><tr><th>Pack</th><th>Incluye</th><th class="r">Precio</th></tr></thead><tr><td><b>Prueba</b></td><td>1 video, 1 ronda de cambios, redes de la marca</td><td class="r">USD 45</td></tr><tr><td><b>Arranque</b></td><td>3 videos y uso en anuncios por 30 días</td><td class="r">USD 176</td></tr><tr><td><b>Mensual</b></td><td>6 videos por mes y uso en anuncios por 30 días</td><td class="r">USD 351</td></tr></table>
<p>Ofrecé siempre el del medio. El primero está para que nadie se vaya y el tercero para cuando ya te conocen.</p>
<div class="caja v"><h3>Cómo subir el precio sin perder clientes</h3><p>A los nuevos, directo: cambiás el tarifario y listo. A los que ya tenés, avisales con un mes: «Desde <u style="color:#4b0f2b">marzo</u> el pack pasa a <u style="color:#4b0f2b">USD 210</u>. Lo que cierren antes queda al precio actual».</p></div>
<h3>¿Y el canje?</h3><p>Aceptalo solo si se cumplen las tres: el producto te sirve, la pieza te falta en el portfolio y es <b>una sola vez</b>. Dejá escrito que el uso en anuncios se paga aparte.</p>

{cap(9,'c1','Dónde están las marcas','Hay tres canales. Uno depende de vos, los otros dos suman.','Perfiles creados en dos plataformas y 75 marcas en la planilla.',10,14)}
<h2 class="pri">Canal 1: contacto directo</h2>
<p>Es donde va el 70 % de tu tiempo. No competís con una fila de postulaciones y no le pagás comisión a nadie.</p>
<ol><li>Sacá 15 marcas nuevas de la Biblioteca de anuncios.</li><li>Encontrá a la persona: en LinkedIn buscá «<u>marca</u> marketing». Si es chica, suele contestar el dueño por Instagram.</li><li>Mirá sus últimos anuncios y anotá <b>una</b> observación concreta.</li><li>Mandá el mensaje del capítulo 10.</li></ol>
<h2>Canal 2: plataformas</h2>
<p>Te registrás, cargás tu portfolio y te postulás a campañas. Sirven para tomar ritmo y sumar trabajos reales.</p>
<table><thead><tr><th>Plataforma</th><th>Lo que se sabe</th></tr></thead><tr><td><a href="https://wombicontent.com/para-creadores/"><b>Wombi</b></a></td><td>Argentina. Las campañas se manejan con Mercado Pago</td></tr><tr><td><a href="https://montu.io"><b>Montu</b></a></td><td>Opera en Argentina y Latinoamérica</td></tr><tr><td><a href="https://heycollabify.com/ar/es"><b>Collabify</b></a></td><td>Tiene creadores verificados en Argentina</td></tr><tr><td><a href="https://www.mercadoinfluencers.com/argentina/creadores-ugc"><b>Mercado Influencers</b></a></td><td>Retiene 15 % de cada pago</td></tr><tr><td><a href="https://www.koracreators.com/guias/como-ser-creador-ugc"><b>Kora</b></a></td><td>Es agencia. Dice no cobrarles a los creadores</td></tr><tr><td><a href="https://influee.co"><b>Influee</b></a></td><td>Internacional, incluye a Argentina entre sus países</td></tr><tr><td><a href="https://collabstr.com"><b>Collabstr</b></a></td><td>Internacional, mayormente en inglés. Comisión del 15 %</td></tr></table>
<p class="pie">Datos de diciembre de 2026 tomados de sus sitios y de comparativas. Confirmá condiciones y forma de cobro antes de cargar tus datos. Billo, muy recomendada en videos en inglés, no figura abierta para residentes en Argentina.</p>
<div class="caja a"><h3>Regla para postularte</h3><p>Elegí dos, no siete. Postulate en las primeras horas, con una pieza de ese rubro y una idea de gancho para ese producto. Nunca pagues por postularte.</p></div>
<h2>Canal 3: agencias</h2>
<p>Las agencias de publicidad digital manejan varias marcas y necesitan videos nuevos seguido. Una sola puede darte trabajo todos los meses. Buscá «agencia Meta Ads Argentina», listá 20 y ofreceles algo simple: «Cuando un cliente necesite videos, te entrego tres en cinco días».</p>

{cap(10,'c2','Mensajes que abren la charla','El mensaje no vende el video. Vende que te contesten.','Tus mensajes adaptados y los primeros 15 contactos enviados.',12,30)}
<h2 class="pri">Las tres reglas</h2>
<ul><li><b>Algo de ellos primero.</b> Si el mensaje sirve para otra marca, borralo.</li><li><b>Una idea regalada.</b> Un gancho pensado para su producto vale más que tu currículum.</li><li><b>Una pregunta fácil.</b> Que se responda con «dale».</li></ul>
<h3>1. Primer mensaje por Instagram</h3>
<div class="msj"><p>Hola <u>nombre</u>, vi que están pautando <u>el sérum</u> y que casi todos los anuncios son fotos.</p><p>Hago videos UGC para marcas de <u>cuidado de la piel</u>. Se me ocurrió uno que abre con la gota cayendo y la frase «<u>mirá esta textura</u>».</p><p>¿Te paso el guion y dos videos míos para que veas el estilo?</p></div>
<h3>2. Primer mail</h3>
<div class="msj"><p class="as">Asunto: Idea de video para <u>producto</u></p><p>Hola <u>nombre</u>:</p><p>Estuve mirando los anuncios de <u>marca</u>. <u>El del organizador</u> muestra el producto terminado, pero no el desorden de antes, que es lo que hace frenar.</p><p>Te propongo tres videos de 25 segundos con ese comienzo, cada uno con un gancho distinto para que comparen.</p><p>Mis trabajos: <u>link</u>. ¿Te mando los tres guiones?</p><p><u>Tu nombre y WhatsApp</u></p></div>
<h3>3. Seguimiento a los tres días</h3>
<div class="msj"><p>Hola <u>nombre</u>, te dejo el gancho que te comentaba por si te sirve igual: «<u>gancho escrito</u>».</p><p>Si querés lo grabo con tu producto. ¿Quién ve los videos de publicidad ahí?</p></div>
<h3>4. Último seguimiento, a los diez días</h3>
<div class="msj"><p>Hola <u>nombre</u>, cierro la agenda de <u>mes</u> y me quedan dos lugares. Si ahora no es momento, te escribo en <u>dos meses</u>. ¿Te parece?</p></div>
<p>Los lugares que decís tienen que ser reales. Después de este mensaje, dejalo descansar.</p>
<h3>5. «¿Cuánto cobrás?»</h3>
<div class="msj"><p>Depende de para qué lo usen. El pack que más conviene para probar es el de 3 videos con uso en anuncios por 30 días: <u>USD 176</u>. Incluye guion, edición y una ronda de cambios, y lo entrego en <u>7 días</u> desde que recibo el producto.</p><p>¿Los quieren para anuncios o para el perfil?</p></div>
<h3>6. «Trabajamos por canje»</h3>
<div class="msj"><p>¡Gracias! El canje lo tomo para una pieza orgánica, para el perfil. Si la quieren usar en anuncios, el uso por 30 días sale <u>USD 45</u>. ¿Cuál de las dos les sirve?</p></div>
<h3>7. «Es caro»</h3>
<div class="msj"><p>Te entiendo. No bajo el precio del pack, pero podemos achicarlo: un video con dos ganchos, <u>USD 55</u>. Si funciona, seguimos con los otros. ¿Lo hacemos así?</p></div>
<h3>8. Para agencias</h3>
<div class="msj"><p>Hola <u>nombre</u>, vi que manejan cuentas de <u>rubro</u>. Hago UGC para ese tipo de marcas y entrego tres videos en cinco días.</p><p>¿Te dejo mi portfolio para cuando algún cliente necesite creativos nuevos?</p></div>
<h3>9. Después de entregar</h3>
<div class="msj"><p>Hola <u>nombre</u>, ¿cómo vienen los videos? Si me decís cuál gancho anduvo mejor, te preparo tres variaciones de ese.</p></div>
<div class="caja v"><h3>Qué cambiar cuando no te responden</h3><p><b>50 contactos y casi nadie contesta:</b> cambiá la primera línea o el tipo de marca.</p><p><b>Contestan pero no avanzan:</b> el problema es el portfolio. Rehacé las dos primeras piezas.</p><p><b>Piden precio y desaparecen:</b> preguntá el uso antes y ofrecé el pack chico.</p></div>

{cap(11,'c3','Cerrar, grabar y entregar','El primer trabajo lo ganás con el mensaje. El segundo, con la entrega.','Un acuerdo para copiar y un sistema para que la marca vuelva.',15,30)}
<h2 class="pri">Siete preguntas antes de decir que sí</h2>
<ol><li>¿Qué producto y para quién es?</li><li>¿Dónde lo van a usar: perfil, anuncios o los dos? ¿Cuánto tiempo?</li><li>¿Hay algo que sí o sí tenga que decir? ¿Algo prohibido?</li><li>¿Me pasás un video que les haya funcionado?</li><li>¿Quién aprueba y en cuánto tiempo?</li><li>¿Cuándo llega el producto? ¿Me lo quedo?</li><li>¿Cómo y cuándo pagan?</li></ol>
<h2>El acuerdo, en un mensaje</h2>
<p>Mandalo por mail o WhatsApp y pedí que respondan «de acuerdo». Para montos grandes o exclusividades, hacé revisar un contrato por un abogado.</p>
<div class="msj"><p><b>Trabajo:</b> <u>3</u> videos verticales de <u>20 a 35</u> segundos para <u>marca</u>.</p><p><b>Incluye:</b> guion, grabación, edición, subtítulos y una ronda de cambios.</p><p><b>Entrega:</b> <u>7</u> días corridos desde que recibo el producto y el brief aprobado.</p><p><b>Uso:</b> redes de la marca sin límite de tiempo y anuncios por <u>30</u> días. Otros usos se cotizan aparte.</p><p><b>Precio:</b> <u>USD 176</u>. 50 % para empezar y 50 % al aprobar, antes de enviar los archivos finales.</p><p><b>Cambios:</b> los que surjan del brief entran en la ronda. Si cambia la idea, se cotiza de nuevo.</p><p><b>Aprobación:</b> si en <u>5</u> días no hay comentarios, se da por aprobado.</p><p><b>Portfolio:</b> puedo mostrar los videos una vez publicados.</p><p>¿Me confirmás con un «de acuerdo»?</p></div>
<h2>El día de grabación</h2>
<ul class="chk"><li>Guion aprobado por escrito.</li><li>Producto limpio, etiqueta de frente.</li><li>Prueba de diez segundos con auriculares.</li><li>Primero los tres ganchos, con la energía arriba.</li><li>Cada frase dos veces: una normal, una más tranquila.</li><li>Diez planos de producto sin hablar: manos, detalle, textura, uso.</li><li>Un minuto de silencio del ambiente, para tapar cortes.</li></ul>
<h2>La entrega que hace volver</h2>
<ul><li><b>Borrador con marca de agua,</b> antes de la fecha.</li><li><b>Archivos con nombre claro:</b> <i>marca_producto_gancho1.mp4</i>.</li><li><b>Una versión con subtítulos y otra sin.</b> No te cuesta nada y les resuelve mucho.</li><li><b>Dos líneas de criterio:</b> «Yo probaría primero el gancho 2, porque muestra el problema».</li></ul>
<div class="caja a"><h3>De pack a mes</h3><p>A los diez días preguntá cómo rindieron. Si alguno anduvo, ofrecé el mensual: «Te hago seis por mes sobre el que funcionó, así no te quedás sin anuncios». Con tres marcas así hiciste la ruta B.</p></div>
<h3>Si algo sale mal</h3>
<p><b>Piden una tercera ronda:</b> «Con gusto. Esta ya es adicional, sale <u>USD 15</u> por video. ¿Avanzo?». <b>No llega el producto:</b> el plazo corre desde que llega. <b>Se te atrasa:</b> avisá antes de la fecha, nunca después.</p>

{cap(12,'c4','Cobrar sin sustos','Vendiste. Ahora que la plata llegue, y que llegue bien.','Un medio de cobro para cada caso y la lista de estafas a la vista.',14,18)}
<h2 class="pri">Marca argentina</h2>
<p>Transferencia o Mercado Pago. Podés cotizar en dólares y cobrar en pesos: aclará qué cotización usás y de qué día. Para facturar, la mayoría arranca con monotributo y emite factura C.</p>
<h2>Marca del exterior</h2>
<ul><li><b>Factura E,</b> la de exportación de servicios, con su propio punto de venta en ARCA.</li><li><b>Cobro:</b> cuenta bancaria en dólares, Payoneer, Wise o la plataforma. Compará comisión de recepción, de retiro y tiempo.</li><li><b>Dólares:</b> guías de 2026 indican que las personas no están obligadas a pasar a pesos estos cobros, pero hay plazos para ingresarlos al país.</li></ul>
<div class="caja a"><h3>Preguntale esto a un contador</h3><p>Las fuentes no coinciden sobre si la factura E suma al tope del monotributo. La mayoría dice que sí. Una consulta corta antes de tu primera factura al exterior te evita un problema después. Este capítulo orienta, no reemplaza ese consejo.</p></div>
<h2 class="corte pri">Estafas que te van a llegar</h2>
<table><thead><tr><th>Te dicen</th><th>Qué hacés</th></tr></thead><tr><td>«Pagá la inscripción para acceder a las marcas»</td><td>Te vas. Trabajar no se paga</td></tr><tr><td>«Comprá el producto y te lo devolvemos»</td><td>Que lo envíen ellos</td></tr><tr><td>«Te mandamos de más, devolvé la diferencia»</td><td>No devuelvas nada. El primer pago suele ser falso</td></tr><tr><td>«Pasame el código que te llegó»</td><td>Es el robo de tu cuenta</td></tr><tr><td>«Mandanos tres videos de prueba, sin pago»</td><td>Para eso está tu portfolio</td></tr><tr><td>«Casting UGC», con fotos en ropa interior o en un domicilio</td><td>Cortá el contacto. No es un trabajo de UGC</td></tr></table>
<h3>Cuidá tu cara</h3><p>No firmes uso «perpetuo y en cualquier medio» al precio de un video. Si aparece la frase «entrenar modelos de inteligencia artificial» o «generar contenido sintético», pedí que la saquen o cobralo muy aparte. Es tu imagen haciendo anuncios que nunca grabaste.</p>

{cap(13,'c1','Tu plan de 30 días','Entre una hora y media y dos por día. Al final tenés un negocio funcionando, no un curso terminado.','Seis piezas, un link, unos 210 contactos y tus primeras propuestas.',1,30)}
<h2 class="pri">Semana 1: prepararte</h2>
<table><tr><td><b>1</b></td><td>Leé los capítulos 1 y 2. Elegí tu ruta</td></tr><tr><td><b>2</b></td><td>Puntaje de rubros. Quedate con dos</td></tr><tr><td><b>3</b></td><td>Lista de 30 marcas. Armá el set</td></tr><tr><td><b>4</b></td><td>Ajustes del celular y diez pruebas de cámara</td></tr><tr><td><b>5</b></td><td>Escribí los seis guiones y grabá la pieza 1</td></tr><tr><td><b>6</b></td><td>Grabá las piezas 2 y 3</td></tr><tr><td><b>7</b></td><td>Editá las tres. Pedile a alguien que las mire sin explicarle nada</td></tr></table>
<h2>Semana 2: tener qué mostrar</h2>
<table><tr><td><b>8</b></td><td>Grabá las piezas 4 y 6</td></tr><tr><td><b>9</b></td><td>Pieza 5: dos ganchos nuevos para la 1</td></tr><tr><td><b>10</b></td><td>Editá todo. Armá tu tarifario</td></tr><tr><td><b>11</b></td><td>Publicá el link y ordená tu Instagram</td></tr><tr><td><b>12</b></td><td>Adaptá los mensajes. Primeros 15 contactos</td></tr><tr><td><b>13</b></td><td>Perfil en dos plataformas y 15 contactos</td></tr><tr><td><b>14</b></td><td>Medio de cobro listo y 15 contactos</td></tr></table>
<h2 class="corte pri">Semana 3: volumen</h2>
<table><tr><td><b>15 a 19</b></td><td>15 contactos por día, más los seguimientos de tres días. Dos postulaciones en plataformas</td></tr><tr><td><b>20</b></td><td>Revisá los números. Cambiá una sola cosa</td></tr><tr><td><b>21</b></td><td>Descanso, o una pieza nueva si los que contestan no avanzan</td></tr></table>
<h2>Semana 4: cerrar y repetir</h2>
<table><tr><td><b>22 a 26</b></td><td>15 contactos por día. Grabá lo vendido. 20 agencias en la semana</td></tr><tr><td><b>27</b></td><td>Último seguimiento a los de la semana 2</td></tr><tr><td><b>28</b></td><td>15 contactos y preguntá cómo rindió lo entregado</td></tr><tr><td><b>29</b></td><td>Ofrecé el mensual a quien ya compró</td></tr><tr><td><b>30</b></td><td>Balance y plan del mes que viene</td></tr></table>
<div class="caja v"><h3>El balance del día 30</h3><p><b>Cerraste tres o más:</b> subí 20 % el precio y buscá clientes mensuales.</p><p><b>Cerraste una o dos:</b> el sistema anda. Repetí el mes con el mismo ritmo y pedí que te recomienden.</p><p><b>Ninguna, con 200 contactos:</b> cambiá de rubro y rehacé las dos primeras piezas antes de mandar uno más.</p><p><b>Ninguna, con menos de 100:</b> todavía no lo probaste.</p></div>
<h2>Tu tablero</h2>
<table><thead><tr><th>Semana</th><th>Contactos</th><th>Respuestas</th><th>Propuestas</th><th>Ventas</th><th>USD</th></tr></thead>{''.join(f'<tr><td><b>{i}</b></td><td></td><td></td><td></td><td></td><td></td></tr>' for i in range(1,9))}</table>
<div class="caja a"><h3>Lo próximo que hacés</h3><p>Cerrá esto, buscá un producto que tengas a menos de dos metros y grabá diez segundos junto a la ventana. Ya empezaste.</p></div>

<section class="corte ini"><h2>Fuentes</h2><p>Consultadas en diciembre de 2026. La mayoría son guías de empresas del sector: orientan, no son estadística oficial.</p>
<ul class="fuentes">
<li>Tarifas en Argentina: <a href="https://agcreatorshub.com/cuanto-cobrar-ugc/argentina">AG Creators Hub</a>, <a href="https://www.castealo.com/tarifas-ugc">Castealo (cita a Area 8)</a>, <a href="https://www.eldia.com/marcasytendencias/como-ganar-plata-creando-contenido-sin-ser-famoso-el-auge-del-ugc-marcasytendencias_1795882968">El Día</a>, <a href="https://www.mercadoinfluencers.com/argentina/tarifas-ugc">Mercado Influencers</a>.</li>
<li>Tarifas internacionales, uso en anuncios y pauta desde la cuenta del creador: <a href="https://hoo.be/blog/ugc-creator-rates-2026">hoo.be</a>, <a href="https://www.collabscene.com/resources/creators/ugc-creator-rates-2026">CollabScene</a>, <a href="https://www.sparkugc.com/resources/ugc-creator-rates-2026">Spark UGC</a>. Citan datos de Collabstr, Influee y Billo.</li>
<li>Respuesta a propuestas: <a href="https://www.pitchbrand.co/for/ugc-creators">PitchBrand</a>, <a href="https://theugcdaily.substack.com/p/3-questions-from-yall">The UGC Daily</a>, <a href="https://30daypivot.com/ugc_creator_spoke_clients">30 Day Pivot</a>, <a href="https://contentrewards.com/blog/brands-looking-for-ugc-creators">Content Rewards</a>.</li>
<li>Plataformas: <a href="https://heycollabify.com/ar/es/blog/plataformas-ugc-argentina-2026">Collabify</a>, <a href="https://www.mercadoinfluencers.com/informes/plataformas-campanas-ugc-latinoamerica">Mercado Influencers</a>, <a href="https://myah.dev/blog/best-ugc-platforms-for-creators">Myah</a>, <a href="https://newcollab.co/blog/collabstr-alternatives-for-ugc-creators-2026">Newcollab</a>.</li>
<li>Qué miran las marcas: <a href="https://www.thecontentcreationacademy.com/blog/what-brands-actually-look-for-in-ugc-creators">The Content Creation Academy</a>, <a href="https://joinflare.app/blog/what-brands-look-for-ugc-creator">Flare</a>.</li>
<li>Cobros y facturación: <a href="https://garca.app/monotributo/cobrar-del-exterior">Garca</a>, <a href="https://tramitito.app/blog/factura-e-cuenta-para-el-tope-del-monotributo">Tramitito</a>, <a href="https://contablix.ar/blog/factura-e-exportacion-servicios-2026">Contablix</a>.</li></ul>
<p class="pie">Este material es educativo. No garantiza ingresos ni reemplaza asesoramiento legal o contable. Las marcas y plataformas mencionadas no participaron ni lo auspician.</p></section>'''
