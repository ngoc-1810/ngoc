const test = require("node:test"), assert = require("node:assert/strict"), { trinhTu } = require("./tap-choi.js");
test("tập chơi: qua bước khi làm xong, mốc ghi đúng lúc vào bước, làm trước thì bỏ qua luôn", () => {
  let x = 0, chon = false, xay = true;
  const buoc = [{ moc: () => x, xong: (m) => x - m > 4 }, { xong: () => chon }, { xong: () => xay }, { moc: () => x, xong: (m) => x - m > 4 }], t = trinhTu(buoc);
  assert.equal(t.xet(), buoc[0]); x = 4; assert.equal(t.xet(), buoc[0]);
  x = 5; assert.equal(t.xet(), buoc[1]);
  x = 100; chon = true; assert.equal(t.xet(), buoc[3]); // bước 3 đã làm sẵn nên qua luôn, mốc của bước 4 tính từ 100
  x = 104; assert.equal(t.so, 3); assert.equal(t.xet(), buoc[3]);
  x = 105; assert.equal(t.xet(), undefined); assert.equal(t.xet(), undefined);
});
