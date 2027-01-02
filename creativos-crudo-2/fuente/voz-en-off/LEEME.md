# Voz en off con escenas animadas (Remotion)

Hook a cámara (95 cuadros) + voz en off con 19 escenas animadas (983) + cierre a cámara (119), a 23,976 fps.
La cara aparece solo en el hook y en el cierre.

1. `npm install`
2. `python3 voz.py` recorta la voz en off (`w2.json` tiene los tiempos de cada palabra).
3. `node r.mjs pack` y después `node r.mjs video 0 245` (y 246 491, 492 737, 738 982, en paralelo).
4. `python3 armar.py` limpia la voz, suma efectos, empalma y exporta. `python3 qa.py` revisa cuadros quietos.

`src/a.jsx` y `src/b.jsx` son las escenas; `src/todo.jsx`, el fondo, los subtítulos y los tiempos.
Para usar otro hook, cambiar el video de entrada y los cuadros A y C en `armar.py`. Las rutas apuntan a la carpeta de trabajo.
