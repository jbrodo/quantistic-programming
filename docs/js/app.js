{
const A = window.anime || null;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const D = ms => RM ? 1 : ms;
const $ = id => document.getElementById(id);
const pct = x => (Math.round(x * 1000) / 10).toLocaleString('it-IT') + '%';
// animate helper: falls back to an instant change without anime.js
function tween(obj, to, ms, onUpdate, onComplete, ease) {
  if (!A) { Object.assign(obj, to); onUpdate && onUpdate(); onComplete && onComplete(); return; }
  A.animate(obj, Object.assign({}, to, { duration: D(ms), ease: ease || 'inOutQuad', onUpdate: () => onUpdate && onUpdate(), onComplete: () => onComplete && onComplete() }));
}

/* ---------- lessons index ---------- */
const lessons = [
  ['lezione-1', 'Il qubit', 'Sfera di Bloch e misura'],
  ['lezione-2', 'I gate', 'Rotazioni e circuiti'],
  ['lezione-3', 'Entanglement', 'Lo stato di Bell'],
  ['lezione-4', 'Interferenza', "L'algoritmo di Grover"],
  ['lezione-5', 'Hardware reale', 'Rumore, cloud, servizi'],
  ['lezione-6', 'Il primo programma', 'Qiskit ed esempi']
];
$('toc').innerHTML = lessons.map((l, i) => `<li><a href="#${l[0]}">${i + 1}. ${l[1]}<small>${l[2]}</small></a></li>`).join('');
$('nav').innerHTML = lessons.map((l, i) => `<a href="#${l[0]}">${i + 1}. ${l[1]}</a>`).join('');
const navLinks = [...$('nav').querySelectorAll('a')];
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('section.lesson').forEach(s => secObs.observe(s));

/* ---------- Bloch sphere ---------- */
function Bloch(svg) {
  const cx = 160, cy = 160, R = 118, az = -0.62, el = 0.32;
  svg.setAttribute('viewBox', '0 0 320 320');
  const P = (x, y, z) => {
    const x1 = x * Math.cos(az) - y * Math.sin(az), y1 = x * Math.sin(az) + y * Math.cos(az);
    return [cx + R * y1, cy - R * (z * Math.cos(el) - x1 * Math.sin(el)), x1];
  };
  const ring = f => { let fr = '', bk = '', pf = null, pb = null;
    for (let i = 0; i <= 96; i++) { const t = i / 96 * 2 * Math.PI, p = P(...f(t)), front = p[2] >= 0;
      if (front) { fr += (pf ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); pf = 1; pb = null; }
      else { bk += (pb ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); pb = 1; pf = null; } }
    return `<path class="sph" d="${fr}"/><path class="sph eqb" d="${bk}"/>`; };
  const ax = (a, b) => { const p = P(...a), q = P(...b); return `<line class="ax" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; };
  const lb = (v, t) => { const p = P(...v); return `<text class="lbl" x="${p[0]}" y="${p[1] + 5}" text-anchor="middle">${t}</text>`; };
  svg.innerHTML = `<circle class="sph" cx="${cx}" cy="${cy}" r="${R}"/>` +
    ring(t => [Math.cos(t), Math.sin(t), 0]) + ring(t => [0, Math.sin(t), Math.cos(t)]) +
    ax([-1, 0, 0], [1, 0, 0]) + ax([0, -1, 0], [0, 1, 0]) + ax([0, 0, -1], [0, 0, 1]) +
    lb([0, 0, 1.17], '|0⟩') + lb([0, 0, -1.2], '|1⟩') + lb([1.28, 0, 0], '|+⟩') + lb([0, 1.2, 0], '|+i⟩') +
    `<polyline class="trail"/><line class="drop"/><line class="vec"/><circle class="head" r="7"/>`;
  const vec = svg.querySelector('.vec'), head = svg.querySelector('.head'), drop = svg.querySelector('.drop'), trail = svg.querySelector('.trail');
  let pts = [];
  return {
    v: [0, 0, 1],
    set(v, keepTrail) {
      this.v = v; const p = P(...v), q = P(v[0], v[1], 0);
      vec.setAttribute('x1', cx); vec.setAttribute('y1', cy); vec.setAttribute('x2', p[0]); vec.setAttribute('y2', p[1]);
      head.setAttribute('cx', p[0]); head.setAttribute('cy', p[1]);
      drop.setAttribute('x1', p[0]); drop.setAttribute('y1', p[1]); drop.setAttribute('x2', q[0]); drop.setAttribute('y2', q[1]);
      if (keepTrail) { pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); if (pts.length > 160) pts.shift(); } else pts = [];
      trail.setAttribute('points', pts.join(' '));
    }
  };
}
const sph = (t, f) => [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)];
const rot = (v, n, a) => { // Rodrigues
  const c = Math.cos(a), s = Math.sin(a), d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
  const cr = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
  return [0, 1, 2].map(i => v[i] * c + cr[i] * s + n[i] * d * (1 - c));
};

/* hero */
const hero = Bloch($('heroBloch'));
const hs = { t: 0 };
const heroDraw = () => hero.set(sph(1.05 + 0.35 * Math.sin(hs.t * 2), hs.t), true);
heroDraw();
if (A && !RM) A.animate(hs, { t: Math.PI * 2, duration: 9000, ease: 'linear', loop: true, onUpdate: heroDraw });

/* ---------- lesson 1: sphere + measure ---------- */
const b1 = Bloch($('b1'));
function upd1() {
  const th = +$('th').value, ph = +$('ph').value, t = th * Math.PI / 180, f = ph * Math.PI / 180;
  b1.set(sph(t, f));
  $('thv').textContent = th + '°'; $('phv').textContent = ph + '°';
  const a = Math.cos(t / 2), b = Math.sin(t / 2), p0 = a * a;
  $('amp').textContent = `α = ${a.toFixed(2).replace('.', ',')}   β = ${b.toFixed(2).replace('.', ',')} · e^(i·${ph}°)`;
  $('p0').textContent = pct(p0); $('p1').textContent = pct(1 - p0);
  $('p0b').style.width = p0 * 100 + '%'; $('p1b').style.width = (1 - p0) * 100 + '%';
  $('mstate').textContent = `Stato attuale: P(0) = ${pct(p0)}`;
  return p0;
}
$('th').addEventListener('input', upd1); $('ph').addEventListener('input', upd1); upd1();

const grid = $('mgrid');
grid.innerHTML = Array.from({ length: 100 }, () => '<span></span>').join('');
const cells = [...grid.children];
$('mrun').addEventListener('click', () => {
  const p0 = upd1(); let n0 = 0;
  cells.forEach(c => { const z = Math.random() < p0; if (z) n0++; c.className = z ? 'z' : 'u'; c.textContent = z ? '0' : '1'; });
  if (A) A.animate(cells, { scale: { from: 0, to: 1 }, opacity: { from: 0, to: 1 }, delay: A.stagger(RM ? 0 : 12), duration: D(260), ease: 'outBack' });
  const c = { a: +$('m0').textContent, b: +$('m1').textContent };
  tween(c, { a: n0, b: 100 - n0 }, 1300, () => {
    $('m0').textContent = Math.round(c.a); $('m1').textContent = Math.round(c.b);
    $('m0b').style.width = c.a + '%'; $('m1b').style.width = c.b + '%';
  });
});

/* ---------- lesson 2: gates ---------- */
const b2 = Bloch($('b2')); b2.set([0, 0, 1]);
const r2 = Math.SQRT1_2;
const gates = { X: [[1, 0, 0], Math.PI], Y: [[0, 1, 0], Math.PI], Z: [[0, 0, 1], Math.PI], H: [[r2, 0, r2], Math.PI], S: [[0, 0, 1], Math.PI / 2] };
const named = [[[0, 0, 1], '|0⟩'], [[0, 0, -1], '|1⟩'], [[1, 0, 0], '|+⟩'], [[-1, 0, 0], '|−⟩'], [[0, 1, 0], '|+i⟩'], [[0, -1, 0], '|−i⟩']];
const gbtn = [...document.querySelectorAll('[data-g]')];
let hist = [];
function gname(v) { for (const [w, n] of named) if (Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) < 1e-6) return n;
  return `(${v.map(x => x.toFixed(2)).join('; ')})`; }
function renderHist() {
  $('ghist').innerHTML = hist.length ? hist.map(g => `<span>${g}</span>`).join('') : '<span class="plain note">Nessun gate: il qubit parte da |0⟩.</span>';
  if (A && hist.length) A.animate($('ghist').lastElementChild, { scale: { from: 0.4, to: 1 }, opacity: { from: 0, to: 1 }, duration: D(300), ease: 'outBack' });
}
renderHist();
gbtn.forEach(b => b.addEventListener('click', () => {
  const [n, ang] = gates[b.dataset.g], v0 = b2.v.slice(), s = { a: 0 };
  gbtn.forEach(x => x.disabled = true);
  hist.push(b.dataset.g); renderHist();
  tween(s, { a: ang }, 900, () => b2.set(rot(v0, n, s.a), true), () => {
    const v = rot(v0, n, ang).map(x => Math.abs(x) < 1e-9 ? 0 : x); b2.set(v, true);
    $('gstate').textContent = gname(v); gbtn.forEach(x => x.disabled = false);
  });
}));
$('greset').addEventListener('click', () => { hist = []; renderHist(); b2.set([0, 0, 1]); $('gstate').textContent = '|0⟩'; });

/* ---------- lesson 3: Bell ---------- */
$('bell').innerHTML = `
  <text x="14" y="56">q0</text><text x="14" y="126">q1</text>
  <line class="w" x1="50" y1="50" x2="420" y2="50"/><line class="w" x1="50" y1="120" x2="420" y2="120"/>
  <rect class="g" x="110" y="30" width="40" height="40" rx="6"/><text x="130" y="56" text-anchor="middle">H</text>
  <g id="cx"><line class="sk w" x1="240" y1="50" x2="240" y2="134"/><circle class="fb" cx="240" cy="50" r="7"/>
  <circle cx="240" cy="120" r="15" class="g"/><line class="sk" x1="225" y1="120" x2="255" y2="120"/></g>
  <rect class="g" x="320" y="32" width="44" height="36" rx="6"/><path class="skn" d="M328 60a14 14 0 0 1 28 0M342 60l9-14"/>
  <rect class="g" x="320" y="102" width="44" height="36" rx="6"/><path class="skn" d="M328 130a14 14 0 0 1 28 0M342 130l9-14"/>
  <text id="o0" x="460" y="56" text-anchor="middle">?</text><text id="o1" x="460" y="126" text-anchor="middle">?</text>
  <circle class="pulse" id="pu0" cx="50" cy="50" r="7" opacity="0"/><circle class="pulse" id="pu1" cx="50" cy="120" r="7" opacity="0"/>`;
$('bnocx').addEventListener('change', e => $('cx').classList.toggle('dim', e.target.checked));
$('brun').addEventListener('click', () => {
  const nocx = $('bnocx').checked, shots = Array.from({ length: 20 }, () => { const a = Math.random() < 0.5 ? 1 : 0; return [a, nocx ? 0 : a]; });
  $('brun').disabled = true;
  const show = () => {
    const last = shots.at(-1); $('o0').textContent = last[0]; $('o1').textContent = last[1];
    $('bpairs').innerHTML = shots.map(s => `<span class="${s[0] === s[1] ? 'same' : 'diff'}">${s[0]}${s[1]}</span>`).join('');
    if (A) A.animate($('bpairs').children, { translateY: { from: -14, to: 0 }, opacity: { from: 0, to: 1 }, delay: A.stagger(RM ? 0 : 45), duration: D(320), ease: 'outQuad' });
    const same = shots.filter(s => s[0] === s[1]).length;
    $('bsum').textContent = `Risultati uguali in ${same} shot su 20. ` + (nocx ? 'Senza CNOT q1 resta 0 e q0 è casuale: nessuna correlazione.' : 'Con il CNOT escono solo 00 e 11.');
    $('brun').disabled = false;
  };
  if (!A || RM) { show(); return; }
  A.animate(['#pu0', '#pu1'], { cx: { from: 50, to: 420 }, opacity: [{ to: 1, duration: 100 }, { to: 1, duration: 1000 }, { to: 0, duration: 150 }], duration: 1250, ease: 'inOutSine', onComplete: show });
});

/* ---------- lesson 4: Grover ---------- */
const N = 8, labels = Array.from({ length: N }, (_, i) => i.toString(2).padStart(3, '0'));
let marked = 5, it = 0;
const amp = {}; const reset4 = () => { labels.forEach((_, i) => amp['a' + i] = 1 / Math.sqrt(N)); it = 0; };
reset4();
$('amps').insertAdjacentHTML('beforeend', labels.map((l, i) => `<button aria-label="Cerca ${l}" data-i="${i}"><i></i></button>`).join(''));
const bars = [...$('amps').querySelectorAll('button')];
function draw4() {
  const H = $('amps').clientHeight / 2 * 0.95;
  bars.forEach((b, i) => { const a = amp['a' + i], h = Math.abs(a) * H, s = b.firstChild.style;
    s.height = h + 'px'; if (a >= 0) { s.bottom = '50%'; s.top = ''; } else { s.top = '50%'; s.bottom = ''; }
    b.classList.toggle('mk', i === marked); });
  $('ticks').innerHTML = labels.map((l, i) => `<span class="${i === marked ? 'mk' : ''}">${l}</span>`).join('');
  $('gmk').textContent = labels[marked]; $('gp').textContent = pct(amp['a' + marked] ** 2); $('git').textContent = 'iterazioni: ' + it;
}
const ro4 = new ResizeObserver(draw4); ro4.observe($('amps'));
const gb = ['gor', 'gdi', 'gstep', 'grs'].map($);
const lock = on => gb.forEach(b => b.disabled = on);
function oracle(done) { const t = {}; t['a' + marked] = -amp['a' + marked]; tween(amp, t, 700, draw4, done); }
function diffuse(done) {
  const m = labels.reduce((s, _, i) => s + amp['a' + i], 0) / N, H = $('amps').clientHeight / 2 * 0.95, ml = $('mean');
  ml.style.top = ($('amps').clientHeight / 2 - m * H) + 'px';
  const t = {}; labels.forEach((_, i) => t['a' + i] = 2 * m - amp['a' + i]);
  const fin = () => { if (A) A.animate(ml, { opacity: 0, duration: D(400) }); else ml.style.opacity = 0; done && done(); };
  if (A) A.animate(ml, { opacity: 1, duration: D(300), onComplete: () => tween(amp, t, 900, draw4, fin) });
  else { Object.assign(amp, t); draw4(); fin(); }
}
let half = false;
$('gor').addEventListener('click', () => { lock(true); oracle(() => { half = true; lock(false); }); });
$('gdi').addEventListener('click', () => { lock(true); diffuse(() => { if (half) it++; half = false; draw4(); lock(false); }); });
$('gstep').addEventListener('click', () => { lock(true); oracle(() => diffuse(() => { it++; half = false; draw4(); lock(false); })); });
$('grs').addEventListener('click', () => { const t = {}; labels.forEach((_, i) => t['a' + i] = 1 / Math.sqrt(N)); it = 0; half = false; lock(true); tween(amp, t, 600, draw4, () => { draw4(); lock(false); }); });
bars.forEach(b => b.addEventListener('click', () => { marked = +b.dataset.i; reset4(); half = false; draw4(); }));

/* ---------- lesson 5: noise ---------- */
const outs = ['00', '01', '10', '11'];
$('nrows').innerHTML = outs.map(o => `<div class="prob"><span class="ket">${o}</span><div class="bar"><i class="${o === '01' || o === '10' ? 'one' : ''}"></i></div><span>0%</span></div>`).join('');
const nb = [...$('nrows').querySelectorAll('i')], nt = [...$('nrows').querySelectorAll('.prob > span:last-child')];
function noise() {
  const p = $('nz').value / 100, v = [(1 - p) / 2, p / 2, p / 2, (1 - p) / 2];
  $('nzv').textContent = $('nz').value + '%';
  v.forEach((x, i) => { nt[i].textContent = pct(x); });
  if (A) A.animate(nb, { width: (_, i) => v[i] * 100 + '%', duration: D(450), ease: 'outQuad' });
  else nb.forEach((b, i) => b.style.width = v[i] * 100 + '%');
}
$('nz').addEventListener('input', noise); noise();

/* pipeline */
const steps = [
  ['Scrivi il circuito', 'Python e un SDK come Qiskit'], ['Simula in locale', 'Gratis, risultato ideale'],
  ['Transpila', 'Gate nativi e collegamenti del chip'], ['Invia il job', 'Al servizio cloud, con N shot'],
  ['Coda', 'Da minuti a ore'], ['Esecuzione', 'Il QPU ripete il circuito', 'qpu'], ['Conteggi', 'Es. 00: 489, 11: 497, 01: 8, 10: 6']
];
$('pipe').innerHTML = steps.map(s => `<li class="${s[2] || ''}"><b>${s[0]}</b><small>${s[1]}</small></li>`).join('');
const li = [...$('pipe').children];
$('prun').addEventListener('click', () => {
  li.forEach(l => l.classList.remove('on')); $('prun').disabled = true;
  const end = () => { $('pstat').textContent = 'Job completato: conteggi pronti.'; $('prun').disabled = false; };
  if (!A || RM) { li.forEach(l => l.classList.add('on')); end(); return; }
  const tl = A.createTimeline({ onComplete: end });
  li.forEach((l, i) => tl.add(l, { scale: { from: 1.07, to: 1 }, duration: i === 4 ? 1100 : 550, ease: 'outQuad',
    onBegin: () => { l.classList.add('on'); $('pstat').textContent = steps[i][0] + '…'; } }));
});

/* services */
const svc = [
  ['IBM Quantum', 'Gratis', 'Piano Open: fino a 10 minuti di processore ogni 28 giorni su chip con oltre 100 qubit. A consumo da 96 $ al minuto.', 'https://quantum.cloud.ibm.com/docs/guides/plans-overview'],
  ['Amazon Braket', 'da 1,75 $', 'Per 1.000 shot su IQM Garnet: 0,30 $ a task più un prezzo a shot. Offre ioni (IonQ, AQT), superconduttori (IQM, Rigetti) e atomi neutri (QuEra).', 'https://aws.amazon.com/braket/pricing/'],
  ['Azure Quantum', 'A consumo', 'Processori IonQ, Quantinuum, Pasqal e Rigetti, con simulatori IonQ e Rigetti gratuiti. Programmabile anche in Q#.', 'https://learn.microsoft.com/azure/quantum/pricing']
];
$('svc').innerHTML = svc.map(s => `<article><h4>${s[0]}</h4><div class="big">${s[1]}</div><p>${s[2]} <a href="${s[3]}">Prezzi</a></p></article>`).join('');

/* ---------- lesson 6: code + examples ---------- */
const code = `from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2 as Sampler

# Circuito: H sul qubit 0, CNOT 0 -> 1, misura
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()

# Simulatore locale: circa 50% 00 e 50% 11
sim = StatevectorSampler().run([qc], shots=1000).result()
print("Simulatore:", sim[0].data.meas.get_counts())

# Processore IBM reale (credenziali da quantum.cloud.ibm.com)
service = QiskitRuntimeService(channel="ibm_quantum_platform",
                               token="LA_TUA_API_KEY", instance="LA_TUA_INSTANCE")
backend = service.least_busy(operational=True, simulator=False)
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
job = Sampler(mode=backend).run([pm.run(qc)], shots=1000)
print("Hardware:", job.result()[0].data.meas.get_counts())`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
$('code').innerHTML = code.split('\n').map(l => l.trim().startsWith('#') ? `<span class="c">${esc(l)}</span>` : esc(l)).join('\n');
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(code); $('copy').textContent = 'Copiato'; }
  catch (e) { $('copy').textContent = 'Seleziona e copia'; }
  setTimeout(() => $('copy').textContent = 'Copia', 1800);
});
const repo = 'https://github.com/jbrodo/quantistic-programming/blob/main/esempi/';
const ex = [
  ['01_stato_bell.py', 'Lezione 3: sovrapposizione ed entanglement su 2 qubit'],
  ['02_ghz.py', 'Lezione 3: entanglement su N qubit'],
  ['03_teletrasporto.py', 'Lezione 3: teletrasporto di uno stato con una coppia di Bell'],
  ['04_grover.py', 'Lezione 4: ricerca di Grover su 3 qubit'],
  ['05_vqe.py', 'Lezione 5: VQE, energia della molecola H2 con un ottimizzatore classico'],
  ['06_esegui_su_ibm.py', 'Lezione 6: lo stato di Bell su un vero processore IBM'],
  ['07_braket_locale.py', 'Lezione 6: lo stesso circuito con Amazon Braket']
];
$('ex').innerHTML = ex.map(e => `<li><a href="${repo}${e[0]}"><code>${e[0]}</code></a><span>${e[1]}</span></li>`).join('');

/* external links: no opener, no referrer */
document.querySelectorAll('a[href^="http"]').forEach(a => a.rel = 'noopener noreferrer');

/* ---------- entrance animations ---------- */
if (A && !RM) {
  const tops = [...document.querySelectorAll('.topic, section.lesson h2, section.lesson .intro')];
  tops.forEach(t => t.style.opacity = 0);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    A.animate(e.target, { opacity: { from: 0, to: 1 }, translateY: { from: 28, to: 0 }, duration: 750, ease: 'outQuad' });
  }), { rootMargin: '0px 0px -8% 0px' });
  tops.forEach(t => io.observe(t));
}

/* ---------- privacy and consent ----------
   Optional services (e.g. analytics) are declared in js/servizi-opzionali.js.
   With none declared the banner never appears and nothing is stored.
   A service's load() runs only after the visitor accepts it; nothing optional
   is requested before that. The choice is kept for 6 months, then asked again,
   and is asked again whenever the list of services changes. */
const OPTIONAL = Array.isArray(window.SERVIZI_OPZIONALI) ? window.SERVIZI_OPZIONALI : [];
const KEY = 'consenso', MAX_AGE = 182 * 864e5, VERSION = OPTIONAL.map(s => s.id).sort().join(',');
const loaded = new Set();
const read = () => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    if (!c || c.versione !== VERSION || !(Date.now() - Date.parse(c.data) < MAX_AGE)) return null;
    return c.scelte || null;
  } catch (e) { return null; }
};
const save = scelte => { try { localStorage.setItem(KEY, JSON.stringify({ versione: VERSION, data: new Date().toISOString(), scelte })); } catch (e) {} };
const apply = c => OPTIONAL.forEach(s => { if (c && c[s.id] && !loaded.has(s.id)) { loaded.add(s.id); try { s.load(); } catch (e) {} } });
const commit = c => {
  const revoked = [...loaded].some(id => !c[id]);
  save(c); $('consent').hidden = true;
  if (revoked) location.reload(); // a service already running is stopped by reloading without it
  else apply(c);
};
$('optNone').hidden = OPTIONAL.length > 0;
$('optList').innerHTML = OPTIONAL.map(s => `<label class="sw"><input type="checkbox" id="opt-${esc(String(s.id))}"><span><b>${esc(String(s.name))}</b><br><span class="note">${esc(String(s.purpose))}</span></span></label>`).join('');
const choice = read();
if (OPTIONAL.length && !choice) $('consent').hidden = false; else apply(choice);
const all = v => { const c = {}; OPTIONAL.forEach(s => c[s.id] = v); return c; };
$('cAcc').addEventListener('click', () => commit(all(true)));
$('cRej').addEventListener('click', () => commit(all(false)));
$('cX').addEventListener('click', () => commit(all(false))); // closing = rejecting (Garante, linee guida 2021)
const openPriv = () => {
  const c = read() || {};
  OPTIONAL.forEach(s => $('opt-' + s.id).checked = !!c[s.id]); // never pre-ticked
  $('privacySave').textContent = OPTIONAL.length ? 'Salva preferenze' : 'Chiudi';
  $('privacy').showModal();
};
$('cPref').addEventListener('click', openPriv);
$('cInfo').addEventListener('click', openPriv);
$('privacyOpen').addEventListener('click', openPriv);
$('privacySave').addEventListener('click', () => {
  if (OPTIONAL.length) { const c = {}; OPTIONAL.forEach(s => c[s.id] = $('opt-' + s.id).checked); commit(c); }
  $('privacy').close();
});
}
