const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
test("bấm nhiều ngón: ngón thứ hai ra đúng một click, một ngón thì để trình duyệt lo", () => {
  const nghe = {}, nut = { n: 0, contains: (x) => x === nut, closest: () => nut, dispatchEvent() { this.n++; } }, nen = { closest: () => null };
  vm.runInNewContext(fs.readFileSync(__dirname + "/da-cham.js", "utf8"), { addEventListener: (k, f) => { nghe[k] = f; }, document: { elementFromPoint: () => nut }, MouseEvent: class {}, window: {}, Math, Map });
  const t = (identifier, target, clientX = 0) => ({ identifier, target, clientX, clientY: 0 }), xuong = (n, ...ds) => { const e = { changedTouches: ds, touches: Array(n), defaultPrevented: false }; nghe.touchstart(e); return e; }, len = (...ds) => nghe.touchend({ changedTouches: ds, cancelable: false });
  xuong(1, t(0, nut)); len(t(0, nut)); assert.equal(nut.n, 0, "một ngón");
  xuong(1, t(0, nen)); xuong(2, t(1, nut)); len(t(1, nut)); assert.equal(nut.n, 1, "ngón thứ hai");
  xuong(2, t(1, nut)); len(t(1, nut, 40)); assert.equal(nut.n, 1, "kéo đi thì thôi");
  xuong(2, t(1, nut)); nghe.click({ target: nut }); len(t(1, nut)); assert.equal(nut.n, 1, "nút đã tự bấm");
  xuong(2, t(1, nut)).defaultPrevented = true; len(t(1, nut)); assert.equal(nut.n, 1, "cam-ung.js đã nhận");
});
