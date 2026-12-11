// Chef d'orchestre : ecrans, HUD, cartes retournees, enchainement des animations.
import { BOARD } from './board-data.js?v=202612111531';
import { h, $, $$, sleep, clear, uid, rint } from './util.js?v=202612111531';
import { PLAYERS, other, TYPE_BADGE, RULES, RULES_VIAJE, RULES_CLASE, MINIJUEGOS } from './content.js?v=202612111531';
import * as R from './rules.js?v=202612111531';
import * as net from './net.js?v=202612111531';
import * as sfx from './sfx.js?v=202612111531';
import {
  mountBoard, placePawns, movePawn, pawnBurst, tileRect, showHole, settleTile, highlightTile,
  heartBeatBig, followPawn, setZoom, isSmall, toggleZoom, isZoomed, setTileFaces, useBoard,
} from './board.js?v=202612111531';
import { prepareFaces, faceUrl, setSig } from './tilefaces.js?v=202612111531';
import { QMODES, QBY, MOODS } from './questions.js?v=202612111531';
import { FR, FR_CATS, FR_LEARNER, FR_LEVELS, FR_MAX, frStats } from './frances.js?v=202612111531';
import { BOARDS } from './boards.js?v=202612111531';
import { CATS, COUNTRIES, LEARNS, QUIZ, quizStats } from './quiz.js?v=202612111531';
import { mountDice, rollTo, setDice } from './dice.js?v=202612111531';
import { renderMG, roulette, mgSummary } from './minigames.js?v=202612111531';

const S = {
  roomKey: '', me: '', room: null, game: null, presence: {},
  rendered: null, card: null, pending: null, running: false, lobbyForced: false,
  seenMg: {}, typingAt: 0, endShownFor: '', qsig: null,
  frHist: null, frSent: {}, frFilter: 'all',
  qzHist: null, qzSent: {}, qzTab: '',
};
const tileLabel = (x) => (x && x.label) || (BOARD.tiles[x.n] || {}).label || '';
const pad = (n) => String(n).padStart(2, '0');
const NAME = (k) => PLAYERS[k].name;
// mode « Clase de frances » : examen ecrit si l'apprenante tombe, classe orale si c'est le prof
const FR_IDK = '🤷 No lo sé';
const isFr = (c) => !!c && c.type === 'frances';
const frExam = (c) => c.by === FR_LEARNER;
let frLobby = null;
// plateau « De Bruselas a Caracas » : quiz de culture, chacun voyage vers le pays de l'autre
const isQz = (c) => !!c && c.type === 'quiz';
const isViaje = (g) => !!g && R.boardOf(g).id === 'viaje';
// plateau « Petit à petit » : la classe de francais sur son tableau noir
const isClase = (g) => !!g && R.boardOf(g).id === 'clase';
const oneDie = (g) => R.diceOf(g) === 1;
/** Pays que le joueur decouvre (celui de l'autre) : c'est aussi sa destination. */
const landOf = (k) => COUNTRIES[LEARNS[k]];
let qzLobby = null;
let dice;

// ------------------------------------------------------------------ stockage
const store = (k, v) => { try { localStorage.setItem('cdc.' + k, v); } catch (e) { /* prive */ } };
const load = (k) => { try { return localStorage.getItem('cdc.' + k) || ''; } catch (e) { return ''; } };

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  return { s: p.get('s') || '', p: p.get('p') || '' };
}
function writeHash() {
  const q = new URLSearchParams();
  if (S.roomKey) q.set('s', S.roomKey);
  if (S.me) q.set('p', S.me);
  history.replaceState(null, '', '#' + q.toString());
}
export function shareLink(k) {
  return `${location.origin}${location.pathname}#s=${S.roomKey}&p=${k}`;
}

// ------------------------------------------------------------------ appli installable (PWA / APK)
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installEv = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEv = e; });
addEventListener('appinstalled', () => { installEv = null; });

/** Enlace colado (« …#s=<clave>&p=A ») -> { s, p }, o null si no vale. */
function parseLink(text) {
  const t = String(text || '').trim();
  const i = t.indexOf('#');
  if (i < 0) return null;
  const q = new URLSearchParams(t.slice(i + 1));
  const s = q.get('s') || '', p = q.get('p') || '';
  return /^[A-Za-z0-9_-]{8,64}$/.test(s) ? { s, p: /^[AJ]$/.test(p) ? p : '' } : null;
}

// ------------------------------------------------------------------ demarrage
function boot() {
  const { s, p } = readHash();
  if (/^[A-Za-z0-9_-]{8,64}$/.test(s)) store('room', s);
  if (/^[AJ]$/.test(p)) store('me', p);
  S.roomKey = load('room');
  S.me = load('me');
  if (S.roomKey) writeHash();
  mountUI();
  document.addEventListener('pointerdown', () => sfx.unlock(), { once: false, passive: true });
  // lien colle alors que le jeu est deja ouvert : on recharge sur la bonne salle
  addEventListener('hashchange', () => {
    const n = readHash();
    if ((n.s && n.s !== S.roomKey) || (n.p && n.p !== S.me)) location.reload();
  });
  if (!S.roomKey) { showRoomScreen(); return; }
  start();
}

function start() {
  net.useRoom(S.roomKey);
  net.watchConnection((on) => document.body.classList.toggle('offline', !on));
  net.watchRoom(onRoom);
  net.watchFrances((v) => {
    S.frHist = v;
    if (S.game) syncFrances(S.game);
    if (document.getElementById('scr-frhist')?.classList.contains('on')) showFrances(true);
    if (frLobby) frLobby();
  });
  net.watchQuiz((v) => {
    S.qzHist = v;
    if (S.game) syncQuiz(S.game);
    if (document.getElementById('scr-qzhist')?.classList.contains('on')) showQuizHist(true);
    if (qzLobby) qzLobby();
  });
  if (S.me) net.presence(S.me);
  setInterval(tickTyping, 1000);
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
  idle(() => BOARD.tiles.forEach((t) => { if (t.n < R.LAST) { const i = new Image(); i.src = `assets/tiles/face_${pad(t.n)}.webp`; } }));
}

function onRoom(data) {
  S.room = data;
  S.presence = data.presence || {};
  const g = R.norm(data.game);
  S.game = g;
  if (!S.me) { showWho(); renderHUD(); return; }
  // l'autre a lance une nouvelle partie pendant que j'etais dans le lobby
  if (S.lobbyForced && g && g.id !== S.lobbyFor) { S.lobbyForced = false; }
  const lobbyOn = document.getElementById('scr-lobby')?.classList.contains('on');
  if (!g || S.lobbyForced) { if (!lobbyOn) showLobby(); } else hide('lobby');
  if (g) push(g); else renderHUD();
}

function openLobby() {
  S.lobbyForced = true;
  S.lobbyFor = S.game ? S.game.id : '';
  hide('end');
  showLobby();
}

// ------------------------------------------------------------------ squelette
function mountUI() {
  const app = $('#app');
  const stage = h('main', { class: 'stage', id: 'stage' });
  const boardHost = h('div', { class: 'board-host', id: 'boardHost' });
  stage.append(boardHost);
  const chip = (k) => h('div', { class: `pchip pchip-${k}`, id: `chip-${k}` },
    h('div', { class: `tok tok-${k}`, text: k }),
    h('div', { class: 'pchip-txt' }, h('b', { text: NAME(k) }), h('small', { class: 'where', text: '' })),
    h('div', { class: 'score', text: '0' }),
    h('i', { class: 'dot', title: 'en línea' }));
  const panel = h('aside', { class: 'panel', id: 'panel' },
    h('div', { class: 'brand' }, h('span', { class: 'brand-heart', text: '♥' }), h('span', { id: 'brandName', text: 'Camino del Corazón' })),
    h('div', { class: 'players' }, chip('A'), chip('J')),
    h('div', { class: 'turn', id: 'turn', text: '' }),
    h('div', { class: 'tray', id: 'tray' }),
    h('button', { class: 'btn roll', id: 'roll', disabled: true, onclick: doRoll }, h('span', { text: '🎲' }), h('span', { id: 'rollTxt', text: 'Lanzar el dado' })),
    h('div', { class: 'last', id: 'last' }),
    h('div', { class: 'tools' },
      h('button', { class: 'tool', id: 'tFull', title: 'Pantalla completa', onclick: () => goFullscreen(), text: '⛶', hidden: true }),
      h('button', { class: 'tool', id: 'tZoom', title: 'Zoom', onclick: () => toggleZoom(S.me || 'A'), text: '🔍' }),
      h('button', { class: 'tool', title: 'Nuestras respuestas', onclick: showHistory, text: '📜' }),
      h('button', { class: 'tool', title: 'Reglas', onclick: showRules, text: '📖' }),
      h('button', { class: 'tool', id: 'tSound', title: 'Sonido', onclick: toggleSound, text: sfx.isMuted() ? '🔇' : '🔊' }),
      h('button', { class: 'tool', title: 'Menú', onclick: showMenu, text: '☰' })));
  // barre repliable (telephone a l'horizontale) : poignee + de quoi lancer les des quand elle est fermee.
  // Ces deux boutons sont fixes, hors de la zone qui defile : ils restent atteignables meme si la barre coulisse.
  const panelTab = h('button', { class: 'pn-tab', id: 'panelTab', onclick: () => setPanelOff(!document.body.classList.contains('panel-off')) });
  const miniRoll = h('button', { class: 'pn-roll', id: 'miniRoll', disabled: true, title: 'Lanzar el dado', 'aria-label': 'Lanzar el dado', onclick: doRoll, text: '🎲' });
  app.append(stage, panel, panelTab, miniRoll);
  setPanelOff(load('panelOff') === '1', false);
  mountPanelSwipe(panel);
  mountBoard(boardHost);
  dice = mountDice($('#tray'));
  applyDice(null);
  // meme plateau qu'a la derniere visite, en attendant l'etat de la salle
  const lastB = load('lastBoard');
  if (lastB && lastB !== 'corazon' && BOARDS[lastB]) applyBoard({ board: lastB });
  // couche des cartes
  document.body.append(
    h('div', { class: 'card-layer', id: 'cardLayer' },
      // toucher a cote de la carte ouvre le menu d'options
      h('div', { class: 'backdrop', id: 'backdrop', onclick: () => showMenu() }),
      h('button', { class: 'back-to-card', id: 'backToCard', onclick: () => setPeek(false) }, h('span', { text: '🃏' }), h('span', { text: 'Volver a la carta' }))),
    h('div', { class: 'fx-top', id: 'fxTop' }),
    h('div', { class: 'toast', id: 'toast' }),
    h('div', { class: 'net-off', text: 'Sin conexión… reconectando' }),
    rotateScreen());
  addEventListener('resize', () => { if (S.card) placeCardFinal(); checkOrientation(); });
  addEventListener('orientationchange', () => setTimeout(checkOrientation, 250));
  document.addEventListener('fullscreenchange', checkOrientation);
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (S.card) placeCardFinal(); });
  checkOrientation();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'Camino del Corazón'; });
}

// ------------------------------------------------------------------ barre laterale repliable
// Seulement a l'horizontale sur telephone (meme requete que le CSS) ; ailleurs la barre reste toujours visible.
const PANEL_MQ = '(orientation: landscape) and (max-height: 540px)';

function setPanelOff(off, save = true) {
  document.body.classList.toggle('panel-off', off);
  const tab = document.getElementById('panelTab');
  if (tab) {
    tab.textContent = off ? '‹' : '›';
    const label = off ? 'Mostrar el panel' : 'Ocultar el panel';
    tab.title = label;
    tab.setAttribute('aria-label', label);
    tab.setAttribute('aria-expanded', String(!off));
  }
  if (save) store('panelOff', off ? '1' : '0');
}

/** Balayage : vers la droite sur la barre = la fermer ; vers la gauche depuis le bord droit = la rouvrir. */
function mountPanelSwipe(panel) {
  let t0 = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    t0 = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, inPanel: !!panel.contains(e.target), tab: !!e.target.closest?.('.pn-tab, .pn-roll') } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const s = t0; t0 = null;
    if (!s || !matchMedia(PANEL_MQ).matches) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const off = document.body.classList.contains('panel-off');
    if (!off && dx > 0 && (s.inPanel || s.tab)) setPanelOff(true);
    else if (off && dx < 0 && (s.tab || s.x > innerWidth - 56)) setPanelOff(false);
  }, { passive: true });
}

// ------------------------------------------------------------------ HUD
function renderHUD() {
  const g = S.rendered || S.game;
  for (const k of ['A', 'J']) {
    const c = $(`#chip-${k}`);
    c.querySelector('.score').textContent = g ? g.score[k] : 0;
    c.querySelector('.where').textContent = !g ? '' : whereLine(g, k);
    c.classList.toggle('is-turn', !!g && g.status === 'playing' && g.turn === k && !g.done[k]);
    c.classList.toggle('me', S.me === k);
    c.classList.toggle('online', !!(S.presence[k] && S.presence[k].on));
  }
  const t = $('#turn');
  const btn = $('#roll');
  let txt = '';
  const can = canRoll();
  if (!g) txt = 'Preparen una nueva partida';
  else if (g.status === 'ended') txt = '¡Partida terminada!';
  else if (g.card) txt = phaseLine(g);
  else if (g.turn === S.me) txt = oneDie(g) ? '¡Tu turno! Lanza el dado' : '¡Tu turno! Lanza los dados';
  else txt = `Turno de ${NAME(g.turn)}`;
  t.textContent = txt;
  t.classList.toggle('mine', can);
  btn.disabled = !can;
  btn.classList.toggle('pulse', can);
  const mini = $('#miniRoll');
  if (mini) { mini.disabled = !can; mini.classList.toggle('pulse', can); }
  $('#tZoom').hidden = !isSmall();
  const last = g && g.log.length ? g.log[g.log.length - 1] : null;
  const lastEl = $('#last');
  clear(lastEl);
  if (last) {
    lastEl.append(h('small', { text: `Última: ${NAME(last.by)} · ${tileLabel(last)}` }),
      h('div', { class: 'last-a', text: last.photo ? '📸 una foto' : last.a ? `«${last.a}»` : last.mus ? `🎵 ${last.mus}` : last.vr === 'reto' ? 'reto cumplido' : '' }),
      h('small', { class: last.ok ? 'ok' : 'ko', text: last.ok ? '✓ acertó' : last.mg ? mgLine(last) : '✗ sin punto' }));
  }
}

function whereLine(g, k) {
  const v = isViaje(g), cl = isClase(g);
  if (g.done[k]) return v ? `🏁 en ${landOf(k).city}` : cl ? '🎓 ¡Bravo!' : '💘 en el corazón';
  if (g.pos[k] === 0) return v ? `en ${landOf(other(k)).city}` : cl ? 'en la salida' : 'en el inicio';
  return `casilla ${g.pos[k]}/${R.lastOf(g)}`;
}

function mgLine(l) {
  const info = MINIJUEGOS[l.mg];
  const w = l.mgres === 'L' ? NAME(l.by) : l.mgres === 'O' ? NAME(other(l.by)) : '';
  return `${info ? info.icon : '🎮'} minijuego: ${w ? `ganó ${w}` : 'empate'}`;
}

function phaseLine(g) {
  const c = g.card;
  const L = NAME(c.by), O = NAME(other(c.by));
  switch (c.phase) {
    case 'answer': return isFr(c) ? (frExam(c) ? `${L} responde su examen de francés…` : `${L} da la clase de francés…`) : isQz(c) ? `${L} piensa su respuesta…` : `${L} responde…`;
    case 'ask': return `${O} escribe una pregunta…`;
    case 'vr': return `${L} elige verdad o reto…`;
    case 'judge': return isFr(c) ? (frExam(c) ? `${O} corrige el examen…` : `${O} decide si fue buen profe…`) : `${O} decide si vale…`;
    case 'rescue': return `${O} decide si propone un minijuego…`;
    case 'mginv': return `${L} decide si acepta el minijuego de ${NAME(c.mgBy)}…`;
    case 'mg': return '¡Minijuego!';
    case 'back2': return isClase(g) ? `${L} cayó en un «faux ami»` : `${L} retrocede 2 casillas`;
    case 'meta': return isViaje(g) ? `¡${L} llegó a ${landOf(c.by).city}!` : isClase(g) ? `¡${L} terminó la clase!` : `¡${L} llegó al corazón!`;
    default: return 'Resultado';
  }
}

function canRoll() {
  const g = S.game;
  return !!g && !!S.me && g.status === 'playing' && g.turn === S.me && !g.card && !g.done[S.me] && !S.running && !S.pending;
}

async function doRoll() {
  sfx.unlock();
  if (!canRoll()) return;
  $('#roll').disabled = true;
  const ok = await net.act((g) => R.roll(g, S.me, rint(1, 6), rint(1, 6)));
  if (!ok) renderHUD();
}

function toggleSound() {
  sfx.setMuted(!sfx.isMuted());
  $('#tSound').textContent = sfx.isMuted() ? '🔇' : '🔊';
  sfx.unlock();
  sfx.play('pop');
}

// ------------------------------------------------------------------ chef d'orchestre
function push(g) {
  S.pending = g;
  if (!S.running) run();
}

async function run() {
  S.running = true;
  while (S.pending) {
    const g = S.pending;
    S.pending = null;
    try { await transition(S.rendered, g); } catch (e) { console.error(e); }
    S.rendered = g;
    renderHUD();
  }
  S.running = false;
  renderHUD();
}

/** Dalles de la partie : celles dont la question a ete tiree au sort. */
async function syncTiles(g) {
  const sig = setSig(g);
  if (sig === S.qsig) return;
  S.qsig = sig;
  try { setTileFaces(await prepareFaces(g)); } catch (e) { console.warn('dalles', e); }
}

/** Nombre de des de la partie : un de affiche ou deux, et intitules des boutons. */
function applyDice(g) {
  const one = R.diceOf(g) === 1;
  const txt = one ? 'Lanzar el dado' : 'Lanzar los dados';
  $('#tray').classList.toggle('one', one);
  if (one) delete $('#tray').dataset.sum;
  $('#rollTxt').textContent = txt;
  const mini = $('#miniRoll');
  if (mini) { mini.title = txt; mini.setAttribute('aria-label', txt); }
}

/** Le plateau de la partie : image, dalles, nombre de des et intitules du panneau. */
function applyBoard(g) {
  const B = R.boardOf(g);
  const changed = useBoard(B.id);
  document.body.dataset.board = B.id;
  applyDice(g);
  $('#brandName').textContent = B.name;
  if (!changed) return;
  store('lastBoard', B.id);
  S.qsig = null;
  if (B.id !== 'corazon') B.data.tiles.forEach((t) => { const i = new Image(); i.src = `${B.base}/tiles/face_${pad(t.n)}.webp`; });
}

async function transition(prev, g) {
  // premier affichage, nouvelle partie ou sauvegarde restauree : pas d'animation
  if (!prev || prev.id !== g.id || (prev.rk || '') !== (g.rk || '')) {
    if (S.card) await closeCard(true);
    applyBoard(g);
    await syncTiles(g);
    placePawns(g.pos, g.turn);
    if (g.dice) setDice(dice, g.dice.d1, g.dice.d2);
    if (g.dice && g.dice.d2) $('#tray').dataset.sum = `= ${g.dice.d1 + g.dice.d2}`; else delete $('#tray').dataset.sum;
    S.rendered = g;
    renderHUD();
    if (g.card) { await openCard(g, true); renderCard(g); }
    afterState(prev, g);
    return;
  }
  // nombre de des change en cours de partie (menu)
  if (R.diceOf(prev) !== R.diceOf(g)) {
    applyDice(g);
    toast(R.diceOf(g) === 1 ? '🎲 Ahora se juega con un solo dado' : '🎲🎲 Ahora se juega con dos dados', 2400);
  }
  await syncTiles(g);
  // 1. la carte precedente se referme
  if (S.card && (!g.card || g.card.id !== S.card.id)) await closeCard(false);
  // 2. des
  if (g.dice && (!prev.dice || prev.dice.id !== g.dice.id)) {
    S.rendered = { ...prev, dice: g.dice };
    renderHUD();
    delete $('#tray').dataset.sum;
    const who = g.dice.by === S.me ? 'Sacaste' : `${NAME(g.dice.by)} sacó`;
    // un seul de sur le plateau de voyage : le second (cache) tourne dans le vide
    await rollTo(dice, g.dice.d1, g.dice.d2 || rint(1, 6));
    if (g.dice.d2) {
      $('#tray').dataset.sum = `= ${g.dice.d1 + g.dice.d2}`;
      toast(`${who} ${g.dice.d1} + ${g.dice.d2} = ${g.dice.d1 + g.dice.d2}`, 1600);
    } else toast(`${who} un ${g.dice.d1}`, 1600);
    await sleep(250);
  }
  // 3. deplacement du pion
  if (g.move && (!prev.move || prev.move.id !== g.move.id)) {
    const k = g.move.by;
    const small = isSmall();
    if (small) { followPawn(k, true); await sleep(380); }
    await movePawn(k, g.move.from, g.move.to, g.pos);
    if (g.move.to === R.lastOf(g)) heartBeatBig();
    if (small) { followPawn(k, false); setZoom(1); await sleep(420); }
  }
  placePawns(g.pos, g.turn);
  // 4. points gagnes
  for (const k of ['A', 'J']) {
    const d = g.score[k] - prev.score[k];
    if (d > 0) { pawnBurst(k, `+${d}`); bumpChip(k); }
  }
  // trajets croises : les deux pions sur la meme dalle
  if (g.meet && (!prev.meet || prev.meet.id !== g.meet.id)) {
    toast('🤝 ¡Se cruzaron en el camino! +1 para cada uno', 2600);
    sfx.play('good');
    await sleep(900);
  }
  S.rendered = g;
  renderHUD();
  // 5. nouvelle carte
  if (g.card && (!S.card || S.card.id !== g.card.id)) {
    highlightTile(g.card.n, true);
    await sleep(380);
    highlightTile(null, false);
    await openCard(g, false);
  }
  if (g.card && prev.card && S.card && prev.card.id === g.card.id && (prev.card.rerolled || 0) !== (g.card.rerolled || 0)) {
    await spinCard(g);
  }
  if (g.card) renderCard(g);
  afterState(prev, g);
}

/** La carte fait un tour complet : on voit la dalle reecrite, puis la nouvelle question. */
async function spinCard(g) {
  const oc = S.card;
  const img = oc.flyer.querySelector('.face.front img');
  if (img) img.src = faceUrl(g.card.n);
  sfx.play('flip');
  const a = oc.flip.animate([
    { transform: 'rotateY(180deg)' }, { transform: 'rotateY(360deg) scale(.96)', offset: 0.45 },
    { transform: 'rotateY(360deg) scale(.96)', offset: 0.6 }, { transform: 'rotateY(540deg)' },
  ], { duration: 1300, easing: EASE });
  setTimeout(() => renderCard(g), 700);
  await a.finished.catch(() => {});
}

/** Bandeau « a toi de jouer » au changement de tour. */
function turnBanner(k) {
  const mine = k === S.me;
  const el = h('div', { class: `turn-banner tb-${k}` },
    h('span', { class: `tok tok-${k}`, text: k }),
    h('span', { class: 'tb-txt' }, h('b', { text: mine ? '¡Tu turno!' : `Turno de ${NAME(k)}` }),
      h('small', { text: mine ? (oneDie(S.game) ? 'Lanza el dado 🎲' : 'Lanza los dados 🎲') : 'Mira cómo juega 👀' })));
  $('#fxTop').append(el);
  setTimeout(() => el.remove(), 2300);
}

function afterState(prev, g) {
  autoSave(prev, g);
  syncFrances(g);
  syncQuiz(g);
  // c'est mon tour
  if (prev && g.status === 'playing' && !g.card && prev.card && g.turn !== prev.turn && !g.done[g.turn]) turnBanner(g.turn);
  if (g.status === 'playing' && !g.card && g.turn === S.me && (!prev || prev.turn !== S.me || prev.card)) {
    sfx.play('notify');
    sfx.buzz(30);
    if (document.hidden) document.title = '💘 ¡Tu turno! — Camino del Corazón';
  }
  if (g.status === 'ended') showEnd(g); else hide('end');
}

function bumpChip(k) {
  const c = $(`#chip-${k}`);
  c.classList.remove('bump');
  void c.offsetWidth;
  c.classList.add('bump');
}

// ------------------------------------------------------------------ cartes
function cardSize(mus) {
  const vv = window.visualViewport;
  const vw = vv ? vv.width : innerWidth;
  const vh = vv ? vv.height : innerHeight;
  // clavier ouvert (surtout a l'horizontale) : la carte prend toute la place visible
  const kb = !!vv && vv.height < innerHeight * 0.72;
  let w = Math.min(420, vw * 0.9);
  let hh = Math.min(w * 1.58, vh * 0.9);
  if (hh < w * 1.25) w = Math.max(Math.min(w, hh / 1.25), Math.min(300, vw * 0.9));
  // carte « Música » : plus grande pour loger la video ; ecran bas et large = video a gauche, carte a droite
  let wide = false;
  if (mus && !kb) {
    wide = vh < 700 && vw >= vh * 1.4;
    if (wide) { w = Math.min(860, vw * 0.94); hh = Math.min(480, vh * 0.94); }
    else {
      w = Math.min(520, vw * 0.92);
      hh = Math.min(Math.max(w * 1.5, 560), vh * 0.92);
      w = Math.min(w, Math.max(300, hh * 0.72));
    }
  }
  if (kb) { w = Math.min(560, vw * 0.96); hh = Math.max(120, vh - 10); }
  return { w, h: hh, kb, wide, x: (vv ? vv.offsetLeft : 0) + (vw - w) / 2, y: (vv ? vv.offsetTop : 0) + (vh - hh) / 2 };
}

function placeCardFinal() {
  const c = S.card;
  if (!c) return;
  const z = cardSize(c.mus);
  Object.assign(c.flyer.style, { left: z.x + 'px', top: z.y + 'px', width: z.w + 'px', height: z.h + 'px' });
  c.flyer.classList.toggle('kb', z.kb);
  c.flyer.classList.toggle('wide', z.wide);
}

function sourceRect(card) {
  if (card.heart) {
    const s = BOARD.stickers.heart;
    const r = $('.board').getBoundingClientRect();
    return { left: r.left + (s[0] / 100) * r.width, top: r.top + (s[1] / 100) * r.height, width: (s[2] / 100) * r.width, height: (s[3] / 100) * r.height };
  }
  return tileRect(card.n);
}

function flyTransforms(card, z) {
  const r = sourceRect(card);
  const sx = r.width / z.w, sy = r.height / z.h;
  const start = `translate(${r.left - z.x}px, ${r.top - z.y}px) scale(${sx}, ${sy})`;
  const lift = `translate(${r.left - z.x - r.width * 0.05}px, ${r.top - z.y - r.height * 0.16}px) scale(${sx * 1.1}, ${sy * 1.1})`;
  return { start, lift };
}

const EASE = 'cubic-bezier(.5,.05,.2,1)';

async function openCard(g, instant) {
  const c = g.card;
  const z = cardSize(!!c.mus);
  const isMeta = c.type === 'meta';
  // le coeur ne s'envole que sur le plateau d'origine ; ailleurs l'arrivee est une dalle comme les autres
  const heart = isMeta && R.boardOf(g).id === 'corazon';
  const back = h('div', { class: 'face back' }, h('div', { class: 'card', id: 'cardBody' }));
  const front = h('div', { class: 'face front' }, h('img', { alt: '', src: heart ? 'assets/stickers/heart.webp' : faceUrl(c.n) }));
  const flip = h('div', { class: 'flip' }, front, back);
  const flyer = h('div', { class: 'flyer' + (heart ? ' meta' : '') + (c.mus ? ' mus' : '') + (z.wide ? ' wide' : '') }, flip);
  Object.assign(flyer.style, { left: z.x + 'px', top: z.y + 'px', width: z.w + 'px', height: z.h + 'px' });
  $('#cardLayer').append(flyer);
  S.card = { id: c.id, n: c.n, heart, flyer, flip, body: back.firstChild, sig: '', phase: '', mus: !!c.mus };
  S.peek = false;
  $('#cardLayer').classList.remove('peek');
  showHole(c.n, true);
  if (heart) $('.stk-heart')?.classList.add('lifted-away');
  $('#backdrop').classList.add('on');
  document.body.classList.add('card-open');
  checkOrientation();
  if (instant) { flip.style.transform = 'rotateY(180deg)'; return; }
  const { start, lift } = flyTransforms(S.card, z);
  sfx.play('flip');
  sfx.buzz(15);
  const a1 = flyer.animate([
    { transform: start }, { transform: lift, offset: 0.2 }, { transform: 'none' },
  ], { duration: 1100, easing: EASE });
  const a2 = flip.animate([
    { transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: 0.2 }, { transform: 'rotateY(180deg)' },
  ], { duration: 1100, easing: EASE });
  flip.style.transform = 'rotateY(180deg)';
  await Promise.all([a1.finished, a2.finished]).catch(() => {});
  if (isMeta) { burst(innerWidth / 2, innerHeight * 0.35, 40); sfx.play('win'); }
}

async function closeCard(instant) {
  const c = S.card;
  if (!c) return;
  S.card = null;
  // la musique s'arrete avec la carte
  if (c.player) c.player.remove();
  S.peek = false;
  $('#cardLayer').classList.remove('peek');
  hide('menu');
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  $('#backdrop').classList.remove('on');
  document.body.classList.remove('card-open');
  checkOrientation();
  if (!instant) {
    const z = { x: parseFloat(c.flyer.style.left), y: parseFloat(c.flyer.style.top), w: parseFloat(c.flyer.style.width), h: parseFloat(c.flyer.style.height) };
    const { start, lift } = flyTransforms(c, z);
    sfx.play('close');
    const a1 = c.flyer.animate([
      { transform: 'none' }, { transform: lift, offset: 0.78 }, { transform: start },
    ], { duration: 950, easing: EASE, fill: 'forwards' });
    const a2 = c.flip.animate([
      { transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)', offset: 0.78 }, { transform: 'rotateY(0deg)' },
    ], { duration: 950, easing: EASE, fill: 'forwards' });
    await Promise.all([a1.finished, a2.finished]).catch(() => {});
  }
  c.flyer.remove();
  showHole(c.n, false);
  if (c.heart) $('.stk-heart')?.classList.remove('lifted-away');
  else if (!instant) settleTile(c.n);
}

// Carte « Música » : le lecteur YouTube vit dans un calque a plat pose sur la carte, hors du
// retournement 3D et hors de #cardBody. Il est cree une seule fois : la chanson continue d'une phase a l'autre.
function syncMusic(oc, c) {
  if (!c.mus || oc.player) return;
  const m = c.mus;
  const frame = h('iframe', {
    src: `https://www.youtube-nocookie.com/embed/${m.yt}?rel=0&playsinline=1`,
    title: m.a ? `${m.t} — ${m.a}` : m.t,
    referrerpolicy: 'strict-origin-when-cross-origin',
    allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
    allowfullscreen: '',
  });
  oc.player = h('div', { class: 'mus-box' },
    h('div', { class: 'mus-frame' }, frame),
    h('div', { class: 'mus-cap' },
      h('span', { class: 'mus-t' }, h('b', { text: `🎵 ${m.t}` }), h('small', { text: m.y ? `${m.a} · ${m.y}` : m.a })),
      h('a', { class: 'mus-yt', href: `https://www.youtube.com/watch?v=${m.yt}`, target: '_blank', rel: 'noopener', text: 'YouTube ↗' })));
  oc.flyer.append(oc.player);
}

// signature de ce qui change l'affichage (hors indicateur de frappe)
function sigOf(g) {
  const c = { ...g.card };
  delete c.typing;
  return JSON.stringify([c, g.mg || null]);
}

async function renderCard(g) {
  const oc = S.card;
  if (!oc || !g.card || oc.id !== g.card.id) return;
  syncMusic(oc, g.card);
  const sig = sigOf(g);
  if (sig === oc.sig) { tickTyping(); return; }
  const prevPhase = oc.phase;
  oc.sig = sig;
  oc.phase = g.card.phase;
  // roulette du minijeu, une seule fois par minijeu
  if (g.card.phase === 'mg' && g.mg && !S.seenMg[g.mg.id]) {
    S.seenMg[g.mg.id] = true;
    oc.spinning = true;
    clear(oc.body);
    oc.body.append(cardHead(g), h('div', { class: 'card-main', id: 'mgHost' }));
    await roulette($('#mgHost'), g.mg.type);
    oc.spinning = false;
    oc.sig = '';
    const latest = S.rendered && S.rendered.card && S.rendered.card.id === g.card.id ? S.rendered : g;
    return renderCard(latest);
  }
  if (oc.spinning) return;
  if (g.mg) S.seenMg[g.mg.id] = true;
  // garder le minijeu en place (reflejos) : seul son contenu change
  if (g.card.phase === 'mg' && prevPhase === 'mg' && $('#mgHost', oc.body)) {
    renderMG($('#mgHost', oc.body), g, mgCtx());
    return;
  }
  clear(oc.body);
  const mq = g.card.qid && QBY[g.card.qid];
  oc.body.className = 'card' + (mq && g.card.phase !== 'mg' ? ' m-' + mq.mood : '')
    + (isQz(g.card) && g.card.phase !== 'mg' ? ' qz qz-' + g.card.country : '')
    + (g.card.mus ? ' mus' : '');
  oc.body.append(...cardView(g));
  oc.body.scrollTop = 0;
  if (g.card.phase === 'result' && prevPhase !== 'result') celebrate(g);
  if (g.card.phase === 'rescue' && prevPhase !== 'rescue') { sfx.play('bad'); sfx.buzz([20, 60, 20]); }
  // invitation a un minijeu : un signal pour celui qui doit repondre
  if (g.card.phase === 'mginv' && prevPhase !== 'mginv' && S.me === g.card.by) { sfx.play('notify'); sfx.buzz([30, 50, 30]); }
  const ta = oc.body.querySelector('textarea, input.inp');
  if (ta && !matchMedia('(pointer: coarse)').matches) setTimeout(() => ta.focus(), 50);
}

function celebrate(g) {
  const p = g.card.pts || {};
  const r = S.card.flyer.getBoundingClientRect();
  if (Object.values(p).some((v) => v > 0)) {
    burst(r.left + r.width / 2, r.top + r.height * 0.4, 26);
    sfx.play('good');
    sfx.buzz([20, 40, 20]);
  } else sfx.play('bad');
}

function mgCtx() {
  return {
    me: S.me,
    now: net.now,
    act: (action, val) => net.act((g) => R.mgAct(g, S.me, action, val)),
  };
}

function cardHead(g) {
  const c = g.card;
  const t = R.boardOf(g).data.tiles[c.n] || {};
  const qz = isQz(c) && c.phase !== 'mg';
  const land = qz || c.mus ? COUNTRIES[c.country] : null;
  const badge = { ...(c.mus ? { text: isClase(g) ? 'Chanson' : 'Música', cls: 'b-musica' }
    : c.type === 'vr' && c.vr ? { text: c.vr === 'verdad' ? 'Verdad' : 'Reto', cls: 'b-vr' } : TYPE_BADGE[c.type] || { text: '', cls: '' }) };
  // l'intitule de la case n'est repete en titre que s'il differe de la question (carte musique : le titre est sous la video)
  const sameAsQ = !!c.mus || (['sincero', 'foto', 'back2'].includes(c.type) && c.phase !== 'mg');
  const mq = c.phase !== 'mg' && c.qid ? QBY[c.qid] : null;
  // plateau du francais : la sorte de la dalle (vocabulaire, phrases...) accompagne le niveau
  const fc = isFr(c) && c.cat ? FR_CATS[c.cat] : null;
  const mood = !mq ? null : mq.fr ? (fc ? { icon: fc.icon, img: isClase(g) ? fc.img : '', name: `${fc.name} · nivel ${mq.lvl}` } : { icon: '🥐', name: `Nivel ${mq.lvl}` }) : MOODS[mq.mood];
  // plateau du francais : les icones sur mesure de la dalle remplacent les emojis
  const cl = isClase(g);
  if (cl) badge.img = c.mus ? 'chanson' : c.type === 'vr' ? 'defi' : c.type === 'back2' ? 'fauxami' : c.type === 'meta' ? 'bravo' : c.phase === 'ask' ? 'libre' : '';
  return h('div', { class: 'card-head' },
    h('div', { class: 'badges' },
      h('span', { class: `badge ${badge.cls}` }, badge.img ? h('img', { class: 'badge-img', alt: '', src: `assets/clase/icons/${badge.img}.svg` }) : null, badge.text),
      land ? h('span', { class: 'mood' }, h('img', { class: 'qz-flag', alt: '', src: land.flag }), land.name) : null,
      mood && c.type !== 'foto' ? h('span', { class: 'mood' }, mood.img ? h('img', { class: 'mood-img', alt: '', src: mood.img }) : `${mood.icon} `, mood.name) : null),
    sameAsQ ? null : h('div', {
      class: 'card-tile',
      text: c.type === 'meta' ? (R.boardOf(g).id === 'corazon' ? 'META' : t.label) : qz ? `${(CATS[c.cat] || {}).icon || '🌍'} ${c.label}` : c.label || t.label,
    }),
    h('span', { class: `who tok tok-${c.by}`, text: c.by, title: NAME(c.by) }));
}

/** Bouton qui execute une regle dans une transaction. */
function actBtn(label, fn, cls = '') {
  const b = h('button', { class: `btn ${cls}`, text: label });
  b.addEventListener('click', async () => {
    sfx.unlock();
    b.disabled = true;
    const ok = await net.act(fn);
    if (!ok) b.disabled = false;
  });
  return b;
}

function textBox(placeholder, onType) {
  const ta = h('textarea', { class: 'ta', rows: '3', maxlength: '600', placeholder });
  ta.addEventListener('input', () => {
    const t = Date.now();
    if (t - S.typingAt > 2500) { S.typingAt = t; onType && onType(); }
  });
  // le clavier du telephone ne doit pas cacher la zone de saisie
  ta.addEventListener('focus', () => setTimeout(() => { placeCardFinal(); ta.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 350));
  return ta;
}

const typingPing = () => net.act((g) => R.setTyping(g, S.me, net.now()));

function waitLine(text) {
  return h('div', { class: 'wait' }, h('span', { class: 'dots' }, h('i'), h('i'), h('i')), h('span', { text }));
}

function answerBubble(g) {
  const c = g.card;
  if (c.photo) {
    const img = h('img', { class: 'photo', alt: 'foto' });
    net.loadPhoto(c.photo).then((u) => { if (u) img.src = u; });
    return h('div', { class: 'answer photo-wrap' }, img, c.answer ? h('p', { text: c.answer }) : null);
  }
  if (c.vr === 'reto') return h('div', { class: 'answer' }, h('p', { text: c.answer ? `«${c.answer}»` : `${NAME(c.by)} dice que cumplió el reto 💪` }));
  return h('div', { class: 'answer' }, h('small', { text: `Respuesta de ${NAME(c.by)}:` }), h('p', { text: `«${c.answer || '…'}»` }));
}

/** La reponse attendue et l'astuce du cours : pour le prof, puis pour les deux a la correction. */
function frKey(c) {
  return h('div', { class: 'fr-key' },
    h('small', { text: 'Respuesta' }),
    h('p', { text: c.fa || '…' }),
    c.tip ? h('span', { class: 'fr-tip', text: `💡 ${c.tip}` }) : null);
}

/** Ce qui a ete repondu + la correction (cachee a l'apprenante tant que le prof n'a pas corrige). */
function frAnswer(g, reveal) {
  const c = g.card;
  if (frExam(c)) return reveal || S.me !== c.by ? [answerBubble(g), frKey(c)] : [answerBubble(g)];
  return [
    h('div', { class: 'fr-knew' + (c.knew ? ' ok' : ''), text: c.knew ? `✓ ${NAME(FR_LEARNER)} lo sabía` : `📚 ${NAME(c.by)} se lo enseñó` }),
    frKey(c)];
}

/** Quiz : la bonne reponse et l'anecdote, pour celui qui connait son pays (l'autre ne les voit pas encore). */
function qzKey(c) {
  return h('div', { class: 'fr-key qz-key' },
    h('small', { text: 'Respuesta correcta' }),
    h('p', { text: c.opts[c.ci] || '…' }),
    c.fact ? h('span', { class: 'fr-tip', text: `💡 ${c.fact}` }) : null);
}

/** Quiz, une fois la reponse donnee : le choix rate (s'il y en a un), la bonne reponse et l'anecdote. */
function qzReveal(c) {
  const row = (cls, mark, text) => h('div', { class: `qz-opt ${cls}` }, h('i', { text: mark }), h('span', { text }));
  return h('div', { class: 'qz-reveal' },
    c.nose ? h('p', { class: 'qz-nose-l', text: `🤷 ${NAME(c.by)} no lo sabía` }) : null,
    c.pick != null && c.pick !== c.ci ? row('bad', '✗', c.opts[c.pick] || '') : null,
    row('good', '✓', c.opts[c.ci] || ''),
    c.fact ? h('p', { class: 'qz-fact', text: `💡 ${c.fact}` }) : null);
}

/**
 * Qui pose la question, qui repond : [joueur, verbe a la 3e personne, verbe a la 2e personne], dans l'ordre
 * « celui qui pose ➜ celui qui repond ». Pas de bandeau pour les retos et la musique (un seul acteur).
 */
function rolesOf(g) {
  const c = g.card, L = c.by, O = other(c.by);
  if (c.mus || c.vr === 'reto') return null;
  if (c.type === 'frances') {
    return frExam(c)
      ? [[O, 'corrige', 'corriges'], [L, 'responde', 'respondes']]
      : [[L, 'pregunta', 'preguntas'], [O, 'responde', 'respondes']];
  }
  if (c.type === 'adivina') return [[O, 'tiene la respuesta', 'tienes la respuesta'], [L, 'adivina', 'adivinas']];
  if (c.type === 'foto') return [[O, 'pide una foto', 'pides una foto'], [L, 'la hace', 'la haces']];
  return [[O, 'pregunta', 'preguntas'], [L, 'responde', 'respondes']];
}

/** Deux pions et une fleche : « Tú preguntas ➜ Jaemeson responde », vu depuis celui qui regarde. */
function rolesStrip(g) {
  const r = rolesOf(g);
  if (!r) return null;
  const chip = ([k, v3, v2]) => h('div', { class: `role role-${k}${k === S.me ? ' me' : ''}` },
    h('span', { class: `tok tok-${k}`, text: k }),
    h('div', { class: 'role-t' }, h('b', { text: k === S.me ? 'Tú' : NAME(k) }), h('span', { text: k === S.me ? v2 : v3 })));
  return h('div', { class: 'roles' }, chip(r[0]), h('span', { class: 'role-arrow', text: '➜' }), chip(r[1]));
}

/** Met les prenoms en gras ; le sien est suivi de « (tú) » pour qu'on sache de qui on parle. */
function nameify(text) {
  const re = new RegExp(`(${Object.values(PLAYERS).map((p) => p.name).join('|')})`);
  return String(text).split(re).map((part) => {
    const k = Object.keys(PLAYERS).find((x) => PLAYERS[x].name === part);
    return k ? h('b', { class: `nm${k === S.me ? ' me' : ''}`, text: k === S.me ? `${part} (tú)` : part }) : part;
  });
}

function questionBlock(g) {
  const c = g.card;
  const isL = S.me === c.by;
  const L = NAME(c.by), O = NAME(other(c.by));
  const strip = rolesStrip(g);
  // texte ecrit a la 1re personne par celui qui pose la question (« de mí », « mandándome »…) : on dit qui parle
  const first = c.type === 'sincero' || c.type === 'foto' || c.type === 'libre' || !!c.author;
  const asker = c.author || other(c.by);
  const who = asker === S.me ? 'Tú' : NAME(asker);
  const me2 = asker === S.me;
  let small = '';
  if (c.type === 'quiz') {
    const land = (COUNTRIES[c.country] || {}).name || '';
    small = isL ? `¿Cuánto sabes de ${land}?` : `Pregunta sobre tu país: ${land}`;
  } else if (first) {
    small = c.author ? `${who} ${me2 ? 'escribiste' : 'escribió'} (partida anterior):` : c.type === 'foto' ? `${who} ${me2 ? 'pides' : 'pide'}:` : `${who} ${me2 ? 'dices' : 'dice'}:`;
  } else if (isFr(c)) {
    small = frExam(c) ? 'Examen escrito' : 'Clase en voz alta';
  } else if (c.mus) {
    small = isL ? 'Tu reto musical:' : `El reto musical de ${L}:`;
  } else if (c.vr === 'reto') {
    small = isL ? 'Tu reto:' : `El reto de ${L}:`;
  } else if (c.phase === 'answer') {
    // la consigne n'est donnee qu'au moment de repondre ; ensuite les pions suffisent
    if (c.type === 'adivina') small = isL ? `Adivina qué respondería ${O}:` : 'Piensa tu respuesta en silencio 🤫';
    else if (c.type === 'vr') small = isL ? 'Responde con la verdad 🤫' : `${L} responde con la verdad 🤫`;
  }
  return h('div', { class: 'card-q' }, strip, small ? h('small', { class: first ? 'say' : '', text: small }) : null,
    h('p', { class: 'q' }, first ? ['«', nameify(c.q), '»'] : nameify(c.q)));
}

function cardView(g) {
  const c = g.card;
  const me = S.me;
  const isL = me === c.by;
  const L = NAME(c.by), O = NAME(other(c.by));
  const head = cardHead(g);
  const main = h('div', { class: 'card-main' });
  const foot = h('div', { class: 'card-foot' });
  const typing = h('div', { class: 'typing', id: 'typing' });

  switch (c.phase) {
    case 'vr':
      main.append(h('div', { class: 'big-emoji', text: '🤫🔥' }));
      if (isL) {
        main.append(h('p', { class: 'lead', text: '¿Qué eliges?' }));
        foot.append(actBtn('🤫 Verdad', (x) => R.chooseVR(x, me, 'verdad'), 'v'), actBtn('🔥 Reto', (x) => R.chooseVR(x, me, 'reto'), 'r'));
      } else main.append(waitLine(`${L} está eligiendo: ¿verdad o reto?`));
      break;

    case 'ask':
      main.append(h('div', { class: 'big-emoji', text: '❓' }));
      if (!isL) {
        const ta = textBox(`Tu pregunta para ${L}…`, typingPing);
        const lead = isViaje(g) ? `Hazle a ${L} una pregunta sobre ${landOf(c.by).name}… ¡o sobre ti!`
          : !isClase(g) ? `Pregúntale lo que quieras a ${L}:`
            : c.by === FR_LEARNER ? `Hazle a ${L} una pregunta en francés, fácil y despacio. ¡Tiene que responderte en francés!`
              : `Hazle a ${L} una pregunta en francés: ¡vale cualquier cosa!`;
        main.append(h('p', { class: 'lead', text: lead }), ta);
        foot.append(actBtn('Preguntar 💬', (x) => R.ask(x, me, ta.value)));
      } else main.append(waitLine(`${O} está escribiendo una pregunta para ti…`), typing);
      break;

    case 'answer': {
      main.append(questionBlock(g));
      if (R.canReroll(g, me)) {
        main.append(h('button', {
          class: 'reroll', title: 'Cambiar la pregunta (una vez por partida)',
          onclick: (e) => { e.currentTarget.disabled = true; sfx.play('tick'); net.act((x) => R.reroll(x, me)); },
        }, h('span', { class: 'rr-i', text: '🔄' }), h('span', { text: 'Otra pregunta' }), h('small', { text: '1 por partida' })));
      }
      if (c.type === 'quiz') {
        if (isL) {
          const box = h('div', { class: 'qz-opts' });
          c.opts.forEach((o, i) => {
            const b = h('button', { class: 'qz-opt' }, h('i', { text: 'ABC'[i] }), h('span', { text: o }));
            b.addEventListener('click', async () => {
              sfx.unlock();
              $$('.qz-opt', box).forEach((x) => { x.disabled = true; });
              b.classList.add('picked');
              const ok = await net.act((x) => R.answer(x, me, { pick: i }));
              if (!ok) { b.classList.remove('picked'); $$('.qz-opt', box).forEach((x) => { x.disabled = false; }); }
            });
            box.append(b);
          });
          main.append(box);
          // sous les trois options : « no lo sé » (la reponse s'affiche, sans point) et « otra pregunta »
          const extra = h('div', { class: 'qz-extra' },
            h('button', {
              class: 'qz-nose', title: 'Ver la respuesta (sin punto)',
              onclick: (e) => { e.currentTarget.disabled = true; sfx.unlock(); net.act((x) => R.answer(x, me, { nose: true })); },
            }, h('span', { text: '🤷' }), h('span', { text: 'No lo sé' })));
          const rr = main.querySelector('.reroll');
          if (rr) extra.append(rr);
          main.append(extra);
        } else {
          main.append(qzKey(c), h('p', { class: 'note', text: 'Solo tú ves la respuesta 🤫 ¡No le soples!' }), waitLine(`${L} está eligiendo…`));
        }
      } else if (c.type === 'frances') {
        if (frExam(c) && isL) {
          const ta = textBox('Tu respuesta…', typingPing);
          ta.rows = 2;
          for (const [k, v] of [['lang', 'fr'], ['autocapitalize', 'off'], ['autocorrect', 'off'], ['spellcheck', 'false']]) ta.setAttribute(k, v);
          main.append(ta);
          foot.append(actBtn(FR_IDK, (x) => R.answer(x, me, { text: FR_IDK }), 'ghost'),
            actBtn('Enviar ✨', (x) => (ta.value.trim() ? R.answer(x, me, { text: ta.value }) : null)));
        } else if (frExam(c)) {
          main.append(frKey(c), waitLine(`${L} está escribiendo su respuesta…`), typing);
        } else if (isL) {
          main.append(frKey(c), h('p', { class: 'lead', text: `¿${NAME(FR_LEARNER)} lo sabía?` }));
          foot.append(actBtn('📚 Se lo enseñé', (x) => R.answer(x, me, { knew: false }), 'ghost'),
            actBtn('✓ ¡Lo sabía!', (x) => R.answer(x, me, { knew: true }), 'yes'));
        } else main.append(waitLine(`Respóndele a ${L} en voz alta… 🗣️`));
      } else if (c.type === 'foto') {
        if (isL) {
          const preview = h('img', { class: 'photo', alt: '', hidden: true });
          let data = '';
          const file = h('input', { type: 'file', accept: 'image/*', capture: 'user', hidden: true });
          const send = h('button', { class: 'btn', text: 'Enviar la foto 📤', disabled: true });
          const take = h('button', { class: 'btn ghost', text: '📸 Hacer la foto', onclick: () => file.click() });
          file.addEventListener('change', async () => {
            const f = file.files && file.files[0];
            if (!f) return;
            take.textContent = '⏳ Preparando…';
            data = await shrinkPhoto(f);
            preview.src = data;
            preview.hidden = false;
            take.textContent = '📸 Otra foto';
            send.disabled = false;
          });
          send.addEventListener('click', async () => {
            if (!data) return;
            send.disabled = true;
            send.textContent = '⏳ Enviando…';
            const id = c.id;
            await net.savePhoto(id, data);
            const ok = await net.act((x) => R.answer(x, me, { photo: id }));
            if (!ok) { send.disabled = false; send.textContent = 'Enviar la foto 📤'; }
          });
          main.append(preview, file);
          foot.append(take, send);
        } else main.append(waitLine(`${L} se está sacando una foto… 🤪`));
      } else if (c.mus) {
        // carte musique : pas de texte a ecrire, chacun lance la video sur son ecran
        if (isL) {
          main.append(h('p', { class: 'lead', text: 'Pon la canción ▶, cumple el reto y confírmalo:' }));
          foot.append(actBtn('💪 ¡Hecho!', (x) => R.answer(x, me, { text: '' })));
        } else main.append(waitLine(`Pon tú también la canción ▶ y mira bien a ${L}… 👀`));
        if (c.fact) main.append(h('p', { class: 'qz-fact mus-fact', text: `💡 ${c.fact}` }));
      } else if (c.vr === 'reto') {
        if (isL) {
          const ta = textBox('Un comentario (opcional)…');
          ta.rows = 2;
          main.append(h('p', { class: 'lead', text: 'Cumple el reto y luego confírmalo:' }), ta);
          foot.append(actBtn('💪 ¡Hecho!', (x) => R.answer(x, me, { text: ta.value })));
        } else main.append(waitLine(`Mira bien a ${L}… 👀`));
      } else if (isL) {
        const ta = textBox(c.type === 'adivina' ? 'Tu respuesta…' : 'Responde con sinceridad…', typingPing);
        main.append(ta);
        foot.append(actBtn('Enviar ✨', (x) => (ta.value.trim() ? R.answer(x, me, { text: ta.value }) : null)));
      } else {
        main.append(waitLine(c.type === 'adivina' ? `${L} está pensando… ¡ten tu respuesta en mente!` : `${L} está respondiendo…`), typing);
      }
      break;
    }

    case 'judge':
      main.append(questionBlock(g), ...(isFr(c) ? frAnswer(g, false) : [answerBubble(g)]));
      if (!isL) {
        const qtxt = isFr(c) ? (frExam(c) ? '¿Es correcto?' : '¿Buen profe? ¿Le das el punto?') : c.type === 'adivina' ? '¿Acertó?' : c.vr === 'reto' ? '¿Cumplió el reto?' : c.type === 'foto' ? '¿Vale la cara divertida?' : '¿Te convence su respuesta?';
        main.append(h('p', { class: 'lead', text: qtxt }));
        foot.append(actBtn('✗ No', (x) => R.judge(x, me, false), 'no'), actBtn('✓ ¡Sí!', (x) => R.judge(x, me, true), 'yes'));
      } else main.append(waitLine(isFr(c) && frExam(c) ? `${O} está corrigiendo tu respuesta…` : `Esperando el veredicto de ${O}…`));
      break;

    case 'rescue':
      // quiz : le choix barre et la bonne reponse tiennent lieu de verdict
      main.append(questionBlock(g), ...(isQz(c) ? [qzReveal(c)] : [...(isFr(c) ? frAnswer(g, true) : [answerBubble(g)]),
        h('div', { class: 'verdict ko', text: isFr(c) ? (frExam(c) ? '✗ No es correcto' : '✗ Sin punto para el profe') : c.type === 'adivina' ? '✗ No acertó' : '✗ No vale' })]));
      if (!isL) {
        main.append(h('p', { class: 'lead', text: `¿Le propones a ${L} un minijuego para recuperar el punto?` }),
          h('p', { class: 'note', text: `Sale un minijuego al azar y ${L} decide si acepta. Si gana, recupera el punto; si pierde, tú ganas 3 puntos.` }));
        foot.append(actBtn('No, seguimos', (x) => R.rescue(x, me, false), 'ghost'),
          actBtn('🎲 Proponer minijuego', (x) => R.rescue(x, me, true, R.MG_TYPES[Math.floor(Math.random() * R.MG_TYPES.length)])));
      } else main.append(waitLine(`${O} decide si te propone un minijuego…`));
      break;

    case 'mginv': {
      // el otro jugador propone, quien falló acepta o no
      const info = MINIJUEGOS[c.mgType] || { name: 'Minijuego', icon: '🎮', blurb: '' };
      const P = NAME(c.mgBy);
      main.append(
        h('p', { class: 'lead', text: isL ? `${P} te propone un minijuego 🎲` : `Le propusiste un minijuego a ${L}` }),
        h('div', { class: 'mg-offer' }, h('span', { class: 'mg-ic', text: info.icon }), h('b', { text: info.name }), h('small', { text: info.blurb })));
      if (isL) {
        main.append(h('p', { class: 'note', text: `Si ganas, recuperas el punto. Si pierdes, ${P} gana 3 puntos.` }));
        foot.append(actBtn('No, gracias', (x) => R.mgReply(x, me, false), 'ghost'), actBtn('¡Acepto! 🎲', (x) => R.mgReply(x, me, true), 'yes'));
      } else main.append(waitLine(`Esperando a que ${L} acepte…`));
      break;
    }

    case 'mg': {
      const host = h('div', { id: 'mgHost' });
      main.append(host);
      renderMG(host, g, mgCtx());
      break;
    }

    case 'back2':
      main.append(h('div', { class: 'big-emoji wobble', text: isViaje(g) ? '⛈️' : isClase(g) ? '🌀' : '😜' }),
        h('p', { class: 'lead', text: isViaje(g) ? '¡Tormenta! 2 casillas hacia atrás' : isClase(g) ? '¡Faux ami! 2 casillas hacia atrás' : '¡Retrocede 2 casillas!' }));
      // plateau du francais : le mot piege qui fait reculer
      if (c.note) main.append(h('p', { class: 'faux', text: c.note }));
      main.append(h('p', { class: 'note', text: isL ? 'Y responde la casilla donde caigas.' : `${L} retrocede y responde la casilla donde caiga.` }));
      if (isL) foot.append(actBtn('⬅️ Retroceder', (x) => R.back2(x, me)));
      else main.append(waitLine(`Esperando a ${L}…`));
      break;

    case 'meta': {
      const ends = g.endMode === 'first' || g.done[other(c.by)];
      if (isViaje(g)) {
        main.append(h('div', { class: 'big-emoji beat', text: '🛬' }),
          h('p', { class: 'lead', text: `¡${L} llegó a ${landOf(c.by).city}!` }),
          h('p', { class: 'note', text: ends ? 'Fin del viaje… ¡veamos los puntos!' : `${O} sigue viajando hasta llegar también.` }));
      } else if (isClase(g)) {
        main.append(h('div', { class: 'big-emoji beat', text: '🎓' }),
          h('p', { class: 'lead', text: `Bravo ! ¡${L} terminó la clase!` }),
          h('p', { class: 'note', text: ends ? 'Se acabó la clase… ¡veamos los puntos!' : `${O} sigue hasta llegar también a «Bravo !».` }));
      } else {
        main.append(h('div', { class: 'big-emoji beat', text: '💘' }),
          h('p', { class: 'lead', text: `¡${L} llegó al corazón!` }),
          h('p', { class: 'note', text: ends ? 'Es el final del camino… ¡veamos los puntos!' : `${O} sigue jugando hasta llegar también.` }));
      }
      foot.append(actBtn('Continuar ➜', (x) => R.cont(x, me)));
      break;
    }

    case 'result': {
      const p = c.pts || {};
      const win = Object.entries(p).find(([, v]) => v > 0);
      if (isFr(c)) main.append(questionBlock(g), ...frAnswer(g, true));
      else if (isQz(c)) main.append(questionBlock(g), qzReveal(c));
      else if (c.answer || c.photo || c.vr) main.append(questionBlock(g), answerBubble(g));
      if (g.mg) main.append(h('div', { class: 'verdict mg', text: mgSummary(g.mg) }));
      else if (c.mgNo) main.append(h('div', { class: 'verdict ko', text: `✗ ${isL ? 'Rechazaste' : `${L} rechazó`} el minijuego` }));
      else main.append(h('div', { class: `verdict ${c.ok ? 'ok' : 'ko'}`, text: c.ok ? (isFr(c) ? (frExam(c) ? '✓ ¡Correcto!' : '✓ ¡Buena clase!') : c.type === 'adivina' || isQz(c) ? '✓ ¡Acertó!' : '✓ ¡Vale!') : '✗ Sin punto' }));
      main.append(h('div', { class: 'points ' + (win ? 'pos' : 'zero') },
        win ? h('span', { text: `+${win[1]} punto${win[1] > 1 ? 's' : ''} para ${NAME(win[0])}` }) : h('span', { text: 'Sin puntos esta vez' }),
        win ? h('span', { class: `tok tok-${win[0]}`, text: win[0] }) : null));
      foot.append(actBtn('Continuar ➜', (x) => R.cont(x, me)));
      break;
    }
    default:
      main.append(h('p', { text: '…' }));
  }
  return [head, main, foot];
}

function tickTyping() {
  const el = document.getElementById('typing');
  const g = S.rendered || S.game;
  if (!el || !g || !g.card) return;
  const t = g.card.typing;
  const on = t && t.by !== S.me && net.now() - t.at < 5000;
  el.textContent = on ? '✍️ escribiendo…' : '';
}

async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const max = 720;
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.round(img.naturalWidth * k);
  cv.height = Math.round(img.naturalHeight * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  URL.revokeObjectURL(url);
  return cv.toDataURL('image/jpeg', 0.74);
}

// ------------------------------------------------------------------ effets
export function burst(x, y, n = 20) {
  const fx = $('#fxTop');
  const glyphs = ['❤', '♥', '❣', '✦'];
  for (let i = 0; i < n; i++) {
    const el = h('span', { class: 'confetti', text: glyphs[i % glyphs.length] });
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.color = ['#f2588c', '#e2574e', '#f5b64a', '#ff8fb1', '#d76357'][i % 5];
    el.style.fontSize = 12 + Math.random() * 18 + 'px';
    fx.append(el);
    const a = Math.random() * Math.PI * 2;
    const d = 80 + Math.random() * 170;
    el.animate([
      { transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 40}px)) scale(1) rotate(${rint(-90, 90)}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.2}px), calc(-50% + ${Math.sin(a) * d + 120}px)) scale(.8) rotate(${rint(-180, 180)}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => el.remove());
  }
}

let toastT = 0;
function toast(text, ms = 2200) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms);
}

// ------------------------------------------------------------------ ecrans
function screen(id, ...content) {
  let el = document.getElementById('scr-' + id);
  if (!el) {
    el = h('div', { class: 'screen', id: 'scr-' + id });
    document.body.append(el);
  }
  clear(el);
  el.append(h('div', { class: 'sheet' }, ...content));
  // pas de requestAnimationFrame : il ne se declenche pas si l'onglet est en arriere-plan
  void el.offsetWidth;
  el.classList.add('on');
  return el;
}
function hide(id) {
  const el = document.getElementById('scr-' + id);
  if (el) el.classList.remove('on');
}
const closeBtn = (id) => h('button', { class: 'x', 'aria-label': 'Cerrar', text: '✕', onclick: () => hide(id) });

function showRoomScreen() {
  const key = uid(22);
  const go = () => {
    S.roomKey = key;
    store('room', key);
    writeHash();
    hide('room');
    start();
    showWho();
  };
  const inp = h('input', { class: 'inp', type: 'url', placeholder: 'Pega aquí tu enlace de juego', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Tu enlace de juego' });
  const err = h('p', { class: 'warn', hidden: true, text: 'Ese enlace no vale. Cópialo entero, con todo lo que va después del #.' });
  const join = () => {
    const l = parseLink(inp.value);
    if (!l) { err.hidden = false; return; }
    store('room', l.s);
    if (l.p) store('me', l.p);
    location.hash = '';
    location.reload();
  };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });
  screen('room',
    h('div', { class: 'logo', text: '♥' }),
    h('h1', { text: 'Camino del Corazón' }),
    h('p', { text: 'Para jugar juntos, cada uno abre su propio enlace. ¿Ya tienes el tuyo? Pégalo aquí (solo la primera vez).' }),
    inp, err,
    h('button', { class: 'btn big', text: 'Entrar ✓', onclick: join }),
    h('p', { class: 'note', text: '— o, si empiezan de cero —' }),
    h('button', { class: 'btn ghost', text: 'Crear nuestra sala 💘', onclick: go }));
}

function showWho() {
  const pickMe = (k) => {
    S.me = k;
    store('me', k);
    writeHash();
    net.presence(k);
    hide('who');
    sfx.unlock();
    if (S.room) onRoom(S.room);
  };
  screen('who',
    h('h1', { text: '¿Quién eres?' }),
    h('div', { class: 'who-pick' },
      ...['A', 'J'].map((k) => h('button', { class: 'who-btn', onclick: () => pickMe(k) },
        h('span', { class: `tok big tok-${k}`, text: k }), h('b', { text: NAME(k) })))),
    h('p', { class: 'note', text: 'Tu teléfono lo recordará. Puedes cambiarlo en el menú ☰.' }));
}

/** Selecteur a pastilles : opts = [[valeur, libelle], ...]. */
function seg(opts, get, set) {
  const wrap = h('div', { class: 'seg' });
  const draw = () => {
    clear(wrap);
    for (const [v, label] of opts) wrap.append(h('button', { class: get() === v ? 'on' : '', text: label, onclick: () => { set(v); draw(); } }));
  };
  draw();
  return wrap;
}

function showLobby() {
  const g = S.game;
  let first = 'rand';
  let endMode = (g && g.endMode) || 'both';
  // la classe de francais a son propre plateau : elle n'est plus un choix de questions du plateau d'origine
  const QM = QMODES.filter((m) => !m.apart);
  let qmode = load('qmode') || 'nuevas';
  if (!QM.some((m) => m.id === qmode)) qmode = 'nuevas';
  let frlvl = Math.min(FR_MAX, Math.max(1, Number(load('frlvl')) || 1));
  let board = g ? R.boardId(g) : (load('board') || 'corazon');
  if (!BOARDS[board]) board = 'corazon';
  // ancienne partie de francais jouee sur le plateau d'origine : on propose le plateau du francais
  if (g && board === 'corazon' && g.qmode === 'frances') board = 'clase';
  // un seul de par defaut ; le choix suit la partie en cours, sinon le dernier choix de cet appareil
  let nd = g && g.nd ? R.diceOf(g) : (load('nd') === '2' ? 2 : 1);
  const qhint = h('p', { class: 'note qhint' });
  const qgrid = h('div', { class: 'qmodes' });
  // plateau du francais : niveau du cours (cumulatif) et rappel de l'historique
  const frNote = h('p', { class: 'note' });
  const drawFr = () => {
    const st = frStats(S.frHist);
    const pool = FR.filter((q) => q.lvl <= frlvl);
    const done = pool.filter((q) => st[q.id]).length;
    const again = pool.filter((q) => st[q.id] && !st[q.id].lastOk).length;
    frNote.textContent = `Hasta «${FR_LEVELS[frlvl]}»: ${pool.length} preguntas · ${done} ya respondidas${again ? ` · ${again} por repasar` : ''}`;
  };
  const frBox = h('div', { class: 'fr-box' },
    h('label', { text: `Nivel del curso de ${PLAYERS[FR_LEARNER].short}` }),
    seg(Array.from({ length: FR_MAX }, (_, i) => [i + 1, String(i + 1)]), () => frlvl, (v) => { frlvl = v; store('frlvl', String(v)); drawFr(); }),
    frNote,
    h('button', { class: 'fr-link', text: '🥐 Ver el historial de francés', onclick: () => showFrances() }));
  frLobby = drawFr;
  const drawQ = () => {
    clear(qgrid);
    for (const m of QM) {
      const pickQ = () => { qmode = m.id; store('qmode', m.id); sfx.play('tick'); drawQ(); };
      qgrid.append(h('button', { class: 'qm' + (m.id === qmode ? ' on' : ''), onclick: pickQ }, h('span', { class: 'qm-i', text: m.icon }), h('span', { text: m.name })));
    }
    qhint.textContent = QM.find((m) => m.id === qmode).hint;
  };
  drawQ();
  const deckA = g ? (g.deck.A.length + g.newq.A.length) : 0;
  const deckJ = g ? (g.deck.J.length + g.newq.J.length) : 0;
  const playing = g && g.status === 'playing';
  // plateau d'origine : choix des questions ; plateau de voyage : le quiz (rien a regler) ; plateau du francais : le niveau
  const qBox = h('div', { class: 'lobby-q' },
    h('label', { text: 'Preguntas de las casillas' }),
    qgrid, qhint,
    (deckA || deckJ) ? h('p', { class: 'note', text: `Preguntas nuevas para «Verdad»: ${deckA} de ${NAME('A')} · ${deckJ} de ${NAME('J')}` }) : null);
  const vjStats = h('div', { class: 'vj-stats' });
  const drawVj = () => {
    const st = quizStats(S.qzHist);
    clear(vjStats);
    for (const k of ['A', 'J']) {
      const tot = QUIZ.filter((q) => q.country === LEARNS[k]).length;
      const ok = Object.values(st[k]).filter((r) => r.lastOk).length;
      vjStats.append(h('div', null, h('b', { text: `${ok} / ${tot}` }), `${PLAYERS[k].short} sobre ${landOf(k).name}`));
    }
  };
  const vjBox = h('div', { class: 'vj-box' },
    h('p', { class: 'note', text: `${NAME('A')} viaja de Caracas a Bruselas y responde sobre Bélgica; ${NAME('J')} viaja de Bruselas a Caracas y responde sobre Venezuela.` }),
    vjStats,
    h('button', { class: 'fr-link', text: '🌍 Ver lo que aprendimos', onclick: () => showQuizHist() }));
  qzLobby = drawVj;
  const bgrid = h('div', { class: 'boards' });
  const bnote = h('p', { class: 'note bd-blurb' });
  const drawB = () => {
    clear(bgrid);
    for (const b of Object.values(BOARDS)) {
      bgrid.append(h('button', { class: 'bd' + (b.id === board ? ' on' : ''), onclick: () => { board = b.id; store('board', b.id); sfx.play('tick'); drawB(); } },
        h('img', { alt: '', src: `${b.base}/board-sm.webp` }),
        h('b', { text: `${b.icon} ${b.name}` })));
    }
    bnote.textContent = BOARDS[board].blurb;
    qBox.hidden = board !== 'corazon';
    frBox.hidden = board !== 'clase';
    vjBox.hidden = board !== 'viaje';
    drawVj();
    drawFr();
  };
  drawB();
  screen('lobby',
    S.game ? h('button', { class: 'x', 'aria-label': 'Cerrar', text: '✕', onclick: () => { S.lobbyForced = false; hide('lobby'); if (S.game) push(S.game); } }) : null,
    h('div', { class: 'logo', text: '♥' }),
    h('h1', { text: 'Nueva partida' }),
    playing ? h('p', { class: 'warn', text: '⚠️ Hay una partida en curso: se guardará en el archivo y empezará una nueva.' }) : null,
    h('label', { text: 'Tablero' }),
    bgrid, bnote,
    h('label', { text: '¿Quién empieza?' }),
    seg([['A', NAME('A')], ['rand', 'Al azar 🎲'], ['J', NAME('J')]], () => first, (v) => { first = v; }),
    h('label', { text: '¿Cuándo termina?' }),
    seg([['both', 'Cuando los dos llegan'], ['first', 'Cuando llega el primero']], () => endMode, (v) => { endMode = v; }),
    h('label', { text: '¿Cuántos dados?' }),
    h('div', { class: 'nd-seg' }, seg([[1, 'Un dado 🎲'], [2, 'Dos dados 🎲🎲']], () => nd, (v) => { nd = v; store('nd', String(v)); })),
    qBox, frBox, vjBox,
    h('button', {
      class: 'btn big', text: '¡Empezar! 💘', onclick: async (e) => {
        e.currentTarget.disabled = true;
        sfx.unlock();
        const f = first === 'rand' ? (Math.random() < 0.5 ? 'A' : 'J') : first;
        if (S.game && S.game.log.length) await net.archive(S.game);
        await net.writeGame(R.newGame(S.game, { endMode, first: f, qmode, frlvl, frhist: S.frHist, board, qzhist: S.qzHist, nd }));
        S.lobbyForced = false;
        hide('lobby');
        hide('end');
        toast(`¡Empieza ${NAME(f)}!`, 2400);
      },
    }));
}

function showEnd(g) {
  const key = g.id + ':' + g.newq[S.me].length + ':' + g.newq[other(S.me)].length;
  if (S.endShownFor === key && document.getElementById('scr-end')?.classList.contains('on')) return;
  const first = S.endShownFor.split(':')[0] !== g.id;
  S.endShownFor = key;
  const a = g.score.A, j = g.score.J;
  const winner = a === j ? '' : a > j ? 'A' : 'J';
  const mine = g.newq[S.me];
  // on garde ce qui est en cours de saisie si l'ecran se redessine
  const typed = $$('#scr-end input.inp').map((i) => i.value);
  const inputs = [0, 1, 2, 3, 4].map((i) => h('input', { class: 'inp', type: 'text', maxlength: '200', placeholder: `Pregunta ${i + 1}`, value: (typed[i] != null && !first ? typed[i] : mine[i]) || '' }));
  const theirs = g.newq[other(S.me)];
  const vj = isViaje(g);
  const cl = isClase(g);
  // classe de francais : bilan de l'examen ecrit et des questions posees a voix haute
  const frRows = (exam) => g.log.filter((l) => l && l.type === 'frances' && !l.skip && (l.by === FR_LEARNER) === exam);
  const frLine = (exam) => {
    const rows = frRows(exam);
    const ale = PLAYERS[FR_LEARNER].short;
    return exam ? `Examen escrito: ${ale} acertó ${rows.filter((l) => l.ok).length} de ${rows.length}` : `En voz alta: ${ale} sabía ${rows.filter((l) => l.knew).length} de ${rows.length}`;
  };
  const qzLine = (k) => {
    const rows = g.log.filter((l) => l && l.type === 'quiz' && !l.skip && l.by === k);
    return `${NAME(k)} acertó ${rows.filter((l) => l.ok).length} de ${rows.length} sobre ${landOf(k).name}`;
  };
  screen('end',
    h('div', { class: 'logo beat', text: vj ? '🌍' : cl ? '🥐' : '💘' }),
    h('h1', { text: winner ? `¡Gana ${NAME(winner)}!` : '¡Empate de amor!' }),
    h('div', { class: 'final-scores' },
      ...['A', 'J'].map((k) => h('div', { class: 'fs' + (winner === k ? ' win' : '') }, h('span', { class: `tok big tok-${k}`, text: k }), h('b', { text: g.score[k] }), h('small', { text: NAME(k) })))),
    vj ? h('p', { class: 'note', text: qzLine('A') }) : null,
    vj ? h('p', { class: 'note', text: qzLine('J') }) : null,
    h('button', { class: 'btn ghost', text: '📜 Ver todas nuestras respuestas', onclick: showHistory }),
    vj ? h('button', { class: 'btn ghost', text: '🌍 Lo que aprendimos', onclick: () => showQuizHist() }) : null,
    cl && frRows(true).length ? h('p', { class: 'note', text: frLine(true) }) : null,
    cl && frRows(false).length ? h('p', { class: 'note', text: frLine(false) }) : null,
    g.qmode === 'frances' ? h('button', { class: 'btn ghost', text: '🥐 Historial de francés', onclick: () => showFrances() }) : null,
    // les 5 questions a ecrire servent a « Verdad » : seulement sur le plateau d'origine
    ...(vj || cl ? [] : [h('h2', { text: 'Al final, cada uno crea 5 preguntas nuevas' }),
    h('p', { class: 'note', text: `Aparecerán en la próxima partida cuando ${NAME(other(S.me))} elija «Verdad».` }),
    ...inputs,
    h('button', {
      class: 'btn', text: mine.length ? '✓ Guardadas — actualizar' : 'Guardar mis preguntas', onclick: async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        const ok = await net.act((x) => R.setNewQ(x, S.me, inputs.map((i) => i.value)));
        b.disabled = false;
        if (ok) toast('¡Preguntas guardadas! 💌');
      },
    }),
    h('p', { class: 'note', text: theirs.length ? `${NAME(other(S.me))} ya escribió sus ${theirs.length} preguntas ✓` : `${NAME(other(S.me))} todavía está escribiendo sus preguntas…` })]),
    h('button', { class: 'btn big', text: 'Nueva partida 🎲', onclick: openLobby }));
  if (first) {
    sfx.play('win');
    setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 50), 200);
  }
}

function showHistory() {
  const g = S.rendered || S.game;
  const list = h('div', { class: 'hist' });
  const log = g ? [...g.log].reverse() : [];
  if (!log.length) list.append(h('p', { class: 'note', text: 'Todavía no hay respuestas.' }));
  for (const l of log) {
    const pts = Object.entries(l.pts || {}).filter(([, v]) => v > 0).map(([k, v]) => `+${v} ${PLAYERS[k].short}`).join(' ');
    // carte de francais : examen ecrit (l'apprenante est tombee) ou classe orale (le prof)
    const fr = l.type === 'frances' && !l.skip;
    const exam = fr && l.by === FR_LEARNER;
    const good = fr && !exam ? !!l.knew : l.ok;
    const qz = l.type === 'quiz';
    const status = qz ? (l.skip ? '⏭️ carta cerrada' : l.ok ? '✓ acertó' : `✗ falló${l.mg ? ' · ' + mgLine(l) : ''}`)
      : !fr ? (l.ok ? '✓ vale' : l.skip ? '⏭️ carta cerrada' : l.mg ? mgLine(l) : '✗ no vale')
      : exam ? (l.ok ? '✓ correcto' : `✗ por repasar${l.mg ? ' · ' + mgLine(l) : ''}`)
        : (l.knew ? `✓ ${PLAYERS[FR_LEARNER].short} lo sabía` : '📚 aprendido en clase');
    const item = h('div', { class: 'hist-item' },
      h('div', { class: 'hist-top' }, h('span', { class: `tok tok-${l.by}`, text: l.by }), h('b', { text: qz ? `${tileLabel(l)} · ${(COUNTRIES[l.country] || {}).name || ''}` : tileLabel(l) }), h('span', { class: 'pts', text: pts || '—' })),
      l.q && l.q !== tileLabel(l) ? h('div', { class: 'hist-q', text: l.q }) : null,
      l.mus ? h('div', { class: 'hist-a', text: `🎵 ${l.mus}` }) : null,
      l.a ? h('div', { class: 'hist-a', text: `«${l.a}»` }) : null,
      (fr || (qz && !l.ok && !l.skip)) && l.fa ? h('div', { class: 'fr-ans', text: l.fa }) : null,
      qz && !l.skip && l.fact ? h('div', { class: 'qz-fact', text: `💡 ${l.fact}` }) : null,
      h('small', { class: good ? 'ok' : 'ko', text: status }));
    if (l.photo) {
      const img = h('img', { class: 'photo small', alt: 'foto' });
      net.loadPhoto(l.photo).then((u) => { if (u) img.src = u; });
      item.insertBefore(img, item.lastChild);
    }
    list.append(item);
  }
  screen('hist', closeBtn('hist'), h('h1', { text: 'Nuestras respuestas' }),
    g && g.qmode === 'frances' ? h('button', { class: 'btn ghost', text: '🥐 Historial de francés (todas las partidas)', onclick: () => showFrances() }) : null,
    isViaje(g) ? h('button', { class: 'btn ghost', text: '🌍 Lo que aprendimos (todas las partidas)', onclick: () => showQuizHist() }) : null,
    list);
}

// ------------------------------------------------------------------ historial de frances
/** Recopie chaque carte de francais terminee dans l'historique permanent de la salle (une fiche par carte). */
function syncFrances(g) {
  if (!S.frHist || !g || !g.log) return;
  for (const l of g.log) {
    if (!l || l.type !== 'frances' || l.skip || !l.cid || !l.qid) continue;
    if (S.frHist[l.cid] || S.frSent[l.cid]) continue;
    S.frSent[l.cid] = 1;
    const exam = l.by === FR_LEARNER;
    net.saveFrances(l.cid, {
      qid: l.qid, at: l.at || Date.now(), g: g.id || '', m: exam ? 'e' : 'c',
      ok: (exam ? l.ok : l.knew) ? 1 : 0,
      a: exam && l.a && l.a !== FR_IDK ? l.a : '',
    }).catch(() => { delete S.frSent[l.cid]; });
  }
}

/** Toutes les questions de francais deja repondues, d'une partie a l'autre : sues ou a revoir. */
function showFrances(keep) {
  const st = frStats(S.frHist);
  const rows = FR.filter((q) => st[q.id]).map((q) => ({ q, s: st[q.id] })).sort((a, b) => b.s.last - a.s.last);
  const known = rows.filter((r) => r.s.lastOk).length;
  const f = S.frFilter;
  const shown = rows.filter((r) => (f === 'ko' ? !r.s.lastOk : f === 'ok' ? r.s.lastOk : true));
  const day = (t) => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' });
  const list = h('div', { class: 'hist' });
  if (!S.frHist) list.append(h('p', { class: 'note', text: 'Cargando…' }));
  else if (!rows.length) list.append(h('p', { class: 'note', text: 'Todavía no hay preguntas respondidas. Elijan el tablero «Petit à petit» al empezar una partida 🥐' }));
  else if (!shown.length) list.append(h('p', { class: 'note', text: f === 'ko' ? '¡Nada por repasar! 🎉' : 'Todavía ninguna.' }));
  for (const { q, s } of shown) {
    list.append(h('div', { class: 'hist-item fr-item' + (s.lastOk ? '' : ' again') },
      h('div', { class: 'hist-top' }, h('b', { text: q.label }), h('span', { class: 'pts', text: `Nivel ${q.lvl}` })),
      h('div', { class: 'hist-q', text: q.q }),
      h('div', { class: 'fr-ans', text: q.a }),
      s.a && s.aAt === s.last ? h('div', { class: 'hist-a', text: `${NAME(FR_LEARNER)} escribió: «${s.a}»` }) : null,
      h('small', { class: s.lastOk ? 'ok' : 'ko', text: `${s.lastOk ? '✓ sabida' : '✗ por repasar'} · ${s.ok} ✓ / ${s.ko} ✗ · ${day(s.last)}` })));
  }
  const old = document.getElementById('scr-frhist');
  const open = !!old && old.classList.contains('on');
  const top = keep && open ? old.firstChild.scrollTop : 0;
  if (old && !open) document.body.append(old); // toujours au-dessus des autres ecrans
  const el = screen('frhist', closeBtn('frhist'),
    h('h1', { text: 'Historial de francés' }),
    h('div', { class: 'fr-sum' },
      h('div', null, h('b', { text: rows.length }), h('small', { text: 'respondidas' })),
      h('div', { class: 'ok' }, h('b', { text: known }), h('small', { text: 'sabidas' })),
      h('div', { class: 'ko' }, h('b', { text: rows.length - known }), h('small', { text: 'por repasar' }))),
    h('p', { class: 'note', text: `${rows.length} de las ${FR.length} preguntas del curso` }),
    seg([['all', 'Todas'], ['ko', 'Por repasar'], ['ok', 'Sabidas']], () => S.frFilter, (v) => { S.frFilter = v; showFrances(); }),
    list);
  el.firstChild.scrollTop = top;
}

// ------------------------------------------------------------------ quiz Belgica / Venezuela
/** Recopie chaque question de quiz terminee dans l'historique permanent de la salle (une fiche par carte). */
function syncQuiz(g) {
  if (!S.qzHist || !g || !g.log) return;
  for (const l of g.log) {
    if (!l || l.type !== 'quiz' || l.skip || !l.cid || !l.qid) continue;
    if (S.qzHist[l.cid] || S.qzSent[l.cid]) continue;
    S.qzSent[l.cid] = 1;
    net.saveQuiz(l.cid, { qid: l.qid, by: l.by, ok: l.ok ? 1 : 0, at: l.at || Date.now(), g: g.id || '' })
      .catch(() => { delete S.qzSent[l.cid]; });
  }
}

/** Ce que chacun a appris sur le pays de l'autre, d'une partie a l'autre : acquis ou a revoir. */
function showQuizHist(keep) {
  const tab = S.qzTab || S.me || 'A';
  const land = landOf(tab);
  const st = quizStats(S.qzHist)[tab];
  const pool = QUIZ.filter((q) => q.country === LEARNS[tab]);
  const rows = pool.filter((q) => st[q.id]).map((q) => ({ q, s: st[q.id] })).sort((x, y) => y.s.last - x.s.last);
  const known = rows.filter((r) => r.s.lastOk).length;
  const day = (t) => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' });
  const list = h('div', { class: 'hist' });
  if (!S.qzHist) list.append(h('p', { class: 'note', text: 'Cargando…' }));
  else if (!rows.length) list.append(h('p', { class: 'note', text: `Todavía no hay preguntas respondidas. Elijan el tablero «${BOARDS.viaje.name}» al empezar una partida ✈️` }));
  for (const { q, s } of rows) {
    const cat = CATS[q.cat] || { icon: '🌍', label: '' };
    list.append(h('div', { class: 'hist-item fr-item' + (s.lastOk ? '' : ' again') },
      h('div', { class: 'hist-top' }, h('b', { text: `${cat.icon} ${cat.label}` }), h('span', { class: 'pts', text: day(s.last) })),
      h('div', { class: 'hist-q', text: q.q }),
      h('div', { class: 'fr-ans', text: q.opts[0] }),
      q.fact ? h('div', { class: 'qz-fact', text: `💡 ${q.fact}` }) : null,
      h('small', { class: s.lastOk ? 'ok' : 'ko', text: `${s.lastOk ? '✓ acertada' : '✗ por repasar'} · ${s.ok} ✓ / ${s.ko} ✗` })));
  }
  const old = document.getElementById('scr-qzhist');
  const open = !!old && old.classList.contains('on');
  const top = keep && open ? old.firstChild.scrollTop : 0;
  if (old && !open) document.body.append(old); // toujours au-dessus des autres ecrans
  const el = screen('qzhist', closeBtn('qzhist'),
    h('h1', { text: 'Lo que aprendimos' }),
    seg(['A', 'J'].map((k) => [k, `${PLAYERS[k].short} · ${landOf(k).name}`]), () => tab, (v) => { S.qzTab = v; showQuizHist(); }),
    h('div', { class: 'fr-sum' },
      h('div', null, h('b', { text: rows.length }), h('small', { text: 'respondidas' })),
      h('div', { class: 'ok' }, h('b', { text: known }), h('small', { text: 'acertadas' })),
      h('div', { class: 'ko' }, h('b', { text: rows.length - known }), h('small', { text: 'por repasar' }))),
    h('p', { class: 'note', text: `${rows.length} de las ${pool.length} preguntas sobre ${land.name}` }),
    list);
  el.firstChild.scrollTop = top;
}

function showRules() {
  screen('rules', closeBtn('rules'), h('h1', { text: 'Reglas' }),
    h('div', { class: 'rules' }, ...(isViaje(S.game) ? RULES_VIAJE : isClase(S.game) ? RULES_CLASE : RULES).map(([i, t]) => h('div', { class: 'rule' }, h('span', { text: i }), h('p', { text: t })))));
}

// ------------------------------------------------------------------ menu d'options
function setPeek(on) {
  S.peek = !!on && !!S.card;
  $('#cardLayer').classList.toggle('peek', S.peek);
  document.body.classList.toggle('card-open', !!S.card && !S.peek);
  checkOrientation();
}

// ------------------------------------------------------------------ telephone : on joue a l'horizontale
const isPhone = () => matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) < 620;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canFullscreen = () => !!(document.documentElement.requestFullscreen && document.fullscreenEnabled);

async function goFullscreen() {
  sfx.unlock();
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    if (window.screen.orientation && window.screen.orientation.lock) await window.screen.orientation.lock('landscape');
  } catch (e) { /* refuse par le navigateur : la consigne de rotation reste affichee */ }
  checkOrientation();
}

function rotateScreen() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return h('div', { class: 'rotate', id: 'rotate' },
    h('div', { class: 'rotate-phone' }, h('i'), h('span', { text: '♥' })),
    h('h2', { text: 'Gira el teléfono' }),
    h('p', { text: 'El tablero se juega en horizontal, en pantalla completa.' }),
    canFullscreen() && !isIOS() ? h('button', { class: 'btn big', text: '⛶ Pantalla completa', onclick: goFullscreen }) : null,
    isIOS() && !standalone ? h('p', { class: 'rotate-tip', text: 'Consejo: para jugar sin las barras de Safari, toca Compartir → «Agregar a inicio» y abre el juego desde el ícono 💘.' }) : null,
    isIOS() ? h('p', { class: 'rotate-tip', text: 'Si no gira, desactiva el bloqueo de rotación en el Centro de control.' }) : null);
}

/** En portrait sur telephone : consigne de rotation (sauf pendant qu'une carte est ouverte). */
function checkOrientation() {
  const el = document.getElementById('rotate');
  if (!el) return;
  const portrait = innerHeight > innerWidth;
  const cardShown = !!S.card && !S.peek;
  const show = isPhone() && portrait && !cardShown;
  el.classList.toggle('on', show);
  document.body.classList.toggle('phone', isPhone());
  const full = document.getElementById('tFull');
  if (full) full.hidden = !(isPhone() && canFullscreen() && !isIOS() && !document.fullscreenElement);
}

const opt = (icon, label, sub, fn, cls = '') => h('button', { class: `opt ${cls}`, onclick: fn },
  h('span', { class: 'i', text: icon }), h('span', { class: 'opt-t' }, h('b', { text: label }), sub ? h('small', { text: sub }) : null));

function confirmBox(title, text, okLabel, fn, danger = false) {
  screen('confirm',
    h('div', { class: 'logo', text: danger ? '⚠️' : '💭' }),
    h('h1', { text: title }),
    text ? h('p', { class: 'note', text }) : null,
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', text: 'Cancelar', onclick: () => hide('confirm') }),
      h('button', {
        class: `btn ${danger ? 'no' : ''}`, text: okLabel, onclick: async (e) => {
          e.currentTarget.disabled = true;
          try { await fn(); } finally { hide('confirm'); }
        },
      })));
}

function showMenu() {
  sfx.unlock();
  const g = S.game;
  const o = S.me ? other(S.me) : 'A';
  const copy = async () => {
    const url = shareLink(o);
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Camino del Corazón', url });
      else { await navigator.clipboard.writeText(url); toast('Enlace copiado ✓'); }
    } catch (e) { /* annule */ }
  };
  const go = (fn) => () => { hide('menu'); fn(); };
  const list = h('div', { class: 'opt-list' });
  if (S.card) {
    list.append(
      opt('🃏', 'Volver a la carta', null, go(() => setPeek(false))),
      opt('👀', 'Ver el tablero', 'La carta te espera: un toque abajo para volver', go(() => setPeek(true))));
  }
  list.append(
    opt('📜', 'Nuestras respuestas', null, go(showHistory)),
    opt('🥐', 'Historial de francés', `Lo que ${PLAYERS[FR_LEARNER].short} ya sabe y lo que toca repasar`, go(() => showFrances())),
    opt('🌍', 'Lo que aprendimos', 'El quiz de Bélgica y Venezuela, partida tras partida', go(() => showQuizHist())),
    opt('📖', 'Reglas', null, go(showRules)),
    opt(sfx.isMuted() ? '🔊' : '🔇', sfx.isMuted() ? 'Activar el sonido' : 'Silenciar', null, go(toggleSound)),
    opt('🔗', `Enviar su enlace a ${NAME(o)}`, null, copy),
    ...(isStandalone() ? [] : [opt('📲', 'Instalar la app', 'Icono en la pantalla de inicio, sin barra del navegador', go(showInstall))]),
    opt('👤', `Soy ${S.me ? NAME(S.me) : '…'}`, 'Cambiar de jugador en este aparato', go(showWho)));
  if (g && g.status === 'playing') {
    const n = R.diceOf(g) === 1 ? 2 : 1;
    list.append(opt('🎲', n === 2 ? 'Jugar con dos dados' : 'Jugar con un solo dado',
      n === 2 ? 'Ahora: un dado · con dos se avanza más rápido' : 'Ahora: dos dados · con uno se avanza más despacio',
      go(() => net.act((x) => R.setDice(x, n)))));
  }

  if (S.me === 'J') {
    list.append(h('div', { class: 'opt-sec' }, h('span', { text: 'Opciones de Jaemeson' })));
    if (g && g.card) {
      list.append(opt('⏭️', 'Cerrar esta carta sin puntos', 'Si una carta se quedó trabada', go(() => confirmBox(
        '¿Cerrar la carta?', 'Nadie gana puntos y pasa el turno.', 'Cerrar la carta', () => net.act((x) => R.skipCard(x))))));
    }
    if (g && g.status === 'playing' && !g.card) {
      const t = other(g.turn);
      if (!g.done[t]) list.append(opt('🔁', `Dar el turno a ${NAME(t)}`, null, go(() => net.act((x) => R.setTurn(x, t)))));
    }
    list.append(
      opt('↩️', 'Deshacer el último turno', 'Vuelve al turno guardado anterior', go(undoLast)),
      opt('💾', 'Partidas guardadas', 'Se guarda sola a cada turno', go(showSaves)));
    if (g) for (const k of ['A', 'J']) list.append(adjustRow(k));
    list.append(opt('🔄', 'Reiniciar la partida', 'Se guarda antes, se puede recuperar', go(() => confirmBox(
      '¿Reiniciar la partida?', 'La partida actual queda guardada en «Partidas guardadas».', 'Reiniciar', resetGame, true)), 'danger'));
  }
  screen('menu', closeBtn('menu'), h('h1', { text: 'Opciones' }), list);
}

function showInstall() {
  const ios = isIOS();
  const android = /Android/.test(navigator.userAgent);
  const steps = ios
    ? ['Abre el juego en Safari (no dentro de otra app).', 'Pulsa el botón Compartir ⬆️ de abajo.', 'Elige «Agregar a inicio» y confirma.',
      'Abre «Corazón» desde tu pantalla de inicio y pega tu enlace, una sola vez (cópialo aquí abajo).']
    : android
      ? ['En Chrome: menú ⋮ → «Instalar app» (o «Agregar a la pantalla principal»).', 'Abre «Corazón» desde tu pantalla de inicio: se acuerda de tu enlace.']
      : ['En Chrome o Edge: pulsa el icono de instalar de la barra de direcciones (o menú ⋮ → «Instalar Camino del Corazón»).'];
  const own = shareLink(S.me || 'A');
  const copyOwn = async () => {
    try { await navigator.clipboard.writeText(own); toast('Tu enlace está copiado ✓'); } catch (e) { toast('No se pudo copiar el enlace'); }
  };
  screen('install', closeBtn('install'),
    h('h1', { text: '📲 Instalar la app' }),
    h('p', { class: 'note', text: 'Se abre a pantalla completa, con su icono, como cualquier app.' }),
    h('ol', { class: 'steps' }, ...steps.map((t) => h('li', { text: t }))),
    installEv ? h('button', { class: 'btn big', text: 'Instalar ahora', onclick: async () => { const ev = installEv; installEv = null; hide('install'); ev.prompt(); await ev.userChoice; } }) : null,
    h('button', { class: 'btn ghost', text: '📋 Copiar mi enlace', onclick: copyOwn }));
}

function adjustRow(k) {
  const val = h('b', { class: 'adj-v', text: String(S.game ? S.game.score[k] : 0) });
  const step = (d) => async () => {
    const ok = await net.act((x) => R.adjustScore(x, k, d));
    if (ok && S.game) val.textContent = String(S.game.score[k]);
  };
  return h('div', { class: 'adjust' },
    h('span', { class: `tok tok-${k}`, text: k }), h('span', { class: 'adj-n', text: `Puntos de ${NAME(k)}` }),
    h('button', { 'aria-label': 'menos', text: '−', onclick: step(-1) }), val,
    h('button', { 'aria-label': 'más', text: '+', onclick: step(1) }));
}

// ------------------------------------------------------------------ sauvegardes
function autoSave(prev, g) {
  try {
    if (!prev || prev.id !== g.id || (prev.rk || '') !== (g.rk || '')) {
      if ((g.n || 0) === 0) net.saveSnapshot(g, 'Inicio de la partida');
      return;
    }
    if (g.status === 'ended' && prev.status !== 'ended') { net.saveSnapshot(g, 'Fin de la partida'); return; }
    if (prev.card && !g.card && g.log.length) {
      const l = g.log[g.log.length - 1];
      net.saveSnapshot(g, `Turno ${g.log.length} · ${NAME(l.by)} en «${tileLabel(l)}»`);
    }
  } catch (e) { console.warn('sauvegarde', e); }
}

const fmtDate = (t) => new Date(t).toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

async function restoreSave(s) {
  if (S.game) await net.saveSnapshot(S.game, 'Antes de restaurar', 'pre');
  await net.writeGame(R.restored(s.game));
  hide('saves');
  toast('Partida restaurada ✓');
}

async function undoLast() {
  const g = S.game;
  if (!g) return;
  const saves = (await net.listSaves(20)).filter((s) => s.gid === g.id && !/_(pre|reset)$/.test(s.key) && s.n < (g.n || 0));
  const target = saves[0];
  if (!target) { toast('No hay un turno anterior guardado'); return; }
  confirmBox('¿Deshacer?', `Volver a: ${target.label || 'copia guardada'} (${fmtDate(target.at)}). Marcador ${PLAYERS.A.short} ${target.score.A || 0} – ${target.score.J || 0} ${PLAYERS.J.short}.`, 'Deshacer', () => restoreSave(target));
}

async function showSaves() {
  const list = h('div', { class: 'saves' }, h('p', { class: 'note', text: 'Cargando…' }));
  screen('saves', closeBtn('saves'), h('h1', { text: 'Partidas guardadas' }),
    h('p', { class: 'note', text: 'Una copia por turno, la más reciente arriba. Restaurar no borra nada: el estado actual también se guarda.' }), list);
  const saves = await net.listSaves(30);
  clear(list);
  if (!saves.length) list.append(h('p', { class: 'note', text: 'Todavía no hay copias guardadas.' }));
  for (const s of saves) {
    const cur = S.game && s.gid === S.game.id && s.n === S.game.n;
    list.append(h('div', { class: 'save-item' + (cur ? ' cur' : '') },
      h('div', { class: 'save-t' },
        h('b', { text: s.label || 'Copia guardada' }),
        h('small', { text: `${fmtDate(s.at)} · ${PLAYERS.A.short} ${s.score.A || 0} – ${s.score.J || 0} ${PLAYERS.J.short} · casillas ${s.pos.A || 0} / ${s.pos.J || 0}${s.status === 'ended' ? ' · terminada' : ''}` })),
      cur ? h('span', { class: 'save-cur', text: 'actual' }) : h('button', {
        class: 'btn ghost small', text: 'Restaurar',
        onclick: () => confirmBox('¿Restaurar?', `${s.label || ''} — ${fmtDate(s.at)}`, 'Restaurar', () => restoreSave(s)),
      })));
  }
}

async function resetGame() {
  if (S.game) {
    await net.saveSnapshot(S.game, 'Antes de reiniciar', 'reset');
    if (S.game.log.length) await net.archive(S.game);
  }
  openLobby();
}

// outils de test, seulement en local
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  window.__cdc = {
    S, R, net,
    roll: (d1, d2) => net.act((g) => R.roll(g, S.me, d1, d2)),
    rescue: (t) => net.act((g) => R.rescue(g, S.me, true, t)),
    mgReply: (ok) => net.act((g) => R.mgReply(g, S.me, ok)),
    idle: () => !S.running && !S.pending && !(S.card && S.card.spinning),
  };
}

boot();
