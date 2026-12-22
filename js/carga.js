/* «Carga la barra»: cada respuesta pone un disco por lado en la barra (SVG propio) y una frase en el mensaje de WhatsApp.
   No se guarda ni se envía nada: el mensaje solo sale si la persona pulsa el botón y lo manda desde su WhatsApp. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const panel = $('cargaPanel'), svg = $('discos'), kilos = $('kilos'); if (!panel || !svg) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), NS = 'http://www.w3.org/2000/svg';
  // colores y grosores de los discos olímpicos de 25, 20, 15 y 10 kg
  const PREGUNTAS = [
    { id: 'meta', texto: '¿Qué quieres conseguir?', kg: 25, ancho: 94, color: ['#C24A40', '#A93028', '#6F1C16'], letra: '#fff', opciones: [['Perder grasa', 'perder grasa'], ['Ganar fuerza', 'ganar fuerza'], ['Recomposición corporal', 'mejorar mi composición corporal', 'Recomposición'], ['Volver a entrenar', 'volver a entrenar']] },
    { id: 'con', texto: '¿Cómo prefieres entrenar?', kg: 20, ancho: 82, color: ['#3F6DB0', '#24508F', '#13305C'], letra: '#fff', opciones: [['1 a 1', 'a solas con un entrenador'], ['En grupo reducido', 'en un grupo reducido', 'En grupo'], ['Aún no lo sé', 'como me recomendéis', 'Me aconsejáis']] },
    { id: 'dias', texto: '¿Cuántos días a la semana?', kg: 15, ancho: 70, color: ['#EDC04B', '#D9A520', '#94690A'], letra: '#231A02', opciones: [['Un día', 'un día a la semana'], ['Dos días', 'dos días a la semana'], ['Tres o más', 'tres días o más a la semana'], ['Por decidir', 'los días que me aconsejéis']] },
    { id: 'nivel', texto: '¿De dónde partes?', kg: 10, ancho: 60, color: ['#5A9A6B', '#357548', '#1C4729'], letra: '#fff', opciones: [['Empiezo de cero', 'Empiezo de cero.', 'De cero'], ['Vuelvo tras un parón', 'Vuelvo después de un parón.', 'Tras un parón'], ['Ya entreno', 'Ya entreno por mi cuenta.']] },
  ];
  const elegido = {};                                     // id de la pregunta → número de opción
  // medidas de una barra de verdad (2200 mm, discos de 450 mm), en unidades del dibujo de 2200 × 500
  const EJE = 250, MANGA = 1755, DENTRO = 1789, R = 225;

  const nodo = (n, a, padre) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (padre) padre.append(e); return e; };
  const defs = nodo('defs', {}, svg);
  const degrada = (id, puntos, otros = {}) => { const g = nodo('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1, ...otros }, defs); puntos.forEach(([o, c, a]) => nodo('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }, g)); };
  PREGUNTAS.forEach((p) => degrada(`d-${p.id}`, [[0, p.color[2]], [0.09, p.color[1]], [0.3, p.color[0]], [0.62, p.color[1]], [1, p.color[2]]]));
  degrada('d-canto', [[0, '#000', 0.42], [0.13, '#000', 0], [0.2, '#fff', 0.13], [0.3, '#fff', 0], [0.86, '#000', 0], [1, '#000', 0.5]], { x2: 1, y2: 0 });
  degrada('d-acero', [[0, '#566267'], [0.24, '#eef3f4'], [0.42, '#aeb9bd'], [1, '#3b464a']]);
  // el eje: tres trazos (sombra, acero y brillo) que se doblan a la vez, y el moleteado de las manos
  const eje = [['#46525694', 34], ['#66737800', 0], ['#8e9a9e', 28], ['#c9d2d5', 15], ['#f4f7f7', 4]].filter(([, w]) => w).map(([c, w]) => nodo('path', { fill: 'none', stroke: c, 'stroke-width': w }, svg));
  const grano = nodo('path', { fill: 'none', stroke: '#2b3539', 'stroke-width': 27, 'stroke-dasharray': '2.5 4', opacity: 0.38 }, svg);
  const lados = [1, -1].map((s) => {
    const g = nodo('g', {}, svg), x = (a, w) => (s > 0 ? a : 2200 - a - w);
    nodo('rect', { x: x(DENTRO - 6, 402), y: EJE - 25, width: 402, height: 50, rx: 7, fill: 'url(#d-acero)' }, g);
    nodo('rect', { x: x(MANGA - 4, 32), y: EJE - 41, width: 32, height: 82, rx: 8, fill: 'url(#d-acero)' }, g);
    return { s, g, x, d: nodo('g', {}, g) };
  });

  /* la barra se dobla con lo que cargas y vibra al recibir cada disco: un muelle con freno */
  let dobla = 0, vel = 0, meta = 0, vivo = 0, antes = 0;
  function dibuja() {
    const y = EJE + dobla; for (const e of [...eje, grano]) e.setAttribute('d', `M445 ${y.toFixed(2)}Q1100 ${(EJE - dobla).toFixed(2)} 1755 ${y.toFixed(2)}`);
    const a = Math.atan(2 * dobla / 655) * 180 / Math.PI;
    for (const { s, g } of lados) g.setAttribute('transform', `translate(0 ${dobla.toFixed(2)}) rotate(${(a * s).toFixed(3)} ${s > 0 ? MANGA : 2200 - MANGA} ${EJE})`);
  }
  function muelle(t) {
    const dt = Math.min(0.032, (t - antes) / 1000 || 0.016); antes = t;
    for (let i = 0; i < 4; i++) { vel += ((meta - dobla) * 420 - vel * 9) * dt / 4; dobla += vel * dt / 4; }
    if (Math.abs(meta - dobla) < 0.05 && Math.abs(vel) < 0.6) { dobla = meta; vel = 0; vivo = 0; dibuja(); return; }
    dibuja(); vivo = requestAnimationFrame(muelle);
  }
  function pesa(kg, golpe) {
    meta = (kg - 20) / 140 * 13; if (quieto.matches) { dobla = meta; dibuja(); return; }
    setTimeout(() => { vel += golpe; antes = performance.now(); if (!vivo) vivo = requestAnimationFrame(muelle); }, golpe ? 330 : 0);
  }

  function pinta(nuevo) {
    let x = DENTRO; const puestos = PREGUNTAS.filter((p) => elegido[p.id] != null).map((p) => { const d = { p, x }; x += p.ancho + 4; return d; });
    for (const { s, d: caja, x: lado } of lados) {
      caja.textContent = '';
      puestos.forEach(({ p, x: x0 }) => {
        const a = { x: lado(x0, p.ancho), y: EJE - R, width: p.ancho, height: R * 2, rx: 17 }, d = nodo('g', { class: 'disco' }, caja);
        nodo('rect', { ...a, fill: `url(#d-${p.id})` }, d); nodo('rect', { ...a, fill: 'url(#d-canto)' }, d);
        const o = p.opciones[elegido[p.id]], tx = nodo('text', { class: 'disco-t', 'text-anchor': 'middle', fill: p.letra, transform: `translate(${a.x + p.ancho / 2} ${EJE}) rotate(${s > 0 ? 90 : -90})`, dy: '.35em' }, d); tx.textContent = o[2] || o[0];
        // entra por la punta y frena contra el anterior
        if (nuevo === p.id && !quieto.matches && d.animate) d.animate([{ transform: `translateX(${s * 420}px)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.5,.05,.9,.7)' });
      });
    }
    const kg = 20 + 2 * puestos.reduce((n, { p }) => n + p.kg, 0); sube(kg); pesa(kg, nuevo ? 150 : 0);
  }
  let cifra = 20, vez = 0;
  function sube(a) {
    const de = cifra, yo = ++vez, t0 = performance.now() + (quieto.matches ? 0 : 340); cifra = a;
    if (quieto.matches || de === a) { kilos.textContent = String(a); return; }
    const f = (t) => { if (yo !== vez) return; const q = Math.min(1, Math.max(0, (t - t0) / 320)); kilos.textContent = String(Math.round((de + (a - de) * (1 - (1 - q) ** 3)) / 5) * 5); if (q < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  const frase = (id) => { const p = PREGUNTAS.find((q) => q.id === id); return p.opciones[elegido[id]][1]; };
  const mensaje = () => `Hola, quiero ${frase('meta')} y entrenar ${frase('con')}, ${frase('dias')}. ${frase('nivel')} ¿Cómo es la primera valoración y qué precio tiene?`;
  const crea = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t) e.textContent = t; return e; };
  function muestra(foco) {
    const p = PREGUNTAS.find((q) => elegido[q.id] == null); panel.textContent = '';
    const quedan = PREGUNTAS.filter((q) => elegido[q.id] == null).length, h = crea('h3', '', p ? p.texto : 'Tu mensaje está listo'); h.tabIndex = -1; h.id = 'cargaPregunta'; panel.append(h);
    if (p) {
      const g = crea('div', 'opciones'); g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', h.id);
      p.opciones.forEach(([t], i) => { const b = crea('button', 'opcion', t); b.type = 'button'; b.addEventListener('click', () => { elegido[p.id] = i; orden.push(p.id); pinta(p.id); muestra(true); }); g.append(b); });
      panel.append(g);
    } else {
      panel.append(crea('p', 'mensaje', mensaje()));
      const a = crea('a', 'btn btn-acento', 'Enviar por WhatsApp'); const u = new URL(window.ENERFIT.whatsapp); u.searchParams.set('text', mensaje()); a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; panel.append(a);
    }
    const pie = crea('p', 'carga-pie');
    if (orden.length) { const b = crea('button', 'enlace', 'Quitar el último disco'); b.type = 'button'; b.addEventListener('click', () => { delete elegido[orden.pop()]; pinta(); muestra(true); }); pie.append(b); }
    else pie.textContent = `${quedan} preguntas. No guardamos tus respuestas.`;
    panel.append(pie); panel.dataset.quedan = String(quedan);
    if (!quieto.matches && foco && panel.animate) panel.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    if (foco) h.focus({ preventScroll: true });
  }
  const orden = [];
  // «Quiero entrenar en grupo» y parecidos: ese disco ya sale puesto
  document.querySelectorAll('[data-carga]').forEach((a) => a.addEventListener('click', () => {
    const [id, i] = a.dataset.carga.split(':'); if (elegido[id] == null) orden.push(id); elegido[id] = Number(i); setTimeout(() => { pinta(id); muestra(false); }, quieto.matches ? 0 : 450);
  }));
  dibuja(); muestra(false); pinta();
})();
