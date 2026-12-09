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
    prenota();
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
  const marks = [...mat.querySelectorAll('.mk, .mat__mark')];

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

// ── Climb: la via. Una corda sottile unisce le prese di "Cosa propongo" e si disegna scorrendo;
// ogni presa si accende (prende colore e fa un respiro) quando la via la raggiunge.
// Su desktop la via traversa da sinistra a destra all'altezza delle prese e scende o sale solo
// nello spazio tra le colonne; su telefono corre nel margine a sinistra, mai sopra il testo.
function via() {
  const wall = document.querySelector('[data-rs-wall]');
  if (!wall) return;
  const arts = [...wall.querySelectorAll('.wall-grid > article, .proposals__grid > .proposal')];
  const holds = arts.map(a => a.querySelector('.hold'));
  if (arts.length < 2) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'rs-via'); svg.setAttribute('aria-hidden', 'true');
  wall.insertBefore(svg, wall.firstChild);
  let segs = [], vertical = false, pts = [], best = 0, lit = new Set();

  const accendi = i => {
    if (lit.has(i)) return; lit.add(i);
    const h = holds[i]; h.classList.add('rs-lit');
    animate(h, { scale: [{ from: 1, to: 1.14, duration: 500, ease: 'outQuad' }, { to: 1, duration: 800, ease: 'inOutSine' }],
      onComplete: () => (h.style.transform = '') });
  };

  const misura = () => {
    const W = wall.offsetWidth, H = wall.offsetHeight;
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // posizioni con offsetTop/offsetLeft (gli article sono dentro .wall, che è il riferimento)
    pts = arts.map(a => ({ x: a.offsetLeft, cx: a.offsetLeft + 30, cy: a.offsetTop + 25 }));
    // telefono (colonna unica) o tablet (2 + 1): se una presa sta su un'altra riga, la via segue lo sguardo
    vertical = pts.some((p, i) => i && p.cy - pts[i - 1].cy > 120);
    svg.innerHTML = '';
    segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      let d;
      if (b.cy - a.cy > 120) {
        const g = Math.max(8, Math.min(...pts.map(p => p.x)) / 2);   // il margine a sinistra della parete
        d = `M${a.x - 4} ${a.cy} C${g} ${a.cy} ${g} ${a.cy} ${g} ${a.cy + 26} L${g} ${b.cy - 26} C${g} ${b.cy} ${g} ${b.cy} ${b.x - 4} ${b.cy}`;
      } else {
        const gx = b.x - 22;                          // a metà dello spazio tra le colonne
        d = `M${a.cx + 34} ${a.cy} L${gx - 10} ${a.cy} C${gx + 8} ${a.cy} ${gx + 2} ${b.cy} ${b.x - 4} ${b.cy}`;
      }
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
      const L = path.getTotalLength();
      path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
      segs.push({ path, L, drawn: 0 });
    }
    best = 0; aggiorna(true);
  };

  // avanzamento monotono: la via non torna indietro risalendo la pagina
  const aggiorna = (redraw) => {
    const r = wall.getBoundingClientRect(), vh = innerHeight;
    let prog = [];
    if (vertical) {
      const T = vh * 0.72 - r.top;                    // la "linea dello sguardo" in coordinate della parete
      if (T > pts[0].cy) accendi(0);
      prog = segs.map((_, i) => Math.min(1, Math.max(0, (T - pts[i].cy) / Math.max(160, pts[i + 1].cy - pts[i].cy))));
    } else {
      const P = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
      if (P > 0) accendi(0);
      const tot = segs.reduce((t, sg) => t + sg.L, 0);
      let rem = P * tot;
      prog = segs.map(sg => { const q = Math.min(1, rem / sg.L); rem = Math.max(0, rem - sg.L); return q; });
    }
    prog.forEach((q, i) => {
      const sg = segs[i];
      q = Math.max(q, sg.drawn);
      if (q !== sg.drawn || redraw) { sg.drawn = q; sg.path.style.strokeDashoffset = sg.L * (1 - q); }
      if (q >= 1) accendi(i + 1);
    });
  };

  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; aggiorna(); }); }, { passive: true });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
    const keep = segs.map(sg => sg.drawn); misura(); segs.forEach((sg, i) => { sg.drawn = keep[i] || 0; sg.path.style.strokeDashoffset = sg.L * (1 - sg.drawn); });
  }, 150); });
  misura();
}

const LIN = 1600, LOUT = 2400;               // respiro lungo: inspirazione 1,6 s, espirazione 2,4 s

// Avvia fn una volta quando el entra nello schermo; se è già sopra (arrivo da un link interno), chiama subito fine.
function unaVolta(el, fn, fine, margin = '0px 0px -15% 0px') {
  const io = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { io.disconnect(); fn(); }
    else if (en.boundingClientRect.bottom < 0) { io.disconnect(); fine(); }
  }, { rootMargin: margin });
  io.observe(el);
}

// ── Newsletter "Ritmi Ancestrali": un arco di giornata. Il sole sale e scende lungo l'arco
// (un respiro lungo) e al tramonto diventa luna. Disegnato una volta sola, il modulo resta fermo.
function giornata() {
  const sec = document.querySelector('[data-rs-giornata]');
  if (!sec) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'rs-arco'); svg.setAttribute('viewBox', '0 0 200 112'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<line x1="2" y1="102" x2="198" y2="102" class="rs-oriz"/>' +
    '<path d="M14 102 A86 86 0 0 1 186 102" class="rs-arc"/>' +
    '<g class="rs-astro"><circle r="8" class="rs-sole"/><circle r="8" cx="16" cy="-5" class="rs-ombra"/></g>';
  sec.appendChild(svg);
  const arc = svg.querySelector('.rs-arc'), astro = svg.querySelector('.rs-astro');
  const sole = svg.querySelector('.rs-sole'), ombra = svg.querySelector('.rs-ombra');
  const L = arc.getTotalLength();
  arc.style.strokeDasharray = L;
  const st = { t: 0, o: 16 };
  const draw = () => {
    const pt = arc.getPointAtLength(L * st.t);
    arc.style.strokeDashoffset = L * (1 - st.t);
    astro.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    ombra.setAttribute('cx', st.o);
  };
  const luna = () => { st.t = 1; st.o = 6; draw(); sole.style.fill = '#F3E6C4'; ombra.style.opacity = 1; svg.classList.add('rs-notte'); };
  draw();
  unaVolta(sec, () => {
    const tl = createTimeline({ onUpdate: draw });
    tl.add(st, { t: 0.5, duration: LIN, ease: 'outQuad' })          // inspirazione: il sole sale
      .add(st, { t: 1, duration: LOUT, ease: 'inOutSine' })          // espirazione: tramonta
      .add(sole, { fill: { from: '#D9A04A', to: '#F3E6C4' }, duration: 900, ease: 'inOutSine' })
      .add(ombra, { opacity: { from: 0, to: 1 }, duration: 300 }, '<<')
      .add(st, { o: 6, duration: 900, ease: 'inOutSine' }, '<<')    // l'ombra scivola: falce di luna
      .then(() => svg.classList.add('rs-notte'));
  }, luna, '0px 0px -30% 0px');
}

// ── Prenota: il pulsante dell'header fa un solo respiro lungo, dopo l'apertura, poi resta fermo.
function prenota() {
  const b = document.querySelector('.hdr-cta');
  if (!b) return;
  animate(b, { scale: [{ from: 1, to: 1.05, duration: LIN, ease: 'inOutSine' }, { to: 1, duration: LOUT, ease: 'inOutSine' }],
    delay: 300, onComplete: () => (b.style.transform = '') });
}

// ── Saluto finale: le tre righe arrivano piano, a un respiro l'una dall'altra, poi la firma.
function saluto() {
  const sec = document.querySelector('[data-rs-saluto]');
  if (!sec) return;
  const righe = [...sec.querySelectorAll('.rs-l')];
  const coda = [...sec.querySelectorAll('[data-rs-coda]')];
  const tutti = [...righe, ...coda];
  const fine = () => { tutti.forEach(el => el.classList.add('rs-in')); pulisci(tutti); };
  unaVolta(sec, () => {
    const tl = createTimeline();
    righe.forEach((r, i) => tl.add(r, respiro(14, 1, 1, LIN, LOUT), i * 1400));
    tl.add(coda, respiro(8, 1, 1, LIN * 0.6, LOUT * 0.6), righe.length * 1400 + 200);
    tl.then(fine);
  }, fine, '0px 0px -20% 0px');
}

function avvia() {
  if (!root.classList.contains('rs-js')) return;   // senza JS o con "riduci movimento": tutto fermo e visibile
  root.classList.add('rs-run');
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 500))]).then(() => {
    apertura();
    tappetino();
    via();
    giornata();
    saluto();
    respiriAllIngresso(document);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
else avvia();
