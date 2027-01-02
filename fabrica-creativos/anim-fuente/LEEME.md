# Biblioteca de animaciones: cómo se arma

`../anim/` es lo que usa la Fábrica y sale de acá. No se edita a mano.

1. `sh ../herramientas/instalar.sh` baja las cinco bibliotecas en `../herramientas/ext/`, en la versión probada.
2. Copiá esta carpeta a `../herramientas/ext/taller/` y ahí adentro corré `npm install` y `sh armar.sh`.
3. `node fuentes.mjs` arma las letras en `sal/f/`.
4. `node correr-f.cjs 0 1` dibuja las miniaturas que falten en `sal/vf/`.
5. `python3 publicar.py <ruta>/fabrica-creativos/anim` reemplaza la carpeta publicada.

Qué tocar: `fuera.txt` (piezas que no van), `rec.txt` (las de "Para anuncios"), `nombres.txt` (nombres), `es.py` (textos de ejemplo), `htmls.mjs` (tamaño de las de HyperFrames).
