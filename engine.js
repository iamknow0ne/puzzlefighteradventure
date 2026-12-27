// Board rules, shared by the player, the rivals and the autoplay tester.
const BW = 6, BH = 14; // rows 0 and 1 sit above the visible pit
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let pwN = 1;
const gem = (k, c, o) => Object.assign({ k, c, oy: 0, v: 0, sq: 0, pw: 0 }, o);
class Board {
  constructor() { this.g = Array.from({ length: BH }, () => Array(BW).fill(null)); }
  at(r, c) { return r >= 0 && r < BH && c >= 0 && c < BW ? this.g[r][c] : null; }
  free(r, c) { return c >= 0 && c < BW && r < BH && (r < 0 || !this.g[r][c]); }
  each(f) { for (let r = BH - 1; r >= 0; r--) for (let c = 0; c < BW; c++) if (this.g[r][c]) f(this.g[r][c], r, c); }
  count() { let n = 0; this.each(() => n++); return n; }
  top(c) { for (let r = 0; r < BH; r++) if (this.g[r][c]) return r; return BH; }
  rects() { const m = {}; this.each((x, r, c) => { if (x.pw) { const q = m[x.pw] || (m[x.pw] = { r0: r, r1: r, c0: c, c1: c, n: 0, c: x.c, id: x.pw }); q.r0 = Math.min(q.r0, r); q.r1 = Math.max(q.r1, r); q.c0 = Math.min(q.c0, c); q.c1 = Math.max(q.c1, c); q.n++; if (x.k != 'n' || x.ice || x.c != q.c) q.bad = 1; } }); return m; }
  validate() { const m = this.rects(); this.each(x => { if (x.pw) { const q = m[x.pw]; if (q.bad || q.n != (q.r1 - q.r0 + 1) * (q.c1 - q.c0 + 1) || q.r1 == q.r0 || q.c1 == q.c0) x.pw = 0; } }); }
  gravity() {
    this.validate(); let any = false, moved = true;
    while (moved) {
      moved = false; const R = this.rects(), seen = {};
      for (let r = BH - 2; r >= 0; r--) for (let c = 0; c < BW; c++) {
        const x = this.g[r][c]; if (!x) continue;
        if (x.pw) {
          if (seen[x.pw]) continue; seen[x.pw] = 1; const q = R[x.pw]; if (q.r1 >= BH - 1) continue; let ok = true; for (let i = q.c0; i <= q.c1; i++) if (this.g[q.r1 + 1][i]) ok = false; if (!ok) continue;
          for (let y = q.r1; y >= q.r0; y--) for (let i = q.c0; i <= q.c1; i++) { const z = this.g[y][i]; this.g[y + 1][i] = z; this.g[y][i] = null; z.oy--; } moved = any = true;
        } else if (!this.g[r + 1][c]) { this.g[r + 1][c] = x; this.g[r][c] = null; x.oy--; moved = any = true; }
      }
    }
    return any;
  }
  // fuse same-coloured rectangles, largest first, never cutting an existing power gem
  form() {
    const made = []; this.validate();
    for (; ;) {
      const R = this.rects(); let best = null, ba = 3;
      for (let r = 0; r < BH - 1; r++) for (let c = 0; c < BW - 1; c++) {
        const s = this.g[r][c]; if (!s || s.k != 'n' || s.ice) continue; let mw = BW - c;
        for (let h = 0; r + h < BH && mw >= 2; h++) {
          let w = 0; while (w < mw) { const x = this.g[r + h][c + w]; if (!x || x.k != 'n' || x.ice || x.c != s.c) break; w++; } mw = w; if (h < 1) continue;
          for (let w2 = mw; w2 >= 2; w2--) {
            const a = w2 * (h + 1); if (a <= ba) break; let ok = true, same = s.pw;
            for (let y = r; y <= r + h && ok; y++) for (let i = c; i < c + w2; i++) { const p = this.g[y][i].pw; if (p != same) same = 0; if (p) { const q = R[p]; if (q.r0 < r || q.r1 > r + h || q.c0 < c || q.c1 > c + w2 - 1) { ok = false; break; } } }
            if (ok && !same) { ba = a; best = { r, c, h: h + 1, w: w2, col: s.c, a }; break; }
          }
        }
      }
      if (!best) return made; const id = pwN++; for (let y = 0; y < best.h; y++) for (let i = 0; i < best.w; i++) this.g[best.r + y][best.c + i].pw = id; made.push(best);
    }
  }
  // cells set off by crash gems (or a seed set), including bombs, bolts and broken junk
  clears(seed, big) {
    const hit = new Set(seed || []), K = (r, c) => r * BW + c;
    if (!seed) this.each((x, r, c) => {
      if (x.k != 'crash' || x.ice || hit.has(K(r, c))) return; const f = [[r, c]], s = new Set([K(r, c)]);
      while (f.length) { const [a, b] = f.pop(); for (const [i, j] of NB) { const y = this.at(a + i, b + j), k = K(a + i, b + j); if (y && !s.has(k) && !y.ice && (y.k == 'wild' || (y.c == x.c && y.k != 'ctr' && y.k != 'stone' && y.k != 'prism'))) { s.add(k); f.push([a + i, b + j]); } } }
      if (s.size > 1) s.forEach(k => hit.add(k));
    });
    if (!hit.size) return null;
    const q = [...hit]; while (q.length) {
      const k = q.pop(), r = k / BW | 0, c = k % BW, x = this.g[r][c]; if (!x) continue; const add = (a, b) => { const y = this.at(a, b), z = K(a, b); if (y && !hit.has(z)) { hit.add(z); q.push(z); } };
      if (x.k == 'bomb') { const d = big ? 2 : 1; for (let i = -d; i <= d; i++) for (let j = -d; j <= d; j++) add(r + i, c + j); } if (x.k == 'bolt') { for (let j = 0; j < BW; j++) add(r, j); for (let i = 0; i < BH; i++) add(i, c); }
    }
    const thaw = []; for (const k of [...hit]) { const r = k / BW | 0, c = k % BW; for (const [i, j] of NB) { const y = this.at(r + i, c + j), z = K(r + i, c + j); if (!y || hit.has(z)) continue; if (y.ice) thaw.push(y); else if (y.k == 'ctr' || y.k == 'stone') hit.add(z); } }
    thaw.forEach(y => y.ice = 0); return [...hit].map(k => [k / BW | 0, k % BW]);
  }
  tick(n = 1) { this.each(x => { if (x.k == 'ctr' && !x.fresh) { x.t -= n; if (x.t <= 0) { x.k = 'n'; x.sq = 1; } } x.fresh = 0; if (x.ice) x.ice--; }); }
  // counter gems rain in, coloured by the attacker's pattern
  rain(n, pat, k = 'ctr') {
    let done = 0; for (let i = 0; done < n && i < 60; i++) { const row = i / BW | 0, c = i % BW, t = this.top(c) - 1; if (t < 1) { done++; continue; } const p = pat[row % pat.length]; this.g[t][c] = gem(k, +p[c], { t: 5, fresh: 1, oy: -t - 1 - row * 1.3 }); done++; }
  }
  rise(n) { for (let q = 0; q < n; q++) { for (let r = 0; r < BH - 1; r++) for (let c = 0; c < BW; c++) this.g[r][c] = this.g[r + 1][c]; for (let c = 0; c < BW; c++) { let k; do k = Math.random() * 4 | 0; while (c && this.g[BH - 1][c - 1] && this.g[BH - 1][c - 1].c == k); this.g[BH - 1][c] = gem('n', k); } this.each(x => x.oy += 1); } }
  anim() { let m = false; this.each(x => { if (x.oy < -.01) m = true; }); return m; }
}
// placement search
function think(b, p, wild = 0) {
  let best = -1e9, res = null;
  for (let rot = 0; rot < 4; rot++) for (let c = 0; c < BW; c++) {
    const c2 = c + [0, 1, 0, -1][rot]; if (c2 < 0 || c2 >= BW) continue; const G = b.g.map(r => r.map(x => x && { k: x.k, c: x.c, ice: x.ice })), t = new Board(); t.g = G;
    const put = (q, i) => { const r = t.top(i) - 1; if (r < 0) return false; G[r][i] = { k: q.k, c: q.c }; return r; }; const o = rot == 2 ? [[p.b, c2], [p.a, c]] : [[p.a, c], [p.b, c2]]; let ok = true, land = 0; for (const [q, i] of o) { const r = put(q, i); if (r === false) ok = false; else land += r; } if (!ok) continue;
    let s = land * .5, ch = 0, cl; while (ch < 9 && (cl = t.clears())) { ch++; for (const [r, i] of cl) { s += (G[r][i].k == 'ctr' ? 1.2 : 1) * ch * .9; } if (cl.length < 5 && ch == 1) s -= 3; for (const [r, i] of cl) G[r][i] = null; for (let i = 0; i < BW; i++) { let w = BH - 1; for (let r = BH - 1; r >= 0; r--) if (G[r][i]) { const x = G[r][i]; G[r][i] = null; G[w--][i] = x; } } }
    for (let i = 0; i < BW; i++) { const h = BH - t.top(i); s -= h * h * (i == 3 ? .1 : .045); if (i == 3 && h > 10) s -= 60; }
    t.each((x, r, i) => { for (const [a, d] of [[1, 0], [0, 1]]) { const y = t.at(r + a, i + d); if (y && y.c == x.c && x.k != 'stone') s += x.k == 'n' && y.k == 'n' ? .7 : .25; } const y = t.at(r, i + 1), z = t.at(r + 1, i), w = t.at(r + 1, i + 1); if (y && z && w && x.k == 'n' && y.k == 'n' && z.k == 'n' && w.k == 'n' && x.c == y.c && y.c == z.c && z.c == w.c) s += 2.2; });
    s += Math.random() * wild; if (s > best) { best = s; res = { rot, c }; }
  }
  return res;
}
