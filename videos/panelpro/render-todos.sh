#!/bin/bash
# Renderiza los 9 anuncios en alta calidad (3 a la vez).
cd "$(dirname "$0")"; FONTS=$1; OUT=$2; mkdir -p "$OUT"
uno() { ANIM_FILE=$1 CUTS="\"$2\"" OUT_NAME="$3-PRO.mp4" node render-pro.cjs "$FONTS" "$OUT/tmp-$2" >/dev/null && mv "$OUT/tmp-$2/$3-PRO.mp4" "$OUT/" && echo "listo $3"; }
uno pp-oferta-pro.js A PanelPro-anuncio-1-WhatsApp-oferta & uno pp-oferta-pro.js B PanelPro-anuncio-2-Pauta-oferta & uno pp-oferta-pro.js C PanelPro-anuncio-3-Oferta-completa & wait
uno pp-x6-pro.js D PanelPro-anuncio-4-Notificaciones & uno pp-x6-pro.js E PanelPro-anuncio-5-Chat-sin-respuesta & uno pp-x6-pro.js F PanelPro-anuncio-6-POV-agencia & wait
uno pp-x6-pro.js G PanelPro-anuncio-7-La-cuenta & uno pp-x6-pro.js H PanelPro-anuncio-8-Tres-errores & uno pp-x6-pro.js I PanelPro-anuncio-9-Antes-y-despues & wait
echo TERMINADO
