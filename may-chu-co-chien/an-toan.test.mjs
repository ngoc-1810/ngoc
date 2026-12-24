import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { table } from "./tables.mjs";
import { relay } from "./loan-chien.mjs";
import { welcome, store } from "../tro-choi/co-chien/rooms.js";
import { server } from "./server.js";

class Socket extends EventEmitter {
  readyState = 1; tin = [];
  send(x) { this.tin.push(JSON.parse(x)); }
  close() { this.readyState = 3; }
}
// {toString: 1} đổi sang chữ hay số là văng lỗi; "length", "at" là tên có sẵn của mọi mảng.
const LA = [{ toString: 1, valueOf: 1 }, {}, [], ["vua"], null, -1, 0, 1, 1e9, "", "length", "at", "__proto__", true];
const vao = (ham, dau = []) => { const w = new Socket(); ham(w); for (const m of dau) w.emit("message", JSON.stringify(m)); return w; };

test("tin rác từ người lạ không làm văng lỗi ra ngoài (văng là sập máy chủ, mất mọi phòng)", () => {
  mock.method(console, "error", () => {});
  const cc = vao(welcome, [{ c: "create" }]);
  for (const x of LA) {
    for (const m of [{ kind: x }, { kind: "vua", code: x }, { kind: "ngua", count: x, map: x, opt: x, ten: x, key: x }, { kind: "caro", opt: { co: x, gio: x, chan: x } }]) vao(table, [m]);
    for (const k of ["hoi", "cam", "themMay", "undo", "again", "move"]) vao(table, [{ kind: "vua" }, { [k]: x, revision: x }]);
    for (const m of [{ t: "join", code: x }, { t: "join", code: x, lai: 1, key: "k".repeat(20) }, { t: "create", name: x, key: x }]) vao(relay, [m, { t: x, to: x }]);
    for (const m of [{ c: "watch", room: x }, { c: "join", room: x, token: x, cu: x }]) vao(welcome, [m]);
    for (const c of ["me", "set", "ai", "side", "kick", "say", "mic", "hieu"]) cc.emit("message", JSON.stringify({ c, i: x, level: 1, team: 1, civ: x, map: x, mode: x, name: x, text: x, to: x }));
  }
  for (const ham of [table, relay, welcome]) for (const chu of ["{", "null", "[]", "1"]) { const w = new Socket(); ham(w); w.emit("message", chu); }
  mock.restoreAll();
});

test("Cổ Chiến: số ghế lạ không đuổi được ai", () => {
  const w = vao(welcome, [{ c: "create" }, { c: "ai", level: 1 }, { c: "kick", i: "at" }, { c: "side", i: "length", team: 1 }]);
  assert.equal(w.tin.at(-1).seats.length, 2);
});

test("Cổ Chiến: gửi dồn tin rác không làm nhật ký trận phình ra, lệnh thật vẫn ghi", () => {
  const cu = store.write;
  let luu;
  store.write = (ma, loai, d) => { luu = d; };
  try {
    const gui = (w, m) => w.emit("message", JSON.stringify(m)), rac = "x".repeat(7000);
    let w = vao(welcome, [{ c: "create" }, { c: "ai", level: 0 }, { c: "go" }]);
    assert.ok(w.tin.length > 2);
    for (let i = 0; i < 100; i++) gui(w, { c: "rac" + i, rac });
    gui(w, { c: "stop", ids: [] });
    gui(w, { c: "save" });
    assert.equal(luu.log.length, 1);
    for (let i = 0; i < 10000; i++) gui(w, { c: "stop", rac }); // quá 400 tin dồn thì bỏ
    w = vao(welcome, [{ c: "join", room: luu.code, token: w.tin.find((t) => t.token).token }]);
    mock.timers.enable({ apis: ["Date"], now: Date.now() + 6000 });
    gui(w, { c: "save" });
    mock.timers.reset();
    assert.ok(luu.log.length > 200 && luu.log.length < 420, String(luu.log.length));
  } finally { store.write = cu; }
});

test("máy chủ riêng phục vụ đủ trang chơi, không lộ tệp ngoài web", async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const goc = `http://127.0.0.1:${server.address().port}`, tai = async (p) => { const r = await fetch(goc + p); return [r.status, await r.text()]; };
  try {
    for (const trang of ["/", "/ban/"]) {
      const r = await fetch(goc + trang), html = await r.text(); assert.equal(r.status, 200);
      for (const [, src] of html.matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"]+)"/g)) assert.equal((await fetch(new URL(src, r.url))).status, 200, src);
    }
    assert.match((await tai("/tro-choi/may-chu-phong.js"))[1], /location\.origin/);
    for (const p of ["/package.json", "/may-chu-co-chien/server.js", "/tro-choi/../package.json", "/tro-choi/%2e%2e/package.json", "/tro-choi/..%2fpackage.json", "/.git/config", "//", "/tro-choi/khong-co.js"]) assert.equal((await tai(p))[0], 404, p);
  } finally { server.close(); server.closeAllConnections(); }
});
