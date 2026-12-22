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
