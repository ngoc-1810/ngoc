// One match. The server owns the only real copy; browsers just draw what view() sends them.
import {
  N, setSize, sizeFor, TICK, SPEED, POP_MAX, QUEUE_MAX, CARRY, CARGO, NUP, COOLDOWN, HOLD, WILD, GOODS, MODES, WAVES, WAVE_FIRST, WAVE_GAP, WAVE_SIZE, UNITS, BUILDINGS, TECHS, RES,
  bag, stats, item, price, refuse, shoreFits, reveal,
} from './rules.js';
import { think, raid } from './ai.js';

const STANCES = new Set(['active','hold','passive']);
const TOUCH = 0.8; // how close hands and clubs must be, in tiles
const SPEAR = 3; // how far villagers throw spears when hunting
// Half of the room a unit takes; people take 0.28.
const BIG = { cavalry: 0.42, scout: 0.42, horsebow: 0.42, chariot: 0.5, chariotbow: 0.5, elephant: 0.6, wildelephant: 0.5, catapult: 0.5, ballista: 0.45, artifact: 0.4, fishboat: 0.6, tradeboat: 0.7, transport: 0.8, galley: 0.7, fireship: 0.7, catship: 0.8 };
const WORK = { tree: 2, gold: 3, stone: 3, berry: 4, farm: 4, meat: 4, fish: 4 }; // animation sent to browsers; 0 idle, 1 walk, 5 build, 6 fight

const afloat = u => !!UNITS[u.t]?.sea;
const idx = (x, y) => Math.floor(y) * N + Math.floor(x);
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
// Distance from a point to the edge of a square thing (units have w = 0).
const gap = (px, py, e) => Math.hypot(Math.max(e.x - px, 0, px - e.x - e.w), Math.max(e.y - py, 0, py - e.y - e.w));

function nearest(list, x, y, ok, max = Infinity) {
  let best = null;
  for (const e of list) {
    const d = gap(x, y, e);
    if (d <= max && ok(e)) { best = e; max = d; }
  }
  return best;
}

// Binary min-heap of tile numbers.
class Heap {
  a = [];
  push(i, cost) {
    const a = this.a;
    let k = a.push([cost, i]) - 1;
    for (let up; k && a[up = (k - 1) >> 1][0] > a[k][0]; k = up) [a[up], a[k]] = [a[k], a[up]];
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let k = 0, c; (c = 2 * k + 1) < a.length; k = c) {
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++;
        if (a[k][0] <= a[c][0]) break;
        [a[k], a[c]] = [a[c], a[k]];
      }
    }
    return top[1];
  }
}

export class Game {
  // A whole match as bytes. Only for files this server wrote itself.
  save() { return structuredClone({ ...this }); }
  static load(data) { return Object.assign(Object.create(Game.prototype), structuredClone(data)); }

  // players: [{ name, civ, team, ai }], ai: level 0-2 for a computer player.
  constructor({ players = [{}, {}], mode = 'normal', map = 'land', age = 0, dot = WAVES.length, seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
    this.setup = { players: players.map((p, i) => ({ name: 'Người ' + (i + 1), civ: '', team: i, ...p })), mode, map, age, dot, seed };
    if (mode === 'waves') { // máy đứng khác đội với mọi người chơi là giặc. Giặc chung một phe, bên giữ làng cũng chung một phe
      const sides = new Set(this.setup.players.filter(p => !(p.ai >= 0)).map(p => p.team)), foes = this.setup.players.filter(p => p.ai >= 0 && !sides.has(p.team));
      for (const p of foes) Object.assign(p, { horde: true, team: foes[0].team, name: 'Giặc' });
      const lang = this.setup.players.filter(p => !p.horde);
      for (const p of lang) p.team = lang[0].team;
    }
    this.size = sizeFor(players.length, map);
    this.seed = seed;
    setSize(this.size);
    do this.deal(); while (!this.linked());
    this.look();
  }

  // Random numbers come from the seed only, so a match can be played again from its orders.
  rand() {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  }
  rnd(n) { return Math.floor(this.rand() * n); }

  // ---------- map ----------

  deal() {
    const { players, mode, map, age } = this.setup, n = players.length, mid = (N - 1) / 2, rnd = k => this.rnd(k);
    this.nextId = 1;
    this.units = new Map();
    this.blds = new Map();
    this.res = new Map();
    this.grid = new Int32Array(N * N); // id of the building or resource on each tile, 0 = empty
    this.water = new Uint8Array(N * N);
    this.wall = new Uint8Array(N * N); // 1 = nobody can walk here
    this.reef = new Uint8Array(N * N).fill(1); // 1 = no ship can sail here
    this.events = [];
    this.tick = 0;
    this.winner = null; // winning team
    this.relicTeam = null; // team holding every artifact, since tick relicAt
    this.relicAt = 0;
    this.wave = 0; // đợt giặc đã tới, chỉ dùng cho Thủ thành
    this.players = players.map(({ civ, team, horde }) => ({
      ...MODES[mode].stock, age, team, pop: 0, cap: 0, out: false, kills: 0, lost: 0, got: 0, horde, gieo: true, chuong: false,
      tech: new Set(civ ? [civ] : []), stats: new Map(), mind: {},
      vis: new Uint8Array(N * N), seen: new Uint8Array(N * N), known: new Map(),
    }));

    // Everything is placed once for each player, turned around the middle of the map, so all sides are equal.
    const spin = (x, y, i, c = mid) => {
      const a = (i * 2 * Math.PI) / n, cos = Math.cos(a), sin = Math.sin(a);
      return [c + (x - c) * cos - (y - c) * sin, c + (x - c) * sin + (y - c) * cos];
    };
    const tile = (x, y, i) => spin(x, y, i).map(Math.round);
    const far = N / 2 - 12, turn = this.rand() * 2 * Math.PI;
    const cx = Math.round(N / 2 + far * Math.cos(turn)), cy = Math.round(N / 2 + far * Math.sin(turn));
    const homes = players.map((_, i) => tile(cx, cy, i));
    const home = (x, y) => Math.min(...homes.map(([a, b]) => Math.hypot(x - a, y - b)));
    // Hồ rải rác: vài hồ tròn, tránh xa nhà để đường bộ vẫn nối các bên.
    const lakes = [];
    for (let k = 0; map === 'lakes' && k < 60 && lakes.length < 3 + n; k++) {
      const a = 8 + this.rand() * (N - 16), b = 8 + this.rand() * (N - 16), r = 3 + this.rand() * 4;
      if (home(a, b) > r + 14 && lakes.every(([c, d, s]) => Math.hypot(a - c, b - d) > r + s + 6)) lakes.push([a, b, r]);
    }
    const sea = (x, y) => {
      const d = Math.hypot(x - mid, y - mid), wave = Math.cos(Math.atan2(y - mid, x - mid) * n * 2 - turn * n * 2);
      if (map === 'coast') return d < far - 13 + wave * 1.5;
      if (map === 'lakes') return lakes.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + wave * .8);
      return map === 'islands' && home(x, y) > 15 + wave && d > Math.min(11, far - 21) + wave;
    };
    for (let i = 0; i < N * N; i++) if (sea(i % N, Math.floor(i / N))) { this.water[i] = this.wall[i] = 1; this.reef[i] = 0; }

    const clump = (t, x, y, k) => {
      const edge = [[Math.round(x), Math.round(y)]];
      while (k && edge.length) {
        const [a, b] = edge.splice(rnd(edge.length), 1)[0];
        if (a < 1 || b < 1 || a > N - 2 || b > N - 2 || this.grid[idx(a, b)] || home(a, b) < 5 || !!this.water[idx(a, b)] !== (t === 'fish')) continue;
        for (let i = 0; i < n; i++) {
          const [u, v] = tile(a, b, i);
          if (u < 1 || v < 1 || u > N - 2 || v > N - 2 || this.grid[idx(u, v)] || !!this.water[idx(u, v)] !== (t === 'fish')) continue;
          const r = { id: this.nextId++, t, x: u, y: v, w: 1, n: RES[t].n };
          this.res.set(r.id, r);
          this.grid[idx(u, v)] = r.id;
          if (t !== 'fish') this.wall[idx(u, v)] = 1;
        }
        k--;
        edge.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
    };
    const start = this.rand() * 2 * Math.PI;
    [['berry', 7, 8], ['tree', 10, 30], ['gold', 9, 5], ['stone', 9, 4], ['tree', 10, 30]].forEach(([t, r, n], i) => {
      const a = start + (i * 2 * Math.PI) / 5;
      clump(t, cx + r * Math.cos(a), cy + r * Math.sin(a), n);
      clump('tree', cx + 6 * Math.cos(a + 0.6), cy + 6 * Math.sin(a + 0.6), 1);
    });
    // More of everything in between, on land or in the water, away from the homes.
    const spot = (wet, near, most, round) => {
      for (let i = 0; i < 4000; i++) {
        const x = rnd(N - 4) + 2, y = rnd(N - 4) + 2, d = home(x, y);
        if (d >= near && d <= most && !!this.water[idx(x, y)] === wet && !this.grid[idx(x, y)] && (!round || Math.hypot(x - mid, y - mid) < N / 2 - 3)) return [x, y];
      }
      return null;
    };
    const more = Math.max(1, Math.round((N / 72) ** 2 * (2 / n))), near = map === 'islands' ? 8 : 15;
    for (let k = 0; k < more; k++)
      for (const [t, c] of [['gold', 5], ['stone', 4], ['berry', 8], ...Array(map === 'land' ? 9 : 5).fill(['tree', 40]), ...Array(5).fill(['fish', 3])]) {
        const at = spot(t === 'fish', t === 'fish' ? 5 : near, 999, t !== 'tree');
        if (at) clump(t, ...at, c);
      }

    this.camps = homes; // chỗ giặc kéo ra trong Thủ thành
    homes.forEach(([x, y], o) => {
      const tc = this.raise(o, 'tc', x - 1, y - 1);
      tc.p = 1;
      tc.hp = this.st(o, 'tc').hp;
      if (mode === 'outpost') {
        // The four tiles to the west are inside the clear starting area.
        const house = this.raise(o, 'house', x - 4, y - 1);
        house.p = 1;
        house.hp = this.st(o, 'house').hp;
        ['clubman', 'clubman', 'bowman', 'scout'].forEach((type, i) => this.spawn(o, type, tc, i + 3));
      }
      if (this.players[o].horde) return;
      if (mode === 'waves') {
        for (const [t, a, b] of [['house', x - 4, y - 1], ['house', x - 1, y + 3], ['tower', x + 3, y - 1]]) {
          const b1 = this.raise(o, t, a, b);
          b1.p = 1;
          b1.hp = this.st(o, t).hp;
        }
        ['clubman', 'clubman', 'clubman', 'bowman', 'villager', 'villager', 'villager'].forEach((type, i) => this.spawn(o, type, tc, i + 3));
      }
      for (let i = 0; i < 3; i++) this.spawn(o, 'villager', tc, i);
    });
    // Herds near the homes, dangerous animals and artifacts further out.
    for (const [t, c, from, to] of [['gazelle', 4, 8, 13], ['gazelle', 4, near, 99], ['wildelephant', 1, map === 'islands' ? 9 : 13, 20], ['lion', 1, 16, 99], ['lion', 1, 16, 99], ['artifact', 1, near, 99]]) {
      const at = spot(false, from, to, true);
      for (let i = 0; i < c && at; i++) {
        const [a, b] = this.beside({ x: at[0], y: at[1], w: 1 }, i);
        for (let j = 0; j < n; j++) {
          const [x, y] = spin(a, b, j, N / 2);
          if (this.open(x, y)) this.born(WILD, t, x, y);
        }
      }
    }
  }

  // Can all sides reach each other on foot? On islands they never can.
  linked() {
    if (this.setup.map === 'islands') return true;
    const tcs = [...this.blds.values()], u = this.units.values().next().value;
    return tcs.every(b => { const end = this.findPath(u, b, TOUCH).at(-1) || [u.x, u.y]; return gap(...end, b) <= TOUCH; });
  }

  // ---------- things ----------

  get(id) { return this.units.get(id) || this.blds.get(id) || this.res.get(id); }
  open(x, y, sea) { return inside(x, y) && !(sea ? this.reef : this.wall)[idx(x, y)]; }
  allied(a, b) { return a === b || (a !== WILD && b !== WILD && this.players[a].team === this.players[b].team); }

  fill(b, id) {
    for (let y = b.y; y < b.y + b.w; y++)
      for (let x = b.x; x < b.x + b.w; x++) {
        const i = idx(x, y);
        this.grid[i] = id;
        this.wall[i] = this.water[i] || (id && b.t !== 'farm') ? 1 : 0;
        this.reef[i] = !this.water[i] || (id && b.t !== 'fish') ? 1 : 0;
      }
  }

  raise(o, t, x, y) {
    const b = { id: this.nextId++, o, t, x, y, w: BUILDINGS[t].w, hp: 1, p: 0, queue: [], qt: 0, cd: 0 };
    if (t === 'farm') b.n = this.st(o, 'farmFood').v;
    this.blds.set(b.id, b);
    this.fill(b, b.id);
    if (t !== 'farm') for (const u of this.units.values()) if (gap(u.x, u.y, b) === 0) [u.x, u.y] = this.beside(b, 0, afloat(u));
    return b;
  }

  // Open tiles around a building, front side first.
  beside(b, skip = 0, sea = false) {
    for (let r = 1; r < N; r++) {
      const ring = [];
      for (let y = b.y - r; y < b.y + b.w + r; y++)
        for (let x = b.x - r; x < b.x + b.w + r; x++)
          if ((x === b.x - r || y === b.y - r || x === b.x + b.w + r - 1 || y === b.y + b.w + r - 1) && this.open(x, y, sea)) ring.push([x + 0.5, y + 0.5]);
      ring.sort((p, q) => q[0] + q[1] - p[0] - p[1]);
      if (ring.length) return ring[skip % ring.length];
    }
    return [b.x + b.w / 2, b.y + b.w / 2];
  }

  spawn(o, t, b, skip) {
    const u = this.born(o, t, ...this.beside(b, skip, UNITS[t].sea));
    if (b.rally) {
      const { x, y, id } = b.rally;
      const source = this.res.get(id);
      if (source && (source.t === 'fish' ? t === 'fishboat' : t === 'villager')) {
        this.give(u, { k: 'gather', id, t: source.t, x: source.x, y: source.y });
      } else this.march([u], x, y);
    }
    return u;
  }

  born(o, t, x, y) {
    const u = { id: this.nextId++, o, t, x, y, w: 0, hp: this.st(o, t).hp, order: null, path: null, gx: 0, gy: 0, cd: 0, nap: 0, ck: '', cn: 0, bag: '', rest: 0, act: 0, f: 1, cargo: [] };
    this.units.set(u.id, u);
    return u;
  }

  // Numbers of this type for this player, technologies included.
  st(o, t) {
    const me = this.players[o];
    if (!me) return stats(t, []);
    if (!me.stats.has(t)) me.stats.set(t, stats(t, me.tech));
    return me.stats.get(t);
  }

  learn(p, t) {
    const me = this.players[p], all = [...this.units.values(), ...this.blds.values()].filter(e => e.o === p && !(e.p < 1));
    const before = all.map(e => this.st(p, e.t).hp);
    me.tech.add(t);
    me.stats.clear();
    all.forEach((e, i) => { e.hp += this.st(p, e.t).hp - before[i]; });
  }

  remove(e) {
    const meat = UNITS[e.t]?.meat;
    if (meat) {
      const id = this.nextId++;
      this.res.set(id, { id, t: 'meat', x: Math.floor(e.x), y: Math.floor(e.y), w: 1, n: meat });
    }
    if (this.units.delete(e.id) || this.blds.delete(e.id)) this.events.push({ k: 'die', t: e.t, o: e.o, x: e.x, y: e.y, f: e.f });
    else this.res.delete(e.id);
    if (e.w && e.t !== 'meat') this.fill(e, 0); // meat lies on the ground and blocks nothing
    this.raNgoai(e);
  }

  // Dân nấp trong nhà ra ngoài và làm tiếp việc cũ.
  raNgoai(b) {
    if (!b.w || !b.cargo) return;
    b.cargo.forEach((u, i) => { [u.x, u.y] = this.beside(b, i); this.units.set(u.id, u); this.give(u, u.order.truoc); });
    delete b.cargo;
  }

  sees(p, e) {
    for (let y = Math.floor(e.y); y < e.y + (e.w || 0.01); y++)
      for (let x = Math.floor(e.x); x < e.x + (e.w || 0.01); x++) if (this.players[p].vis[idx(x, y)]) return true;
    return false;
  }

  look() {
    for (const p of this.players) p.vis.fill(0);
    for (const pool of [this.units, this.blds]) for (const e of pool.values()) if (e.o !== WILD) reveal(this.players[e.o].vis, e, this.st(e.o, e.t).los);
    // Allies see what any of them sees.
    const teams = new Map();
    for (const p of this.players) {
      const all = teams.get(p.team);
      if (all) p.vis.forEach((v, i) => { if (v) all[i] = 1; });
      else teams.set(p.team, p.vis);
    }
    for (const p of this.players) if (teams.get(p.team) !== p.vis) p.vis.set(teams.get(p.team));
    for (const p of this.players) p.vis.forEach((v, i) => { if (v) p.seen[i] = 1; });
  }

  finished(p) {
    return new Set([...this.blds.values()].filter(b => b.o === p && b.p === 1).map(b => b.t));
  }

  pay(p, cost, sign = -1) {
    for (const k in cost) this.players[p][k] += sign * cost[k];
  }

  // ---------- walking ----------

  // A* over tiles. Returns points to walk through, ending as close to the goal as it is possible to get.
  // Bến: chỗ bờ trống (bờ thường kín cây) đi bộ được từ `from`, gần `to` nhất. Trả về ô đất và ô biển cạnh nhau.
  pier(from, to) {
    const seen = new Uint8Array(N * N), todo = [], edge = from.w ? 1 : 0;
    const add = (x, y) => { if (this.open(x, y) && !seen[idx(x, y)]) { seen[idx(x, y)] = 1; todo.push([x, y]); } };
    for (let y = Math.floor(from.y) - edge; y <= from.y + (from.w || 0); y++) for (let x = Math.floor(from.x) - edge; x <= from.x + (from.w || 0); x++) add(x, y);
    let best = null;
    while (todo.length) {
      const [x, y] = todo.pop();
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (!this.open(a, b, true)) { add(a, b); continue; }
        const d = Math.hypot(a + 0.5 - to.x, b + 0.5 - to.y);
        if (!best || d < best.d) best = { d, shore: [x, y], sea: [a, b] };
      }
    }
    return best;
  }

  findPath(u, goal, reach) {
    const start = idx(u.x, u.y), cost = new Float64Array(N * N).fill(Infinity), from = new Int32Array(N * N).fill(-1);
    const done = new Uint8Array(N * N), heap = new Heap(), sea = afloat(u);
    const mid = i => [(i % N) + 0.5, Math.floor(i / N) + 0.5];
    const left = i => Math.max(0, gap(...mid(i), goal) - reach);
    let best = start, bestLeft = left(start), tired = 0;
    cost[start] = 0;
    heap.push(start, bestLeft);
    // shortcut: gives up after 6000 tiles without getting closer, raise it if units get lost behind huge lakes
    while (heap.a.length && bestLeft && tired++ < 6000) {
      const i = heap.pop();
      if (done[i]) continue;
      done[i] = 1;
      const l = left(i), [x, y] = mid(i);
      if (l < bestLeft) { best = i; bestLeft = l; tired = 0; }
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!(dx || dy) || !this.open(x + dx, y + dy, sea)) continue;
          if (dx && dy && !(this.open(x + dx, y, sea) && this.open(x, y + dy, sea))) continue;
          const j = idx(x + dx, y + dy), c = cost[i] + (dx && dy ? Math.SQRT2 : 1);
          if (c < cost[j]) { cost[j] = c; from[j] = i; heap.push(j, c + left(j)); }
        }
    }
    if (best === start) return bestLeft ? [] : [mid(start)];
    const tiles = [];
    for (let i = best; i !== start; i = from[i]) tiles.unshift(mid(i));
    // Keep only the corners.
    const path = [];
    let at = [u.x, u.y];
    tiles.forEach((p, i) => {
      const next = tiles[i + 1];
      if (!next || !this.clear(at, next, sea)) path.push(at = p);
    });
    return path;
  }

  clear([ax, ay], [bx, by], sea) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.2);
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
      for (const [dx, dy] of [[0.3, 0.3], [0.3, -0.3], [-0.3, 0.3], [-0.3, -0.3]]) if (!this.open(x + dx, y + dy, sea)) return false;
    }
    return true;
  }

  // 1: within reach of the goal. 0: on the way. -1: cannot get there.
  walk(u, goal, reach, dt) {
    if (gap(u.x, u.y, goal) <= reach) { u.path = null; return 1; }
    if (!u.path || Math.hypot(goal.x - u.gx, goal.y - u.gy) > 1) {
      u.path = this.findPath(u, goal, reach);
      u.gx = goal.x;
      u.gy = goal.y;
    }
    for (let move = this.st(u.o, u.t).speed * dt; move > 0 && u.path.length;) {
      const [x, y] = u.path[0], d = Math.hypot(x - u.x, y - u.y), k = d > move ? move / d : 1;
      const nx = u.x + (x - u.x) * k, ny = u.y + (y - u.y) * k;
      if (!this.open(nx, ny, afloat(u)) && this.open(u.x, u.y, afloat(u))) { u.path = null; return 0; } // something was built in the way
      this.face(u, x, y);
      u.act = 1;
      u.x = nx;
      u.y = ny;
      move -= d;
      if (k === 1) u.path.shift();
    }
    if (u.path.length) return 0;
    u.path = null;
    return gap(u.x, u.y, goal) <= reach ? 1 : -1;
  }

  face(u, x, y) {
    const side = x - u.x - (y - u.y); // left or right on the isometric screen
    if (Math.abs(side) > 0.05) u.f = Math.sign(side);
  }

  // Push overlapping units apart, but never push a worker or fighter out of reach of the target.
  spread() {
    const all = [...this.units.values()], half = u => BIG[u.t] || 0.28;
    const shove = (u, dx, dy) => {
      const x = u.x + dx, y = u.y + dy, t = u.act > 1 && this.get(u.order?.id);
      if (!this.open(x, y, afloat(u)) || (t && gap(x, y, t) > (t.t === 'farm' ? 0 : u.order.reach || TOUCH))) return;
      u.x = x;
      u.y = y;
    };
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        let dx = all[j].x - all[i].x, dy = all[j].y - all[i].y;
        const room = half(all[i]) + half(all[j]);
        if (afloat(all[i]) !== afloat(all[j])) continue;
        if (Math.abs(dx) > room || Math.abs(dy) > room) continue;
        if (!dx && !dy) { dx = this.rand() - 0.5; dy = this.rand() - 0.5; }
        const d = Math.hypot(dx, dy), k = Math.min(0.06, Math.max(0, room - d) / 2) / d;
        shove(all[i], -dx * k, -dy * k);
        shove(all[j], dx * k, dy * k);
      }
  }

  // ---------- orders: each method runs one step of that order ----------

  give(u, order) {
    u.order = order;
    u.path = null;
  }

  move(u, o, dt) {
    const arrived = this.walk(u, o, 0.05, dt);
    if (!arrived) return;
    if (o.patrol && arrived > 0) {
      const [x, y] = o.patrol;
      return this.give(u, { ...o, x, y, patrol: [o.x,o.y], w: 0 });
    }
    const next = o.pending?.shift();
    if (next && o.pending.length) next.pending = o.pending;
    this.give(u, next || null);
  }

  attack(u, o, dt) {
    const t = this.get(o.id), d = this.st(u.o, u.t), prey = t?.o === WILD && u.t === 'villager';
    if (!t && o.prey) { // the animal is down: fetch its meat
      const m = this.source(u, 'meat', u.x, u.y);
      return this.give(u, m && { k: 'gather', id: m.id, t: 'meat', x: m.x, y: m.y });
    }
    if (!t || t.t === 'artifact' || this.allied(t.o, u.o) || (u.o !== WILD && !t.w && !this.sees(u.o, t))) return this.give(u, null);
    o.reach = prey ? SPEAR : d.range || TOUCH;
    // Giữ vị trí: bỏ mục tiêu ra khỏi tầm, không tự chạy đuổi.
    if (o.stand && gap(u.x,u.y,t) > o.reach) return this.give(u,null);
    const r = this.walk(u, t, o.reach, dt);
    if (r < 0 && (o.fails = (o.fails || 0) + 1) > 3) {
      u.nap = this.tick + 30;
      return this.give(u, null);
    }
    if (r < 1) return;
    if (gap(u.x, u.y, t) < d.near) { // too close for this machine
      if (o.auto) { u.nap = this.tick + 10; this.give(u, null); }
      return;
    }
    u.act = 6;
    this.face(u, t.x + t.w / 2, t.y + t.w / 2);
    this.strike(u, t, prey ? { ...d, range: SPEAR } : d);
  }

  strike(from, t, d) {
    if (from.cd > 0) return;
    from.cd = d.wait || COOLDOWN;
    const x = t.x + t.w / 2, y = t.y + t.w / 2;
    if (d.range) this.events.push({ k: 'shot', x: from.x + from.w / 2, y: from.y + from.w / 2, tx: x, ty: y, h: from.w, rock: from.t === 'catapult' });
    const near = d.area ? [...this.units.values(), ...this.blds.values()].filter(e => e !== t && !this.allied(e.o, from.o) && gap(x, y, e) <= d.area) : [];
    for (const e of [t, ...near]) this.hurt(e, from, d);
  }

  hurt(t, from, d) {
    const own = this.st(t.o, t.t);
    if (t.t === 'artifact') return;
    t.hp -= Math.max(1, d.atk - (d.range ? own.prc : own.arm)) + (d.bonus?.[t.t] || d.bonus?.[own.cls] || 0);
    if (t.hp <= 0) {
      if (this.players[from.o] && t.o !== WILD) this.players[from.o].kills++;
      if (this.players[t.o]) this.players[t.o].lost += 1 + (t.cargo?.length || 0);
      return this.remove(t);
    }
    if (t.t === 'gazelle') {
      const run = (a, b) => Math.floor(Math.min(N - 2, Math.max(1, a + (a - b) * 2 + this.rnd(5) - 2)));
      this.march([t], run(t.x, from.x), run(t.y, from.y));
    } else if (!t.w && !from.w && (t.o === WILD || (from.o === WILD && !t.order && own.atk && t.stance !== 'passive'))) {
      if (t.stance !== 'hold' || gap(t.x,t.y,from) <= (own.range || TOUCH))
        this.give(t, { k: 'attack', id: from.id, auto: t.o !== WILD, stand: t.stance === 'hold' });
    }
  }

  // Priests: win over an enemy, or heal a friend.
  pray(u, o, dt) {
    const t = this.get(o.id), d = this.st(u.o, u.t);
    if (!t) return this.give(u, null);
    const own = this.allied(t.o, u.o), max = this.st(t.o, t.t).hp;
    if ((own && t.hp >= max) || (!own && !t.w && !this.sees(u.o, t))) return this.give(u, null);
    if (!own && this.tick < u.rest) return; // still tired from the last conversion
    o.reach = own ? 3 : d.range;
    const r = this.walk(u, t, o.reach, dt);
    if (r < 0) return this.give(u, null);
    if (r < 1) return;
    u.act = 6;
    this.face(u, t.x + t.w / 2, t.y + t.w / 2);
    if (own) { t.hp = Math.min(max, t.hp + (d.heal || 3) * dt); return; }
    o.time = (o.time || 0) + dt;
    if (o.time < 4 || this.rand() > d.faith * dt) return;
    if (t.w) { this.raNgoai(t); t.queue = []; t.qt = 0; delete t.lap; } else this.give(t, null);
    t.o = u.o;
    t.hp = Math.min(t.hp, this.st(t.o, t.t).hp);
    u.rest = this.tick + d.rest / SPEED / TICK;
    this.events.push({ k: 'holy', x: t.x, y: t.y, o: u.o });
    this.give(u, null);
  }

  // Can this unit try to convert that enemy?
  holy(u, t) {
    return u.t === 'priest' && (this.st(u.o, u.t).mono ? t.t !== 'tc' && t.t !== 'wall' : !t.w && t.t !== 'priest');
  }

  foe(e, r) {
    const ok = t => t.o !== WILD && t.t !== 'artifact' && !this.allied(t.o, e.o) && this.sees(e.o, t), x = e.x + e.w / 2, y = e.y + e.w / 2;
    return nearest(this.units.values(), x, y, ok, r) || nearest(this.blds.values(), x, y, ok, r);
  }

  build(u, o, dt) {
    const b = this.blds.get(o.id);
    if (!b) return this.give(u, null);
    const d = this.st(u.o, b.t), me = this.players[u.o];
    if (b.p < 1) {
      const r = this.walk(u, b, TOUCH, dt);
      if (r < 0) return this.give(u, null);
      if (r < 1) return;
      u.act = 5;
      this.face(u, b.x + b.w / 2, b.y + b.w / 2);
      b.p += dt / d.time;
      b.hp = Math.min(d.hp, b.hp + (d.hp * dt) / d.time);
      if (b.p < 1) return;
      b.p = 1;
    }
    if (o.fix && b.hp < d.hp) { // repair, at half of the price for a whole building
      const r = this.walk(u, b, TOUCH, dt), k = Math.min((2 * dt) / d.time, 1 - b.hp / d.hp);
      if (r < 0) return this.give(u, null);
      if (r < 1) return;
      const due = Object.entries(d.cost).map(([g, v]) => [g, (v * k) / 2]);
      if (due.some(([g, v]) => me[g] < v)) return this.give(u, null);
      for (const [g, v] of due) me[g] -= v;
      u.act = 5;
      this.face(u, b.x + b.w / 2, b.y + b.w / 2);
      b.hp = Math.min(d.hp, b.hp + k * d.hp + 1e-6);
      return;
    }
    // Finished: go on with the next foundation, or start using this building.
    const next = nearest(this.blds.values(), u.x, u.y, e => e.o === u.o && e.p < 1, 10);
    if (next) return this.give(u, { k: 'build', id: next.id });
    const src = b.t === 'farm' ? this.source(u, 'farm', u.x, u.y)
      : d.drop && nearest(this.res.values(), u.x, u.y, e => d.drop.includes(bag(e.t)), 8);
    this.give(u, src ? { k: 'gather', id: src.id, t: src.t, x: src.x, y: src.y } : null);
  }

  // Nearest tree, bush, mine or free farm of this kind.
  source(u, t, x, y) {
    if (t !== 'farm') return nearest(this.res.values(), x, y, e => e.t === t, 10);
    const taken = new Set([...this.units.values()].filter(v => v !== u && v.order?.k === 'gather').map(v => v.order.id));
    return nearest(this.blds.values(), x, y, e => e.t === 'farm' && e.o === u.o && e.p === 1 && !taken.has(e.id), 10);
  }

  gather(u, o, dt) {
    const good = RES[o.t].gives, load = u.ck === good ? u.cn : 0;
    let t = this.get(o.id);
    if (!t && (t = this.source(u, o.t, o.x, o.y))) {
      Object.assign(o, { id: t.id, x: t.x, y: t.y });
      if (load < CARRY) u.path = null;
    }
    if (load >= CARRY || (!t && load)) {
      const b = nearest(this.blds.values(), u.x, u.y, e => e.o === u.o && e.p === 1 && BUILDINGS[e.t].drop?.includes(bag(o.t)));
      if (!b || this.deliver(u, b, dt) < 0) this.give(u, null);
      return;
    }
    if (!t) return this.give(u, null);
    const r = this.walk(u, t, o.t === 'farm' ? 0 : TOUCH, dt);
    if (r < 0) {
      // Deep inside a forest: take whatever is closest to where we ended up.
      const other = this.source(u, o.t, u.x, u.y);
      return this.give(u, other && other !== t ? { k: 'gather', id: other.id, t: o.t, x: other.x, y: other.y } : null);
    }
    if (r < 1) return;
    u.act = WORK[o.t];
    this.face(u, t.x + t.w / 2, t.y + t.w / 2);
    if (u.ck !== good) { u.ck = good; u.cn = 0; }
    u.bag = bag(o.t);
    const n = Math.min(this.st(u.o, o.t).v * dt, CARRY - u.cn, t.n);
    t.n -= n;
    u.cn = CARRY - u.cn - n < 1e-6 ? CARRY : u.cn + n;
    if (t.n >= 1e-6) return;
    const me = this.players[u.o], cost = t.t === 'farm' && price('farm', me);
    if (!cost || !me.gieo || me.w < cost.w) return this.remove(t);
    // Ruộng hết thì tự trả gỗ gieo lại, tốn công như làm ruộng mới.
    this.pay(u.o, cost);
    t.n = this.st(u.o, 'farmFood').v;
    t.p = 0;
    this.give(u, { k: 'build', id: t.id });
  }

  deliver(u, b, dt) {
    const r = this.walk(u, b, TOUCH, dt);
    if (r === 1) {
      this.players[u.o][u.ck] += Math.round(u.cn);
      this.players[u.o].got += Math.round(u.cn);
      u.cn = 0;
    }
    return r;
  }

  drop(u, o, dt) {
    const b = this.blds.get(o.id);
    if (!b || this.deliver(u, b, dt)) this.give(u, null);
  }

  // Sail between a foreign dock and the nearest one of ours; each round trip turns 20 of our goods into gold.
  trade(u, o, dt) {
    const far = this.blds.get(o.id), me = this.players[u.o], mine = e => e.o === u.o && e.t === 'dock' && e.p === 1;
    const home = nearest(this.blds.values(), u.x, u.y, mine);
    if (!far || far.t !== 'dock' || !home) return this.give(u, null);
    const r = this.walk(u, u.cn ? home : far, 1.2, dt);
    if (r < 0) return this.give(u, null);
    if (r < 1) return;
    if (!u.cn) { u.ck = 'g'; u.cn = Math.min(75, Math.round(Math.hypot(far.x - home.x, far.y - home.y))); return; }
    const pays = ['f', 'w', 's'].sort((a, b) => me[b] - me[a])[0];
    if (me[pays] >= 20) { me[pays] -= 20; me.g += u.cn; me.got += u.cn; }
    u.cn = 0;
  }

  // Báo động: chạy vào nhà nấp. truoc là việc đang làm dở.
  hide(u, o, dt) {
    const b = this.blds.get(o.id), r = b?.o === u.o && (b.cargo?.length || 0) < NUP[b.t] ? this.walk(u, b, TOUCH, dt) : -1;
    if (r < 0) return this.give(u, o.truoc);
    if (!r) return;
    this.units.delete(u.id);
    (b.cargo ??= []).push(u);
  }

  // Do thám: đi tới ô chưa thấy gần nhất mà đi bộ tới được, hết chỗ thì dừng.
  explore(u, o, dt) {
    if (o.x !== undefined && !this.walk(u, o, 1, dt)) return;
    const seen = this.players[u.o].seen, from = idx(u.x, u.y), qua = new Uint8Array(N * N), todo = [from];
    qua[from] = 1;
    for (const i of todo) {
      const x = i % N, y = Math.floor(i / N);
      if (!seen[i]) { u.path = null; return Object.assign(o, { x: x + 0.5, y: y + 0.5, w: 0 }); }
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (this.open(a, b, afloat(u)) && !qua[idx(a, b)]) { qua[idx(a, b)] = 1; todo.push(idx(a, b)); }
    }
    this.give(u, null);
  }

  board(u, o, dt) {
    const t = this.units.get(o.id);
    if (!t || t.cargo.length >= CARGO) return this.give(u, null);
    if (o.wait && t.order) return; // the ship is on its way
    const r = this.walk(u, t, 2, dt);
    if (!r) return;
    if (r < 0 && t.order) { o.wait = true; return; }
    if (r < 0 && !o.called) { o.called = o.wait = true; return this.march([t], ...(this.pier(u, t)?.sea || [Math.floor(u.x), Math.floor(u.y)])); } // too far out: the ship comes closer
    this.give(u, null);
    if (r < 0) return;
    this.units.delete(u.id);
    t.cargo.push(u);
  }

  // Put everyone ashore near a point.
  land(u, o, dt) {
    if (!this.walk(u, o, 1, dt)) return;
    this.give(u, null);
    u.cargo = u.cargo.filter((v, i) => {
      const [x, y] = this.beside({ x: Math.floor(u.x), y: Math.floor(u.y), w: 1 }, i);
      if (Math.hypot(x - u.x, y - u.y) > 4) return true;
      Object.assign(v, { x, y });
      this.units.set(v.id, v);
      return false;
    });
  }

  // ---------- one step ----------

  step() {
    const dt = TICK * SPEED;
    setSize(this.size);
    this.setup.players.forEach((s, p) => { const muc = s.ai >= 0 ? s.ai : this.players[p].ho ? 3 : -1; if (muc >= 0 && this.winner === null && !this.players[p].out && (this.tick + p) % 10 === 0) (this.players[p].horde ? raid : think)(this, p, muc); }); // ho: người chơi nhờ máy đánh hộ (menu MIS)
    this.tick++;
    this.events = [];
    if (this.nextWave() <= 0) this.assault();
    for (const p of this.players) p.pop = p.cap = 0;
    for (const u of this.units.values()) if (u.o !== WILD) this.players[u.o].pop += [u, ...u.cargo].reduce((n, v) => n + this.st(v.o, v.t).pop, 0);
    for (const b of this.blds.values()) for (const u of b.cargo || []) this.players[b.o].pop += this.st(u.o, u.t).pop;
    for (const b of this.blds.values()) if (b.p === 1) this.players[b.o].cap = Math.min(POP_MAX, this.players[b.o].cap + (BUILDINGS[b.t].pop || 0));

    for (const b of this.blds.values()) if (b.p === 1) this.run(b, dt);
    for (const u of this.units.values()) {
      const o = u.order;
      u.cd -= dt;
      u.act = 0;
      if (u.t === 'lion' && !o && (this.tick + u.id) % 10 === 0) {
        const e = nearest(this.units.values(), u.x, u.y, v => v.o !== WILD && v.t !== 'artifact' && !afloat(v), 4);
        if (e) this.give(u, { k: 'attack', id: e.id });
      }
      // A temporary fight keeps the destination. A new explicit order replaces both.
      if (o?.advance && this.tick >= u.nap && (this.tick + u.id) % 4 === 0) {
        const enemy = this.foe(u, this.st(u.o, u.t).los);
        if (enemy) this.give(u, { k: 'attack', id: enemy.id, auto: true, resume: o });
      }
      // Idle soldiers look for a fight, and leave a building alone when someone shows up.
      if (u.o !== WILD && u.stance !== 'passive' && u.t !== 'villager' && this.st(u.o, u.t).atk && this.tick >= u.nap && (this.tick + u.id) % 5 === 0 && (!o || (o.auto && this.blds.has(o.id)))) {
        const stand = u.stance === 'hold' && !o?.resume;
        const d = this.st(u.o, u.t), e = this.foe(u, stand ? d.range || TOUCH : d.los);
        if (e && (!o || !e.w)) this.give(u, { k: 'attack', id: e.id, auto: true, stand, resume: o?.resume });
      }
      const current = u.order;
      if (current) this[current.k](u, current, dt);
      if (!u.order && current?.resume) this.give(u, current.resume);
    }
    this.spread();
    this.look();

    if (this.tick % 5 === 0) this.relics();
    if (this.winner === null) this.judge();
  }

  get dot() { return this.setup.dot ?? WAVES.length; } // trận lưu từ bản cũ chưa có số đợt

  // Game seconds until the next wave, Infinity when none will come.
  nextWave() {
    return this.wave < this.dot && this.players.some(p => p.horde) ? WAVE_FIRST + this.wave * WAVE_GAP - this.tick * TICK * SPEED : Infinity;
  }

  // Quân giặc hiện ra quanh trại của nó; người giữ được đợt trước thì được thưởng.
  assault() {
    const people = this.players.filter(p => !p.horde && !p.out), hordes = this.players.flatMap((p, o) => (p.horde ? [o] : []));
    if (this.wave) for (const p of people) for (const [k, n] of Object.entries({ f: 80 + 20 * this.wave, w: 80 + 20 * this.wave, g: 30 * this.wave, s: 30 })) p[k] += n;
    const force = WAVES[this.wave++];
    for (const o of hordes) {
      const size = WAVE_SIZE[this.setup.players[o].ai] * Math.max(1, people.length) / hordes.length;
      const [x, y] = this.camps[o], camp = { x, y, w: 1 };
      let i = 0;
      for (const [t, n] of Object.entries(force)) for (let k = Math.max(1, Math.round(n * size)); k--;) this.born(o, t, ...this.beside(camp, i++));
    }
  }

  // An artifact follows whoever stands next to it while none of its owner's side is there.
  relics() {
    const all = [...this.units.values()].filter(u => u.t === 'artifact');
    for (const a of all) {
      const by = ok => nearest(this.units.values(), a.x, a.y, v => v.o !== WILD && v.t !== 'artifact' && !this.players[v.o].horde && ok(v), 2.5);
      const e = by(v => !this.allied(v.o, a.o));
      if (e && !by(v => this.allied(v.o, a.o))) { a.o = e.o; this.give(a, null); this.events.push({ k: 'holy', x: a.x, y: a.y, o: a.o }); }
    }
    const teams = new Set(all.map(a => this.players[a.o]?.team ?? null)), team = teams.size === 1 ? [...teams][0] : null;
    if (team !== this.relicTeam) { this.relicTeam = team; this.relicAt = this.tick; }
  }

  // Wonders and complete artifact collections, with the game seconds left until they win.
  clocks() {
    const left = at => Math.max(0, HOLD - (this.tick - at) * TICK * SPEED);
    const list = [...this.blds.values()].filter(b => b.t === 'wonder' && b.p === 1).map(b => ({ k: 'wonder', team: this.players[b.o].team, left: left(b.since ??= this.tick) }));
    if (this.relicTeam !== null) list.push({ k: 'artifact', team: this.relicTeam, left: left(this.relicAt) });
    return list;
  }

  judge() {
    const alive = new Set();
    for (const u of this.units.values()) if (!['artifact', 'fishboat', 'tradeboat'].includes(u.t)) alive.add(u.o);
    for (const b of this.blds.values()) if (b.t !== 'farm' && b.t !== 'wall' && !this.players[b.o].horde) alive.add(b.o);
    this.players.forEach((me, p) => { if (me.horde && this.wave < this.dot) alive.add(p); }); // phá trại rồi giặc vẫn còn kéo tới
    this.players.forEach((me, p) => { if (!me.out && !alive.has(p)) this.quit(p); });
    const teams = new Set(this.players.filter(me => !me.out).map(me => me.team));
    if (teams.size < 2) this.winner = [...teams][0] ?? -1; // -1: nobody is left
    else this.winner = this.clocks().find(c => !c.left)?.team ?? null;
  }

  // A beaten player's things disappear; artifacts are free again.
  quit(p) {
    this.players[p].out = true;
    for (const b of this.blds.values()) if (b.o === p) delete b.cargo;
    for (const e of [...this.units.values(), ...this.blds.values()])
      if (e.o === p && e.t === 'artifact') { e.o = WILD; this.give(e, null); } else if (e.o === p) this.remove(e);
  }

  run(b, dt) {
    const d = this.st(b.o, b.t), me = this.players[b.o], trong = b.cargo?.length || 0;
    b.cd -= dt;
    if ((d.atk || trong) && b.cd <= 0) {
      const ban = trong ? { ...d, atk: (d.atk || 3) + 2, range: (d.range || 6) + b.w / 2, wait: COOLDOWN / (1 + trong / 4) } : d, e = this.foe(b, ban.range);
      if (e) this.strike(b, e, ban);
    }
    // Luyện lặp: hàng chờ trống thì tự luyện tiếp loại vừa chọn, khi đủ tiền và đủ chỗ ở.
    if (UNITS[b.lap] && !b.queue.length && (this.tick + b.id) % 5 === 0 && me.pop + this.st(b.o, b.lap).pop <= me.cap && !refuse(b.lap, me, this.finished(b.o))) {
      this.pay(b.o, price(b.lap, me));
      b.queue.push(b.lap);
    }
    const t = b.queue[0];
    if (!t) return;
    b.qt += dt;
    const room = UNITS[t] ? this.st(b.o, t).pop : 0;
    if (b.qt < item(t, me.age).time || (room && me.pop + room > me.cap)) return;
    b.queue.shift();
    b.qt = 0;
    if (t === 'age') me.age++;
    else if (TECHS[t]) this.learn(b.o, t);
    else { this.spawn(b.o, t, b); me.pop += room; }
  }

  // ---------- player input: m comes straight from the network, trust nothing ----------

  command(p, m) {
    const me = this.players[p];
    if (this.winner !== null || !me || me.out) return;
    setSize(this.size);
    const ids = new Set(Array.isArray(m.ids) ? m.ids.slice(0, POP_MAX) : []);
    const mine = [...ids].map(id => this.units.get(id)).filter(u => u?.o === p);
    const own = this.units.get(m.id) || this.blds.get(m.id);
    const tile = v => Math.min(N - 1, Math.max(0, Math.floor(v)));
    const placed = Number.isFinite(m.x) && Number.isFinite(m.y), x = tile(m.x), y = tile(m.y);

    // Resolve the selection on the server, including for replayed orders.
    const producers = () => [...new Set([own.id, ...ids])].map(id => this.blds.get(id))
      .filter(b => b?.o === p && b.p === 1 && b.t === own.t);
    if (m.c === 'rally') {
      if (own?.o !== p || !own.w || own.p !== 1 || !Object.values(UNITS).some(d => d.from === own.t)) return;
      if (!m.clear && !placed) return;
      const source = this.res.get(m.source);
      const visible = source && this.sees(p, source);
      for (const b of producers()) {
        if (m.clear) delete b.rally;
        else b.rally = visible ? { x, y, id: source.id } : { x, y };
      }
    } else if (m.c === 'move' && placed) {
      if (m.patrol === true) {
        const army = mine.filter(u => u.t !== 'villager' && !u.cargo.length && this.st(u.o,u.t).atk);
        return this.march(army, x, y, m.shape, true, false, true);
      }
      const ashore = u => u.cargo.length && !this.water[idx(x, y)]; // a loaded transport sent to land unloads there
      const [lx, ly] = (mine.some(ashore) && this.pier({ x, y, w: 1 }, { x, y })?.shore) || [x, y];
      for (const u of mine.filter(ashore)) this.give(u, { k: 'land', x: lx + 0.5, y: ly + 0.5, w: 0 });
      this.march(mine.filter(u => !ashore(u)), x, y, m.shape, m.advance === true, m.append === true);
    }
    else if (m.c === 'act' && placed) {
      const t = this.get(m.id);
      for (const u of mine) {
        const worker = u.t === 'villager', fisher = u.t === 'fishboat', atk = this.st(u.o, u.t).atk;
        const foe = t && t.o !== undefined && t.o !== WILD && !this.allied(t.o, p) && t.t !== 'artifact';
        let order = null;
        if (u.t === 'artifact') order = null;
        else if (u.t === 'tradeboat' && t?.t === 'dock' && t.o !== p) order = { k: 'trade', id: t.id };
        else if (foe) order = this.holy(u, t) ? { k: 'pray', id: t.id } : atk ? { k: 'attack', id: t.id } : null;
        else if (t?.o === WILD && atk && t.t !== 'artifact') order = { k: 'attack', id: t.id, prey: worker };
        else if (t?.t === 'transport' && t.o === p && !afloat(u)) order = { k: 'board', id: t.id };
        else if (u.t === 'priest' && t && t !== u && !t.w && t.o !== WILD && t.o !== undefined) order = { k: 'pray', id: t.id };
        else if (worker && t?.o === p && (t.p < 1 || (t.w && t.t !== 'farm' && t.hp < this.st(p, t.t).hp))) order = { k: 'build', id: t.id, fix: true };
        else if (worker && t?.t === 'farm' && t.o === p) {
          const s = this.source(u, 'farm', t.x + 1.5, t.y + 1.5); // one villager per farm
          if (s) order = { k: 'gather', id: s.id, t: s.t, x: s.x, y: s.y };
        } else if (this.res.has(t?.id) && (t.t === 'fish' ? fisher : worker)) order = { k: 'gather', id: t.id, t: t.t, x: t.x, y: t.y };
        else if ((worker || fisher) && u.cn && t?.o === p && BUILDINGS[t.t]?.drop?.includes(u.bag)) order = { k: 'drop', id: t.id };
        if (order) this.give(u, order);
        else this.march([u], x, y);
      }
    } else if (m.c === 'build' && placed && Object.hasOwn(BUILDINGS, m.t)) {
      const crew = mine.filter(u => u.t === 'villager');
      if (!crew.length || refuse(m.t, me, this.finished(p)) || !shoreFits(this.water, m.t, x, y)) return;
      const w = BUILDINGS[m.t].w;
      for (let b = y; b < y + w; b++)
        for (let a = x; a < x + w; a++) if (!inside(a, b) || this.grid[idx(a, b)] || !me.seen[idx(a, b)]) return;
      this.pay(p, price(m.t, me));
      const b = this.raise(p, m.t, x, y);
      for (const u of crew) this.give(u, { k: 'build', id: b.id });
    } else if (m.c === 'train' && own?.o === p && own.p === 1 && own.w && typeof m.t === 'string') {
      const known = m.t === 'age' || Object.hasOwn(UNITS, m.t) || Object.hasOwn(TECHS, m.t);
      if (!known || (m.t === 'age' ? 'tc' : UNITS[m.t]?.from || TECHS[m.t]?.at) !== own.t) return;
      if (!UNITS[m.t] && [...this.blds.values()].some(b => b.o === p && b.queue.includes(m.t))) return; // only once
      const pool = producers(), done = this.finished(p);
      const count = UNITS[m.t] && m.count === 5 ? 5 : 1;
      if (UNITS[m.t]) for (const b of pool) if (b.lap) b.lap = m.t;
      // Compare actual time remaining, since a technology may occupy a building.
      const wait = b => b.queue.reduce((n,t) => n + item(t, me.age).time, -b.qt);
      for (let i = 0; i < count; i++) {
        if (refuse(m.t, me, done)) break;
        let next = null;
        for (const b of pool) {
          if (b.queue.length < QUEUE_MAX && (!next || wait(b) < wait(next))) next = b;
        }
        if (!next) break;
        this.pay(p, price(m.t, me));
        next.queue.push(m.t);
      }
    } else if (m.c === 'cancel' && own?.o === p && own.queue?.length) {
      const index = m.index === undefined ? own.queue.length - 1 : m.index;
      if (!Number.isInteger(index) || index < 0 || index >= own.queue.length) return;
      if (m.t !== undefined && own.queue[index] !== m.t) return;
      const [t] = own.queue.splice(index, 1);
      this.pay(p, price(t, me), 1);
      if (!index) own.qt = 0;
      if (own.lap === t) own.lap = true; // huỷ thì đừng tự luyện lại ngay, chờ chọn loại khác
    } else if (m.c === 'lap' && own?.o === p && own.w && own.p === 1 && Object.values(UNITS).some(d => d.from === own.t)) {
      for (const b of producers()) if (m.on === true) b.lap = b.queue.find(t => UNITS[t]) || true; else delete b.lap;
    } else if (m.c === 'explore') {
      for (const u of mine) if (u.t !== 'villager' && u.t !== 'artifact' && !u.cargo.length) this.give(u, { k: 'explore' });
    } else if (m.c === 'tuDanh') me.ho = m.on === true;
    else if (m.c === 'gieo') me.gieo = m.on === true;
    else if (m.c === 'chuong') this.chuong(p, m.on === true);
    else if (m.c === 'stance' && STANCES.has(m.stance)) {
      for (const u of mine) if (u.t !== 'villager' && this.st(u.o,u.t).atk) {
        u.stance = m.stance;
        if (u.order?.auto && !u.order.resume) this.give(u,null);
      }
    } else if (m.c === 'stop') for (const u of mine) this.give(u, null);
    else if (m.c === 'del' && own?.o === p && own.t !== 'artifact') {
      const cost = own.p < 1 ? price(own.t, me) : {};
      for (const k in cost) me[k] += Math.floor(cost[k] * (1 - own.p));
      this.remove(own);
    } else if (m.c === 'gift' && Object.hasOwn(GOODS, m.k) && this.players[m.to] && m.to !== p && !this.players[m.to].out) {
      // Tribute needs a market and a quarter is lost on the way, until coins are known.
      if (me[m.k] < 100 || !this.finished(p).has('market')) return;
      me[m.k] -= 100;
      this.players[m.to][m.k] += me.tech.has('gold2') ? 100 : 75;
      this.events.push({ k: 'gift', o: p, to: m.to, g: m.k, x: 0, y: 0 });
    } else if (m.c === 'trade' && (m.side === 'buy' || m.side === 'sell') && (m.k === 'f' || m.k === 'w' || m.k === 's')) {
      // Market exchange: trade food, wood, or stone with gold; coins technology improves the rate.
      if (!this.finished(p).has('market')) return;
      const fair = me.tech.has('gold2');
      if (m.side === 'sell') {
        if (me[m.k] < 100) return;
        me[m.k] -= 100;
        me.g += fair ? 100 : 75;
      } else {
        const cost = fair ? 100 : 130;
        if (me.g < cost) return;
        me.g -= cost;
        me[m.k] += 100;
      }
    } else if (m.c === 'resign') { this.quit(p); this.judge(); }
  }

  // Báo động: dân chạy vào nhà chính, chòi canh gần nhất còn chỗ. Hết báo động thì ra làm tiếp.
  chuong(p, on) {
    const me = this.players[p];
    if (me.chuong === on) return;
    me.chuong = on;
    const nha = [...this.blds.values()].filter(b => b.o === p && b.p === 1 && NUP[b.t]), dan = [...this.units.values()].filter(u => u.o === p && u.t === 'villager');
    if (!on) {
      for (const u of dan) if (u.order?.k === 'hide') this.give(u, u.order.truoc);
      for (const b of nha) this.raNgoai(b);
      return;
    }
    const cho = new Map(nha.map(b => [b, NUP[b.t]]));
    for (const u of dan) {
      const b = nearest(nha, u.x, u.y, e => cho.get(e) > 0);
      if (!b) return;
      cho.set(b, cho.get(b) - 1);
      this.give(u, { k: 'hide', id: b.id, truoc: u.order });
    }
  }

  // Send each unit to its own tile around the point.
  march(all, x, y, shape, advance, append, patrol = false) {
    for (const sea of [false, true]) this.line(all.filter(u => afloat(u) === sea), x, y, sea, shape, advance, append, patrol);
  }

  line(list, x, y, sea, shape, advance, append, patrol = false) {
    if (!list.length) return;
    const spots = [], used = new Set();
    const add = (a, b) => {
      if (this.open(a, b, sea) && !used.has(idx(a, b))) {
        used.add(idx(a, b));
        spots.push([a + 0.5, b + 0.5]);
      }
    };
    // Face the direction of travel. Ranged units take the rear ranks.
    if (list.length > 1 && (shape === 'line' || shape === 'loose')) {
      const dx = x - list.reduce((n,u) => n + u.x, 0) / list.length;
      const dy = y - list.reduce((n,u) => n + u.y, 0) / list.length;
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const sign = Math.sign(horizontal ? dx : dy) || 1;
      const width = Math.min(10, Math.ceil(Math.sqrt(list.length * (shape === 'line' ? 3 : 1))));
      const spacing = shape === 'loose' ? 2 : 1;
      list.sort((a,b) => (this.st(a.o,a.t).range || 0) - (this.st(b.o,b.t).range || 0));
      for (let i = 0; i < list.length; i++) {
        const side = (i % width - Math.floor(width / 2)) * spacing;
        const back = -Math.floor(i / width) * spacing * sign;
        add(x + (horizontal ? back : side), y + (horizontal ? side : back));
      }
    }
    for (let r = 0; r < N && spots.length < list.length; r++)
      for (let b = y - r; b <= y + r; b++)
        for (let a = x - r; a <= x + r; a++)
          if (Math.max(Math.abs(a - x), Math.abs(b - y)) === r) add(a, b);
    list.forEach((u, i) => {
      if (!spots[i]) return;
      const next = { k: 'move', advance: !!(advance && u.t !== 'villager' && this.st(u.o,u.t).atk), x: spots[i][0], y: spots[i][1], w: 0 };
      if (patrol && Math.hypot(u.x-next.x,u.y-next.y) > .75) next.patrol = [u.x,u.y];
      const current = u.order?.resume || u.order;
      if (append && current?.k === 'move' && !current.patrol) {
        const pending = current.pending ??= [];
        if (pending.length < 7) pending.push(next);
      } else this.give(u, next);
    });
  }

  // ---------- what one player is allowed to know ----------

  view(p) {
    setSize(this.size);
    const me = this.players[p] || this.eye(), r = [];
    for (const [id, k] of me.known)
      if (!this.res.has(id) && me.vis[idx(k.x, k.y)]) { me.known.delete(id); r.push({ id, n: 0 }); }
    for (const { id, t, x, y, n } of this.res.values())
      if (me.vis[idx(x, y)] && me.known.get(id)?.n !== Math.ceil(n)) {
        const k = { id, t, x, y, n: Math.ceil(n) };
        me.known.set(id, k);
        r.push(k);
      }
    // Sight range, when it differs from the usual one and the browser has to light up the map itself.
    const far = e => { const l = this.st(e.o, e.t).los; return me.team !== undefined && this.allied(e.o, p) && l !== (UNITS[e.t] || BUILDINGS[e.t]).los && { l }; };
    const round = v => Math.round(v * 100) / 100;
    const route = u => {
      const move = u.order?.resume || u.order;
      if (move?.patrol) return [[move.x,move.y,2],[...move.patrol,2]];
      if (move?.k === 'move') return [move, ...(move.pending || [])].map(o => [o.x, o.y, Number(!!o.advance)]);
    };
    const show = pool => [...pool.values()].filter(e => e.o === p || p < 0 || this.sees(p, e));
    return {
      k: 'snap',
      me: { f: Math.floor(me.f), w: Math.floor(me.w), g: Math.floor(me.g), s: Math.floor(me.s), tech: [...me.tech], age: me.age, pop: me.pop, cap: me.cap, gieo: me.gieo, chuong: me.chuong },
      who: this.players.map(({ age, out, kills, lost, got, tech }) => ({ age, out, kills, lost, got, tech: tech.size })),
      ...(this.players.some(q => q.horde) && { wave: [this.wave, Number.isFinite(this.nextWave()) ? Math.ceil(this.nextWave() / SPEED) : null, [...this.units.values()].filter(u => this.players[u.o]?.horde).length] }),
      clocks: this.clocks().map(c => ({ ...c, left: Math.ceil(c.left / SPEED) })),
      u: show(this.units).map(u => ({
        id: u.id, o: u.o, t: u.t, x: round(u.x), y: round(u.y), hp: Math.ceil(u.hp), m: Math.ceil(this.st(u.o, u.t).hp), a: u.act, f: u.f, ...far(u),
        ...(u.o === p && { route: route(u), stance: u.stance || 'active', ...(u.order?.k === 'gather' && { task: u.order.t }), ...((u.order?.advance || u.order?.resume) && { advancing: true }), c: u.ck, n: Math.floor(u.cn), idle: !u.order, ...(u.cargo.length && { load: u.cargo.map(v => v.t) }) }),
      })),
      b: show(this.blds).map(b => ({
        id: b.id, o: b.o, t: b.t, x: b.x, y: b.y, hp: Math.ceil(b.hp), m: Math.ceil(this.st(b.o, b.t).hp), p: Math.floor(b.p * 100) / 100, ...far(b),
        ...(b.o === p && { rally: b.rally, lap: b.lap, nup: b.cargo?.length, q: b.queue, qt: round(b.qt), n: b.n && Math.ceil(b.n) }),
      })),
      r,
      e: this.events.filter(e => e.o === p || e.to === p || me.vis[idx(e.x, e.y)] || (e.k === 'shot' && me.vis[idx(e.tx, e.ty)])),
      win: this.winner,
    };
  }

  // What someone watching a replay sees: everything.
  eye() {
    const all = new Uint8Array(N * N).fill(1);
    return this.watcher ??= { f: 0, w: 0, g: 0, s: 0, tech: new Set(), age: 0, pop: 0, cap: 0, vis: all, seen: all, known: new Map() };
  }

  // Everything already discovered, for a browser that (re)connects.
  memory(p) {
    setSize(this.size);
    const { seen, known } = this.players[p] || this.eye(), { players, mode, map } = this.setup;
    return { k: 'start', p, size: this.size, mode, map, dot: this.dot, players, water: this.water.join(''), seen: seen.join(''), res: [...known.values()] };
  }
}
