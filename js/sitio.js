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
  window.ENERFIT_UI = Object.freeze({ cerrarMenu: () => ponMenu(false) });
})();
