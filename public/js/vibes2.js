/* ==========================================================================
   ZONA MUERTA — vibes2.js
   Segunda tanda de efectos de atmósfera.
   Pensado para cargar DESPUÉS de vibes.js (no lo sustituye).
   ========================================================================== */


/* ==========================================
   1. MANCHAS / QUEMADURAS EN IMÁGENES
   Inyecta un overlay decorativo sobre cada
   placeholder de imagen. Puramente visual,
   no afecta al layout (position: absolute).
   ========================================== */
(function () {
  const SELECTORS = [
    '.img-urbex', '.img-xchan', '.img-leyenda', '.img-game',
    '.img-folklore', '.img-media', '.img-bunker',
    '.featured-img', '.post-row-thumb', '.recent-thumb', '.art-cover'
  ];

  function applyDecay() {
    document.querySelectorAll(SELECTORS.join(',')).forEach(el => {
      if (el.querySelector('.zm-decay-overlay')) return; // ya tiene
      if (getComputedStyle(el).position === 'static') {
        el.style.position = 'relative';
      }
      const overlay = document.createElement('div');
      overlay.className = 'zm-decay-overlay';
      // Variación sutil por elemento para que no se repitan idénticas
      overlay.style.opacity = (0.35 + Math.random() * 0.35).toFixed(2);
      el.appendChild(overlay);
    });
  }

  // La exponemos para que contenido renderizado dinámicamente DESPUÉS
  // de DOMContentLoaded (por ejemplo, los resultados del buscador) pueda
  // pedir que se le aplique el mismo efecto.
  window.ZM_applyDecay = applyDecay;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDecay);
  } else {
    applyDecay();
  }
})();


/* ==========================================
   2. INDICADOR DE FRECUENCIA en el footer
   Fluctúa lentamente, nunca se queda fijo
   ========================================== */
(function () {
  const el = document.createElement('div');
  el.className = 'zm-freq';
  el.innerHTML = `<span class="freq-dot"></span><span class="freq-val">87.4 MHz</span>`;

  const footerBottom = document.querySelector('.footer-bottom');
  if (footerBottom) footerBottom.appendChild(el);

  const valEl = el.querySelector('.freq-val');
  let current = 87.4;

  function drift() {
    // Pequeño paso aleatorio, con límites para que no se vaya muy lejos
    const step = (Math.random() - 0.5) * 0.6;
    current += step;
    if (current < 86.0) current = 86.0;
    if (current > 108.0) current = 108.0;
    valEl.textContent = `${current.toFixed(1)} MHz`;

    setTimeout(drift, 1800 + Math.random() * 2200);
  }
  drift();
})();


/* ==========================================
   3. SOMBRA DESPLAZADA DEL LOGO
   Se fija una vez por carga de página (no cambia
   en bucle, solo al recargar)
   ========================================== */
(function () {
  const logo = document.querySelector('.logo-sym');
  if (!logo) return;

  const x = (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 10);
  
  const y = (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 7);

  logo.style.setProperty('--zm-shadow-x', `${x.toFixed(1)}px`);
  logo.style.setProperty('--zm-shadow-y', `${y.toFixed(1)}px`);
})();


/* ==========================================
   4. PLACEHOLDER QUE "DUDA" (Con mensajes aleatorios)
   Solo cambia ANTES de que el usuario escriba.
   En cuanto hay foco o input real, se detiene
   y no vuelve a tocar el campo.
   ========================================== */
(function () {
  // 1. Definimos un array con los diferentes mensajes que quieres mostrar
  const DOUBT_TEXTS = [
    '¿estás seguro?',
    '¿estás solo en la habitación?',
    'alguien te mira por la webcam...',
    'no tendrías que estar aquí',
    '¿has oído ese ruido?',
    'ya saben tu nombre',
    'detrás de ti',
    '¿quién hay a tu lado?',
    'te estamos observando',
    'ya es demasiado tarde'
  ];

  // Función auxiliar para obtener un elemento aleatorio del array
  function getRandomMessage() {
    const randomIndex = Math.floor(Math.random() * DOUBT_TEXTS.length);
    return DOUBT_TEXTS[randomIndex];
  }

  function attachDoubt(input) {
    if (input._zmDoubtAttached) return;
    input._zmDoubtAttached = true;

    const original = input.placeholder;
    let timer;
    let stopped = false;

  function loop() {
      if (stopped) return;
      timer = setTimeout(() => {
        if (stopped) return;
        
        // 2. Elegimos un mensaje aleatorio justo antes de mostrarlo
        input.placeholder = getRandomMessage(); 
        
        timer = setTimeout(() => {
          if (stopped) return;
          input.placeholder = original;
          loop();
        }, 900);
      }, 4000 + Math.random() * 4000);
    }

    function stop() {
      stopped = true;
      clearTimeout(timer);
      input.placeholder = original; // siempre restauramos el real
    }

    // En cuanto el usuario interactúa de cualquier forma, paramos para siempre
    input.addEventListener('focus', stop, { once: true });
    input.addEventListener('input', stop, { once: true });

    loop();
  }

  function init() {
    document.querySelectorAll('input[type="email"]').forEach(attachDoubt);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


/* ==========================================
   5. CONTADOR DE "ANOMALÍAS DETECTADAS"
   Sube cuando se activa cualquier easter egg.
   Exponemos window.ZM_registerAnomaly() para
   que otros efectos lo llamen.
   ========================================== */
(function () {
  const key = 'zm_anomaly_count';
  let count = 0;
  try { count = parseInt(localStorage.getItem(key) || '0'); } catch (e) {}

  const el = document.createElement('div');
  el.className = 'zm-anomaly-counter';

  function render() {
    el.innerHTML = `ANOMALÍAS DETECTADAS: <strong>${String(count).padStart(2, '0')}</strong>`;
  }
  render();

  const headerInner = document.querySelector('.header-inner');
  if (headerInner) headerInner.appendChild(el);

  window.ZM_registerAnomaly = function () {
    count++;
    try { localStorage.setItem(key, count); } catch (e) {}
    render();
  };
})();


/* ==========================================
   6. KONAMI CODE
   ↑ ↑ ↓ ↓ ← → ← → — invierte colores 3s
   ========================================== */
(function () {
  // Añadidas 'b' y 'a' al final de la secuencia
  const SEQUENCE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let progress = 0;

  const msg = document.createElement('div');
  msg.className = 'zm-floating-msg';
  msg.textContent = '// secuencia reconocida';
  document.body.appendChild(msg);

  function showMsg() {
    msg.classList.add('show');
    setTimeout(() => msg.classList.remove('show'), 2200);
  }

  document.addEventListener('keydown', e => {
    // No interferir si el foco está en un campo de texto
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;

    // Convertimos a minúsculas por si acaso el usuario tiene el Bloq Mayús activado
    const pressedKey = e.key.toLowerCase();
    const expectedKey = SEQUENCE[progress].toLowerCase();

    if (pressedKey === expectedKey) {
      progress++;
      if (progress === SEQUENCE.length) {
        progress = 0;
        const site = document.getElementById('main-site');
        if (site) {
          site.classList.add('zm-inverted');
          setTimeout(() => site.classList.remove('zm-inverted'), 3000);
        }
        showMsg();
        if (window.ZM_registerAnomaly) window.ZM_registerAnomaly();
        if (window.ZM_unlockEgg) window.ZM_unlockEgg('konami');
      }
    } else {
      // Si rompe la secuencia, reiniciamos (salvo que justo reinicie con la primera tecla correcta)
      const firstKey = SEQUENCE[0].toLowerCase();
      progress = (pressedKey === firstKey) ? 1 : 0;
    }
  });
})();


/* ==========================================
   7. HOVER PROLONGADO EN EL LOGO ⊗
   3s quieto encima → empieza a rotar despacio
   ========================================== */
(function () {
  const logo = document.querySelector('.logo-sym');
  if (!logo) return;

  let hoverTimer;

  logo.addEventListener('mouseenter', () => {
    hoverTimer = setTimeout(() => {
      logo.classList.add('zm-rotating');
    }, 3000);
  });
  
  logo.addEventListener('mouseleave', () => {
    clearTimeout(hoverTimer);
    logo.classList.remove('zm-rotating');
  });
  
  if (window.ZM_registerAnomaly) window.ZM_registerAnomaly();
  if (window.ZM_unlockEgg) window.ZM_unlockEgg('rotar');
})();


/* ==========================================
   8. TECLA OCULTA "F" — frecuencia sincronizada
   Solo si el foco no está en un campo de texto
   ========================================== */
(function () {
  const msg = document.createElement('div');
  msg.className = 'zm-floating-msg';
  msg.textContent = '// frecuencia sincronizada';
  document.body.appendChild(msg);

  let cooldown = false;

  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'f') return;

    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
    if (cooldown) return;

    cooldown = true;
    msg.classList.add('show');
    setTimeout(() => msg.classList.remove('show'), 1800);
    setTimeout(() => { cooldown = false; }, 2000);

    if (window.ZM_registerAnomaly) window.ZM_registerAnomaly();
    if (window.ZM_unlockEgg) window.ZM_unlockEgg('frecuencia');
  });
})();

/* ==========================================
   9. EASTER EGG PARANORMAL: CÓDIGO 666 (Screamer PNG + Zoom In)
   ========================================== */
(function () {
  const style = document.createElement('style');
  style.textContent = `
    .sc-overlay {
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: rgba(0, 0, 0, 0.14);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      backdrop-filter: blur(2px);
    }

    .sc-overlay.sc-active {
      opacity: 1;
      visibility: visible;
      pointer-events: all;
    }

    .sc-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      transform: scale(0.3);
    }

    .sc-overlay.sc-active .sc-wrapper {
      animation: sc-zoom-in 0.3s cubic-bezier(0.1, 0.8, 0.2, 1) forwards;
    }

    .sc-img {
      max-width: 90vw;
      max-height: 90vh;
      object-fit: contain;
      animation: sc-shake 0.08s infinite;
    }

    .sc-overlay.sc-fade {
      opacity: 0;
      visibility: hidden;
      transition: opacity 1.5s ease, visibility 1.5s;
    }

    @keyframes sc-zoom-in {
      0% { transform: scale(0.3); }
      100% { transform: scale(2.2); }
    }

    @keyframes sc-shake {
      0% { transform: translate(3px, 2px) rotate(0deg); }
      10% { transform: translate(-2px, -3px) rotate(-1deg); }
      20% { transform: translate(-4px, 0px) rotate(1deg); }
      30% { transform: translate(0px, 3px) rotate(0deg); }
      40% { transform: translate(2px, -2px) rotate(1deg); }
      50% { transform: translate(-2px, 3px) rotate(-1deg); }
      60% { transform: translate(-4px, 2px) rotate(0deg); }
      70% { transform: translate(3px, 2px) rotate(-1deg); }
      80% { transform: translate(-2px, -2px) rotate(1deg); }
      90% { transform: translate(3px, 3px) rotate(0deg); }
      100% { transform: translate(2px, -3px) rotate(-1deg); }
    }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.className = 'sc-overlay';
  overlay.innerHTML = `
    <div class="sc-wrapper">
      <img src="/img/screamer.png" class="sc-img" alt="" />
    </div>
  `;
  document.body.appendChild(overlay);

  let inputBuffer = "";
  const SECRET_CODE = "666";

  window.addEventListener('keydown', (e) => {
    // No interferir nunca mientras el usuario escribe en un campo real
    // (formulario de contacto, buscador, cualquier input/textarea)
    const tag = (e.target.tagName || '').toLowerCase();
    const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if (isEditable) return;

    if (e.key.length === 1) {
      inputBuffer += e.key;
      inputBuffer = inputBuffer.slice(-SECRET_CODE.length);

      if (inputBuffer === SECRET_CODE) {
        inputBuffer = "";
        triggerScreamer();
      }
    }
  });

  let audioUnlocked = false;
  document.addEventListener('click', () => { audioUnlocked = true; }, { once: true });
  document.addEventListener('keydown', () => { audioUnlocked = true; }, { once: true });

  function triggerScreamer() {
    if (audioUnlocked) {
      const screamAudio = new Audio('/audio/screamer.mp3');
      // Volumen moderado: un sobresalto a 1.0 con auriculares puede ser
      // realmente desagradable, no solo "creepy". 0.55 sigue dando el golpe
      // sin arriesgarse a hacer daño a los oídos de quien lo active.
      screamAudio.volume = 0.55;
      screamAudio.play().catch(() => {
        console.warn("[ZONA MUERTA] Audio bloqueado: requiere interacción previa en la página.");
      });
    }

    overlay.classList.remove('sc-fade');
    overlay.classList.add('sc-active');

    if (window.ZM_registerAnomaly) window.ZM_registerAnomaly();
    if (window.ZM_unlockEgg) window.ZM_unlockEgg('bestia');

    setTimeout(() => {
      overlay.classList.add('sc-fade');
      setTimeout(() => {
        overlay.classList.remove('sc-active');
      }, 1500);
    }, 1200);
  }
})();

/* =====================================================================
   10. EASTER EGG PARANORMAL: CÓDIGO sangre
   ===================================================================== */
(function () {
  if (document.getElementById('zm-blood-style')) return;

  const style = document.createElement('style');
  style.id = 'zm-blood-style';
  style.textContent = `
    .blood-container {
      position: fixed; inset: 0; z-index: 9990;
      pointer-events: none; overflow: hidden;
      transition: opacity 2.2s ease;
    }
    .blood-container::before {
      content: ''; position: absolute; inset: 0;
      box-shadow: inset 0 0 18vmax rgba(80, 0, 6, 0.55);
      animation: zm-blood-vignette 1.8s ease-out both;
    }
    .blood-container canvas {
      position: absolute; inset: 0; width: 100%; height: 100%;
      opacity: 0.93;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.45));
    }
    .blood-container.fade-out { opacity: 0; }
    @keyframes zm-blood-vignette { from { opacity: 0; } to { opacity: 1; } }
  `;
  document.head.appendChild(style);

  const SECRET = 'sangre';
  let buffer = '';
  let isActive = false;

  window.addEventListener('keydown', (e) => {
    if (isActive || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    const isEditable = ['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable;
    if (isEditable || e.key.length !== 1) return;

    buffer = (buffer + e.key.toLowerCase()).slice(-SECRET.length);
    if (buffer === SECRET) {
      buffer = '';
      isActive = true;
      triggerBloodEffect();
    }
  });

  const rand = (min, max) => min + Math.random() * (max - min);

  function triggerBloodEffect() {
    const container = document.createElement('div');
    container.className = 'blood-container';
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    document.body.appendChild(container);

    const W = window.innerWidth;
    const H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const paint = ctx.createLinearGradient(0, 0, 0, H * 0.8);
    paint.addColorStop(0, '#3a0004');
    paint.addColorStop(0.35, '#6e040b');
    paint.addColorStop(1, '#8f0a12');

    const count = Math.max(6, Math.min(16, Math.round(W / 100)));
    const drips = Array.from({ length: count }, (_, i) => ({
      x: ((i + rand(0.15, 0.85)) / count) * W,
      w: rand(3, 8),
      max: H * rand(0.15, 0.8),
      len: 0,
      delay: rand(0.2, 2),
      speed: rand(70, 190),
      phase: rand(0, 6.28),
      drop: null,
      canDrop: Math.random() < 0.55
    }));

    const splats = Array.from({ length: 3 }, () => {
      const x = Math.random() < 0.5 ? rand(0, W * 0.25) : rand(W * 0.75, W);
      const y = rand(H * 0.15, H * 0.85);
      const r = rand(9, 20);
      const dots = [{ x, y, r }];
      for (let i = 0; i < 18; i++) {
        const a = rand(0, 6.28);
        const d = rand(r * 0.8, r * 4);
        dots.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: rand(1, r * 0.28) });
      }
      return { dots, at: rand(0.1, 1.4) };
    });

    const seed = rand(0, 100);

    function circle(x, y, r) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawPool(t) {
      const grow = 1 - Math.pow(1 - Math.min(t / 1.4, 1), 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= W + 4; x += 4) {
        let y = 12 + 6 * Math.sin(x * 0.019 + seed) + 4 * Math.sin(x * 0.053 + seed * 2);
        for (const d of drips) {
          y += d.w * 2.6 * Math.exp(-Math.pow((x - d.x) / (d.w * 2.4), 2));
        }
        ctx.lineTo(x, y * grow);
      }
      ctx.lineTo(W, 0);
      ctx.closePath();
      ctx.fill();
    }

    function drawDrip(d) {
      if (d.len < 2) return;
      const center = (y) => d.x + Math.sin(y * 0.025 + d.phase) * 2.5;
      const half = (y) => d.w * (0.4 + 0.9 * Math.exp(-y / 40) + 0.25 * Math.pow(y / d.len, 4));

      const left = [];
      const right = [];
      for (let y = 0; y < d.len; y += 5) {
        left.push([center(y) - half(y), y]);
        right.push([center(y) + half(y), y]);
      }

      ctx.beginPath();
      [...left, ...right.reverse()].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.fill();

      const tx = center(d.len);
      const r = d.w * 0.95;
      circle(tx, d.len, r);

      // Brillo húmedo
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 150, 150, 0.22)';
      ctx.lineWidth = Math.max(1, d.w * 0.18);
      ctx.beginPath();
      left.forEach(([x, y]) => ctx.lineTo(x + d.w * 0.3, y));
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 190, 190, 0.55)';
      circle(tx - r * 0.35, d.len - r * 0.2, r * 0.2);
      ctx.restore();
    }

    function drawDrop(p) {
      const tail = Math.min(p.vy * 0.03, p.r * 4);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.r - tail);
      ctx.quadraticCurveTo(p.x + p.r, p.y - p.r * 0.6, p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI);
      ctx.quadraticCurveTo(p.x - p.r, p.y - p.r * 0.6, p.x, p.y - p.r - tail);
      ctx.fill();
    }

    function update(t, dt) {
      for (const d of drips) {
        if (t < d.delay) continue;
        // Avance a tirones, como un líquido real
        const jerk = 0.15 + Math.pow(Math.max(0, Math.sin(t * 2.3 + d.phase)), 2);
        const brake = Math.max(0.08, 1 - d.len / d.max);
        d.len = Math.min(d.max, d.len + d.speed * jerk * brake * dt);

        if (d.canDrop && d.len > d.max * 0.8) {
          d.canDrop = false;
          d.drop = { x: d.x + Math.sin(d.len * 0.025 + d.phase) * 2.5, y: d.len, vy: 40, r: d.w * 0.7 };
        }
        if (d.drop) {
          d.drop.vy += 900 * dt;
          d.drop.y += d.drop.vy * dt;
          if (d.drop.y > H + 40) d.drop = null;
        }
      }
    }

    function render(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = paint;
      drawPool(t);
      for (const d of drips) {
        drawDrip(d);
        if (d.drop) drawDrop(d.drop);
      }
      ctx.fillStyle = '#5c0209';
      for (const s of splats) {
        if (t > s.at) s.dots.forEach((p) => circle(p.x, p.y, p.r));
      }
    }

    let frame = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      drips.forEach((d) => { d.len = d.max * 0.6; });
      render(2);
    } else {
      let start = null;
      let last = null;
      const loop = (now) => {
        if (start === null) start = last = now;
        const t = (now - start) / 1000;
        update(t, Math.min((now - last) / 1000, 0.05));
        last = now;
        render(t);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }

    if (window.ZM_registerAnomaly) window.ZM_registerAnomaly();
    if (window.ZM_unlockEgg) window.ZM_unlockEgg('sangre');

    setTimeout(() => container.classList.add('fade-out'), 6500);
    setTimeout(() => {
      cancelAnimationFrame(frame);
      container.remove();
      isActive = false;
    }, 8800);
  }
})();