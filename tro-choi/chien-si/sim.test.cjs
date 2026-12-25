const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("./sim.js");

test("Chiến sĩ: căn cứ và chỗ xuất phát bằng phẳng, mép bản đồ là núi", () => {
  for (const id of Object.keys(S.MAPS)) {
    S.setMap(id);
    const h0 = S.height(S.BASE.x, S.BASE.z);
    for (const [dx, dz] of [[60, 0], [-60, 30], [0, -60], [80, 70], [-80, 70], [80, -70], [-80, -70]]) assert.ok(Math.abs(S.height(S.BASE.x + dx, S.BASE.z + dz) - h0) < 0.5, id + ": căn cứ phẳng");
    assert.ok(S.height(S.HALF, 0) > S.height(S.HALF - 60, 0) + 40, id + ": núi vây quanh");
  }
  S.setMap("doi");
});

test("Chiến sĩ: nằm im trong bụi với áo hợp màu thì gần mới bị thấy, đứng chạy áo sai màu thì xa đã bị thấy", () => {
  S.setMap("rung");
  const hidden = S.seeRange("nam", "dung", "rung", 0.55), exposed = S.seeRange("dung", "chay", "tuyet");
  assert.ok(hidden < 10, "ẩn nấp: " + hidden.toFixed(1));
  assert.ok(exposed > 150, "lộ: " + exposed.toFixed(1));
  assert.equal(S.seeRate(50, 40), 0);
  assert.ok(S.seeRate(5, 40) > S.seeRate(30, 40), "càng gần càng nhanh bị phát hiện");
  assert.ok(S.seeRate(5, 40, true) < S.seeRate(5, 40), "khoé mắt nhìn kém hơn");
  assert.equal(S.stepNoise("cham", "dung"), 0, "đi chậm không có tiếng chân");
  assert.ok(S.stepNoise("chay", "dung") > S.stepNoise("di", "ngoi"));
  S.setMap("doi");
});

test("Chiến sĩ: chạy lâu thì mệt, nghỉ mới chạy lại được", () => {
  const st = { v: 100, rest: 0, winded: false };
  for (let i = 0; i < 80; i++) S.tickStamina(st, 0.1, true);
  assert.equal(st.winded, true);
  for (let i = 0; i < 10; i++) S.tickStamina(st, 0.1, false);
  assert.equal(st.winded, true, "vừa dừng chưa hồi");
  for (let i = 0; i < 40; i++) S.tickStamina(st, 0.1, false);
  assert.equal(st.winded, false);
});

test("Chiến sĩ: đạn càng xa càng rơi, dạt theo chiều gió, súng tỉa dạt ít nhất", () => {
  const { rifle, sniper, smg } = S.WEAPONS;
  const a = S.duongDan(rifle, 100, 5), b = S.duongDan(rifle, 300, 5);
  assert.ok(a.y < 0 && b.y < a.y * 4, "rơi nhanh dần theo quãng đường");
  assert.ok(a.x > 0 && b.x > a.x * 5, "dạt nhanh dần theo quãng đường");
  assert.ok(Math.abs(S.duongDan(rifle, 300, 0).x) < 1e-9, "lặng gió thì không dạt");
  assert.ok(Math.abs(S.duongDan(rifle, 300, -5).x + b.x) < 1e-6, "gió ngược chiều thì dạt ngược lại");
  assert.ok(S.duongDan(sniper, 300, 5).x < b.x && b.x < S.duongDan(smg, 300, 5).x);
  for (const q of S.QUI) assert.ok(Math.abs(S.duongDan(sniper, q, 0, 0, S.gocNang(sniper, q)).y) < 0.01, "quy tâm " + q);
});

test("Chiến sĩ: gió đổi nhẹ theo thời gian, giống nhau trên mọi máy", () => {
  let k = 0.1;
  for (const map in S.MAPS) for (const tt in S.THOI_TIET) {
    const g = S.taoGio(() => (k = (k * 7.3) % 1), map, tt);
    assert.ok(Number.isFinite(g.huong) && g.toc <= 14, map + tt + g.toc);
    for (let t = 0; t < 200; t += 7) { const [x, z] = S.gioLuc(g, t); assert.ok(Math.hypot(x, z) <= Math.max(0, g.toc) * 1.35 + 1e-9); assert.deepEqual([x, z], S.gioLuc({ ...g }, t)); }
  }
});

test("Chiến sĩ: đạn trúng đầu, thân, tay, chân hay trượt", () => {
  // lính đứng ở gốc, nhìn về −Z; đạn bay dọc trục Z, một bước 1 m
  const ban = (x, y, yaw = 0) => S.hitSoldier([x, y, 0.5], [x, y, -0.5], [0, 0, 0], yaw);
  assert.equal(ban(0, 1.68), "dau");
  assert.equal(ban(0.05, 1.15), "than");
  assert.equal(ban(0.3, 1.15), "tay");
  assert.equal(ban(-0.3, 1.15), "tay");
  assert.equal(ban(0.12, 0.4), "chan");
  assert.equal(ban(0.6, 1.15), null);
  assert.equal(ban(0, 2.1), null);
  assert.equal(S.hitSoldier([0, 1.15, 5], [0, 1.15, 4], [0, 0, 0], 0), null, "chưa bay tới");
  assert.equal(S.hitSoldier([-0.5, 1.15, 0.05], [0.5, 1.15, 0.05], [0, 0, 0], 0), "than", "bắn ngang hông, tay không che");
  const buoc = Array.from({ length: 40 }, (_, i) => S.hitSoldier([-2 + i * 0.1, 1.15, 0], [-1.9 + i * 0.1, 1.15, 0], [0, 0, 0], 0)).filter(Boolean);
  assert.equal(buoc[0], "than", "đạn bay từng bước ngắn, chạm tay trước rồi vào ngực");
  assert.ok(S.hitChance(20, "dung", false, 1) > S.hitChance(150, "nam", true, 1));
});

test("Chiến sĩ: trúng thân hoặc đầu là hạ, trúng tay chân thì bị thương, ba phát mới hạ", () => {
  assert.ok(S.DAU_DAN.dau >= 100 && S.DAU_DAN.than >= 100);
  for (const z of ["tay", "chan"]) assert.ok(S.DAU_DAN[z] * 2 < 100 && S.DAU_DAN[z] * 3 >= 100);
});

test("Chiến sĩ: mỗi súng chính một kiểu, đủ thông số", () => {
  assert.ok(S.SUNG_CHINH.length >= 7);
  for (const id of S.SUNG_CHINH) {
    const w = S.WEAPONS[id];
    assert.equal(w.loai, "sung", id);
    for (const k of ["ammo", "reserve", "cd", "v", "zoom", "noise", "reload", "kick", "toc"]) assert.ok(w[k] > 0, id + "." + k);
    assert.ok(w.spread[1] < w.spread[0], id + ": ngắm thì chụm hơn");
    assert.ok(w.mo, id + ": có mô tả");
  }
  assert.ok(S.WEAPONS.shotgun.vien > 1, "súng hoa cải bắn chùm");
});

test("Chiến sĩ: lính tìm đường vòng qua cửa rào, chỗ bị vây kín thì tới gần nhất", () => {
  const n = 9, chan = new Uint8Array(n * n), o = (x, z) => z * n + x;
  for (let x = 0; x < n; x++) if (x !== 7) chan[o(x, 4)] = 1; // rào ngang, cửa ở cột 7
  const d = S.timDuong(chan, n, o(1, 1), o(1, 7));
  assert.equal(d.at(-1), o(1, 7)); assert.ok(d.some((c) => c % n === 7), "đi qua cửa");
  chan[o(7, 4)] = 1; assert.equal(Math.floor(S.timDuong(chan, n, o(1, 1), o(1, 7)).at(-1) / n), 3, "hết đường: đứng sát rào");
  assert.deepEqual(S.timDuong(chan, n, o(1, 1), o(1, 1)), []);
});

test("Chiến sĩ: ban đêm khó bị thấy hơn, đèn pha soi trúng thì như ban ngày", () => {
  assert.ok(S.nightRange(80, false) < 80);
  assert.equal(S.nightRange(80, true), 80);
  assert.ok(S.inBeam(0, 8, 0, 0, 0, 1, -40), "đứng giữa chùm sáng");
  assert.ok(!S.inBeam(0, 8, 0, 0, 0, 1, 40), "đứng sau đèn");
  assert.ok(!S.inBeam(0, 8, 0, 0, 25, 1, -40), "lệch khỏi chùm sáng");
  assert.ok(!S.inBeam(0, 8, 0, 0, 0, -10, -100), "ngoài tầm đèn");
});

test("Chiến sĩ: đồng đội máy luôn đứng phía sau người dẫn đầu, không ai trùng chỗ", () => {
  for (const yaw of [0, 1, -2, Math.PI]) {
    const cho = [0, 1, 2].map((i) => S.doiHinh(i, yaw));
    for (const [x, z] of cho) assert.ok(x * -Math.sin(yaw) + z * -Math.cos(yaw) < -2, "sau lưng ít nhất 2 m");
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) assert.ok(Math.hypot(cho[a][0] - cho[b][0], cho[a][1] - cho[b][1]) > 2);
  }
});

test("Chiến sĩ: đấu súng chia lính máy cho bên thiếu người", () => {
  assert.deepEqual(S.canBang(1, 0, 1), { phe: 1, so: 3 }); // một mình, mức Thường: ba lính địch
  assert.deepEqual(S.canBang(0, 2, 0), { phe: 0, so: 3 });
  assert.equal(S.canBang(8, 0, 2).so, S.DAU.may); // không quá số lính dựng sẵn
  assert.deepEqual(S.canBang(1, 3, 2), { phe: 0, so: 2 });
  assert.equal(S.canBang(2, 2, 2).so, 0);
});

test("Chiến sĩ: đấu súng vào trận xa địch, sát thương theo chỗ trúng và độ xa", () => {
  for (const [x, z] of S.CHO_RA) {
    const dich = [{ x: S.BASE.x + x, z: S.BASE.z + z }], r = S.choRa(dich, 0, () => 0.5);
    assert.ok(Math.hypot(r.x - dich[0].x, r.z - dich[0].z) >= 70);
  }
  assert.ok(S.choRa([], 0, () => 0).x < S.BASE.x && S.choRa([], 1, () => 0).x > S.BASE.x);
  for (const id of [...S.SUNG_CHINH, "pistol"]) {
    const w = S.WEAPONS[id];
    assert.ok(w.nguoi > 0, id);
    assert.ok(S.satThuong(w, "dau", 5) > S.satThuong(w, "than", 5) && S.satThuong(w, "than", 5) > S.satThuong(w, "chan", 5));
  }
  assert.ok(S.satThuong(S.WEAPONS.sniper, "dau", 300) >= 100 && S.satThuong(S.WEAPONS.smg, "than", 70) < S.satThuong(S.WEAPONS.smg, "than", 10));
});

test("áo mới có hệ số ẩn ở mọi bản đồ, súng nào cũng có tiếng và mô hình", () => {
  const doc = (f) => require("node:fs").readFileSync(require("node:path").join(__dirname, f), "utf8"), hinh = doc("hinh.js"), tieng = doc("../tieng.js");
  const gia = {}; new Function("KhoDo", doc("gia.js"))({ khai: (_, g) => Object.assign(gia, g), giuCu() {} });
  assert.deepEqual(S.SUNG_CHINH.filter((k) => !gia.sung[k]), ["rifle"]);
  assert.deepEqual(Object.keys(S.OUTFITS).filter((k) => !gia.ao[k]), ["rung", "cat", "tuyet", "da"]);
  for (const m of Object.values(S.MAPS)) assert.deepEqual(Object.keys(m.camo).sort(), Object.keys(S.OUTFITS).sort());
  for (const k of S.SUNG_CHINH) {
    assert.match(hinh, new RegExp(`^    ${k}\\(g\\) \\{`, "m"), k + " thiếu mô hình");
    assert.match(hinh, new RegExp(`\\b${k}: \\{ thuong:`), k + " thiếu chỗ đặt trước mắt");
    assert.match(hinh, new RegExp(`NAM\\.${k} =|^    ${k}: \\{ R:`, "m"), k + " thiếu tay cầm");
    if (!S.WEAPONS[k].em) assert.match(tieng, new RegExp(`\\b${k}: \\(s\\) => sungNo`), k + " thiếu tiếng");
  }
});

test("hết đạn: chỉ tự nạp đúng súng và đúng lượt hồi sinh", () => {
  const src = require("node:fs").readFileSync(__dirname + "/game.js", "utf8");
  const code = src.slice(src.indexOf("if (a.mag === 0 && a.res > 0)"), src.indexOf('} else if (w.loai === "dao") damDao()'));
  const a = { mag: 0, res: 5 }, P = { weapon: "rifle", ammo: { rifle: a, pistol: { mag: 1, res: 2 } } };
  let nap = 0, hen;
  const ban = () => require("node:vm").runInNewContext(code, { a, P, w: { cd: 0.1 }, reload: () => nap++, setTimeout: f => hen = f });
  ban(); P.weapon = "pistol"; hen(); assert.equal(nap, 0);
  P.weapon = "rifle"; ban(); P.ammo.rifle = { ...a }; hen(); assert.equal(nap, 0);
  P.ammo.rifle = a; ban(); hen(); assert.equal(nap, 1);
});

test("không đổi vật phẩm nếu vừa tiếp tế hoặc hồi sinh sau lần ném cuối", () => {
  const src = require("node:fs").readFileSync(__dirname + "/game.js", "utf8");
  const code = src.slice(src.indexOf("const khoNem = P.counts;"), src.indexOf("\n  }\n  function addNade"));
  const P = { hp: 100, weapon: "grenade", counts: { grenade: 0 } };
  let hen;
  const nem = () => require("node:vm").runInNewContext(code, { P, loai: "grenade", primary: "rifle", setWeapon: k => P.weapon = k, setTimeout: f => hen = f });
  nem(); P.counts.grenade++; hen(); assert.equal(P.weapon, "grenade");
  P.counts.grenade = 0; nem(); P.counts = { grenade: 0 }; hen(); assert.equal(P.weapon, "grenade");
  nem(); hen(); assert.equal(P.weapon, "rifle");
});
