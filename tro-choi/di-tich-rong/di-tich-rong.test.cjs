const test = require("node:test"),
  assert = require("node:assert/strict"),
  D = require("./du-lieu/tat-ca.js"),
  DR = require("./luat.js");
require("./luat-to.js");
require("./luat-ngoc.js");
const dao = (toc = "lua") => {
  const v = DR.moi(0);
  DR.sangNgay(v, 1);
  DR.batDau(v, toc, 0);
  return v;
};
test("dữ liệu nối đúng nhau: mỗi tộc khắc một tộc, cặp lai và vùng đất gọi loài có thật", () => {
  for (const t of Object.values(D.TOC)) assert.ok(D.TOC[t.khac]);
  assert.equal(new Set(Object.values(D.TOC).map((t) => t.khac)).size, 7);
  for (const [k, ds] of Object.entries(D.LAI)) {
    assert.deepEqual(k.split("+"), k.split("+").sort());
    for (const l of ds) assert.ok(D.LOAI[l], l);
  }
  for (const v of Object.values(D.VUNG)) for (const l of [...v.quai, v.trum]) assert.ok(D.LOAI[l], l);
  for (const a of Object.values(D.AN)) assert.ok(D.TOC[a.thich]);
  assert.equal(Object.values(D.VUNG).filter((v) => !v.manh && !v.sau).length, 6, "đủ sáu mảnh phong ấn");
});
test("tộc nào cũng bắt đầu được, cho ăn thì lớn, no rồi thì thôi", () => {
  for (const toc in D.TOC) {
    const v = dao(toc),
      r = v.rong[0],
      mon = Object.keys(D.AN).find((k) => D.AN[k].thich === toc);
    assert.equal(D.LOAI[r.loai].toc, toc);
    assert.equal(DR.choAn(v, r, mon, 0).thich, true);
    assert.ok(DR.choAn(v, r, mon, 0).loi);
    assert.ok(DR.doNo(r, 7200) < 2, "hai tiếng sau thì đói");
  }
});
test("rồng nhả vàng theo giờ, thu xong phải chờ", () => {
  const v = dao(),
    r = v.rong[0],
    cu = v.vang;
  assert.equal(DR.thu(v, r, 0), 0);
  const n = DR.thu(v, r, 1800);
  assert.ok(n > 50);
  assert.equal(v.vang, cu + n);
  assert.equal(DR.thu(v, r, 1801), 0);
});
test("đào tạo, tiến hoá, nâng sao, trùng sinh", () => {
  const v = dao(),
    r = v.rong[0];
  v.vang = 1e7;
  assert.match(DR.tienHoa(r), /cấp 10/);
  while (r.cap < 40) assert.ok(!DR.daoTao(v, r).loi);
  assert.equal(DR.tienHoa(r), null);
  assert.equal(DR.tienHoa(r), null);
  assert.ok(DR.tienHoa(r));
  for (let i = 1; i < 5; i++) assert.equal(DR.nangSao(v, r), null);
  assert.ok(DR.nangSao(v, r));
  assert.equal(DR.trungSinh(r), null);
  assert.deepEqual([r.cap, r.doan, r.ts], [1, 0, 1]);
  v.vang = 0;
  assert.ok(DR.daoTao(v, r).loi);
});
test("khảm ngọc cộng đúng chỉ số, đổi viên thì viên cũ về túi, ghép ba thành một", () => {
  const v = dao(),
    r = v.rong[0],
    cu = DR.chiSo(r);
  DR.themNgoc(v, "danh", 5, 1);
  assert.equal(DR.kham(v, r, 0, "danh", 5), null);
  assert.ok(Math.abs(DR.chiSo(r).danh / cu.danh - 1.35) < 0.02);
  assert.ok(DR.kham(v, r, 1, "danh", 5), "hết viên thì không khảm được");
  DR.themNgoc(v, "ne", 1, 3);
  assert.equal(DR.ghepNgoc(v, "ne", 1), null);
  assert.equal(DR.kham(v, r, 0, "ne", 2), null);
  assert.equal(v.ngoc.danh5, 1);
  assert.equal(DR.chiSo(r).ne, 9);
});
test("ấp trứng: chưa chín không gõ được, gõ năm cái thì nở", () => {
  const v = dao();
  assert.equal(DR.datTrung(v, "hoa", 0, 2), null);
  assert.ok(DR.go(v, 0, 5).loi);
  for (let i = 1; i < 5; i++) assert.equal(DR.go(v, 0, 1000).nut, i);
  const { rong } = DR.go(v, 0, 1000);
  assert.deepEqual([rong.loai, rong.sao, v.lo.length], ["hoa", 2, 0]);
  for (let i = 0; i < DR.SO_LO; i++) DR.datTrung(v, "da", 0);
  assert.ok(DR.datTrung(v, "da", 0));
});
test("lai tạo: cần cấp 4, tỉ lệ cộng đủ 100, bố mẹ nhiều sao dễ ra loài hiếm, lai nhiều thì mệt", () => {
  const v = dao("bang"),
    a = v.rong[0],
    b = DR.taoRong(v, "choi", 0);
  assert.ok(DR.lai(v, a, b, 0, 1).loi);
  assert.ok(DR.lai(v, a, a, 0, 1).loi);
  b.cap = 4;
  const tl = (k) => Object.fromEntries(DR.tiLeLai(a, b, 1))[k];
  assert.ok(Math.abs(DR.tiLeLai(a, b, 1).reduce((s, x) => s + x[1], 0) - 100) < 1e-6);
  const cu = tl("cong");
  assert.ok(cu > 0);
  a.sao = b.sao = 5;
  assert.ok(tl("cong") > cu * 1.3);
  const cao = tl("cong");
  assert.ok(DR.lai(v, a, b, 0, 1).loai);
  assert.ok(tl("cong") < cao);
  assert.equal(v.lo.length, 1);
});
test("trận đấu: cùng hạt thì giống hệt, luôn kết thúc, máu không âm, khắc tộc đau hơn", () => {
  const ds = Object.keys(D.LOAI),
    sach = [null, ...Object.keys(D.SACH)];
  for (let i = 0; i < 300; i++) {
    const r = DR.gieo(i),
      doi = () =>
        Array.from({ length: 1 + Math.floor(r() * 5) }, () => ({
          loai: ds[Math.floor(r() * ds.length)],
          cap: 1 + Math.floor(r() * 60),
          sao: 1 + Math.floor(r() * 5),
          doan: Math.floor(r() * 3),
          ts: 0,
          ngoc: [["hut", 5], ["ne", 3], null],
          sach: sach[Math.floor(r() * sach.length)],
        })),
      a = doi(),
      b = doi(),
      k = DR.danh(a, b, i);
    assert.deepEqual(k, DR.danh(a, b, i));
    assert.ok(k.luot <= 30);
    for (const v of k.viec) if ("con" in v) assert.ok(v.con >= 0 && v.con <= k.max[v.b], JSON.stringify(v));
  }
  const con = (loai) => ({ loai, cap: 10, sao: 1, doan: 1, ts: 0, ngoc: [], sach: null }),
    tb = (x) => {
      let n = 0;
      for (let i = 0; i < 60; i++) n += DR.danh([con("than")], [con(x)], i).viec.find((v) => v.l === "trung" && v.a === 0)?.n || 0;
      return n;
    };
  assert.ok(tb("choi") > tb("da") * 1.3);
});
test("viễn chinh: ải đầu vừa sức rồng mới, đủ sáu mảnh mới gặp Hắc Long, thắng thì có quà", () => {
  let thang = 0;
  for (const toc in D.TOC)
    for (let i = 0; i < 20; i++) thang += DR.danh(DR.doiCua(dao(toc)), DR.doiQuai("langco", 0), i, D.VUNG.langco.he).thang === 0;
  assert.ok(thang > 110, "thắng " + thang + "/140");
  const v = dao();
  assert.ok(DR.moAi(v, "langco", 1));
  assert.match(DR.moAi(v, "vucden", 0), /mảnh/);
  for (const k in D.VUNG) {
    if (D.VUNG[k].manh) assert.equal(DR.moAi(v, k, 0), null);
    for (let i = 0; i < D.SO_AI; i++) {
      const kq = DR.xongAi(v, k, i, { thang: 0, mat: 0 });
      assert.equal(kq.sao, 3);
      assert.ok(kq.qua.length);
      assert.equal(!!kq.haHac, k === "vucden" && i === 4);
    }
  }
  assert.equal(DR.soManh(v), 6);
  assert.equal(v.trung.hac, 1);
});
test("tháp, đấu trường, thuyền, vòng quay, việc ngày", () => {
  const v = dao();
  assert.ok(DR.doiThap(1).length < DR.doiThap(30).length);
  DR.xongThap(v, { thang: 0 });
  assert.equal(v.thap, 1);
  DR.xongDau(v, 0, { thang: 0 });
  assert.equal(v.cup, 20);
  DR.xongDau(v, 0, { thang: 0 });
  assert.equal(v.cup, 23, "đánh lại chỉ được ít cúp");
  assert.equal(DR.raKhoi(v, [v.rong[0].id], 0), null);
  assert.equal(DR.thuyenVe(v, 10), null);
  assert.ok(DR.thuyenVe(v, 600).length);
  for (let i = 0; i < DR.LUOT_QUAY; i++) assert.ok(DR.quay(v).qua.length);
  assert.ok(DR.quay(v).loi);
  assert.ok(DR.nhanViec(v, "quay"));
  assert.equal(DR.nhanViec(v, "quay"), null);
  assert.ok(DR.quaNgay(v));
  assert.equal(DR.quaNgay(v), null);
  DR.sangNgay(v, 2);
  assert.ok(DR.quaNgay(v));
});
test("bản lưu: đọc lại y nguyên, dữ liệu hỏng hay lạ không làm văng lỗi", () => {
  const v = dao();
  DR.taoRong(v, "pha", 0, { ten: "Bé Bông" });
  v.doi = v.rong.map((r) => r.id);
  DR.kham(v, v.rong[1], 2, "chi", 1);
  DR.datTrung(v, "da", 0);
  DR.raKhoi(v, [v.rong[1].id], 0);
  const w = DR.doc(JSON.parse(JSON.stringify(v)), 0);
  assert.deepEqual(
    w.rong.map((r) => [r.id, r.loai, r.ten, r.ngoc, r.dao]),
    v.rong.map((r) => [r.id, r.loai, r.ten, r.ngoc, r.dao]),
  );
  for (const k of ["doi", "lo", "trung", "ngoc", "bay", "thuyen", "ngay", "vang"]) assert.deepEqual(w[k], v[k], k);
  for (const x of [
    null,
    5,
    "a",
    [],
    { rong: "x", ngoc: [1], bay: { co: { 99: "x", 1: "__proto__" } }, doi: [{}], ngay: 3 },
    { rong: [null, { loai: "constructor" }, { loai: "da", cap: "x", ngoc: [["__proto__", 9]] }] },
  ])
    assert.ok(DR.doc(x, 0));
  const a = DR.moAnh(JSON.parse(JSON.stringify(DR.chup(v))));
  assert.deepEqual([a.rong.length, a.doi.length], [2, 2]);
  for (const x of [null, {}, { dao: "co", rong: 5, doi: [null] }]) DR.moAnh(x);
  assert.equal(DR.moAnh({ dao: "toString" }), null);
});
test("vườn hoa: xới tốn xẻng, ô vàng thì không, hoa nở theo buổi, phân bón thêm hoa, tìm ra chậu quý mới sang vườn mới", () => {
  assert.equal(D.O_DAT.length, 20);
  for (const o of [...D.O_DAT.flatMap((x) => x.qua), ...D.CHAU_QUY, ...D.CHAU_THUONG]) if (o.loai) assert.ok(D.LOAI[o.loai], o.loai);
  for (const l of D.RONG_HOA) assert.ok(D.LOAI[l], l);
  const v = dao(),
    V = v.vuon,
    x = V.xeng;
  assert.ok(DR.gatHoa(v, 100).loi, "chưa trồng thì không có gì để thu");
  assert.ok(DR.xoi(v, 0, 0, 100).qua.length);
  assert.equal(V.xeng, x);
  assert.ok(DR.xoi(v, 1, 0, 100).qua.length);
  assert.equal(V.xeng, x - 1);
  assert.ok(DR.xoi(v, 1, 0, 100).loi);
  assert.ok(DR.xoi(v, 2, 9, 100).loi);
  assert.match(DR.xoi(v, 19, 0, 100).loi, /cấp 5/);
  const cu = V.hoa;
  assert.equal(DR.gatHoa(v, 100).hoa, 2);
  assert.ok(DR.gatHoa(v, 100).loi);
  assert.equal(DR.bonPhan(v), null);
  assert.equal(DR.gatHoa(v, 101).hoa, 2);
  assert.equal(DR.gatHoa(v, 999).hoa, 8, "vắng lâu thì dồn bốn buổi");
  assert.equal(V.hoa, cu + 12);
  V.xeng = 0;
  assert.match(DR.xoi(v, 3, 0, 100).loi, /xẻng/);
  assert.ok(DR.vuonKe(v));
  V.hoa = 100;
  assert.equal(DR.moChau(v, V.quy).quy, true);
  assert.ok(DR.moChau(v, V.quy).loi);
  assert.equal(DR.vuonKe(v), null);
  assert.deepEqual([V.chau.length, V.lan], [0, 2]);
});
test("Rồng Hoa: đội mới cũng góp được, nuôi kỹ thì góp nhiều, mốc quà nhận một lần, dữ liệu lạ của bạn bị kẹp", () => {
  const tb = (them) => {
    let s = 0;
    for (let i = 0; i < 40; i++) {
      const v = DR.moi(0);
      v.doi = ["than", "da", "choi", "tia", "tuyet"].map((l) => DR.taoRong(v, l, 0, them).id);
      s += DR.xongHoa(v, DR.danh(DR.doiCua(v).map(DR.gonRong), [DR.rongHoa(v, i)], i, D.HE_HOA)).p;
    }
    return s / 40;
  };
  const non = tb({ cap: 4 }),
    ky = tb({
      cap: 60,
      doan: 2,
      sao: 5,
      ngoc: [
        ["danh", 5],
        ["mau", 5],
        ["chi", 5],
      ],
    });
  console.log(`# Rồng Hoa: đội mới trừ ${non.toFixed(1)}% máu mỗi lượt, đội nuôi kỹ ${ky.toFixed(1)}%`);
  assert.ok(non > 6 && non < 30);
  assert.ok(ky > non * 2);
  const v = dao(),
    n = (q) => DR.nhanMoc(v, q).length;
  assert.equal(n(9), 0);
  assert.ok(n(30) > 0);
  assert.equal(n(30), 0);
  assert.deepEqual(v.ngay.moc, [10, 25]);
  assert.equal(DR.stBan({ h: [5, 40] }, 5), 40);
  for (const a of [null, { h: "x" }, { h: [4, 40] }, { h: [5, NaN] }, { h: [5, -3] }]) assert.equal(DR.stBan(a, 5), 0);
  assert.equal(DR.stBan({ h: [5, 1e9] }, 5), 500);
});
test("bản lưu cũ chưa có vườn vẫn mở được, vườn hỏng thì sửa về mức hợp lệ, lưu rồi đọc lại y nguyên", () => {
  const v = dao();
  DR.xoi(v, 0, 0, 50);
  DR.moChau(v, 1);
  v.ngay.st = 12.5;
  const v2 = DR.doc(JSON.parse(JSON.stringify(v)), 0);
  assert.deepEqual([v2.vuon, v2.ngay], [v.vuon, v.ngay]);
  const cu = JSON.parse(JSON.stringify(v));
  delete cu.vuon;
  for (const k of ["luotHoa", "st", "moc"]) delete cu.ngay[k];
  assert.deepEqual(DR.doc(cu, 0).vuon, DR.moi(0).vuon);
  assert.equal(DR.doc(cu, 0).ngay.st, 0);
  cu.vuon = { o: [0, 0, 99, "a"], xeng: -5, kn: NaN, chau: 3, quy: 70 };
  const { o, xeng, kn, chau, quy } = DR.doc(cu, 0).vuon;
  assert.deepEqual([o, xeng, kn, chau, quy], [[0], 0, 0, [], 8]);
});
test("ra lệnh giữa trận: phần trước lượt đó giữ nguyên, tốn đúng long khí, có lệnh thì mạnh hơn nhưng không quá tay", () => {
  const ds = Object.keys(D.LOAI),
    r = DR.gieo(5),
    doi = () =>
      Array.from({ length: 5 }, () => ({ loai: ds[Math.floor(r() * ds.length)], cap: 30, sao: 2, doan: 1, ts: 0, ngoc: [], sach: null })),
    truoc = (kq, n) =>
      kq.viec.slice(
        0,
        kq.viec.findIndex((e) => e.l === "luot" && e.n === n),
      );
  let khong = 0,
    co = 0;
  const N = 400;
  for (let i = 0; i < N; i++) {
    const a = doi(),
      b = doi(),
      goc = DR.danh(a, b, i);
    khong += goc.thang === 0;
    // người chơi vừa phải: nhắm con ít máu ở hàng trước, đủ khí thì gầm
    let lenh = [],
      kq = goc;
    for (let n = 2; n <= kq.luot; n++) {
      const them = DR.khiCon(lenh, n) >= 3 ? [{ n, k: n % 2 ? "hoi" : "gam" }] : [],
        moi = DR.danh(a, b, i, 1, [...lenh, { n, k: "nham", b: 5 + (n % 2) }, ...them]);
      assert.deepEqual(truoc(moi, n), truoc(kq, n));
      lenh = [...lenh, { n, k: "nham", b: 5 + (n % 2) }, ...them];
      kq = moi;
    }
    co += kq.thang === 0;
    assert.ok(DR.khiCon(lenh, kq.luot) >= 0);
  }
  console.log(
    `# Hai đội ngang sức: để tự đánh thắng ${((khong / N) * 100).toFixed(0)}%, ra lệnh đều thắng ${((co / N) * 100).toFixed(0)}%`,
  );
  assert.ok(co > khong * 1.15 && co < N * 0.95);
  const a = doi(),
    b = doi(),
    k = DR.danh(a, b, 1, 1, [
      { n: 1, k: "gam" },
      { n: 1, k: "__proto__" },
      { n: 1, k: "nham", b: 0 },
      { n: 1, k: "nham", b: 77 },
    ]);
  assert.deepEqual(k, DR.danh(a, b, 1), "thiếu khí, lệnh lạ, nhắm nhầm thì bỏ qua");
});
test("đua bay: đường nào cũng bay được, cùng ngày thì cùng đường, để yên thì thua, quà ba chuyến", () => {
  assert.deepEqual(DR.taoBay(7), DR.taoBay(7));
  assert.notDeepEqual(DR.taoBay(7).vat, DR.taoBay(8).vat);
  const bay = (n, giu) => {
    const s = DR.taoBay(n);
    let dem = 0;
    while (!s.xong && ++dem < 60 * 200) DR.buocBay(s, giu(s));
    assert.ok(s.xong);
    return [s, dem / 60];
  };
  let thap = 1e9,
    dai = 0,
    max = 0;
  for (let n = 0; n < 60; n++) {
    const [s, t] = bay(n, (s) => {
      const o = s.vat.find((o) => o.l === "vong" && o.x > s.x);
      return o ? s.y + s.vy * 0.24 > o.y : false;
    });
    thap = Math.min(thap, s.trung);
    dai = Math.max(dai, t);
    max = Math.max(max, s.diem);
    assert.ok(s.tim > 0, "ngày " + n + " đường bay thẳng qua vòng mà vẫn trúng mây giông");
    assert.ok(bay(n, () => false)[0].diem < s.diem / 3);
  }
  console.log(`# Đua bay: máy lái qua ít nhất ${thap}/${D.BAY.vong} vòng, lâu nhất ${dai.toFixed(0)} giây, cao nhất ${max} điểm`);
  assert.ok(thap > D.BAY.vong * 0.8 && max < 5000);
  const v = dao(),
    s = { ...DR.taoBay(1), diem: 600 };
  for (let i = 0; i < 3; i++) assert.ok(DR.xongBay(v, s).qua.length);
  assert.equal(DR.xongBay(v, s).qua.length, 0);
  assert.deepEqual([v.klBay, v.ngay.diemBay, v.ngay.luotBay], [600, 600, 3]);
  assert.equal(DR.bayBan(DR.chup(v), 1), 600);
  for (const a of [null, { b: 3 }, { b: [2, 9] }, { b: [1, "x"] }, { b: [1, -5] }]) assert.equal(DR.bayBan(a, 1), 0);
  assert.equal(DR.bayBan({ b: [1, 1e9] }, 1), 5000);
  assert.equal(DR.doc(JSON.parse(JSON.stringify(v)), 0).klBay, 600);
});

const mac = (k, cap = 0) => D.CHO_MAC.map(() => [k, cap]);
test("trang bị: cộng đúng chỉ số, cường hoá tốn vàng và dừng ở +10, bản lưu cũ hay hỏng vẫn mở được", () => {
  const v = dao(),
    r = v.rong[0],
    goc = DR.chiSo(r);
  assert.equal(DR.boCua(r), null);
  assert.ok(DR.cuongHoa(v, r, 0)); // chưa mặc thì không cường hoá được
  for (const i of [0, 1, 2]) DR.mac(r, i, "sam");
  assert.equal(DR.boCua(r), "sam");
  assert.equal(DR.chiSo(r).chi, goc.chi + 24);
  v.vang = 1e6;
  for (let i = 0; i < D.CUONG_MAX; i++) assert.equal(DR.cuongHoa(v, r, 0), null);
  assert.ok(DR.cuongHoa(v, r, 0));
  assert.equal(v.vang, 1e6 - 250 * 55);
  assert.equal(DR.chiSo(r).chi, goc.chi + 32);
  DR.mac(r, 0, "da");
  assert.equal(DR.boCua(r), null);
  assert.equal(r.mac[0][1], 10); // đổi món vẫn giữ cấp
  const l = DR.doc(JSON.parse(JSON.stringify(v)), 1);
  assert.deepEqual(l.rong[0].mac, r.mac);
  assert.deepEqual(DR.moAnh(JSON.parse(JSON.stringify(DR.chup(v)))).rong[0].mac, r.mac);
  for (const m of [undefined, 5, [["__proto__", 3], ["lua", 99], null]]) {
    const cu = JSON.parse(JSON.stringify(v));
    cu.rong[0].mac = m;
    const x = DR.doc(cu, 1).rong[0].mac;
    assert.equal(x.length, 3);
    assert.equal(x[0][0], null);
    assert.ok(x[1][1] <= 10);
  }
});
test("sáu bộ: đúng sức mạnh riêng, bộ nào cũng đáng mặc, không bộ nào áp đảo", () => {
  const loai = ["da", "than", "tia", "tuyet", "choi"],
    doi = (m) => loai.map((l) => ({ loai: l, cap: 30, sao: 2, doan: 2, ts: 0, ngoc: [], sach: null, mac: m })),
    dau = Object.values(DR.danh(doi(mac("sam")), doi(mac("bang")), 1).viec);
  assert.ok(dau.some((e) => e.l === "no" && e.no === 35));
  assert.equal(dau.find((e) => e.l === "khien").bs.length, 5);
  assert.ok(DR.danh(doi(mac("lua")), doi(null), 1).viec.some((e) => e.l === "chay"));
  const bo = Object.keys(D.BO),
    ti = (a, b) => {
      let n = 0;
      for (let i = 0; i < 100; i++) n += DR.danh(doi(a), doi(b), i).thang === 0;
      return n;
    };
  for (const k of bo) {
    const khong = ti(mac(k), null),
      nhau = bo.filter((x) => x !== k).reduce((s, x) => s + ti(mac(k), mac(x)), 0) / (bo.length - 1);
    console.log(k, "thắng đội không mặc", khong + "%", "thắng các bộ khác", Math.round(nhau) + "%");
    assert.ok(khong > 60, k);
    assert.ok(nhau > 25 && nhau < 75, k + " " + nhau);
  }
});

test("giá: thiếu tiền thì không mua được, mua rồi dùng mãi, bậc 5 không bán, tài khoản đủ món không mất tiền", () => {
  for (const [l, L] of Object.entries(D.LOAI)) assert.equal(!!DR.giaTrung(l), L.bac < 5, l);
  for (const k in D.GIA.sach) assert.ok(D.SACH[k], k);
  for (const k in D.GIA.bo) assert.ok(D.BO[k], k);
  for (const k in D.GIA.tri) assert.ok(D.TRANG_TRI[k], k);
  const v = dao();
  v.vang = 1000;
  assert.equal(DR.muaTrung(v, "da"), null);
  assert.deepEqual([v.vang, v.trung.da], [600, 1]);
  assert.match(DR.muaTrung(v, "reu"), /Cần/);
  assert.ok(DR.muaTrung(v, "hac"));
  assert.match(DR.moMon(v, "sach", "phan"), /Cần/);
  assert.equal(DR.coMon(v, "sach", "phan"), false);
  v.vang = 4000;
  assert.equal(DR.moMon(v, "sach", "phan"), null);
  assert.equal(DR.moMon(v, "sach", "phan"), null);
  assert.deepEqual([v.vang, DR.coMon(v, "sach", "phan"), DR.coMon(v, "sach", "cuong")], [0, true, true]);
  assert.equal(DR.muaTrung(v, "hac", true), null);
  assert.equal(DR.muaVuon(v, "xeng", true), null);
  assert.equal(v.vang, 0);
  const moi = DR.moi(0),
    trung = D.GIA.trung[1][1];
  assert.ok(moi.vang >= trung && moi.vang < 2 * trung, "người mới đủ mua đúng một trứng, còn lại phải kiếm");
});
test("bản lưu cũ chưa có giá và hầm: món đang dùng coi như đã mua, không mất gì, đọc lại y nguyên", () => {
  const v = dao(),
    r = v.rong[0];
  Object.assign(r, { sach: "phan", mac: mac("vang", 4) });
  DR.bay(v, "co", 4, "tuong");
  const cu = JSON.parse(JSON.stringify(v));
  for (const k of ["co", "tong", "tt", "ham", "hamCap", "toc_"]) delete cu[k];
  delete cu.ngay.luotHam;
  const w = DR.doc(cu, 0);
  assert.deepEqual([w.rong[0].sach, w.rong[0].mac, w.bay.co[4]], ["phan", r.mac, "tuong"]);
  assert.deepEqual([DR.coMon(w, "sach", "phan"), DR.coMon(w, "bo", "vang"), DR.coMon(w, "tri", "tuong")], [true, true, true]);
  assert.equal(DR.coMon(w, "bo", "huyet"), false);
  assert.deepEqual([w.ham, w.hamCap, w.ngay.luotHam, w.tt, w.toc_], [null, 0, 0, [], 1]);
  for (const x of [
    { co: 5, tt: "a", tong: [], ham: { doi: 3 } },
    { co: { "__proto__/x": 1, "bo/zzz": 1 }, tt: ["zzz"], ham: { doi: [null, { id: 9, con: "x" }] } },
  ]) {
    const y = DR.doc({ ...cu, ...x }, 0);
    assert.deepEqual([y.ham, y.tt, y.co["bo/zzz"]], [null, [], undefined]);
  }
});
test("cộng hưởng: hai cùng tộc, ba thì gấp đôi, năm tộc khác nhau có phần riêng, quái không có", () => {
  const c = (...ds) => DR.congHuong(ds.map((loai) => ({ loai })));
  assert.deepEqual(c("than", "da"), { phuc: {}, ds: [] });
  assert.equal(c("than", "nham").phuc.danh, D.HUONG.lua.danh);
  assert.equal(c("than", "nham", "phuong").phuc.danh, D.HUONG.lua.danh * 2);
  assert.deepEqual(c("than", "da", "choi", "tia", "tuyet").phuc, D.NGU_TOC);
  assert.deepEqual(DR.congHuong(DR.doiQuai("rungnam", 3)).phuc, {});
});
// Người máy đi hầm: máu ít thì tìm suối, máu nhiều thì ghé tế đàn, còn lại thì đánh.
const diHam = (loai, them, kho, i) => {
  const v = DR.moi(0),
    r = DR.gieo(i);
  DR.sangNgay(v, 1);
  v.hamCap = 9;
  v.doi = loai.map((l) => DR.taoRong(v, l, 0, structuredClone(them)).id);
  assert.equal(DR.vaoHam(v, kho, r), null);
  for (let n = 0; v.ham; n++) {
    assert.ok(n < 40, "chuyến hầm phải kết thúc");
    const h = v.ham;
    if (h.chon) {
      assert.equal(DR.nhatVat(v, h.chon[Math.floor(r() * h.chon.length)]), null);
      continue;
    }
    const cua = DR.cuaHam(h),
      hp = h.doi.reduce((s, x) => s + x.con, 0) / h.doi.length,
      k = cua.includes("trum") ? "trum" : hp < 0.65 && cua.includes("suoi") ? "suoi" : hp > 0.7 && cua.includes("te") ? "te" : "danh";
    assert.equal(new Set(cua).size, cua.length);
    if (k === "suoi" || k === "te") {
      assert.ok(!DR.phongHam(v, k).loi);
      continue;
    }
    const doi = DR.doiHam(v),
      kq = DR.danh(doi, DR.quaiHam(h, k), h.hat + h.tang, DR.heHam(h));
    doi.forEach((x, j) => assert.ok(Math.abs(kq.dau[j] / kq.max[j] - x.con) < 0.02, "vào trận với đúng số máu còn lại"));
    if (DR.xongTranHam(v, k, kq).xong) return 1;
  }
  return 0;
};
test("hầm: đi hết được, càng khó càng khó, đội mới vào được độ khó 1", () => {
  const nam = ["da", "than", "tia", "tuyet", "choi"],
    ti = (them, kho) => {
      let n = 0;
      for (let i = 0; i < 40; i++) n += diHam(nam, them, kho, i);
      return (n / 40) * 100;
    },
    non = [1, 3, 6].map((k) => ti({ cap: 8 }, k)),
    ky = [2, 5, 10].map((k) =>
      ti(
        {
          cap: 30,
          doan: 2,
          sao: 3,
          ngoc: [
            ["danh", 2],
            ["mau", 2],
            ["chi", 2],
          ],
          mac: mac("lua", 2),
        },
        k,
      ),
    );
  console.log(
    `# Hầm, không ra lệnh: đội cấp 8 phá độ khó 1, 3, 6 được ${non.join("%, ")}%; đội cấp 30 nuôi kỹ phá 2, 5, 10 được ${ky.join("%, ")}%`,
  );
  assert.ok(non[0] > 60 && non[0] > non[1] && non[1] > non[2]);
  assert.ok(ky[0] > 70 && ky[2] < 30);
});
test("hầm: cổ vật, tế đàn, suối, quà theo chuyến, mở độ khó, lưu giữa chuyến đọc lại y nguyên", () => {
  const v = dao();
  DR.taoRong(v, "da", 0, { cap: 4 });
  v.doi = v.rong.map((r) => r.id);
  assert.match(DR.vaoHam(v, 2), /độ khó/);
  assert.equal(
    DR.vaoHam(v, 1, () => 0.4),
    null,
  );
  assert.ok(DR.vaoHam(v, 1));
  assert.equal(v.ham.du, 1);
  assert.ok(DR.phongHam(v, "trum").loi);
  assert.ok(DR.nhatVat(v, "nanh"));
  const thang = (con) => ({ thang: 0, mat: 0, max: con.map(() => 100), con });
  DR.xongTranHam(v, "danh", thang([40, 0]));
  assert.deepEqual([v.ham.tang, v.ham.chon.length, v.ham.doi.map((x) => x.con)], [2, 3, [0.4, 0]]);
  assert.equal(DR.doiHam(v).length, 1, "rồng gục không ra trận");
  assert.ok(DR.phongHam(v, "suoi").loi, "chưa chọn cổ vật thì chưa đi tiếp");
  const w = DR.doc(JSON.parse(JSON.stringify(v)), 0);
  assert.deepEqual([w.ham, w.hamCap, w.tong], [v.ham, v.hamCap, v.tong]);
  v.ham.chon = ["lu", "mau", "nanh"];
  assert.equal(DR.nhatVat(v, "lu"), null);
  DR.xongTranHam(v, "danh", thang([40]));
  assert.deepEqual(
    v.ham.doi.map((x) => x.con),
    [0.4, 0.3],
    "Lư Hương dựng dậy một con",
  );
  v.ham.vat = ["nanh", "kiem"];
  v.ham.chon = null;
  assert.deepEqual(DR.phucHam(v.ham), { danh: 36, mau: -10 });
  assert.ok(DR.chiSo(v.rong[0], DR.phucHam(v.ham)).danh > DR.chiSo(v.rong[0]).danh * 1.3);
  v.ham.tang = D.HAM.tang;
  assert.deepEqual(DR.cuaHam(v.ham), ["trum"]);
  const q = DR.xongTranHam(v, "trum", thang([40, 30]));
  assert.ok(q.xong && q.lanDau);
  assert.deepEqual([v.ham, v.hamCap, v.trung.cothach], [null, 1, 1]);
  v.ngay.luotHam = D.HAM.luot;
  DR.vaoHam(v, 2);
  const kim = v.kim;
  DR.xongTranHam(v, "tinh", thang([50, 50]));
  assert.equal(v.kim, kim, "chuyến thứ ba không có kim cương");
  DR.tha(v, v.rong[1]);
  assert.equal(v.ham.doi.length, 1);
  assert.ok(DR.xongTranHam(v, "danh", { thang: 1, mat: 1, max: [100], con: [0] }).het);
  assert.equal(v.ham, null);
});
test("thành tựu nhận một lần, đồ trang trí làm rồng nhả thêm vàng, sổ rồng ghi được nguồn mọi loài", () => {
  assert.equal(new Set(D.THANH_TUU.map((x) => x.k)).size, D.THANH_TUU.length);
  const v = dao();
  assert.equal(DR.nhanTT(v, "thap1"), null);
  v.thap = 10;
  assert.equal(DR.xongTT(v).length, 1);
  assert.ok(DR.nhanTT(v, "thap1").length);
  assert.equal(DR.nhanTT(v, "thap1"), null);
  assert.deepEqual(DR.doc(JSON.parse(JSON.stringify(v)), 0).tt, ["thap1"]);
  const r = v.rong[0],
    co = DR.heDep(v, "co");
  assert.ok(Math.abs(co - 1.15) < 1e-9);
  assert.ok(DR.vangCua(r, 1800, co) > DR.vangCua(r, 1800));
  for (const l in D.LOAI) assert.ok(DR.nguon(l).length > 4, l);
});
const doiManh = (cap = 30) => {
  const v = dao();
  v.rong = [];
  v.doi = ["songda", "chep", "songloi", "hacsuong", "sen"].map((l) => DR.taoRong(v, l, 0, { cap, doan: 2 }).id);
  return v;
};
test("Quần Đảo Trời: chỉ mở khi hạ Hắc Long, rồi mở lần lượt", () => {
  const v = dao(),
    ds = Object.keys(D.VUNG).filter((k) => D.VUNG[k].sau);
  assert.equal(ds.length, 5);
  for (const k of ds) {
    assert.ok(DR.moAi(v, k, 0), k);
    v.ai[D.VUNG[k].sau] = D.SO_AI;
    assert.equal(DR.moAi(v, k, 0), null, k);
    assert.ok(DR.moAi(v, k, 1), "phải đánh từng ải");
  }
});
test("Giữ Tổ: ụ đá không đè đường, một rồng cấp 4 qua được màn đầu, cùng hạt ra cùng ván, quà lần đầu chỉ một lần", () => {
  D.BAN_TO.forEach((B, k) => {
    for (const u of B.u) for (const [x, y] of DR.duongTo[k]) assert.ok(Math.hypot(x - u[0], y - u[1]) > 55, `bản đồ ${k}, ụ ${u} đè đường`);
  });
  const choi = (v, man) => {
    const s = DR.taoTo(DR.doiCua(v), man);
    for (let t = 0; !s.xong && t < 60 * 600; t++) {
      s.ta.forEach((a, i) => (a.u < 0 ? DR.datTo(s, i, i) : DR.lenBac(s, i)));
      s.ta.forEach((_, i) => DR.chieuTo(s, i));
      DR.buocTo(s);
    }
    return s;
  };
  const v = dao();
  v.rong[0].cap = 4;
  const s = choi(v, 1);
  assert.equal(s.xong, 1);
  assert.equal(choi(v, 1).trung, s.trung);
  const q = DR.xongTo(v, s);
  assert.ok(q.lanDau && q.sao);
  assert.equal(DR.xongTo(v, s).lanDau, false);
  const kho = choi(v, 30);
  assert.equal(kho.xong, 2, "một rồng cấp 4 không giữ nổi màn cuối");
  assert.deepEqual(DR.xongTo(v, kho).qua, []);
  const w = DR.doc(JSON.parse(JSON.stringify(v)), 0);
  assert.deepEqual([w.to, w.saoTo[1]], [1, q.sao]);
});
test("Đấu Ngọc: bàn luôn có nước đi và không tự nổ, đi sai không mất lượt, thắng thì lên tầng, bản lưu cũ mở được", () => {
  const v = doiManh();
  for (let van = 0; van < 12; van++) {
    const s = DR.taoNgoc(DR.doiCua(v), 1 + van, DR.gieo(van));
    let n = 0;
    while (!s.xong && n++ < 300) {
      assert.equal(DR.dayNgoc(s.o).length, 0);
      assert.equal(new Set(s.o.map((x) => x.id)).size, 42);
      const nuoc = DR.nuocNgoc(s);
      assert.ok(nuoc.length);
      s.ta.forEach((_, i) => DR.chieuNgoc(s, i));
      if (!s.xong) assert.ok(DR.doiNgoc(s, ...DR.nuocNgoc(s)[0]));
    }
    assert.ok(s.xong, "ván phải kết thúc");
    if (van) continue;
    assert.equal(s.xong, 1, "đội cấp 30 qua được tầng 1");
    assert.ok(DR.xongNgoc(v, s).qua.length);
    assert.equal(v.dn, 1);
  }
  const s = DR.taoNgoc(DR.doiCua(v), 1, DR.gieo(5)),
    duoc = new Set(DR.nuocNgoc(s).map(([a, b]) => a + "," + b));
  assert.equal(DR.doiNgoc(s, 0, 2), null, "không kề nhau");
  assert.equal(DR.doiNgoc(s, 6, 7), null, "cuối hàng này không kề đầu hàng sau");
  for (let a = 0; a < 6; a++) if (!duoc.has(a + "," + (a + 1))) assert.equal(DR.doiNgoc(s, a, a + 1), null);
  assert.equal(s.luot, 0);
  const cu = JSON.parse(JSON.stringify(v));
  delete cu.to;
  delete cu.saoTo;
  delete cu.dn;
  const w = DR.doc(cu, 0);
  assert.deepEqual([w.to, w.dn, w.saoTo], [0, 0, {}]);
});
