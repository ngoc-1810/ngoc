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
