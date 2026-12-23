const test = require("node:test"), assert = require("node:assert/strict"), H = require("./ho-so.js");
test("cấp tăng đúng mốc", () => {
  assert.equal(H.cap(0).cap, 1); assert.equal(H.cap(199).cap, 1); assert.equal(H.cap(200).cap, 2); assert.equal(H.cap(500).cap, 3);
  assert.equal(H.cap(1e7).bac, "Đại tướng");
});
test("mỗi ngày 3 nhiệm vụ khác nhau, cố định trong ngày", () => {
  for (let i = 1; i < 60; i++) { const n = H.nhiemVu("2026-12-" + i); assert.equal(new Set(n).size, 3); assert.deepEqual(n, H.nhiemVu("2026-12-" + i)); }
});
test("dữ liệu hỏng thì về mặc định, sang ngày thì xoá tiến độ nhiệm vụ", () => {
  assert.equal(H.chuan({ xp: "x", dem: null, hh: 3, nv: [] }, "a").xp, 0);
  const h = H.chuan({ xp: 90, dem: { tran: 2 }, ngay: "a", nv: { "choi-3": 2 } }, "b");
  assert.equal(h.xp, 90); assert.equal(h.dem.tran, 2); assert.deepEqual(h.nv, {});
});
test("cộng trận: điểm, huy hiệu, không tính trùng khoá, nhiệm vụ chỉ thưởng một lần", () => {
  const h = H.chuan(null, "2026-12-22"), r = H.cong(h, { game: "co-chien", thang: true, khoa: "p1" });
  assert.ok(r.xp >= 60); assert.ok(r.hh.some((x) => x[0] === "khoi-dau"));
  const xp = h.xp; assert.equal(H.cong(h, { game: "co-chien", thang: true, khoa: "p1" }), null); assert.equal(h.xp, xp);
  let nv = 0; for (let i = 0; i < 30; i++) for (const game of Object.keys(H.GAME)) nv += H.cong(h, { game, thang: true, ha: 20, dau: 5 }).nv.length;
  assert.ok(nv <= 3 && nv + r.nv.length === 3); assert.ok(h.hh["da-tai"]);
});
test("sơn: cấp 1 đã dùng được mọi màu, mã chuyển máy đọc lại y nguyên, mã sai trả null", () => {
  assert.equal(H.chuan({ xp: 0, son: "vang" }, "a").son, "vang"); assert.equal(H.chuan({ son: "la" }, "a").son, undefined); assert.equal(H.chuan({ xp: 200, son: "cat" }, "a").son, "cat");
  const h = H.chuan(null, "2026-12-22"); H.cong(h, { game: "ban", thang: true }); assert.deepEqual(H.tuMa(" " + H.raMa(h) + "\n", "2026-12-22"), h);
  for (const x of ["", "abc", btoa("5"), btoa("{}"), btoa('{"xp":"9"}')]) assert.equal(H.tuMa(x, "a"), null);
});
