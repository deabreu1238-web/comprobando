# Edición estilo Ramiro Cubría

Cómo se rehicieron los 28 videos.

- `planes.py`: junta los montajes aprobados en `planes.json` (tramo de crudo + palabras con su momento).
- `tomas.py i n`: saca cada toma en alta, recorta a la persona (RobustVideoMatting, `rvm_mobilenetv3_fp32.onnx`) y sigue la cara. `sincara.py` cubre las tomas donde mira al pizarrón.
- `animdef.py` + `anim.cjs`: animaciones de la biblioteca de la Fábrica con textos propios y fondo transparente.
- `guion.py`: qué pasa en cada tramo. `G` palabra gigante (detrás de la cabeza o al pecho), `A` animación bajo la cara, `I` maqueta 3D en recuadro, `L` lista que se arma, `BN` blanco y negro.
- `motor.py video NOMBRE`: arma el video. `motor.py hoja NOMBRE`: hoja de contacto rápida. `qa.py`: revisa el terminado.

Las rutas apuntan a la carpeta de trabajo de la sesión (`S` en `motor.py`): hay que cambiarla y volver a bajar los crudos.

## Reglas del estilo
- La cara queda en pantalla casi siempre; lo gráfico entra debajo o detrás, no la tapa.
- Texto blanco, apretado, con brillo suave, sin caja. De 1 a 3 palabras por golpe.
- Una línea chica y una palabra gigante. Amarillo solo en lo que importa.
- "Ellos" en blanco y negro, "nosotros" en color.
- Fondo oscuro y desenfocado. Zoom seco en la palabra clave.
- Solo lo que se dijo en el video: nada de cifras ni testimonios inventados.
