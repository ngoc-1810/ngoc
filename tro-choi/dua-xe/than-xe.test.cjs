const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), vm = require("vm"), path = require("path");
const ma = vm.runInNewContext(fs.readFileSync(path.join(__dirname, "than-xe.js"), "utf8") + ";THAN_XE");

test("số đo thân xe: đúng vật liệu, viền đủ điểm và nằm trong khung xe, mảng dán có mảng nền", () => {
  for (const [id, x] of Object.entries(ma)) {
    assert.ok(x.R.every(r => r > 18 && r < 32) && x.chu.length === 3 && x.bien.length === 2, id);
    for (const ds of [x.p, x.po]) ds.forEach(([m, rong, vien], i) => {
      const o = `${id} mảng ${i}`, p = vien.split(" ").map(q => q.split(",").map(Number));
      assert.match(m, /^[sdxbyklct][~+^]*$/, o);
      if (!i) assert.ok(!m.includes("+"), o);
      assert.ok(p.length >= 3 && p.every(q => q.length === 2 && q[0] > -45 && q[0] < 150 && q[1] > 5 && q[1] < 130), o);
      const w = String(rong).split(",").map(Number); assert.ok(w.every(Number.isFinite) && (w.length === 1 || w.length % 2 === 0), o);
    });
  }
});

test("xe nào trong game cũng có số đo thân", () => {
  const xe = vm.runInNewContext(fs.readFileSync(path.join(__dirname, "xe.js"), "utf8") + ";Object.keys(XE)", { window: {}, localStorage: { getItem() {}, setItem() {} } });
  assert.deepEqual([...xe].filter(k => !ma[k]), []);
});
