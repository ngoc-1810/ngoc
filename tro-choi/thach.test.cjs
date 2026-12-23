const test = require("node:test"), assert = require("node:assert/strict"), T = require("./thach.js");
test("link thách: đọc lại y nguyên, giữ dấu tiếng Việt, sai game hay sai dữ liệu thì bỏ", () => {
  const d = { "ban-do": "dao", kho: "1" }, k = { w: 1, g: 215, h: 9 }, s = T.goi({ c: "loan-chien", t: "Ngọc Ánh", d, k });
  assert.match(s, /^[\w-]+$/); assert.deepEqual(T.mo(s, "loan-chien"), { t: "Ngọc Ánh", d, k, duoi: "" }); assert.equal(T.mo(s, "chien-si"), null);
  for (const x of ["", "@@", "abc", T.goi({ c: "a" }), T.goi({ c: "a", d, k: { w: 1, g: -1, h: 0 } }), T.goi({ c: "a", d, k: { w: 1, g: "9", h: 0 } })]) assert.equal(T.mo(x, "a"), null);
  assert.equal(T.mo(T.goi({ c: "a", t: "x".repeat(99), d, k }), "a").t.length, 14);
});
test("so thành tích: thắng hơn thua, cùng thắng thì nhanh hơn, cùng thua thì hạ nhiều hơn", () => {
  const k = (w, g, h) => ({ w, g, h });
  assert.ok(T.hon(k(1, 900, 0), k(0, 10, 99))); assert.ok(T.hon(k(1, 100, 0), k(1, 101, 50))); assert.ok(!T.hon(k(1, 100, 0), k(1, 100, 0))); assert.ok(T.hon(k(0, 100, 5), k(0, 50, 4)));
});
test("đua xe: xe ma gửi theo link gần như y nguyên, đủ ngắn, link hỏng thì bỏ", () => {
  const { goiMa, moMa } = require("node:vm").runInNewContext(require("node:fs").readFileSync(__dirname + "/dua-xe/xe-ma.js", "utf8") + ";({ goiMa, moMa })", { Thach: T, Math, DataView, ArrayBuffer, Uint8Array });
  for (const L of [2, 37, 903, 6000]) { // chạy uốn lượn 25 m/s
    const ghi = Array.from({ length: L }, (_, i) => { const t = i / 10; return [1500 + 25 * t, -300 + 40 * Math.sin(t / 6), Math.atan2(40 / 6 * Math.cos(t / 6), 25), .3 * Math.sin(t / 6), 25]; });
    const s = goiMa(ghi), m = moMa({ duoi: s, k: { g: L / 10, x: "wave" } }); assert.ok(s.length < 1600, L + ": " + s.length); assert.equal(m.d.length, L); assert.equal(m.xe, "wave");
    m.d.forEach((q, i) => { assert.ok(Math.hypot(q[0] - ghi[i][0], q[1] - ghi[i][1]) < .6, `${L}/${i}: lệch ${Math.hypot(q[0] - ghi[i][0], q[1] - ghi[i][1])}`); assert.ok(Math.abs(Math.sin(q[2] - ghi[i][2])) < .05); assert.ok(q.every(Number.isFinite)); });
    for (const x of ["", s.slice(0, -5), s.slice(4), "!!"]) assert.equal(moMa({ duoi: x, k: { g: 1 } }), null);
  }
});
test("trận hôm nay: cùng ngày thì ai cũng ra một trận, đổi lúc 0 giờ Việt Nam, chuỗi ngày đếm đúng", () => {
  const day = (g, n) => { const r = T.gieo(g, n); return Array.from({ length: 6 }, r); };
  assert.deepEqual(day("dua-xe", 20800), day("dua-xe", 20800)); assert.notDeepEqual(day("dua-xe", 20800), day("dua-xe", 20801)); assert.notDeepEqual(day("dua-xe", 20800), day("chien-si", 20800));
  for (let n = 0; n < 500; n++) assert.ok(day("a", n).every((x) => x >= 0 && x < 1));
  assert.ok(new Set(Array.from({ length: 200 }, (_, n) => Math.floor(T.gieo("a", 20000 + n)() * 5))).size === 5);
  assert.equal(T.ngay(Date.UTC(2026, 11, 23, 17)) - T.ngay(Date.UTC(2026, 11, 23, 16, 59)), 1);
  const w = (g) => ({ w: 1, g, h: 0 }), l = { w: 0, g: 50, h: 3 };
  let o = T.ghiNgay(undefined, 10, l); assert.deepEqual([o.chuoi, o.thang], [0, undefined]);
  o = T.ghiNgay(o, 10, w(90)); o = T.ghiNgay(o, 10, w(120)); assert.deepEqual([o.k.g, o.chuoi, o.thang], [90, 1, 10]);
  o = T.ghiNgay(o, 11, l); assert.deepEqual([o.k, o.chuoi], [l, 1]); o = T.ghiNgay(o, 11, w(80)); assert.equal(o.chuoi, 2); o = T.ghiNgay(o, 13, w(80)); assert.equal(o.chuoi, 1);
});
