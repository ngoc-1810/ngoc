// Computer player. It gives the same orders a person could, through Game.command.
import { N, UNITS, BUILDINGS, TECHS, WILD, AGES, QUEUE_MAX, CARGO, refuse, shoreFits } from './rules.js';

// By level: villagers wanted, soldiers in a wave, ticks between two thoughts about money, sides of the army.
const LEVEL = [
  { folk: [10, 13, 16, 18], wave: 6, pause: 6, calm: 5400 },
  { folk: [13, 18, 22, 24], wave: 10, pause: 3, calm: 3000 },
  { folk: [15, 22, 26, 28], wave: 14, pause: 1, calm: 1800 },
  { folk: [16, 24, 28, 30], wave: 18, pause: 1, calm: 900 },
];
// Share of the villagers on each good, by age.
const JOBS = [{ f: 0.6, w: 0.4 }, { f: 0.5, w: 0.35, g: 0.05, s: 0.1 }, { f: 0.45, w: 0.25, g: 0.25, s: 0.05 }, { f: 0.4, w: 0.25, g: 0.3, s: 0.05 }];
const FROM = { f: ['berry', 'meat', 'farm', 'gazelle'], w: ['tree'], g: ['gold'], s: ['stone'] };
const PLAN = [['barracks', 'pit', 'granary'], ['market', 'range', 'stable'], ['gov', 'temple', 'academy', 'siege'], []];

// Giặc trong kiểu Thủ thành: quân nào rảnh thì kéo tới nhà gần nhất, gặp ai trên đường thì đánh.
export function raid(g, p) {
  const idle = [...g.units.values()].filter(u => u.o === p && !u.order && UNITS[u.t].atk);
  if (!idle.length) return;
  const lead = idle[0], far = e => Math.hypot(e.x - lead.x, e.y - lead.y);
  const goals = pool => [...pool.values()].filter(e => e.o !== WILD && e.t !== 'wall' && e.t !== 'artifact' && !UNITS[e.t]?.sea && !g.allied(e.o, p));
  const to = [goals(g.blds), goals(g.units)].find(list => list.length)?.reduce((a, b) => (far(a) <= far(b) ? a : b));
  if (!to) return;
  const near = idle.filter(u => Math.hypot(u.x - to.x, u.y - to.y) < 8), rest = idle.filter(u => !near.includes(u));
  if (near.length) g.command(p, { c: 'act', ids: near.map(u => u.id), id: to.id, x: to.x, y: to.y });
  if (rest.length) g.command(p, { c: 'move', ids: rest.map(u => u.id), x: to.x, y: to.y, advance: true, shape: 'line' });
}

// Mỗi ô đất mang số của đảo chứa nó, nước là 0. Nước không đổi trong trận nên chỉ tính một lần.
const isles = new WeakMap();
function islesOf(g) {
  if (isles.has(g.water)) return isles.get(g.water);
  const at = new Int32Array(N * N);
  let n = 0;
  for (let i = 0; i < N * N; i++) {
    if (g.water[i] || at[i]) continue;
    at[i] = ++n;
    for (const todo = [i]; todo.length;) {
      const j = todo.pop(), x = j % N;
      for (const k of [x && j - 1, x < N - 1 && j + 1, j - N, j + N]) if (k !== false && k >= 0 && k < N * N && !g.water[k] && !at[k]) { at[k] = n; todo.push(k); }
    }
  }
  isles.set(g.water, at);
  return at;
}

export function think(g, p, level) {
  const me = g.players[p], { folk, wave, pause, calm } = LEVEL[level], siege = g.setup.mode === 'waves'; // thủ thành: xây chòi, cả đội cùng giữ, vẫn để dành lên đời
  if (me.mind.next > g.tick) return;
  me.mind.next = g.tick + pause * 10;
  const order = m => g.command(p, m);
  const units = [...g.units.values()].filter(u => u.o === p), blds = [...g.blds.values()].filter(b => b.o === p);
  const men = units.filter(u => u.t === 'villager' && u.order?.k !== 'hide'); // dân đang làm việc được
  const folks = units.filter(u => u.t === 'villager').length + blds.reduce((n, b) => n + (b.cargo?.length || 0), 0); // kể cả dân đang nấp, để không luyện thừa
  const tc = blds.find(b => b.t === 'tc' && b.p === 1) || blds.find(b => b.t !== 'farm');
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), near = (list, to) => list.reduce((a, b) => (a && dist(a, to) <= dist(b, to) ? a : b), null);
  const can = t => !refuse(t, me, g.finished(p)), have = t => blds.filter(b => b.t === t).length;
  if (!tc) return;

  // ---------- defence ----------
  const army = units.filter(u => u.t !== 'villager' && UNITS[u.t].atk && !UNITS[u.t].sea), navy = units.filter(u => UNITS[u.t].sea && UNITS[u.t].atk);
  const rivals = [...g.units.values(), ...g.blds.values()].filter(e => e.o !== WILD && e.t !== 'artifact' && !g.allied(e.o, p));
  const raid = rivals.filter(e => !e.w && !UNITS[e.t].sea && g.sees(p,e) &&
    (dist(e,tc) < 14 || (level && UNITS[e.t].atk && men.some(u => dist(e,u) < 6))));
  if (raid.length) {
    const threat = e => dist(e,tc) + (UNITS[e.t].atk && e.t !== 'villager' ? 0 : 9);
    const target = raid.sort((a,b) => threat(a)-threat(b))[0];
    const available = army.length ? army : men.filter(u => dist(u,target) < 9 && u.order?.k !== 'build');
    const engaged = available.filter(u => u.order?.k === 'attack' && raid.some(e => e.id === u.order.id)).length;
    const needed = Math.max(0, (army.length ? (siege ? army.length : Math.max(3,raid.length*2)) : 5) - engaged);
    const defenders = available.filter(u => u.order?.k !== 'attack')
      .sort((a,b) => dist(a,target)-dist(b,target))
      .slice(0, needed);
    if (defenders.length) order({ c:'act', ids:defenders.map(u => u.id), id:target.id, x:target.x, y:target.y });
  }


  // Mức cao nhất điều quân trong trận: dồn đòn vào con sắp chết trong tầm, không phí đòn lên con đã đủ người đánh.
  if (level > 2) {
    const foes = rivals.filter(e => !e.w && !UNITS[e.t].sea && g.sees(p, e)), hits = new Map();
    const dmg = (u, e) => { const a = g.st(p, u.t), d = g.st(e.o, e.t); return Math.max(1, a.atk - ((a.range ? d.prc : d.arm) || 0)) + (a.bonus?.[e.t] || a.bonus?.[d.cls] || 0); };
    for (const u of foes.length ? army : []) {
      const reach = Math.max(1.6, (UNITS[u.t].range || 0) + 0.8), list = foes.filter(e => dist(u, e) <= reach && (hits.get(e.id) || 0) < e.hp);
      if (!list.length || UNITS[u.t].cls === 'siege') continue;
      const worth = e => (UNITS[e.t].atk && e.t !== 'villager' ? 1 : 0.4) * g.st(e.o, e.t).atk * dmg(u, e) / e.hp;
      const to = list.reduce((a, b) => (worth(a) >= worth(b) ? a : b));
      hits.set(to.id, (hits.get(to.id) || 0) + dmg(u, to) * 2);
      if (u.order?.id !== to.id) order({ c: 'act', ids: [u.id], id: to.id, x: to.x, y: to.y });
    }
  }

  if (level > 2 && !siege) { // toán đi xa mà gặp quân đông hơn hẳn thì rút về nhà gom thêm
    const suc = list => list.reduce((n, u) => n + Math.sqrt(u.hp * g.st(u.o, u.t).atk), 0), xa = army.filter(u => dist(u, tc) > 18);
    const lead = xa[0], quanh = lead && army.filter(u => dist(u, lead) < 10), dich = lead && rivals.filter(e => (e.w ? e.t === 'tower' : UNITS[e.t].atk && e.t !== 'villager') && !e.w && g.sees(p, e) && dist(e, lead) < 12);
    if (dich?.length && suc(quanh) < suc(dich) * 0.6) { order({ c: 'move', ids: quanh.map(u => u.id), x: tc.x, y: tc.y }); me.mind.lui = g.tick + 300; }
  }
  // Báo động khi giặc sát nhà chính đông hơn quân mình. Giặc đi hẳn hoặc quân mình đủ sức mới cho dân ra, ra sớm là chết hết.
  const giac = level ? raid.filter(e => UNITS[e.t].atk && e.t !== 'villager' && dist(e, tc) < 12).length : 0;
  if (me.chuong ? !giac || tc.t !== 'tc' || army.length > giac * 1.3 : giac > 2 && tc.t === 'tc' && tc.p === 1 && army.length < giac) return order({ c: 'chuong', on: !me.chuong }); // dừng lượt nghĩ này, kẻo phần dưới gọi dân vừa vào nấp ra làm

  // ---------- buildings ----------
  // Nhà ở đây có cắt đôi lối đi không: đi một vòng sát quanh nhà, chỗ trống phải liền một dải.
  const cuts = (x, y, w) => {
    const ring = [];
    for (let i = -1; i < w; i++) ring.push(g.open(x + i, y - 1));
    for (let i = -1; i < w; i++) ring.push(g.open(x + w, y + i));
    for (let i = w; i > -1; i--) ring.push(g.open(x + i, y + w));
    for (let i = w; i > -1; i--) ring.push(g.open(x - 1, y + i));
    return ring.filter((v, i) => v && !ring.at(i - 1)).length > 1;
  };
  // First free place close to a point, with a lane left open around it.
  const site = (t, to, room = t === 'farm' ? 0 : 1) => {
    const w = BUILDINGS[t].w;
    for (let r = 2; r < 16; r++)
      for (let k = 0; k < 8 * r; k++) {
        const a = k < 2 * r ? -r + k : k < 4 * r ? r : k < 6 * r ? r - (k - 4 * r) : -r, b = k < 2 * r ? -r : k < 4 * r ? -r + (k - 2 * r) : k < 6 * r ? r : r - (k - 6 * r);
        const x = Math.floor(to.x) + a, y = Math.floor(to.y) + b;
        let ok = x > 0 && y > 0 && x + w < N && y + w < N && shoreFits(g.water, t, x, y);
        for (let j = y - room; ok && j < y + w + room; j++)
          for (let i = x - room; ok && i < x + w + room; i++) ok = !g.grid[j * N + i] && !!me.seen[j * N + i];
        if (ok && (BUILDINGS[t].shore || t === 'farm' || !cuts(x, y, w))) return { x, y };
      }
    return null;
  };
  const raise = (t, to = tc) => {
    if (!can(t)) return false;
    // Chật quá (đảo nhỏ, rừng dày) thì bỏ lối đi quanh nhà, không thì kẹt mãi ở đời 1.
    const at = site(t, to) || site(t, to, 0), crew = at && near(men.filter(u => u.order?.k !== 'build'), at);
    if (!crew) return to !== tc && raise(t);
    order({ c: 'build', t, ids: [crew.id], ...at });
    return true;
  };
  for (const b of blds.filter(v => v.p < 1 && !men.some(u => u.order?.id === v.id))) { // abandoned foundations
    const u = near(men.filter(v => v.order?.k !== 'build'), b);
    if (u) order({ c: 'act', ids: [u.id], id: b.id, x: b.x, y: b.y });
  }
  const open = blds.filter(b => b.p < 1).length, missing = PLAN.slice(0, me.age + 1).flat().find(t => !have(t) && can(t));
  const known = t => [...g.res.values()].filter(r => r.t === t && me.seen[r.y * N + r.x]);
  if (me.cap - me.pop < 3 + me.age && me.cap < 50 && !blds.some(b => b.t === 'house' && b.p < 1)) raise('house');
  else if (open < 2) {
    const berry = near(known('berry'), tc), wood = near(known('tree'), tc), gold = near(known('gold'), tc);
    const farms = have('farm'), drop = good => blds.filter(b => BUILDINGS[b.t].drop?.includes(good));
    const wet = g.setup.map !== 'land' && !have('dock') && me.seen.reduce((best, v, i) => { const e = { x: i % N, y: Math.floor(i / N) }; return v && g.water[i] && (!best || dist(e, tc) < dist(best, tc)) ? e : best; }, null);
    const distant = (to, good) => to && Math.min(...drop(good).map(b => dist(b, to))) > 7;
    // Chỗ chật (đảo nhỏ) không đặt được nhà này thì thử nhà kế tiếp, khỏi kẹt mãi ở đời 1.
    for (const t of PLAN.slice(0, me.age + 1).flat().filter(t => !have(t) && can(t))) if (raise(t, { granary: berry, pit: wood }[t] || tc)) return;
    if (wet && raise('dock', wet)) return;
    if (farms < Math.ceil(folks * JOBS[me.age].f) - (berry ? 5 : 0) && raise('farm', blds.find(b => b.t === 'granary') || tc)) return;
    if (siege && have('tower') < 2 + level * 2 && raise('tower')) return;
    if (distant(wood, 'w')) raise('pit', wood);
    else if (me.age && distant(gold, 'g')) raise('pit', gold);
    else if (me.age && me.w > 400 && have('barracks') < 2 + level) raise('barracks');
    else if (level >= 2 && me.age === 3 && can('wonder') && me.f > 1500) raise('wonder');
  }

  // ---------- villagers ----------
  const jobs = !me.age ? JOBS[0] : siege ? { ...JOBS[me.age], s: 0.2 } // cần đá xây chòi
    : level && me.s >= 60 && me.age < 3 ? { ...JOBS[me.age], s: 0 } : JOBS[me.age]; // không xây chòi thì đá chỉ để ném, đừng phí dân đào
  const share = Object.fromEntries(Object.entries(jobs).map(([k, v]) => [k, me[k] > 700 ? v / 4 : v])), busy = { f: 0, w: 0, g: 0, s: 0 };
  for (const u of men) for (const k in FROM) if (u.order?.k === 'gather' && FROM[k].includes(u.order.t)) busy[k]++;
  for (const u of men) if (u.order?.prey) busy.f++;
  const taken = new Set(men.map(u => u.order?.id));
  const send = u => {
    for (const k of Object.keys(share).sort((a, b) => busy[a] / share[a] - busy[b] / share[b])) {
      const spots = FROM[k].flatMap(t => (t === 'farm' ? blds.filter(b => b.t === 'farm' && b.p === 1 && !taken.has(b.id)) 
        : t === 'gazelle' ? [...g.units.values()].filter(a => a.t === t && g.sees(p, a) && !me.age) : known(t)));
      const to = near(spots.filter(s => dist(s, tc) < 30), u);
      if (!to) continue;
      order({ c: 'act', ids: [u.id], id: to.id, x: to.x, y: to.y });
      taken.add(to.id);
      busy[k]++;
      return;
    }
  };
  for (const u of men.filter(v => !v.order)) send(u);
  // Once in a while move one worker from the fullest job to the emptiest.
  if (g.tick % 200 < pause * 10 && men.length > 6) {
    const over = Object.keys(busy).sort((a, b) => busy[b] - (share[b] || 0) * men.length - busy[a] + (share[a] || 0) * men.length)[0];
    const u = men.find(v => v.order?.k === 'gather' && FROM[over].includes(v.order.t) && v.cn < 2);
    if (u) send(u);
  }

  // ---------- money: market exchange, villagers, next age, upgrades and soldiers ----------
  const hasMarket = g.finished(p).has('market');
  if (hasMarket) {
    const buyCost = me.tech.has('gold2') ? 100 : 130;
    if (me.g < 150 && me.f > 600) order({ c: 'trade', side: 'sell', k: 'f' });
    else if (me.g < 150 && me.w > 600) order({ c: 'trade', side: 'sell', k: 'w' });
    else if (AGES[me.age + 1] && me.f < (AGES[me.age + 1].cost.f || 0) && me.g >= buyCost + 200) order({ c: 'trade', side: 'buy', k: 'f' });
  }
  const overseas = g.setup.map === 'islands' && !siege, boats = units.filter(u => u.t === 'transport'), load = Math.min(wave, 8); // load: đủ chừng này lính thì thuyền đi
  const done = blds.filter(b => b.p === 1 && b.queue.length < (level ? 2 : 1) && b.queue.length < QUEUE_MAX);
  const ageing = blds.some(b => b.queue.includes('age')), aim = AGES[me.age + 1];
  const saving = aim && !ageing && !missing && folks >= folk[me.age] * 0.7 && me.age < 1 + level;
  for (const b of done) {
    const queued = blds.flatMap(v => v.queue);
    if (b.t === 'tc' && !ageing) {
      if (folks >= folk[me.age] * 0.7 && me.age < 2 + level && can('age')) { order({ c: 'train', id: b.id, t: 'age' }); continue; }
      if (folks < folk[me.age] && !me.chuong && can('villager') && !b.queue.length) { order({ c: 'train', id: b.id, t: 'villager' }); continue; }
    }
    if (b.t === 'dock' && overseas && army.length >= load && boats.length + queued.filter(t => t === 'transport').length < Math.ceil(wave / CARGO) && can('transport')) { order({ c: 'train', id: b.id, t: 'transport' }); continue; }
    // Để dành lên đời, nhưng máy giỏi vẫn giữ một toán lính để không bị đánh úp lúc đang nghèo.
    if (saving && (siege ? army.length > 8 : !raid.length && !(level > 1 && me.age && army.length < 4 + 2 * level))) continue;
    const tech = Object.keys(TECHS).find(t => !(level && !siege && /^(tower|wall|stone)\d/.test(t)) && TECHS[t].at === b.t && can(t) && Object.entries(TECHS[t].cost).every(([k, n]) => me[k] > n * (3 - level * 0.5)));
    if (tech && (level || g.rnd(4) === 0)) { order({ c: 'train', id: b.id, t: tech }); continue; }
    const fish = units.filter(u => u.t === 'fishboat').length;
    const kinds = Object.keys(UNITS).filter(t => UNITS[t].from === b.t && can(t) && (t === 'fishboat' ? fish < 3 : UNITS[t].atk && t !== 'villager' && t !== 'scout' && !(overseas && UNITS[t].sea && navy.length > 2)));
    // The last kinds are the strongest.
    const cap = me.age ? 50 : raid.length ? 8 : 2;
    // Quần đảo: chừa dân số cho 3 thuyền cá, 2 thuyền chở quân, không thì thuyền kẹt mãi trong hàng chờ.
    const full = overseas ? army.length + navy.length + queued.filter(t => UNITS[t]?.atk && t !== 'villager').length >= 45 - folk[me.age] : army.length + navy.length >= 50 - folk[me.age];
    if (kinds.length && army.length < cap && !full) order({ c: 'train', id: b.id, t: level > 2 ? kinds.at(-1) : kinds[Math.max(g.rnd(kinds.length), g.rnd(kinds.length))] });
  }

  // ---------- fishing and attacks ----------
  for (const u of units.filter(v => v.t === 'fishboat' && !v.order)) {
    const to = near(known('fish'), u);
    if (to) order({ c: 'act', ids: [u.id], id: to.id, x: to.x, y: to.y });
  }
  const go = (list, size) => {
    const idle = list.filter(u => !u.order);
    if (level > 1 && size === wave) size = Math.min(wave, 6 + 2 * me.age); // đời thấp thì đánh sớm bằng toán nhỏ, đừng ngồi chờ đủ quân
    if (idle.length < size || g.tick < calm) return;
    const to = near(rivals.filter(e => e.w && e.t !== 'wall'), idle[0]) || near(rivals, idle[0]);
    if (!to) return;
    if (level && list === army) {
      // Keep the closest troops home. Advance in formation and engage along the way.
      const reserve = Math.min(level * 2, Math.floor(army.length / 4));
      const squad = idle.sort((a,b) => dist(a,tc)-dist(b,tc)).slice(reserve);
      if (!squad.length) return;
      const slow = squad.some(u => u.t === 'catapult');
      order({ c:'move', ids:squad.map(u => u.id), x:to.x, y:to.y,
        advance:true, shape:slow ? 'loose' : 'line' });
    } else order({ c:'act', ids:idle.map(u => u.id), id:to.id, x:to.x, y:to.y });
  };
  // Quần đảo: lính có địch trên cùng đảo thì đánh, còn lại xuống thuyền sang đổ bộ cạnh nhà địch gần nhất.
  const ferry = () => {
    const isle = islesOf(g), on = u => isle[Math.floor(u.y) * N + Math.floor(u.x)], groups = new Map(), homes = rivals.filter(e => e.w && e.t !== 'wall');
    const shares = (e, n) => { for (let y = Math.floor(e.y) - 1; y <= e.y + (e.w || 0); y++) for (let x = Math.floor(e.x) - 1; x <= e.x + (e.w || 0); x++) if (isle[y * N + x] === n) return true; };
    for (const u of army.filter(v => !v.order)) groups.set(on(u), [...(groups.get(on(u)) || []), u]);
    for (const [n, list] of groups) {
      const to = near(homes.filter(e => shares(e, n)), list[0]) || near(rivals.filter(e => shares(e, n)), list[0]);
      if (to) { order({ c: 'move', ids: list.map(u => u.id), x: to.x, y: to.y, advance: true, shape: 'line' }); groups.delete(n); }
      else if (n === on(tc)) list.sort((a, b) => dist(a, tc) - dist(b, tc)).splice(0, Math.min(level * 2, Math.floor(army.length / 4))); // để lại quân giữ nhà
    }
    for (const s of boats.filter(v => !v.order && !army.some(u => u.order?.k === 'board' && u.order.id === v.id))) {
      const to = near(homes.filter(e => e.t !== 'dock'), s) || near(rivals.filter(e => !UNITS[e.t]?.sea && e.t !== 'dock'), s), room = CARGO - s.cargo.length;
      if (s.cargo.length >= load / 2) { if (to) order({ c: 'move', ids: [s.id], x: to.x, y: to.y }); continue; }
      const crew = [...groups.values()].find(list => list.length >= load - s.cargo.length);
      if (crew && !raid.length && g.tick >= calm) order({ c: 'act', ids: crew.splice(0, room).map(u => u.id), id: s.id, x: s.x, y: s.y });
    }
  };
  if (overseas) ferry();
  else if (!raid.length && !siege && !(me.mind.lui > g.tick)) go(army, !rivals.some(e => !e.w) ? 1 : me.mind.out ? 3 : wave);
  me.mind.out = army.filter(u => u.order?.k === 'attack').length >= wave / 2;
  go(navy, 3);
}
