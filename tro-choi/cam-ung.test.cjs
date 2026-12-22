const test = require("node:test");
const assert = require("node:assert/strict");
const { tinhCan } = require("./cam-ung.js");

test("Cần đi: chạm nhẹ đứng yên, đẩy nhẹ đi khẽ, đẩy hết đi thường, đẩy lên quá vành là chạy", () => {
  assert.deepEqual(tinhCan(3, 2, 60), { x: 0, y: 0, nhe: false, chay: false, khoa: false });
  assert.equal(tinhCan(0, -25, 60).nhe, true);
  const thuong = tinhCan(60, 0, 60);
  assert.ok(Math.abs(thuong.x - 1) < 1e-9 && !thuong.nhe && !thuong.chay);
  assert.ok(tinhCan(0, -80, 60).chay && !tinhCan(0, -80, 60).khoa);
  assert.ok(tinhCan(10, -120, 60).khoa, "đẩy tới hình người chạy thì khoá");
  assert.equal(tinhCan(120, -20, 60).chay, false, "đẩy ngang không phải chạy");
  assert.equal(tinhCan(0, 120, 60).chay, false, "kéo lùi không phải chạy");
  const xa = tinhCan(300, -300, 60);
  assert.ok(Math.hypot(xa.x, xa.y) <= 1 + 1e-9, "không vượt quá tốc độ tối đa");
});
