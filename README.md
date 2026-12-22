# Enerfit · Propuesta de web

Prototipo de ImpactWere para un estudio de entrenamiento personal de Guadalajara. **No es la web oficial.** Web estática, sin servidor de aplicación, dependencias npm ni IA externa en el asistente. Abre `index.html` o sirve esta carpeta con cualquier servidor estático.

## Cómo cambiarla

- `index.html`: contenido, metadatos, política de seguridad (CSP) y enlaces de contacto. `privacidad.html` (privacidad, asistente y créditos) y `404.html` usan `css/legal.css`.
- `js/datos-gym.js`: datos compartidos por el sitio y el asistente. Al cambiar dirección o teléfono, actualiza también el HTML y su JSON-LD.
- `css/sitio.css`: diseño claro con luz de día (`DESIGN.md` explica la idea, los colores y las letras). `js/barra.js` es la portada (las manos que levantan la palabra) y `js/carga.js`, «Carga la barra»: preguntas, discos y mensaje de WhatsApp.
- `js/sitio.js`: enlaces de WhatsApp y mapa, menú móvil y cabecera sólida al bajar. `js/asistente.js`: respuestas locales por palabras clave; no guarda ni envía conversaciones ni hace reservas.
- `assets/img/`: seis imágenes generadas en uso, en WebP y menos de 250 KB. La procedencia se documenta en `assets/img/CREDITOS.md`. Si se cambia `estudio-luz.webp`, hay que ajustar en `js/carga.js` las medidas de la barra (`CENTRO`, `EJE`, `DENTRO`).
- `assets/marca/`: marca de texto y trazo SVG provisional. Sustituir por el logotipo autorizado del negocio.

Letras, imágenes y scripts se sirven desde la propia web; Google Maps y WhatsApp solo se abren al pulsarlos. El texto y el asistente funcionan localmente. Los enlaces de WhatsApp preparan una consulta según el servicio elegido. Solo el visitante puede enviarla. La valoración facilitada es «5,0 en Google · 21 reseñas», sin testimonios inventados. La propuesta lleva `noindex, nofollow`.

## Comprobaciones

Ejecuta `node pruebas/revisar.mjs . --todo` en la carpeta de la web. Revisa los enlaces, la información de contacto, las secciones, los controles del asistente, el aviso de demo y las seis fotos WebP. El tamaño se comprueba en el HTML y en el propio archivo.

`node pruebas/barra.mjs` abre la web en Chrome y usa la portada y «Carga la barra» con ratón, teclado, móvil, «menos movimiento» y sin JavaScript (21 comprobaciones; nunca envía nada).

En Chrome, revisa la portada a 320, 390, 768 y 1440 px. Abre y cierra el menú, entra en un servicio y comprueba el texto de WhatsApp sin enviarlo. En el chat, revisa que se lean las sugerencias y ambas burbujas al preguntar por precios, reservas y ubicación.

## Por confirmar con el negocio

Servicios exactos y formato de los grupos; horario y disponibilidad; precios y condiciones de la valoración; fotos reales y logotipo definitivo; redes sociales. Antes de publicar como web oficial: confirmar los datos, dominio y textos legales, actualizar la imagen Open Graph a una URL absoluta y retirar el aviso de prototipo y `noindex` solo con autorización.

## Pendiente de diseño

Sustituir las imágenes orientativas por material autorizado del estudio (la portada necesita una foto de manos en la barra, recortada).
