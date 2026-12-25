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

test("món phải mở bằng vàng: chưa mở thì không dùng được, khách không đòi, mua một lần rồi nhớ", () => {
  for (const [l, ds] of Object.entries(D.GIA)) {
    const co = { cay: D.CAY, chau: D.CHAU, may: D.MAY, do: D.DO }[l] || D.CANH[l === "may_mau" ? "may" : l].ds;
    for (const k in ds) assert.ok(co[k] && ds[k] > 0, `${l}/${k}`);
  }
  const v = VM.moi(0, 5);
  assert.equal(VM.gieo(v, 0, 0, "xoai", 0), null);
  assert.equal(VM.doiChau(v, 0, "rong"), null);
  assert.equal(VM.doiMay(v, 0, "kem"), null);
  assert.equal(VM.doiDo(v, 0, 0, "loc"), null);
  assert.equal(VM.xen(v, "laiHe", 0), null);
  v.tang[0].m = "kem"; // có xưởng mà chưa có hạt thì khách cũng không đòi món đó
  for (let i = 0; i < 400; i++) {
    VM.boDon(v, i % 5, i * 100);
    for (const d of v.don)
      for (const [k] of d.c) for (const c of D.CAY[k] ? [k] : Object.keys(D.MON[k][1])) assert.ok(VM.coMo(v, "cay", c), k);
  }
  v.vang = D.GIA.cay.xoai - 1;
  assert.equal(VM.moKhoa(v, "cay", "xoai"), null, "thiếu vàng");
  v.vang = D.GIA.cay.xoai + 100;
  assert.ok(VM.moKhoa(v, "cay", "xoai"));
  assert.equal(v.vang, 100);
  assert.equal(VM.moKhoa(v, "cay", "xoai"), null, "không trừ lần hai");
  assert.equal(VM.moKhoa(v, "cay", "hong"), null, "món cho sẵn không bán");
  assert.equal(VM.moKhoa(v, "constructor", "name"), null);
  assert.ok(VM.gieo(VM.doc(JSON.parse(JSON.stringify(v)), 1), 0, 0, "xoai", 1));
  assert.equal(D.GIA_TANG.length, D.TANG - 3);
  v.vang = D.GIA_TANG[0] - 1;
  assert.equal(VM.themTang(v), null, "tầng mây không cho không");
  v.vang = D.GIA_TANG.reduce((a, b) => a + b);
  for (let i = 3; i < D.TANG; i++) assert.ok(VM.themTang(v));
  assert.equal(v.vang, 0);
  assert.ok(
    v.tang.every((g, i) => i === 0 || (!D.GIA.may[g.m] && !D.GIA.chau[g.o[0].c])),
    "tầng mới chỉ có đồ cho sẵn",
  );
});
test("bản lưu trước đợt này: không mất gì, số cũ được tính vào huy hiệu", () => {
  const cu = JSON.parse(JSON.stringify(VM.moi(1000, 5)));
  for (const k of ["mo", "boT", "tk", "sap", "hoi", "hx", "dem", "huy"]) delete cu[k];
  for (const g of cu.tang) {
    delete g.s;
    delete g.x;
  }
  Object.assign(cu, { vang: 777, bo: [40, 0, 0, 0, 0], than: cu.than.slice(0, 10).map(() => 3), st: { tao: 150 } });
  const v = VM.doc(cu, 1000);
  assert.equal(v.vang, 777);
  assert.deepEqual(v.boT, cu.bo);
  assert.equal(v.tk.don, 30);
  assert.equal(v.than.length, D.KHACH.length);
  assert.equal(VM.nhanHuy(v, "hai").muc, 1);
  assert.equal(VM.nhanHuy(v, "hai"), null, "mốc sau chưa đủ");
  assert.ok(VM.nhanHuy(v, "bo") && VM.nhanHuy(v, "don"));
  assert.equal(VM.nhanHuy(v, "constructor"), null);
  assert.deepEqual(VM.doc(JSON.parse(JSON.stringify(v)), 1000), JSON.parse(JSON.stringify(v)));
  const hong = VM.doc(
    {
      v: 1,
      sap: [
        { k: "x", n: 5, v: 1, xong: 1 },
        { k: "tao", n: 99 },
      ],
      hoi: 5,
      hx: { d: [["a", -1, 5]] },
      tk: [],
      huy: { hai: 9 },
      mo: "x",
      tang: [{ s: 99, x: -1 }],
    },
    50,
  );
  assert.deepEqual(hong.sap, [null, null, null]);
  assert.deepEqual([hong.tang[0].s, hong.tang[0].x, hong.huy, hong.mo, hong.hx.d[0]], [0, 0, {}, {}, [5]]);
});
test("gian hàng: bán được hơn 30%, chưa tới giờ thì rút về được, không sinh thêm đồ", () => {
  const v = VM.moi(0, 5);
  v.kho = { tao: 12 };
  assert.equal(VM.bayBan(v, 0, "tao", 11, 0), null);
  assert.equal(VM.bayBan(v, 0, "tao", 1.5, 0), null);
  assert.equal(VM.bayBan(v, 9, "tao", 1, 0), null);
  assert.ok(VM.bayBan(v, 0, "tao", 10, 0));
  assert.equal(VM.bayBan(v, 0, "tao", 1, 0), null, "sạp đang có hàng");
  assert.equal(VM.thuSap(v, 0, 5), null);
  const st = v.st.tao;
  assert.ok(VM.rutSap(v, 0, 5));
  assert.deepEqual([v.kho.tao, v.st.tao], [12, st]);
  VM.bayBan(v, 0, "tao", 10, 0);
  const s = VM.doc(JSON.parse(JSON.stringify(v)), 9999); // tắt máy vẫn bán
  assert.equal(VM.rutSap(s, 0, 9999), null);
  assert.equal(VM.thuSap(s, 0, 9999).vang, 65);
  assert.equal(VM.thuSap(s, 0, 9999), null);
  v.vang = D.GIA_SAP.reduce((a, b) => a + b);
  for (const n of [4, 5, 6]) assert.ok(VM.themSap(v) && v.sap.length === n);
  assert.equal(VM.themSap(v), null);
  assert.equal(v.vang, 0);
  assert.equal(VM.doc(JSON.parse(JSON.stringify(v)), 1).sap.length, 6);
});
test("sao chậu tốn đúng bọ và vàng, cây nhanh hơn; xưởng lên cấp thì thêm chỗ; bạn thấy số sao", () => {
  const v = VM.moi(0, 5);
  assert.equal(VM.lenSao(v, 0), null);
  v.vang = 1e6;
  v.bo = [99, 99, 99, 99, 99];
  for (let i = 1; i <= 5; i++) assert.equal(VM.lenSao(v, 0).s, i);
  assert.equal(VM.lenSao(v, 0), null, "tối đa năm sao");
  assert.deepEqual(v.bo, [94, 91, 88, 85, 82]);
  assert.equal(VM.moAnh(JSON.parse(JSON.stringify(VM.chup(v, 5))), 5).tang[0].s, 5);
  v.tang[0].d = ["gieng", "gieng"];
  VM.gieo(v, 0, 0, "lan", 0);
  assert.ok(Math.abs(v.tang[0].o[0].xong - 3240 * (VM.troi(0).k === "nang" ? 0.9 : 1)) < 1e-6);
  for (let i = 0; i < 3; i++) assert.ok(VM.nangXuong(v, 0));
  assert.equal(VM.nangXuong(v, 0), null);
  v.kho.hong = 99;
  for (let i = 0; i < 7; i++) assert.ok(VM.lam(v, 0, "ddhong", 0));
  assert.equal(VM.lam(v, 0, "ddhong", 0), null);
  assert.equal(VM.doc(JSON.parse(JSON.stringify(v)), 1).tang[0].h.length, 7);
});
test("Hội vườn: ba cây chủ đề khác nhau, mốc nhận một lần, sang tuần thì trả hạng rồi làm lại", () => {
  for (let t = 0; t < 300; t++) assert.equal(new Set(VM.chuDe(t)).size, 3);
  assert.equal(VM.tuanCua(4), VM.tuanCua(10), "thứ Hai tới Chủ nhật cùng một tuần");
  assert.notEqual(VM.tuanCua(3), VM.tuanCua(4));
  const v = VM.moi(0, 5),
    t2 = 20001 - ((20001 + 3) % 7); // một thứ Hai
  assert.equal(VM.sangNgay(v, t2), null);
  assert.equal(v.hoi.ngay, 0);
  const [m] = VM.mocHoi(v);
  assert.equal(VM.nhanMoc(v, 0), null);
  v.hoi.d = m;
  assert.ok(VM.nhanMoc(v, 0));
  assert.equal(VM.nhanMoc(v, 0), null);
  assert.equal(VM.nhanMoc(v, 99), null);
  const dau = VM.bangHoi(v, 0.2),
    cuoi = VM.bangHoi(v, 1);
  assert.equal(cuoi.length, 7);
  for (const x of dau) if (!x.toi) assert.ok(cuoi.find((y) => y.i === x.i).d >= x.d, "điểm hàng xóm không tụt");
  assert.equal(VM.sangNgay(v, t2 + 6), null, "chưa hết tuần");
  v.hoi.d = 1e6;
  const vang = v.vang,
    r = VM.sangNgay(v, t2 + 9);
  assert.equal(r.hang, 1);
  assert.equal(r.hoa.length, 3);
  assert.equal(v.vang, vang + r.vang);
  assert.deepEqual([v.hoi.d, v.hoi.qua, v.hoi.ngay, v.tk.hoi], [0, 0, 2, 1]);
  assert.equal(VM.sangNgay(v, t2 + 14), null, "tuần không chơi thì không có quà");
});
test("hàng xóm: vườn mở lại vẫn y như cũ, mỗi nhà giúp sáu việc, giúp đủ có quà, bốn giờ sau có việc mới", () => {
  const t = 1.7e9,
    v = VM.moi(t, 5);
  assert.deepEqual(VM.vuonHx(v, 2, t).tang, VM.vuonHx(v, 2, t + 60).tang);
  for (let n = 0; n < D.HANG_XOM.length; n++)
    for (const s of [t, t + 14400, t + 14399 * 3]) {
      const viec = VM.vuonHx(VM.moi(s, 5), n, s).tang.flatMap((g) => g.o.filter((o) => (o.k && !o.w) || VM.coBo(o, s)));
      assert.ok(viec.length >= 4, `nhà ${n} có ${viec.length} chỗ cần giúp`);
    }
  let qua = 0,
    lan = 0;
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 6; b++)
      for (const viec of ["bo", "tuoi"]) {
        const r = VM.giupHx(v, 2, viec, a, b, t);
        if (!r) continue;
        lan++;
        if (r.qua) qua++;
        if (lan < D.GIUP) assert.equal(VM.giupHx(v, 2, viec, a, b, t), null, "một việc chỉ làm một lần");
      }
  assert.deepEqual([lan, qua, v.viec.dem.giup, v.tk.giup], [6, 1, 6, 6]);
  assert.equal(VM.giupHx(v, 2, "hai", 0, 0, t), null);
  assert.equal(VM.doc(JSON.parse(JSON.stringify(v)), t).hx.d[2].length, 6);
  VM.kyHx(v, t + 14400);
  assert.equal(v.hx.d[2].length, 0);
});
test("hái liền tay thưởng mỗi sáu cây; Bắt bọ đêm thưởng ba ván một ngày", () => {
  const v = VM.moi(0, 5);
  VM.sangNgay(v, 100);
  assert.deepEqual(
    [1, 5, 6, 7, 12].map((n) => !!VM.lienTay(v, n)),
    [false, false, true, false, true],
  );
  assert.equal(v.tk.lien, 12);
  for (let i = 0; i < 3; i++) assert.deepEqual(VM.xongDem(v, [3, 0, 99, 1, 0], 20).bo, [2, 0, 6, 1, 0]);
  const vang = v.vang;
  assert.ok(VM.xongDem(v, [9, 9, 9, 9, 9], 55).het);
  assert.deepEqual([v.vang, v.tk.dem], [vang, 55]);
  VM.sangNgay(v, 101);
  assert.ok(VM.xongDem(v, [1], 5).vang > 0);
});
