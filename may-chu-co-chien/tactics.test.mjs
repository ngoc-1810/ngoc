import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../tro-choi/co-chien/sim.js';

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
