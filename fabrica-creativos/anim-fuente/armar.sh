#!/bin/sh
# Arma todo en sal/: piezas, catálogo y miniaturas. Las fuentes de las librerías van al lado, en ../motion, ../hyperframes y ../novitckii.
set -e
node htmls.mjs; node armar2.mjs | head -1; cp sal/htmls.js sal/b/
# números como se escriben acá
sed -i 's/en-US/es-AR/g; s/(?=(\\d{3})+(?!\\d))\/g,",")/(?=(\\d{3})+(?!\\d))\/g,".")/g' sal/b/*.js
python3 catalogo.py
