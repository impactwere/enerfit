// Revisión estática de una web de páginas sueltas (sin navegador y sin dependencias).
//   node pruebas/revisar.mjs [carpeta de la web] [--todo]
// Mira cada .html de la raíz: enlaces y archivos que no existen, anclas rotas, ids repetidos, imágenes sin texto
// alternativo o sin medidas, títulos y descripciones, orden de los encabezados, botones y campos sin nombre,
// enlaces que abren pestaña sin rel, y el peso de lo que carga cada página. Sale con código 1 si hay fallos.
// Reglas propias de la demo de Enerfit. No necesita red, navegador ni dependencias.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const RAIZ = path.resolve(args.find((a) => !a.startsWith('--')) || '.');
const TODO = args.includes('--todo');
// frases que esta web no puede decir (promesas que no cumplimos, datos de clientes, restos de plantilla)
const PROHIBIDO = [/San Roque|Kebab|MentaCanela/i, /reserva confirmada|valoración gratuita|resultados garantizados/i, /lorem ipsum/i, /\bTODO\b/, /\bWAF\b/, /\b2FA\b/, /doble factor/i, /PayPal/i, /inicia sesión con Google/i, /undefined|NaN(?![a-z])/];
const PESO_MAX = { html: 60e3, img: 250e3, js: 200e3, css: 140e3, glb: 1200e3 };

const paginas = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html')).sort();
const cache = new Map();
const lee = (f) => { if (!cache.has(f)) cache.set(f, fs.readFileSync(path.join(RAIZ, f), 'utf8')); return cache.get(f); };
const sinComentarios = (h) => h.replace(/<!--[\s\S]*?-->/g, '');
const sinCodigo = (h) => h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<template[\s\S]*?<\/template>/gi, '');
const atributo = (etq, nombre) => { const m = etq.match(new RegExp(`\\s${nombre}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')); return m ? (m[2] ?? m[3]) : null; };
const tiene = (etq, nombre) => new RegExp(`\\s${nombre}(\\s|=|>|/)`, 'i').test(etq);
const etiquetas = (h, nombre) => h.match(new RegExp(`<${nombre}(\\s[^>]*)?>`, 'gi')) || [];
const texto = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const ids = (f) => new Set([...sinComentarios(lee(f)).matchAll(/\sid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]));

let fallos = 0, avisos = 0;
const informe = [];
const mal = (pag, t) => { fallos++; informe.push(`✗ ${pag}: ${t}`); };
const ojo = (pag, t) => { avisos++; informe.push(`· ${pag}: ${t}`); };

if (!paginas.includes('index.html')) mal('index.html', 'falta la portada');

// Compara las medidas del archivo real con el espacio que reserva la página.
// VP8 almacena las medidas en 14 bits, VP8L y VP8X guardan cada medida menos uno.
function medidasWebP(b) {
  if (b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' ||
      b.readUInt32LE(4) + 8 !== b.length || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  switch (b.toString('ascii', 12, 16)) {
    case 'VP8 ': return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    case 'VP8X': return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    case 'VP8L': {
      const bits = b.readUInt32LE(21);
      return [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
    }
    default: return null;
  }
}

function revisaEnerfit(pag, cuerpo, noindex) {
  if (!noindex || !/no es la web oficial/i.test(texto(cuerpo))) mal(pag, 'la propuesta debe ser noindex y avisar de que no es oficial');
  const destinos = ids(pag);
  for (const id of ['menu', 'menuBoton', 'inicio', 'carga', 'cargaPanel', 'discos', 'kilos', 'entrenamiento', 'metodo', 'metasFoto', 'estudio', 'opiniones', 'contacto', 'chat', 'chatFlotante', 'chatCerrar', 'chatForm', 'chatTexto', 'chatMsgs', 'chatAviso']) {
    if (!destinos.has(id)) mal(pag, 'falta #' + id);
  }
  for (const e of etiquetas(cuerpo, 'button')) {
    const destino = atributo(e, 'aria-controls');
    if (destino && !destinos.has(destino)) mal(pag, 'botón sin destino #' + destino);
  }
  const enlaces = etiquetas(cuerpo, 'a');
  const datos = lee('js/datos-gym.js');
  const telefono = datos.match(/telefonoEnlace:\s*['"]tel:\+(\d+)['"]/)?.[1];
  if (!telefono || !enlaces.some((a) => atributo(a, 'href') === 'tel:+' + telefono)) mal(pag, 'falta el teléfono de datos-gym.js');
  for (const tipo of ['data-mapa', 'data-whatsapp']) {
    const links = enlaces.filter((a) => tiene(a, tipo));
    if (!links.length) mal(pag, 'sin enlaces ' + tipo);
    for (const link of links) {
      const url = (atributo(link, 'href') || '').replaceAll('&amp;', '&');
      const correcta = tipo === 'data-mapa' ? datos.includes("'" + url + "'") && url.startsWith('https://www.google.com/maps/') : url.split('?')[0] === 'https://wa.me/' + telefono;
      if (!correcta) mal(pag, 'revisa ' + tipo + ' en ' + url);
    }
  }
  // «Quiero entrenar en grupo» y parecidos dejan puesta esa respuesta: tiene que existir en js/carga.js
  const carga = lee('js/carga.js');
  for (const e of enlaces.filter((x) => tiene(x, 'data-carga'))) if (!carga.includes("id: '" + atributo(e, 'data-carga').split(':')[0] + "'")) mal(pag, 'data-carga sin pregunta: ' + atributo(e, 'data-carga'));
  // fotos: cada una con sus medidas reales y ligera. Las del bloque aria-hidden de «¿Qué quieres conseguir?»
  // y el recorte de la portada repiten una foto que ya está descrita: alt vacío. Solo la portada se carga la primera.
  const FOTOS = { portada: 'foto', 'portada-gente': 'adorno', personal: 'foto', grupo: 'foto', valoracion: 'foto', fuerza: 'foto', estudio: 'foto' }, PRIMERAS = ['portada', 'portada-gente'], repetida = (e) => atributo(e, 'alt') === '';
  const fotos = etiquetas(cuerpo, 'img'), usadas = new Set(fotos.map((e) => atributo(e, 'src')));
  for (const nombre in FOTOS) if (!usadas.has('assets/img/' + nombre + '.webp')) mal(pag, 'falta la foto de ' + nombre);
  for (const nombre in FOTOS) if (FOTOS[nombre] === 'foto' && !fotos.some((e) => atributo(e, 'src') === 'assets/img/' + nombre + '.webp' && atributo(e, 'alt')?.trim())) mal(pag, 'nadie describe la foto de ' + nombre);
  for (const e of fotos) {
    const src = atributo(e, 'src') || '', nombre = src.match(/^assets\/img\/([\w-]+)\.webp$/)?.[1];
    if (!nombre || !FOTOS[nombre]) { mal(pag, 'foto que no está en la lista o sin convertir a WebP: ' + src); continue; }
    const primera = PRIMERAS.includes(nombre);
    if (FOTOS[nombre] === 'adorno' && !repetida(e)) mal(pag, src + ' es de adorno: alt vacío');
    if (primera ? atributo(e, 'loading') === 'lazy' : atributo(e, 'loading') !== 'lazy') mal(pag, 'revisa la prioridad de ' + src);
    const ruta = path.join(RAIZ, src);
    if (!fs.existsSync(ruta) || !fs.statSync(ruta).isFile()) { mal(pag, src + ' no existe'); continue; }
    if (fs.statSync(ruta).size >= PESO_MAX.img) mal(pag, src + ' debe pesar menos de 250 KB');
    const medidas = medidasWebP(fs.readFileSync(ruta));
    if (!medidas || medidas.join() !== atributo(e, 'width') + ',' + atributo(e, 'height')) mal(pag, src + ': las medidas del HTML no son las del archivo (' + medidas + ')');
  }
}

const pesos = [];
for (const pag of paginas) {
  const bruto = lee(pag), h = sinComentarios(bruto), cuerpo = sinCodigo(h);
  const cabeza = (h.match(/<head[\s\S]*?<\/head>/i) || [''])[0];

  // ---- cabecera del documento
  if (!/<html[^>]*\slang=/i.test(h)) mal(pag, 'falta lang en <html>');
  const titulo = texto((cabeza.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1]);
  if (!titulo) mal(pag, 'sin <title>'); else if (titulo.length > 65) ojo(pag, `título de ${titulo.length} caracteres (Google corta sobre 60)`);
  const desc = etiquetas(cabeza, 'meta').map((m) => (atributo(m, 'name') === 'description' ? atributo(m, 'content') : null)).find(Boolean);
  const noindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(cabeza);
  if (pag === 'index.html' && fs.existsSync(path.join(RAIZ, 'js/datos-gym.js'))) revisaEnerfit(pag, cuerpo, noindex);
  else if (pag === 'index.html') mal(pag, 'no se encuentran los datos del estudio');
  if (!noindex) {
    if (!desc) mal(pag, 'sin meta description'); else if (desc.length < 70 || desc.length > 165) ojo(pag, `descripción de ${desc.length} caracteres (lo cómodo: 70 a 160)`);
    if (!/<link[^>]+rel=["']canonical["']/i.test(cabeza)) ojo(pag, 'sin <link rel="canonical">');
    for (const og of ['og:title', 'og:description', 'og:image']) if (!new RegExp(`property=["']${og}["']`, 'i').test(cabeza)) ojo(pag, `sin ${og}`);
  }
  if (!/<meta[^>]+name=["']viewport["']/i.test(cabeza)) mal(pag, 'sin meta viewport');

  // ---- datos estructurados: tienen que ser JSON válido
  for (const m of h.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { JSON.parse(m[1]); } catch (e) { mal(pag, `datos estructurados (JSON-LD) mal escritos: ${e.message}`); } }

  // ---- ids repetidos
  const vistos = new Map();
  for (const m of h.matchAll(/\sid\s*=\s*["']([^"']+)["']/g)) vistos.set(m[1], (vistos.get(m[1]) || 0) + 1);
  for (const [id, n] of vistos) if (n > 1) mal(pag, `id «${id}» repetido ${n} veces`);

  // ---- enlaces, archivos y anclas
  const locales = new Set();
  const revisa = (url, de) => {
    if (!url || /^(https?:|mailto:|tel:|data:|blob:|javascript:|\/\/)/i.test(url)) return;
    const [ruta0, ancla] = url.split('#'); const ruta = ruta0.split('?')[0];
    const destino = ruta === '' ? pag : path.posix.normalize(ruta.replace(/^\//, ''));
    const enDisco = path.join(RAIZ, destino);
    if (!fs.existsSync(enDisco)) return mal(pag, `${de} apunta a «${url}», que no existe`);
    if (fs.statSync(enDisco).isDirectory()) { if (!fs.existsSync(path.join(enDisco, 'index.html'))) mal(pag, `${de} apunta a la carpeta «${url}», sin index.html`); return; }
    locales.add(destino);
    if (ancla && destino.endsWith('.html') && !ids(destino).has(decodeURIComponent(ancla))) mal(pag, `${de} apunta a «${url}»: esa ancla no existe`);
  };
  for (const a of etiquetas(h, 'a')) {
    const href = atributo(a, 'href');
    if (href === null) { if (!tiene(a, 'role')) ojo(pag, `enlace sin href: ${a.slice(0, 70)}`); continue; }
    if (href === '#' || href === '') mal(pag, `enlace vacío: ${a.slice(0, 70)}`);
    revisa(href, 'un enlace');
    if (atributo(a, 'target') === '_blank' && !/noopener/.test(atributo(a, 'rel') || '')) mal(pag, `enlace a pestaña nueva sin rel="noopener": ${href}`);
  }
  for (const n of ['img', 'script', 'source', 'video', 'audio', 'iframe']) for (const e of etiquetas(h, n)) { revisa(atributo(e, 'src'), `<${n}>`); if (n === 'video') revisa(atributo(e, 'poster'), 'el póster de un vídeo'); }
  for (const l of etiquetas(h, 'link')) revisa(atributo(l, 'href'), '<link>');
  for (const e of h.matchAll(/\sdata-(?:3d|src|poster|video)\s*=\s*["']([^"']+)["']/g)) revisa(e[1], 'un data-…');
  for (const e of h.matchAll(/srcset\s*=\s*["']([^"']+)["']/g)) for (const trozo of e[1].split(',')) revisa(trozo.trim().split(/\s+/)[0], 'un srcset');

  // ---- imágenes
  for (const img of etiquetas(cuerpo, 'img')) {
    const src = atributo(img, 'src') || '';
    if (atributo(img, 'alt') === null) mal(pag, `imagen sin alt: ${src}`);
    if (!tiene(img, 'width') || !tiene(img, 'height')) ojo(pag, `imagen sin width/height (la página salta al cargar): ${src}`);
  }

  // ---- encabezados
  const hs = [...cuerpo.matchAll(/<h([1-6])[\s>][\s\S]*?<\/h\1>/gi)].map((m) => ({ n: +m[1], t: texto(m[0]) }));
  const h1 = hs.filter((x) => x.n === 1);
  if (h1.length !== 1) mal(pag, `tiene ${h1.length} <h1> (debe ser uno)`);
  hs.reduce((antes, x) => { if (antes && x.n > antes + 1) ojo(pag, `salta de h${antes} a h${x.n}: «${x.t.slice(0, 40)}»`); return x.n; }, 0);
  for (const x of hs) if (!x.t) mal(pag, `encabezado h${x.n} vacío`);

  // ---- botones y campos sin nombre
  for (const m of cuerpo.matchAll(/<button(\s[^>]*)?>([\s\S]*?)<\/button>/gi)) {
    const et = m[0].slice(0, m[0].indexOf('>') + 1);
    if (!texto(m[2]) && !atributo(et, 'aria-label') && !atributo(et, 'aria-labelledby') && !atributo(et, 'title')) mal(pag, `botón sin nombre: ${et.slice(0, 80)}`);
    if (!tiene(et, 'type') && /<form/i.test(cuerpo)) ojo(pag, `botón sin type (dentro de un formulario envía): ${et.slice(0, 60)}`);
  }
  for (const m of cuerpo.matchAll(/<a(\s[^>]*)?>([\s\S]*?)<\/a>/gi)) {
    const et = m[0].slice(0, m[0].indexOf('>') + 1);
    if (!texto(m[2]) && !atributo(et, 'aria-label') && !/<img[^>]+alt=["'][^"']+/i.test(m[2])) mal(pag, `enlace sin nombre: ${et.slice(0, 80)}`);
  }
  const etiquetados = new Set([...cuerpo.matchAll(/<label[^>]*\sfor=["']([^"']+)/gi)].map((m) => m[1]));
  const dentroDeLabel = [...cuerpo.matchAll(/<label[\s\S]*?<\/label>/gi)].map((m) => m[0]).join(' ');
  for (const c of [...etiquetas(cuerpo, 'input'), ...etiquetas(cuerpo, 'select'), ...etiquetas(cuerpo, 'textarea')]) {
    const tipo = atributo(c, 'type') || 'text'; if (['hidden', 'submit', 'button'].includes(tipo)) continue;
    if (atributo(c, 'aria-hidden') === 'true' || atributo(c, 'tabindex') === '-1') continue;   // campo trampa contra robots
    const id = atributo(c, 'id');
    if (!(id && etiquetados.has(id)) && !atributo(c, 'aria-label') && !atributo(c, 'aria-labelledby') && !dentroDeLabel.includes(c)) mal(pag, `campo sin etiqueta: ${c.slice(0, 80)}`);
  }

  // ---- textos que no deben salir
  const visible = texto(cuerpo);
  for (const r of PROHIBIDO) { const m = visible.match(r); if (m) mal(pag, `aparece «${m[0]}» en el texto: …${visible.slice(Math.max(0, m.index - 30), m.index + 40)}…`); }

  // ---- pesos
  let total = Buffer.byteLength(bruto); const gordos = [];
  if (total > PESO_MAX.html) ojo(pag, `el HTML pesa ${(total / 1e3).toFixed(0)} KB`);
  for (const f of locales) {
    if (f.endsWith('.html')) continue;
    const b = fs.statSync(path.join(RAIZ, f)).size, ext = path.extname(f).slice(1).toLowerCase();
    const tipo = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'gif', 'svg'].includes(ext) ? 'img' : ext;
    if (['mp4', 'webm'].includes(ext)) continue;   // los vídeos se cargan a demanda
    total += b; if (PESO_MAX[tipo] && b > PESO_MAX[tipo]) gordos.push(`${f} ${(b / 1e3).toFixed(0)} KB`);
  }
  for (const g of gordos) ojo(pag, `archivo pesado: ${g}`);
  pesos.push([pag, total]);
}

// ---- el JavaScript propio tiene que estar bien escrito (un fallo de sintaxis apaga el archivo entero)
for (const carpeta of ['js', 'pruebas']) {
  if (!fs.existsSync(path.join(RAIZ, carpeta))) continue;
  for (const f of fs.readdirSync(path.join(RAIZ, carpeta)).filter((x) => /\.(m?js|cjs)$/.test(x))) {
    const r = spawnSync(process.execPath, ['--check', path.join(RAIZ, carpeta, f)], { encoding: 'utf8' });
    if (r.status !== 0) mal(`${carpeta}/${f}`, `JavaScript mal escrito: ${(r.stderr || '').split(/\r?\n/).filter((l) => /Error/.test(l))[0] || 'no pasa node --check'}`);
  }
}

// ---- páginas a las que no llega nadie
const enlazadas = new Set(['index.html', '404.html']);
for (const pag of paginas) for (const m of sinComentarios(lee(pag)).matchAll(/href=["']([^"'#?]+\.html)/g)) enlazadas.add(path.posix.normalize(m[1]));
for (const pag of paginas) if (!enlazadas.has(pag)) ojo(pag, 'ninguna otra página enlaza a esta');

// ---- mapa del sitio
const mapa = path.join(RAIZ, 'sitemap.xml');
if (fs.existsSync(mapa)) {
  const x = fs.readFileSync(mapa, 'utf8');
  for (const pag of paginas) {
    if (pag === '404.html' || /noindex/i.test(lee(pag))) continue;
    const nombre = pag === 'index.html' ? '/<' : `/${pag}<`;
    if (!x.includes(nombre)) ojo(pag, 'no está en sitemap.xml');
  }
} else if (paginas.some((f) => !/noindex/i.test(lee(f)))) ojo('sitemap.xml', 'no existe');

const ver = TODO ? informe : informe.filter((l) => l.startsWith('✗'));
console.log(ver.join('\n') || 'Sin fallos.');
console.log(`\n${paginas.length} páginas · ${fallos} fallos · ${avisos} avisos${TODO ? '' : ' (--todo los enseña)'}`);
console.log(pesos.map(([p, b]) => `${p.replace('.html', '')} ${(b / 1e3).toFixed(0)} KB`).join(' · '));
process.exit(fallos ? 1 : 0);
