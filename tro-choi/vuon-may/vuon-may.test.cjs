const test = require("node:test"),
  assert = require("node:assert/strict"),
  D = require("./du-lieu/tat-ca.js"),
  VM = require("./luat.js");
test("một cây đi trọn vòng: gieo, tưới, bắt bọ, hái", () => {
  const v = VM.moi(0, 7),
    k = "tao";
  v.tang[0].o[0].c = "meo";
  assert.equal(VM.cham(v, 0, 0, null, 0), null);
  assert.equal(VM.cham(v, 0, 0, k, 0).viec, "gieo");
  assert.equal(VM.gieo(v, 0, 0, k, 0), null);
  const cu = v.tang[0].o[0].xong;
  assert.equal(VM.cham(v, 0, 0, k, 1).viec, "tuoi");
  assert.ok(v.tang[0].o[0].xong < cu);
  assert.equal(VM.cham(v, 0, 0, k, 1), null, "chỉ tưới được một lần");
  assert.equal(VM.cham(v, 0, 0, k, 20).n, 2);
  assert.equal(VM.hai(v, 0, 0, 20), null);
  assert.equal(VM.cham(v, 0, 0, k, 100).viec, "hai");
  assert.equal(v.kho.tao, 2);
  assert.equal(v.tang[0].o[0].k, null);
});
test("món nào cũng làm được, bán lời hơn nguyên liệu; hàng chờ nối đuôi nhau", () => {
  for (const k in D.MON) {
    const [, c, , g, , , m] = D.MON[k],
      v = VM.moi(0);
    Object.assign(v.kho, c);
    v.tang[0].m = m;
    if (c.hong) v.kho.hong = c.hong;
    assert.ok(VM.lam(v, 0, k, 0), k);
    assert.equal(VM.lam(v, 0, k, 0), null, "hết nguyên liệu");
    for (const x in c) assert.equal(v.kho[x], undefined);
    const von = Object.entries(c).reduce((s, [x, n]) => s + VM.gia(x) * n, 0);
    assert.ok(g > von * 1.2, `${k}: ${g} so với ${von}`);
  }
  const v = VM.moi(0);
  v.kho.hong = 99;
  for (let i = 0; i < D.CHO; i++) assert.ok(VM.lam(v, 0, "ddhong", 0));
  assert.equal(VM.lam(v, 0, "ddhong", 0), null);
  assert.equal(VM.lay(v, 0, 39), null);
  assert.equal(VM.lay(v, 0, 81).ds.length, 2);
  assert.equal(VM.doiMay(v, 0, "ep"), null, "đang làm thì không đổi máy");
});
test("đơn, khí cầu, việc ngày: đủ đồ mới giao được, trả thưởng một lần", () => {
  const v = VM.moi(0, 3);
  assert.equal(v.don.length, 5);
  v.kho = {};
  assert.equal(VM.giao(v, 0, 0), null);
  for (const [k, n] of v.don[0].c) v.kho[k] = n;
  const g = v.don[0].v,
    cu = v.vang;
  assert.equal(VM.giao(v, 0, 0).vang, g);
  assert.equal(v.vang, cu + g);
  assert.deepEqual(v.kho, {});
  assert.equal(v.don.length, 5);
  for (const [k, n] of v.don[0].c) v.kho[k] = n;
  assert.equal(VM.giao(v, 0, 1), null, "khách mới chưa tới");
  v.kho = {};
  const ds = v.khi.c.map((c) => [...c]);
  assert.equal(ds.length, 6);
  let r;
  ds.forEach(([k, n], i) => {
    v.kho[k] = n;
    r = VM.chat(v, i, 5);
  });
  assert.equal(r.bay, 1);
  assert.ok(v.khi.c.every((c) => !c[2]));
  v.viec.dem.hai = 40;
  assert.ok(VM.nhanViec(v, 0));
  assert.equal(VM.nhanViec(v, 0), null);
  VM.sangNgay(v, 9);
  assert.equal(v.viec.qua, 0);
});
test("bản lưu hỏng chỗ nào bỏ chỗ đó, không sinh số xấu", () => {
  const v = VM.moi(1000, 5);
  VM.gieo(v, 0, 0, "lan", 1000);
  const l = VM.doc(JSON.parse(JSON.stringify(v)), 1500);
  assert.deepEqual(l, JSON.parse(JSON.stringify(v)));
  for (const x of [
    null,
    5,
    {},
    {
      v: 1,
      tang: [null, { o: [{ k: "__proto__" }], m: "x" }],
      kho: { constructor: 5, tao: -3 },
      don: [{ c: [["a", 1]] }],
      canh: { may: 99 },
      vang: NaN,
    },
  ]) {
    const y = VM.doc(x, 50);
    assert.equal(y.don.length, 5);
    assert.ok(y.vang >= 0 && y.tang.length >= 1 && y.tang[0].o.length === 6 && y.canh.may === 0);
    assert.ok(!Object.hasOwn(y.kho, "constructor") && !y.kho.tao);
  }
});
test("thăm vườn: bạn thấy đúng cây, giờ hai máy lệch vẫn đúng; làm hộ không lấy được quả", () => {
  const v = VM.moi(1000, 5);
  v.tang[1].o[2].c = "meo";
  VM.gieo(v, 1, 2, "cam", 1000);
  const x = VM.moAnh(JSON.parse(JSON.stringify(VM.chup(v, 1200))), 999999);
  assert.equal(VM.giaiDoan(x.tang[1].o[2], 999999), VM.giaiDoan(v.tang[1].o[2], 1200));
  assert.equal(VM.moAnh({ g: "x" }, 1), null);
  assert.equal(VM.giupHo(v, "hai", 1, 2, 9999), null);
  assert.ok(VM.giupHo(v, "bo", 1, 2, 1200));
  assert.ok(VM.giupHo(v, "tuoi", 1, 2, 1200));
  assert.equal(VM.giupHo(v, "tuoi", 1, 2, 1200), null);
});
test("chơi thử nửa giờ: máy chăm vườn giao được nhiều đơn", () => {
  let t = 0;
  const v = VM.moi(0, 11);
  let giao = 0;
  while (t < 1800) {
    t += 5;
    for (let i = 0; i < 3; i++) {
      VM.lay(v, i, t);
      for (const k in D.MAY[v.tang[i].m][3])
        if (v.don.some((d) => d.c.some((c) => c[0] === k && (v.kho[k] || 0) < c[1]))) VM.lam(v, i, k, t);
      for (let j = 0; j < 6; j++) {
        const can = v.don
          .flatMap((d) => d.c)
          .map((c) => c[0])
          .flatMap((k) => (D.CAY[k] ? [k] : Object.keys(D.MON[k][1])))
          .filter((k) => (v.kho[k] || 0) < 7);
        VM.cham(v, i, j, can[(i * 6 + j) % (can.length || 1)] || "hong", t);
      }
    }
    for (let i = 0; i < 5; i++) if (VM.giao(v, i, t)) giao++;
  }
  assert.ok(giao >= 15, `giao ${giao} đơn`);
});
test("đồ bày: có tác dụng cho cả tầng; bạn nhỏ và hộp quà phải chờ mới có tiếp", () => {
  const v = VM.moi(0, 9);
  v.tang[0].d = ["den", "gieng"];
  assert.ok(VM.doiDo(v, 0, 0, "dai"));
  assert.equal(VM.doiDo(v, 0, 0, "constructor"), null);
  assert.equal(VM.doiDo(v, 0, 5, "den"), null);
  VM.gieo(v, 0, 0, "tao", 0);
  assert.equal(v.tang[0].o[0].w, 1, "đài phun nước tưới hộ");
  v.tang[0].d = ["coi", "coi"];
  v.tang[0].m = "dau";
  v.kho.hong = 3;
  VM.lam(v, 0, "ddhong", 0);
  assert.ok(Math.abs(v.tang[0].h[0].xong - 24) < 1e-9);
  assert.ok(VM.vuotThu(v, 1));
  assert.equal(VM.vuotThu(v, 2), null);
  assert.equal(VM.nhatQua(v, 1), null);
  assert.ok(VM.nhatQua(v, 61));
  assert.equal(VM.nhatQua(v, 62), null);
  assert.deepEqual(VM.moAnh(VM.chup(v, 5), 5).tang[0].d, ["coi", "coi"]);
});
test("lai giống: chỉ cặp hợp, liền kề, cả hai có nụ; hụt sáu lần thì chắc chắn được", () => {
  const cap = new Set();
  for (const k in D.LAI) {
    const [, a, b] = D.LAI[k];
    assert.ok(D.CAY[a] && D.CAY[b] && a !== b, k);
    cap.add([a, b].sort().join());
    assert.equal(VM.hop({ k: b }, { k: a }), k);
  }
  assert.equal(cap.size, Object.keys(D.LAI).length, "không trùng công thức");
  const v = VM.moi(0, 3);
  v.hut = 6;
  VM.gieo(v, 0, 0, "hong", 0);
  VM.gieo(v, 0, 2, "tao", 0);
  assert.equal(VM.hai(v, 0, 0, 100).lai, null, "cách một chậu");
  VM.gieo(v, 0, 0, "hong", 100);
  VM.gieo(v, 0, 1, "tao", 119);
  assert.equal(VM.hai(v, 0, 0, 121).lai, null, "cây bên còn mầm");
  VM.gieo(v, 0, 0, "hong", 200);
  assert.equal(VM.hai(v, 0, 0, 300).lai, "laiMa");
  assert.equal(v.hut, 0);
  assert.equal(v.kho.laiMa, 1);
  assert.equal(VM.doc(JSON.parse(JSON.stringify(v)), 300).kho.laiMa, 1);
  const w = VM.moi(0, 5);
  assert.deepEqual(VM.xen(w, "laiMa", 0), { i: 0, n: 6 });
  assert.equal(w.tang[0].o.map((o) => o.k).join(), "hong,tao,hong,tao,hong,tao");
  assert.equal(VM.xen(w, "constructor", 0), null);
  w.tang.forEach((g) => (g.o = g.o.map((o) => ({ ...o, k: "tao" }))));
  assert.equal(VM.xen(w, "laiMa", 0), null, "hết chậu trống");
});
test("thời tiết: đủ năm kiểu theo tỉ lệ, đổi đúng giờ, có tác dụng", () => {
  const dem = {},
    luc = {};
  for (let i = 0; i < 5000; i++) {
    const t = (1.7e9 / 900 + i) * 900,
      { k, het } = VM.troi(t);
    dem[k] = (dem[k] || 0) + 1;
    luc[k] ??= Math.floor(t / 900) * 900;
    assert.ok(het > t && het <= t + 900);
  }
  for (const k in D.TROI) assert.ok(Math.abs(dem[k] / 5000 - D.TROI[k][2] / 10) < 0.05, `${k}: ${dem[k]}`);
  const gieo = (k) => {
    const v = VM.moi(luc[k], 8);
    v.tang[0].d = ["gieng", "gieng"];
    v.tang[0].o.forEach((o, j) => {
      o.c = "go";
      VM.gieo(v, 0, j, "tao", luc[k]);
    });
    return v;
  };
  assert.ok(Math.abs(gieo("nang").tang[0].o[0].xong - luc.nang - 45 * 0.9) < 1e-6);
  assert.ok(gieo("suong").tang[0].o.every((o) => o.b >= 0));
  const m = gieo("mua");
  assert.equal(VM.mua(m, luc.mua), 6);
  assert.equal(VM.mua(m, luc.mua), 0, "không tưới hai lần");
  assert.equal(VM.mua(gieo("nang"), luc.nang), 0);
  assert.ok(VM.hai(gieo("cau"), 0, 0, luc.cau + 60).vang > 0);
});
test("khách quen: giao đủ đơn thì thân thêm, trả nhiều hơn, tặng hoa lai", () => {
  assert.equal(D.CHUYEN.length, D.KHACH.length);
  assert.ok(D.CHUYEN.every((c) => c.length === D.THAN.length));
  const v = VM.moi(0, 4),
    ai = v.don[0].ai;
  v.than[ai] = D.THAN[0] - 1;
  v.kho = Object.fromEntries(v.don[0].c);
  const r = VM.giao(v, 0, 0);
  assert.equal(r.than, 1);
  assert.equal(v.kho[r.hoa], 1);
  assert.equal(VM.traDon(v, { ai, v: 100 }), 105);
  assert.equal(VM.tangKhach(v, ai).k, r.hoa);
  assert.equal(v.than[ai], D.THAN[0] + 2);
  assert.equal(VM.tangKhach(v, ai), null, "hết hoa");
  assert.equal(VM.doc(JSON.parse(JSON.stringify(v)), 1).than[ai], D.THAN[0] + 2);
  assert.ok(VM.doc({ v: 1, than: ["x", -1], hut: NaN }, 1).than.every((n) => n === 0));
});

test("tủ đồ: bản lưu cũ chưa có thì mặc bộ đầu, bạn sang thăm thấy đúng bộ đang mặc", () => {
  const cu = JSON.parse(JSON.stringify(VM.moi(1000, 5)));
  cu.canh = { may: 2, troi: 1, rao: 0, thu: 3, ao: 4 };
  const v = VM.doc(cu, 1000);
  assert.deepEqual(v.canh, { ...cu.canh, toc: 0, non: 0, lung: 0, tay: 0 });
  assert.deepEqual(Object.keys(v.canh), Object.keys(D.CANH)); // chup gửi theo thứ tự này
  Object.assign(v.canh, { ao: 9, toc: 3, non: 8, lung: 1, tay: 5 });
  assert.deepEqual(VM.moAnh(JSON.parse(JSON.stringify(VM.chup(v, 1000))), 2000).canh, v.canh);
  assert.equal(D.CAM_ON.length, D.KHACH.length);
});

test("bạn nhỏ: mỗi loài một việc, hết việc thì thôi, cây chỉ được sưởi một lần", () => {
  const t = 1000,
    giup = (thu, sua, hat = "tao") => {
      const v = VM.moi(t, 5);
      v.canh.thu = thu;
      sua?.(v);
      return [v, VM.thuGiup(v, hat, t + 50)];
    },
    trong = (v) => Object.assign(v.tang[1].o[2], { k: "lan", t: t - 3000, xong: t + 600, w: 0, b: 1 }),
    chin = (v) => Object.assign(v.tang[1].o[2], { k: "tao", t: t - 99, xong: t, w: 0, b: -1 });
  for (const [i, viec] of ["bo", "tuoi", "gieo", "am", "hai", "lay", "vang"].entries()) {
    const [v, r] = giup(i, i === 4 ? chin : i === 5 ? (x) => x.tang[1].h.push({ k: "neptao", xong: t }) : trong);
    assert.equal(r?.viec, viec);
    if (i !== 2 && i < 5) assert.deepEqual([r.i, r.j], [1, 2]);
    assert.ok(v.diem > 0 || viec === "gieo" || viec === "am");
  }
  for (const i of [0, 1, 3, 4, 5]) assert.equal(giup(i)[1], null);
  assert.equal(giup(2, null, "x")[1], null);
  const [v] = giup(3, trong),
    x = v.tang[1].o[2].xong;
  assert.ok(x < t + 600);
  assert.equal(VM.thuGiup(VM.doc(JSON.parse(JSON.stringify(v)), t + 51), "tao", t + 51), null);
  assert.equal(D.CANH.thu.ds.length, 7);
});

test("năm khách ở sân luôn là năm người khác nhau", () => {
  const v = VM.moi(1000, 9);
  for (let n = 0; n < 200; n++) {
    assert.equal(new Set(v.don.map((d) => d.ai)).size, 5);
    VM.boDon(v, n % 5, 1000 + n);
  }
});
