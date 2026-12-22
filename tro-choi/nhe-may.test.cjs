const { test } = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm"), fs = require("node:fs"), path = require("node:path");
const N = require("./nhe-may.js");
const T = vm.runInThisContext(fs.readFileSync(path.join(__dirname, "dua-xe/lib/three.js"), "utf8") + ";Pho3D");

test("Gộp mô hình: ít mesh hơn, giữ nguyên hình, màu và nhóm chuyển động", () => {
  const g = new T.Group(), red = new T.MeshLambertMaterial({ color: 0xff0000 }), blue = new T.MeshLambertMaterial({ color: 0x0000ff });
  const add = (to, m, x) => { const o = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); o.position.x = x; o.rotation.y = 0.5; to.add(o); };
  add(g, red, -3); add(g, blue, 3);
  const turret = new T.Group(); turret.position.y = 2; add(turret, red, 0); g.add(turret);
  const before = new T.Box3().setFromObject(g);
  N.gop(T, g, [turret]);
  assert.equal(g.children.length, 2, "thân còn 1 mesh + tháp");
  assert.equal(turret.children.length, 1);
  const after = new T.Box3().setFromObject(g);
  assert.ok(before.min.distanceTo(after.min) < 1e-5 && before.max.distanceTo(after.max) < 1e-5);
  const col = g.children.find((o) => o.isMesh).geometry.attributes.color;
  assert.equal(col.count, 48); assert.equal(col.getX(0), 1); assert.equal(col.getZ(47), 1);
});
test("Khói: hết giờ thì mất, không vượt quá số chỗ", () => {
  const k = N.khoi(T, new T.Scene(), 5), p = new T.Vector3();
  for (let i = 0; i < 9; i++) k.add(p, 1, 0xffffff, 1);
  assert.equal(k.count, 5);
  k.step(0.5); assert.equal(k.count, 5);
  k.step(0.6); assert.equal(k.count, 0);
});
test("Tự hạ độ nét: chỉ hạ khi chậm liên tục, có mức sàn", () => {
  const got = [], t = N.tuChinh(2, (l) => got.push(l));
  for (let i = 0; i < 500; i++) t(1 / 60, true);
  assert.deepEqual(got, []);
  for (let i = 0; i < 500; i++) t(1 / 20, false);
  assert.deepEqual(got, [], "đang ở bảng chọn thì không tính");
  for (let i = 0; i < 900; i++) t(1 / 20, true);
  assert.deepEqual(got, [1, 2]);
});
