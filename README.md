# Enerfit · Propuesta de web

Prototipo de ImpactWere para un estudio de entrenamiento personal de Guadalajara. **No es la web oficial.** Web estática, sin servidor de aplicación, dependencias npm ni IA externa en el asistente. Abre `index.html` o sirve esta carpeta con cualquier servidor estático.

## Cómo cambiarla

- `index.html`: contenido, metadatos, JSON-LD, mapa y enlaces de contacto.
- `js/datos-gym.js`: datos compartidos por el sitio y el asistente. Al cambiar dirección o teléfono, actualiza también el HTML y su JSON-LD.
- `css/sitio.css`: colores, tipografía Sora, pantallas y animaciones. `css/chat.css`: ventana y burbuja del asistente.
- `js/sitio.js`: navegación y animaciones. `js/asistente.js`: respuestas locales por palabras clave; no guarda ni envía conversaciones ni hace reservas.
- `assets/img/`: ocho fotos orientativas de dominio público (CC0, vía Openverse; autores en `assets/img/CREDITOS.md`) hasta tener las del estudio. Los encargos para generar unas propias están en `../PROMPTS-fotos.md`.
- `assets/marca/`: marca de texto y trazo SVG provisional. Sustituir por el logotipo autorizado del negocio.

Google Fonts y el mapa requieren conexión. El texto y el asistente funcionan localmente. Los enlaces a WhatsApp abren el mensaje «Hola, quiero información sobre el entrenamiento en Enerfit»; no lo envían automáticamente. La valoración facilitada es «5,0 en Google · 21 reseñas», sin testimonios inventados. La propuesta lleva `noindex, nofollow`.

## Por confirmar con el negocio

Servicios exactos y formato de los grupos; horario y disponibilidad; precios y condiciones de la valoración; fotos reales y logotipo definitivo; redes sociales. Antes de publicar como web oficial: confirmar los datos, dominio y textos legales, actualizar la imagen Open Graph a una URL absoluta y retirar el aviso de prototipo y `noindex` solo con autorización.
