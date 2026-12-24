const test = require("node:test"), assert = require("node:assert/strict"), { doHz, nhanHz, mucFps, cong, nhoCho, chenGiua } = require("./muc-hinh.js");

test("đo đúng tần số quét, kể cả khi máy bận làm rớt khung hay đồng hồ chỉ tới mili giây", () => {
  for (const hz of [60, 90, 120, 144, 165, 240]) {
    let t = 0, cu = 0; const ds = [], tron = [];
    for (let i = 0; i < 90; i++) { t += (1000 / hz) * (i % 3 === 2 ? 2 : 1); ds.push(t - cu); tron.push(Math.round(t) - Math.round(cu)); cu = t; }
    assert.equal(doHz(ds), hz); if (hz <= 120) assert.equal(doHz(tron), hz);
  }
  assert.equal(doHz([16, 17]), 0);
});
test("lựa chọn khung hình cũ được đưa về 30, 60 hay 120", () => {
  assert.deepEqual([30, 60, 90, 120, 144, 165, 240, 0].map(mucFps), [30, 60, 60, 120, 120, 120, 120, 120]);
});
test("vẽ giữa hai nhịp: đúng chỗ giữa, góc quay theo chiều ngắn, dịch chuyển xa thì không chèn, vẽ xong trả số thật", () => {
  const a = { x: 0, y: 0, n: 3.1 }, b = { x: 0, y: 0, n: 0 }, k = ["x", "y", "n"], cu = nhoCho([a, b], k);
  Object.assign(a, { x: 1, y: 2, n: -3.1 }); b.x = 50;
  const moi = { x: 7, y: 7, n: 1 }, tra = chenGiua([a, b, moi], cu, 0.5, k, { xa: 5, goc: ["n"] });
  assert.deepEqual([a.x, a.y, b.x, moi.x], [0.5, 1, 50, 7]); assert.ok(Math.abs(Math.abs(a.n) - Math.PI) < 0.01);
  tra(); assert.deepEqual(a, { x: 1, y: 2, n: -3.1 });
});
test("giới hạn khung hình ra đúng trung bình đã chọn", () => {
  for (const [hz, fps] of [[60, 30], [144, 60], [120, 90], [240, 144], [165, 120]]) {
    const cho = cong(); let n = 0;
    for (let i = 0; i < hz * 10; i++) if (cho(i * (1000 / hz) + (i % 2) * 0.3, fps)) n++;
    assert.ok(Math.abs(n / 10 - fps) <= fps * 0.03, `${fps} trên màn ${hz} ra ${n / 10}`);
  }
});
test("máy bận đo ra thấp thì chưa tin ngay", () => {
  assert.equal(nhanHz(144, 30, 0), 144); assert.equal(nhanHz(144, 60, 72), 144); assert.equal(nhanHz(144, 60, 60), 60);
  assert.equal(nhanHz(60, 120, 0), 120); assert.equal(nhanHz(60, 30, 30), 60); assert.equal(nhanHz(60, 0, 0), 60);
});

test("máy đuối: chậm liên tục mới hạ, vài cú khựng hay chuyển thẻ thì không", () => {
  const { doDuoi } = require("./muc-hinh.js"), dem = (ds, chuan, n = 1200) => { const d = doDuoi(); let k = 0; for (let i = 0; i < n; i++) if (d(ds[i % ds.length], chuan)) k++; return k; };
  assert.equal(dem([8.3], 8.33), 0);
  assert.equal(dem([16.7], 8.33), 10, "chọn 120 mà chỉ chạy 60 là đuối");
  assert.equal(dem([16.7], 16.7), 0);
  assert.equal(dem([8, 8, 8, 8, 200], 8.33), 0, "khựng lẻ tẻ");
  assert.equal(dem([6.06, 6.06, 12.1], 8.33), 0, "120 trên màn 165 xen khung dài là bình thường");
  assert.equal(dem([...Array(100).fill(16.7), 300], 8.33), 0, "chuyển thẻ thì đếm lại");
});
test("tuỳ chỉnh từng mục: giá trị lạ hay bản lưu hỏng thì bỏ", () => {
  const { locTuy } = require("./muc-hinh.js");
  assert.deepEqual(locTuy({ rang: 8, bong: 0, co: "x", la: 1, net: 1e9 }), { rang: 8, bong: 0 });
  for (const x of [null, undefined, 5, "a", []]) assert.deepEqual(locTuy(x), {});
});
