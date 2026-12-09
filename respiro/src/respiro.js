// Yoga con Mey — il respiro. Sezione 1: apertura.
import { createTimeline } from 'animejs/timeline';
import { animate } from 'animejs/animation';

const root = document.documentElement;
const IN = 700, OUT = 1000;                 // respiro corto: inspirazione 0,7 s, espirazione 1 s

// Il gesto: sale e si apre appena oltre il riposo (inspirazione), poi si posa (espirazione).
// Il testo respira un po' più svelto delle foto (0,6 + 0,9 s), sempre nel rapporto 2:3.
function respiro(dy = 14, s0 = 1, s1 = 1, inn = IN, out = OUT) {
  const p = {
    opacity: [{ from: 0, to: 1, duration: inn, ease: 'outQuad' }, { to: 1, duration: out }],
    y: [{ from: dy, to: -2, duration: inn, ease: 'outQuad' }, { to: 0, duration: out, ease: 'inOutSine' }],
  };
  if (s0 !== 1) p.scale = [{ from: s0, to: s1, duration: inn, ease: 'outQuad' }, { to: 1, duration: out, ease: 'inOutSine' }];
  return p;
}

// Divide il titolo in parole e le raggruppa per riga (offsetTop, non misure trasformate).
function righe(h) {
  if (!h.dataset.rsSplit) {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(w => `<span class="rs-w" aria-hidden="true">${w}</span>`).join(' ');
    h.dataset.rsSplit = '1';
  }
  const lines = [];
  let top = null;
  h.querySelectorAll('.rs-w').forEach(w => {
    if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
    lines[lines.length - 1].push(w);
  });
  return lines;
}

function pulisci(els) {
  els.forEach(el => { el.style.transform = ''; el.style.opacity = ''; });
}

function apertura() {
  const hero = document.querySelector('[data-rs-hero]');
  if (!hero) return;
  const doors = [...hero.querySelectorAll('[data-rs="door"]')];
  const imgs = doors.map(d => d.querySelector('img'));
  const eyebrow = hero.querySelector('[data-rs="eyebrow"]');
  const h1 = hero.querySelector('[data-rs="h1"]');
  const sub = hero.querySelector('[data-rs="sub"]');
  const rating = hero.querySelector('[data-rs="rating"]');
  const stars = [...hero.querySelectorAll('.rs-star')];
  const lines = righe(h1);
  h1.style.opacity = 1;

  const tl = createTimeline({ autoplay: true });
  // Le due porte respirano insieme, sfasate di poco; la foto si apre dentro la cornice.
  doors.forEach((d, i) => {
    tl.add(d, respiro(16, 0.97, 1.006), i * 120);
    tl.add(imgs[i], { scale: { from: 1.06, to: 1 }, duration: IN + OUT, ease: 'inOutSine' }, i * 120);
  });
  // Il testo arriva una riga alla volta.
  const T = (dy) => respiro(dy, 1, 1, 600, 900);
  tl.add(eyebrow, T(10), 40);
  let t = 100;
  lines.forEach(words => { tl.add(words, T(18), t); t += 90; });
  tl.add(sub, T(12), t + 10);
  tl.add(rating, T(10), t + 70);
  // Le cinque stelle si riempiono una alla volta.
  tl.add(stars, { color: { from: '#D3C7B4', to: '#8A5410' }, duration: 300, ease: 'outQuad', delay: (_, i) => i * 90 }, t + 330);

  tl.then(() => {
    pulisci([...doors, ...imgs, eyebrow, sub, rating, ...h1.querySelectorAll('.rs-w')]);
    stars.forEach(s => (s.style.color = ''));
    root.classList.add('rs-done');
  });
  window.__rsApertura = tl;
}

// ── Respiro all'ingresso: ogni elemento [data-rs="b"] respira quando entra nello schermo.
// Quelli che entrano insieme (le tre card su desktop) partono sfasati di 150 ms.
function respiriAllIngresso(scope) {
  // quelli dentro il tappetino aspettano che sia srotolato
  const els = [...scope.querySelectorAll('[data-rs="b"]')].filter(el => scope !== document || !el.closest('[data-rs-mat]'));
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    let k = 0;
    entries.forEach(en => {
      const el = en.target;
      if (en.isIntersecting) {
        io.unobserve(el);
        animate(el, { ...respiro(16, 1, 1, 600, 900), delay: k++ * 150, onComplete: () => { el.classList.add('rs-in'); pulisci([el]); } });
      } else if (en.boundingClientRect.bottom < 0) {   // già sopra lo schermo (arrivo da un link interno): subito visibile
        io.unobserve(el); el.classList.add('rs-in');
      }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  els.forEach(el => io.observe(el));
}

// ── Yoga: il tappetino si srotola. Su desktop da sinistra, su telefono dall'alto (è lungo e stretto).
// Un rotolo segue il bordo che si apre e si assottiglia man mano.
function tappetino() {
  const mat = document.querySelector('[data-rs-mat]');
  if (!mat) return;
  const wrap = mat.parentElement;
  const R = parseFloat(getComputedStyle(mat).borderTopLeftRadius) || 28;
  const roll = document.createElement('div');
  roll.className = 'rs-roll'; roll.setAttribute('aria-hidden', 'true');
  wrap.appendChild(roll);
  const marks = [...mat.querySelectorAll('.mk')];

  const fine = () => {
    mat.style.clipPath = ''; mat.classList.add('rs-open'); roll.remove();
    respiriAllIngresso(mat);
    animate(marks, { scale: { from: 0, to: 1 }, opacity: { from: 0, to: 1 }, duration: 700, ease: 'outQuad', delay: (_, i) => i * 80,
      onComplete: () => pulisci(marks) });
  };

  const srotola = () => {
    const vertical = innerWidth < 640;
    // misure senza trasformazioni: offsetTop/offsetLeft rispetto al contenitore
    const x0 = mat.offsetLeft, y0 = mat.offsetTop, W = mat.offsetWidth, H = mat.offsetHeight;
    const L = vertical ? H : W;
    // sul telefono il tratto visibile si srotola con calma, il resto (fuori schermo) in fretta
    const vis = vertical ? Math.min(L, Math.max(240, innerHeight - mat.getBoundingClientRect().top)) : L;
    const st = { e: 0 };
    const draw = () => {
      const e = st.e, left = L - e;
      mat.style.clipPath = vertical ? `inset(0 0 ${left}px 0 round ${R}px)` : `inset(0 ${left}px 0 0 round ${R}px)`;
      const d = 34 - 26 * (e / L);                       // il rotolo si assottiglia: da 34 a 8 px
      if (vertical) Object.assign(roll.style, { left: x0 + 'px', width: W + 'px', top: (y0 + e - d / 2) + 'px', height: d + 'px', borderRadius: d / 2 + 'px' });
      else Object.assign(roll.style, { top: y0 + 'px', height: H + 'px', left: (x0 + e - d / 2) + 'px', width: d + 'px', borderRadius: d / 2 + 'px' });
    };
    roll.classList.toggle('rs-roll-v', vertical);
    roll.style.opacity = 1;
    draw();
    const tl = createTimeline({ onUpdate: draw, onComplete: fine });
    tl.add(st, { e: vis, duration: vertical ? 1600 : 1800, ease: 'inOutSine' });
    if (vis < L) tl.add(st, { e: L, duration: 350, ease: 'inQuad' });
    tl.add(roll, { opacity: 0, duration: 300, ease: 'outQuad' }, '-=300');
  };

  const io = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { io.disconnect(); srotola(); }
    else if (en.boundingClientRect.top < 0) { io.disconnect(); fine(); }   // già passato: aperto subito
  }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(mat);
}

function avvia() {
  if (!root.classList.contains('rs-js')) return;   // senza JS o con "riduci movimento": tutto fermo e visibile
  root.classList.add('rs-run');
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 500))]).then(() => {
    apertura();
    tappetino();
    respiriAllIngresso(document);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
else avvia();
