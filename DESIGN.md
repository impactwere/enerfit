# Enerfit · «La barra»

**Idea:** en un estudio de entrenamiento lo que convence es notar el peso con alguien al lado. La web se maneja como una barra: se levanta y se carga.

## Referencias miradas
- `rapha`: foto real a sangre y texto mínimo encima. De ahí, la portada sin panel ni degradado oscuro.
- `equinox`: el titular es la imagen. De ahí, FUERZA de lado a lado (sin su fondo negro, que es el tópico del sector).
- `nothing`: un solo objeto que responde. De ahí, que lo interactivo sea la propia barra y no un botón decorado.

## Sistema
| Papel | Valor |
|---|---|
| Pared (portada y pasos) | `#ECEBE8` |
| Tiza (fondo general) | `#F8F8F6` |
| Tinta (texto, contacto y pie) | `#12171A` |
| Gris de texto | `#4E595E` |
| Turquesa de la marca (cintas, logo) | `#0E9AA7` |
| Acción (el botón principal) | `#08707B` |

Rojo, azul, amarillo y verde **solo** en los discos: son los colores de 25, 20, 15 y 10 kg de la halterofilia.
Letras: Archivo variable (anchura de 62 a 125) para titulares y Manrope para texto. Radios: 10 px (fotos y botones) y 8 px (opciones).

## Gestos de firma
1. **La portada pesa.** `js/barra.js` simula un muelle para la barra, seis péndulos con cinta para FUERZA y saltos para GANA. Mantener pulsado sube; soltar cuenta una repetición. En el móvil las letras son más altas y estrechas para que la palabra siga ocupando todo el ancho.
2. **Carga la barra.** `js/carga.js` pone un disco por respuesta en la barra de la foto y escribe el mensaje de WhatsApp. Las preguntas van dentro del rack.
3. **El disco rueda** por el suelo al bajar y enciende cada paso de «¿Por dónde empiezo?». Gira lo que tiene que girar para la distancia que recorre.

## Movimiento
Todo responde a la persona (pulsar, elegir, bajar la página). No hay nada en bucle: cuando la barra se para, el cálculo se apaga. Con «reducir movimiento» no se mueve nada y todo sigue funcionando.

## Lo que no se hace
Fondo negro con neón, antetítulos en mayúsculas, rejilla de tarjetas iguales, cinta de texto en bucle, flechas ↗, personas musculadas posando ni frases de motivación.
