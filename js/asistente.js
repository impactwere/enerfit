/* Asistente local por palabras clave. No usa red, almacenamiento ni servicios de IA. */
(() => {
  'use strict';
  const G = window.ENERFIT;
  const $ = (id) => document.getElementById(id);
  const normalizar = (texto) => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const reglas = [
    [/\b(precio\w*|tarifa\w*|coste\w*|cuesta\w*|cuanto\w*|pago\w*|pagar|gratis|gratuit\w*|bono\w*)\b/, () => `${G.valoracion} Los precios te los explicamos en la sesión de valoración: escríbenos.`],
    [/\b(horario\w*|hora\w*|abri\w*|abre\w*|abier\w*|cierr\w*|cerr\w*|lunes|martes|miercoles|jueves|viernes|sabado|domingo|festivo\w*|fin de semana)\b/, () => G.horario],
    [/\b(donde|direccion|ubicacion|localizacion|llegar|calle|mapa|sitio)\b/, () => `Estamos en ${G.direccion}. Puedes abrir la ubicación en Google Maps.`, 'mapa'],
    [/\b(telefono\w*|numero|llamar|llamo|contacto|contactar|whatsapp|movil)\b/, () => `Puedes llamar al ${G.telefono} o escribirnos por WhatsApp. ${G.horario}`, 'telefono'],
    [/\b(empez\w*|empiez\w*|comenz\w*|comienz\w*|apuntar\w*|alta|reserva\w*|cita\w*|valoracion|primera|probar|prueba)\b/, () => `1. Llamas o escribes. 2. Sesión de valoración. 3. Plan a tu medida. 4. Seguimiento. ${G.valoracion} Para concretar una cita, habla con Enerfit por WhatsApp; este asistente no reserva.`],
    [/\b(grupo\w*|colectiv\w*|amigo\w*|juntos|compan\w*)\b/, () => 'Sí, Enerfit ofrece entrenamiento en grupos reducidos. Para saber plazas, tamaño del grupo, horarios y formato exacto, pregúntanos.'],
    [/\b(grasa|adelgaz\w*|peso|kilos|perder|perdida)\b/, () => 'Somos especialistas en pérdida de grasa y recomposición corporal. Cuéntanos tu objetivo en la sesión de valoración. Para los detalles del plan, pregúntanos.'],
    [/\b(recomposicion|fuerza|muscul\w*|tonific\w*)\b/, () => 'La recomposición corporal y el trabajo de fuerza forman parte del enfoque de Enerfit. Pregúntanos cómo puede encajar el entrenamiento con tu objetivo.'],
    [/\b(servicio\w*|ofrece\w*|haceis|actividades|clase\w*|entren\w*|uno a uno|1 a 1)\b/, () => `${G.servicios.join(' · ')}. Para conocer los detalles de cada servicio, pregúntanos.`],
    [/\b(que es|quienes|enerfit|estudio|centro)\b/, () => G.descripcion],
    [/^(hola|buenas|buenos dias|buenas tardes|hey|gracias|muchas gracias)$/, () => '¡Hola! Soy el asistente automático de esta propuesta de Enerfit. Puedo orientarte sobre servicios, grupos, precios, horario, ubicación y cómo empezar.']
  ];
  function responder(texto) {
    const consulta = normalizar(texto);
    const regla = reglas.find(([patron]) => patron.test(consulta));
    return regla ? { texto: regla[1](), enlace: regla[2] } : { texto: 'Ese dato está por confirmar: pregúntanos por WhatsApp. Puedo ayudarte con qué es Enerfit, servicios, grupos, pérdida de grasa, precios, horario, dirección, teléfono y cómo empezar.' };
  }
  function agregar(texto, yo = false, enlace) {
    const mensaje = document.createElement('div'); mensaje.className = `cm ${yo ? 'yo' : 'el'}`;
    const p = document.createElement('p'); p.textContent = texto; mensaje.append(p);
    if (!yo) {
      if (enlace) {
        const extra = document.createElement('a'); extra.className = 'cm-enlace';
        extra.href = enlace === 'mapa' ? G.mapa : G.telefonoEnlace;
        extra.textContent = enlace === 'mapa' ? 'Ver en Google Maps ↗' : `Llamar al ${G.telefono}`;
        if (enlace === 'mapa') { extra.target = '_blank'; extra.rel = 'noopener noreferrer'; }
        mensaje.append(extra);
      }
      const wa = document.createElement('a'); wa.className = 'cm-wa'; wa.href = G.whatsapp;
      wa.target = '_blank'; wa.rel = 'noopener noreferrer'; wa.textContent = 'Escribir por WhatsApp ↗'; mensaje.append(wa);
    }
    $('chatMsgs').append(mensaje);
    while ($('chatMsgs').children.length > 61) $('chatMsgs').firstElementChild.remove();
    $('chatMsgs').scrollTop = $('chatMsgs').scrollHeight;
  }
  const fondo = [...document.querySelectorAll('body > header, body > main, body > nav, body > footer, body > .aviso-propuesta, body > .salto, #chatFlotante')];
  let ultimoFoco;
  function abrir() {
    ultimoFoco = document.activeElement;
    window.ENERFIT_UI?.cerrarMenu();
    $('chat').hidden = false; document.body.classList.add('chat-abierto');
    $('chatFlotante').setAttribute('aria-expanded', 'true');
    fondo.forEach((el) => { el.inert = true; });
    if (!$('chatMsgs').children.length) agregar('¡Hola! Soy el asistente de esta propuesta de Enerfit. ¿Qué quieres saber? Puedes preguntar por servicios, grupos, precios, horario o cómo empezar.');
    $('chatCerrar').focus();
  }
  function cerrar() {
    $('chat').hidden = true; document.body.classList.remove('chat-abierto');
    fondo.forEach((el) => { el.inert = false; });
    $('chatFlotante').setAttribute('aria-expanded', 'false');
    (ultimoFoco || $('chatFlotante')).focus();
  }
  function enviar(texto) {
    const limpio = texto.trim().slice(0, 500); if (!limpio) return;
    agregar(limpio, true); const respuesta = responder(limpio); agregar(respuesta.texto, false, respuesta.enlace);
    $('chatTexto').value = '';
  }
  $('chatFlotante').addEventListener('click', abrir);
  $('chatCerrar').addEventListener('click', cerrar);
  $('chat').addEventListener('click', (e) => { if (e.target === $('chat')) cerrar(); });
  $('chatForm').addEventListener('submit', (e) => { e.preventDefault(); enviar($('chatTexto').value); });
  $('chatSug').addEventListener('click', (e) => { const boton = e.target.closest('button'); if (boton) enviar(boton.textContent); });
  $('chat').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
    if (e.key !== 'Tab') return;
    const elementos = [...$('chat').querySelectorAll('button,a[href],input')].filter((el) => !el.disabled);
    const primero = elementos[0]; const ultimo = elementos[elementos.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  });
  function ajustarVentana() {
    const v = window.visualViewport;
    if (v) { $('chat').style.setProperty('--chat-alto', `${v.height}px`); $('chat').style.setProperty('--chat-top', `${v.offsetTop}px`); }
  }
  window.visualViewport?.addEventListener('resize', ajustarVentana);
  window.visualViewport?.addEventListener('scroll', ajustarVentana);
  ajustarVentana();
})();
