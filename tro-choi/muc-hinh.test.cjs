const test = require("node:test"), assert = require("node:assert/strict"), { doHz, nhanHz, mucFps, cong } = require("./muc-hinh.js");

test("đo đúng tần số quét, kể cả khi máy bận làm rớt khung hay đồng hồ chỉ tới mili giây", () => {
  for (const hz of [60, 90, 120, 144, 165, 240]) {
    let t = 0, cu = 0; const ds = [], tron = [];
    for (let i = 0; i < 90; i++) { t += (1000 / hz) * (i % 3 === 2 ? 2 : 1); ds.push(t - cu); tron.push(Math.round(t) - Math.round(cu)); cu = t; }
    assert.equal(doHz(ds), hz); if (hz <= 120) assert.equal(doHz(tron), hz);
  }
  assert.equal(doHz([16, 17]), 0);
});
test("chỉ cho chọn mức khung hình mà màn hình lên được", () => {
  assert.deepEqual(mucFps(60), [30, 0]);
  assert.deepEqual(mucFps(120), [30, 60, 90, 0]);
  assert.deepEqual(mucFps(144), [30, 60, 90, 120, 0]);
  assert.deepEqual(mucFps(240), [30, 60, 90, 120, 144, 165, 0]);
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
