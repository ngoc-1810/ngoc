const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("./sim.js");

test("Loạn chiến: hai căn cứ trên cạn, biển sát bờ bắc cho tàu ngầm", () => {
  for (const x of [-S.BASE_X, S.BASE_X]) {
    assert.ok(S.height(x, S.BASE_Z) > 5, "căn cứ trên cạn");
    assert.ok(S.height(x, -165) < -3, "biển trước căn cứ đủ sâu");
  }
  assert.ok(S.height(0, 0) > 20, "giữa đảo có đồi");
  assert.ok(S.height(500, 0) < 0, "ngoài đảo là biển");
});

test("Loạn chiến: góc bắn tính ra đúng điểm rơi (thấp cho xe tăng, cầu vồng cho pháo)", () => {
  for (const [u, d, high] of [["tank", 250, false], ["arty", 500, true]]) {
    const w = S.UNITS[u].weapon, a = S.aimAngle(d, 0, w.v, w.g, high);
    const p = { x: 0, y: 0.01, z: 0, vx: Math.cos(a) * w.v, vy: Math.sin(a) * w.v, vz: 0, g: w.g };
    while (p.y > 0) { p.vy -= p.g * 0.002; p.x += p.vx * 0.002; p.y += p.vy * 0.002; }
    assert.ok(Math.abs(p.x - d) < 3, `${u}: rơi ở ${p.x.toFixed(1)} thay vì ${d}`);
    assert.equal(a > Math.PI / 4, high);
  }
});

test("Loạn chiến: ngư lôi đụng bờ thì nổ, sát thương nổ giảm theo khoảng cách", () => {
  const t = { kind: "torpedo", x: S.BASE_X, y: -0.4, z: -170, vx: 0, vy: 0, vz: 42, g: 0 };
  let n = 0;
  while (!S.stepShot(t, 0.05) && n++ < 400);
  assert.ok(t.z > -140 && t.z < -120, "nổ ở bờ: z = " + t.z.toFixed(1));
  assert.ok(Math.abs(S.BASE_Z - 18 - t.z) < S.UNITS.sub.weapon.r, "Sở chỉ huy sát bờ nằm trong tầm nổ");
  assert.ok(S.blast(100, 10, 0) > S.blast(100, 10, 8));
  assert.equal(S.blast(100, 10, 11), 0);
});
