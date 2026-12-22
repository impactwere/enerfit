// La portada que se levanta y «Carga la barra», con ratón, teclado, móvil, «menos movimiento» y sin JavaScript. Nunca envía nada.
// node pruebas/barra.mjs   (sirve la carpeta él solo; CHROME=<chrome.exe> si no está en su sitio)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const req = createRequire(import.meta.url); let pup;
try { pup = req('puppeteer-core'); } catch { const g = execSync('npm root -g').toString().trim(); try { pup = req(`${g}/puppeteer-core`); } catch { pup = req(`${g}/hyperframes/node_modules/puppeteer-core`); } }
const TIPO = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(process.cwd(), decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(f).slice(1)] || 'text/plain' }); r.end(e ? '' : b); }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URLWEB = `http://127.0.0.1:${srv.address().port}/`, ms = (t) => new Promise((r) => setTimeout(r, t));
const nav = await (pup.default || pup).launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
let mal = 0; const ok = (b, t, d = '') => { if (!b) mal++; console.log(`  ${b ? '✓' : '✗'} ${t}${b ? '' : ' → ' + JSON.stringify(d)}`); };
const errores = []; const abre = async (w, h, o = {}) => { const p = await nav.newPage(); p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && errores.push(m.text())); if (o.quieto) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); if (o.sinJs) await p.setJavaScriptEnabled(false); await p.setViewport({ width: w, height: h, isMobile: !!o.movil, hasTouch: !!o.movil }); await p.goto(URLWEB, { waitUntil: 'load' }); return p; };
const estado = (p) => p.evaluate(() => enerfitBarra.estado()), hasta = async (p, f, n = 40) => { for (let i = 0; i < n; i++) { if (await p.evaluate(f)) return true; await ms(150); } return false; };
try {
  let p = await abre(1280, 860);
  ok(await hasta(p, () => document.documentElement.classList.contains('barra-lista') && Math.abs(enerfitBarra.estado().y) < 0.5), 'la barra baja y se queda en su sitio', await estado(p));
  await p.mouse.move(640, 260); await p.mouse.down(); await ms(700); const arriba = await estado(p); await p.mouse.up(); await ms(350);
  ok(arriba.y < -35, 'mantener pulsado sube la barra', arriba); ok((await estado(p)).reps === 1, 'soltar cuenta una repetición');
  ok(arriba.max < 0.35, 'las letras se balancean sin volverse locas', arriba.max);
  await p.focus('#repite'); await p.keyboard.press('Enter'); await ms(1100); ok((await estado(p)).reps === 2 && (await p.$eval('#cuenta', (e) => e.textContent)) === 'Dos.', 'el botón hace una repetición con el teclado', await estado(p));
  ok(await hasta(p, () => !enerfitBarra.estado().vivo, 100), 'cuando se para, el cálculo se apaga');
  ok(await p.$eval('h1', (e) => e.getAttribute('aria-label')) === 'Gana fuerza', 'el titular se lee entero');
  // cargador, solo con teclado
  await p.evaluate(() => document.querySelector('.opcion').focus()); const kg = [];
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Enter'); await hasta(p, (() => document.activeElement.id === 'cargaPregunta')); await ms(820); kg.push(await p.$eval('#kilos', (e) => e.textContent)); if (i < 3) await p.keyboard.press('Tab'); }
  ok(kg.join() === '70,110,140,160', 'cada respuesta suma sus dos discos', kg); ok((await p.$$('.disco')).length === 8, 'hay cuatro discos por lado');
  const enlace = new URL(await p.$eval('#cargaPanel a', (a) => a.href)), texto = enlace.searchParams.get('text');
  ok(enlace.origin + enlace.pathname === 'https://wa.me/34624426058' && texto === 'Hola, quiero perder grasa y entrenar a solas con un entrenador, un día a la semana. Empiezo de cero. ¿Cómo es la primera valoración y qué precio tiene?', 'el mensaje de WhatsApp dice lo elegido', texto);
  await p.evaluate(() => document.querySelector('.carga-pie button').click()); await ms(800); ok((await p.$$('.disco')).length === 6 && (await p.$eval('#kilos', (e) => e.textContent)) === '140', 'quitar el último disco vuelve a su pregunta');
  await p.evaluate(() => document.querySelector('[data-carga="con:1"]').click()); await ms(1300); ok(await p.$$eval('.disco-t', (t) => t.some((x) => x.textContent === 'En grupo') && t.length === 6), '«Quiero entrenar en grupo» cambia esa respuesta sin duplicar discos');
  await p.evaluate(() => document.querySelector('#metodo').scrollIntoView({ behavior: 'instant', block: 'end' })); await ms(300); ok(await p.$$eval('#pasos .llega', (l) => l.length) >= 2, 'el disco rueda y enciende los pasos');
  // todas las combinaciones escriben una frase completa
  const raras = await p.evaluate(() => { const malas = []; let n = 0; const pulsa = (i) => { const o = document.querySelectorAll('.opcion'); if (!o[i]) return false; o[i].click(); return true; }, quita = () => document.querySelector('.carga-pie button').click(); while (document.querySelector('.carga-pie button')) quita();
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 4; c++) for (let d = 0; d < 3; d++) { pulsa(a); pulsa(b); pulsa(c); pulsa(d); const t = document.querySelector('.mensaje').textContent; n++; if (/undefined|\s\s|\.\./.test(t) || !t.startsWith('Hola, quiero ')) malas.push(t); quita(); quita(); quita(); quita(); } return { n, malas }; });
  ok(raras.n === 144 && !raras.malas.length, 'las 144 combinaciones se leen bien', raras); await p.close();
  p = await abre(390, 844, { movil: true }); await hasta(p, () => Math.abs(enerfitBarra.estado().y) < 0.5); await p.touchscreen.touchStart(195, 240); await ms(600); const m = await estado(p); await p.touchscreen.touchEnd(); await ms(300);
  ok(m.y < -18 && (await estado(p)).reps === 1, 'en el móvil se levanta con el dedo', m); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento lateral');
  await p.evaluate(() => document.getElementById('menuBoton').click()); await ms(400); ok(await p.$eval('#menu', (e) => getComputedStyle(e).visibility === 'visible'), 'el menú del móvil se abre'); await p.close();
  p = await abre(1280, 860, { quieto: true }); await ms(500); const antes = await p.$eval('#levanta', (e) => e.getBoundingClientRect().top); await p.mouse.move(640, 260); await p.mouse.down(); await ms(400); await p.mouse.up();
  ok(await p.$eval('#levanta', (e) => e.getBoundingClientRect().top) === antes, 'con «menos movimiento» la portada no se mueve'); await p.evaluate(() => document.querySelector('.opcion').click()); ok(await p.$eval('#kilos', (e) => e.textContent) === '70', '…y la barra se carga igual'); await p.close();
  p = await abre(1280, 860, { sinJs: true }); ok(await p.$eval('#cargaPanel a', (a) => a.href).then((h) => h.startsWith('https://wa.me/')), 'sin JavaScript queda un enlace directo a WhatsApp'); await p.close();
  ok(!errores.length, 'sin errores en la consola', errores.slice(0, 3));
} finally { await nav.close().catch(() => {}); srv.close(); }
console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
