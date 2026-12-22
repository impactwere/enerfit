// La portada, la foto que cambia con cada objetivo y «Carga la barra», con ratón, teclado, móvil, «menos movimiento» y sin JavaScript. Nunca envía nada.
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
const hasta = async (p, f, n = 40) => { for (let i = 0; i < n; i++) { if (await p.evaluate(f)) return true; await ms(150); } return false; };
try {
  let p = await abre(1280, 860);
  await ms(1500);
  const capas = await p.evaluate(() => { const c = (s) => document.querySelector(s).getBoundingClientRect(), f = c('.portada-foto'), g = c('.portada-gente'), z = (s) => +getComputedStyle(document.querySelector(s)).zIndex; return { iguales: ['x', 'y', 'width', 'height'].every((k) => Math.abs(f[k] - g[k]) < 0.6), orden: z('.portada h1') < z('.portada-gente'), pos: getComputedStyle(document.querySelector('.portada-foto')).objectPosition === getComputedStyle(document.querySelector('.portada-gente')).objectPosition }; });
  ok(capas.iguales && capas.pos && capas.orden, 'las personas recortadas calzan con la foto y van delante de la palabra', capas);
  ok((await p.$eval('h1', (e) => e.textContent.replace(/\s+/g, ' ').trim())) === 'Gana fuerza. Repetición a repetición.', 'el titular se lee entero');
  const vistas = []; for (let i = 0; i < 4; i++) { await p.evaluate((k) => document.querySelectorAll('.meta')[k].scrollIntoView({ behavior: 'instant', block: 'center' }), i); await ms(350); vistas.push(await p.evaluate(() => [...document.querySelectorAll('.meta')].findIndex((m) => m.classList.contains('activa')) + ':' + document.querySelectorAll('#metasFoto .ver').length)); }
  ok(vistas.join() === '0:1,1:2,2:3,3:4', 'la foto fija cambia con el objetivo que lees', vistas);
  // cargador, solo con teclado
  await p.evaluate(() => document.querySelector('.opcion').focus()); const kg = [];
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Enter'); await hasta(p, (() => document.activeElement.id === 'cargaPregunta')); await ms(820); kg.push(await p.$eval('#kilos', (e) => e.textContent)); if (i < 3) await p.keyboard.press('Tab'); }
  ok(await p.evaluate(() => +document.querySelector('#discos path').getAttribute('d').match(/^M445 ([\d.]+)/)[1]) > 255, 'la barra se dobla con el peso'); ok(kg.join() === '70,110,140,160', 'cada respuesta suma sus dos discos', kg); ok((await p.$$('.disco')).length === 8, 'hay cuatro discos por lado');
  const enlace = new URL(await p.$eval('#cargaPanel a', (a) => a.href)), texto = enlace.searchParams.get('text');
  ok(enlace.origin + enlace.pathname === 'https://wa.me/34624426058' && texto === 'Hola, quiero perder grasa y entrenar a solas con un entrenador, un día a la semana. Empiezo de cero. ¿Cómo es la primera valoración y qué precio tiene?', 'el mensaje de WhatsApp dice lo elegido', texto);
  await p.evaluate(() => document.querySelector('.carga-pie button').click()); await ms(800); ok((await p.$$('.disco')).length === 6 && (await p.$eval('#kilos', (e) => e.textContent)) === '140', 'quitar el último disco vuelve a su pregunta');
  await p.evaluate(() => document.querySelector('[data-carga="con:1"]').click()); await ms(1300); ok(await p.$$eval('.disco-t', (t) => t.some((x) => x.textContent === 'En grupo') && t.length === 6), '«Quiero entrenar en grupo» cambia esa respuesta sin duplicar discos');
  await p.evaluate(() => document.querySelector('#metodo').scrollIntoView({ behavior: 'instant', block: 'end' })); await ms(300); ok(await p.$$eval('#pasos .llega', (l) => l.length) >= 2, 'el disco rueda y enciende los pasos');
  // todas las combinaciones escriben una frase completa
  const raras = await p.evaluate(() => { const malas = []; let n = 0; const pulsa = (i) => { const o = document.querySelectorAll('.opcion'); if (!o[i]) return false; o[i].click(); return true; }, quita = () => document.querySelector('.carga-pie button').click(); while (document.querySelector('.carga-pie button')) quita();
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 4; c++) for (let d = 0; d < 3; d++) { pulsa(a); pulsa(b); pulsa(c); pulsa(d); const t = document.querySelector('.mensaje').textContent; n++; if (/undefined|\s\s|\.\./.test(t) || !t.startsWith('Hola, quiero ')) malas.push(t); quita(); quita(); quita(); quita(); } return { n, malas }; });
  ok(raras.n === 144 && !raras.malas.length, 'las 144 combinaciones se leen bien', raras); await p.close();
  p = await abre(390, 844, { movil: true }); await ms(1500); ok(await p.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.fuerza')); const x = r.getBoundingClientRect(); return x.right <= innerWidth - 10 && x.width > innerWidth * 0.8; }), 'en el móvil FUERZA va de lado a lado sin salirse');
  ok(await p.$$eval('.meta img', (l) => l.every((i) => i.getBoundingClientRect().width > 300)) && await p.$eval('#metasFoto', (e) => getComputedStyle(e).display === 'none'), 'en el móvil cada objetivo lleva su foto'); await p.evaluate(() => document.querySelector('.opcion').click()); await ms(900);
  ok(await p.evaluate(() => { const k = document.querySelector('.kilos').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(document.querySelector('.kilos')); return [...document.querySelectorAll('.disco')].filter((d) => d.getBoundingClientRect().right > 0).every((d) => d.getBoundingClientRect().left > r.getBoundingClientRect().right - 2); }), 'los kilos no pisan los discos');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento lateral');
  await p.evaluate(() => document.getElementById('menuBoton').click()); await ms(400); ok(await p.$eval('#menu', (e) => getComputedStyle(e).visibility === 'visible'), 'el menú del móvil se abre'); await p.close();
  p = await abre(1280, 860, { quieto: true }); await ms(300); ok(await p.evaluate(() => !document.getAnimations().length), 'con «menos movimiento» no se mueve nada'); await p.evaluate(() => document.querySelector('.opcion').click()); ok(await p.$eval('#kilos', (e) => e.textContent) === '70', '…y la barra se carga igual'); await p.close();
  p = await abre(1280, 860, { sinJs: true }); ok(await p.$eval('#cargaPanel a', (a) => a.href).then((h) => h.startsWith('https://wa.me/')), 'sin JavaScript queda un enlace directo a WhatsApp'); await p.close();
  ok(!errores.length, 'sin errores en la consola', errores.slice(0, 3));
} finally { await nav.close().catch(() => {}); srv.close(); }
console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
