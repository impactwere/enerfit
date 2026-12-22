/* Enlaces con los datos del negocio, menú móvil y cabecera sólida al bajar. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    const destino = new URL(window.ENERFIT.whatsapp);
    if (a.dataset.consulta) destino.searchParams.set('text', a.dataset.consulta);
    a.href = destino.href;
  });
  document.querySelectorAll('[data-mapa]').forEach((a) => { a.href = window.ENERFIT.mapa; });
  const menu = $('menu'); const boton = $('menuBoton'); const cab = $('cab');
  function ponMenu(abrir, devolverFoco = false) {
    menu.classList.toggle('visible', abrir);
    document.body.classList.toggle('menu-abierto', abrir);
    boton.setAttribute('aria-expanded', String(abrir));
    boton.setAttribute('aria-label', abrir ? 'Cerrar el menú' : 'Abrir el menú');
    document.body.style.overflow = abrir ? 'hidden' : '';
    if (devolverFoco) boton.focus();
  }
  boton.addEventListener('click', () => ponMenu(!menu.classList.contains('visible')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) ponMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('visible')) ponMenu(false, true); });
  addEventListener('resize', () => { if (innerWidth > 1100) ponMenu(false); });
  const solida = () => cab.classList.toggle('solida', scrollY > 40);
  addEventListener('scroll', solida, { passive: true }); solida();
  /* «¿Qué quieres conseguir?»: la foto fija cambia con el objetivo que estás leyendo (en el móvil cada uno lleva la suya) */
  const metas = [...document.querySelectorAll('.meta')], fotos = [...document.querySelectorAll('#metasFoto img')];
  if (metas.length && 'IntersectionObserver' in window) {
    const lista = metas[0].parentElement, ve = (n) => { metas.forEach((m, i) => m.classList.toggle('activa', i === n)); fotos.forEach((f, i) => f.classList.toggle('ver', i <= n)); };
    lista.classList.add('metas-lista'); ve(0);
    const mira = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) ve(metas.indexOf(e.target)); }), { rootMargin: '-50% 0px -50% 0px' });
    metas.forEach((m) => mira.observe(m));
  }
  /* el disco de «¿Por dónde empiezo?» rueda por el suelo a la vez que bajas la página; cada paso se enciende cuando lo alcanza */
  const suelo = $('suelo'), pasos = [...document.querySelectorAll('#pasos li')];
  if (suelo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('rueda-lista'); let pide = 0;
    const rueda = () => {
      pide = 0; const b = suelo.getBoundingClientRect(), estrecho = innerWidth <= 1000, d = estrecho ? 84 : 116;
      const fin = estrecho ? pasos[3].getBoundingClientRect().bottom - b.top : 0;   // en el móvil acompaña a la lista entera
      const av = Math.max(0, Math.min(1, (innerHeight * 0.9 - b.bottom) / (innerHeight * 0.5 + fin * 0.6)));
      suelo.style.setProperty('--av', av.toFixed(4)); suelo.style.setProperty('--giros', `${((b.width - d) / (Math.PI * d) * 360).toFixed(0)}deg`);
      pasos.forEach((li, i) => li.classList.toggle('llega', av >= i / 4 - 0.001 && av > 0.01));
    };
    addEventListener('scroll', () => { pide = pide || requestAnimationFrame(rueda); }, { passive: true }); addEventListener('resize', rueda); rueda();
  }
  window.ENERFIT_UI = Object.freeze({ cerrarMenu: () => ponMenu(false) });
})();
