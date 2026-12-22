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

test("Chiến sĩ: chạy lâu thì mệt, nhắm lâu thì mờ mắt, nghỉ mới hồi", () => {
  const st = { v: 100, rest: 0, winded: false };
  for (let i = 0; i < 80; i++) S.tickStamina(st, 0.1, true);
  assert.equal(st.winded, true);
  for (let i = 0; i < 10; i++) S.tickStamina(st, 0.1, false);
  assert.equal(st.winded, true, "vừa dừng chưa hồi");
  for (let i = 0; i < 40; i++) S.tickStamina(st, 0.1, false);
  assert.equal(st.winded, false);
  const br = { v: 100, tired: false };
  for (let i = 0; i < 130; i++) S.tickBreath(br, 0.1, true, false, true);
  assert.equal(br.tired, true);
  for (let i = 0; i < 40; i++) S.tickBreath(br, 0.1, false);
  assert.equal(br.tired, false);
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

test("Chiến sĩ: ban đêm khó bị thấy hơn, đèn pha soi trúng thì như ban ngày", () => {
  assert.ok(S.nightRange(80, false) < 80);
  assert.equal(S.nightRange(80, true), 80);
  assert.ok(S.inBeam(0, 8, 0, 0, 0, 1, -40), "đứng giữa chùm sáng");
  assert.ok(!S.inBeam(0, 8, 0, 0, 0, 1, 40), "đứng sau đèn");
  assert.ok(!S.inBeam(0, 8, 0, 0, 25, 1, -40), "lệch khỏi chùm sáng");
  assert.ok(!S.inBeam(0, 8, 0, 0, 0, -10, -100), "ngoài tầm đèn");
});
