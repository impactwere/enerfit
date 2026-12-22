/* La portada: dos manos levantan la palabra FUERZA. Es física de verdad, no una animación grabada: la barra sube con un muelle,
   las letras de abajo cuelgan de sus correas (se estiran, se balancean y chocan entre sí) y las de arriba van sueltas sobre la barra
   y saltan cuando se frena. Mantener pulsado la sube; soltar cuenta una repetición. Con «reducir movimiento» no se mueve nada. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const escena = $('escena'), capa = $('levanta'), tiras = $('tiras'), boton = $('repite'), cuenta = $('cuenta');
  if (!escena || !capa) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const cuelgan = [...capa.querySelectorAll('.fuerza .l')], encima = [...capa.querySelectorAll('.gana .l')];
  const azar = (i) => ((Math.sin(i * 91.7 + 3.1) * 43758.5) % 1);   // de -1 a 1, siempre igual
  const F = cuelgan.map((el, i) => ({ el, a: 0, w: 0, s: 0, vs: 0, r: azar(i + 1) * 0.7 + (i % 2 ? 0.45 : -0.45), tiras: [] }));
  const G = encima.map((el, i) => ({ el, h: 0, v: 0, a: 0, w: 0, r: azar(i + 9) }));
  let y = 0, vy = 0, giro = 0, vgiro = 0, haciaGiro = 0, sube = false, desde = 0, alto = 70, esc = 1, cima = 0, reps = 0, id = 0, antes = 0, caja = null;

  /* correas que pasan por delante de la barra: solo donde la barra se ve (entre las manos y en las puntas) */
  function mide() {
    const c = capa.getBoundingClientRect(); caja = escena.getBoundingClientRect();
    const an = capa.offsetWidth; esc = an / 1536; alto = innerWidth < 641 ? 34 : Math.min(64, Math.max(44, caja.height * 0.09));
    tiras.textContent = '';
    F.forEach((l) => {
      l.tiras = []; const base = l.el.offsetLeft + l.el.offsetParent.offsetLeft;
      (l.el.classList.contains('f-1') ? [0.165, 0.835] : [{ 0: 0.42, 3: 0.4 }[F.indexOf(l)] || 0.5]).forEach((q) => {
        const x = base + l.el.offsetWidth * q, u = x / an;
        if (!((u > 0.352 && u < 0.648) || u < 0.055 || u > 0.945)) return;
        const t = document.createElement('i'); t.style.left = `${x}px`; tiras.append(t); l.tiras.push([t, x - (base + l.el.offsetWidth / 2)]);
      });
    });
    void c;
  }

  function paso(dt) {
    const meta = sube ? -alto : 0, k = sube ? 62 : 150, c = sube ? 12.5 : 14;
    const cansa = sube ? Math.max(0, (performance.now() - desde) / 1000 - 1.6) : 0;   // si aguantas mucho, tiembla
    const ay = k * (meta - y) - c * vy + (cansa ? Math.sin(performance.now() * 0.09) * Math.min(cansa, 3) * 900 : 0);
    vy += ay * dt; y += vy * dt; if (sube) cima = Math.min(cima, y);
    vgiro += (90 * ((sube ? haciaGiro : 0) - giro) - 11 * vgiro) * dt; giro += vgiro * dt;
    const acc = ay / Math.max(esc, 0.4);
    for (const l of F) {
      l.vs += (-900 * l.s - 17 * l.vs - acc * 0.95) * dt; l.s += l.vs * dt;
      l.w += (-42 * l.a - 1.15 * l.w - acc * l.r * 0.0007 - vgiro * 0.05) * dt; l.a += l.w * dt;
    }
    for (let i = 0; i < F.length - 1; i++) {      // vecinas que se tocan: se pasan el golpe, como en un péndulo de Newton
      const A = F[i], B = F[i + 1], d = B.a - A.a, tope = 0.052;
      if (d > tope) { const m = (d - tope) / 2; A.a += m; B.a -= m; if (B.w > A.w) { const t = A.w * 0.82; A.w = B.w * 0.82; B.w = t; } }
    }
    for (const l of G) {
      const cae = acc - 2700;   // gravedad vista desde la barra: si la barra frena de golpe, la letra sigue subiendo
      if (l.h > 0 || cae > 0) { l.v += cae * dt; l.h += l.v * dt; }
      if (l.h <= 0) { if (l.v < -60) { l.w += l.v * l.r * 0.0045; l.v *= -0.3; } else l.v = 0; l.h = 0; }
      l.w += (-260 * l.a - 13 * l.w) * dt; l.a += l.w * dt;
    }
  }
  const px = (n) => `${n.toFixed(2)}px`, rad = (n) => `${n.toFixed(4)}rad`;
  function pinta() {
    capa.style.transform = `translate3d(-50%,${px(y)},0) rotate(${giro.toFixed(3)}deg)`;
    for (const l of F) {
      l.el.style.transform = `rotate(${rad(l.a)}) translateY(${px(Math.max(-4, l.s * esc))})`;
      for (const [t] of l.tiras) t.style.transform = `translateX(-50%) rotate(${rad(l.a)})`;
    }
    for (const l of G) l.el.style.transform = `translateY(${px(-l.h * esc)}) rotate(${rad(l.a)})`;
  }
  const vivo = () => sube || Math.abs(y) + Math.abs(vy) > 0.3 || Math.abs(giro) > 0.01 || F.some((l) => Math.abs(l.a) + Math.abs(l.w) > 0.0025 || Math.abs(l.vs) > 1) || G.some((l) => l.h > 0.05 || Math.abs(l.a) > 0.002);
  function cuadro(t) {
    let falta = Math.min(0.034, (t - antes) / 1000 || 0.016); antes = t;
    while (falta > 0) { const dt = Math.min(falta, 1 / 240); paso(dt); falta -= dt; }
    pinta(); polvo();
    if (vivo() || motas.length) id = requestAnimationFrame(cuadro); else { id = 0; }
  }
  const anda = () => { if (!id) { antes = performance.now(); id = requestAnimationFrame(cuadro); } };

  /* polvo de tiza al frenar la barra */
  const lienzo = $('tiza'), cx = lienzo.getContext('2d'); let motas = [];
  function suelta(fuerza) {
    const e = escena.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (lienzo.width !== Math.round(e.width * dpr)) { lienzo.width = Math.round(e.width * dpr); lienzo.height = Math.round(e.height * dpr); }
    const x0 = capa.offsetLeft - capa.offsetWidth / 2, yb = capa.offsetTop + capa.offsetWidth * 0.372;
    for (const u of [0.21, 0.79]) for (let i = 0; i < 26; i++) {
      const v = Math.random(); motas.push({ x: (x0 + capa.offsetWidth * (u + (Math.random() - 0.5) * 0.2)) * dpr, y: (yb + (Math.random() - 0.3) * 30 * esc) * dpr, vx: (Math.random() - 0.5) * 90 * dpr, vy: (30 + v * 130) * fuerza * dpr, r: (0.7 + Math.random() * 2.1) * dpr, t: 0, d: 0.7 + Math.random() * 0.8 });
    }
  }
  function polvo() {
    if (!motas.length) return;
    cx.clearRect(0, 0, lienzo.width, lienzo.height); cx.fillStyle = '#fff';
    motas = motas.filter((m) => { m.t += 0.016; const q = m.t / m.d; if (q >= 1) return false; m.vx *= 0.97; m.vy *= 0.965; m.x += m.vx * 0.016; m.y += m.vy * 0.016; cx.globalAlpha = (1 - q) * 0.85; cx.beginPath(); cx.arc(m.x, m.y, m.r * (1 + q), 0, 6.3); cx.fill(); return true; });
    if (!motas.length) cx.clearRect(0, 0, lienzo.width, lienzo.height);
  }

  const DICE = { 1: 'Una. Pesa más de lo que parece.', 2: 'Dos.', 3: 'Tres. Espalda recta.', 4: 'Cuatro. Una más.', 5: 'Cinco: ya tienes una serie. Ahora, con un entrenador al lado.' };
  function arriba(q = 0.5) { if (sube) return; sube = true; desde = performance.now(); cima = 0; haciaGiro = (0.5 - q) * 3.4; anda(); }
  function abajo() {
    if (!sube) return; sube = false; anda();
    if (cima > -alto * 0.55) return;
    reps++; cuenta.textContent = DICE[reps] || `${reps} repeticiones.`;
    setTimeout(() => { suelta(1); if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(14); }, 190);
  }
  boton.addEventListener('click', () => {
    if (quieto.matches) { reps++; cuenta.textContent = DICE[reps] || `${reps} repeticiones.`; return; }
    arriba(0.5); setTimeout(abajo, 620);
  });
  if (!quieto.matches) {
    escena.addEventListener('pointerdown', (e) => { if (e.button) return; arriba((e.clientX - caja.left) / caja.width); });
    for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, abajo);
    escena.addEventListener('contextmenu', (e) => { if (matchMedia('(pointer: coarse)').matches) e.preventDefault(); });
    // pasar el ratón entre las letras las empuja
    let ux = null;
    escena.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return; const dx = ux == null ? 0 : e.clientX - ux; ux = e.clientX;
      const l = F.find((o) => { const b = o.el.getBoundingClientRect(); return e.clientX > b.left && e.clientX < b.right && e.clientY > b.top - 10 && e.clientY < b.bottom + 10; });
      if (l && dx) { l.w -= Math.max(-30, Math.min(30, dx)) * 0.028; anda(); }
    }, { passive: true });
    escena.addEventListener('pointerleave', () => { ux = null; });
  }
  let ancho = 0; const alCambiar = () => { if (innerWidth !== ancho) { ancho = innerWidth; mide(); } };
  addEventListener('resize', alCambiar);
  const empieza = () => {
    ancho = innerWidth; mide(); document.documentElement.classList.add('barra-lista');
    if (quieto.matches || scrollY > innerHeight * 0.6) return;
    y = -capa.offsetTop - capa.offsetWidth * 0.2 - 240; vy = 0; F.forEach((l, i) => { l.a = 0.05 * (i % 2 ? 1 : -1); }); // entran bajando la palabra
    pinta(); anda();
  };
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('900 80px Archivo', 'GANA FUERZA'), new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve()).then(empieza, empieza);
  window.enerfitBarra = { arriba, abajo, estado: () => ({ y, giro, reps, max: Math.max(...F.map((l) => Math.abs(l.a))), salto: Math.max(...G.map((l) => l.h)), vivo: !!id }) };
})();
