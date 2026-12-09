// Yoga con Mey — il respiro. Sezione 1: apertura.
import { createTimeline } from 'animejs/timeline';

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

function avvia() {
  if (!root.classList.contains('rs-js')) return;   // senza JS o con "riduci movimento": tutto fermo e visibile
  root.classList.add('rs-run');
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 500))]).then(apertura);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
else avvia();
