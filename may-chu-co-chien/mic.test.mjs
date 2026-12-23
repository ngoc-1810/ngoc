import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { welcome } from '../tro-choi/co-chien/rooms.js';
class Peer extends EventEmitter {
  readyState = 1; inbox = [];
  constructor(hello) { super(); welcome(this); this.act(hello); }
  send(raw) { this.inbox.push(JSON.parse(raw)); }
  close() { this.readyState = 3; this.emit('close'); }
  act(m) { this.emit('message', JSON.stringify(m)); }
  get mic() { return this.inbox.filter(m => m.k === 'mic').map(({ from, d }) => [from, d]); }
}
test('Cổ Chiến: lời chào mic chỉ tới đồng đội, vào trận tính theo đội trong trận', () => {
  const a = new Peer({ c: 'create', name: 'A' }), code = a.inbox.find(m => m.k === 'room').room;
  const b = new Peer({ c: 'join', room: code, name: 'B' }), c = new Peer({ c: 'join', room: code, name: 'C' });
  b.act({ c: 'me', team: 0 }); a.act({ c: 'me', team: 0 }); c.act({ c: 'me', team: 1 });
  a.act({ c: 'mic', to: 1, d: 'x' }); a.act({ c: 'mic', to: 2, d: 'lọt' }); a.act({ c: 'mic', to: 0, d: 'lọt' });
  for (const to of [9, -1, 'length', null]) a.act({ c: 'mic', to, d: 'lọt' });
  assert.deepEqual(b.mic, [[0, 'x']]); assert.deepEqual(c.mic, []); assert.deepEqual(a.mic, []);
  a.act({ c: 'go' });
  b.act({ c: 'mic', to: 0, d: 'y' }); c.act({ c: 'mic', to: 0, d: 'lọt' });
  assert.deepEqual(a.mic, [[1, 'y']]);
  a.close(); b.close(); c.close();
});
test('Cổ Chiến: rớt mạng ở phòng chờ vẫn giữ ghế, rời hẳn thì mất, ra hiệu chỉ tới cùng đội', () => {
  const cuoi = (p, k) => p.inbox.findLast(m => m.k === k);
  const a = new Peer({ c: 'create', name: 'A' }), code = cuoi(a, 'room').room;
  const b = new Peer({ c: 'join', room: code, name: 'B', civ: 'daiviet' }), c = new Peer({ c: 'join', room: code, name: 'C' }), khoa = cuoi(a, 'room').token;
  c.act({ c: 'leave' });
  assert.deepEqual(cuoi(a, 'lobby').seats.map(s => s.name), ['A', 'B']);
  a.close();
  assert.deepEqual(cuoi(b, 'lobby').seats.map(s => s.mat), [true, false]); assert.equal(cuoi(b, 'lobby').host, true);
  assert.ok(!JSON.stringify(cuoi(b, 'lobby')).includes(khoa));
  const a2 = new Peer({ c: 'join', room: code, cu: khoa });
  assert.deepEqual([cuoi(a2, 'lobby').i, cuoi(a2, 'lobby').host, cuoi(b, 'lobby').host], [0, true, false]);
  const la = new Peer({ c: 'join', room: code, cu: khoa, name: 'Lạ' }); // ghế đang có người thì khoá cũ không giành được
  assert.equal(cuoi(la, 'lobby').i, 2); assert.equal(a2.readyState, 1);
  a2.act({ c: 'hoi' }); assert.ok(cuoi(a2, 'con'));
  b.act({ c: 'me', team: 0 }); a2.act({ c: 'me', team: 0 }); la.act({ c: 'me', team: 1 });
  a2.act({ c: 'go' });
  for (const m of [{ i: 9, x: 1, y: 1 }, { i: 1, x: 'a', y: 1 }, { i: 1, x: 3, y: 4 }, { i: 2, x: 5, y: 6 }]) a2.act({ c: 'hieu', ...m });
  const nhan = p => p.inbox.filter(m => m.k === 'hieu').map(({ from, i, x, y }) => [from, i, x, y]);
  assert.deepEqual([nhan(a2), nhan(b), nhan(la)], [[[0, 1, 3, 4]], [[0, 1, 3, 4]], []]);
  a2.close(); b.close(); la.close();
});
