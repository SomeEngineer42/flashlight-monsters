// Flashlight Monsters: a dark bedroom, and every piece is a flashlight.
{
const { W, H, TAU, calm, rnd, clamp, dist, any, shuffle, near, turn, loc, note, tune, rush, giggle, ell, ring, rr, poly, line, star, at } = Kit;
// ---------- tuning: change these after watching the kids play ----------
// each level: how wide and how far the light reaches, and seconds of light before a monster gives up
const BEAM = { half: [.36, .29, .24], far: [480, 470, 460], need: [1.7, 1.5, 1.4] };
// seconds for each part of the night. "shy" ends as soon as the big shy monster comes out.
const NIGHT = { find1: 55, shy: 32, find2: 58, party: 14 };
const LONG = 25, OPEN = 10, FIELD = [6, 8, 8, 10, 12], NIGHTDARK = .95;
const BOX = { x: 960, y: 540 };
const HIDE = [[330, 205], [620, 300], [1300, 300], [1590, 205], [300, 800], [600, 690], [1320, 690], [1620, 800], [960, 300], [960, 800], [450, 440], [1470, 440], [420, 620], [1500, 620], [740, 170], [1180, 170], [760, 885], [1160, 885], [240, 330], [1680, 330], [700, 480], [1220, 600]].map(([x, y]) => ({ x, y }));
const KINDS = [['horns', '#ff7f6b'], ['ears', '#7fd6ff'], ['spikes', '#9be36b'], ['legs', '#c79bff'], ['tall', '#ffb84d'], ['wings', '#ff9bd2'], ['drop', '#5fe0c0'], ['curls', '#ffe36b']];

// ---------- monsters ----------
// new hiding places are out of everyone's light, so a flashlight left lying around finds very little
const free = (S, far) => { const l = HIDE.filter((h) => !S.mons.some((m) => m.st !== 'go' && dist(m.to || m, h) < 90) && (!far || dist(h, far) > 420)), dark = l.filter((h) => !Kit.list().some((p) => dist(p, h) < 240 || inBeam(p, h, .2))); return any(dark.length ? dark : l.length ? l : HIDE); };
function add(S, kind, single, h = free(S)) { const m = { kind, x: h.x, y: h.y, st: 'hide', lit: 0, by: null, open: 0, single, blink: rnd(0, 6), hop: rnd(0, 6), boop: 0, z: 0, seen: 0 }; S.mons.push(m); return m; }
function fill(S) { const n = FIELD[Math.max(1, Kit.list().length) - 1]; while (S.mons.filter((m) => m.st !== 'go').length < n) { const have = S.mons.filter((m) => m.st !== 'go').map((m) => m.kind), k = any(KINDS.map((_, i) => i).filter((i) => have.filter((q) => q === i).length < 2)) ?? 0; add(S, k); add(S, k); } }
function goHome(S, m, p) { if (m.st === 'go') return; m.st = 'go'; m.open = 0; m.to = null; S.home++; for (const q of S.mons) if (q !== m && q.kind === m.kind && q.st !== 'go') { q.single = !S.mons.some((o) => o !== q && o !== m && o.kind === q.kind && o.st !== 'go'); break; } giggle(m.kind); Kit.puff(m.x, m.y, [KINDS[m.kind][1], '#fff6df'], 14); if (p) Kit.did(p, 'home'); if (S.home % S.per === 0) tune([523, 659, 784, 1047], .1, .5); }
function scoot(S, m) { m.to = free(S, m); m.lit = 0; giggle(m.kind + 3); }
// a level 3 player looks for the monster on their wanted poster
function want(S, p) { const kinds = [...new Set(S.mons.filter((m) => m.st === 'hide').map((m) => m.kind))], used = Object.entries(S.want).filter(([k]) => k !== p.k).map(([, v]) => v), l = kinds.filter((k) => !used.includes(k)); if (!kinds.includes(S.want[p.k])) S.want[p.k] = any(l.length ? l : kinds) ?? 0; return S.want[p.k]; }
// a beam has held a monster long enough
function found(S, m, p) { m.lit = 0; m.seen = S.t;
 // someone at level 2 who hasn't managed a pair for a while gets the next monster without its friend
 if (p.level === 1 || m.single || (p.level === 2 && p.stuck > LONG)) { if (p.level !== 3 || m.kind === want(S, p)) return goHome(S, m, p); }
 if (p.level === 3) { if (m.kind === want(S, p)) return goHome(S, m, p); Kit.say('notme'); note(300, 0, .2, .08, 'triangle', 240); return scoot(S, m); }
 const twin = S.mons.find((q) => q !== m && q.kind === m.kind && q.open > 0 && q.st === 'hide');
 if (twin) { goHome(S, m, p); goHome(S, twin, p); tune([659, 880, 1175], .08, .4); return; }
 if (!m.open) { note(500 + m.kind * 45, 0, .3, .1, 'triangle'); if (!S.told) { S.told = 1; Kit.say('pair'); } } m.open = OPEN; m.by = p.k; }
const inBeam = (p, m, pad = 0) => { const d = dist(p, m); return p.on && (d < 105 || (d < BEAM.far[p.level - 1] && Math.abs(turn(Math.atan2(m.x - p.x, p.y - m.y), p.a)) < BEAM.half[p.level - 1] + pad + 30 / d)); };

const START = { find1: 'find1', shy: 'shy', find2: 'more', party: 'party' };
function act(S, a) { S.act = a; S.at = 0; Kit.event(a); if (a !== 'find1') Kit.say(START[a], true);
 if (a === 'shy') { S.big = { x: BOX.x, y: BOX.y, warm: 0, out: 0, laugh: 0 }; rush(160, 1.2, .25); note(90, 0, 1.2, .15, 'sine', 60); }
 if (a === 'party') { tune([523, 659, 784, 659, 784, 1047], .13, .4); S.mons = S.mons.filter((m) => m.st === 'go'); const n = Math.min(16, Math.max(8, S.home)); S.crowd = Array.from({ length: n }, (_, i) => ({ kind: i % KINDS.length, i, n, jump: 0 })); } }

const game = {
 id: 'flashlight-monsters', name: 'Flashlight Monsters', turns: true,
 blurb: 'Silly monsters are hiding in the dark. Shine your light on them!',
 fresh() { const S = { act: 'find1', at: 0, home: 0, per: 5, mons: [], want: {}, shake: 0, beat: 0, crowd: [] }; S.per = 2 + Kit.list().length * 3; fill(S);
  // a level 1 player's first monster waits right in front of them
  for (const p of Kit.list()) if (p.level === 1) { const q = loc(p.k, rnd(-70, 70), -330), m = near(S.mons.filter((m) => !m.mine), q); if (m) { m.x = q.x; m.y = q.y; m.mine = true; } }
  return S; },
 step(S, dt) { const P = Kit.active(); S.at += dt; S.shake = Math.max(0, S.shake - dt); S.glow = {};
  for (const m of S.mons) { m.blink += dt; m.hop += dt * (m.st === 'go' ? 14 : m.lit > 0 ? 16 : 3); m.open = Math.max(0, m.open - dt);
   if (m.st === 'go') { const d = dist(m, BOX), v = Math.min(1, 560 * dt / (d || 1)); m.x += (BOX.x - m.x) * v; m.y += (BOX.y - m.y) * v; if (d < 40) { m.gone = true; S.pop = .3; note(880, 0, .12, .08); } }
   else if (m.to) { const d = dist(m, m.to), v = Math.min(1, 420 * dt / (d || 1)); m.x += (m.to.x - m.x) * v; m.y += (m.to.y - m.y) * v; if (d < 8) m.to = null; } }
  S.mons = S.mons.filter((m) => !m.gone); S.pop = Math.max(0, (S.pop || 0) - dt);
  S.mons.forEach((m) => { m.age = (m.age || 0) + dt; });
  for (const p of P) p.doing = S.act.replace(/\d/, '');
  if (S.act === 'find1' || S.act === 'find2') { fill(S);
   for (const m of S.mons) { if (m.st !== 'hide' || m.to || m.age < .8) continue; const by = P.filter((p) => inBeam(p, m)).sort((a, b) => (m.last === a.k ? -1 : m.last === b.k ? 1 : dist(a, m) - dist(b, m)))[0];
    // an open monster stays open while someone keeps a light on it
    if (m.open > 0) { if (by && m.single && by.level < 3) { goHome(S, m, by); continue; }   // someone else already took its friend home
     if (by && by.level === 2 && m.by === by.k) { m.open = Math.max(m.open, 3); continue; } if (by && by.level === 2 && S.mons.some((q) => q !== m && q.kind === m.kind && q.open > 0)) { found(S, m, by); continue; } }
    if (by) { if (m.last !== by.k) { m.last = by.k; m.lit *= .5; } const was = m.lit; m.lit += dt / BEAM.need[by.level - 1]; if (was < .1 && m.lit >= .1) note(700 + m.kind * 50, 0, .08, .05, 'triangle'); if (m.lit >= 1) found(S, m, by); } else m.lit = Math.max(0, m.lit - dt * .7); }
   for (const p of P) if (p.level === 3) want(S, p);
   if (S.at > NIGHT[S.act]) act(S, S.act === 'find1' ? 'shy' : 'party'); }
  else if (S.act === 'shy') { const b = S.big, on = P.filter((p) => inBeam(p, b, .12)); for (const p of on) { S.glow[p.k] = 1; if (!S.lit?.[p.k]) { (S.lit ??= {})[p.k] = 1; note(440 + Object.keys(S.lit).length * 80, 0, .3); Kit.did(p, 'lit the shy one'); } }
   const need = Math.max(1, P.length - Math.max(0, Math.floor((S.at - 14) / 4)));   // after a while it needs fewer lights, so nobody can hold it up
   if (!b.laugh) { b.warm = clamp(b.warm + dt * (on.length >= need ? .33 : on.length ? .025 : -.05), 0, 1); if (b.warm >= 1 || S.at > NIGHT.shy - 4) { b.laugh = .01; S.shake = .8; for (let i = 0; i < 4; i++) setTimeout(() => giggle(-4 + i), i * 260); Kit.puff(b.x, b.y, ['#ffd977', '#fff6df', '#ff9bd2'], 40, { v: 700, r: 20, d: 1.2 }); Kit.say('laugh', true); } }
   else { b.laugh += dt; if (b.laugh > 3.6) { S.big = null; S.home++; act(S, 'find2'); } } }
  else { S.beat += dt; for (const c of S.crowd) c.jump = Math.max(0, c.jump - dt * 2); if (Math.floor(S.beat / .42) !== Math.floor((S.beat - dt) / .42)) { const n = Math.floor(S.beat / .42); note([262, 330, 392, 330, 349, 440, 392, 330][n % 8] * (n % 16 > 7 ? 1.5 : 1), 0, .25, .1, 'triangle'); note(n % 2 ? 196 : 131, 0, .2, .1); rush(n % 2 ? 5000 : 200, .06, .06); }
   if (S.at > NIGHT.party) Kit.finish('Goodnight, monsters!', `${S.home} monsters found their way home to the toy box.`); } },
 tap(S, f) { const c = S.act === 'party' && near(S.crowd.map((c) => ({ ...spot(S, c), c })), f); if (c && dist(c, f) < 90) { c.c.jump = 1; giggle(c.c.kind); Kit.puff(c.x, c.y, KINDS[c.c.kind][1], 10); return; } const m = S.mons.find((m) => m.st === 'hide' && dist(m, f) < 70); if (m) { giggle(m.kind); m.boop = 1; } },
 // where a player should look next: used by the hints and by the simulated players
 need(S, p) { if (S.act === 'shy') return S.big && !S.big.laugh && !inBeam(p, S.big) ? { ...BOX, aim: true, r: 150 } : null; if (!S.act.startsWith('find')) return null; const l = S.mons.filter((m) => m.st === 'hide' && !m.to); let m;
  if (p.level === 2) { const o = l.find((m) => m.open > 0 && m.by === p.k); m = o ? l.find((q) => q !== o && q.kind === o.kind) || near(l.filter((q) => q !== o), p) : near(l, p); } else if (p.level === 3) m = near(l.filter((m) => m.kind === want(S, p)), p); else m = p.aim && l.includes(p.aim) ? p.aim : (p.aim = near(l.filter((m) => !Kit.active().some((q) => q !== p && q.rest < 5 && q.aim === m)), p));
  return m ? { x: m.x, y: m.y, aim: true, m } : null; },
 result: (S) => ({ home: S.home }),
 init() { this.bg = Kit.paint(W, H, room); this.night = document.createElement('canvas'); this.night.width = 480; this.night.height = 270; },
 draw(S) { const g = Kit.g, on = Kit.phase === 'play', C = Kit.clock; g.drawImage(this.bg, 0, 0, W, H); toybox(S);
  for (const m of S.mons) monster(m.kind, m.x, m.y, S, m);
  if (S.big) shy(S.big, S);
  if (S.act === 'party') for (const c of S.crowd) { const q = spot(S, c); monster(c.kind, q.x, q.y, S, { hop: S.beat * 7.5 + c.i, st: 'dance', lit: 1, z: c.jump * .4, open: 0 }); }
  // the dark, with holes where the lights shine
  const n = this.night, d = n.getContext('2d'), q = n.width / W, dark = S.act === 'party' ? Math.max(.35, NIGHTDARK - S.at * .8) : on ? Math.min(NIGHTDARK, .5 + S.t * .4) : Kit.phase === 'lobby' ? .55 : .8;
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, n.width, n.height); d.fillStyle = `rgba(13,9,38,${dark})`; d.fillRect(0, 0, n.width, n.height); d.globalCompositeOperation = 'destination-out';
  const soft = (x, y, r, a) => { const e = d.createRadialGradient(x * q, y * q, 0, x * q, y * q, r * q); e.addColorStop(0, `rgba(0,0,0,${a})`); e.addColorStop(.6, `rgba(0,0,0,${a * .7})`); e.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = e; d.beginPath(); d.arc(x * q, y * q, r * q, 0, TAU); d.fill(); };
  const lights = on ? Kit.active() : Kit.phase === 'menu' ? [{ x: 330, y: 900, a: .75 + Math.sin(C * .5) * .3, level: 1, look: { col: '#ffd977' } }, { x: 1590, y: 900, a: -.75 + Math.sin(C * .4) * .3, level: 1, look: { col: '#ff9bd2' } }] : [];
  soft(BOX.x, BOX.y, 170, .55); for (const m of S.mons) if (m.open > 0) soft(m.x, m.y, 120, Math.min(.8, m.open * .5)); else if (m.st === 'go') soft(m.x, m.y, 110, .8); if (S.big) soft(S.big.x, S.big.y, 330, S.big.laugh ? .95 : S.big.warm * .7);
  for (const p of lights) { const a = S.act === 'party' ? p.a + Math.sin(C * 2 + p.x) * .5 : p.a, h = BEAM.half[p.level - 1], far = BEAM.far[p.level - 1] + 60, e = d.createRadialGradient(p.x * q, p.y * q, 0, p.x * q, p.y * q, far * q); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(.72, 'rgba(0,0,0,.92)'); e.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = e; for (const w of [1.12, 1]) { d.globalAlpha = w > 1 ? .5 : 1; d.beginPath(); d.moveTo(p.x * q, p.y * q); d.arc(p.x * q, p.y * q, far * q, a - Math.PI / 2 - h * w, a - Math.PI / 2 + h * w); d.fill(); } d.globalAlpha = 1; soft(p.x, p.y, 150, .85); }
  g.imageSmoothingEnabled = true; g.drawImage(n, 0, 0, W, H);
  // light in each player's color
  for (const p of lights) { const a = S.act === 'party' ? p.a + Math.sin(C * 2 + p.x) * .5 : p.a, h = BEAM.half[p.level - 1], far = BEAM.far[p.level - 1], e = g.createRadialGradient(p.x, p.y, 40, p.x, p.y, far); e.addColorStop(0, p.look.col + (S.act === 'party' ? '99' : '55')); e.addColorStop(1, p.look.col + '00'); g.fillStyle = e; g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, far, a - Math.PI / 2 - h, a - Math.PI / 2 + h); g.fill(); }
  // eyes blinking in the dark show where to look, but not who it is
  if (S.act !== 'party') for (const m of S.mons) { if (m.st !== 'hide' || m.open > 0) continue; const wanted = Kit.active().some((p) => p.level === 1 && p.aim === m), u = m.blink % 6, show = wanted ? 1 : u < 2.6 ? Math.min(1, u * 3, (2.6 - u) * 3) : 0, lit = lights.some((p) => inBeam({ on: true, ...p }, m)); if (!show || lit) continue; const s = wanted ? 1.35 + (calm ? 0 : Math.sin(C * 5) * .12) : 1, sh = m.blink % 3.1 < .14 ? .1 : 1; g.globalAlpha = show; for (const e of [-19, 19]) { ell(m.x + e * s, m.y - 8, 14 * s, 17 * s * sh, '#fff7c9'); ell(m.x + e * s + Math.sin(C + m.hop) * 4, m.y - 8, 6 * s, 9 * s * sh, '#1a1230'); } g.globalAlpha = 1; }
  if (S.big && !S.big.laugh) for (const e of [-70, 70]) { ell(S.big.x + e, S.big.y - 60, 46, S.big.warm > .5 || C % 4 > .2 ? 54 : 6, '#fff7c9'); ell(S.big.x + e + Math.sin(C) * 14, S.big.y - 54, 20, 27, '#1a1230'); }
  if (on) for (const p of Kit.list()) { Kit.real.on && Kit.glow(p, 92); if (p.level === 3 && S.act.startsWith('find')) poster(S, p); if (S.act === 'shy' && !S.big?.laugh) { const i = Kit.list().indexOf(p), n2 = Kit.list().length; ring(BOX.x, BOX.y, 235, S.glow?.[p.k] ? p.look.col : p.look.col + '44', S.glow?.[p.k] ? 26 : 10, i / n2 * TAU + .06, (i + 1) / n2 * TAU - .06); } }
  // the first few seconds: a ghost of each piece turns from side to side
  if (on && S.act === 'find1' && !calm) for (const p of Kit.active()) if (S.t < 14 && !p.n) { const t = this.need(S, p); if (t) { const goal = turn(Math.atan2(t.x - p.x, p.y - t.y), p.a), u = Math.min(1, C * .7 % 1.5), a = p.a + goal * u; const x = p.x + Math.sin(a) * 125, y = p.y - Math.cos(a) * 125; Kit.hand(x, y, Kit.SEATS[p.k].r, 1, p.look.col, .95); } } },
};
// ---------- pictures ----------
const spot = (S, c) => { const r = c.i % 2 ? 1 : .68, a = c.i / c.n * TAU + S.beat * .35 * (c.i % 2 ? 1 : -1); return { x: BOX.x + Math.cos(a) * 520 * r, y: BOX.y + Math.sin(a) * 310 * r - Math.abs(Math.sin(S.beat * 7.5 + c.i)) * (calm ? 0 : 26) - c.jump * 60 }; };
function body(kind, c, dk) { const [k] = KINDS[kind]; if (k === 'horns') { poly([[-40, -30], [-52, -76], [-16, -48]], dk); poly([[40, -30], [52, -76], [16, -48]], dk); ell(0, 0, 54, 52, c); } else if (k === 'ears') { ell(-24, -66, 14, 38, c, -.15); ell(24, -66, 14, 38, c, .15); ell(0, 4, 50, 48, c); } else if (k === 'spikes') star(0, 0, 74, c, 0), ell(0, 0, 46, 46, c); else if (k === 'legs') { for (let i = -2; i < 3; i++) ell(i * 21, 44, 11, 24, dk, -i * .15); ell(0, -4, 54, 46, c); } else if (k === 'tall') { rr(-34, -78, 68, 132, 34, c); line([[0, -78], [0, -100]], dk, 7); ell(0, -104, 11, 11, dk); } else if (k === 'wings') { poly([[-34, 0], [-98, -40], [-84, -4], [-96, 26], [-34, 26]], dk); poly([[34, 0], [98, -40], [84, -4], [96, 26], [34, 26]], dk); ell(0, 0, 44, 48, c); } else if (k === 'drop') { poly([[0, -92], [44, -10], [-44, -10]], c); ell(0, 8, 50, 46, c); } else { for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; ell(Math.cos(a) * 46, Math.sin(a) * 42 - 8, 21, 21, dk); } ell(0, 6, 52, 48, c); } }
const shade = { '#ff7f6b': '#d9543f', '#7fd6ff': '#4aa9db', '#9be36b': '#68b53a', '#c79bff': '#9566d8', '#ffb84d': '#d98a1c', '#ff9bd2': '#d9639f', '#5fe0c0': '#32b092', '#ffe36b': '#d6b22c' };
function monster(kind, x, y, S, m) { const c = KINDS[kind][1], j = calm ? 0 : m.lit > 0 || m.st === 'dance' ? Math.sin(m.hop) * .09 : 0, home = m.st === 'go' ? clamp(dist(m, BOX) / 200, .3, 1) : 1; at(x, y + (m.st === 'go' ? -Math.abs(Math.sin(m.hop * .6)) * 30 : 0), j, home * (1 + (m.z || 0) + (m.lit || 0) * .12), () => { ell(0, 56, 44, 10, '#0003'); body(kind, c, shade[c]); const happy = m.lit > .35 || m.open > 0 || m.st === 'go' || m.st === 'dance'; for (const e of [-17, 17]) { ell(e, -8, 14, 16, '#fff'); ell(e, -6, 6, 8, '#1a1230'); } if (happy) { Kit.g.fillStyle = '#5a1f3a'; Kit.g.beginPath(); Kit.g.arc(0, 14, 17, 0, Math.PI); Kit.g.fill(); rr(-7, 14, 9, 7, 2, '#fff'); } else ell(0, 20, 5, 5, '#1a1230'); });
 // half of a pair is still looking for its friend
 if (m.open > 0) { ell(x + 62, y - 74, 46, 46, '#fff6df'); ell(x + 34, y - 36, 9, 9, '#fff6df'); at(x + 62, y - 68, 0, .5, () => body(kind, c, shade[c])); ring(x + 62, y - 74, 46, '#ff5f8f', 7, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, m.open / OPEN)); } }
function shy(b, S) { const w = b.laugh ? 1 : .55 + b.warm * .45, hop = b.laugh && !calm ? Math.abs(Math.sin(b.laugh * 9)) * 30 : 0; at(b.x, b.y - hop, b.laugh && !calm ? Math.sin(b.laugh * 14) * .06 : 0, w * (b.laugh > 3 ? Math.max(.1, (3.6 - b.laugh) / .6) : 1), () => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ell(Math.cos(a) * 170, Math.sin(a) * 160, 52, 52, '#8a6bff'); } ell(0, 0, 185, 175, '#9b80ff'); ell(0, 70, 110, 90, '#c5b5ff'); for (const e of [-70, 70]) { ell(e, -60, 46, 54, '#fff'); ell(e, -50, 20, 27, '#1a1230'); ell(e * 1.5, 0, 24, 15, '#ff9bd2'); } if (b.laugh) { Kit.g.fillStyle = '#5a1f3a'; Kit.g.beginPath(); Kit.g.arc(0, 22, 62, 0, Math.PI); Kit.g.fill(); ell(0, 68, 28, 14, '#ff7f9b'); } else for (const e of [-1, 1]) ell(e * 34, 40, 34, 26, '#8a6bff', e * .3); }); }
// what a level 3 player is looking for: just its shape
function poster(S, p) { const q = loc(p.k, 190, 6), r = Kit.SEATS[p.k].r * Math.PI / 180; at(q.x, q.y, r, 1, () => { rr(-62, -72, 124, 140, 14, '#f2dfae'); rr(-62, -72, 124, 20, 8, p.look.col); at(0, 12, 0, .72, () => body(S.want[p.k] ?? 0, '#2a2040', '#2a2040')); Kit.token(p.look, 58, -68, 0, .42); }); }
function toybox(S) { const z = 1 + (S.pop || 0) * .4; at(BOX.x, BOX.y, 0, z, () => { ell(0, 78, 135, 26, '#0004'); rr(-120, -40, 240, 118, 18, '#c8553d'); rr(-120, -40, 240, 26, 12, '#e8755a'); rr(-108, -88, 216, 54, 20, '#3a1f3a'); rr(-126, -104, 252, 30, 14, '#e8755a'); const n = S.home / S.per; for (let i = 0; i < 5; i++) star(-84 + i * 42, 34, 19, i < Math.floor(n % 5.001) || n >= 5 ? '#ffd977' : '#8f3a2a'); }); }
function room(g) { g.fillStyle = '#8d6a52'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 72) { g.fillStyle = y / 72 % 2 ? '#86634c' : '#927058'; g.fillRect(0, y, W, 70); for (let x = (y / 72 % 3) * 210; x < W; x += 630) { g.fillStyle = '#76553f'; g.fillRect(x, y, 4, 70); } }
 ell(960, 540, 640, 380, '#4f7fa8'); ell(960, 540, 590, 340, '#6fa3cc'); ell(960, 540, 420, 235, '#4f7fa8'); ell(960, 540, 380, 205, '#7fb4dc'); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; star(960 + Math.cos(a) * 505, 540 + Math.sin(a) * 288, 20, '#ffe9a8', a); }
 // things to hide beside
 const block = (x, y, c, s, r) => at(x, y, r, 1, () => { rr(-34, -34, 68, 68, 10, c); rr(-24, -24, 48, 48, 6, '#ffffff33'); star(0, 0, 18, s); }); block(250, 130, '#e8604f', '#fff', .3); block(330, 100, '#58b368', '#fff', -.2); block(1700, 930, '#4f8fe8', '#fff', .2); block(1610, 960, '#f2b43c', '#fff', -.3);
 at(1690, 170, .3, 1, () => { ell(0, 0, 82, 82, '#ff6f61'); for (let i = 0; i < 3; i++) { g.fillStyle = '#fff6df'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 82, i * 2.09, i * 2.09 + 1.04); g.fill(); } ell(0, 0, 18, 18, '#4f8fe8'); });
 at(215, 945, -.4, 1, () => { rr(-95, -60, 190, 120, 40, '#b7a5e8'); rr(-75, -42, 150, 84, 30, '#cbbcf2'); }); at(700, 120, .5, 1, () => { rr(-60, -24, 120, 48, 22, '#ef8fb0'); rr(-60, 34, 120, 48, 22, '#ef8fb0', .15); }); at(1200, 960, 0, 1, () => { rr(-70, -34, 140, 72, 8, '#3f9b8f'); rr(-62, -28, 60, 58, 4, '#fff6df'); rr(4, -28, 60, 58, 4, '#fff6df'); line([[-50, -10], [-14, -10]], '#b9ad95', 5); line([[-50, 8], [-14, 8]], '#b9ad95', 5); });
 line([[1240, 96], [1330, 130], [1420, 92], [1500, 126]], '#e8b04f', 16); at(1520, 120, .2, 1, () => { rr(-44, -28, 88, 56, 14, '#e8b04f'); ell(-24, 32, 15, 15, '#4d3a2a'); ell(24, 32, 15, 15, '#4d3a2a'); }); at(690, 955, 0, 1, () => { ell(0, 0, 58, 50, '#a8703f'); ell(-44, -38, 20, 20, '#a8703f'); ell(44, -38, 20, 20, '#a8703f'); ell(0, 14, 26, 20, '#e2bd90'); ell(-20, -10, 6, 7, '#2a1c14'); ell(20, -10, 6, 7, '#2a1c14'); ell(0, 6, 8, 6, '#2a1c14'); }); }
Kit.start(game);
}
