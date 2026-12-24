const test = require("node:test"), assert = require("node:assert"), { chuan, thuongTran } = require("./kho-do.js");
test("thắng đầu ngày được thêm đúng một lần, bản lưu hỏng thì về 0", () => {
  const h = chuan({ xu: "hỏng", co: 5 });
  assert.equal(h.xu, 0);
  assert.equal(thuongTran(h, false, 1, "a"), 30);
  assert.equal(thuongTran(h, true, 1, "a"), 240);
  assert.equal(thuongTran(h, true, 1, "a"), 90);
  assert.equal(thuongTran(h, true, 1, "b"), 240);
  assert.equal(h.xu, 600);
});
test("điểm danh: mỗi ngày một lần, liền ngày thì tăng, bỏ ngày thì về đầu; việc trong ngày chỉ nhận một lần", () => {
  const { diemDanh, demTran, nhanViec } = require("./kho-do.js"), h = chuan({});
  assert.deepEqual(["2026-12-30", "2026-12-31", "2026-12-31", "2027-01-01", "2027-01-03"].map((d) => diemDanh(h, d)), [60, 80, 0, 100, 60]);
  const d = "2027-01-03";
  assert.equal(nhanViec(h, "choi", d), 0);
  for (const [thang, tro] of [[true, "solo"], [true, "solo"], [false, "ba-vo"]]) demTran(h, thang, tro, d);
  assert.deepEqual(["het", "choi", "choi", "thang", "tro", "het", "het"].map((k) => nhanViec(h, k, d)), [0, 120, 0, 150, 150, 300, 0]);
  assert.deepEqual(chuan(JSON.parse(JSON.stringify(h))), h);
  assert.equal(nhanViec(h, "choi", "2027-01-04"), 0, "sang ngày mới đếm lại");
});
