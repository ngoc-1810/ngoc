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

test("Chiến sĩ: trúng đầu, trúng thân, trượt", () => {
  assert.equal(S.hitSoldier(0, 1.62, 0, 0, 0, 0), "head");
  assert.equal(S.hitSoldier(0.2, 1, 0, 0, 0, 0), "body");
  assert.equal(S.hitSoldier(0.6, 1, 0, 0, 0, 0), null);
  assert.ok(S.hitChance(20, "dung", false, 1) > S.hitChance(150, "nam", true, 1));
});

test("Chiến sĩ: ban đêm khó bị thấy hơn, đèn pha soi trúng thì như ban ngày", () => {
  assert.ok(S.nightRange(80, false) < 80);
  assert.equal(S.nightRange(80, true), 80);
  assert.ok(S.inBeam(0, 8, 0, 0, 0, 1, -40), "đứng giữa chùm sáng");
  assert.ok(!S.inBeam(0, 8, 0, 0, 0, 1, 40), "đứng sau đèn");
  assert.ok(!S.inBeam(0, 8, 0, 0, 25, 1, -40), "lệch khỏi chùm sáng");
  assert.ok(!S.inBeam(0, 8, 0, 0, 0, -10, -100), "ngoài tầm đèn");
});
