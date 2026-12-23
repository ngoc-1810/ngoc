import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { relay } from "./loan-chien.mjs";
class Peer extends EventEmitter {
  readyState = 1; inbox = [];
  constructor() { super(); relay(this); }
  send(raw) { this.inbox.push(JSON.parse(raw)); }
  close() { this.readyState = 3; this.emit("close"); }
  act(msg) { this.emit("message", JSON.stringify(msg)); }
  get last() { return this.inbox.at(-1); }
}
test("Loạn chiến: tạo phòng, khách vào, chuyển tin hai chiều, chủ rời thì đóng phòng", () => {
  const host = new Peer();
  host.act({ t: "create", name: "A" });
  assert.equal(host.last.t, "room");
  assert.match(host.last.code, /^\d{6}$/);
  const code = host.last.code, guest = new Peer();
  guest.act({ t: "join", code, name: "B", team: 1 });
  assert.deepEqual(guest.last, { t: "room", code, id: 1, host: false });
  assert.deepEqual(host.last, { t: "peer", id: 1, name: "B", team: 1 });
  guest.act({ t: "me", x: 5 });
  assert.deepEqual(host.last, { t: "from", id: 1, d: { t: "me", x: 5 } });
  host.act({ t: "snap", e: [] });
  assert.deepEqual(guest.last, { t: "snap", e: [] });
  const other = new Peer();
  other.act({ t: "join", code: "000000" });
  assert.equal(other.last.t, "error");
  host.close();
  assert.equal(guest.last.t, "closed");
  assert.equal(guest.readyState, 3);
});
const KA = "khoa-cua-chu-phong", KB = "khoa-cua-khach-b";
test("Loạn chiến: rớt mạng thì giữ chỗ, đúng khoá mới vào lại được, quá 60 giây mới mất chỗ", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1e6 });
  try {
    const host = new Peer(), b = new Peer();
    host.act({ t: "create", key: KA });
    const { code } = host.last;
    b.act({ t: "join", code, key: KB, name: " Tí\u0000 " });
    assert.deepEqual(host.last, { t: "peer", id: 1, name: "Tí", team: 0 });
    b.close();
    assert.deepEqual(host.last, { t: "mat", id: 1 });
    const la = new Peer();
    la.act({ t: "join", code, key: "khoa-doan-mo-ne-nha", lai: true });
    assert.equal(la.last.t, "error");
    const b2 = new Peer();
    b2.act({ t: "join", code, key: KB, lai: true });
    assert.deepEqual(b2.last, { t: "room", code, id: 1, host: false });
    assert.deepEqual(host.last, { t: "ve", id: 1 });
    b2.act({ t: "me" });
    assert.deepEqual(host.last, { t: "from", id: 1, d: { t: "me" } });
    b2.act({ t: "hoi" });
    assert.deepEqual(b2.last, { t: "con" });
    host.close();
    assert.deepEqual(b2.last, { t: "chu", mat: true });
    const moi = new Peer();
    moi.act({ t: "join", code });
    assert.equal(moi.last.t, "error");
    mock.timers.tick(59e3);
    const host2 = new Peer();
    host2.act({ t: "join", code, key: KA, lai: true });
    assert.deepEqual(host2.inbox, [{ t: "room", code, id: 0, host: true }, { t: "ve", id: 1, chu: true }]);
    assert.deepEqual(b2.last, { t: "chu", mat: false });
    mock.timers.tick(5e3);
    host2.act({ t: "snap" });
    assert.deepEqual(b2.last, { t: "snap" });
    b2.close();
    mock.timers.tick(61e3);
    assert.deepEqual(host2.last, { t: "left", id: 1 });
    const c = new Peer();
    c.act({ t: "join", code, key: KB });
    c.act({ t: "leave" });
    assert.deepEqual(host2.last, { t: "left", id: 2 });
    const d = new Peer();
    d.act({ t: "join", code });
    host2.act({ t: "leave" });
    assert.equal(d.last.t, "closed");
  } finally { mock.timers.reset(); }
});
test("Loạn chiến: chủ phòng vào lại thì biết khách nào còn, khách nào đang mất mạng, khách nào đã rời", () => {
  const host = new Peer(), ds = [];
  host.act({ t: "create", key: KA });
  const { code } = host.last;
  for (let i = 1; i < 4; i++) { const p = new Peer(); p.act({ t: "join", code, key: KB + i }); ds.push(p); }
  host.close();
  ds[0].act({ t: "leave" }); ds[1].close(); // hai tin này chủ phòng không nhận được
  const host2 = new Peer();
  host2.act({ t: "join", code, key: KA, lai: true });
  assert.deepEqual(host2.inbox.slice(1), [{ t: "left", id: 1, chu: true }, { t: "mat", id: 2, chu: true }, { t: "ve", id: 3, chu: true }]);
  host2.act({ t: "leave" });
});
