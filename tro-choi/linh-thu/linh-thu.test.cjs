const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const LT = require("./luat.js"),
  { V, toi, cho, THU_TU } = require("./vung.js"),
  { luoi, ngau } = require("../the-gioi.js");
const co = (m) => fs.existsSync(path.join(__dirname, "../mo-hinh", m + ".glb"));

test("mọi loài có mô hình, tiến hoá đúng, đủ chiêu", () => {
  for (const id of LT.DS) {
    const l = LT.L(id);
    assert.ok(co(l.mo), id);
    if (l.tien) assert.ok(LT.LOAI[l.tien.l], id);
    assert.ok(LT.chieuGoc(id, 3).length >= 2 && LT.chieuGoc(id, 50).length === 4, id);
    for (const c of LT.chieuGoc(id, 50)) assert.ok(LT.hocDuoc(id).includes(c));
  }
});
test("trang kê đủ mô hình và ảnh để mất mạng vẫn chơi được", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  for (const id of LT.DS) {
    assert.ok(html.includes(`/${LT.L(id).mo}.glb`), id);
    assert.ok(html.includes(`anh/${id}.webp`) && fs.existsSync(path.join(__dirname, "anh", id + ".webp")), id);
  }
});
test("mọi trận đều kết thúc, máu không âm, trạng thái hợp lệ", () => {
  const rn = ngau(1);
  for (let i = 0; i < 300; i++) {
    const c = [5, 25, 60, 100][i % 4],
      r = () => LT.moi(LT.DS[Math.floor(rn() * LT.DS.length)], c),
      s = LT.taoTran([r(), r(), r()], [r(), r()], "nguoi");
    let k = 0;
    while (s.thang === null && k++ < 150) {
      LT.luot(s, LT.chonNhanh(s, 0, 1, rn), LT.chonNhanh(s, 1, 0.3, rn), rn);
      for (const b of [0, 1]) {
        for (const x of s.ben[b].doi) assert.ok(x.hp >= 0 && x.hp <= x.max);
        if (s.thay[b] && s.thang === null) assert.ok(LT.thay(s, b, LT.mayThay(s, b)));
      }
    }
    assert.notEqual(s.thang, null, "trận kẹt");
  }
});
test("bắt linh thú: Ngọc Thần luôn trúng, chạy được khi gặp thú hoang, không chạy được khi đấu người", () => {
  const a = [LT.moi("longcon", 5)],
    s = LT.taoTran(a, [LT.moi("kimlong", 55)]);
  LT.luot(s, { k: "bong", l: "than" }, { k: "chieu", i: 0 });
  assert.equal(s.bat.l, "kimlong");
  assert.equal(s.thang, 0);
  const n = LT.taoTran(a, [LT.moi("ongmat", 3)], "nguoi");
  assert.equal(LT.luot(n, { k: "chay" }, { k: "chieu", i: 0 }).find((x) => x.k === "chay").duoc, false);
  assert.equal(n.thang, null);
});
test("lướt nước: hồ nào cũng lướt được, loài bơi có thật, con nhận từ bạn giữ dấu khi lưu", () => {
  const { LUOT, boc } = require("./vung.js");
  for (const l in LUOT) assert.ok(LT.LOAI[l] && LT.L(l).he.includes("nuoc"), l);
  assert.equal(boc({ a: 1, b: 3 }, 0.2), "a");
  assert.equal(boc({ a: 1, b: 3 }, 0.999), "b");
  assert.ok(LT.DS.some((l) => LT.L(l).cao >= 1.2 && LT.L(l).he.includes("nuoc")));
  for (const ma in V) {
    const L = luoi(V[ma]);
    let n = 0;
    for (let z = 1; z < L.H; z++)
      for (let x = 1; x < L.W; x++)
        if (L.loai(x, z) === 3) {
          assert.ok(L.chan(x, z), ma); // đi bộ thì vẫn không xuống nước được
          n += !L.chan(x, z, 0.28, true);
        }
    assert.ok(n > 5 || !V[ma].nuoc.length, ma);
  }
  assert.equal(LT.chuan({ l: "longcon", c: 5, la: "x" }).la, 1);
  assert.equal("la" in LT.chuan({ l: "longcon", c: 5 }), false);
});
test("lên cấp, tiến hoá, dữ liệu lạ", () => {
  const o = LT.moi("longcon", 15),
    r = LT.them(o, LT.canXp(17) - o.xp);
  assert.deepEqual([o.c, r.tien], [17, "hoalong"]);
  LT.tienHoa(o, "hoalong");
  assert.equal(o.l, "hoalong");
  assert.ok(o.ch.length === 4 && o.hp <= LT.toiDa(o));
  assert.equal(LT.chuan({ l: "__proto__" }), null);
  assert.equal(LT.chuan(null), null);
  assert.equal(LT.chuan({ l: "longcon", c: 1e9 }).c, 100);
  assert.equal(LT.chuan({ l: "longcon", c: 5, ch: ["thienthach", "x"] }).ch.includes("thienthach"), false);
});
test("bản đồ: từ mỗi cổng đi bộ tới được mọi cổng, nhà, người; cổng hai bên khớp nhau", () => {
  assert.deepEqual([...THU_TU].sort(), Object.keys(V).sort());
  for (const ma in V) {
    const v = V[ma],
      L = luoi(v),
      [x0, z0] = cho(ma),
      di = L.toi(x0, z0);
    assert.ok(!L.chan(x0, z0), ma + " chỗ dịch chuyển");
    for (const [, , den] of v.lien) {
      assert.ok(
        V[den].lien.some(([, , d]) => d === ma),
        `${ma}-${den}`,
      );
      const [x, z] = toi(den, ma);
      assert.ok(di(x, z) && !L.chan(x, z), `${ma} cổng ${den}`);
    }
    for (const n of v.nha || []) if (n.noi) assert.ok(di(n.x + (n.r >> 1) + 0.5, n.z + n.s + 0.5), `${ma} ${n.ten}`);
    for (const n of v.npc || []) {
      assert.ok(di(n.x, n.z), `${ma} ${n.ten} đứng chỗ không tới được`);
      if (n.mo)
        assert.ok(
          n.mo.startsWith("mini_") ? fs.readFileSync(path.join(__dirname, "../nhan-vat.js"), "utf8").includes(n.mo + ": { ") : co(n.mo),
          n.mo,
        );
      for (const [l] of n.dau || []) assert.ok(LT.LOAI[l], l);
    }
    for (const l in v.thu || {}) assert.ok(LT.LOAI[l], l);
    for (const [l] of v.gym?.doi || []) assert.ok(LT.LOAI[l], l);
    if (v.thu) {
      let n = 0;
      for (let z = 0; z < L.H; z++) for (let x = 0; x < L.W; x++) if (L.o[z * L.W + x] === 2 && di(x, z)) n++;
      assert.ok(n > 40, ma + " ít cỏ quá: " + n);
    }
  }
});
test("vật giữ: món nào cũng chạy trọn trận, món lạ thì bỏ, khăn và quả mọng dùng một lần, chuông chặn trạng thái", () => {
  const rn = ngau(5),
    G = Object.keys(LT.VAT);
  assert.equal(LT.chuan({ l: "longcon", c: 5, g: "__proto__" }).g, undefined);
  assert.equal(LT.chuan({ l: "longcon", c: 5, g: "dai" }).g, "dai");
  for (const g of G)
    for (let i = 0; i < 12; i++) {
      const r = () => ({ ...LT.moi(LT.DS[Math.floor(rn() * LT.DS.length)], 50), g }),
        s = LT.taoTran([r(), r()], [r(), r()], "nguoi");
      let k = 0;
      while (s.thang === null && k++ < 200) {
        LT.luot(s, LT.chonNhanh(s, 0, 1, rn), LT.chonNhanh(s, 1, 1, rn), rn);
        for (const b of [0, 1]) {
          for (const x of s.ben[b].doi) assert.ok(x.hp >= 0 && x.hp <= x.max, g);
          if (s.thay[b] && s.thang === null) LT.thay(s, b, LT.mayThay(s, b));
        }
      }
      assert.notEqual(s.thang, null, g);
    }
  const yeu = (g) => ({ ...LT.moi("ongmat", 5, ["lacat"]), g }),
    k = LT.taoTran([LT.moi("viemvuong", 100, ["phunlua"])], [yeu("khan")], "nguoi"),
    sk = LT.luot(k, { k: "chieu", i: 0 }, { k: "chieu", i: 0 }, () => 0.5);
  assert.ok(sk.some((e) => e.k === "vat" && e.g === "khan"));
  assert.equal(k.ben[1].doi[0].hp, 1);
  LT.luot(k, { k: "chieu", i: 0 }, { k: "chieu", i: 0 }, () => 0.5);
  assert.equal(k.thang, 0);
  const c = LT.taoTran([LT.moi("namcon", 50, ["phanngu"])], [{ ...LT.moi("longcon", 50), g: "chuong" }], "nguoi");
  LT.luot(c, { k: "chieu", i: 0 }, { k: "chieu", i: 0 }, () => 0.1);
  assert.equal(c.ben[1].doi[0].tt, null);
});
test("ngày đêm và đàn trong ngày: đêm có loài riêng, đàn tới vùng chưa có nó, cùng ngày thì cùng kết quả", () => {
  const { gio, toiTroi, laDem, danNgay, thuCo } = require("./vung.js"),
    g = (n) => n * 6e4,
    ds = LT.DS.filter((l) => LT.L(l).tien),
    tong = (o) => Object.values(o).reduce((a, n) => a + n, 0);
  assert.equal(gio(g(24 + 5)), 5);
  assert.deepEqual(
    [0, 5, 12, 17, 19, 23].map((n) => toiTroi(g(n))),
    [1, 1, 0, 0, 1, 1],
  );
  assert.deepEqual(
    [5.9, 6, 17.9, 18].map((n) => laDem(g(n))),
    [true, false, false, true],
  );
  for (const ma in V) {
    if (!V[ma].thu) {
      assert.equal(V[ma].dem, undefined);
      continue;
    }
    for (const l in V[ma].dem) assert.ok(LT.LOAI[l] && !V[ma].thu[l], `${ma} ${l}`);
    const n = thuCo(ma, false),
      d = thuCo(ma, true);
    assert.deepEqual(Object.keys(n), Object.keys(V[ma].thu));
    assert.ok(Math.abs(tong(n) - 1) < 1e-9 && Math.abs(tong(d) - 1) < 1e-9);
    assert.equal(Object.keys(d).length, Object.keys(n).length + Object.keys(V[ma].dem).length);
  }
  const gap = new Set();
  for (let i = 20000; i < 20400; i++) {
    const d = danNgay(i, ds);
    assert.deepEqual(d, danNgay(i, ds));
    assert.ok(ds.includes(d.l) && !V[d.v].thu[d.l]);
    assert.ok(thuCo(d.v, false, d)[d.l] > 0.59);
    assert.equal(thuCo("dong", false, { ...d, v: "?" })[d.l] > 0.5, false);
    gap.add(d.l + d.v);
  }
  assert.ok(gap.size > 150, "đàn lặp lại nhiều quá: " + gap.size);
});
test("câu cá: loài có thật, vùng nào có nước cũng tới được mép nước và có cấp", () => {
  const { CAU, CAP_CAU } = require("./vung.js");
  for (const l in CAU) assert.ok(LT.LOAI[l], l);
  for (const ma in V) {
    const v = V[ma];
    if (!v.nuoc.length) continue;
    assert.ok(v.cap || CAP_CAU[ma], ma);
    const L = luoi(v),
      di = L.toi(...cho(ma));
    let n = 0;
    for (let z = 1; z < L.H - 1; z++)
      for (let x = 1; x < L.W - 1; x++)
        if (
          L.o[z * L.W + x] === 3 &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([a, b]) => di(x + a + 0.5, z + b + 0.5))
        )
          n++;
    assert.ok(n > 3, ma);
  }
});
test("linh thú khổng lồ: đội chọn hệ khắc thắng được mọi loài, chiêu không hồi máu, máu chung cộng theo thứ tự nào cũng như nhau", () => {
  const { trumNgay } = require("./vung.js"),
    rn = ngau(11),
    cuoi = LT.DS.filter((l) => !LT.L(l).tien),
    gap = new Set();
  let thang = 0,
    tong = 0;
  for (let i = 20000; i < 20400; i++) {
    assert.equal(trumNgay(i, cuoi), trumNgay(i, cuoi));
    gap.add(trumNgay(i, cuoi));
  }
  assert.equal(gap.size, cuoi.length);
  for (const l of cuoi) {
    const b = LT.khongLo(l),
      hop = (z) =>
        Math.max(...LT.L(z).he.map((h) => LT.heSo(h, LT.L(l).he))) / Math.max(...b.ch.map((c) => LT.heSo(LT.C(c).he, LT.L(z).he))),
      tot = [...cuoi].sort((x, y) => hop(y) - hop(x)).slice(0, 12);
    let duoc = 0;
    assert.equal(b.ch.length, 4, l);
    for (const c of b.ch) assert.ok(LT.C(c).luc && !LT.C(c).hq.hoi && !LT.C(c).hq.hut, l + c);
    for (let j = 0; j < 12; j++) {
      const st = LT.taoTran(
          Array.from({ length: 6 }, () => LT.moi(tot[Math.floor(rn() * 12)], 50)),
          [b],
          "khonglo",
        ),
        o = st.ben[1].doi[0];
      assert.equal(o.hp, o.max);
      let n = 0,
        cu = o.hp;
      while (st.thang === null) {
        LT.luot(st, LT.chonNhanh(st, 0, 1, rn), LT.chonNhanh(st, 1, 0.8, rn), rn);
        assert.ok(o.hp <= cu && !o.tt);
        cu = o.hp;
        if (st.thay[0]) LT.thay(st, 0, LT.mayThay(st, 0));
        assert.ok(++n < 200, l);
      }
      tong++;
      if (st.thang === 0) {
        thang++;
        duoc++;
      }
    }
    assert.ok(duoc > 0, "không ai hạ nổi " + l);
  }
  assert.ok(thang / tong > 0.6 && thang / tong < 0.95, `thắng ${thang}/${tong}`);
  const bon = LT.khongLo("davuong", 4),
    c = LT.taoTran([LT.moi("namcon", 50)], [bon], "khonglo"),
    o = c.ben[1].doi[0];
  assert.equal(LT.gop(c, 1, 120.7), 120);
  assert.equal(o.hp, o.max - 120);
  for (const x of [NaN, -5, "a", undefined, {}]) assert.equal(LT.gop(c, 1, x), 0);
  assert.equal(c.thang, null);
  assert.equal(LT.gop(c, 1, 1e12), o.max - 120);
  assert.equal(c.thang, 0);
});
test("tố chất, rèn luyện, tính nết: tính đúng, không vượt trần, dữ liệu lạ bị lọc", () => {
  const o = LT.moi("longcon", 50),
    cu = LT.cs(o, "cong");
  o.tn = "lieu";
  assert.equal(LT.cs(o, "cong"), Math.floor(cu * 1.1));
  assert.ok(LT.cs(o, "thu") < LT.cs({ ...o, tn: "hien" }, "thu"));
  for (let i = 0; i < 300; i++) for (const l of LT.DS.slice(0, 8)) LT.ren(o, l);
  assert.ok(o.ev.every((n) => n <= LT.EV_MAX) && o.ev.reduce((a, b) => a + b) <= LT.EV_TONG && o.hp === LT.toiDa(o));
  const x = LT.chuan({ l: "longcon", c: 50, iv: [99, -4, "a"], ev: [1e9, 1e9, 1e9, NaN], tn: "__proto__", dt: "bay" });
  assert.deepEqual([x.iv, x.ev, x.tn, x.dt], [[31, 1, 15, 15], [252, 252, 6, 0], "hien", LT.dacCua("longcon")[0]]);
  const y = LT.sinh(LT.moi("ongmat", 20, undefined, 90), ngau(3));
  assert.deepEqual(LT.chuan(y), y); // lưu rồi mở lại, hay gửi cho bạn, thì vẫn y nguyên
  assert.ok(y.iv.filter((n) => n === 31).length >= 2);
  for (const l of LT.DS) assert.ok(LT.dacCua(l).every((d) => LT.DAC[d]) && LT.dacCua(l).length >= 2, l);
});
test("đặc tính có tác dụng trong trận", () => {
  const tran = (dta, dtb, cha, chb = ["lacat"], la = "longcon", c = 50) =>
      LT.taoTran([{ ...LT.moi(la, c, [cha]), dt: dta }], [{ ...LT.moi("longcon", 50, chb), dt: dtb }], "nguoi"),
    danh = (s, rn = () => 0.1) => LT.luot(s, { k: "chieu", i: 0 }, { k: "chieu", i: 0 }, rn),
    chieu = (he) => Object.keys(LT.CHIEU).find((k) => LT.C(k).he === he && LT.C(k).luc > 40),
    b = (s) => s.ben[1].doi[0];
  let s = tran("", "bay", chieu("dat"));
  danh(s);
  assert.equal(b(s).hp, b(s).max);
  s = tran("", "hutnuoc", chieu("nuoc"));
  b(s).hp = 10;
  assert.ok(danh(s).some((e) => e.k === "dac" && e.d === "hutnuoc") && b(s).hp > 10);
  s = tran("uy", "", chieu("lua"));
  danh(s);
  assert.equal(b(s).b.cong, -1);
  danh(s);
  assert.equal(b(s).b.cong, -1); // chỉ phát một lần lúc ra sân
  s = tran("", "dadoc", chieu("thuong"));
  danh(s);
  assert.equal(s.ben[0].doi[0].tt, "doc");
  s = tran("", "khoe", chieu("thuong"), ["lacat"], "viemvuong", 100);
  danh(s);
  assert.equal(b(s).hp, 1);
  danh(s);
  assert.equal(s.thang, 0);
});
test("đặc tính cân nhau: cùng một đội hình, không đặc tính nào thắng áp đảo hay vô dụng", () => {
  const rn = ngau(21),
    cuoi = LT.DS.filter((l) => !LT.L(l).tien);
  for (const d in LT.DAC) {
    const co = cuoi.filter((l) => LT.dacCua(l).includes(d));
    let thang = 0;
    for (let i = 0; i < 240; i++) {
      const l = co[i % co.length],
        s = LT.taoTran([{ ...LT.moi(l, 50), dt: d }], [{ ...LT.moi(l, 50), dt: "" }], "nguoi"),
        gap = () => LT.moi(cuoi[Math.floor(rn() * cuoi.length)], 50);
      // Thêm hai con giống nhau ở mỗi bên để hệ nào cũng có lúc gặp.
      const a = [gap(), gap()];
      for (const x of [0, 1]) s.ben[x].doi.push(...LT.taoTran(a, a, "nguoi").ben[x].doi);
      let k = 0;
      while (s.thang === null && k++ < 200) {
        LT.luot(s, LT.chonNhanh(s, 0, 1, rn), LT.chonNhanh(s, 1, 1, rn), rn);
        for (const x of [0, 1]) if (s.thay[x] && s.thang === null) LT.thay(s, x, LT.mayThay(s, x));
      }
      assert.notEqual(s.thang, null, d);
      thang += s.thang === 0;
    }
    if (process.env.IN) console.log(d, ((thang / 240) * 100).toFixed(0));
    assert.ok(thang / 240 > 0.42 && thang / 240 < 0.78, `${d} thắng ${thang}/240`);
  }
});
test("thời tiết: đổi đúng sức chiêu, chiêu gọi trời hết lượt thì trả lại trời cũ, trùm không mất máu, trận nào cũng kết thúc", () => {
  const { troi, thuCo } = require("./vung.js"),
    x = (l, ch) => LT.moi(l, 50, ch),
    m = (l, d, ch, tr) => {
      const s = LT.taoTran([x(l, [ch])], [x(d, ["huc"])]);
      return LT.matMau(LT.dang(s, 0), LT.dang(s, 1), ch, null, tr).mat;
    },
    hon = (a, b, k) => assert.ok(Math.abs(a / b - k) < 0.05, `${a}/${b}`);
  hon(m("longcon", "longcon", "phunlua", "nang"), m("longcon", "longcon", "phunlua", ""), 1.4);
  hon(m("longcon", "longcon", "phunlua", "mua"), m("longcon", "longcon", "phunlua", ""), 0.6);
  const bang = LT.DS.find((l) => LT.L(l).he.includes("bang"));
  hon(m("longcon", bang, "laodau", ""), m("longcon", bang, "laodau", "tuyet"), 1.3);
  // gọi trời: đủ năm lượt rồi về trời sẵn có
  const s = LT.taoTran([x("viemvuong", ["goinang", "nghi"])], [x("viemvuong", ["nghi", "longvu"])], "nguoi", "mua");
  LT.luot(s, { k: "chieu", i: 0 }, { k: "chieu", i: 1 }, () => 0.5);
  assert.equal(s.troi, "nang");
  for (let i = 1; i < LT.LUOT_TROI; i++) {
    assert.equal(s.troi, "nang");
    LT.luot(s, { k: "chieu", i: 1 }, { k: "chieu", i: 0 }, () => 0.5);
  }
  assert.equal(s.troi, "mua");
  const k = LT.khongLo("viemvuong"),
    t = LT.taoTran([x("longcon", ["taptrung"])], [k], "khonglo", "cat");
  t.ben[1].doi[0].ch = ["gam"];
  LT.luot(t, { k: "chieu", i: 0 }, { k: "chieu", i: 0 }, () => 0.5);
  assert.equal(t.ben[1].doi[0].hp, t.ben[1].doi[0].max);
  assert.ok(t.ben[0].doi[0].hp < t.ben[0].doi[0].max);
  for (const l of LT.DS) assert.ok(!LT.khongLo(l).ch.some((c) => LT.C(c).hq.troi));
  const rn = ngau(9),
    gap = new Set();
  for (let i = 0; i < 400; i++) {
    const r = () => {
        const l = LT.DS[Math.floor(rn() * LT.DS.length)],
          goi = LT.hocDuoc(l).filter((c) => LT.C(c).hq.troi);
        return LT.moi(l, 50, [...goi, ...LT.chieuGoc(l, 50)].slice(0, 4));
      },
      s = LT.taoTran([r(), r()], [r(), r()], "nguoi", ["", ...Object.keys(LT.TROI)][i % 5]);
    let n = 0;
    while (s.thang === null && n++ < 300) {
      for (const e of LT.luot(s, LT.chonNhanh(s, 0, 0.8, rn), LT.chonNhanh(s, 1, 0.8, rn), rn)) if (e.k === "troi") gap.add(e.t);
      for (const b of [0, 1]) if (s.thay[b] && s.thang === null) LT.thay(s, b, LT.mayThay(s, b));
    }
    assert.notEqual(s.thang, null);
  }
  assert.equal(gap.size, 5, "máy biết gọi đủ bốn kiểu trời, và trời quang lại");
  // ngoài đồng
  const dem = {};
  for (let i = 0; i < 2000; i++) for (const v of THU_TU) dem[v + troi(v, i * 48e4)] = 1;
  assert.equal(troi("lang", 0) + troi("dinh", 5e9), "");
  for (const v of THU_TU) for (const k of Object.keys(LT.TROI)) if (dem[v + k]) assert.ok(V[v].thu);
  assert.ok(Object.keys(dem).length > 40);
  const nuoc = (l) => LT.L(l).he.includes("nuoc"),
    tong = (o) => Object.entries(o).reduce((a, [l, n]) => a + (nuoc(l) ? n : 0), 0);
  assert.ok(tong(thuCo("dao", false, null, nuoc)) > tong(thuCo("dao", false)));
  assert.ok(Math.abs(Object.values(thuCo("dao", true, null, nuoc)).reduce((a, b) => a + b) - 1) < 1e-9);
});
test("giải thuê thú: cùng ngày thì cùng đề, đội hợp lệ, chơi khá thì vô địch được mà không dễ", () => {
  assert.deepEqual(LT.deThue(ngau(5)), LT.deThue(ngau(5)));
  assert.ok(LT.THUE.length >= 20, "ít loài cho thuê quá: " + LT.THUE.length);
  const rn = ngau(77),
    N = 200,
    qua = Array(8).fill(0);
  for (let i = 0; i < N; i++) {
    const ds = LT.deThue(ngau(i * 6113));
    assert.equal(new Set(ds.map((o) => o.l)).size, 6);
    for (const o of ds) assert.deepEqual(LT.chuan(o), o);
    let t = 1;
    for (; t <= 7; t++) {
      const d = LT.doiThue(ngau(i * 6113 + t), t),
        thu = (a) => {
          const s = LT.taoTran(a, d.doi, "nguoi", d.troi);
          let n = 0;
          while (s.thang === null && n++ < 300) {
            LT.luot(s, LT.chonNhanh(s, 0, 1, rn), LT.mayChon(s, 1, d.kho, rn), rn);
            for (const b of [0, 1]) if (s.thay[b] && s.thang === null) LT.thay(s, b, LT.mayThay(s, b));
          }
          assert.notEqual(s.thang, null);
          return s.thang === 0;
        };
      if (!thu(ds.slice(0, 3))) break;
    }
    for (let k = 1; k < t; k++) qua[k]++;
  }
  console.log(
    "# Giải thuê, đội lấy bừa: qua trận 1 tới 7 (%) " +
      qua
        .slice(1)
        .map((n) => ((n / N) * 100).toFixed(0))
        .join(" "),
  );
  assert.ok(qua[1] / N > 0.6 && qua[7] / N > 0.03 && qua[7] / N < 0.5);
});
test("màn diễn chiêu lớn: hệ nào cũng có đúng một, là chiêu mạnh nhất của hệ", () => {
  const ma = [...fs.readFileSync(path.join(__dirname, "dai-chieu.js"), "utf8").matchAll(/^ {4}async (\w+)\(/gm)].map((m) => m[1]);
  const manh = Object.keys(LT.HE).map(
    (h) =>
      Object.entries(LTD.CHIEU)
        .filter(([, c]) => c[1] === h)
        .sort((a, b) => b[1][2] - a[1][2])[0][0],
  );
  assert.deepEqual(ma.sort(), manh.sort());
});
test("máy giỏi: đánh thử rồi mới chọn, không làm đổi trận thật, hơn hẳn cách chọn nhanh", () => {
  const rn = ngau(77),
    con = () => LT.moi(LT.DS[Math.floor(rn() * LT.DS.length)], 50);
  let thang = 0;
  const N = 120;
  for (let i = 0, doi; i < N; i++) {
    if (i % 2 === 0) doi = [0, 1].map(() => [con(), con(), con()]);
    const s = LT.taoTran(...(i % 2 ? [doi[1], doi[0]] : doi), "nguoi");
    let k = 0;
    while (s.thang === null && k++ < 300) {
      const truoc = JSON.stringify(s),
        l = LT.mayChon(s, 0, 1, rn);
      assert.equal(JSON.stringify(s), truoc);
      LT.luot(s, l, LT.chonNhanh(s, 1, 1, rn), rn);
      for (const b of [0, 1]) if (s.thay[b] && s.thang === null) LT.thay(s, b, LT.mayThay(s, b));
    }
    thang += s.thang === 0;
  }
  assert.ok(thang > N * 0.52, `${thang}/${N}`);
});
