// Linh Thú: ném ngọc ngay ngoài đồng.

// Bắt được thì khỏi đánh; trượt thì con đó nổi giận và vào trận. Ném từ sau lưng dễ trúng gấp đôi.
const thuGan = () => {
  let o = null,
    k = 6;
  for (const e of tg.vat)
    if (e.hoang && !!e.hoang.nuoc === duoiNuoc()) {
      const d = Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z);
      if (d < k) {
        k = d;
        o = e;
      }
    }
  return o;
};
const sauLung = (e) => Math.sin(e.h) * (tg.ta.x - e.x) + Math.cos(e.h) * (tg.ta.z - e.z) < -0.25 * Math.hypot(tg.ta.x - e.x, tg.ta.z - e.z);
async function nemNgoc(e) {
  ban = true;
  dk.tha();
  const T = window.Pho3D,
    { l, c, s } = e.hoang,
    ta = tg.ta,
    sau = sauLung(e),
    x0 = ta.x,
    z0 = ta.z,
    dx = e.x - x0,
    dz = e.z - z0,
    cao = e.cao * 0.6,
    tyLe = MIS.bat("bat") ? 1 : Math.min(1, (LT.L(l).de * 4 * (sau ? 2 : 1)) / 3 / 255) ** 0.25;
  e.lang = null;
  e.dangDi = 0;
  ta.hd = Math.atan2(dx, dz);
  if (!G.cuoi) {
    ta.m.choi("nem", { lap: false, toc: 1.3 });
    ta.dien = 0.5;
  }
  const g = new T.Group();
  g.add(
    new T.Mesh(new T.OctahedronGeometry(0.17), new T.MeshLambertMaterial({ color: 0x4fc3ff, emissive: 0x1d6a9a, flatShading: true })),
    new T.Mesh(
      new T.TorusGeometry(0.17, 0.028, 6, 18).rotateX(Math.PI / 2),
      new T.MeshLambertMaterial({ color: 0xffc83d, emissive: 0x6a4500 }),
    ),
  );
  g.position.y = -9;
  tg.canh.add(g);
  Nhac.phat("nem");
  await tg.tung(() => {}, 0.16);
  await tg.tung(
    (k) => {
      g.position.set(x0 + dx * k, 1 + (cao - 1) * k + Math.sin(k * 3.14) * 1.5, z0 + dz * k);
      g.rotation.x = k * 13;
    },
    0.28 + Math.hypot(dx, dz) * 0.05,
  );
  Nhac.phat("thoat");
  tg.vong(e.x, e.z, 0x8fe0ff, 1.6);
  await tg.tung((k) => e.m.g.scale.setScalar(Math.max(0.01, 1 - k)), 0.22);
  await tg.tung((k) => {
    g.position.y = cao * (1 - k * k) + 0.17;
  }, 0.25);
  let lac = 0;
  while (lac < 3 && Math.random() < tyLe) {
    lac++;
    Nhac.phat("bam");
    await tg.tung((k) => {
      g.rotation.set(0, 0, Math.sin(k * 12.57) * 0.5 * (1 - k));
    }, 0.5);
  }
  const duoc = lac === 3 && Math.random() < tyLe;
  g.removeFromParent();
  g.traverse((m) => {
    m.geometry?.dispose();
    m.material?.dispose();
  });
  hoanDau = 1;
  ban = false;
  if (duoc) {
    tg.vong(e.x, e.z, 0xffe14a, 2.6);
    Nhac.phat("batDuoc");
    ta.m.choi("vui", { lap: false });
    ta.dien = G.cuoi ? 0 : 0.8;
    tg.bo(e);
    thayLoai(l);
    await batDuoc({ bat: { l, c, s, hp: 1e9 } });
    veHud();
    luu();
    return;
  }
  e.m.g.scale.setScalar(1);
  bao(lac ? "Suýt nữa! Nó thoát ra và nổi giận" : "Nó hất văng ngọc và lao tới!");
  gapThu(e);
}
async function gapThu(e) {
  if (!G.doi.length) {
    hoanDau = 2;
    return thoai("Bạn", "Chưa có linh thú nào đi cùng, vào cỏ cao nguy hiểm lắm. Tới gặp Giáo sư Trầm ở Làng Khởi Nguyên đã.");
  }
  const { l, c, s } = e.hoang;
  tg.bo(e);
  await danhHoang(l, c, s);
}
async function danhHoang(l, c, s) {
  thayLoai(l);
  const r = await danh({ b: [LT.sinh(LT.moi(l, c, undefined, s))], kho: 0.35, troi: troiNay() });
  await batDuoc(r);
  await thuong(r);
  await xong(r);
  if (r.thang && !r.bat) demViec("ha");
  if (!r.thang && !r.chay) await veTram();
}
async function batDuoc(r) {
  if (!r.bat) return;
  const { l, c, s, hp } = r.bat,
    o = r.bat.iv ? LT.chuan({ ...r.bat, tt: null, g: undefined }) : LT.sinh(LT.moi(l, c, undefined, s)); // ném trúng ngoài đồng thì chưa có tố chất
  o.hp = Math.max(1, Math.min(hp, o.hp));
  const moi = !G.bat.includes(l),
    noi = them(o);
  bao(`${ten(o)} đã vào ${noi}. Tố chất ${LT.phanTram(o)}%, ${LT.NET[o.tn][0]}, ${LT.DAC[o.dt][0]}`, "vui");
  demViec("bat");
  if (moi) bao(`Sách linh thú: ${G.bat.length}/${LT.DS.length}`);
}
async function veTram() {
  tg.tuDi = false;
  const v = V[G.vung].nha?.some((n) => n.noi === "hoi") ? G.vung : "lang";
  await sang(v, ...cho(v));
  await thoai(
    "Trạm Hồi Sức",
    "Cả đội đã khoẻ lại rồi. Thử đổi con có hệ khắc, hoặc luyện thêm vài cấp ở vùng trước. Có vàng thì cho ăn Kẹo Cấp.",
  );
}
const doiNguoi = (ds, sucBang) => {
  const h = Math.max(...G.doi.map((c) => c.c)),
    tren = Math.max(...ds.map(([, c]) => c)),
    k = sucBang ? Math.max(0, h - tren) : 0;
  return ds.map(([l, c], i) => ({
    ...(sucBang ? LT.luyenKy : LT.sinh)(LT.moi(l, Math.min(100, c + k))),
    ...(sucBang && (i === ds.length - 1 || ["dinh", "tinh"].includes(G.vung))
      ? { g: ["mong", "khan", "dai", "com", "gai", "giap"][i % 6] }
      : {}),
  }));
}; // thủ lĩnh cho con mạnh nhất mang vật giữ, nhà vô địch thì cả đội
async function dauSi(n) {
  const ma = G.vung + ":" + n.ten,
    da = G.ha.includes(ma);
  n.thoi = true;
  const c = await thoai(n.ten, n.loi[0] + (da ? " Đấu lại không?" : ""), {
    chon: da ? ["Đấu", "Thôi"] : ["Đấu luôn!", "Để sau"],
    anh: NhanVat.anh(n.mo, n.ao),
  });
  if (c) {
    hoanDau = 2;
    return;
  }
  const r = await danh({ b: doiNguoi(n.dau), kieu: "nguoi", ten: n.ten, kho: 0.6, troi: troiNay() });
  if (r.thang && !da) G.ha.push(ma);
  if (r.thang) demViec("dau");
  await thuong(r, true);
  await xong(r);
  if (!r.thang) await veTram();
}
async function thuLinh() {
  const g = V[G.vung].gym,
    da = G.huy.includes(G.vung),
    a = NhanVat.anh(g.mo, g.ao),
    cuoi = G.vung === "dinh";
  if (!G.doi.length) return thoai(g.ten, "Bạn chưa có linh thú nào.", { anh: a });
  const du = LIEN_MINH.filter((v) => G.huy.includes(v)).length;
  if (cuoi && !da && du < LIEN_MINH.length)
    return thoai(g.ten, `Cần đủ ${LIEN_MINH.length} huy hiệu mới được thách đấu nhà vô địch. Bạn đang có ${du}.`, { anh: a });
  const c = await thoai(
    g.ten,
    da
      ? cuoi
        ? `Chào nhà vô địch. Tháp Thử Thách đang chờ, kỷ lục của bạn là tầng ${G.thap}.`
        : "Lại muốn so tài nữa à? Lần này tôi mạnh ngang bạn."
      : g.loi[0],
    { chon: da && cuoi ? ["Leo Tháp", "Đấu lại", "Thôi"] : ["Đấu!", "Để sau"], anh: a },
  );
  if (da && cuoi && c === 0) return thap();
  if (c !== 0 && !(da && cuoi && c === 1)) return;
  const r = await danh({ b: doiNguoi(g.doi, true), kieu: "nguoi", ten: g.ten, kho: 0.95, nhac: "trum" }),
    moi = r.thang && !da;
  if (moi) G.huy.push(G.vung);
  if (r.thang) demViec("dau");
  await thuong(r, true);
  await xong(r);
  if (!r.thang) return veTram();
  if (moi) {
    Nhac.phat("thang");
    bao(`Nhận ${g.huy}!`, "vui");
    await thoai(g.ten, g.loi[1], { anh: a });
    if (cuoi)
      await thoai("Liên Minh", [
        "Bạn là nhà vô địch Liên Minh. Nhưng cổng phía đông vừa mở: ra Vịnh San Hô còn bốn vùng đất và bốn thủ lĩnh mạnh hơn.",
        "Rảnh thì leo Tháp Thử Thách trong Đại Điện xem tới tầng mấy.",
      ]);
    if (G.vung === "tinh")
      await thoai("Liên Minh", [
        "Cả hai miền đất đều biết tên bạn.",
        `Còn hai việc: gom đủ ${LT.DS.length} loài trong Sách, và leo Tháp Thử Thách ở Đỉnh Liên Minh.`,
      ]);
  }
}
async function thap() {
  // mỗi tầng một đội ngẫu nhiên, mạnh dần
  const h = Math.max(...G.doi.map((c) => c.c)),
    ds = LT.DS.filter((l) => !LT.L(l).tien);
  for (let t = 1; ; t++) {
    const b = Array.from({ length: Math.min(6, 2 + Math.floor(t / 3)) }, () =>
        LT.luyenKy(LT.moi(ds[ngauN(ds.length)], Math.max(5, Math.min(100, h - 6 + t)))),
      ),
      r = await danh({
        b,
        kieu: "nguoi",
        ten: `Lính gác tầng ${t}`,
        kho: Math.min(1, 0.5 + t * 0.06),
        nhac: "trum",
        nen: ["thu", "nui", "ma", "lua", "tuyet"][t % 5],
      });
    if (r.thang) demViec("dau");
    if (r.thang && t > G.thap) G.thap = t;
    await thuong(r, true);
    await xong(r);
    if (!r.thang) {
      await thoai("Tháp Thử Thách", `Bạn dừng ở tầng ${t}. Kỷ lục: tầng ${G.thap}.`);
      return;
    }
    if (await thoai("Tháp Thử Thách", `Qua tầng ${t}! Kỷ lục: tầng ${G.thap}.`, { chon: ["Lên tầng " + (t + 1), "Nghỉ"] })) return;
  }
}
