# Enerfit · Propuesta de web

Prototipo de ImpactWere para un estudio de entrenamiento personal de Guadalajara. **No es la web oficial.** Web estática, sin servidor de aplicación, dependencias npm ni IA externa en el asistente. Abre `index.html` o sirve esta carpeta con cualquier servidor estático.

## Cómo cambiarla

- `index.html`: contenido, metadatos, JSON-LD, mapa y enlaces de contacto.
- `js/datos-gym.js`: datos compartidos por el sitio y el asistente. Al cambiar dirección o teléfono, actualiza también el HTML y su JSON-LD.
- `css/sitio.css`: diseño oscuro y deportivo (tinta, turquesa de la marca y hueso; Archivo expandida para titulares y Manrope para texto), página continua con portada a pantalla completa, cinta de servicios, tarjetas con foto, método en 4 pasos, el estudio, valoración de Google y contacto con mapa; barra de llamar/WhatsApp en móvil. `css/chat.css`: ventana y burbuja del asistente.
- `js/sitio.js`: enlaces de WhatsApp y mapa, menú móvil y cabecera sólida al bajar. `js/asistente.js`: respuestas locales por palabras clave; no guarda ni envía conversaciones ni hace reservas.
- `assets/img/`: ocho fotos orientativas de dominio público (CC0, vía Openverse; autores en `assets/img/CREDITOS.md`) hasta tener las del estudio. Los encargos para generar unas propias están en `../PROMPTS-fotos.md`.
- `assets/marca/`: marca de texto y trazo SVG provisional. Sustituir por el logotipo autorizado del negocio.

Google Fonts y el mapa requieren conexión. El texto y el asistente funcionan localmente. Los enlaces a WhatsApp abren el mensaje «Hola, quiero información sobre el entrenamiento en Enerfit»; no lo envían automáticamente. La valoración facilitada es «5,0 en Google · 21 reseñas», sin testimonios inventados. La propuesta lleva `noindex, nofollow`.

## Por confirmar con el negocio

Servicios exactos y formato de los grupos; horario y disponibilidad; precios y condiciones de la valoración; fotos reales y logotipo definitivo; redes sociales. Antes de publicar como web oficial: confirmar los datos, dominio y textos legales, actualizar la imagen Open Graph a una URL absoluta y retirar el aviso de prototipo y `noindex` solo con autorización.

## Pendiente de diseño

Las fotos son provisionales (CC0, al aire libre). El siguiente paso es cambiarlas por fotos del estudio (o generadas de un estudio interior, encargo en `../Imágenes/gpt/fotos/ENCARGO.md`) y añadir un vídeo en bucle de fondo en la portada y en «El estudio».
