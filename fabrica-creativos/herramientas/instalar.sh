#!/bin/sh
# Baja las cinco bibliotecas de animación en la versión probada. Quedan en herramientas/ext, fuera de git.
set -e
cd "$(dirname "$0")"; mkdir -p ext; cd ext
baja() { # carpeta, repositorio, versión
  [ -d "$1/.git" ] || git init -q "$1"
  git -C "$1" fetch -q --depth 1 "https://github.com/$2" "$3" && git -C "$1" checkout -q FETCH_HEAD && echo "listo $1"
}
baja motion govindusasanka/opus-motion-library 7bde15aa904671fb0a1a06c2d88e7012dbab2069 &
baja novitckii artemnovitckii/claude-animation-skills e225238a715e5533c0c8f1579eb159a2b849760a &
baja hyperframes heygen-com/hyperframes 951200e0e9ba66f62c11fc18f46ecabe31edb0e6 &
baja opuscar lemomo-ai/lemo-opuscar 439b98af08b04400f8fd8a8dd19cd773c0c96532 &
baja shotcraft vincentwei1021/video-shotcraft 7c8f06b6720833a48809f2201d8085b78fa4a486 &
wait
