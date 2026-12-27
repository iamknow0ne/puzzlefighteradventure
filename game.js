/* ---------- state ---------- */
const $ = q => document.querySelector(q), ri = n => Math.random() * n | 0, pick = a => a[ri(a.length)];
let clock = 0, VW = 390, VH = 700, GW = 390, GX = 0, CS = 40, BX = 0, BY = 0, SH = 160, RX = 0, RW = 78, DPR = 2, QUAL = 1;
let S = { lan: 0, up: {}, heroes: [0], heat: 0, maxHeat: 0, ach: {}, best: 0, wins: 0, runs: 0, seen: 0, t: 0, set: { snd: 1, mus: 1, vib: 1, calm: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0 } };
let R = null, F = null, E = null, B = null, T = null, scene = 'title', selHero = 0, paused = false;
const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
{ const s = LS.get('matsuri.save'); if (s) S = { ...S, ...s, set: { ...S.set, ...s.set } }; }
setLang(S.set.lang);
let cloudDoc = null, cloudBusy = false, cloudAgain = false;
const clean = o => JSON.parse(JSON.stringify(o));
function save() { S.t = Date.now(); LS.set('matsuri.save', S); push(); }
async function push() { if (!cloudDoc) return; if (cloudBusy) { cloudAgain = true; return; } cloudBusy = true; try { await cloudDoc.set({ s: JSON.stringify(S) }); } catch (e) { } cloudBusy = false; if (cloudAgain) { cloudAgain = false; push(); } }
async function cloud() { // progress follows the player to other devices when the page is signed in
  try {
    if (!window.claude?.use) return; const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return;
    const d = db.doc('data/users/' + id + '/save'), n = await d.get(); if (n.metadata?.fromCache) return;
    if (n.exists) { const c = JSON.parse(n.data().s); if (c.t > S.t) { S = { ...S, ...c, set: S.set }; LS.set('matsuri.save', S); if (scene == 'title' && ui.dataset.s == 'title') title(); } } cloudDoc = d; if (S.t) push();
  } catch (e) { }
}
function rnd() { if (!R) return Math.random(); R.rs = R.rs + 0x6D2B79F5 | 0; let t = Math.imul(R.rs ^ R.rs >>> 15, 1 | R.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const rpick = a => a[rnd() * a.length | 0], has = id => R.relics.includes(id), up = id => S.up[id] || 0;
const shuf = (a, f = Math.random) => { for (let i = a.length; i-- > 1;) { const j = f() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function ach(id) { if (S.ach[id]) return; const a = ACHS.find(x => x.id == id); S.ach[id] = 1; S.lan += a.v; save(); toast(`${a.n}  +${a.v} lanterns`); SFX.coin(); }
let toastT; function toast(s) { const e = $('#toast'); e.textContent = tr(s); e.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 2200); }
/* ---------- run ---------- */
function newRun(hero, daily) {
  const d = new Date(), seed = daily ? d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate() : Math.random() * 1e9 | 0, h = HEROES[hero];
  R = { hero, daily: !!daily, heat: daily ? 0 : S.heat, rs: seed, hp: h.hp + up('hp') * 8, max: h.hp + up('hp') * 8, coins: 40 + up('coin') * 30, relics: [], items: [], lv: [0, 0, 0, 0], pouch: { bomb: 1, bolt: 1, wild: 0, gold: 2 }, act: 0, pos: null, map: null, rer: up('reroll'), guard: 0, st: { nodes: 0, boss: 0, elite: 0, best: 0, chain: 0, dmg: 0, gems: 0 }, curse: 0, crane: 0, seenF: [] };
  S.runs++; addRelic(h.relic, 1); for (let i = 0; i < up('item'); i++) giveItem(); genMap(); save();
  if (up('relic')) relicPick('Heirloom', 'A gift for the road. Choose one.', 0, toMap); else toMap();
}
function addRelic(id, quiet) { R.relics.push(id); const x = RELICS[id]; x.get && x.get(); if (R.relics.length >= 12) ach('r12'); if (!quiet) SFX.fuse(8); }
function relicPool(min = 0) { let p = Object.keys(RELICS).filter(k => !has(k) && RELICS[k].r >= min); if (!p.length) p = Object.keys(RELICS).filter(k => !has(k)); return p; }
function rollRelic(min = 0, ex = []) { const p = relicPool(min).filter(k => !ex.includes(k)); if (!p.length) return null; const w = p.map(k => min ? 1 : [6, 3, 1][RELICS[k].r]); let s = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < p.length; i++) if ((s -= w[i]) <= 0) return p[i]; return p[0]; }
function giveRelic(min = 0) { const id = rollRelic(min); if (!id) { R.coins += 60; return 'Nothing left to find, so you take 60 coins.'; } addRelic(id); return `You gain ${RELICS[id].n}. ${RELICS[id].d}`; }
function giveItem(id = rpick(Object.keys(ITEMS))) { if (R.items.length >= 3) { R.coins += 12; return `Your sleeves are full. You trade ${ITEMS[id].n} for 12 coins.`; } R.items.push(id); return `You gain ${ITEMS[id].n}. ${ITEMS[id].d}`; }
function heal(n) { if (R.heat >= 5) n /= 2; n = Math.min(R.max - R.hp, Math.round(n)); R.hp += n; if (n > 0 && F && scene == 'fight') { say('+' + n, HX, HY - 40, 20, COLS[2].l); } return n; }
const hurtRun = n => R.hp = Math.max(1, R.hp - n);
const gainGuard = n => { R.guard = Math.min(99, R.guard + n); };
const NT = { fight: ['拳', 'Fight'], elite: ['敵', 'Duel'], shop: ['店', 'Shop'], rest: ['湯', 'Spring'], event: ['？', 'Event'], chest: ['宝', 'Treasure'], boss: ['王', 'Boss'] };
function genMap() {
  const N = {}, id = (r, c) => r + '-' + c, mk = (r, c) => N[id(r, c)] || (N[id(r, c)] = { r, c, t: 'fight', nx: [], j: (rnd() - .5) * .5 });
  const st = shuf([0, 1, 2, 3], rnd); for (let p = 0; p < 4; p++) { let c = st[p % 3]; for (let r = 0; r < 6; r++) { const a = mk(r, c); let n = clamp(c + (rnd() * 3 | 0) - 1, 0, 3); if (n != c && N[id(r, n)] && N[id(r, n)].nx.includes(id(r + 1, c))) n = c; mk(r + 1, n); if (!a.nx.includes(id(r + 1, n))) a.nx.push(id(r + 1, n)); c = n; } }
  const L = Object.values(N); for (const n of L) { if (n.r == 0) continue; if (n.r == 6) { n.t = 'rest'; continue; } if (n.r == 3 && rnd() < .5) { n.t = 'chest'; continue; } const x = rnd(); n.t = x < .4 ? 'fight' : x < .62 ? 'event' : x < .77 ? 'shop' : x < .93 && n.r > 1 ? 'elite' : 'fight'; }
  const mid = L.filter(n => n.r > 1 && n.r < 6); for (const t of ['shop', 'elite']) if (!mid.some(n => n.t == t)) rpick(mid.filter(n => n.t == 'fight' || n.t == 'event')).t = t; if (!mid.some(n => n.t == 'shop')) mid[0].t = 'shop';
  L.filter(n => n.r == 6).forEach(n => n.nx = ['7-1']); N['7-1'] = { r: 7, c: 1.5, t: 'boss', nx: [], j: 0 }; R.map = N; R.pos = null;
}
const actOf = () => ACTS[R.act % 3];
function enter(id) {
  R.pos = id; const n = R.map[id]; R.st.nodes++; SFX.ui();
  if (n.t == 'fight') { let p = actOf().foes.filter(x => !R.seenF.includes(x)); if (!p.length) { p = actOf().foes; R.seenF = []; } const f = rpick(p); R.seenF.push(f); fight(f, n.r); }
  else if (n.t == 'elite') fight(actOf().elite, n.r); else if (n.t == 'boss') fight(actOf().boss, 0);
  else ({ shop, rest, event, chest })[n.t]();
}
/* ---------- fight ---------- */
let HX = 0, HY = 0, EX = 0, EY = 0, rv = null;
function fight(id, row) {
  const f = FOES[id], loop = R.act / 3 | 0; let m = 2.8 ** loop; let hp = f.hp * m * [1.25, 1.5, 2][R.act % 3] * (f.boss || f.rival ? 1 : 1 + row * .09) * (R.heat >= 1 ? 1.15 : 1) * (R.curse ? 1.3 : 1); R.curse = 0;
  E = { id, ...f, max: Math.round(hp), hp: Math.round(hp), show: Math.round(hp), guard: 0, mi: -1, cd: 0, mv: null, hurt: 0, act: 0, dm: [1.15, 1.3, 1.55][R.act % 3] * 1.7 ** loop * (R.heat >= 3 ? 1.25 : 1), rage: false, dead: 0, big: 1 };
  B = new Board(); R.guard = 0; T = blankT(); scene = 'fight'; ui.hidden = true; document.body.classList.add('play'); paused = false;
  F = { drops: 0, chain: 0, hits: 0, snow: 0, fever: 0, fm: 0, sup: up('sup') * .2, inc: [], bag: [], q: [], hold: null, held: false, piece: null, co: null, wait: 0, dice: 0, tal: 0, haste: 0, ink: 0, inkS: 0, dia: 0, intro: 2.1, cut: null, warnT: 0, log: {} };
  rv = f.rival ? { b: new Board(), t: 2, sp: f.spd, q: null, fl: 0 } : null; nextMove(); parts = []; souls = []; texts = [];
  if (R.heat >= 4) B.rain(3, ['000000'], 'stone'); R.relics.forEach(k => { const x = RELICS[k]; if (x.start && x.start()) trig(k); });
  for (let i = 0; i < 3; i++) F.q.push(makePiece()); AU.inten = f.boss ? 2 : 1; AU.act = R.act; duelStart(R.hero, id); F.co = (function* () { yield* settle(); spawn(); })(); layout(); setAct();
  if (!S.seen) { S.seen = 1; save(); paused = true; help(() => { paused = false; }); }
}
const blankT = () => ({ p: 0, am: 0, cols: new Set(), show: 0, hold: 0 });
function setAct() { const i = R ? R.act % 3 : 0; FX.act = i; FX.pal = ACTS[i].pal; }
function trig(k) { const x = RELICS[k], n = F.log[k] || 0; if (clock - n < .5) return; F.log[k] = clock; F.pops = (F.pops || 0) + 1; F.rel = (F.rel || []).filter(q => clock - q.t < 1.3); F.rel.push({ id: k, k: x.k, r: x.r, t: clock }); }
function drawBag() {
  const a = []; let cr = 9 + (has('brush') ? 4 : 0) + up('crash'); for (let i = 0; i < 40; i++) a.push(gem(i < cr ? 'crash' : 'n', i % 4)); const n = a.filter(x => x.k == 'n'); shuf(n); let j = 0;
  for (const k in R.pouch) for (let i = 0; i < R.pouch[k] && j < n.length - 8; i++) n[j++].k = k; F.bag = shuf(a);
}
const draw1 = () => { if (!F.bag.length) drawBag(); const x = F.bag.pop(); if (F.fever && x.k == 'n' && Math.random() < .3) x.k = 'crash'; return x; };
function makePiece() { const a = draw1(), b = draw1(); if (++F.dia >= (has('comb') ? 16 : 25)) { F.dia = 0; return { a: gem('prism', 0), b }; } if (a.k == 'crash' && b.k == 'crash' && Math.random() < .5) b.k = 'n'; return { a, b }; }
const OFF = [[-1, 0], [0, 1], [1, 0], [0, -1]];
function spawn(p) {
  if (!p) { p = F.q.shift(); F.q.push(makePiece()); if (F.dice > 0) { F.dice--; p.b.k = 'crash'; p.b.c = common(); } } if (B.g[1][3]) { F.co = ringOut(); return; }
  F.piece = { a: p.a, b: p.b, r: 1, c: 3, rot: 0, f: 0, vx: 3, va: 0, lock: 0, mv: 0 }; F.hard = 0;
}
const bpos = (p, r = p.r, c = p.c, rot = p.rot) => [r + OFF[rot][0], c + OFF[rot][1]];
const fits = (p, r, c, rot) => { const [y, x] = bpos(p, r, c, rot); return B.free(r, c) && B.free(y, x); };
function move(d) { const p = F?.piece; if (!p || F.co) return false; if (fits(p, p.r, p.c + d, p.rot)) { p.c += d; if (p.mv++ < 14) p.lock = 0; SFX.move(); return true; } return false; }
function rotate(d) { const p = F?.piece; if (!p || F.co) return; for (const n of [1, 2]) { const q = (p.rot + d * n + 8) % 4; for (const [y, x] of [[0, 0], [0, 1], [0, -1], [-1, 0]]) if (fits(p, p.r + y, p.c + x, q)) { p.rot = q; p.r += y; p.c += x; p.va -= d * n; if (p.mv++ < 14) p.lock = 0; SFX.rot(); return; } } }
function soft() { const p = F?.piece; if (!p || F.co) return; if (fits(p, p.r + 1, p.c, p.rot)) { p.r++; p.f = 0; } else p.lock += .2; }
function landRow(p) { let r = p.r; while (fits(p, r + 1, p.c, p.rot)) r++; return r; }
function hard() { const p = F?.piece; if (!p || F.co) return; const r = landRow(p); for (const [y, x] of [[r, p.c], bpos(p, r)]) { const X = px(x) + CS / 2; for (let i = 0; i < 5; i++) parts.push({ x: X + (Math.random() - .5) * CS, y: py(y) - Math.random() * (r - p.r) * CS, vx: 0, vy: 700, s: 2.5, l: .8, d: 3, c: '#ffffff', k: 1 }); } F.hard = r - p.r; p.r = r; p.f = 0; shake(5); SFX.slam(); buzz(12); lock(); }
function hold() { const p = F?.piece; if (!p || F.co || F.held) return; const q = F.hold; F.hold = { a: p.a, b: p.b }; F.held = true; F.piece = null; SFX.rot(); spawn(q); }
function lock() { const p = F.piece, [y, x] = bpos(p); F.piece = null; F.held = false; if (p.r >= 0) B.g[p.r][p.c] = p.a; if (y >= 0) B.g[y][x] = p.b; for (const q of [p.a, p.b]) { q.sq = 1; q.oy = 0; } if (!F.hard) SFX.lock(); F.co = turn(); }
const px = c => BX + c * CS, py = r => BY + (r - 2) * CS;
function* settle() { B.gravity(); let n = 0; while (B.anim() && n++ < 200) yield 0; }
const common = (least) => { const n = [0, 0, 0, 0]; B.each(x => { if (x.k == 'n' || x.k == 'crash') n[x.c]++; }); let b = -1; for (let i = 0; i < 4; i++) if (b < 0 || (least ? n[i] && (n[i] < n[b] || !n[b]) : n[i] > n[b])) b = i; return b; };
const chainMult = n => [0, 1, 2, 3, 5, 7, 10, 13, 17, 22, 28][Math.min(10, n)] + Math.max(0, n - 10) * 7;
const curMult = () => chainMult(F.chain + (has('moon') && F.chain ? 1 : 0)) + T.am;
function* turn() {
  F.drops++; T = blankT(); F.chain = 0; F.dealt = 0; yield* settle(); B.tick(has('glass') ? 2 : 1); let po = 0; B.each((x, r, c) => { if (x.k == 'poison') { po++; burst(px(c) + CS / 2, py(r) + CS / 2, 9, 2, .5); } }); if (po) hurt(po, 1);
  let seed = null, scale = 1; B.each((x, r, c) => { if (x.k == 'prism') { const u = B.at(r + 1, c); seed = [r * BW + c]; if (!u) { T.p += 30; say('Tech bonus', px(c), py(r) - 20, 26, '#fff'); } else { const col = u.k == 'stone' ? common() : u.c; B.each((y, a, b) => { if (y.c == col && y.k != 'stone' && y.k != 'prism') seed.push(a * BW + b); }); for (const k of seed) zap(px(c) + CS / 2, py(r) + CS / 2, px(k % BW) + CS / 2, py(k / BW | 0) + CS / 2, COLS[col].l, 3); } FX.ca = 1.4; wave(px(c), py(r), 1.3); flash(.4); SFX.zap(); scale = .7; } });
  yield* resolve(seed, scale); if (E.hp <= 0) return yield* win(); yield* foeTurn(); if (R.hp <= 0) return yield* die(); if (E.hp <= 0) return yield* win();
  if (F.inc.length) { let any = 0; for (const q of F.inc) { if (q.n > 0 && --q.w < 0) { B.rain(Math.min(24, q.n), E.pat, q.k); any += q.n; q.n = 0; } } F.inc = F.inc.filter(q => q.n > 0); if (any) { SFX.warn(); yield* settle(); shake(9); SFX.slam(); } }
  if (F.haste) F.haste--; if (F.ink) F.ink--; if (F.fever && --F.fever == 0) { AU.fever = false; say('Fever over', GX + GW / 2, SH, 20, '#fff'); }
  if (B.g[1][3]) return yield* ringOut(); spawn();
}
function* resolve(seed, scale = 1) {
  for (let i = 0; i < 30; i++) {
    B.validate(); for (const m of B.form()) { const X = px(m.c) + m.w * CS / 2, Y = py(m.r) + m.h * CS / 2; SFX.fuse(m.a); ring(X, Y, COLS[m.col].l, m.w * CS * .8, 7); sparks(X, Y, COLS[m.col].l, m.a * 2, .6); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) B.g[m.r + y][m.c + x].sq = 1; if (m.a >= 6) { say(m.a >= 12 ? 'Colossal!' : m.a >= 9 ? 'Massive!' : 'Power!', X, Y, 20 + m.a, COLS[m.col].l); shake(m.a); buzz(20); } if (m.a >= 12) ach('p12'); }
    const cl = B.clears(seed, has('jelly')); seed = null; if (!cl) break; F.chain++;
    for (const [r, c] of cl) B.g[r][c].hot = 1; SFX.pop(F.chain); yield Math.max(.1, .3 - F.chain * .025); popCells(cl, scale); hitstop(.03 + Math.min(.07, F.chain * .012)); yield .1; yield* settle();
  }
  if (T.p > 0) yield* strike(); else T = blankT();
}
const CALL = ['', '', 'Double!', 'Triple!!', 'Blazing!!', 'Thunderous!!', 'Heavenly!!!', 'Mythic!!!', 'God of gems!!!'];
function popCells(cl, scale) {
  const c = { n: [0, 0, 0, 0], p: 0, pw: 0, junk: 0, bolts: 0, gold: 0, wild: 0, chain: F.chain }; let mx = 0, my = 0; const seenP = {};
  for (const [r, k] of cl) {
    const x = B.g[r][k]; if (!x) continue; const X = px(k) + CS / 2, Y = py(r) + CS / 2; mx += X; my += Y; B.g[r][k] = null;
    if (x.k == 'stone' || x.k == 'ctr') { c.junk++; c.p += .5; burst(X, Y, x.k == 'stone' ? 9 : x.c, 6); continue; } if (x.k == 'prism') { sparks(X, Y, '#fff', 30); continue; }
    let v = 1 + R.lv[x.c] * .6; if (x.pw) { v *= 2; c.pw += v; if (!seenP[x.pw]) { seenP[x.pw] = 1; ring(X, Y, '#fff', 110, 12); firework(X, Y, x.c); wave(X, Y, 1); shake(12); FX.zoom = .03; } }
    if (E.w == x.c) v *= 1.5; if (E.r == x.c) v *= .6; c.p += v; if (x.k != 'wild') c.n[x.c]++; T.cols.add(x.c);
    if (x.k == 'bomb') { wave(X, Y, 1.3); shake(15); ring(X, Y, '#ffdf57', 130, 14); sparks(X, Y, '#ffdf57', 24); SFX.hit(.3); c.p += 2; } if (x.k == 'bolt') { zap(px(0), Y, px(BW), Y); zap(X, py(2), X, py(BH)); SFX.zap(); c.bolts++; c.p += 2; FX.ca = 1; } if (x.k == 'gold') { c.gold++; coins(3); } if (x.k == 'wild') c.wild++;
    burst(X, Y, x.c, 8, 1 + F.chain * .06); if (R.st.gems++ % 2 == 0 || cl.length < 8) soul(X, Y, EX, EY - 40, x.c);
  }
  mx /= cl.length; my /= cl.length; for (const k of R.relics) { const x = RELICS[k]; if (x.clear && x.clear(c)) trig(k); } T.p += c.p * scale;
  if (c.n[1]) gainGuard(Math.round(c.n[1] * (.55 + R.lv[1] * .25))); if (c.n[2]) heal(c.n[2] * (.25 + R.lv[2] * .12) * (has('leaf') ? 2 : 1)); T.p += c.n[0] * (.4 + R.lv[0] * .15) * scale;
  F.sup = Math.min(1, F.sup + (cl.length * .009 + c.n[3] * .022 * (1 + R.lv[3] * .2)) * (has('storm') ? 1.6 : 1));
  if (!F.fever) { F.fm += (F.chain * 5 + cl.length * .55) * (has('bell') ? 1.6 : 1); if (F.fm >= 100) { F.fm = 0; F.fever = 8 + (has('dream') ? 4 : 0); AU.fever = true; say('FEVER!', GX + GW / 2, VH * .45, 74, '#ffe75a', { m: 1.6, rot: -.08, big: 1 }); flash(.5, [1, .85, .4]); wave(GX + GW / 2, VH / 2, 1.6); SFX.sup(); buzz([30, 30, 60]); } }
  shake(5 + F.chain * 2.2 + cl.length * .25); FX.ca = Math.max(FX.ca, F.chain * .28); FX.energy = Math.min(1.4, FX.energy + .2 + F.chain * .1); wave(mx, my, Math.min(1.3, .4 + F.chain * .15)); buzz(8 + F.chain * 5);
  if (F.chain == 3 || F.chain == 5) F.eye = .001;
  if (F.chain > 1) { say(F.chain + ' chain', mx, my - 26, 24 + F.chain * 4, '#fff'); say(CALL[Math.min(8, F.chain)], GX + GW / 2, SH + CS * 2.6, 30 + F.chain * 4, ['#fff', '#fff', '#ffe75a', '#ffb12e', '#ff7a4a', '#ff5fa0', '#7ae0ff', '#b6ff8a'][F.chain % 8], { rot: (F.chain % 2 ? 1 : -1) * .07, m: 1.1, big: 1 }); flash(.08 + F.chain * .04, FX.pal[2]); }
  if (E.hp > 0) comboHit(F.chain, cl.length);
  T.show = 1; R.st.chain = Math.max(R.st.chain, F.chain); if (F.chain >= 4) ach('c4'); if (F.chain >= 6) ach('c6'); T.n = (T.n || 0) + cl.length; if (!B.count() && T.n >= 12) { T.p += 25; T.am += 2; ach('emp'); say('Clean sweep!', GX + GW / 2, VH * .55, 40, '#fff', { m: 1.6 }); }
}
function coins(n) { n = Math.round(n * (has('cat') ? 1.3 : 1)); R.coins += n; SFX.coin(); return n; }
function* strike() {
  const a = { p: T.p, m: curMult(), x: 1 + up('edge') * .05 }; for (const k of R.relics) { const x = RELICS[k]; if (x.attack && x.attack(a)) trig(k); } if (F.fever) a.x *= has('dream') ? 3 : 2; if (F.tal) { a.x *= 2; F.tal = 0; }
  T.fin = Math.round(a.p) + ' × ' + (Math.round(a.m * a.x * 10) / 10); let d = Math.max(1, Math.round(a.p * a.m * a.x)); T.hold = 1; yield .14;
  { const H = DU.h, big = F.chain > 2 || d >= E.hp || d > E.max * .2; let hit = 0, n = 0; if (F.chain > 1 || !DU.hits) { H.attack(big ? H.kit[3] : pick(H.kit[2]), () => hit = 1); while (!hit && n++ < 45) yield 0; } } hitFoe(d); F.hits++; F.dealt = d;
  let can = Math.ceil(a.p * Math.min(4, a.m) / 5); for (const q of F.inc) { const k = Math.min(can, q.n); q.n -= k; can -= k; if (k) say('Cancelled ' + k, px(3), py(2), 20, '#fff'); } if (rv && can > 0) { const n = Math.min(12, can); rv.b.rain(n, [0, 1].map(() => Array.from({ length: 6 }, () => ri(4)).join(''))); rv.fl = 1; }
  R.st.best = Math.max(R.st.best, d); R.st.dmg += d; S.best = Math.max(S.best, d); if (d >= 300) ach('d300'); if (d >= 2000) ach('d2000'); yield .22; T = blankT();
}
function hitFoe(d, raw) {
  const g0 = Math.min(E.guard, d); E.guard -= g0; const k = clamp(d / E.max * 3, .1, 1); E.hp = Math.max(0, E.hp - (d - g0)); E.hurt = 1; { const q = DU.e, [X, Y] = q.pt || [q.x, -280], bl0 = g0 >= d; q.pt = null; DU.hits++; DU.ht = 0; q.react(E.hp <= 0 ? 'ko' : bl0 ? 'block' : k > .55 ? 'launch' : Y > -150 ? 'lo' : 'hi', bl0 ? 30 : 46); spark(X, Y, bl0 ? '#8fd8ff' : DU.h.c.fx, .95 + k * .75, bl0 ? 'guard' : 'spark'); if (k > .3) vfx.push({ k: 'ring', x: X, y: Y, c: DU.h.c.fx, t: 0, d: 18, s: 1 + k }); cam.hold = 34; } say(d.toLocaleString(LANG), EX + (Math.random() - .5) * 30, EY - 56, 26 + k * 34, d > E.max * .2 ? '#ffe75a' : '#fff', { vy: -50, m: 1.2 });
  wave(EX, EY, .3 + k * .5); shake(6 + k * 18); FX.ca = Math.max(FX.ca, .3 + k * .9); FX.zoom = .02 + k * .04; hitstop(.07 + k * .13); SFX.hit(k); buzz(20 + k * 60 | 0); if (k > .5) impact();
  if (E.boss && !E.rage && E.hp > 0 && E.hp < E.max / 2) { E.rage = true; E.dm *= 1.2; say('Enraged!', EX, EY - 90, 34, '#ff6a4a', { m: 1.8 }); E.cd = Math.max(E.cd, 2); }
}
function nextMove() { E.mi = (E.mi + 1) % E.mv0().length; const m = E.mv0()[E.mi]; E.cur = m; E.cd = Math.max(2, m[2] - (R.heat >= 2 ? 1 : 0) - (E.rage ? 1 : 0) + (has('clock') ? 1 : 0)); }
for (const k in FOES) { const m = FOES[k].mv; FOES[k].mv0 = () => m; }
const mval = () => { const [t, v] = E.cur; return t == 'hit' || t == 'drain' ? Math.round(v * E.dm * (has('demon') ? 1.4 : 1)) : t == 'guard' || t == 'heal' ? Math.round(v * E.dm ** 1.8) : v; };
function* foeTurn() {
  E.cd--; if (E.cd > 0) return; const [t] = E.cur, v = mval(), cells = f => { const a = []; B.each((x, r, c) => { if (f(x)) a.push([x, r, c]); }); return shuf(a); }, N = x => x.k == 'n' || x.k == 'crash'; { const Q = DU.e, mel = t == 'hit' || t == 'drain', cst = /gems|stone|ice|poison|ink/.test(t); let hit = 0, n = 0; Q.attack(mel ? (v > R.max * .16 ? Q.kit[3] : pick([...Q.kit[1], ...Q.kit[2]])) : cst ? 'cast' : 'hex', () => { hit = 1; if (cst) { DU.h.react('block', 24); SFX.lock(); shake(7); } }); cam.hold = 40; while (!hit && n++ < 80) yield 0; }
  const tag = (x, r, c, col) => { sparks(px(c) + CS / 2, py(r) + CS / 2, col, 6, .5); };
  if (t == 'hit') {
    if (F.dealt && F.chain >= 2) { const d = v * (has('mirror') ? 3 : 1) * 2; say('Perfect parry!', GX + GW / 2, SH * .42, 40, '#8ff0ff', { m: 1.4, big: 1 }); flash(.4, [.6, .95, 1]); SFX.parry(); slowmo(.35, .35); F.eye = .001; impact(); { const H = DU.h; H.react('parry', 0); spark(H.x + 70, -300, '#8ff0ff', 1.5, 'guard'); wave(HX, HY, 1.4); ach('par'); yield .22; let hit = 0, n = 0; H.attack(H.kit[3], () => hit = 1); while (!hit && n++ < 45) yield 0; } hitFoe(d); F.sup = Math.min(1, F.sup + .2); }
    else if (F.dealt) { say('Parry!', HX + 50, HY - 40, 26, '#8ff0ff'); SFX.parry(); hurt(Math.ceil(v / 2)); if (has('mirror')) hitFoe(Math.round(v * 1.5)); } else hurt(v);
  } else if (t == 'gems' || t == 'stone') { F.inc.push({ n: v, w: 1, k: t == 'gems' ? 'ctr' : 'stone' }); SFX.warn(); say(MOVE[t](v)[1], GX + GW / 2, SH, 20, '#fff'); }
  else if (t == 'ice') { for (const [x, r, c] of cells(x => N(x) && !x.ice).slice(0, v)) { x.ice = 7; x.pw = 0; tag(x, r, c, '#c8f4ff'); } B.validate(); SFX.parry(); } else if (t == 'poison') { for (const [x, r, c] of cells(x => x.k == 'n').slice(0, v)) { x.k = 'poison'; x.pw = 0; tag(x, r, c, '#c07aff'); } B.validate(); SFX.warn(); }
  else if (t == 'ink') { F.ink = v; F.inkS = Math.random() * 99; SFX.hurt(); shake(8); } else if (t == 'haste') { F.haste = v; SFX.warn(); } else if (t == 'guard') { E.guard += v; SFX.fuse(2); } else if (t == 'heal') { E.hp = Math.min(E.max, E.hp + v); say('+' + v, EX, EY - 60, 24, COLS[2].l); SFX.heal(); }
  else if (t == 'charge') { say('Charging…', EX, EY - 80, 24, '#ff9a5a'); ring(EX, EY - 30, '#ff7a4a', 100, 8); SFX.warn(); } else if (t == 'steal') { const n = Math.min(v, R.coins); R.coins -= n; say('−' + n + ' coins', HX + 40, HY - 40, 20, '#ffdf57'); SFX.coin(); }
  else if (t == 'drain') { hurt(v); E.hp = Math.min(E.max, E.hp + v * 2); } else if (t == 'rise') { B.rise(v); SFX.slam(); shake(12); } else if (t == 'swap') { const a = ri(6), b = (a + 1 + ri(5)) % 6; for (let r = 0; r < BH; r++) [B.g[r][a], B.g[r][b]] = [B.g[r][b], B.g[r][a]]; B.validate(); for (const c of [a, b]) sparks(px(c) + CS / 2, py(8), '#fff', 20); SFX.warn(); }
  yield .18; yield* settle(); nextMove(); T = blankT(); B.form();
}
function hurt(n, soft) { const g0 = soft ? 0 : Math.min(R.guard, n); R.guard -= g0; n -= g0; if (g0) { say('Guard ' + g0, HX, HY - 30, 18, COLS[1].l); if (n <= 0) { DU.h.react('block', 34); spark(DU.h.x + 60, -290, '#8fd8ff', 1.1, 'guard'); hitstop(.07); shake(8); } } if (n <= 0) { SFX.lock(); return; } R.hp = Math.max(0, R.hp - n); if (!soft) { const H = DU.h, [X, Y] = H.pt || [H.x, -280]; H.pt = null; H.react(R.hp <= 0 ? 'ko' : n > R.max * .2 ? 'launch' : Y > -150 ? 'lo' : 'hi', 50); spark(X, Y, DU.e.c.fx, 1.2); cam.hold = 34; } else if (R.hp <= 0) DU.h.react('ko', 30); say('−' + n, HX + 10, HY - 56, soft ? 18 : 32, '#ff8a70'); if (!soft) { SFX.hurt(); shake(16); FX.ca = 1.6; flash(.28, [.85, .1, .08]); hitstop(.12); buzz([40, 30, 40]); } }
function* ringOut() {
  F.piece = null; say('Ring out!', GX + GW / 2, VH * .5, 58, '#ff6a4a', { m: 1.6, big: 1 }); SFX.lose(); shake(24); yield .5; const d = Math.round(R.max * (has('lid') ? .14 : .28)); for (let r = 0; r < BH - 3; r++) for (let c = 0; c < BW; c++) { const x = B.g[r][c]; if (x) { burst(px(c) + CS / 2, py(r) + CS / 2, x.c, 6, 1.2); B.g[r][c] = null; } } wave(GX + GW / 2, VH / 2, 1.8); R.guard = 0; hurt(d); if (has('lid')) { trig('lid'); hitFoe(40); } B.validate(); yield .5; yield* settle(); F.inc = [];
  if (E.hp <= 0) return yield* win(); if (R.hp <= 0) return yield* die(); spawn();
}
function* die() {
  if (has('crane') && !R.crane) { R.crane = 1; DU.h.name = null; DU.h.keys = null; DU.h.P.s = 0; R.hp = R.max / 2 | 0; say('A thousand cranes', GX + GW / 2, VH * .4, 30, '#fff', { m: 2 }); flash(.5); SFX.win(); for (let i = 0; i < 6; i++) firework(GX + Math.random() * GW, VH * .3 + Math.random() * 200, ri(4)); yield 1; return spawn(); }
  F.piece = null; slowmo(.3, .8); say('Defeated', GX + GW / 2, VH * .45, 56, '#ff6a4a', { m: 2.4 }); SFX.lose(); AU.fever = false; yield .4; for (let r = BH - 1; r >= 0; r--) { for (let c = 0; c < BW; c++) if (B.g[r][c]) { B.g[r][c].k = 'stone'; B.g[r][c].pw = 0; } yield .05; } yield .7; over(false);
}
function* win() {
  F.piece = null; AU.fever = false; F.fever = 0; E.dead = .001; DU.zoom = 1.28; slowmo(.25, .9); say(E.boss ? 'Boss down!' : 'K.O.!', GX + GW / 2, VH * .4, 76, '#ffe75a', { m: 2.2, rot: -.06, big: 1 }); impact(); FX.ca = 2.4; shake(26); buzz([60, 40, 120]); SFX.hit(1); SFX.win(); wave(EX, EY, 1.8); yield .15;
  for (let i = 0; i < (E.boss ? 12 : 5); i++) { firework(GX + GW * (.1 + Math.random() * .8), SH * (.3 + Math.random() * 1.8), ri(4)); burst(EX, EY - 20, ri(4), 14, 1.3); yield .11; }
  B.each((x, r, c) => burst(px(c) + CS / 2, py(r) + CS / 2, x.c, 3)); B = new Board(); for (const k of R.relics) { const x = RELICS[k]; if (x.win) { x.win(); trig(k); } } DU.zoom = 0; DU.h.start(MV.win.k, 'win'); DU.h.lock = 1; yield 1.25;
  if (E.rival) { ach('riv'); R.st.elite++; } if (E.boss) { R.st.boss++; if (E.id == 'oni') ach('oni'); } reward();
}
/* supers and items are free actions */
function* act(f) { const p = F.piece; F.piece = null; T = blankT(); F.chain = 0; yield* f(); if (E.hp <= 0) return yield* win(); if (p) { while (p.r > 0 && !fits(p, p.r, p.c, p.rot)) p.r--; if (!fits(p, p.r, p.c, p.rot)) { p.r = 1; p.c = 3; p.rot = 0; } F.piece = p; p.lock = 0; } }
function useSuper() { if (!F?.piece || F.co || F.sup < 1) return; F.sup = 0; F.co = act(SUP[R.hero]); }
function recolor() { const a = common(1), b = common(); B.each((x, r, c) => { if (x.c == a && a != b && (x.k == 'n' || x.k == 'crash')) { x.c = b; x.pw = 0; x.sq = 1; sparks(px(c) + CS / 2, py(r) + CS / 2, COLS[b].l, 5, .5); } }); return b; }
function* cut(h) { F.cut = { t: 0, h }; SFX.sup(); buzz([20, 40, 80]); FX.dim = 1; yield 1.05; F.cut = null; FX.dim = 0; flash(.35); wave(GX + GW / 2, VH * .6, 1.6); shake(16); }
const SUP = [
  function* () { yield* cut(0); const a = []; B.each((x, r, c) => { if (x.k == 'n' || x.k == 'crash') a.push([x, r, c]); }); const p = shuf(a).slice(0, 6), seed = []; for (const [x, r, c] of p) { x.k = 'bomb'; x.pw = 0; x.sq = 1; seed.push(r * BW + c); firework(px(c) + CS / 2, py(r) + CS / 2, x.c); SFX.lock(); yield .07; } T.p += 8 + R.act * 6; yield* resolve(seed.length ? seed : null); if (!seed.length) yield* strike(); },
  function* () { yield* cut(1); const s = []; B.each((x, r, c) => { x.ice = 0; if (x.k == 'poison') x.k = 'n'; if (x.k == 'ctr' || x.k == 'stone') s.push(r * BW + c); }); gainGuard(20); E.cd += 3; F.inc = []; for (let i = 0; i < 3; i++) { SFX.slam(); shake(18); wave(GX + GW / 2, VH, 1.2); yield .16; } T.p += 10 + R.act * 8 + s.length * 2; yield* resolve(s.length ? s : null); if (T.p) yield* strike(); },
  function* () { yield* cut(2); const b = recolor(); const a = []; B.each((x, r, c) => { if (x.k == 'n' && x.c == b) a.push([x, r, c]); }); B.form(); yield .35; shuf(a).slice(0, 3).forEach(([x]) => { x.k = 'crash'; x.pw = 0; x.sq = 1; }); B.validate(); T.am += 1; yield .2; T.p += 4; yield* resolve(); },
  function* () { yield* cut(3); const n = []; for (let r = 2; r < BH; r++) n.push([B.g[r].filter(Boolean).length, r]); n.sort((a, b) => b[0] - a[0] || b[1] - a[1]); const seed = []; for (const [k, r] of n.slice(0, 3)) if (k) { zap(px(0) - 20, py(r) + CS / 2, px(BW) + 20, py(r) + CS / 2, '#fff', 9); zap(EX, EY - 100, px(ri(6)), py(r)); SFX.zap(); for (let c = 0; c < BW; c++) if (B.g[r][c]) seed.push(r * BW + c); yield .12; } T.p += 6 + R.act * 5; if (seed.length) yield* resolve(seed, 2); else yield* strike(); }
];
function useItem(i) {
  const id = R.items[i]; if (!id || !F?.piece || F.co) return; R.items.splice(i, 1); SFX.ui(); say(ITEMS[id].n, GX + GW / 2, SH + CS * 3, 28, '#fff', { m: 1.3 }); if (has('tea')) { F.sup = Math.min(1, F.sup + .25); trig('tea'); }
  const f = { sake: () => { heal(25); SFX.heal(); }, smoke: () => { E.cd += 5; SFX.fuse(1); }, dice: () => { F.dice = 3; }, jewel: () => { F.sup = 1; SFX.fuse(9); }, charm: () => { F.tal = 1; SFX.fuse(5); } }[id]; if (f) return f();
  F.co = act({ cracker: function* () { const s = []; for (let r = BH - 2; r < BH; r++) for (let c = 0; c < BW; c++) if (B.g[r][c]) s.push(r * BW + c); if (s.length) yield* resolve(s); }, paint: function* () { recolor(); SFX.fuse(6); yield .3; yield* resolve(); }, thaw: function* () { B.each(x => { x.ice = 0; if (x.k == 'ctr' || x.k == 'poison') { x.k = 'n'; x.sq = 1; } }); SFX.heal(); yield .3; yield* resolve(); } }[id]);
}
/* ---------- rival board ---------- */
function rivalStep() {
  const b = rv.b, mk = () => gem(Math.random() < .24 ? 'crash' : 'n', ri(4)), p = { a: mk(), b: mk() }, m = think(b, p, 2.4 - Math.min(2, R.act)); if (m) { const c2 = m.c + OFF[m.rot][1]; for (const [q, c] of m.rot == 2 ? [[p.b, c2], [p.a, m.c]] : [[p.a, m.c], [p.b, c2]]) { const r = b.top(c) - 1; if (r >= 0) b.g[r][c] = q; } }
  b.gravity(); b.tick(); let ch = 0, n = 0, cl; while (ch < 12) { b.form(); cl = b.clears(); if (!cl) break; ch++; n += cl.length * ch; for (const [r, c] of cl) b.g[r][c] = null; b.gravity(); } b.each(x => x.oy = 0);
  if (n) { rv.fl = 1; const k = Math.min(10, Math.ceil(n / 4)); if (k > 1) { F.inc.push({ n: k, w: 1, k: 'ctr' }); say((ch > 1 ? ch + ' chain, ' : '') + '+' + k + ' incoming', GX + GW * .5, SH * .9, 17, '#ffb09a'); SFX.warn(); if (!DU.e.keys && !F.co) DU.e.attack(pick(DU.e.kit[1]), () => { DU.h.react('block', 22); const p = DU.h.pt || [DU.h.x, -280]; spark(p[0], p[1], '#8fd8ff', .8, 'guard'); SFX.lock(); }); } }
  if (!m || b.g[1][3] || b.g[2][3]) { rv.b = new Board(); rv.fl = 1; hitFoe(Math.round(E.max * .25)); say('Rival ring-out!', EX, SH * .5, 30, '#ffe75a', { m: 1.6 }); if (E.hp <= 0 && !F.co) { F.co = win(); } }
}
/* ---------- update ---------- */
let auto = false; const speed = () => { const b = [.72, .56, .44][Math.min(2, R.act)] * (F.haste ? .4 : 1) * (has('clock') ? 1.4 : 1); return Math.max(.09, b * Math.max(.6, 1 - F.drops * .004)); };
function update(dt) {
  if (!F || scene != 'fight') return; if (F.intro > 0) { F.intro -= dt; if (F.intro < .75) duelTick(dt); if (F.intro <= 0) { say('Fight!', GX + GW / 2, BY + CS * 3, 64, '#ffe75a', { m: 1, rot: -.06, big: 1 }); SFX.parry(); } return; } duelTick(dt);
  if (F.co) { F.wait -= dt; let n = 0; while (F && F.co && F.wait <= 0 && n++ < 4) { const co = F.co, r = co.next(); if (!F) return; if (r.done) { if (F.co == co) F.co = null; F.wait = 0; } else { F.wait = r.value; if (!r.value) break; } } }
  if (!F || scene != 'fight') return;
  B.each(x => { if (x.oy != 0) { if (x.oy < 0) { x.v += 95 * dt; x.oy = Math.min(0, x.oy + x.v * dt); if (x.oy == 0) { x.v = 0; x.sq = 1; } } else x.oy = Math.max(0, x.oy - dt * 9); } if (x.sq > 0) x.sq = Math.max(0, x.sq - dt * 5); });
  if (E.hp <= 0 && !F.co && !E.dead) { F.co = win(); return; }
  const p = F.piece; if (p && !F.co) {
    if (auto) { const m = think(B, p, 0); if (m) { p.rot = m.rot; p.c = m.c; p.r = Math.min(p.r, 1); if (!fits(p, p.r, p.c, p.rot)) { p.rot = 0; } } if (F.sup >= 1) return useSuper(); if (R.items.length && Math.random() < .1) return useItem(0); return hard(); }
    if (fits(p, p.r + 1, p.c, p.rot)) { p.f += dt / speed(); if (p.f >= 1) { p.f = 0; p.r++; } p.lock = 0; } else { p.f = 0; p.lock += dt; if (p.lock > .5) lock(); } p.vx = lerp(p.vx, p.c, Math.min(1, dt * 26)); p.va = lerp(p.va, 0, Math.min(1, dt * 24));
  }
  if (rv && E.hp > 0 && !E.dead) { rv.t -= dt; rv.fl = Math.max(0, rv.fl - dt * 3); if (rv.t <= 0 && !(F.co && E.hp <= 0)) { rv.t = rv.sp; rivalStep(); } }
  E.show = lerp(E.show, E.hp, Math.min(1, dt * 5)); E.hurt = Math.max(0, E.hurt - dt * 3.2); E.act = Math.max(0, E.act - dt * 2.6); if (E.dead) E.dead += dt; if (F.cut) F.cut.t += dt; if (F.eye && (F.eye += dt) > .75) F.eye = 0;
}
