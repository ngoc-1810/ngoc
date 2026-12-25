const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("./sim.js");

// Lưới 10 m: xe đi được nếu ô trên cạn và không dốc quá 1.6 (tức ~58°).
function groundPath(fromX, toX) {
  const step = 10, key = (i, j) => i * 1000 + j, start = [Math.round(fromX / step), 0], goal = Math.round(toX / step);
  const seen = new Set([key(...start)]), queue = [start];
  while (queue.length) {
    const [i, j] = queue.shift();
    if (i === goal && j === 0) return true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj, k = key(a, b);
      if (seen.has(k) || Math.abs(b) > 50 || Math.abs(a) > 90) continue;
      const h0 = S.height(i * step, j * step), h1 = S.height(a * step, b * step);
      if (h1 < 0.8 || Math.abs(h1 - h0) / step > 1.6) continue;
      seen.add(k);
      queue.push([a, b]);
    }
  }
  return false;
}

test("Loạn chiến: mọi bản đồ có 2 căn cứ trên cạn, xe tăng đi được từ căn cứ này sang căn cứ kia", () => {
  for (const id of Object.keys(S.MAPS)) {
    S.setMap(id);
    for (const x of [-S.BASE_X, S.BASE_X]) assert.ok(S.height(x, S.BASE_Z) > 5, id + ": căn cứ trên cạn");
    assert.ok(S.height(960, 0) < 0, id + ": ngoài đảo là biển");
    assert.ok(groundPath(-S.BASE_X + 60, S.BASE_X - 60), id + ": có đường bộ giữa 2 căn cứ");
  }
  S.setMap("dao");
  assert.ok(S.height(0, 0) > 60, "đảo núi: giữa đảo là núi");
  S.setMap("tuyet");
  assert.ok(S.height(175, 260) > 45 && S.height(0, 260) < 30, "núi tuyết: hai dãy núi, giữa là thung lũng");
  S.setMap("dong");
  const riverMin = (z) => Math.min(...Array.from({ length: 40 }, (_, i) => S.height(-80 + i * 4, z)));
  assert.ok(riverMin(100) < 0 && riverMin(0) > 0, "đồng bằng: sông giữa, có khúc cạn");
  S.setMap("dao");
});

test("Loạn chiến: góc bắn tính ra đúng điểm rơi", () => {
  for (const [u, d] of [["tank", 250], ["tank_nang", 300]]) {
    const w = S.UNITS[u].weapon, a = S.aimAngle(d, 0, w.v, w.g, false);
    const p = { x: 0, y: 0.01, z: 0, vx: Math.cos(a) * w.v, vy: Math.sin(a) * w.v, vz: 0, g: w.g };
    while (p.y > 0) { p.vy -= p.g * 0.002; p.x += p.vx * 0.002; p.y += p.vy * 0.002; }
    assert.ok(Math.abs(p.x - d) < 3, `${u}: rơi ở ${p.x.toFixed(1)} thay vì ${d}`);
  }
  assert.ok(S.blast(100, 10, 0) > S.blast(100, 10, 8));
  assert.equal(S.blast(100, 10, 11), 0);
});

test("Loạn chiến: điểm trúng — giáp trước chặn, đuôi/hông yếu, kho đạn chết ngay, đứt xích", () => {
  const front = S.hitZone("tank_nang", "shell", 4, 0, 2, -100, 100, 0.9);
  const rear = S.hitZone("tank_nang", "shell", -4, 0, 2, 100, 100, 0.9);
  assert.ok(front.mult < 0.5 && rear.mult > 1, "giáp trước dày, đuôi yếu");
  assert.equal(S.hitZone("tank", "shell", 0, 2, 3.2, 0, 100, 0.01).kill, true, "trúng tháp có thể nổ kho đạn");
  assert.equal(S.hitZone("tank", "shell", 0, 2, 0.8, 0, 100, 0.9).eff, "xich", "trúng thấp bên hông đứt xích");
  assert.ok(S.hitZone("tank_nang", "gun", 0, 2, 2, 0, 100, 0.5).mult < 0.1, "súng máy không làm gì được xe tăng nặng");
  assert.equal(S.hitZone("plane", "gun", 0, 5, 0, 0, 100, 0.001).kill, true, "gãy cánh");
  assert.equal(S.hitZone("plane", "gun", 0, 5, 0, 0, 100, 0.5).kill, undefined);
});

test("Loạn chiến: máy quay trúng đạn vẽ chỗ đạn vào nằm trên vỏ xe, đúng phía viên đạn bay tới", () => {
  const [L] = S.HULL.tank, truoc = S.diemVao("tank", 3, 0.4, 2, -100, 0);
  assert.ok(Math.abs(truoc.f - L / 2) < 1e-9 && Math.abs(truoc.r - 0.4) < 1e-9, "bắn thẳng vào mũi");
  assert.ok(Math.abs(S.diemVao("tank", 0, 9, 1, 0, -100).r - S.rongXe("tank") / 2) < 1e-9, "bắn từ bên phải vào hông phải");
  for (const type of [...S.TANKS, ...S.PLANES]) for (const [vf, vr] of [[0, 0], [30, -70], [-90, 5]]) {
    const p = S.diemVao(type, 20, -20, 30, vf, vr);
    assert.ok([p.f, p.r, p.y].every(Number.isFinite) && Math.abs(p.f) <= S.HULL[type][0] / 2 + 1e-9 && Math.abs(p.r) <= S.rongXe(type) / 2 + 1e-9, type);
  }
});

test("Loạn chiến: 3 điểm chiếm cờ nằm trên cạn ở mọi bản đồ", () => {
  for (const id of Object.keys(S.MAPS)) {
    S.setMap(id);
    for (const [x, z] of S.points()) assert.ok(S.height(x, z) > 1.5, id + ": điểm (" + x + "," + z + ") trên cạn");
  }
  S.setMap("dao");
});

test("Loạn chiến: tháp pháo che chắn sở chỉ huy, trận kéo dài thì sát thương tăng", () => {
  assert.ok(S.hqMult(4, 1) < 0.35);
  assert.equal(S.hqMult(0, 18), 1);
  assert.ok(S.hqMult(0, 30) > 2);
});

test("Loạn chiến: đồi núi chắn tầm nhìn", () => {
  S.setMap("dao");
  const at = (x, z, up) => ({ x, y: S.height(x, z) + up, z });
  assert.equal(S.sees(at(-120, 0, 2.5), at(120, 0, 2.5)), false); // dãy núi giữa đảo
  assert.equal(S.sees(at(-120, 0, 400), at(120, 0, 400)), true);
});

test("Loạn chiến: gió ngang đẩy đạn pháo lệch theo quãng bay, không đẩy súng máy", () => {
  const lech = (u, d, gio) => {
    const w = S.UNITS[u].weapon, a = S.aimAngle(d, 0, w.v, w.g || 0.0001, !!w.cau), p = { x: 0, y: 200, z: 0, vx: Math.cos(a) * w.v, vy: Math.sin(a) * w.v, vz: 0, g: w.g, cg: S.chiuGio(w) };
    for (let i = 0; i < 4000 && p.x < d; i++) S.stepShot(p, 0.005, [0, gio]);
    return p.z;
  };
  S.setMap("dao");
  assert.equal(lech("tank", 250, 0), 0);
  assert.ok(lech("tank", 150, 6) > 0.5 && lech("tank", 300, 6) > lech("tank", 150, 6) * 3, "càng xa càng lệch nhiều");
  assert.ok(lech("tank", 300, 6) < 8, "không lệch quá một thân xe rưỡi");
  assert.equal(lech("tank_tg", 250, 8), 0);
  assert.ok(lech("arty_tl", 400, 6) < 12, "pháo tên lửa vẫn rơi quanh mục tiêu");
  const g = S.taoGio(() => 0.5), [x, z] = S.gioLuc(g, 3);
  assert.ok(Math.abs(Math.hypot(x, z) - g.toc) < g.toc * 0.35);
});

test("Loạn chiến: Giữ căn cứ, đợt sau đông hơn, đợt đầu chưa có xe nặng và máy bay", () => {
  let k = 0; const ngau = () => (k = (k * 16807 + 11) % 2147483647) / 2147483647;
  for (const kho of [0, 1, 2]) {
    let truoc = 0;
    for (let d = 1; d <= S.GIU_DOT; d++) {
      const ds = S.dotGiu(d, kho, ngau);
      assert.ok(ds.every((t) => S.UNITS[t]) && ds.length >= truoc && ds.length <= 16, `đợt ${d}: ${ds}`);
      truoc = ds.length;
    }
    for (let i = 0; i < 50; i++) assert.ok(!S.dotGiu(1, 0, ngau).some((t) => t === "tank_nang" || S.PLANES.includes(t)));
  }
});

test("Loạn chiến: Hỗn chiến, phe đủ điểm trước thắng, hết giờ thì hơn điểm thắng, hoà thì đánh tiếp", () => {
  const D = S.HON.diem;
  assert.equal(S.honThang([D - 1, 3], 100), null);
  assert.equal(S.honThang([D, 3], 100), 0);
  assert.equal(S.honThang([3, D], 100), 1);
  assert.equal(S.honThang([5, 9], 0), 1);
  assert.equal(S.honThang([9, 9], 0), null);
});

test("mỗi xe chỉ có một thẻ, có thân để va chạm và có vũ khí", () => {
  const ds = [...S.TANKS, ...S.PLANES];
  assert.equal(new Set(ds).size, ds.length);
  for (const k of ds) assert.ok(S.UNITS[k]?.hp > 0 && S.UNITS[k].weapon.dmg > 0 && S.UNITS[k].weapon.v > 0 && S.HULL[k], k);
});

test("đổi trận hủy cả hẹn hồi sinh, đếm ngược và kết quả cũ", () => {
  const src = require("node:fs").readFileSync(__dirname + "/game.js", "utf8");
  const code = src.slice(src.indexOf("let henChon,"), src.indexOf("function setup()"));
  const hen = new Set([1, 2, 3]);
  const ctx = { clearTimeout: id => hen.delete(id), respawnAt: 9, ents: [], wrecks: [], rois: [], flags: [], shots: [], fx: null };
  require("node:vm").runInNewContext(code + ";henChon=1; henDem=2; henKet=3; clearWorld();", ctx);
  assert.equal(hen.size, 0);
  assert.equal(ctx.respawnAt, 0);
});

test("kết quả đến hai lần chỉ tính một lần", () => {
  const src = require("node:fs").readFileSync(__dirname + "/game.js", "utf8");
  const code = src.slice(src.indexOf("function end(winner)"), src.indexOf('  $("bo").onclick', src.indexOf("function end(winner)")));
  const ctx = { over: 0 };
  require("node:vm").runInNewContext(code + ";end(1);", ctx);
  assert.equal(ctx.over, 0);
});
