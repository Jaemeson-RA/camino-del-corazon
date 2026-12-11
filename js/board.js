// Plateau : fond, stickers animes, effets d'ambiance, pions, camera (zoom),
// creux des dalles soulevees.
import { BOARDS } from './boards.js?v=202612111531';
import { h, $, sleep, clamp, rint, reducedMotion } from './util.js?v=202612111531';
import { play } from './sfx.js?v=202612111531';

let cur = BOARDS.corazon; // plateau affiche
let T = cur.data.tiles;
let root, viewport, board, pawnsEl, holesEl, fxEl, hlEl, varEl;
let tileFaces = {}; // dalles dont la question a change : n -> image
const pawns = {};
const cam = { s: 1, x: 0, y: 0, follow: false };
let fullRes = false;

// stickers : ordre d'empilement (le coeur sous le chien)
const STICKER_ORDER = ['heart', 'garland', 'stamp', 'beer', 'manneken', 'arrow_start', 'arrow_small',
  'flag_be', 'flag_ar', 'chocolate', 'mate', 'candles', 'empanadas', 'pikachu', 'vine', 'ivy_left', 'ivy_right', 'dog'];
// stickers poses sur une dalle : ils s'effacent quand elle se souleve
const ATTACHED = { 36: ['garland', 'stamp'], 26: ['pikachu'], 35: ['beer'], 27: ['vine'], 11: ['ivy_right'], 18: ['ivy_left'], 29: ['candles'] };

const pct = (v) => v + '%';

export function mountBoard(container) {
  root = container;
  viewport = h('div', { class: 'viewport' });
  board = h('div', { class: 'board' });
  board.dataset.board = cur.id;
  const base = h('img', {
    class: 'base', alt: cur.name, draggable: 'false', decoding: 'async',
    src: `${cur.base}/board-sm.webp`,
  });
  board.append(base);
  // faces des dalles tirees pour cette partie (par-dessus le fond, sous les stickers)
  varEl = h('div', { class: 'tvar' });
  board.append(varEl);
  // effets sous les stickers (pouls, lueurs)
  fxEl = h('div', { class: 'fx' });
  board.append(fxEl);
  holesEl = h('div', { class: 'holes' });
  hlEl = h('div', { class: 'hl-layer' });
  pawnsEl = h('div', { class: 'pawns' });
  board.append(holesEl, hlEl, pawnsEl);
  for (const k of ['A', 'J']) {
    const p = h('div', { class: `pawn pawn-${k}`, title: k === 'A' ? 'Alejandra' : 'Jaemeson' },
      h('div', { class: 'pawn-ring' }),
      h('div', { class: 'pawn-shadow' }),
      h('div', { class: 'pawn-body' }, h('img', { class: 'pawn-img', src: `assets/pawn-${k}.webp`, alt: k, draggable: 'false' })));
    pawns[k] = p;
    pawnsEl.append(p);
  }
  viewport.append(board);
  root.append(viewport);
  if (reducedMotion()) board.classList.add('calm');
  dress();
  if (!reducedMotion()) setInterval(floatHeart, 2600);
  bindCamera();
  if (hiRes()) upgradeRes();
  new ResizeObserver(() => layout()).observe(root);
  layout();
  return board;
}

const hiRes = () => window.devicePixelRatio * Math.max(innerWidth, innerHeight) > 2200;

function upgradeRes() {
  if (fullRes) return;
  fullRes = true;
  const b = cur;
  const img = new Image();
  img.decoding = 'async';
  img.src = `${b.base}/board.webp`;
  img.onload = () => { if (cur === b) $('.base', board).src = img.src; };
}

/** Stickers et ambiance du plateau courant (sous les creux et les pions). */
function dress() {
  const stickers = cur.data.stickers || {};
  for (const name of STICKER_ORDER) {
    const s = stickers[name];
    if (!s) continue;
    const el = h('img', {
      class: `stk stk-${name}`, src: `${cur.base}/stickers/${name}.webp`, alt: '', draggable: 'false', decoding: 'async',
      style: { left: pct(s[0]), top: pct(s[1]), width: pct(s[2]), height: pct(s[3]) },
    });
    el.dataset.name = name;
    board.insertBefore(el, holesEl);
  }
  if (cur.id === 'corazon') buildAmbience();
  else if (cur.id === 'viaje') buildTravel();
  else buildClass();
}

/** Change de plateau (nouvelle partie sur un autre plateau). Renvoie true s'il a change. */
export function useBoard(id) {
  const next = BOARDS[id] || BOARDS.corazon;
  if (next === cur) return false;
  cur = next;
  T = cur.data.tiles;
  tileFaces = {};
  board.querySelectorAll('.stk, .glow, .steam, .bubble, .ripple, .spark, .float-heart').forEach((e) => e.remove());
  for (const el of [fxEl, varEl, holesEl, hlEl]) el.replaceChildren();
  board.dataset.board = cur.id;
  const base = $('.base', board);
  base.alt = cur.name;
  base.src = `${cur.base}/board-sm.webp`;
  fullRes = false;
  dress();
  if (hiRes()) upgradeRes();
  return true;
}

/** Taille du plateau : contenu dans la zone, ratio 3:2. */
export function layout() {
  if (!root) return;
  const r = root.getBoundingClientRect();
  let w = r.width, hgt = r.width / 1.5;
  if (hgt > r.height) { hgt = r.height; w = hgt * 1.5; }
  viewport.style.width = w + 'px';
  viewport.style.height = hgt + 'px';
  board.style.setProperty('--bw', w + 'px');
  applyCam(false);
}

// ------------------------------------------------------------------ ambiance
function buildAmbience() {
  const BOARD = cur.data;
  // pouls qui parcourt la ligne de l'electrocardiogramme
  fxEl.append(h('div', { class: 'ecg-pulse' }));
  // lueurs des bougies
  const c = BOARD.stickers.candles;
  if (c) {
    [[0.18, 0.12], [0.5, 0.0], [0.78, 0.14]].forEach(([fx, fy], i) => {
      board.append(h('div', { class: 'glow', style: { left: pct(c[0] + c[2] * fx), top: pct(c[1] + c[3] * fy), animationDelay: `${i * 0.37}s` } }));
    });
  }
  // vapeur du mate
  const m = BOARD.stickers.mate;
  if (m) {
    for (let i = 0; i < 3; i++) board.append(h('div', { class: 'steam', style: { left: pct(m[0] + m[2] * (0.45 + i * 0.12)), top: pct(m[1] + m[3] * 0.18), animationDelay: `${i * 1.1}s` } }));
  }
  // bulles de la biere
  const b = BOARD.stickers.beer;
  if (b) {
    for (let i = 0; i < 5; i++) board.append(h('div', { class: 'bubble', style: { left: pct(b[0] + b[2] * (0.2 + 0.13 * i)), top: pct(b[1] + b[3] * 0.85), animationDelay: `${i * 0.55}s` } }));
  }
  // ronds dans l'eau du Manneken Pis
  const mk = BOARD.stickers.manneken;
  if (mk) board.append(h('div', { class: 'ripple', style: { left: pct(mk[0] + mk[2] * 0.38), top: pct(mk[1] + mk[3] * 0.91) } }));
  // etincelles autour du coeur et du titre
  const sparks = [[44.5, 46], [61, 44], [58, 63], [47.5, 64.5], [10, 3.5], [20, 9.5], [3.5, 8], [64, 6.5], [92.5, 13]];
  sparks.forEach(([x, y], i) => board.append(h('div', { class: 'spark', style: { left: pct(x), top: pct(y), animationDelay: `${(i * 0.83) % 4}s` } })));
}

/** Plateau « viaje » : reflets qui scintillent sur la mer. */
function buildTravel() {
  [[30, 36], [70, 37], [14, 36], [22, 64], [45, 66], [60, 63]].forEach(([x, y], i) => board.append(h('div', { class: 'spark sea', style: { left: pct(x), top: pct(y), animationDelay: `${(i * 0.9) % 4}s` } })));
}

/** Plateau « clase » : poussiere de craie qui scintille sur le tableau noir. */
function buildClass() {
  [[6, 10], [33, 5], [56, 13], [92, 22], [96, 58], [4, 86], [58, 91]].forEach(([x, y], i) => board.append(h('div', { class: 'spark chalk', style: { left: pct(x), top: pct(y), animationDelay: `${(i * 0.7) % 4}s` } })));
}

// petits coeurs qui montent dans les marges (plateau d'origine seulement)
function floatHeart() {
  if (cur.id !== 'corazon' || document.hidden || board.querySelectorAll('.float-heart').length > 5) return;
  const side = Math.random();
  const x = side < 0.45 ? rint(1, 5) : side < 0.9 ? rint(95, 99) : rint(20, 80);
  const y = side < 0.9 ? rint(55, 95) : 97;
  const el = h('div', { class: 'float-heart', style: { left: x + '%', top: y + '%', '--hue': String(rint(-12, 14)), '--drift': `${rint(-30, 30)}px` } });
  board.append(el);
  setTimeout(() => el.remove(), 7000);
}

// ------------------------------------------------------------------ pions
const pawnKey = { A: [-1, 0], J: [1, 0] };

// progression -> dalle physique : sur un plateau « miroir », Alejandra parcourt les dalles a l'envers
const phys = (k, p) => (cur.mirror && k === 'A' ? T.length - 1 - p : p);

function pawnSpot(p, k, posAll) {
  const t = T[phys(k, p)];
  let [x, y] = t.pawn;
  const shared = posAll && phys('A', posAll.A || 0) === phys('J', posAll.J || 0);
  if (shared) x += pawnKey[k][0] * Math.min(2.2, Math.max(cur.id === 'corazon' ? 0 : 1.6, t.box[2] * 0.2));
  return [x, y];
}

export function placePawns(pos, turn) {
  for (const k of ['A', 'J']) {
    const [x, y] = pawnSpot(pos[k] || 0, k, pos);
    const p = pawns[k];
    p.style.left = pct(x);
    p.style.top = pct(y);
    p.classList.toggle('active', turn === k);
  }
}

/** Deplacement case par case (sauts). */
export async function movePawn(k, from, to, pos, onStep) {
  const p = pawns[k];
  const dir = to > from ? 1 : -1;
  p.classList.add('moving');
  for (let n = from; n !== to; n += dir) {
    const nxt = n + dir;
    const [x0, y0] = pawnSpot(n, k, null);
    const isLast = nxt === to;
    const [x1, y1] = isLast ? pawnSpot(nxt, k, pos) : pawnSpot(nxt, k, null);
    const dur = reducedMotion() ? 90 : 340;
    // la figurine monte en arc ; le corps s'etire au decollage et s'ecrase a l'atterrissage
    const anim = p.animate([
      { left: pct(x0), top: pct(y0) },
      { left: pct(x1), top: pct(y1) },
    ], { duration: dur, easing: 'cubic-bezier(.45,.05,.55,.95)' });
    const body = p.querySelector('.pawn-body');
    body.animate([
      { transform: 'translateY(0) scale(1, 1)' },
      { transform: 'translateY(-4%) scale(.9, 1.1)', offset: 0.14 },
      { transform: 'translateY(-46%) scale(1, 1)', offset: 0.5 },
      { transform: 'translateY(0) scale(1.14, .84)', offset: 0.86 },
      { transform: 'translateY(0) scale(1, 1)' },
    ], { duration: dur, easing: 'ease-in-out' });
    p.querySelector('.pawn-shadow').animate([
      { transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.55)', opacity: 0.45, offset: 0.5 }, { transform: 'scale(1)', opacity: 1 },
    ], { duration: dur, easing: 'ease-in-out' });
    p.style.left = pct(x1);
    p.style.top = pct(y1);
    if (cam.follow) focusOn(x1, y1, true);
    play('step', n);
    onStep && onStep(nxt);
    await anim.finished.catch(() => {});
    puff(x1, y1, k, nxt === to);
  }
  p.classList.remove('moving');
  // l'autre pion se decale si les deux partagent la case
  const o = k === 'A' ? 'J' : 'A';
  const [ox, oy] = pawnSpot(pos[o] || 0, o, pos);
  pawns[o].style.left = pct(ox);
  pawns[o].style.top = pct(oy);
}

/** Petits coeurs souleves a l'atterrissage (plus nombreux sur la case finale). */
function puff(x, y, k, big) {
  if (reducedMotion()) return;
  const n = big ? 9 : 3;
  const color = k === 'A' ? '#f2588c' : '#3a9be0';
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * (i + 0.5)) / n + Math.PI; // eventail vers le haut
    const d = big ? 2.4 + Math.random() * 1.6 : 1.2 + Math.random() * 0.8;
    const el = h('span', { class: 'puff', text: '♥', style: { left: pct(x), top: pct(y), color: i % 3 === 0 ? '#ffffff' : color } });
    pawnsEl.append(el);
    const bw = board.clientWidth;
    el.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d * bw / 100}px), calc(-50% + ${Math.sin(a) * d * bw / 100 * 0.7}px)) scale(1)`, opacity: 0 },
    ], { duration: big ? 900 : 520, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => el.remove());
  }
  if (big) {
    const ring = h('span', { class: 'land-ring', style: { left: pct(x), top: pct(y), borderColor: color } });
    pawnsEl.append(ring);
    setTimeout(() => ring.remove(), 900);
  }
}

export function pawnBurst(k, text) {
  const p = pawns[k];
  const el = h('div', { class: 'pawn-burst', text, style: { left: p.style.left, top: p.style.top } });
  pawnsEl.append(el);
  setTimeout(() => el.remove(), 1600);
}

// ------------------------------------------------------------------ dalles
export function tileRect(n) {
  const t = T[n];
  const r = board.getBoundingClientRect();
  return {
    left: r.left + (t.box[0] / 100) * r.width,
    top: r.top + (t.box[1] / 100) * r.height,
    width: (t.box[2] / 100) * r.width,
    height: (t.box[3] / 100) * r.height,
  };
}

export function showHole(n, on) {
  const id = `hole-${n}`;
  let el = holesEl.querySelector('#' + id);
  if (on && !el) {
    const t = T[n];
    el = h('img', { id, class: 'hole', src: `${cur.base}/tiles/hole_${String(n).padStart(2, '0')}.webp`, alt: '',
      style: { left: pct(t.box[0]), top: pct(t.box[1]), width: pct(t.box[2]), height: pct(t.box[3]) } });
    holesEl.append(el);
  } else if (!on && el) el.remove();
  const v = varEl.querySelector(`[data-n="${n}"]`);
  if (v) v.classList.toggle('up', !!on);
  for (const name of (cur.id === 'corazon' && ATTACHED[n]) || []) {
    const s = board.querySelector(`.stk-${name}`);
    if (s) s.classList.toggle('lifted-away', !!on);
  }
}

/** Petit choc quand la dalle se repose. */
export function settleTile(n) {
  if (cur.id === 'corazon' && n >= T.length - 1) return; // le coeur final n'est pas une dalle
  const t = T[n];
  const el = h('img', { class: 'settle', src: tileFaces[n] || `${cur.base}/tiles/face_${String(n).padStart(2, '0')}.webp`, alt: '',
    style: { left: pct(t.box[0]), top: pct(t.box[1]), width: pct(t.box[2]), height: pct(t.box[3]) } });
  hlEl.append(el);
  setTimeout(() => el.remove(), 700);
}

/** Pose sur le plateau les dalles dont la question a change ({ n: image }). */
export function setTileFaces(map) {
  tileFaces = { ...map };
  const keep = new Set();
  let i = 0;
  for (const [k, src] of Object.entries(tileFaces)) {
    const t = T[k];
    keep.add(String(k));
    let el = varEl.querySelector(`[data-n="${k}"]`);
    if (!el) {
      el = h('img', { class: 'tv', alt: '', draggable: 'false',
        style: { left: pct(t.box[0]), top: pct(t.box[1]), width: pct(t.box[2]), height: pct(t.box[3]) } });
      el.dataset.n = k;
      varEl.append(el);
    }
    if (el.getAttribute('src') !== src) {
      el.style.setProperty('--i', i++);
      el.src = src;
      el.classList.remove('new');
      void el.offsetWidth;
      el.classList.add('new');
    }
  }
  varEl.querySelectorAll('.tv').forEach((el) => { if (!keep.has(el.dataset.n)) el.remove(); });
}

export function highlightTile(n, on) {
  hlEl.querySelectorAll('.hl').forEach((e) => e.remove());
  if (!on || n == null) return;
  const t = T[n];
  hlEl.append(h('div', { class: 'hl', style: { left: pct(t.box[0]), top: pct(t.box[1]), width: pct(t.box[2]), height: pct(t.box[3]) } }));
}

export function heartBeatBig() {
  const el = board.querySelector('.stk-heart');
  if (!el) return;
  el.classList.remove('big-beat');
  void el.offsetWidth;
  el.classList.add('big-beat');
  play('heart');
}

// ------------------------------------------------------------------ camera
function applyCam(animate) {
  const vw = viewport.clientWidth, vh = viewport.clientHeight;
  cam.x = clamp(cam.x, vw - vw * cam.s, 0);
  cam.y = clamp(cam.y, vh - vh * cam.s, 0);
  board.style.transition = animate ? 'transform .45s cubic-bezier(.3,.7,.2,1)' : 'none';
  board.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`;
  root.classList.toggle('zoomed', cam.s > 1.01);
}

/** Centre la camera sur un point du plateau (en %). */
export function focusOn(px, py, animate = true) {
  const vw = viewport.clientWidth, vh = viewport.clientHeight;
  cam.x = vw / 2 - (px / 100) * vw * cam.s;
  cam.y = vh / 2 - (py / 100) * vh * cam.s;
  applyCam(animate);
}

export function setZoom(s, px = 50, py = 50, animate = true) {
  cam.s = s;
  if (s > 1) upgradeRes();
  focusOn(px, py, animate);
}

export const isZoomed = () => cam.s > 1.01;
export const isSmall = () => viewport && viewport.clientWidth < 640;

export function followPawn(k, on) {
  cam.follow = on;
  if (on) {
    const p = pawns[k];
    setZoom(2.1, parseFloat(p.style.left), parseFloat(p.style.top));
  }
}

export function toggleZoom(k) {
  if (isZoomed()) setZoom(1);
  else {
    const p = pawns[k];
    setZoom(2.2, parseFloat(p.style.left) || 50, parseFloat(p.style.top) || 50);
  }
}

function bindCamera() {
  let drag = null;
  let lastTap = 0;
  viewport.addEventListener('pointerdown', (e) => {
    if (cam.s <= 1.01) return;
    drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    cam.x = drag.cx + dx;
    cam.y = drag.cy + dy;
    cam.follow = false;
    applyCam(false);
  });
  const end = () => { drag = null; };
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  // double tap : zoom a l'endroit touche
  viewport.addEventListener('click', (e) => {
    const t = Date.now();
    if (t - lastTap < 320) {
      const r = board.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      if (isZoomed()) setZoom(1); else setZoom(2.2, px, py);
      lastTap = 0;
    } else lastTap = t;
  });
}

export { sleep };
