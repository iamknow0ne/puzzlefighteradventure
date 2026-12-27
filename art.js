// Every sprite in the game is drawn here in code. Box: x -100..100, y -100 (head) .. 90 (feet).
const INK = '#1b1018';
const COLS = [
  { n: 'Fire', k: '火', a: '#ff4b33', d: '#a8150f', l: '#ffb29a' },
  { n: 'Tide', k: '水', a: '#2b93ff', d: '#0d3f9c', l: '#a9dcff' },
  { n: 'Leaf', k: '葉', a: '#31c457', d: '#0b6a2e', l: '#b6f7a8' },
  { n: 'Storm', k: '雷', a: '#ffc517', d: '#b06a00', l: '#fff3a6' }
];
let g; // current drawing context
const PC = {};
let pcN = 0; // animated paths differ each frame, so the cache is emptied now and then
const pth = d => { if (PC[d]) return PC[d]; if (++pcN > 500) { for (const k in PC) delete PC[k]; pcN = 0; } return PC[d] = new Path2D(d); };
function bl(d, f, lw = 5, s = INK) { const p = pth(d); if (f) { g.fillStyle = f; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = s; g.stroke(p); } }
// body with a clipped shadow plane on the lower right
function bod(d, f, lw = 6) {
  const p = pth(d); g.fillStyle = f; g.fill(p);
  g.save(); g.clip(p); g.translate(-13, -11);
  const q = PC['q' + d] || (() => { const q = new Path2D(); q.rect(-400, -400, 800, 800); q.addPath(p); return PC['q' + d] = q; })();
  g.fillStyle = 'rgba(30,5,40,.28)'; g.fill(q, 'evenodd'); g.restore();
  g.lineWidth = lw; g.strokeStyle = INK; g.stroke(p);
}
function el(x, y, a, b, f, lw = 5, rot = 0) { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }
function eye(x, y, r, t, o = {}) {
  if ((t * .7 + x * .01) % 3 < .1 && !o.nb) { g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * .6, x + r, y); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); return; }
  el(x, y, r, r, o.w || '#fff8e6', 4); const lx = o.lx ?? -r * .28;
  el(x + lx, y + r * .12, r * .48, r * .55, o.p || INK, 0); el(x + lx - r * .16, y - r * .14, r * .16, r * .16, '#fff', 0);
}
const wob = (t, s = 3, a = 4) => Math.sin(t * s) * a;
const at = (x, y, r, f, sx = 1, sy = sx) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(sx, sy); f(); g.restore(); };

const FOE = {
  chochin(t) {
    at(0, wob(t), wob(t, 2, .05), () => {
      bl('M-6-98Q0-112 8-98L6-80H-6Z', '#c9a35a', 4);
      bod('M-46-62C-84-30-84 34-46 62H46C84 34 84-30 46-62Z', '#ff7a2e');
      g.save(); g.globalAlpha = .4; for (const y of [-42, -20, 4, 28, 48]) bl(`M-72 ${y}Q0 ${y + 9} 72 ${y}`, 0, 3); g.restore();
      bl('M-46-78H46V-60H-46Z', '#3a2030'); bl('M-46 60H46V76H-46Z', '#3a2030');
      eye(-2, -26, 25, t);
      bl('M-52 12Q0 34 54 10Q40 46 0 46Q-40 46-52 12Z', '#5b0d1c', 5);
      bl(`M-14 34Q${-20 + wob(t, 4)} 84 ${-34 + wob(t, 4, 8)} 92Q-4 104 10 40Z`, '#ff5f7e', 5);
      bl('M-40 17L-32 30L-24 21ZM26 22L34 31L42 15Z', '#fff', 3);
    });
  },
  karakasa(t) {
    at(0, -Math.abs(wob(t, 4, 9)), wob(t, 2, .08), () => {
      bl('M-7 40H7L9 78H-9Z', '#f0b98e'); bl('M-26 78H28V88H-26ZM-16 88H-8V96H-16ZM14 88H22V96H14Z', '#8a4b22', 4);
      bod('M0-100C-14-60-60 10-80 34Q-58 24-44 42Q-22 28 0 44Q22 28 44 42Q58 24 80 34C60 10 14-60 0-100Z', '#7a4bd1');
      g.save(); g.globalAlpha = .45; bl('M0-98Q-20-30-44 40M0-98V42M0-98Q20-30 44 40', 0, 4); g.restore();
      bl('M-3-112H3V-94H-3Z', '#8a4b22', 4);
      eye(0, -20, 21, t);
      bl('M-30 12Q0 26 30 12Q18 34 0 34Q-18 34-30 12Z', '#48102a', 4); bl(`M2 24Q${20 + wob(t, 5)} 44 ${30 + wob(t, 5, 7)} 62Q8 70-8 28Z`, '#ff5f7e', 4);
      bl('M-70 34Q-92 30-90 10M70 34Q94 30 92 8', 0, 6);
    });
  },
  kappa(t) {
    at(0, wob(t, 3, 3), 0, () => {
      bod('M-58 20C-80 60-50 88-6 88H22C66 88 80 50 58 10Z', '#8f6a35');
      bod('M-42 10C-56 50-40 86 0 86C40 86 52 50 40 10Z', '#58b368'); el(-2, 52, 26, 30, '#ecdfa0', 4); bl('M-26 44H22M-26 62H22', 0, 3);
      bl(`M-42 28Q-74 34-78 ${10 + wob(t, 5, 8)}M40 28Q70 44 74 62`, 0, 16); bl(`M-42 28Q-74 34-78 ${10 + wob(t, 5, 8)}M40 28Q70 44 74 62`, 0, 8, '#58b368');
      bod('M-54-26C-54-70 54-70 54-26C54 10 26 22 0 22C-26 22-54 10-54-26Z', '#6cca7a');
      bl('M-58-44L-50-20L-40-40L-28-22L-14-44L0-24L14-44L28-22L40-40L50-20L58-44Q0-74-58-44Z', '#2b2333', 4);
      el(0, -56, 36, 11, '#fff6d8', 5); el(0, -56, 26, 6, '#59c8ff', 0); el(-8 + wob(t), -58, 7, 2, '#fff', 0);
      eye(-20, -12, 12, t); eye(18, -12, 12, t); bl('M-24 4Q0-6 22 4Q4 24-24 4Z', '#ffbf2e', 4);
    });
  },
  daruma(t) {
    at(0, 20, wob(t, 2.4, .12), () => {
      bod('M0-88C54-88 80-40 80 8C80 52 46 70 0 70C-46 70-80 52-80 8C-80-40-54-88 0-88Z', '#e0301e');
      bl('M0-58C40-64 58-34 50-6C42 20 18 22 0 12C-18 22-42 20-50-6C-58-34-40-64 0-58Z', '#fff0d4', 4);
      eye(-20, -18, 14, t, { nb: 1 }); eye(20, -18, 14, t, { nb: 1 });
      bl('M-44-46Q-24-52-6-34L-10-28Q-28-40-44-36ZM44-46Q24-52 6-34L10-28Q28-40 44-36Z', INK, 0);
      bl('M-18 6Q0-2 18 6', 0, 5); bl('M-46 36Q-20 58 0 40Q20 58 46 36', 0, 5, '#ffc83d'); bl('M-28 52Q0 70 28 52', 0, 5, '#ffc83d');
    });
  },
  tanuki(t) {
    at(0, wob(t, 3, 3), 0, () => {
      bod('M40 40C90 30 100 70 76 84C60 92 40 80 36 66Z', '#7a4a24');
      bod('M-60 34C-64 74-36 90 0 90C36 90 64 74 60 34C56 0-56 0-60 34Z', '#a9703a'); el(0, 52, 40, 34, '#f5deb0', 4); bl('M-8 50Q0 58 8 50', 0, 4);
      bl('M-54-60L-38-84L-24-62ZM54-60L38-84L24-62Z', '#7a4a24');
      bod('M-54-24C-54-66 54-66 54-24C54 8 28 18 0 18C-28 18-54 8-54-24Z', '#b87d44');
      bl('M-46-26Q-26-46-6-22Q-16-2-36-6ZM46-26Q26-46 6-22Q16-2 36-6Z', '#4a2a16', 3);
      eye(-23, -20, 9, t); eye(23, -20, 9, t); el(0, -8, 8, 6, INK, 0); bl('M-14 4Q0 12 14 4', 0, 4);
      bl('M-58-52Q0-104 58-52Q0-38-58-52Z', '#e3bd62', 5); at(4, -84, wob(t, 3, .2), () => bl('M0 8Q-22-8 0-28Q22-8 0 8Z', '#48b455', 4));
      at(-62, 30, wob(t, 6, .3), () => { el(-12, 0, 13, 16, '#efe2cc', 4); el(-12, -18, 7, 6, '#efe2cc', 4); });
    });
  },
  oni(t) {
    at(0, wob(t, 2, 3), 0, () => {
      at(80, 20, .25 + wob(t, 2, .06), () => { bod('M-10 60H10L18-74Q0-92-18-74Z', '#4b4458'); for (const y of [-64, -40, -16]) { el(-8, y, 4, 4, '#d9d2e6', 2); el(9, y + 8, 4, 4, '#d9d2e6', 2); } });
      bod('M-74 10C-84 50-60 88-40 90H40C60 88 84 50 74 10C60-14-60-14-74 10Z', '#d92c22');
      bl('M-62 50Q0 70 62 50L50 90H8L0 76L-8 90H-50Z', '#ffb81f'); bl('M-44 60L-36 76M-24 66L-20 82M24 66L30 82M42 60L38 76', 0, 5);
      bl('M-30 18Q-14 30 0 18Q14 30 30 18', 0, 4);
      bod('M-58-30C-62-78 62-78 58-30C56 8 28 20 0 20C-28 20-56 8-58-30Z', '#ee3f30');
      bl('M-60-36Q-74-70-40-78Q-30-96 0-86Q30-98 42-78Q74-70 60-36Q44-60 26-54Q0-68-26-54Q-44-60-60-36Z', '#2a1a2c', 5);
      bl('M-38-72Q-46-104-26-112Q-24-88-18-76ZM38-72Q46-104 26-112Q24-88 18-76Z', '#fff0c4', 5);
      eye(-23, -26, 13, t, { w: '#ffe75a' }); eye(23, -26, 13, t, { w: '#ffe75a' });
      bl('M-44-50L-8-36L-10-28L-44-38ZM44-50L8-36L10-28L44-38Z', INK, 0);
      bl('M-34 0Q0-10 34 0Q28 16 0 14Q-28 16-34 0Z', '#4c0b14', 4); bl('M-28 2L-22-16L-14 0ZM28 2L22-16L14 0Z', '#fff', 3);
    });
  },
  tengu(t) {
    const f = wob(t, 6, .22);
    at(0, wob(t, 3, 6), 0, () => {
      for (const s of [-1, 1]) at(s * 30, 20, s * f, () => bod(s < 0 ? 'M0 0Q-50-60-90-50Q-84-30-94-14Q-78-4-82 16Q-62 14-58 32Q-30 34 0 24Z' : 'M0 0Q50-60 90-50Q84-30 94-14Q78-4 82 16Q62 14 58 32Q30 34 0 24Z', '#33304a'));
      bod('M-34 8L-44 84H44L34 8Z', '#f2ead6'); bl('M-30 10L0 46L30 10', 0, 5, '#2e6fd8'); el(-10, 52, 7, 7, '#ff8f2a', 3); el(14, 52, 7, 7, '#ff8f2a', 3);
      bod('M-46-28C-48-72 48-72 46-28C44 6 24 18 0 18C-24 18-44 6-46-28Z', '#e8402c');
      bl('M-50-30Q-60-66-30-70L30-70Q60-66 50-30Q38-54 0-54Q-38-54-50-30Z', '#f7f2e8', 4); bl('M-14-68L-10-88H12L15-68Z', INK, 3);
      eye(-19, -26, 10, t); eye(19, -26, 10, t); bl('M-38-42L-8-34M38-42L8-34', 0, 7, '#f7f2e8');
      bod('M-10-20Q-74-20-88-8Q-88 6-70 4Q-30 2 6-2Z', '#ff5a3e', 5); bl('M-14 8Q4 2 24 8', 0, 5);
    });
  },
  jorogumo(t) {
    at(0, wob(t, 2.4, 4), 0, () => {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const k = wob(t + i, 5, 5), y = 10 + i * 13; bl(`M${s * 20} ${y}Q${s * 70} ${y - 60 + i * 14 + k} ${s * (96 - i * 6)} ${y + 24 + i * 6 + k}`, 0, 10); bl(`M${s * 20} ${y}Q${s * 70} ${y - 60 + i * 14 + k} ${s * (96 - i * 6)} ${y + 24 + i * 6 + k}`, 0, 4, '#ffc93b'); }
      bod('M0 4C48 4 62 40 50 66C38 92-38 92-50 66C-62 40-48 4 0 4Z', '#2f2440'); bl('M-40 36Q0 54 40 36L44 48Q0 66-44 48ZM-34 66Q0 80 34 66L26 78Q0 86-26 78Z', '#ffc93b', 3);
      bod('M-52-24C-60-90 60-90 52-24L60 26Q40 16 36-10H-36Q-40 16-60 26Z', '#1f1730');
      bl('M-34-30C-34-58 34-58 34-30C34 4 14 16 0 16C-14 16-34 4-34-30Z', '#fff1e6', 4); bl('M-34-34Q-10-34 0-54Q10-34 34-34Q30-60 0-62Q-30-60-34-34Z', '#1f1730', 0);
      bl('M-24-20Q-15-28-6-18M24-20Q15-28 6-18', 0, 5); el(-15, -15, 4, 5, '#c0142c', 0); el(15, -15, 4, 5, '#c0142c', 0); el(-9, -36, 3, 4, '#c0142c', 0); el(9, -36, 3, 4, '#c0142c', 0);
      bl('M-8 2Q0 9 8 2Q0-3-8 2Z', '#c0142c', 2); bl('M30-74L52-92M36-68L60-78', 0, 5, '#ffc93b');
    });
  },
  onibi(t) {
    const fl = (x, y, s, c, c2, p) => at(x, y + wob(t + p, 3, 7), 0, () => {
      const k = wob(t + p, 7, 6); bod(`M0 60C-46 60-60 24-48-4C-42-18-34-20-30-40C-18-30-16-22-12-14C-8-50 ${6 + k}-66 ${12 + k}-96C28-60 34-46 34-26C40-34 42-40 42-50C60-20 60 60 0 60Z`.replace(/ +/g, ' '), c);
      bl('M0 52C-28 52-36 28-28 10C-18 20-14 14-8-6C6 6 8 14 18 6C36 26 30 52 0 52Z', c2, 0);
      eye(-13, 22, 8, t + p); eye(13, 22, 8, t + p); bl('M-9 38Q0 46 9 38', 0, 4);
    }, s);
    fl(-58, 20, .5, '#3a7dff', '#c8ecff', 1); fl(62, 4, .55, '#3a7dff', '#c8ecff', 2); fl(0, 20, 1, '#22b8e8', '#e2fbff', 0);
  },
  nurikabe(t) {
    at(0, 0, wob(t, 1.6, .025), () => {
      bl('M-50 70H-18V92H-54ZM18 70H50L54 92H18Z', '#7a7288');
      bod('M-80-84Q0-94 82-82Q88 0 80 76Q0 84-80 76Q-90 0-80-84Z', '#a7a0b2');
      g.save(); g.globalAlpha = .4; bl('M-80-46H-20V-84M-20-46H40V-84M40-46H82M-84 40H-40V78M-40 40H20V78M20 40H84V40', 0, 4); g.restore();
      eye(-24, -12, 11, t); eye(24, -12, 11, t); bl('M-40-34L-10-26M40-34L10-26', 0, 8); bl('M-18 16H18', 0, 6);
      bl(`M-82 0Q-104 10-98 ${34 + wob(t)}M82 0Q104 10 98 ${34 - wob(t)}`, 0, 16); bl(`M-82 0Q-104 10-98 ${34 + wob(t)}M82 0Q104 10 98 ${34 - wob(t)}`, 0, 8, '#a7a0b2');
      bl('M-60-86Q-50-100-38-88Q-26-102-14-90', '#58a14e', 4);
    });
  },
  kitsune(t) {
    at(0, wob(t, 3, 3), 0, () => {
      for (let i = 0; i < 7; i++) at(20, 66, -1 + i * .36 + wob(t + i * .4, 2, .07), () => { bod('M-9 0Q-26-60 0-112Q26-60 9 0Z', '#fff4e2', 4); bl('M-12-78Q0-118 0-112Q8-100 12-78Q0-88-12-78Z', '#ff5a36', 3); });
      bod('M-30 6C-50 40-44 88-30 90H34C48 84 44 30 28 6Z', '#fff9ec'); bl('M-24 90V66M0 90V70', 0, 4);
      bod('M-50-70L-24-52Q0-60 24-52L50-70Q58-30 38-8Q10 24-4 24Q-22 20-40-8Q-58-30-50-70Z', '#fffdf4');
      bl('M-44-60L-30-46L-42-36ZM44-60L30-46L42-36Z', '#ff5a36', 3);
      bl('M-32-24Q-20-30-10-16Q-24-12-32-24ZM32-24Q20-30 10-16Q24-12 32-24Z', '#ffc93b', 4); el(-19, -20, 2.5, 6, INK, 0); el(19, -20, 2.5, 6, INK, 0);
      bl('M-6-44Q0-34 6-44Q0-56-6-44ZM-40-8L-24-4M40-8L24-4', '#e02c2c', 3, '#e02c2c'); el(-3, 14, 6, 5, INK, 0);
      bl('M-30 22Q0 40 30 20', 0, 9, '#e02c2c'); el(0, 34, 9, 9, '#ffc93b', 4);
    });
  },
  gasha(t) {
    at(0, wob(t, 1.8, 4), wob(t, 1.2, .03), () => {
      for (const s of [-1, 1]) at(s * 78, 50 + wob(t + s, 2, 6), s * .2, () => { bl('M-16 10L-20 40M-5 12L-6 46M6 12L8 44M16 8L22 36', 0, 14); bl('M-16 10L-20 40M-5 12L-6 46M6 12L8 44M16 8L22 36', 0, 7, '#f5ead0'); bod('M-22-8Q0-22 22-8L16 16H-16Z', '#f5ead0', 5); });
      bl('M0 40V92M-46 54Q0 40 46 54M-40 72Q0 58 40 72M-30 88Q0 78 30 88', 0, 14); bl('M0 40V92M-46 54Q0 40 46 54M-40 72Q0 58 40 72M-30 88Q0 78 30 88', 0, 7, '#e5d6b4');
      const j = 4 + Math.abs(wob(t, 3, 7)); at(0, j, 0, () => { bod('M-40 6L-34 36Q0 50 34 36L40 6Z', '#e5d6b4'); bl('M-24 16V30M-8 18V34M8 18V34M24 16V30', 0, 4); });
      bod('M-70-34C-76-112 76-112 70-34C70-10 56-4 46 0L42 18H-42L-46 0C-56-4-70-10-70-34Z', '#fbf1d8');
      bl('M-54-36Q-50-60-28-54Q-8-46-12-26Q-20-8-38-12Q-54-18-54-36ZM54-36Q50-60 28-54Q8-46 12-26Q20-8 38-12Q54-18 54-36Z', '#2a1030', 5);
      const r = 8 + wob(t, 6, 2); el(-32, -32, r, r, '#ff4326', 0); el(32, -32, r, r, '#ff4326', 0); el(-32, -32, r / 2, r / 2, '#ffe27a', 0); el(32, -32, r / 2, r / 2, '#ffe27a', 0);
      bl('M0-18L-9-2H9Z', '#2a1030', 0); bl('M-30 4V18M-15 6V18M0 6V18M15 6V18M30 4V18', 0, 4); bl('M10-92L4-72L16-66L8-52', 0, 4);
    });
  },
  umibozu(t) {
    at(0, 14 + wob(t, 1.6, 6), 0, () => {
      bod(`M-72 90C-84 10-60-104 0-104C60-104 84 10 72 90Z`, '#23234a'); g.save(); g.globalAlpha = .5; bl('M-40-50Q-28-84 0-88', 0, 8, '#6a78d8'); g.restore();
      const r = 17; for (const s of [-1, 1]) { el(s * 26, -34, r, r * 1.1, '#fff6c4', 5); el(s * 26 - 5, -30, 6, 8, '#c01c2c', 0); }
      bl('M-22 4Q0 16 22 4', 0, 5, '#6a78d8');
    });
    for (let i = 0; i < 2; i++) { const k = wob(t + i * 2, 2, 8); bl(`M-104 100V${66 + i * 14}Q${-80 + k} ${40 + i * 14}-56 ${66 + i * 14}Q${-30 + k} ${40 + i * 14} 0 ${66 + i * 14}Q${30 + k} ${40 + i * 14} 56 ${66 + i * 14}Q${80 + k} ${40 + i * 14} 104 ${66 + i * 14}V100Z`, i ? '#4db7ea' : '#2174c4', 5); }
  },
  raiju(t) {
    const k = Math.sin(t * 23) > .8 ? 3 : 0;
    at(k, wob(t, 4, 3), 0, () => {
      bl('M48 30L84-6L74-14L104-60L92-20L102-14L62 50Z', '#fff07a', 5);
      bod('M-30 6L-44 90H-22L-14 62H22L30 90H52L58 30Q40-4-30 6Z', '#f5b414');
      bod('M-58-66L-40-58L-30-88L-14-62L4-94L14-62L38-88L36-58L60-62Q58-10 24 12Q-4 30-28 16Q-62-6-58-66Z', '#ffd029');
      bl('M-38-28L-10-20Q-18-2-30-8ZM38-30L10-20Q18-2 30-8Z', '#e8fdff', 4); el(-22, -14, 4, 6, '#1656d8', 0); el(22, -14, 4, 6, '#1656d8', 0);
      el(-2, 0, 7, 5, INK, 0); bl('M-24 8L-14 6L-10 15L-2 7L6 15L12 6L22 8', '#fff', 4); bl('M-28 40L-6 34L-14 48L10 42', 0, 5, '#fff7c8');
    });
  },
  bakeneko(t) {
    const a = wob(t, 5, .15);
    at(0, -Math.abs(wob(t, 5, 6)), a, () => {
      bl(`M30 70Q80 60 ${76 + wob(t, 4, 6)} 10M30 74Q96 80 ${98 + wob(t, 4, 6)} 34`, 0, 17); bl(`M30 70Q80 60 ${76 + wob(t, 4, 6)} 10M30 74Q96 80 ${98 + wob(t, 4, 6)} 34`, 0, 9, '#ff9f45');
      bod('M-32 8C-52 50-42 90-26 90H30C46 90 50 50 32 8Z', '#ffb05c'); el(0, 58, 22, 28, '#fff0d8', 0);
      at(-34, 22, -1.9 - a * 2, () => bod('M-8 0Q-12 40 0 44Q12 40 8 0Z', '#ffb05c', 5)); at(34, 22, -.9 - a * 2, () => bod('M-8 0Q-12 40 0 44Q12 40 8 0Z', '#ffb05c', 5));
      bl('M-52-40L-46-84L-18-62ZM52-40L46-84L18-62Z', '#ff9f45'); bod('M-54-26C-54-68 54-68 54-26C54 8 28 18 0 18C-28 18-54 8-54-26Z', '#ffb05c');
      bl('M-56-36Q0-92 56-36Q30-46 0-46Q-30-46-56-36Z', '#3b78d8', 5); for (const x of [-26, 0, 26]) el(x, -56 - (x ? 0 : 6), 4, 4, '#fff', 0);
      eye(-21, -20, 13, t, { w: '#d8ff6a' }); eye(21, -20, 13, t, { w: '#d8ff6a' }); el(0, -5, 5, 4, '#ff5f7e', 3); bl('M-12 4Q-6 11 0 3Q6 11 12 4M-62-8L-38-6M-60 6L-38 2M62-8L38-6M60 6L38 2', 0, 4);
    });
  },
  tako(t) {
    at(0, wob(t, 3, 4), 0, () => {
      for (let i = 0; i < 6; i++) { const x = -50 + i * 20, k = wob(t + i, 4, 10), d = `M${x} 30Q${x * 1.5 + k} 60 ${x * 1.7 + k} 82Q${x * 1.9 + k} 96 ${x * 2 + 14 + k} 78`; bl(d, 0, 22); bl(d, 0, 13, '#f0567c'); }
      bod('M-60 20C-86-40-54-98 0-98C54-98 86-40 60 20C40 48-40 48-60 20Z', '#ff6d8d');
      el(-34, -64, 9, 7, '#ffb1c2', 0); el(-14, -78, 6, 5, '#ffb1c2', 0);
      eye(-24, -14, 16, t); eye(24, -14, 16, t); bl('M-44-36L-10-28M44-36L10-28', 0, 7); el(0, 14, 13, 10, '#c22a55', 5); el(0, 14, 5, 4, INK, 0);
      bl('M-64-48Q0-76 64-48L60-34Q0-60-60-34Z', '#fff', 4); el(0, -54, 7, 7, '#e02c2c', 0);
    });
  },
  ronin(t) { heroArt({ coat: '#3a3347', trim: '#e02c2c', hair: '#1a1420', skin: '#f1cda6', mask: 2, prop: 'sword' }, t, -1); },
  ryujin(t) {
    const seg = []; for (let i = 0; i < 26; i++) { const u = i / 25; seg.push([Math.sin(u * 6.5 + t * 1.6) * 60 * (.5 + u * .7) + u * 18, -30 + u * 118, 28 - u * 20]); }
    for (let i = 25; i >= 0; i--) { const [x, y, r] = seg[i]; if (i % 3 == 0) at(x, y, 0, () => bl(`M${r - 2}-8L${r + 16} 0L${r - 2} 9Z`, '#ff7a2e', 4)); el(x, y, r, r, 0, 9); }
    for (let i = 25; i >= 0; i--) { const [x, y, r] = seg[i]; el(x, y, r, r, i % 2 ? '#1fa58f' : '#25b89f', 0); el(x - r * .3, y, r * .5, r * .8, '#f7e2a0', 0); }
    at(-6 + wob(t, 1.6, 8), -46 + wob(t, 2, 4), wob(t, 1.4, .06), () => {
      bl('M20-30Q70-60 96-34Q74-30 86-10Q64-14 70 14Q48 2 30 16Z', '#ff7a2e', 5); bl('M4-38Q10-80 44-92Q36-66 26-34ZM-14-40Q-16-76 8-98Q8-70 6-36Z', '#f7e2a0', 5);
      bod('M36-30Q0-52-30-32Q-46-26-84-18Q-98-8-86 4L-40 8Q-10 30 24 18Q50 2 36-30Z', '#25b89f');
      bl('M-80 6Q-40 14-26 30Q-50 36-76 22Z', '#1a8a78', 5); bl('M-76 4L-70 18L-62 5ZM-54 5L-48 17L-40 7Z', '#fff', 3);
      eye(-14, -16, 12, t, { w: '#ffe75a', p: '#b8101c', nb: 1 }); bl('M-38-30L0-28', 0, 9, '#ff7a2e'); el(-80, -8, 4, 3, INK, 0);
      bl(`M-80-6Q-106 10 ${-98 + wob(t, 3, 8)} 50M-70 6Q-84 30 ${-70 + wob(t, 3, 8)} 58`, 0, 5, '#f7e2a0');
    });
    const p = 14 + wob(t, 5, 1.5); el(-76, 54, p, p, '#ff5fa0', 5); el(-81, 49, p * .35, p * .35, '#fff', 0);
  }
};
function heroArt(o, t, face = 1, act = 0) {
  g.save(); g.scale(face, 1); g.translate(act * 16, wob(t, 4, 2.5)); g.rotate(act * .14);
  const c = o.coat;
  if (o.prop == 'ring') { g.save(); g.translate(0, -20); g.rotate(t * .8); g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 82, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#fff3a6'; g.stroke(); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); el(82, 0, 14, 14, '#ffc517', 4); el(82, 0, 6, 6, '#e0301e', 0); } g.restore(); }
  if (o.scarf) { const k = wob(t, 5, 8); bl(`M-14 14Q-60 ${10 + k}-96 ${30 + k}L-88 ${46 + k}Q-54 ${28 + k}-12 30Z`, o.scarf, 5); }
  bl('M-26 60L-30 90H-4L0 66L6 90H32L26 60Z', '#2b2438', 5);
  bod('M-34 12L-44 70Q0 82 44 70L34 12Q0 2-34 12Z', c); bl('M-14 10L0 40L14 10M0 40V74', 0, 6, o.trim); bl('M-42 56Q0 68 42 56', 0, 8, o.trim);
  // front arm and prop
  at(32, 26, -.7 - act * 1.6 + wob(t, 4, .06), () => {
    if (o.prop == 'rocket') { bl('M30-6H74V8H30Z', '#e0301e', 5); bl('M74-12L96 1L74 14Z', '#ffc517', 5); bl('M44-6V8M58-6V8', 0, 4, '#fff'); }
    if (o.prop == 'bachi') bl('M24-5H88Q94 1 88 7H24Z', '#f2d6a2', 5);
    if (o.prop == 'fan') { bl('M30 0L78-36Q98 0 78 36Z', '#fff6df', 5); bl('M30 0L88-16M30 0H92M30 0L88 16', 0, 3); el(74, 0, 9, 9, '#31c457', 0); }
    if (o.prop == 'ring') bl('M26 0L52-14L48-2L80-10L52 12L56 2Z', '#fff07a', 4);
    if (o.prop == 'sword') { bl('M26-4H112L122 0L112 5H26Z', '#e9f1ff', 4); bl('M24-12H30V12H24Z', '#ffc517', 3); }
    bl('M-8-12Q20-14 32-8V8Q20 14-8 12Z', c, 5); el(34, 0, 11, 11, o.skin, 4);
  });
  if (o.prop == 'bachi') at(-32, 26, 2.2 + act, () => { bl('M24-5H80Q86 1 80 7H24Z', '#f2d6a2', 5); bl('M-8-12Q20-14 32-8V8Q20 14-8 12Z', c, 5); el(34, 0, 11, 11, o.skin, 4); });
  else at(-32, 26, 1.7, () => { bl('M-8-11Q20-13 30-7V7Q20 13-8 11Z', c, 5); el(32, 0, 10, 10, o.skin, 4); });
  if (o.buns) { el(-44, -70, 20, 20, o.hair); el(40, -72, 20, 20, o.hair); }
  bod('M-50-34C-50-82 50-82 50-34C50 2 28 18 2 18C-26 18-50 2-50-34Z', o.skin);
  if (o.mask) {
    bod('M-46-64L-22-60Q4-66 26-60L50-66Q56-24 36 2Q14 24 4 22Q-34 12-46-20Z', o.mask == 2 ? '#e9e2ee' : '#fffaf0', 5);
    bl('M-14-26Q-2-34 6-20Q-8-16-14-26ZM40-28Q30-34 20-20Q34-16 40-28Z', INK, 0); bl('M-8-48Q4-38 12-48M-24 0L-6 0M42-4L28-2', 0, 5, o.mask == 2 ? '#e02c2c' : '#31c457'); el(16, 8, 5, 4, INK, 0);
  } else {
    eye(6, -22, 11, t, { lx: 3 }); eye(34, -22, 10, t, { lx: 2 }); bl('M-4-40L14-36M44-40L28-36', 0, 6); bl(act > .3 ? 'M8 0Q22-6 34 0Q22 14 8 0Z' : 'M10 0Q22 8 32-1', act > .3 ? '#7a1020' : 0, 4); el(-10, -8, 7, 4, 'rgba(255,90,70,.4)', 0);
  }
  if (o.spike) bod('M-56-22L-80-40L-58-52L-74-80L-42-76L-40-108L-12-84L8-114L20-82L48-100L46-70L66-62L48-44Q20-58-6-52Q-34-46-40-14Z', o.hair);
  else if (o.mask != 1) bod('M-54-14Q-66-84-6-88Q56-88 54-40Q36-60 18-56Q8-46-6-58Q-16-44-34-46Q-32-26-54-14Z', o.hair);
  else bod('M-54-10Q-70-86-4-90Q50-92 54-60Q20-74-6-66Q-40-60-54-10Z', o.hair);
  if (o.band) { bl('M-52-44Q0-68 52-50L52-38Q0-54-50-32Z', o.band, 5); bl(`M-50-40L-82 ${-52 + wob(t, 6)}L-78 ${-36 + wob(t, 6)}L-52-32Z`, o.band, 5); el(14, -52, 6, 6, '#fff', 0); }
  g.restore();
}
const HERO_ART = [
  { coat: '#e0301e', trim: '#ffc517', hair: '#3a1c20', skin: '#f6c89c', band: '#ffffff', prop: 'rocket' },
  { coat: '#2167d8', trim: '#ffffff', hair: '#20284e', skin: '#e2a878', buns: 1, prop: 'bachi' },
  { coat: '#1f8f4a', trim: '#ffe08a', hair: '#5a341c', skin: '#f6c89c', mask: 1, scarf: '#ff7a2e', prop: 'fan' },
  { coat: '#6a3fc0', trim: '#ffc517', hair: '#fff0a0', skin: '#c98a5e', spike: 1, prop: 'ring' }
];

/* ---------- gems ---------- */
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const GLY = ['M0-26C12-12 22-4 20 10C18 24 8 28 0 28C-10 28-20 22-20 8C-20-2-12-6-10-14C-6-8-4-6-2-4C2-10 2-18 0-26Z',
  'M0-28C12-12 21-2 21 9C21 21 11 28 0 28C-11 28-21 21-21 9C-21-2-12-12 0-28Z',
  'M22-24C24 6 10 26-20 24C-24-4-10-24 22-24ZM-24 28L8-8',
  'M8-30L-18 4H-3L-9 30L19-6H4Z'];
const gmix = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = s => Math.round((p >> s & 255) + ((q >> s & 255) - (p >> s & 255)) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };
// cushion-cut jewel: dark setting, eight crown facets, glowing table, star glint
function gemBody(x, y, w, h, c, t = 0, big = 0) {
  const C = COLS[c], b = big ? 17 : 15, k = 12, X = x + 4, Y = y + 4, W1 = w - 8, H1 = h - 8, o = [[X + k, Y], [X + W1 - k, Y], [X + W1, Y + k], [X + W1, Y + H1 - k], [X + W1 - k, Y + H1], [X + k, Y + H1], [X, Y + H1 - k], [X, Y + k]], i = [[X + b + 6, Y + b], [X + W1 - b - 6, Y + b], [X + W1 - b, Y + b + 6], [X + W1 - b, Y + H1 - b - 6], [X + W1 - b - 6, Y + H1 - b], [X + b + 6, Y + H1 - b], [X + b, Y + H1 - b - 6], [X + b, Y + b + 6]], sh = [[C.l, '#ffffff', .55], [C.l, C.a, .35], [C.a, C.d, .3], [C.a, C.d, .75], [C.d, '#000000', .3], [C.d, C.a, .15], [C.a, C.l, .12], [C.l, '#ffffff', .2]];
  rr(x + 1, y + 1, w - 2, h - 2, 15); g.fillStyle = gmix(C.d, '#000000', .62); g.fill();
  for (let n = 0; n < 8; n++) { const m = (n + 1) % 8; g.beginPath(); g.moveTo(...o[n]); g.lineTo(...o[m]); g.lineTo(...i[m]); g.lineTo(...i[n]); g.closePath(); g.fillStyle = gmix(...sh[n]); g.fill(); g.lineWidth = .8; g.strokeStyle = g.fillStyle; g.stroke(); }
  const cx = x + w / 2, cy = y + h / 2, R1 = Math.max(w, h) * .62, q = g.createRadialGradient(cx - w * .1, cy + h * .22, 2, cx, cy, R1); q.addColorStop(0, C.l); q.addColorStop(.32, C.a); q.addColorStop(1, C.d); g.beginPath(); i.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = q; g.fill(); g.save(); g.clip(); g.globalAlpha = .2; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x, y + h * .78); g.fill(); g.globalAlpha = .16; g.fillStyle = gmix(C.d, '#000000', .3); g.beginPath(); g.moveTo(x + w, y + h * .34); g.lineTo(x + w, y + h); g.lineTo(x + w * .3, y + h); g.fill(); g.restore(); g.lineWidth = 1.6; g.strokeStyle = gmix(C.l, '#ffffff', .45); g.globalAlpha = .75; g.beginPath(); i.forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); g.globalAlpha = 1;
  const sx = X + b * .9, sy = Y + b * .8, z = big ? 13 : 10; g.fillStyle = '#fff'; g.beginPath(); for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4, l = n % 2 ? z * .2 : z; g.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); } g.fill();
}
function glyph(x, y, s, c, col, a = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; const p = pth(GLY[c]); g.fillStyle = col; g.fill(p); if (c == 2) { g.lineWidth = 5; g.strokeStyle = col; g.stroke(p); } g.restore(); }
// 100x100 unit gem at 0,0
function drawGem(k, c, t) {
  const C = COLS[c] || COLS[0];
  if (k == 'n' || k == 'gold' || k == 'poison') {
    gemBody(0, 0, 100, 100, c);
    if (k == 'n') { glyph(50, 53.5, .74, c, gmix(C.d, '#000000', .35), .55); glyph(50, 51.5, .74, c, gmix(C.l, '#ffffff', .35), .95); }
    if (k == 'gold') { el(50, 50, 27, 27, '#ffdf57', 5); el(50, 50, 18, 18, 0, 3); g.fillStyle = INK; g.fillRect(44, 44, 12, 12); }
    if (k == 'poison') { el(50, 46, 24, 21, '#f3e6ff', 5); g.fillStyle = '#f3e6ff'; g.fillRect(38, 58, 24, 14); bl('M38 60V72H62V60M46 64V72M54 64V72', 0, 4); el(41, 47, 6, 7, '#6a1fa0', 0); el(59, 47, 6, 7, '#6a1fa0', 0); }
  } else if (k == 'crash') {
    el(50, 50, 46, 46, C.d, 0);
    g.save(); g.translate(50, 50); for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(-10, -36); g.lineTo(0, -50); g.lineTo(10, -36); g.fillStyle = C.l; g.fill(); } g.restore();
    const gr = g.createRadialGradient(38, 34, 3, 50, 50, 40); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, C.l); gr.addColorStop(.75, C.a); gr.addColorStop(1, C.d);
    el(50, 50, 37, 37, gr, 4); glyph(50, 52, .74, c, '#fff', 1);
  } else if (k == 'ctr') {
    rr(5, 5, 90, 90, 14); g.fillStyle = '#4a4356'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.a; g.stroke(); rr(16, 16, 68, 68, 9); g.fillStyle = '#6d6580'; g.fill();
  } else if (k == 'bomb') {
    gemBody(0, 0, 100, 100, c); el(48, 56, 28, 28, '#2a2233', 5); el(38, 46, 7, 6, '#fff', 0); bl('M62 34Q72 20 82 24', 0, 6, '#f2d6a2'); el(84, 22, 8, 8, '#ffdf57', 0); el(84, 22, 4, 4, '#ff4b33', 0);
  } else if (k == 'bolt') {
    gemBody(0, 0, 100, 100, c); bl('M50 6L64 24H36ZM50 94L64 76H36ZM6 50L24 36V64ZM94 50L76 36V64Z', '#fff', 4); el(50, 50, 13, 13, '#fff', 4);
  } else if (k == 'stone') {
    rr(4, 4, 92, 92, 18); g.fillStyle = '#5f5a66'; g.fill(); rr(10, 8, 76, 72, 16); g.fillStyle = '#89838f'; g.fill(); bl('M28 20L44 42L34 60L56 78M44 42L70 34', 0, 5, '#5f5a66');
  } else if (k == 'wild') {
    const gr = g.createConicGradient ? g.createConicGradient(0, 50, 50) : g.createLinearGradient(0, 0, 100, 100); ['#ff4b33', '#ffc517', '#31c457', '#2b93ff', '#ff4b33'].forEach((x, i) => gr.addColorStop(i / 4, x));
    rr(3, 3, 94, 94, 16); g.fillStyle = gr; g.fill(); rr(18, 18, 64, 64, 10); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); bl('M50 24L58 42L77 44L63 57L67 76L50 66L33 76L37 57L23 44L42 42Z', gr, 4);
  } else if (k == 'prism') {
    const gr = g.createLinearGradient(0, 0, 100, 100);['#fff', '#ffb3d1', '#fff6a8', '#a8f7ff', '#fff'].forEach((x, i) => gr.addColorStop(i / 4, x));
    bl('M26 14H74L96 40L50 94L4 40Z', gr, 5); bl('M4 40H96M26 14L34 40L50 94L66 40L74 14M34 40L50 14L66 40', 0, 3, 'rgba(40,20,60,.55)');
  }
}
const SPR = {}; let sprSize = 0;
function sprite(k, c, px) {
  px = Math.max(8, Math.round(px)); if (px != sprSize) { for (const q in SPR) delete SPR[q]; sprSize = px; }
  const id = k + c; if (SPR[id]) return SPR[id];
  const cv = document.createElement('canvas'); cv.width = cv.height = px; const o = g; g = cv.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.scale(px / 100, px / 100); drawGem(k, c); g = o; return SPR[id] = cv;
}
