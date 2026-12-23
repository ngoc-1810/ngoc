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
