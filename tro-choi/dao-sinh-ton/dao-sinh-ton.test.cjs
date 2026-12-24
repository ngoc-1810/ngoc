const test = require("node:test"),
  assert = require("node:assert/strict");
const L = require("./luat.js"),
  D = require("./dia-hinh.js"),
  { LOAI, DOT_BIEN, MON } = require("./du-lieu/loai.js");
const { existsSync } = require("node:fs");

test("Mỗi loài đủ số liệu, ba kỹ năng, ba món ăn được, có mô hình và ảnh", () => {
  assert.equal(Object.keys(LOAI).length, 22);
  for (const [k, l] of Object.entries(LOAI)) {
    assert.equal(l.ky.length, 3, k);
    assert.equal(l.kt.length, 5, k);
    assert.equal(new Set(l.mon).size, 3, k);
    for (const m of l.mon) {
      assert.ok(MON[m], k + m);
      assert.ok(L.anDuoc(k, m), `${k} không ăn được ${m}`);
    }
    for (const y of l.ky) {
      assert.ok(["don", "lao", "gam", "phun", "quan", "the"].includes(y.kieu), y.ten);
      assert.ok(y.hoi > 0 && y.suc <= 30, y.ten);
      if (y.kieu === "the" || (y.kieu === "gam" && (y.can || y.toc || y.giap))) assert.ok(y.t > 0, y.ten);
    }
    for (const f of [`thu/${k}.bin`, `thu/${k}.webp`, `thu/${k}-n.webp`, `anh/${k}.webp`]) assert.ok(existsSync(`${__dirname}/${f}`), f);
  }
});

test("Lớn lên: qua đủ bốn giai đoạn, chỉ số tăng, ăn đủ món thì lớn nhanh hơn", () => {
  const nuoi = (day) => {
    const c = L.taoCon("raptor", 0),
      doan = [];
    let t = 0,
      cu = L.chiSo(c).mau;
    while (c.lon < 1 && t < 4000) {
      c.doi = c.khat = 90;
      if (day) for (const m of LOAI.raptor.mon) c.mon[m] = 100;
      for (const v of L.song(c, 0.5)) doan.push(v);
      t += 0.5;
      const m = L.chiSo(c).mau;
      assert.ok(m >= cu);
      cu = m;
    }
    return [t, doan];
  };
  const [cham, a] = nuoi(false),
    [nhanh, b] = nuoi(true);
  assert.deepEqual(a, ["doan", "doan", "doan"]);
  assert.deepEqual(b, a);
  assert.ok(Math.abs(cham - L.LON_HET) < 5 && nhanh < cham * 0.5);
});

test("Bỏ đói, bỏ khát thì chết; nghỉ thì hồi máu", () => {
  const c = L.taoCon("huou", 0.5);
  let t = 0;
  while (c.mau > 0 && t < 3000) {
    L.song(c, 0.5);
    t += 0.5;
  }
  assert.ok(t > 300 && t < 900, "chết sau " + t);
  const n = L.taoCon("voi", 1);
  n.mau = 500;
  for (let i = 0; i < 60; i++) L.song(n, 1, { nghi: true });
  assert.ok(n.mau > 700);
});

test("Kỹ năng mở theo giai đoạn, tốn sức, phải chờ hồi", () => {
  const c = L.taoCon("ho", 0.1);
  assert.equal(L.vuong(c, 0), undefined);
  assert.match(L.vuong(c, 1), /Thiếu niên/);
  assert.match(L.vuong(c, 2), /Trưởng thành/);
  const s = c.suc;
  L.dung(c, 0);
  assert.ok(c.suc < s);
  assert.ok(L.vuong(c, 0));
});

test("Đánh nhau: vài cú là xong với con ngang sức, giáp đỡ bớt, con tí hon không làm choáng con khổng lồ", () => {
  for (const [a, b, it, nhieu] of [
    ["raptor", "huou", 3, 12],
    ["bao-chua", "ba-sung", 6, 16],
    ["ho", "lon-rung", 2, 8],
    ["soi", "voi", 40, 200],
  ]) {
    const x = L.taoCon(a, 1),
      y = L.taoCon(b, 1);
    let n = 0;
    while (y.mau > 0 && n < 500) {
      L.trung(x, y, { x: 1 });
      n++;
    }
    assert.ok(n >= it && n <= nhieu, `${a} hạ ${b} sau ${n} đòn`);
  }
  const t = L.taoCon("giap-long", 1),
    r = L.taoCon("raptor", 1),
    m1 = L.trung(r, t, {});
  L.doiThe(t, LOAI["giap-long"].ky[1]);
  assert.ok(L.trung(r, t, {}) < m1 / 2);
  const v = L.taoCon("voi", 1);
  L.trung(L.taoCon("compy", 1), v, { choang: 2 });
  assert.equal(v.choang, 0);
  const h = L.taoCon("ho-mang", 1),
    e = L.taoCon("voi", 1);
  L.trung(h, e, LOAI["ho-mang"].ky[0]);
  const m = e.mau;
  for (let i = 0; i < 20; i++) L.song(e, 1);
  assert.ok(e.mau < m - 60, "nọc rắn phải làm voi mất máu");
});

test("Ăn: no lên, nhớ món, không ăn được đồ khác loại", () => {
  const c = L.taoCon("raptor", 1);
  c.doi = 10;
  assert.ok(!L.anDuoc("raptor", "co") && L.anDuoc("lon-rung", "qua") && L.anDuoc("lon-rung", "bo") && !L.anDuoc("huou", "thu"));
  let kg = 0;
  for (let i = 0; i < 100; i++) kg += L.anMon(c, "thu", 0.1);
  assert.equal(c.doi, 100);
  assert.equal(L.soMon(c), 1);
  assert.ok(kg < 20);
  assert.ok(L.anMon(L.taoCon("bao-chua", 1), "thu", 1, 0.5) === 0.5);
});

test("Đột biến và đời sau; bản lưu hỏng thì bỏ", () => {
  const c = L.taoCon("soi", 1, ["mau", "toc"]),
    ba = L.baDotBien(c, Math.random);
  assert.equal(new Set(ba).size, 3);
  assert.ok(!ba.includes("mau") && !ba.includes("toc"));
  assert.ok(L.chiSo(c).mau > L.chiSo(L.taoCon("soi", 1)).mau);
  const con = L.doiSau(c, () => 0);
  assert.deepEqual(con.dot, ["mau"]);
  assert.equal(con.lon, 0.15);
  for (const x of [null, {}, { loai: "x", lon: 1 }, { loai: "soi", lon: 9 }, { loai: "soi", lon: "1" }]) assert.equal(L.docLuu(x), null);
  const d = L.docLuu({ loai: "soi", lon: 0.5, dot: ["mau", "mau", "bay"], mau: 1e9, doi: -5, mon: { thu: 1e9 } });
  assert.deepEqual(d.dot, ["mau"]);
  assert.equal(d.doi, 0);
  assert.equal(d.mau, L.chiSo(d).mau);
  assert.equal(d.mon.thu, L.NHO_MON);
});

test("Đảo: có biển mặn bao quanh, sông hồ nước ngọt, đủ các vùng, đi đâu cũng không quá xa nước", () => {
  const dem = {};
  let ngot = 0,
    xa = 0;
  const N = [];
  for (let x = -480; x <= 480; x += 12) for (let z = -480; z <= 480; z += 12) if (D.nuoc(x, z) === "ngot") N.push([x, z]);
  for (let x = -540; x <= 540; x += 30)
    for (let z = -540; z <= 540; z += 30) {
      const h = D.cao(x, z),
        v = D.vung(x, z, h),
        n = D.nuoc(x, z, h);
      dem[v] = (dem[v] || 0) + 1;
      assert.ok(Number.isFinite(h));
      if (n === "ngot") ngot++;
      if (Math.hypot(x, z) > 535) assert.equal(n, "man");
      if (h > 0.5 && h < 30) xa = Math.max(xa, Math.min(...N.map(([a, b]) => Math.hypot(a - x, b - z))));
    }
  for (const v of ["bien", "bai", "dam", "song", "nui", "dong", "rung"]) assert.ok(dem[v] > 2, v);
  assert.ok(ngot > 10);
  assert.ok(xa < 230, "chỗ xa nước nhất " + xa);
});

test("Chơi cùng bạn: tin hỏng không làm văng lỗi, khách không đánh được bằng con của người khác", () => {
  const vm = require("node:vm"),
    { readFileSync } = require("node:fs"),
    nut = () =>
      new Proxy({ value: "", dataset: {} }, { get: (o, k) => (k in o ? o[k] : () => nut()), set: (o, k, v) => ((o[k] = v), true) }),
    kho = {},
    gui = [],
    don = [],
    nghe = [];
  let noi;
  const con = (loai, x, z, them) => {
    const c = Object.assign(L.taoCon(loai, 1), { L: LOAI[loai], x, z, y: 0, goc: 0, v: 0, gamT: 0 }, them);
    c.cs = L.chiSo(c);
    b.tg.con.push(c);
    return c;
  };
  const b = {
    LOAI,
    DOT_BIEN,
    Luat: L,
    kep: D.kep,
    console,
    performance,
    Number,
    Math,
    setTimeout: () => 0,
    T: { Vector3: class {} },
    KhoDo: { kim: () => 1 },
    Tieng3: { keu() {} },
    tg: { con: [], toi: null, che: "choi" },
    $: (id) => (kho[id] ||= nut()),
    document: { createElement: nut },
    window: { NGOC_ROOM_SERVER: "ws://x" },
    Phong: { noi: (o) => ((noi = o), { gui: (d) => gui.push(d), dong() {} }), moi() {} },
    xa2: (p, q) => Math.hypot(p.x - q.x, p.z - q.z),
    themCon: (loai, lon, x, z, o) => con(loai, x, z, { lon, ...o }),
    boCon: (c) => b.tg.con.splice(b.tg.con.indexOf(c), 1),
    conNon: () => false,
    bao() {},
    baoHa() {},
    moBang() {},
    raDon() {},
    thaConCai() {},
    CHO_DUNG: [0, 0],
    DON_CHINH: () => ({ x: 1 }),
    trungDon: (p, q, k) => don.push([p.ma, q.id, k.x]),
    TIENG: { goi: {}, doa: {} },
    thuNghe: (c, k) => (nghe.push([c.ma, k]), { n: 1 }),
    banKeu() {},
  };
  vm.createContext(b);
  vm.runInContext(readFileSync(__dirname + "/man-hinh/mang.js", "utf8") + ";globalThis.Mang = Mang", b);
  b.tg.toi = con("ho", 0, 0, {});
  b.$("tao").onclick();
  noi.vao({ id: 0, host: true, code: "123456" });
  const huou = con("huou", 2, 0, { id: 7, may: {} }),
    tu = (id, d) => noi.nhan({ t: "from", id, d }),
    p = (x) => ({ t: "p", s: ["p0", "raptor", 1, x, 0, 0, 0, 0, 1, 0] });
  tu(1, p(3)); // chưa chào thì không nhận
  assert.equal(b.Mang.bong.size, 0);
  for (const id of [1, 2]) tu(id, { t: "hi", g: "dst", ten: "B" + id });
  tu(1, p(3));
  tu(2, p(4));
  assert.deepEqual([...b.Mang.bong.keys()], ["p1", "p2"]); // tự xưng p0 cũng chỉ là con của mình
  tu(1, { t: "h", a: "p2", b: 7, i: 0, x: 1 });
  tu(1, { t: "h", a: "p0", b: 7, i: 0, x: 1 });
  assert.equal(don.length, 0);
  tu(1, { t: "h", a: "p1", b: 7, i: 0, x: 1e9 });
  assert.equal(don.length, 1);
  assert.ok(don[0][1] === huou.id && don[0][2] <= LOAI.raptor.ky[0].x);
  for (const k of ["doa", "goi", "constructor"]) tu(1, { t: "g", m: "p2", k }); // kêu dồn thì chỉ nghe tiếng đầu, và luôn là của chính mình
  assert.deepEqual(nghe, [["p1", "doa"]]);
  assert.ok(gui.some((d) => d.t === "g" && d.to === 1 && d.r.n === 1) && gui.some((d) => d.t === "g" && d.to === 2 && !d.r));
  for (const t of ["hi", "p", "h", "d", "a", "k", "to", "g", "la"])
    for (const v of [null, NaN, "x", {}, [], -1]) tu(1, { t, s: v, a: v, b: v, i: v, m: v, kg: v, den: v, l: v, ten: v });
  for (const v of [undefined, null, 5, "x"]) tu(1, v);
  noi.nhan({ t: "left", id: 2 });
  assert.equal(b.Mang.bong.has("p2"), false);
});

test("Nhảy, ngã, gãy chân, lặn, chết đuối", () => {
  for (const k of Object.keys(LOAI))
    for (const lon of [0, 0.5, 1]) {
      const c = L.taoCon(k, lon);
      assert.ok(L.nhay(c) > 2, k);
      assert.equal(L.nga(c, L.nhay(c) + 1), 0, k + " nhảy tại chỗ mà đau");
    }
  const c = L.taoCon("bao-chua", 1),
    chay = L.chiSo(c).chay;
  assert.ok(L.nga(c, 14) > 0 && c.gay > 0 && c.mau > 0);
  assert.ok(L.chiSo(c).chay < chay * 0.6);
  const nam = { ...c };
  L.song(c, 5);
  L.song(nam, 5, { nghi: true });
  assert.ok(nam.gay < c.gay);
  assert.equal(L.docLuu(JSON.parse(JSON.stringify({ ...c, gay: 1e9 }))).gay, 60);
  assert.ok(L.nga(L.taoCon("compy", 1), 14) < L.nga(L.taoCon("compy", 1), 30));
  const s = L.taoCon("ca-sau", 1);
  let t = 0;
  while (s.tho > 0) ((t += 0.5), L.song(s, 0.5, { boi: true, lan: true }));
  assert.ok(Math.abs(t - LOAI["ca-sau"].lan) < 1);
  L.song(s, 4, { boi: true });
  assert.equal(s.tho, 100);
  const chim = (k) => {
    const h = L.taoCon(k, 1);
    for (let i = 0; i < 240; i++) L.song(h, 0.5, { boi: true, chay: 0.9 });
    return h.mau;
  };
  assert.equal(chim("huou"), 0);
  assert.ok(chim("ho") > 0);
});

const { DAO, MAU_DA, BAN_NANG } = require("./du-lieu/doi-song.js");

test("Kêu doạ: con yếu hơn hẳn thì sợ, ngang sức thì không; đông bầy hoặc nó bị thương thì dễ sợ hơn", () => {
  assert.equal(L.soDoa(1.5, 0, 1), true);
  assert.equal(L.soDoa(1, 0, 1), false);
  assert.equal(L.soDoa(1, 0, 0.5), true);
  assert.equal(L.soDoa(1, 3, 1), true);
  assert.equal(L.soDoa(0.4, 6, 0.1), false); // khoẻ gấp hai rưỡi thì đông mấy cũng không sợ
});

test("Lão làng: sống lâu ở mức Đầu đàn thì to khoẻ thêm, chỉ báo một lần; bản lưu cũ vẫn đọc được", () => {
  const c = L.taoCon("ho", 1),
    cu = L.chiSo(c),
    viec = [];
  let t = 0;
  while (t < L.GIA_HET + 60) {
    c.doi = c.khat = 90;
    viec.push(...L.song(c, 0.5));
    t += 0.5;
  }
  assert.deepEqual(viec, ["lao"]);
  const moi = L.chiSo(c);
  assert.ok(moi.mau > cu.mau && moi.can > cu.can && moi.co > cu.co && moi.chay < cu.chay);
  const nho = L.taoCon("ho", 0.5);
  L.song(nho, 1);
  assert.equal(nho.gia, 0);
  // bản lưu trước khi có các mục mới
  const d = L.docLuu({ loai: "ho", lon: 1, dot: ["mau"], mau: 200, doi: 50, khat: 50, tuoi: 900, doi_: 2, to: true });
  assert.deepEqual([d.gia, d.dao, d.bx, d.bn, d.mau, d.to], [0, "hoang", 0, null, 200, true]);
  // bản lưu mới đi một vòng không mất gì, mục hỏng thì về mặc định
  const v = L.docLuu(JSON.parse(JSON.stringify({ ...c, dao: "du", bx: 7, bn: { k: "di", n: 120 } })));
  assert.deepEqual([v.gia, v.dao, v.bx, v.bn], [1, "du", 7, { k: "di", n: 120 }]);
  assert.equal(Math.round(v.mau), Math.round(c.mau));
  const h = L.docLuu({ loai: "ho", lon: 0.4, gia: 1, dao: "constructor", bn: { k: "toString", n: 1 }, bx: "x" });
  assert.deepEqual([h.gia, h.dao, h.bn, h.bx], [0, "hoang", null, 0]);
});

test("Bản năng: đầu đời dạy uống, ăn, tìm chỗ trú; việc nào cũng hợp loài; xong thì có thưởng và lớn thêm", () => {
  for (const loai in LOAI)
    for (const lon of [0, 0.5, 1])
      for (const boi of [{}, { mang: true, dem: true }]) {
        const ds = L.banNangHop(L.taoCon(loai, lon), boi);
        assert.ok(ds.length >= 4, loai);
        if (LOAI[loai].an === "co") assert.ok(!ds.includes("san") && !ds.includes("rinh"), loai);
        if (boi.mang) assert.ok(!ds.includes("chua") && !ds.includes("dan"));
        if (lon < 1) assert.ok(!ds.includes("to") && !ds.includes("chua"));
      }
  const c = L.taoCon("raptor", 0),
    qua = [];
  for (let i = 0; i < 40; i++) {
    const b = L.banNangMoi(c, Math.random);
    assert.notEqual(b.k, qua.at(-1));
    qua.push(b.k);
    assert.equal(L.ghiBanNang(c, b.k === "uong" ? "no" : "uong"), 0); // làm việc khác thì không tính
    assert.equal(L.ghiBanNang(c, b.k, 1e9), BAN_NANG[b.k].tien);
    assert.equal(L.ghiBanNang(c, b.k, 1e9), 0); // không nhận thưởng hai lần
  }
  assert.deepEqual(qua.slice(0, 3), ["uong", "no", "tru"]);
  assert.equal(c.bx, 40);
  c.bn = { k: "mon", n: 0 };
  assert.equal(L.ghiBanNang(c, "mon", 2, true), 0);
  assert.equal(L.ghiBanNang(c, "mon", 2, true), 0); // đặt thẳng, không cộng dồn
  assert.ok(L.ghiBanNang(c, "mon", 3, true) > 0);
  c.lon = 0.24;
  assert.equal(L.lonThem(c), true);
  c.lon = 1;
  c.gia = 0.99;
  assert.equal(L.lonThem(c), false);
  assert.ok(c.gia < 1);
});

test("Mức khó, bùn, màu da, thú chúa, kỷ lục", () => {
  const doi = (k) => {
    const c = L.taoCon("huou", 1);
    for (let i = 0; i < 60; i++) L.song(c, 1, { doi: DAO[k].doi });
    return c.doi;
  };
  assert.ok(doi("hien") > doi("hoang") && doi("hoang") > doi("du"));
  const a = L.taoCon("ho", 1),
    mat = (k) => L.trung(a, L.taoCon("huou", 1), {}, { dau: DAO[k].dau });
  assert.ok(mat("hien") < mat("hoang") && mat("hoang") < mat("du"));
  const b = L.taoCon("lon-rung", 1);
  b.bun = 100;
  L.song(b, 10);
  assert.equal(b.bun, 90);
  L.song(b, 10, { mua: true });
  assert.equal(b.bun, 50);
  L.song(b, 1, { boi: true });
  assert.equal(b.bun, 0);
  const gia = {};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(__dirname + "/gia.js", "utf8"), {
    KhoDo: { khai: (_, g) => Object.assign(gia, g) },
  });
  for (const k in MAU_DA) assert.ok(k === "goc" ? !gia.da[k] : gia.da[k] > 0, "giá màu " + k);
  for (const k in LOAI) {
    const c = L.taoCon(k, 1),
      ten = L.chonChua(c, Math.random),
      t = L.suc(L.taoChua(ten)) / L.suc(c);
    assert.ok(ten !== k && LOAI[ten].an !== "co", k);
    if (LOAI[k].nang > 20) assert.ok(t > 0.4 && t < 1.9, `${k} gặp ${ten} ×${t}`);
  }
  const so = {};
  assert.deepEqual(L.ghiKyLuc(so, { loai: "ho", lon: 1, gia: 0, tuoi: 100, ha: 3, doi_: 1 }), ["lau", "ha", "doi", "g"]);
  assert.deepEqual(L.ghiKyLuc(so, { loai: "ho", lon: 0.3, gia: 0, tuoi: 200, ha: 1, doi_: 1 }), ["lau"]);
  assert.deepEqual(so.ho, { lau: 200, ha: 3, doi: 1, g: 3 });
});

test("Chỗ trú nằm trên đất khô, bằng, gần nước ngọt và xa nhau", () => {
  for (const [x, z] of D.TRU) {
    assert.ok(D.trongTru(x, z) && !D.trongTru(x + D.TRU_R + 1, z));
    let gan = 999;
    for (let a = 0; a < 6.28; a += 0.3) {
      assert.ok(D.cao(x + Math.cos(a) * D.TRU_R, z + Math.sin(a) * D.TRU_R) > 0.3, `${x} ${z}`);
      for (let r = 10; r < 60; r += 4) if (D.nuoc(x + Math.cos(a) * r, z + Math.sin(a) * r) === "ngot") gan = Math.min(gan, r);
    }
    assert.ok(gan < 50);
    for (const [u, v] of D.TRU) assert.ok((u === x && v === z) || Math.hypot(u - x, v - z) > 100);
  }
});
