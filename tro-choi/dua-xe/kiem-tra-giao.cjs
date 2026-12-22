// Chạy: node kiem-tra-giao.cjs. Phần tính của chế độ giao hàng, không cần trình duyệt.
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const { giaDon, tienNhan, chonKhach, viTriLo } = vm.runInNewContext(fs.readFileSync(path.join(__dirname, "giao-hang.js"), "utf8") + "\n;({giaDon,tienNhan,chonKhach,viTriLo})");
// Càng nhiều đơn càng gấp nhưng không bao giờ quá gấp: chạy 60 km/h vẫn kịp.
let truoc = Infinity;
for (let so = 0; so < 40; so++) { const { gio, gia } = giaDon(1000, so); assert(gio <= truoc && gio > 1000 / (60 / 3.6)); assert.equal(gia % 1000, 0); truoc = gio; }
assert(giaDon(1800, 0).gia > giaDon(300, 0).gia);
assert.equal(tienNhan(30000, .5, 0), 36000); assert.equal(tienNhan(30000, 0, 1), 21000); assert.equal(tienNhan(30000, -1, 0), 30000);
// Khách ở trên đường to, không trong hầm hay trên cầu, không quá gần, không ngoài vùng đã dựng.
const doc = (x, o) => ({ r: 8, p: Array.from({ length: 41 }, (_, i) => [x, i * 25 - 500]), ...o });
const pho = { duong: [doc(0), doc(300, { ham: 1 }), doc(320, { cau: 1 }), doc(340, { r: 3 })], ngoai: (x, z) => z > 400 };
for (let i = 0; i < 300; i++) { const [x, z] = chonKhach(pho, 0, 0); assert.equal(x, 0); assert(Math.abs(z) > 220 && z <= 400); }
assert.equal(chonKhach({ duong: [], ngoai: () => false }, 0, 0), undefined);
// Đường vòng lại sát chỗ cũ: vị trí không nhảy cóc sang đoạn sau.
const lo = [...Array.from({ length: 100 }, (_, i) => [i * 4, 0]), ...Array.from({ length: 100 }, (_, i) => [396 - i * 4, 3])];
let i = 0, lech; for (let x = 0; x < 380; x += 5) { [i, lech] = viTriLo(lo, i, x, 1); assert(i < 100 && lech < 3); }
console.log("giao hàng: đạt");
