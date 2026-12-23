import test from 'node:test';
import assert from 'node:assert/strict';
import { think } from '../tro-choi/co-chien/ai.js';
import { Game } from '../tro-choi/co-chien/sim.js';
import { stats, TICK, SPEED, WAVES, WAVE_FIRST, WAVE_GAP } from '../tro-choi/co-chien/rules.js';

function field() {
  const game = new Game({ seed: 77 });
  // Clear a small exercise field away from both starting towns.
  for (let y = 28; y < 41; y++) game.wall.fill(0, y * game.size + 20, y * game.size + 50);
  return game;
}

test('Cờ tập kết thuộc chủ nhà, dân mới đi hái quả và lệnh được lưu', () => {
  const g = field();
  const home = [...g.blds.values()].find(b => !b.o && b.t === 'tc');
  const berry = g.view(0).r.find(r => r.t === 'berry');
  const order = { c: 'rally', id: home.id, source: berry.id, x: berry.x, y: berry.y };
  g.command(1, order);
  assert.equal(home.rally, undefined);
  g.command(0, order);
  const restored = Game.load(g.save());
  const unit = restored.spawn(0, 'villager', restored.blds.get(home.id));
  assert.equal(unit.order.id, berry.id);
  assert.equal(restored.view(0).u.find(u => u.id === unit.id).task, 'berry');
  for (let i = 0; i < 120 && !unit.cn; i++) restored.step();
  assert.ok(unit.cn > 0);
  restored.command(0, { ...order, clear: true });
  assert.equal(restored.blds.get(home.id).rally, undefined);
});

test('Hàng ngang đặt cung sau lính chùy, giãn cách và không nhận quân địch', () => {
  const g = field();
  const troops = ['bowman', 'clubman', 'clubman', 'clubman', 'clubman', 'clubman'].map(t => g.born(0,t,24,34));
  const other = g.born(1,'clubman',23,35);
  const cmd = { c:'move', x:40, y:34, ids:[...troops, other].map(u => u.id), shape:'line' };
  g.command(0, cmd);
  assert.ok(troops[0].order.x < troops[1].order.x);
  assert.equal(other.order,null);
  g.command(0, { ...cmd, shape:'loose' });
  const targets = troops.map(u => u.order);
  for (const a of targets) for (const b of targets)
    if (a !== b) assert.ok(Math.hypot(a.x-b.x,a.y-b.y) >= 2);
});

test('Tiến công dọc đường, hạ địch và đi tiếp tới đúng đích', () => {
  const g = field();
  const unit = g.born(0,'clubman',24.5,34.5);
  const target = g.born(1,'villager',31.5,36.5);
  target.hp = 1;
  g.command(0,{ c:'move', ids:[unit.id], x:42, y:34, advance:true });
  for (let i = 0; i < 250 && unit.order; i++) g.step();
  assert.ok(!g.units.has(target.id));
  assert.ok(Math.hypot(unit.x-42.5,unit.y-34.5) < .1);
});

test('Dừng giữa giao tranh xóa đích cũ', () => {
  const g = field();
  const unit = g.born(0,'clubman',24.5,34.5);
  const target = g.born(1,'villager',28.5,34.5);
  g.command(0,{ c:'move', ids:[unit.id], x:42, y:34, advance:true });
  for (let i=0; i<6; i++) g.step();
  assert.equal(unit.order.resume.x,42.5);
  g.command(0,{ c:'stop',ids:[unit.id] });
  g.remove(target);
  g.step();
  assert.equal(unit.order,null);
});

test('Tiền đồn cấp cùng quân và chỗ ở cho hai đội trên mọi loại bản đồ', () => {
  for (const map of ['land','coast','islands']) {
    const g = new Game({seed: 1810, map, mode: 'outpost'});
    g.step();
    for (const side of [0,1]) {
      const own = g.view(side).u.filter(u => u.o === side);
      assert.deepEqual(own.map(u => u.t).sort(), ['bowman','clubman','clubman','scout','villager','villager','villager']);
      assert.equal(g.players[side].cap,8);
      assert.equal(g.players[side].pop,7);
      assert.ok(own.every(u => g.open(u.x,u.y,false)));
    }
  }
  const normal = new Game({seed: 1810});
  normal.step();
  assert.equal(normal.players[0].pop,3);
  assert.equal(normal.players[0].cap,4);
});

test('Nối chặng khi giao tranh, lưu trận và đi hết đường', () => {
  const g = field();
  const u = g.born(0,'clubman',24.5,34.5);
  const enemy = g.born(1,'villager',28.5,34.5);
  const move = {c:'move', ids:[u.id], x:42, y:34, advance:true};
  g.command(0,move);
  for (let i=0; i<6; i++) g.step();
  assert.ok(u.order.resume);
  g.command(0,{...move, append:true, advance:false, y:38});
  const route = (p) => g.view(p).u.find(v => v.id === u.id)?.route;
  assert.deepEqual(route(0), [[42.5,34.5,1],[42.5,38.5,0]]);
  assert.equal(route(1), undefined);
  g.remove(enemy);
  const restored = Game.load(g.save());
  const v = restored.units.get(u.id);
  for (let i=0; i<400 && v.order; i++) restored.step();
  assert.ok(Math.hypot(v.x-42.5,v.y-38.5) < .1);
});

test('Giới hạn tám điểm, thay lệnh và dừng cả đội', () => {
  const g = field();
  const team = [24,25].map(x => g.born(0,'clubman',x,34));
  const move = {c:'move', ids:team.map(u=>u.id), y:34, append:true};
  for(let x=29;x<40;x++) g.command(0,{...move,x});
  for(const u of team) assert.equal(u.order.pending.length,7);
  g.command(0,{...move,x:40,append:false});
  for(const u of team) assert.equal(u.order.pending,undefined);
  g.command(0,{...move,x:41});
  g.command(0,{c:'stop',ids:move.ids});
  for(const u of team) assert.equal(u.order,null);
});


test('Máy khó giữ bốn quân gần nhà và tiến công theo đội hình', () => {
  const g = field();
  const home = [...g.blds.values()].find(b => !b.o && b.t === 'tc');
  const army = Array.from({length:16},(_,i)=>g.born(0,'clubman',home.x+i*.25,home.y));
  g.tick = 2000;
  g.players[0].w = 0;
  think(g,0,2);
  assert.ok(army.slice(0,4).every(u=>!u.order));
  assert.ok(army.slice(4).every(u=>u.order?.advance));
});

test('Máy cử ba lính gần nhất bảo vệ dân ở xa nhà', () => {
  const g = field();
  g.born(0,'villager',34,34);
  const enemy = g.born(1,'clubman',35,34);
  const army = [32,31,30,29,28].map(x=>g.born(0,'clubman',x,34));
  g.players[0].vis.fill(1);
  g.players[0].w = 0;
  think(g,0,1);
  assert.ok(army.slice(0,3).every(u=>u.order?.id===enemy.id));
  g.tick += 30;
  think(g,0,1);
  assert.ok(army.slice(3).every(u=>!u.order));
});

test('Tương khắc quân đội: lính giáo khắc kỵ, máy bắn và voi phá thành', () => {
  const noTech = new Set();
  const dmg = (atkType, defType) => {
    const d = stats(atkType, noTech);
    const own = stats(defType, noTech);
    return Math.max(1, d.atk - (d.range ? own.prc : own.arm)) + (d.bonus?.[defType] || d.bonus?.[own.cls] || 0);
  };
  assert.equal(dmg('hoplite', 'cavalry'), 17 + 5);
  assert.equal(dmg('catapult', 'wall'), 50 + 30);
  assert.equal(dmg('elephant', 'tower'), 15 + 10);
  assert.equal(dmg('ballista', 'catapult'), 40 + 15);
  assert.equal(dmg('ballista', 'clubman'), 40 + 4);
});

test('Chợ mua bán tài nguyên bằng vàng và cải thiện tỷ giá khi có Đúc tiền', () => {
  const g = field();
  const me = g.players[0];
  g.blds.set(9999, { id: 9999, o: 0, t: 'market', x: 22, y: 22, w: 3, hp: 350, m: 350, p: 1, queue: [], qt: 0 });
  me.f = 200;
  me.g = 0;
  g.command(0, { c: 'trade', side: 'sell', k: 'f' });
  assert.equal(me.f, 100);
  assert.equal(me.g, 75);
  me.g = 130;
  g.command(0, { c: 'trade', side: 'buy', k: 'w' });
  assert.equal(me.g, 0);
  assert.equal(me.w, 300);
  me.tech.add('gold2');
  me.f = 100;
  g.command(0, { c: 'trade', side: 'sell', k: 'f' });
  assert.equal(me.f, 0);
  assert.equal(me.g, 100);
  g.command(0, { c: 'trade', side: 'buy', k: 's' });
  assert.equal(me.g, 0);
  assert.equal(me.s, 250);
});

test('Máy biết bán tài nguyên thừa tại Chợ khi thiếu vàng', () => {
  const g = field();
  const me = g.players[0];
  g.blds.set(9998, { id: 9998, o: 0, t: 'market', x: 22, y: 22, w: 3, hp: 350, m: 350, p: 1, queue: [], qt: 0 });
  me.f = 800;
  me.g = 0;
  me.mind.next = 0;
  think(g, 0, 2);
  assert.equal(me.g, 75);
});

test('Tuần tra tiếp tục sau giao tranh, lưu được và dừng bằng lệnh mới', () => {
  const g = field();
  const u = g.born(0, 'clubman', 24.5, 34.5);
  const dân = g.born(0, 'villager', 21.5, 30.5);
  const địch = g.born(1, 'villager', 28.5, 34.5);
  địch.hp = 1;
  g.command(0, { c:'move', patrol:true, ids:[u.id, dân.id, địch.id], x:37, y:34 });
  assert.deepEqual(u.order.patrol, [24.5, 34.5]);
  assert.equal(dân.order, null);
  assert.equal(địch.order, null);
  assert.equal(g.view(0).u.find(a => a.id === u.id).route[0][2], 2);
  for(let i=0;i<240 && g.units.has(địch.id);i++)g.step();
  assert.ok(!g.units.has(địch.id));
  const lầnHai = Game.load(g.save());
  const lính = lầnHai.units.get(u.id);
  let trởVề = false;
  for(let i=0;i<220;i++){lầnHai.step();if(lính.order?.x===24.5){trởVề=true;break;}}
  assert.ok(trởVề);
  lầnHai.command(0,{c:'stop',ids:[u.id]});
  lầnHai.step();
  assert.equal(lính.order,null);
});

test('Giữ vị trí bắn trong tầm nhưng không đuổi; không tự đánh vẫn nhận lệnh đánh', () => {
  let g = field();
  let bow = g.born(0,'bowman',24.5,34.5);
  const foe = g.born(1,'villager',30.5,34.5), own = g.born(0,'villager',25.5,33.5);
  g.command(0,{c:'stance',stance:'hold',ids:[bow.id,foe.id,own.id]});
  assert.equal(foe.stance,undefined);
  assert.equal(own.stance,undefined);
  g.command(0,{c:'stance',stance:'unknown',ids:[bow.id]});
  assert.equal(bow.stance,'hold');
  const before=foe.hp;
  for(let i=0;i<20;i++)g.step();
  assert.equal(bow.x,24.5);
  assert.equal(foe.hp,before);
  foe.x=26.5;
  for(let i=0;i<20;i++)g.step();
  assert(foe.hp<before);
  assert.equal(bow.x,24.5);
  g.command(0,{c:'stance',stance:'passive',ids:[bow.id]});
  const foeId = foe.id;
  g=Game.load(g.save());bow=g.units.get(bow.id);
  const health=g.units.get(foeId).hp;
  for(let i=0;i<20;i++)g.step();
  assert.equal(g.units.get(foeId).hp,health);
  assert.equal(g.view(0).u.find(u=>u.id===bow.id).stance,'passive');
  assert.equal(g.view(1).u.find(u=>u.id===bow.id)?.stance,undefined);
  g.command(0,{c:'act',id:foeId,x:26,y:34,ids:[bow.id]});
  for(let i=0;i<20;i++)g.step();
  assert((g.units.get(foeId)?.hp??0)<health);
});

test('Chia lượt luyện và cờ chung giữa các nhà hợp lệ, không vượt ngân sách', () => {
  const g = field();
  const a = [...g.blds.values()].find(b => b.o === 0 && b.t === 'tc');
  const b = g.raise(0,'tc',25,30), enemy = g.raise(1,'tc',30,30), site = g.raise(0,'tc',35,30);
  b.p = enemy.p = 1;
  const ids = [a.id, b.id, b.id, enemy.id, site.id];
  const order = {c:'train', id:a.id, ids, t:'villager', count:5};
  g.players[0].f = 260;
  g.command(0, order);
  assert.deepEqual([a,b,enemy,site].map(v => v.queue.length), [3,2,0,0]);
  assert.equal(g.players[0].f,10);
  g.players[0].f = 55;
  g.command(0, order);
  assert.equal(b.queue.length,3);
  assert.equal(g.players[0].f,5);
  const flag = {c:'rally', id:a.id, ids, x:28, y:34};
  g.command(0, flag);
  assert.deepEqual(a.rally, {x:28,y:34});
  assert.deepEqual(b.rally, a.rally);
  assert.equal(enemy.rally,undefined);
  assert.equal(site.rally,undefined);
  g.command(0, {...flag,clear:true});
  assert.equal(b.rally,undefined);
});

test('Huỷ theo vị trí và chỉ đặt lại tiến độ khi huỷ mục đầu', () => {
  const g = field(), b = [...g.blds.values()].find(v => v.o === 0 && v.t === 'tc');
  g.players[0].f = 0;
  b.queue = ['villager','villager','age'];
  b.qt = 7;
  const cancel = {c:'cancel', id:b.id, index:1, t:'villager'};
  g.command(1,cancel);
  g.command(0,{...cancel,index:-1});
  g.command(0,cancel);
  g.command(0,cancel);
  assert.deepEqual(b.queue,['villager','age']);
  assert.equal(b.qt,7);
  assert.equal(g.players[0].f,50);
  g.command(0,{...cancel,index:0});
  assert.equal(b.qt,0);
  assert.deepEqual(b.queue,['age']);
});
test('Thủ thành: giặc kéo tới từng đợt, phá trại chưa thắng, qua hết các đợt mới thắng', () => {
  const make = extra => new Game({ mode: 'waves', seed: 5, players: [{ civ: 'rome' }, { civ: 'greece', ai: 0 }, { civ: 'egypt', ai: 1, team: 5 }], ...extra });
  const g = make(), foes = () => [...g.units.values()].filter(u => g.players[u.o]?.horde);
  assert.deepEqual(g.players.map(p => !!p.horde), [false, true, true]);
  assert.equal(g.players[1].team, g.players[2].team); // giặc không đánh nhau
  g.step();
  assert.equal(foes().length, 0);
  for (const b of [...g.blds.values()]) if (g.players[b.o].horde) g.remove(b);
  g.step();
  assert.equal(g.winner, null);
  const wood = g.players[0].w;
  for (let k = 1; k <= WAVES.length; k++) {
    g.tick = Math.ceil((WAVE_FIRST + (k - 1) * WAVE_GAP) / TICK / SPEED);
    g.step();
    assert.equal(g.wave, k);
    assert.ok(foes().length >= Object.keys(WAVES[k - 1]).length);
    for (let i = 0; i < 11; i++) g.step();
    assert.ok(foes().every(u => u.order), 'giặc phải kéo đi, không đứng yên');
    assert.equal(g.view(0).wave[0], k);
    for (const u of foes()) g.remove(u);
    assert.equal(g.winner, null);
    g.step();
  }
  assert.ok(g.players[0].w > wood);
  assert.equal(g.winner, 0);
  // Máy cùng đội với người chơi là đồng minh, không phải giặc.
  assert.equal(new Game({ mode: 'waves', seed: 5, players: [{}, { ai: 1, team: 0 }, { ai: 1 }] }).players[1].horde, undefined);
  // Hai người vào phòng mặc định khác đội: vào trận phải thành đồng minh.
  const doi = new Game({ mode: 'waves', seed: 5, players: [{}, {}, { ai: 1 }] }).players;
  assert.equal(doi[0].team, doi[1].team); assert.notEqual(doi[0].team, doi[2].team); assert.ok(!doi[1].horde);
  // Lưu rồi mở lại vẫn đúng đợt; ván khác kiểu không có giặc.
  assert.equal(Game.load(g.save()).wave, WAVES.length);
  assert.equal(new Game({ seed: 5, players: [{}, { ai: 1 }] }).nextWave(), Infinity);
});

test('Quần đảo: máy chở lính sang đổ bộ rồi phá nhà địch', () => {
  const g = new Game({ map: 'islands', seed: 11, players: [{ ai: 1 }, {}] });
  const [home, foe] = [0, 1].map(o => [...g.blds.values()].find(b => b.o === o && b.t === 'tc'));
  for (let i = 0; i < 14; i++) g.born(0, 'axeman', ...g.beside(home, i));
  g.born(0, 'transport', ...g.beside(home, 0, true));
  g.tick = 3000; // qua thời gian máy chưa đánh
  for (let i = 0; i < 4000 && g.blds.has(foe.id); i++) g.step();
  assert.ok(!g.blds.has(foe.id), 'nhà chính địch phải bị phá');
  assert.ok([...g.units.values()].filter(u => u.o === 0 && u.t === 'axeman').some(u => Math.hypot(u.x - home.x, u.y - home.y) < 18), 'vẫn để lại lính giữ nhà');
});

test('Lính lên thuyền được dù bờ gần thuyền nhất kín cây', () => {
  const g = new Game({ map: 'islands', seed: 11 });
  const home = [...g.blds.values()].find(b => !b.o && b.t === 'tc');
  const team = Array.from({ length: 10 }, (_, i) => g.born(0, 'axeman', ...g.beside(home, i)));
  const ship = g.born(0, 'transport', ...g.beside(home, 0, true));
  g.command(0, { c: 'act', ids: team.map(u => u.id), id: ship.id, x: ship.x, y: ship.y });
  for (let i = 0; i < 900; i++) g.step();
  assert.equal(ship.cargo.length, 10);
});

const nhaChinh = (g, o = 0) => [...g.blds.values()].find(b => b.o === o && b.t === 'tc');
const danCua = (g, o = 0) => [...g.units.values()].filter(u => u.o === o && u.t === 'villager');

test('Báo động: dân vào nhà chính nấp và bắn địch, hết báo động thì ra làm tiếp việc cũ', () => {
  let g = new Game({ seed: 77 });
  const tree = [...g.res.values()].find(r => r.t === 'tree' && g.sees(0, r)), ids = danCua(g).map(u => u.id);
  g.command(0, { c: 'act', ids, id: tree.id, x: tree.x, y: tree.y });
  g.command(0, { c: 'chuong', on: true });
  for (let i = 0; i < 300 && danCua(g).length; i++) g.step();
  assert.equal(nhaChinh(g).cargo.length, 3);
  g = Game.load(g.save());
  g.step();
  assert.equal(g.players[0].pop, 3);
  const tc = nhaChinh(g), foe = g.born(1, 'clubman', ...g.beside(tc));
  for (let i = 0; i < 400 && g.units.has(foe.id); i++) g.step();
  assert.ok(!g.units.has(foe.id));
  g.command(0, { c: 'chuong', on: false });
  assert.deepEqual(danCua(g).map(u => u.order.k), ['gather', 'gather', 'gather']);
  assert.equal(tc.cargo, undefined);
});

test('Báo động: nhà bị phá thì dân thoát ra, đầu hàng thì không sót dân', () => {
  const g = new Game({ seed: 77 });
  const nap = () => { g.command(0, { c: 'chuong', on: true }); for (let i = 0; i < 300 && danCua(g).length; i++) g.step(); assert.equal(danCua(g).length, 0); };
  nap();
  g.command(0, { c: 'chuong', on: false });
  assert.equal(danCua(g).length, 3);
  nap();
  const sau = Game.load(g.save());
  g.remove(nhaChinh(g));
  assert.equal(danCua(g).length, 3);
  sau.command(0, { c: 'resign' });
  assert.ok(![...sau.units.values(), ...sau.blds.values()].some(e => e.o === 0));
});

test('Ruộng hết thức ăn thì tự trả gỗ gieo lại; tắt hoặc thiếu gỗ thì mất ruộng', () => {
  for (const [gieo, go, con] of [[true, 100, true], [false, 100, false], [true, 10, false]]) {
    const g = field(), u = danCua(g)[0], farm = g.raise(0, 'farm', 30, 30);
    Object.assign(farm, { p: 1, n: 0.1 });
    Object.assign(u, { x: 31.5, y: 31.5 });
    g.players[0].w = go;
    g.command(0, { c: 'gieo', on: gieo });
    g.command(0, { c: 'act', ids: [u.id], id: farm.id, x: 30, y: 30 });
    for (let i = 0; i < 20; i++) g.step();
    assert.equal(g.blds.has(farm.id), con);
    assert.equal(g.players[0].w, con ? go - 75 : go);
    if (!con) continue;
    for (let i = 0; i < 400 && farm.p < 1; i++) g.step();
    g.step();
    assert.equal(farm.p, 1);
    assert.deepEqual([u.order.k, u.order.id], ['gather', farm.id]);
  }
});

test('Ngựa do thám tự mở bản đồ, không đánh ai, xong thì dừng', () => {
  const g = new Game({ seed: 77 }), u = g.born(0, 'scout', ...g.beside(nhaChinh(g))), thay = () => g.players[0].seen.reduce((n, v) => n + v, 0);
  g.step();
  const dau = thay();
  g.command(1, { c: 'explore', ids: [u.id] });
  assert.equal(u.order, null);
  g.command(0, { c: 'explore', ids: [u.id, danCua(g)[0].id] });
  assert.equal(danCua(g)[0].order, null);
  for (let i = 0; i < 6000 && u.order; i++) { u.hp = 60; g.step(); }
  assert.equal(u.order, null);
  assert.ok(thay() > g.size ** 2 * 0.8 && thay() > dau * 3);
});

test('Luyện lặp: tự luyện tiếp khi đủ tiền, đủ chỗ; huỷ hoặc tắt thì thôi', () => {
  const g = new Game({ seed: 77 }), tc = nhaChinh(g), me = g.players[0], chay = n => { for (let i = 0; i < n; i++) g.step(); };
  me.f = 1000;
  g.command(1, { c: 'lap', id: tc.id, on: true });
  assert.equal(tc.lap, undefined);
  g.command(0, { c: 'lap', id: tc.id, on: true });
  chay(20);
  assert.equal(tc.queue.length, 0); // chưa chọn loại quân
  g.command(0, { c: 'train', id: tc.id, t: 'villager' });
  chay(700);
  assert.equal(danCua(g).length, 4); // nhà chính chỉ đủ chỗ cho 4 người
  assert.equal(me.f, 950); // hết chỗ thì không giữ tiền trong hàng chờ
  me.f = 1000;
  Object.assign(g.raise(0, 'house', ...g.beside(tc).map(Math.floor)), { p: 1 });
  chay(300);
  assert.ok(danCua(g).length > 4);
  g.command(0, { c: 'cancel', id: tc.id });
  chay(20);
  assert.equal(tc.queue.length, 0);
  g.command(0, { c: 'lap', id: tc.id, on: false });
  assert.equal(tc.lap, undefined);
});

test('Máy rung báo động khi giặc đông hơn quân nhà, giặc đi thì cho dân ra; máy dễ thì không', () => {
  for (const [level, rung] of [[2, true], [0, false]]) {
    const g = new Game({ seed: 77 }), tc = nhaChinh(g), me = g.players[0];
    const giac = [0, 1, 2, 3].map(i => g.born(1, 'clubman', ...g.beside(tc, i)));
    think(g, 0, level);
    assert.equal(me.chuong, rung);
    if (!rung) continue;
    for (let i = 0; i < 100 && danCua(g).length; i++) g.step();
    assert.ok(tc.cargo.length);
    me.mind.next = 0;
    think(g, 0, level);
    assert.equal(me.chuong, true); // giặc còn đó thì chưa cho ra
    for (const u of giac) g.remove(u);
    me.mind.next = 0;
    think(g, 0, level);
    assert.equal(me.chuong, false);
    assert.equal(danCua(g).length, 3);
  }
});

test('Nhà có dân nấp bắn tới lính cung đang đứng bắn từ xa', () => {
  const g = new Game({ seed: 77 }), tc = nhaChinh(g);
  g.command(0, { c: 'chuong', on: true });
  for (let i = 0; i < 300 && danCua(g).length; i++) g.step();
  const foe = g.born(1, 'bowman', tc.x + tc.w + 5, tc.y + 1.5), dau = foe.hp;
  for (let i = 0; i < 20; i++) g.step();
  assert.ok(foe.hp < dau);
});
