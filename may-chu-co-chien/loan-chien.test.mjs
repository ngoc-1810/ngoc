import test from "node:test";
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
