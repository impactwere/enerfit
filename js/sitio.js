/* Navegación por pantallas, transiciones, entradas escalonadas y tarjetas flotantes. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const pantallas = [...document.querySelectorAll('.pantalla')];
  const rutas = pantallas.map((p) => p.dataset.ruta);
  let actual = -1;
  let transicion;
  const enlace = (i) => `#/${rutas[i]}`;
  document.querySelectorAll('[data-whatsapp]').forEach((a) => { a.href = window.ENERFIT.whatsapp; });
  document.querySelectorAll('[data-mapa]').forEach((a) => { a.href = window.ENERFIT.mapa; });
  for (const p of pantallas) {
    const marca = document.createElement('span');
    marca.className = 'marca-agua'; marca.setAttribute('aria-hidden', 'true');
    marca.textContent = p.dataset.marca; p.prepend(marca);
    p.querySelectorAll('h1,h2').forEach((h) => h.setAttribute('tabindex', '-1'));
    p.querySelectorAll('[data-a]').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 7)));
  }
  function rutaDeHash() {
    try { const r = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split(/[/?]/)[0]; return rutas.includes(r) ? r : ''; }
    catch { return ''; }
  }
  function pintarNav(i) {
    document.querySelectorAll('.nav a,.logo').forEach((a) => {
      if (a.getAttribute('href') === enlace(i)) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    $('progreso').style.setProperty('--p', `${((i + 1) / pantallas.length) * 100}%`);
    $('pagAnt').hidden = i === 0;
    $('pagSig').hidden = i === pantallas.length - 1;
    if (i > 0) { $('pagAnt').href = enlace(i - 1); $('pagAntT').textContent = pantallas[i - 1].dataset.titulo; }
    if (i < pantallas.length - 1) { $('pagSig').href = enlace(i + 1); $('pagSigT').textContent = pantallas[i + 1].dataset.titulo; }
    $('pagN').textContent = `${String(i + 1).padStart(2, '0')} / ${String(pantallas.length).padStart(2, '0')}`;
    document.title = i ? `${pantallas[i].dataset.titulo} · Enerfit` : 'Enerfit · Entrenamiento personal en Guadalajara';
  }
  async function mostrar({ primera = false } = {}) {
    const i = Math.max(0, rutas.indexOf(rutaDeHash()));
    if (i === actual) return;
    if (transicion) { transicion.skipTransition(); await transicion.finished; }
    document.documentElement.dataset.dir = actual > i ? 'atras' : 'adelante';
    const cambiar = () => {
      pantallas.forEach((p, j) => { p.hidden = j !== i; p.classList.remove('entra'); });
      const p = pantallas[i]; void p.offsetWidth; p.classList.add('entra');
      actual = i; pintarNav(i); scrollTo({ top: 0, behavior: 'instant' });
      if (!primera) p.querySelector('h1,h2')?.focus({ preventScroll: true });
    };
    if (!primera && !quieto.matches && document.startViewTransition) transicion = document.startViewTransition(cambiar);
    else cambiar();
  }
  const menu = $('menu'); const boton = $('menuBoton');
  function ponMenu(abrir, devolverFoco = false) {
    menu.classList.toggle('visible', abrir);
    boton.setAttribute('aria-expanded', String(abrir));
    boton.setAttribute('aria-label', abrir ? 'Cerrar el menú' : 'Abrir el menú');
    if (devolverFoco) boton.focus();
  }
  boton.addEventListener('click', () => ponMenu(!menu.classList.contains('visible')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) ponMenu(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.cab')) ponMenu(false); });
  document.addEventListener('focusin', (e) => { if (!e.target.closest('.cab')) ponMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1100) ponMenu(false); });
  addEventListener('hashchange', () => { ponMenu(false); mostrar(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('visible')) ponMenu(false, true);
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.body.classList.contains('chat-abierto') || /input|textarea|select|button/i.test(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight' && actual < pantallas.length - 1) { e.preventDefault(); location.hash = enlace(actual + 1); }
    if (e.key === 'ArrowLeft' && actual > 0) { e.preventDefault(); location.hash = enlace(actual - 1); }
  });
  const chips = [...document.querySelectorAll('.chip-flota')];
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (e) => {
    if (actual !== 0 || quieto.matches) return;
    for (const c of chips) { const p = Number(c.dataset.prof); c.style.setProperty('--px', `${(e.clientX / innerWidth - .5) * p}px`); c.style.setProperty('--py', `${(e.clientY / innerHeight - .5) * p}px`); }
  }, { passive: true });
  window.ENERFIT_UI = Object.freeze({ cerrarMenu: () => ponMenu(false) });
  mostrar({ primera: true });
})();
