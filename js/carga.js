/* «Carga la barra»: cada respuesta pone un disco en la barra de la foto y una frase en el mensaje de WhatsApp.
   No se guarda ni se envía nada: el mensaje solo sale si la persona pulsa el botón y lo manda desde su WhatsApp. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const panel = $('cargaPanel'), svg = $('discos'), kilos = $('kilos'); if (!panel || !svg) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), NS = 'http://www.w3.org/2000/svg';
  // colores y grosores de los discos olímpicos de 25, 20, 15 y 10 kg
  const PREGUNTAS = [
    { id: 'meta', texto: '¿Qué quieres conseguir?', kg: 25, ancho: 35, color: ['#C24A40', '#A93028', '#6F1C16'], letra: '#fff', opciones: [['Perder grasa', 'perder grasa'], ['Ganar fuerza', 'ganar fuerza'], ['Recomposición corporal', 'mejorar mi composición corporal', 'Recomposición'], ['Volver a entrenar', 'volver a entrenar']] },
    { id: 'con', texto: '¿Cómo prefieres entrenar?', kg: 20, ancho: 31, color: ['#3F6DB0', '#24508F', '#13305C'], letra: '#fff', opciones: [['1 a 1', 'a solas con un entrenador'], ['En grupo reducido', 'en un grupo reducido', 'En grupo'], ['Aún no lo sé', 'como me recomendéis', 'Me aconsejáis']] },
    { id: 'dias', texto: '¿Cuántos días a la semana?', kg: 15, ancho: 27, color: ['#EDC04B', '#D9A520', '#94690A'], letra: '#231A02', opciones: [['Un día', 'un día a la semana'], ['Dos días', 'dos días a la semana'], ['Tres o más', 'tres días o más a la semana'], ['Por decidir', 'los días que me aconsejéis']] },
    { id: 'nivel', texto: '¿De dónde partes?', kg: 10, ancho: 24, color: ['#5A9A6B', '#357548', '#1C4729'], letra: '#fff', opciones: [['Empiezo de cero', 'Empiezo de cero.', 'De cero'], ['Vuelvo tras un parón', 'Vuelvo después de un parón.', 'Tras un parón'], ['Ya entreno', 'Ya entreno por mi cuenta.']] },
  ];
  const elegido = {};                                     // id de la pregunta → número de opción
  const CENTRO = 774.5, EJE = 434.5, DENTRO = 1041, R = 86, RX = 13;   // medidas de la foto (1536 × 1024)

  const nodo = (n, a, padre) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (padre) padre.append(e); return e; };
  const defs = nodo('defs', {}, svg);
  PREGUNTAS.forEach((p) => {
    const g = nodo('linearGradient', { id: `d-${p.id}`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, p.color[2]], [0.07, p.color[0]], [0.42, p.color[1]], [1, p.color[2]]].forEach(([o, c]) => nodo('stop', { offset: o, 'stop-color': c }, g));
  });
  const difumina = nodo('filter', { id: 'd-sombra', x: '-60%', y: '-20%', width: '220%', height: '140%' }, defs); nodo('feGaussianBlur', { stdDeviation: 9 }, difumina);
  const tope = nodo('clipPath', { id: 'd-tope' }, defs); nodo('rect', { x: 1023.5, y: 421, width: 16, height: 27, rx: 4 }, tope); nodo('rect', { x: 1008, y: 428, width: 20, height: 13 }, tope);
  // dos lados: el derecho y su espejo. Lo de fuera se pinta antes, así cada disco tapa al siguiente como en la realidad.
  const lados = [1, -1].map((s) => ({ s, g: nodo('g', s < 0 ? { transform: `translate(${CENTRO * 2} 0) scale(-1 1)` } : {}, svg), t: nodo('g', {}, svg) }));

  function pinta(nuevo) {
    let x = DENTRO; const puestos = PREGUNTAS.filter((p) => elegido[p.id] != null).map((p) => { const d = { p, x }; x += p.ancho + 1.5; return d; });
    for (const { s, g, t } of lados) {
      g.textContent = ''; t.textContent = '';
      if (puestos.length) nodo('ellipse', { cx: DENTRO + (x - DENTRO) / 2 + 8, cy: EJE + 18, rx: (x - DENTRO) / 2 + 8, ry: R, fill: '#2b2119', opacity: 0.2, filter: 'url(#d-sombra)' }, g);
      [...puestos].reverse().forEach(({ p, x: x0 }) => {
        const x1 = x0 + p.ancho, d = nodo('g', { class: 'disco' }, g);
        nodo('path', { d: `M${x0} ${EJE - R}L${x1} ${EJE - R}A${RX} ${R} 0 0 1 ${x1} ${EJE + R}L${x0} ${EJE + R}A${RX} ${R} 0 0 0 ${x0} ${EJE - R}Z`, fill: `url(#d-${p.id})` }, d);
        nodo('path', { d: `M${x1} ${EJE - R}A${RX} ${R} 0 0 1 ${x1} ${EJE + R}`, fill: 'none', stroke: p.color[2], 'stroke-width': 1.4, opacity: 0.75 }, d);
        nodo('ellipse', { cx: x0, cy: EJE, rx: RX, ry: R, fill: p.color[1] }, d); nodo('ellipse', { cx: x0, cy: EJE, rx: RX - 1, ry: R - 2, fill: 'none', stroke: p.color[0], 'stroke-width': 1.2 }, d);
        nodo('ellipse', { cx: x0, cy: EJE, rx: RX * 0.72, ry: R * 0.72, fill: p.color[2], opacity: 0.35 }, d); nodo('ellipse', { cx: x0, cy: EJE, rx: RX * 0.3, ry: R * 0.3, fill: '#A9AFB1' }, d);
        const cx = x0 + RX + p.ancho / 2 - 1.5, tx = nodo('text', { class: 'disco-t', 'text-anchor': 'middle', fill: p.letra, transform: `translate(${s > 0 ? cx : CENTRO * 2 - cx} ${EJE}) rotate(${s > 0 ? 90 : -90})`, dy: '.35em' }, t);
        const o = p.opciones[elegido[p.id]]; tx.textContent = o[2] || o[0];
        if (nuevo === p.id && !quieto.matches && d.animate) {
          // entra por la punta, frena contra el anterior y la barra lo nota
          const lejos = 250; d.animate([{ transform: `translateX(${lejos}px)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'translateX(0)', offset: 0.72, easing: 'ease-out' }, { transform: 'translateX(4px)', offset: 0.84 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.45,.05,.8,.6)' });
          tx.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 640 });
          svg.animate([{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'translateY(-1px)' }, { transform: 'none' }], { duration: 180, delay: 370 });
        }
      });
      if (puestos.length) nodo('image', { href: 'assets/img/estudio-luz.webp', x: 0, y: 0, width: 1536, height: 1024, 'clip-path': 'url(#d-tope)' }, g); // el tope de la barra queda por delante del primer disco
    }
    sube(20 + 2 * puestos.reduce((n, { p }) => n + p.kg, 0));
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
  muestra(false); pinta();
})();
