const test = require("node:test"), assert = require("node:assert/strict"), C = require("./chien-dich.js"), H = require("./ho-so.js"), L = require("./loan-chien/sim.js"), S = require("./chien-si/sim.js");
test("màn chơi: mã không trùng, bản đồ, nhiệm vụ, phương tiện đều có thật", () => {
  for (const [g, SIM, kho] of [["loan-chien", L, L.UNITS], ["chien-si", S, S.WEAPONS]]) {
    assert.equal(new Set(C.MAN[g].map((m) => m.id)).size, 12);
    for (const m of C.MAN[g]) {
      assert.ok(SIM.MAPS[m.dat["ban-do"]], m.id); assert.equal(m.dk.length, 3); assert.ok([0, 1, 2].includes(m.dat.kho)); assert.ok(["ngay", "chieu", "dem"].includes(m.dat.gio)); assert.ok(["quang", "mua", "suong"].includes(m.dat.tt));
      assert.ok(g === "chien-si" ? ["pha", "am-sat", "cuu", "tai-lieu", "thu"].includes(m.dat.nv) : ["can-cu", "co"].includes(m.dat["che-do"]));
      for (const x of m.chi || []) assert.ok(kho[x], x);
    }
    const mon = C.DO[g].flatMap((o) => o.ds); assert.ok(mon.every((m) => !("sao" in m)), "đồ nào cũng miễn phí");
    for (const m of mon) { const t = C.moTa(m); if (t.length) assert.ok(t.some((x) => !x.tot), m.ten + " phải có mặt trái"); }
  }
});
test("Đua xe: 12 chặng, đường và xe có thật, chặng nào cũng có xe để chạy", () => {
  const doc = (f, ra) => require("node:vm").runInNewContext(require("node:fs").readFileSync(__dirname + "/dua-xe/" + f, "utf8") + ";" + ra, {}), XE = doc("xe.js", "XE"), noi = Object.values(doc("noi.js", "NOI")).flat(), ds = C.MAN["dua-xe"];
  assert.equal(new Set(ds.map((m) => m.id)).size, 12);
  for (const { id, dat: d, chi, dk } of ds) {
    assert.ok(noi.some((n) => n.khu === d.noi || n.thu === d.noi), id); assert.equal(dk.length, 3); assert.ok(["ngay", "chieu", "dem"].includes(d.troi)); assert.equal(d.gioi.length, 3);
    for (const x of d.doi) assert.ok(XE[x], x); for (const c of chi) assert.ok(XE[c] || Object.values(XE).some((x) => x.nhom === c), c);
  }
  assert.equal(C.cham(ds[0], { thang: true, hang: 2, nga: 2 }), 5); assert.equal(C.cham(ds[0], { thang: false, hang: 3, nga: 0 }), 0); assert.equal(C.cham(ds[1], { thang: true, hang: 1, toc: 94 }), 3);
});
test("chấm sao: thua không có sao, từng điều kiện tính riêng, sao dồn qua nhiều lần chơi", () => {
  const m = C.MAN["loan-chien"][0]; // hạ 5, mất nhiều nhất 2 xe
  assert.equal(C.cham(m, { thang: false, ha: 99, chet: 0 }), 0); assert.equal(C.cham(m, { thang: true, ha: 4, chet: 3 }), 1);
  assert.equal(C.cham(m, { thang: true, ha: 5, chet: 3 }), 3); assert.equal(C.cham(m, { thang: true, ha: 2, chet: 2 }), 5); assert.equal(C.dem(3 | 5), 3);
  assert.equal(C.tong("loan-chien", { lc1: 7, lc2: 1, cs1: 7 }), 4); assert.ok(C.mo("loan-chien", {}, 0)); assert.ok(!C.mo("loan-chien", {}, 1)); assert.ok(C.mo("loan-chien", { lc1: 1 }, 1));
});
test("trang bị: món nào cũng lắp được ngay, dữ liệu lạ thì về đồ gốc, không sửa số gốc của game", () => {
  assert.deepEqual(C.chuanDo("loan-chien", [2, 2, 3]), [2, 2, 3]); for (const x of [null, "a", [9, -1, 0.5], [{}, "1"], {}]) assert.deepEqual(C.chuanDo("loan-chien", x), [0, 0, 0]);
  const u = L.UNITS.tank, x = C.doXe(u, [1, 1, 1]); assert.equal(u.hp, 170); assert.ok(x.hp > 170 && x.weapon.cd < u.weapon.cd && x.weapon.dmg < u.weapon.dmg); assert.deepEqual(C.doXe(u, [0, 0, 0]), { ...u, alt: undefined });
  assert.ok(C.doXe(L.UNITS.plane, [1, 0, 0]).vmax > L.UNITS.plane.vmax);
  const w = S.WEAPONS.rifle, y = C.doSung("rifle", w, [1, 1, 1, 1]); assert.equal(w.ammo, 30); assert.equal(y.ammo, 42); assert.ok(y.em && y.scope && y.zoom === 3 && y.noise < 100);
  assert.equal(C.doSung("sniper", S.WEAPONS.sniper, [0, 0, 0, 1]).zoom, 6); // súng tỉa giữ kính của nó
  const a = S.gocNang(w, 200), b = S.gocNang(y, 200); assert.ok(b > a, "đạn chậm hơn thì phải nâng nòng hơn");
});
test("hồ sơ giữ sao và trang bị, bỏ giá trị sai", () => {
  const h = H.chuan({ sao: { lc1: 7, lc2: 9, x: "a" }, tb: { "loan-chien": [1, 0, 2], y: 5 } }, "a");
  assert.deepEqual(h.sao, { lc1: 7 }); assert.deepEqual(h.tb, { "loan-chien": [1, 0, 2] }); assert.deepEqual(H.tuMa(H.raMa({ ...h, xp: 5 }), "a").sao, { lc1: 7 });
  const r = H.cong(h, { game: "loan-chien", thang: true, sao: 2 }); assert.ok(r.xp >= 20 + 40 + 50); assert.equal(h.dem.sao, 2);
});
test("Cổ Chiến: 12 trận dựng được thật, tên vừa ô, thủ thành đúng số đợt", async () => {
  const R = await import("./co-chien/rules.js"), { Game } = await import("./co-chien/sim.js"), ds = C.MAN["co-chien"];
  assert.equal(new Set(ds.map((m) => m.id)).size, 12);
  for (const { id, dat: d, dk } of ds) {
    assert.ok(R.MODES[d.mode] && R.MAPS[d.map] && R.AGES[d.age] && d.su, id); assert.equal(dk.length, 3); assert.equal(!!d.dot, d.mode === "waves", id); assert.ok(require("node:fs").existsSync(`${__dirname}/co-chien/anh/chien-dich/${id}.webp`), id);
    for (const [ten, civ, team, muc] of d.may) assert.ok(ten.length <= 16 && R.CIVS[civ] && R.LEVELS[muc] && team < R.SEATS, ten);
    const g = new Game({ ...d, players: [{ civ: "daiviet", team: 0 }, ...d.may.map(([name, civ, team, ai]) => ({ name, civ, team, ai }))], seed: 7 }); assert.equal(g.winner, null); assert.equal(g.dot, d.dot || R.WAVES.length);
  }
  const g = new Game({ mode: "waves", dot: 1, seed: 7, players: [{ civ: "daiviet", team: 0 }, { civ: "shang", team: 1, ai: 0 }] });
  g.assault(); assert.equal(g.nextWave(), Infinity); assert.equal(g.memory(0).dot, 1);
  for (const u of [...g.units.values()]) if (u.o === 1) g.units.delete(u.id); g.judge(); assert.equal(g.winner, 0, "dẹp hết đợt cuối là thắng");
  assert.equal(C.cham(ds[0], { thang: true, mat: 30, tg: 100 }), 5);
});
