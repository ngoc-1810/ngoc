// Loạn chiến: trận đánh 3D trên hòn đảo. Phe Xanh (căn cứ bên trái) đấu phe Đỏ (bên phải).
// Người chơi lái xe tăng hoặc máy bay, quân hai bên do máy điều khiển. Phá Sở chỉ huy địch để thắng.
// Online: chủ phòng chạy cả trận và gửi ảnh chụp trận; khách tự lái xe của mình rồi gửi vị trí, lệnh bắn.
(async () => {
  const T = window.Pho3D, S = window.LoanChienSim, U = S.UNITS, NM = window.NheMay, D = window.DoHoa, CU = window.CamUng, Tieng = window.Tieng, phat = Tieng.phat;
  const $ = (id) => document.getElementById(id);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const touch = matchMedia("(pointer: coarse)").matches;
  const TYPES = Object.keys(U);

  // ---------- Cảnh 3D ----------
  const muc = D.chonMuc(); let hi = !!muc.bong;
  const cd = window.CaiDat($("cai-dat"), { muc, doi: () => apGiam(), dangChoi: () => !!world && over === null, them: [["diem", "Chấm báo điểm rơi", "Cho biết đạn, bom sẽ rơi đâu khi có gió. Độ khó Khó thì không có", true], ["soi", "Máy quay trúng đạn", "Bắn trúng thì ô nhỏ cho xem đạn xuyên vào đâu, hỏng bộ phận nào", true], ...(touch ? [["hoTro", "Hỗ trợ ngắm", "Tâm ngắm chậm lại khi lướt qua địch", true]] : [])] });
  const canvas = $("c");
  const renderer = new T.WebGLRenderer({ canvas, antialias: !muc.hau, stencil: false, powerPreference: "high-performance" });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(62, 1, 0.5, 4200);
  // Kho ảnh, trời, hậu kỳ, mô hình, rừng, cỏ, biển, khói: có sau khi tải xong (cuối tệp).
  let kho = null, st = null, hk = null, hinh = null, rung = null, coXanh = null, bien = null, fx = null, hat = null, vet = null, soi = null, giam = 1;
  const lop2 = $("hud2"), hx = lop2.getContext("2d"); // dấu báo địch, điểm rơi, gió: vẽ đè lên cảnh
  const chop = new T.PointLight(0xffb468, 0, 100, 1.5); // ánh loé của vụ nổ và nòng pháo
  scene.add(chop); chop.visible = hi;
  let chopT = 0, chopM = 0, chopDai = 1;
  const loe = (p, manh, t) => { chop.position.copy(p); chopM = manh; chopT = chopDai = t; };
  function resize() {
    renderer.setPixelRatio(D.doNet(muc, giam));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    hk?.co();
    lop2.width = innerWidth * Math.min(devicePixelRatio, 2); lop2.height = innerHeight * Math.min(devicePixelRatio, 2);
  }
  addEventListener("resize", resize);
  resize();

  // ---------- Bản đồ: mặt đất, biển, cây, đá, làng ----------
  // lop/mau: 4 lớp đất (cỏ, lá hoặc đất cày, cát ở bờ biển và đường, vách đá). thap/nui: cây ở chỗ thấp và trên núi. soCay: ở mức đồ hoạ cao.
  const doi = D.CANH.doi, CANH = {
    dao: { ...doi, lop: ["co", "la", "soi", "da"], mau: [0xbcd68c, 0xa3b08e, 0xefe4cc, 0xb9b4a8], thap: ["soi1", "tan1", "soi2", "bach1", "tan2", "bach2"], nui: ["thong1", "thong3", "thong2", "tan2", "thong1"], soCay: 5600 },
    dong: { ...D.CANH.dong, lop: ["co", "dat", "soi", "da"], mau: [0xd4e6a0, 0xd8c4a2, 0xe8dcc2, 0xb9b4a8], thap: ["soi1", "soi2", "bach1", "tan1", "tan2"], nui: ["soi2", "tan2"], soCay: 2600 },
    doi: { ...doi, lop: ["co-kho", "la", "soi", "da"], mau: [0xdce4a4, 0xb6b08a, 0xeadbbc, 0xc4b498], dinh: 0x4585cc, chan: 0xd2dee6, dat: 0x6b6a3c, thap: ["soi2", "bach1", "soi1", "bach2", "tan1"], nui: ["soi1", "thong1", "tan1", "bach1"], soCay: 4600 },
    hiem: { ...doi, lop: ["co", "la", "soi", "da"], mau: [0xb8c88c, 0xa8a486, 0xe4cfb2, 0xcaa98c], dinh: 0x3f79bd, chan: 0xc4d4e4, dat: 0x665c46, thap: ["thong1", "bach1", "tan1", "thong3"], nui: ["thong2", "thong1", "thong3", "thong1"], soCay: 5200 },
    cat: { ...D.CANH.cat, thap: ["co1", "keo", "co2", "kho"], nui: ["kho", "keo"], soCay: 260 },
    tuyet: { ...D.CANH.tuyet, thap: ["thong2", "bach1", "thong1", "thong3"], nui: ["thong2", "thong1", "thong3"], soCay: 3000 },
  };
  const LANG = [[-380, 230], [-300, -260], [330, 250], [390, -230], [-520, 300], [520, -300], [-150, -380], [160, 380]];
  let mapGroup = null, builtMap = "", nhaCua = [], cayO = new Map(), nga = [];
  const oCay = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8);
  const mapBg = document.createElement("canvas");
  mapBg.width = 180; mapBg.height = 112;
  const slopeAt = (x, z) => Math.hypot(S.height(x + 3, z) - S.height(x - 3, z), S.height(x, z + 3) - S.height(x, z - 3)) / 6;
  const cum = (x, z) => Math.sin(x * 0.019 + 1.7 + Math.sin(z * 0.011) * 1.4) * Math.cos(z * 0.023 - 0.6) * 0.6 + Math.sin(x * 0.053 - z * 0.041) * 0.3 + Math.sin(z * 0.097 + x * 0.071) * 0.15; // chỗ rậm, chỗ thưa
  // Bản sao của một mô hình đã gộp: dùng chung hình, chỉ khác vị trí. clone() không chép onBeforeRender nên phải gắn lại.
  const moulds = new Map();
  function banSao(key, tao) {
    if (!moulds.has(key)) moulds.set(key, tao());
    const goc = moulds.get(key), g = goc.clone(), a = [];
    goc.traverse((o) => a.push(o.onBeforeRender));
    let i = 0;
    g.traverse((o) => { o.onBeforeRender = a[i++]; });
    return g;
  }
  const NHA = [["nha", 10, 3.6, 7, 0], ["nha", 8.5, 3.6, 6.5, 1], ["nha", 12, 5.6, 7.5, 1], ["nha", 7.5, 3.4, 6, 3]];
  function dungNha(k) {
    const N = hinh.N, [, w, h, d, kieu] = NHA[k], g = N.nha(w, h, d, kieu);
    g.add(N.hop(w + 0.7, 2.6, d + 0.7, N.mau.BT, 0, -1.25, 0, 0.05)); // móng cao cho chỗ đất dốc
    return D.gopVat(kho, g);
  }
  function themNha(key, tao, x, z, y, r, ban) { const g = banSao(key, tao); g.position.set(x, y, z); g.rotation.y = r; mapGroup.add(g); nhaCua.push({ g, x, z, r: ban }); }

  // ---------- Giờ, thời tiết, gió ----------
  // gioTran: gió của cả trận (chủ phòng gửi cho khách). gioNow: [x, z] m/s lúc này.
  let gio = "ngay", thoiTiet = "quang", gioTran = S.taoGio(Math.random), gioNow = [0, 0];
  const denXe = new T.SpotLight(0xfff0d4, 260, 95, 0.5, 0.7, 1.3); // đèn pha xe mình, chỉ bật ban đêm
  function thoiGio() {
    gioNow = S.gioLuc(gioTran, now);
    D.G.uHuong.value.set(gioNow[0], gioNow[1]); fx.gio.x = gioNow[0]; fx.gio.z = gioNow[1];
  }
  function datTroi() {
    const dem = gio === "dem", [gan, xa] = { quang: dem ? [120, 1400] : gio === "chieu" ? [200, 2300] : [260, 2900], mua: dem ? [30, 700] : [50, 1000], suong: dem ? [10, 330] : [16, 440] }[thoiTiet];
    st.dat({ ...D.thoiTiet(CANH[S.mapId()], gio, thoiTiet), gan, xa });
    if (!dem) scene.environmentIntensity = 1.25;
    hat.dat(S.mapId() === "tuyet" ? "tuyet" : thoiTiet === "mua" ? "mua" : { dao: "la", doi: "la", dong: "bui", hiem: "bui", cat: "cat" }[S.mapId()]);
    if (dem) scene.add(denXe, denXe.target); else scene.remove(denXe, denXe.target);
  }
  function buildMap(id) {
    S.setMap(id);
    datTroi();
    if (builtMap === id) return;
    builtMap = id;
    if (mapGroup) { scene.remove(mapGroup); rung.don(); coXanh.don(); bien.don(); mapGroup.traverse((o) => { o.geometry?.dispose(); }); }
    mapGroup = new T.Group(); nhaCua = []; cayO = new Map(); nga = [];
    const info = S.map(), C = CANH[id], nhieu = { cao: 1, vua: 0.7, nhe: 0.42 }[muc.ten];
    vet?.don(); vetXich.don();
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // Đường đất nối hai căn cứ qua các đèo, khúc cạn, hẻm núi.
    const giuaZ = (pz, x) => (info.route === "canyon" ? S.canyonZ(pz, x) : pz + Math.sin(x * 0.013 + pz) * 9) * D.smooth(0, 1, (610 - Math.abs(x)) / 330);
    const duong = (x, z) => { if (Math.abs(x) > 610) return 99; let b = 99; for (const pz of info.passes) { const y = giuaZ(pz, x), k = (giuaZ(pz, x + 3) - giuaZ(pz, x - 3)) / 6; b = Math.min(b, Math.abs(z - y) / Math.sqrt(1 + k * k)); } return b; };
    const canCu = (x, z) => Math.hypot(Math.abs(x) - S.BASE_X, z - S.BASE_Z), diem = S.points();
    // Ruộng của bản đồ đồng bằng: ô chữ nhật xoay nhẹ, trả [mã ô, khoảng cách tới bờ ruộng].
    const ruong = (x, z) => { const u = (x * 0.97 + z * 0.24) / 84, v = (z * 0.97 - x * 0.24) / 58, a = Math.floor(u), b = Math.floor(v), t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return [t - Math.floor(t), Math.min(Math.min(u - a, a + 1 - u) * 84, Math.min(v - b, b + 1 - v) * 58)]; };

    // Làng nhỏ: nhà gạch, nhà tường vôi, mái tôn.
    for (const [cx, cz] of LANG) for (let j = 0, n = muc.gan ? 7 : 4; j < n; j++) {
      const x = cx + (rnd() - 0.5) * 80, z = cz + (rnd() - 0.5) * 66, k = Math.floor(rnd() * 4), r = Math.floor(rnd() * 4) * 1.5708 + (rnd() - 0.5) * 0.3, h = S.height(x, z);
      if (h > 2 && slopeAt(x, z) < 0.2 && duong(x, z) > 10 && !nhaCua.some((o) => Math.hypot(o.x - x, o.z - z) < 14)) themNha("nha" + k, () => dungNha(k), x, z, h + 0.25, r, 6);
    }
    const lang = nhaCua.slice();
    // Công trình phụ sau lưng Sở chỉ huy.
    const N = hinh.N;
    for (const t of [-1, 1]) {
      const bx = t * S.BASE_X, z0 = S.BASE_Z, dat = (key, tao, dx, dz, r, ban) => themNha(key, () => D.gopVat(kho, tao()), bx + t * dx, z0 + dz, S.height(bx + t * dx, z0 + dz) - 0.05, r, ban);
      dat("radar", N.radar, 52, -26, 0.4, 4); dat("xang", N.khoXang, 50, 26, 0, 5); dat("kho", N.khoDan, 12, -34, 0, 5); dat("kho", N.khoDan, 12, 34, Math.PI, 5); dat("nha2", () => dungNha(2), 56, 2, 1.5708, 7);
      for (const [a, b, c] of [[-24, -16, 0], [-24, 16, 0], [-30, 0, 1]]) dat("bao" + c, () => N.baoCat(7, muc.gan ? 5 : 3), a, b, 1.5708, 0.6);
    }

    // Cây: rừng rậm trên đồi núi, từng cụm ở chỗ thấp, dừa cọ sát bờ biển, hàng cây dọc bờ ruộng.
    const loai = new Map(), bongCay = [], them = (ten, c, o) => { if (!loai.has(ten)) loai.set(ten, { ten, xa: "anh", ds: [], ...o }); const l = loai.get(ten); l.ds.push(c); return l.ds.length - 1; };
    const mauCay = (a, b) => { const v = 0.72 + a * 0.4; return new T.Color(v * (0.92 + b * 0.22), v, v * (0.82 + a * 0.12)); };
    const trong = (x, z, r) => canCu(x, z) > 112 && duong(x, z) > r && !diem.some(([a, b]) => Math.hypot(x - a, z - b) < 36) && !lang.some((o) => Math.hypot(x - o.x, z - o.z) < 9);
    function rai(n, ok, dat) {
      for (let i = 0, tries = 0; i < n && tries < n * 25; tries++) {
        const x = (rnd() - 0.5) * S.RX * 2, z = (rnd() - 0.5) * S.RZ * 2, a = rnd(), b = rnd(), c = rnd(), h = S.height(x, z);
        if (!ok(x, z, h, a)) continue;
        dat(x, z, h, a, b, c); i++;
      }
    }
    const trongCay = (ten, x, z, h, a, b, c) => {
      const s = 0.82 + c * 0.6, sy = s * (0.9 + a * 0.2), bb = kho.hinh[ten][0].boundingBox.max, k = oCay(x, z);
      const i = them(ten, { x, y: h - 0.15, z, s, sy, ry: b * 40, mau: mauCay(c, b) });
      bongCay.push({ x, z, r: bb.y * 0.33 * s, h: bb.y * s });
      if (!cayO.has(k)) cayO.set(k, []);
      cayO.get(k).push({ ten, i, x, z });
    };
    const ngon = info.snow ? info.snow + 14 : 200;
    rai(C.soCay * nhieu, (x, z, h, a) => {
      if (h < 2.4 || h > ngon || !trong(x, z, 8) || slopeAt(x, z) > 1.25) return false;
      if (info.fields) return ruong(x, z)[1] < 3.2 ? a < 0.75 : cum(x, z) > 0.42 + a * 0.3;
      return cum(x, z) + D.smooth(12, 32, h) * 1.1 > a * 0.7 + 0.2;
    }, (x, z, h, a, b, c) => { const ds = h > 26 + a * 14 ? C.nui : C.thap; trongCay(ds[Math.floor(Math.max(0, Math.min(0.999, 0.5 + cum(z * 0.7 + 90, x * 0.7) * 0.75 + (b - 0.5) * 0.6)) * ds.length)], x, z, h, a, b, c); });
    if (id !== "hiem" && id !== "tuyet") rai(300 * nhieu, (x, z, h) => h > 1 && h < 3.4 && trong(x, z, 6), (x, z, h, a, b, c) => trongCay(b < 0.7 ? "co1" : "co2", x, z, h, a, b, c));
    rai(1500 * nhieu, (x, z, h) => h > 1.8 && h < ngon && trong(x, z, 5) && slopeAt(x, z) < 1.3 && !(info.fields && ruong(x, z)[1] > 5), (x, z, h, a, b, c) => them(C.bui[Math.floor(b * C.bui.length)], { x, y: h - 0.05, z, s: 0.95 + c * 0.8, ry: a * 6.28, mau: mauCay(c, a) }, { xa: 170 }));
    rai(2600 * nhieu * Math.min(1, C.co.day * 1.5), (x, z, h) => h > 1.6 && h < ngon && trong(x, z, 4) && slopeAt(x, z) < 0.7, (x, z, h, a, b, c) => them("cocao", { x, y: h - 0.04, z, s: 0.85 + c * 0.6, ry: a * 6.28, mau: new T.Color(C.co.mau) }, { xa: 95, bong: false }));
    rai(60 * nhieu, (x, z, h) => h > 4 && trong(x, z, 9) && slopeAt(x, z) < 0.3 && cum(x, z) > 0.1, (x, z, h, a, b, c) => them("caydo", { x, y: h - 0.08, z, s: 0.55 + c * 0.35, ry: b * 6.28 }, { xa: 130 }));

    // Đá: dùng chung ảnh với vách núi nên rêu, cát, tuyết phủ lên mặt trên.
    const lop = D.napDat(kho, C.lop), dinhTuyet = info.snow, vatDa = (C.vatDa ??= D.vatDat(kho, lop, { tang: true, da: 0.35, mau: C.mau, phuTren: 1, dinhTuyet })), vatDat = (C.vatDat ??= D.vatDat(kho, lop, { mau: C.mau, da: 0.1, dinhTuyet, boNuoc: true }));
    const da = [1, 2, 3].map((i) => ({ ten: "da" + i, hinh: D.daTang(kho, i), vat: vatDa, xa: "gon", ds: [] })), daNho = [1, 2, 3].map((i) => ({ ten: "sỏi" + i, hinh: [da[i - 1].hinh[1]], vat: vatDa, xa: 70, bong: false, ds: [] }));
    rai((info.snow ? 700 : 420) * nhieu, (x, z, h, a) => h > 0.4 && trong(x, z, 7) && (h < 2 ? a < 0.4 : slopeAt(x, z) > a * 0.5), (x, z, h, a, b, c) => { const s = 0.7 + a * a * 2.6; da[Math.floor(b * 3)].ds.push({ x, y: h + 0.25 * s, z, s: 1.45 * s, sy: 1.45 * s * (0.8 + c * 0.35), ry: c * 6.28 }); });
    rai(900 * nhieu, (x, z, h) => h > 0.3 && canCu(x, z) > 60, (x, z, h, a, b, c) => daNho[Math.floor(b * 3)].ds.push({ x, y: h, z, s: 0.1 + a * a * 0.4, ry: c * 6.28 }));

    // Mặt đất: lá mục dưới tán rừng (đồng bằng: ruộng cày), cát ở bờ biển, đường và sân căn cứ, vách đá tự hiện ở chỗ dốc.
    const size = 1900, segs = muc.gan ? 480 : 250, tan = D.phu(segs + 1, size, bongCay, 9);
    const land = D.luoiDat(kho, size, segs, S.height, (x, z, h, doc, i) => {
      const [ma, bo] = info.fields ? ruong(x, z) : [0, 0], cay = info.fields && ma > 0.55 && h > 2.2 ? D.smooth(1.5, 4, bo) * (ma > 0.8 ? 1 : 0.55) : 0;
      return [Math.max(cay, Math.min(1, tan[i] * (info.fields ? 0.6 : 1.4))) * D.smooth(2, 4, h), Math.max(1 - D.smooth(1.5, 2.9, h), (1 - D.smooth(2.4, 4.6, duong(x, z))) * 0.95, (1 - D.smooth(58, 88, canCu(x, z))) * Math.max(0.25, Math.min(1, 0.72 + cum(x * 3.1, z * 3.1) * 0.7))), D.smooth(46, 84, h) * 0.45];
    }, bongCay, -14);
    const dat = new T.Mesh(land.g, vatDat); dat.receiveShadow = true;
    bien = D.nuoc(kho, land);
    mapGroup.add(dat, bien, D.nuiXa(kho, vatDat, 1180, { dao: 170, dong: 110, doi: 140, hiem: 210, cat: 120, tuyet: 260 }[id], 2.6, true));
    rung = D.rung(kho, mapGroup, [...loai.values(), ...da, ...daNho]);
    coXanh = D.co(kho, mapGroup, land, (i) => (land.H[i] > 1.9 ? D.smooth(0.74, 0.88, land.g.attributes.normal.getY(i)) * C.co.day * Math.max(0, 1 - land.W[i * 4 + 1] * 1.7) * (1 - land.W[i * 4] * 0.85) : 0), { ...C.co, to: 1.1, xa: 1.45 });
    apGiam();
    scene.add(mapGroup);
    // dựng sẵn chương trình vẽ (cả vật liệu cháy đen), khỏi khựng lúc bắn phát đầu
    const thu = banSao("tank_tg0", () => hinh.dung("tank_tg", 0)); D.chay(kho, thu); scene.add(thu); hk.dung(scene, camera); scene.remove(thu);
    // Ảnh nền bản đồ nhỏ: tô màu theo độ cao.
    const ctx = mapBg.getContext("2d"), img = ctx.createImageData(180, 112), sx = 180 / (S.SIZE.w + 160), sz = 112 / (S.SIZE.d + 100);
    for (let py = 0; py < 112; py++) for (let px = 0; px < 180; px++) {
      const h = S.height((px - 90) / sx, (py - 56) / sz), o = (py * 180 + px) * 4;
      const rgb = h < 0 ? [38, 90, 120] : h < 1.6 ? [206, 190, 146] : h > 45 ? [132, 126, 112] : info.nho ? info.nho.map((v) => v - 22 + h * 0.9) : [78 + h, 112 - h * 0.6, 58];
      img.data.set([...rgb, 255], o);
    }
    ctx.putImageData(img, 0, 0);
  }
  // Cây đổ: xe tăng húc hoặc nổ gần thì cây ngã theo hướng bị đẩy (chỉ để nhìn, không chặn đường, không chặn đạn).
  function quatCay(x, z, r, dx, dz) {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of cayO.get(oCay(x + i * 8, z + j * 8)) || []) {
      if (c.a !== undefined || Math.hypot(c.x - x, c.z - z) > r) continue;
      const l = Math.hypot(dx, dz), ux = l ? dx / l : c.x - x, uz = l ? dz / l : c.z - z;
      c.a = 0.02; c.v = 0.5; nga.push({ c, dx: ux + (Math.random() - 0.5) * 0.5, dz: uz + (Math.random() - 0.5) * 0.5 });
    }
  }
  function sapNha(o) { // nhà bị xe húc hoặc trúng đạn to: sập thành đống đổ nát
    if (o.sap) return;
    o.sap = true;
    D.chay(kho, o.g); o.g.scale.y = 0.32; o.g.rotation.z = (Math.random() - 0.5) * 0.12;
    for (let k = 0; k < 8; k++) puff(V(o.x + (Math.random() - 0.5) * 8, o.g.position.y + 1 + Math.random() * 2, o.z + (Math.random() - 0.5) * 8), 2.4 + Math.random() * 1.6, 0x9a8f7e, 1.6 + Math.random() * 1.4, 1.5);
    phat("noNho", { p: o.g.position, toc: 0.7 });
  }

  // ---------- Mô hình phương tiện ----------
  const TEAM = [0x2f78d6, 0xcf3b31], TEAM_NAME = ["Xanh", "Đỏ"];
  const NONG0 = { tank_pk: 0.5, arty_tl: 0.42, arty_lp: 0.45 }; // góc ngẩng nòng lúc chưa bắn
  function build(type, team, son) { // son: màu sơn người lái chọn trong hồ sơ
    const g = banSao(type + team + (son?.ma || ""), () => hinh.dung(type, team, son)), luoi = [];
    g.traverse((o) => { if (o.name === "gan" || o.name === "gon") luoi.push(o); });
    return { g, turret: g.getObjectByName("thap"), gun: g.getObjectByName("nong"), rotor: g.getObjectByName("quat"), props: g.children.filter((o) => o.name === "chong"), luoi, gunP: NONG0[type] || 0, gunA: NONG0[type] || 0, giat: 0 };
  }
  // Gần thì vẽ bản chi tiết, xa vẽ bản gọn.
  const XA_GAN = { cao: 110, vua: 65, nhe: 0 };
  function chonBan(luoi, p) { const gan = p.distanceTo(camera.position) * (camera.fov / 62) < XA_GAN[muc.ten]; for (const o of luoi) o.visible = (o.name === "gan") === gan; }

  // ---------- Thực thể ----------
  const BODY = { tank_nhe: [3.4, 1.4, 2.25, 5.5], tank: [3.9, 1.6, 2.5, 6.5], tank_nang: [4.6, 1.9, 2.9, 7.8], tank_td: [4.3, 1.5, 2.5, 8.2], tank_pk: [3.8, 1.6, 3.4, 3.6], tank_tg: [3.6, 1.4, 2.45, 4.2], arty_tl: [3.8, 1.5, 3.7, 0.4], xe_lop: [3.6, 1.5, 2.75, 4.4], tank_ten: [3.5, 1.5, 3.6, 1.2], tank_doi: [4.4, 1.7, 2.75, 7], arty_lp: [3.9, 1.7, 3.1, 5.6], plane_ht: [4.5, 0, 0], plane_pl: [5, 0, 0], heli_ts: [4.2, 0, 0], heli: [5.5, 0, 0], plane_tk: [5, 0, 0], plane: [5, 0, 0], plane_ck: [5.5, 0, 0], plane_no: [8.5, 0, 0], tower: [5, 4, 7.95, 5.4], hq: [14, 5, 0] }; // [bán kính trúng, tâm cao, nòng cao, nòng dài]
  const isAir = (t) => U[t].loai === "bay", isGround = (t) => U[t].loai === "dat", isBuilding = (t) => U[t].loai === "nha";
  let ents = [], shots = [], me = null, pick = "tank", level = 1, playing = false, world = false, over = null, kills = 0, waveT = 0, wave = 0, respawnAt = 0, now = 0, nextId = 1, gen = 0, myTeam = 0;
  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
  const fwd = (yaw, pitch = 0) => V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const clamp = (v, a) => Math.max(-a, Math.min(a, v));
  const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ground = (x, z) => Math.max(S.height(x, z), 0);

  function spawn(type, team, x, z, opt = {}) {
    const goc = opt.tb ? window.ChienDich.doXe(U[type], opt.tb) : U[type], kim = opt.kim || 1, dau = (w) => w && { ...w, dmg: w.dmg * kim }, u = kim > 1 ? { ...goc, hp: Math.round(goc.hp * kim), weapon: dau(goc.weapon), alt: dau(goc.alt) } : goc, m = build(type, team, opt.son), passes = S.map().passes, face = team ? Math.PI / 2 : -Math.PI / 2;
    const e = { id: opt.id ?? nextId++, type, u, team, // u: thông số riêng của xe này (đã tính trang bị)
      ai: opt.ai ?? true, owner: opt.owner ?? -1, sonMa: opt.son?.ma ?? 0, hp: u.hp, max: u.hp, yaw: face, pitch: 0, roll: 0,
      speed: u.speed, cd: Math.random(), cd2: 0, pos: V(x, 0, z), vel: V(), ...m, aimYaw: face, climb: 0, stuck: 0, detourT: 0, seeT: 0, see: false, smokeT: 0, dustT: 0, trackT: 0, jamT: 0, burnT: 0,
      pass: passes[Math.floor(Math.random() * passes.length)] };
    e.pos.y = isAir(type) ? 95 : S.height(x, z);
    scene.add(e.g);
    ents.push(e);
    return e;
  }
  const baseX = (team) => (team ? S.BASE_X : -S.BASE_X);
  const toward = (team) => (team ? -1 : 1); // hướng tiến của phe theo trục x
  function spawnPoint(type, team) {
    if (mode === "giu" && team) { // địch vây căn cứ: hiện ra cách vài trăm mét, chỗ đất thoải, xa người chơi
      if (isAir(type)) return [150, (Math.random() - 0.5) * 400];
      const thu = () => [-S.BASE_X + 370 + Math.random() * 140, (Math.random() - 0.5) * 460], thoai = (x, z) => [[6, 0], [-6, 0], [0, 6], [0, -6]].every(([a, b]) => Math.abs(S.height(x + a, z + b) - S.height(x, z)) < 3);
      let p = thu();
      for (let i = 0; i < 40 && !(S.height(...p) > 2 && S.height(...p) < 40 && thoai(...p) && !ents.some((o) => !o.dead && !o.ai && Math.hypot(o.pos.x - p[0], o.pos.z - p[1]) < 140)); i++) p = thu();
      return p;
    }
    const bx = baseX(team);
    if (isAir(type)) return [bx - toward(team) * 60, (Math.random() - 0.5) * 120];
    for (let i = 0; i < 20; i++) {
      const x = bx + toward(team) * (30 + Math.random() * 35), z = S.BASE_Z + (Math.random() - 0.5) * 110;
      if (S.height(x, z) > 2 && !ents.some((o) => isBuilding(o.type) && Math.hypot(o.pos.x - x, o.pos.z - z) < BODY[o.type][0] + 5)) return [x, z];
    }
    return [bx + toward(team) * 60, S.BASE_Z];
  }
  const hq = (team) => ents.find((e) => e.type === "hq" && e.team === team);
  // Chủ phòng có thể mở trận kế trước khi máy khách chạy xong hoạt cảnh.
  let henChon, henDem, henKet;
  function huyHoiSinh() {
    clearTimeout(henChon); clearTimeout(henDem);
    respawnAt = 0;
  }
  function clearWorld() {
    huyHoiSinh(); clearTimeout(henKet);
    for (const e of ents) scene.remove(e.g);
    for (const w of wrecks) boXac(w);
    for (const f of rois) scene.remove(f.g);
    rois = []; bays = []; mans = []; huong = []; tias = []; haCuoi = null; bans = trungs = 0;
    for (const f of flags) scene.remove(f.g);
    wrecks = []; debris = []; flags = [];
    for (const s of shots) scene.remove(s.m);
    fx?.clear();
    ents = []; shots = []; me = null;
  }
  function setup() {
    clearWorld();
    gio = $("gio").value; thoiTiet = $("tt").value; gioTran = S.taoGio(Math.random, thoiTiet); batDau = now;
    buildMap($("ban-do").value);
    kills = 0; kkLai(); if (net) for (const q of net.peers.values()) q.ha = q.kk = q.chet = 0; wave = 0; waveT = 3; over = null; world = true; gen++; donTrung();
    mode = $("che-do").value; chet = 0; hon = mode === "hon" ? { diem: [0, 0], het: S.HON.giay } : null;
    if (hon) say(`Hỗn chiến: phe nào hạ đủ ${S.HON.diem} xe, máy bay trước là thắng.`);
    if (CD.man && !net) say("Sao phụ: " + CD.dichRa());
    if (mode === "co") makeFlags();
    if (mode === "giu") for (const l of ["tank", "tank_nhe", "tank_pk"]) spawn(l, 0, ...spawnPoint(l, 0));
    for (const team of mode === "giu" ? [0] : [0, 1]) {
      const bx = baseX(team), t = toward(team);
      spawn("hq", team, bx - t * 10, S.BASE_Z);
      spawn("tower", team, bx + t * 45, S.BASE_Z - 40);
      spawn("tower", team, bx + t * 45, S.BASE_Z + 40);
      spawn("tower", team, bx - t * 20, S.BASE_Z - 55);
      spawn("tower", team, bx - t * 20, S.BASE_Z + 55);
    }
  }

  // ---------- Âm thanh (../tieng.js tự tổng hợp) ----------
  const nen = { gio: Tieng.vong("gio", { nen: true }), mua: Tieng.vong("mua", { nen: true }), de: Tieng.vong("de", { nen: true }), lua: Tieng.vong("lua", { p: V() }) };
  const MAY = ["tang", "canh", "truc", "phanLuc"], mayMinh = {}, mayNgoai = {}, xichMinh = Tieng.vong("xich"); // động cơ xe mình và chiếc gần nhất của từng loại máy
  for (const m of MAY) { mayMinh[m] = Tieng.vong(m); mayNgoai[m] = Tieng.vong(m, { p: V() }); }
  const loaiMay = (e) => (U[e.type].heli ? "truc" : !isAir(e.type) ? "tang" : e.props.length ? "canh" : "phanLuc");
  function moTieng() {
    if (Tieng.mo({ nhe: muc.ten === "nhe" })) Tieng.chuan(["phao", "lienThanh", "no", "noTo", "noNho", "trungGiap", "khoi", "tang", "xich", "canh", "phanLuc", "truc", "gio", "trungSat", "ha", "tich", "thaoBang", "lapBang"]);
  }
  let nenT = 0;
  function tiengNen(dt) {
    Tieng.nghe(camera);
    if ((nenT -= dt) > 0) return;
    nenT = 0.12;
    const s = Math.hypot(gioNow[0], gioNow[1]), minh = me && playing && !me.dead ? me : null, sp = minh ? Math.min(1, minh.vel.length() / (minh.u.vmax || minh.u.speed)) : 0;
    nen.gio.to(0.12 + s * 0.035 + (minh && isAir(minh.type) ? sp * 0.4 : 0)); nen.mua.to(thoiTiet === "mua" ? 0.55 : 0); nen.de.to(gio === "dem" && thoiTiet !== "mua" && minh && !isAir(minh.type) ? 0.12 : 0);
    const cua = minh && loaiMay(minh), ga = minh && isAir(minh.type) ? sp : minh ? Math.max(Math.abs(minh.ga || 0), sp) : 0;
    for (const m of MAY) {
      mayMinh[m].to(m === cua ? { tang: 0.3 + ga * 0.25, canh: 0.4, truc: 0.5, phanLuc: 0.4 }[m] : 0).toc(m === "truc" ? 0.95 + ga * 0.15 : 0.72 + ga * (m === "tang" ? 0.75 : 0.6));
      let gan = null, bd = 420 ** 2;
      for (const e of ents) if (e !== minh && !e.dead && !isBuilding(e.type) && loaiMay(e) === m) { const d = e.pos.distanceToSquared(camera.position); if (d < bd) { bd = d; gan = e; } }
      mayNgoai[m].to(gan ? 0.75 : 0); if (gan) mayNgoai[m].dat(gan.pos).toc(0.85 + (gan.vel.length() / (U[gan.type].vmax || U[gan.type].speed)) * 0.4);
    }
    xichMinh.to(cua === "tang" ? sp * 0.4 : 0).toc(0.6 + sp * 0.8);
    let w = null, wd = 90 ** 2; for (const x of wrecks) { const d = x.pos.distanceToSquared(camera.position); if (x.t > 60 && d < wd) { wd = d; w = x; } }
    nen.lua.to(w ? 0.8 : 0); if (w) nen.lua.dat(w.pos);
  }

  // ---------- Hiệu ứng ----------
  const puff = (...a) => fx.add(...a), lech = (p, r, y = 0) => p.clone().add(V((Math.random() - 0.5) * r, y + Math.random() * r * 0.15, (Math.random() - 0.5) * r));
  function boom(p, r, water) {
    const it = hi ? 1 : 0.5;
    if (water) { // cột nước
      for (let k = 0; k < 9 * it; k++) puff(lech(p, r * 0.5, r * 0.15 * k), r * (0.2 + Math.random() * 0.16), 0xe8f2f6, 0.8 + Math.random() * 0.8, 10 + Math.random() * 6);
      for (let k = 0; k < 8 * it; k++) { const a = k * 0.8 + Math.random(); puff(p.clone().add(V(Math.cos(a) * r * 0.5, 0.3, Math.sin(a) * r * 0.5)), r * 0.2, 0xd9e8ee, 0.9, 1); }
      return phat("noNho", { p, toc: 0.8 });
    }
    for (let k = 0; k < 7 * it; k++) puff(lech(p, r * 0.6, 0.8), r * (0.26 + Math.random() * 0.22), k % 2 ? 0xffb13a : 0xff8a2a, 0.3 + Math.random() * 0.35, 5);
    puff(p.clone().setY(p.y + 1), r * 0.7, 0xfff0a0, 0.16);
    for (let k = 0; k < 9 * it; k++) puff(lech(p, r * 0.9, 1), r * (0.3 + Math.random() * 0.2), k % 3 ? 0x3d3a36 : 0x5c554a, 1.8 + Math.random() * 2, 3 + Math.random() * 5); // khói đen cuộn
    toe(p, Math.round((6 + r * 1.6) * it), 9 + r * 1.6);
    const sat = p.y - ground(p.x, p.z) < r * 0.8;
    if (sat) {
      for (let k = 0; k < 10 * it; k++) { const a = k * 0.63 + Math.random() * 0.5; puff(p.clone().add(V(Math.cos(a) * r * 0.7, 0.3, Math.sin(a) * r * 0.7)), r * 0.28, 0x9c8a6c, 0.9 + Math.random() * 0.9, 0.8); } // bụi đất hất ngang
      for (let k = 0; k < 4 * it; k++) puff(p.clone().setY(p.y + r * (0.3 + k * 0.32)), r * (0.24 - k * 0.03), 0x6d5f4a, 0.8 + k * 0.12, 7 + k * 3); // cột đất
      if (S.height(p.x, p.z) > 0.6) vet.them(V(p.x, S.height(p.x, p.z) + 0.05, p.z), -(S.height(p.x + 1, p.z) - S.height(p.x - 1, p.z)) / 2, 1, -(S.height(p.x, p.z + 1) - S.height(p.x, p.z - 1)) / 2, r * 1.5);
    }
    rungMan = Math.max(rungMan, lim(1 - p.distanceTo(camera.position) / (r * 14), 0, 1) * Math.min(1, r / 14) * 0.05);
    loe(p.clone().setY(p.y + 3), r * 90, 0.35);
    if (p.y - ground(p.x, p.z) < r) { quatCay(p.x, p.z, r * 0.8, 0, 0); if (r >= 4) for (const o of nhaCua) if (Math.hypot(o.x - p.x, o.z - p.z) < o.r + r * 0.4) sapNha(o); }
    phat(r >= 12 ? "noTo" : r >= 5.5 ? "no" : "noNho", { p });
  }
  // Tia lửa bắn toé: vệt sáng rơi theo trọng lực.
  const TIA = 160, tiaMesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0, -0.5), new T.MeshBasicMaterial({ color: new T.Color(8, 3.6, 0.9), fog: false }), TIA);
  tiaMesh.count = 0; tiaMesh.frustumCulled = false; scene.add(tiaMesh);
  let tias = [], rungMan = 0; // rungMan: màn hình rung
  const mt = new T.Matrix4(), qt = new T.Quaternion(), vt = V(), dt3 = V(), Z1 = V(0, 0, 1);
  function toe(p, n, manh, d) { for (let i = 0; i < n && tias.length < TIA; i++) { const v = V(Math.random() - 0.5, Math.random() * 0.7 + 0.1, Math.random() - 0.5); if (d) v.multiplyScalar(0.8).add(d); tias.push({ p: p.clone(), v: v.normalize().multiplyScalar(manh * (0.5 + Math.random())), t: 0.35 + Math.random() * 0.6 }); } }
  function stepTia(dt) {
    let n = 0;
    for (const s of tias) {
      s.t -= dt; s.v.y -= S.G * 1.4 * dt; s.p.addScaledVector(s.v, dt);
      if (s.t <= 0 || s.p.y < ground(s.p.x, s.p.z)) { s.t = 0; continue; }
      const day = Math.max(0.035, s.p.distanceTo(camera.position) * 0.0012) * Math.min(1, s.t * 4);
      tiaMesh.setMatrixAt(n++, mt.compose(s.p, qt.setFromUnitVectors(Z1, dt3.copy(s.v).normalize()), vt.set(day, day, s.v.length() * 0.035 + 0.1)));
    }
    tias = tias.filter((s) => s.t > 0); tiaMesh.count = n; if (n) tiaMesh.instanceMatrix.needsUpdate = true;
  }
  // Dấu xích in trên đất: mỗi quãng 1 m một cặp ô, cũ nhất bị thay trước.
  const vetXich = (() => {
    const max = 1400, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 32; c.height = 64;
    for (let i = 0; i < 6; i++) { x.fillStyle = "rgba(38,30,20,.75)"; x.fillRect(2, i * 10.67 + 1, 28, 6); } x.fillStyle = "rgba(48,38,26,.4)"; x.fillRect(1, 0, 30, 64);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), max), X = V(), Y = V(), F3 = V(), to = V();
    m.count = 0; m.frustumCulled = false; m.receiveShadow = true; scene.add(m);
    let i = 0;
    return {
      them(px, pz, yaw, rong) {
        Y.set(-(S.height(px + 1, pz) - S.height(px - 1, pz)) / 2, 1, -(S.height(px, pz + 1) - S.height(px, pz - 1)) / 2).normalize();
        F3.set(Math.sin(yaw), 0, Math.cos(yaw)); X.crossVectors(Y, F3).normalize(); F3.crossVectors(X, Y);
        m.setMatrixAt(i, mt.makeBasis(X, Y, F3).scale(to.set(rong, 1, 1.12)).setPosition(px, S.height(px, pz) + 0.07, pz));
        i = (i + 1) % max; m.count = Math.min(max, m.count + 1); m.instanceMatrix.needsUpdate = true;
      },
      don() { m.count = i = 0; },
    };
  })();
  const shotGeo = new T.SphereGeometry(0.22, 8, 6), bombGeo = new T.CylinderGeometry(0.35, 0.2, 2.2, 10).rotateX(Math.PI / 2), sang = (r, g, b) => { const m = new T.MeshBasicMaterial(); m.color.setRGB(r, g, b); return m; };
  const SHOT_MAT = { gun: sang(7, 3.6, 1), shell: sang(6, 4.4, 2), rocket: sang(8, 3, 0.7), bomb: new T.MeshStandardMaterial({ color: 0x3b4036, roughness: 0.6 }) };
  const KINDS = ["gun", "shell", "rocket", "bomb"];

  // ---------- Bắn ----------
  function muzzle(e) {
    const b = BODY[e.type];
    if (isAir(e.type)) return e.pos.clone().add(fwd(e.yaw, e.pitch).multiplyScalar(e.type === "plane_no" ? 9 : 6)).add(V(0, -0.6, 0));
    return e.pos.clone().add(V(0, b[2], 0)).add(fwd(e.aimYaw).multiplyScalar(b[3]));
  }
  const myId = () => (net ? net.id : 0);
  // ownerEnt: xe bắn ra viên đạn. visual: khách chỉ vẽ, máu do chủ phòng tính.
  let bans = 0, trungs = 0, lacT = 0; // số phát đã bắn, số phát trúng của mình
  function addShot(p, v, w, team, ownerEnt, visual) {
    const tough = net ? 0.85 : team !== myTeam ? [0.6, 0.8, 0.9][level] : 1; // đạn của quân máy yếu hơn ở mức dễ
    const s = { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, g: w.g, cg: S.chiuGio(w), kind: w.kind, ap: w.ap, dmg: w.dmg * (ownerEnt?.ai ? tough : 1), r: w.r, team, owner: ownerEnt, visual, life: w.kind === "gun" ? 1.4 : 30, trail: 0 };
    s.m = new T.Mesh(w.kind === "bomb" ? bombGeo : shotGeo, SHOT_MAT[w.kind]);
    if (w.kind === "gun") s.m.scale.set(0.3, 0.3, 9);
    if (w.kind === "shell") s.m.scale.set(0.8, 0.8, 5);
    if (w.kind === "rocket") s.m.scale.set(1, 1, 4);
    s.m.position.copy(p);
    scene.add(s.m);
    shots.push(s);
    if (ownerEnt?.gun) { ownerEnt.gunP = Math.atan2(v.y, Math.hypot(v.x, v.z)); if (w.kind === "shell") { ownerEnt.giat = 1; ownerEnt.lacV = -Math.min(1.1, 0.35 + w.dmg * 0.008); } }
    if (w.kind === "shell") { // lửa đầu nòng, khói và bụi đất bị thổi tung
      const d = v.clone().normalize();
      for (let k = 0; k < 4; k++) puff(p.clone().addScaledVector(d, k * 0.9), 1.1 - k * 0.18, k ? 0xff9a3a : 0xfff0a0, 0.1 + k * 0.03);
      for (let k = 0; k < (hi ? 6 : 3); k++) puff(lech(p, 1.4).addScaledVector(d, 1 + k * 0.7), 0.9 + Math.random() * 0.6, 0xb9b4aa, 0.8 + Math.random() * 0.8, 1.2);
      if (hi && p.y - ground(p.x, p.z) < 4) for (let k = 0; k < 4; k++) puff(lech(p, 5).setY(ground(p.x, p.z) + 0.4), 1.3, 0xa89878, 0.7 + Math.random() * 0.4, 0.5);
      toe(p, hi ? 5 : 2, 22, d.multiplyScalar(1.6));
      loe(p, 220, 0.12);
    } else if (w.kind === "gun" && (ownerEnt === me || Math.random() < 0.5)) puff(p, 0.5, 0xffc860, 0.05);
    { const o = ownerEnt === me && me ? {} : { p }; // tiếng của mình phát thẳng vào tai
      if (w.kind === "gun") phat("lienThanh", { ...o, to: w.ap ? 0.9 : 0.55, toc: w.ap ? 0.8 : 1.15 });
      else if (w.kind === "shell") phat("phao", { ...o, toc: w.dmg > 70 ? 0.82 : w.dmg < 30 ? 1.15 : 1 });
      else if (w.kind === "rocket") { phat("noNho", { ...o, to: 0.6, toc: 1.4 }); phat("khoi", { ...o, toc: 1.5 }); }
      else phat("lapBang", { ...o, toc: 0.7 }); }
    if (ownerEnt === me && me) { if (w.kind !== "bomb") bans++; rungMan = Math.max(rungMan, w.kind === "shell" ? 0.006 + w.dmg * 0.00012 : w.kind === "gun" ? 0.0012 : 0.004); if (w.kind !== "gun" || now > lacT) { cd.lac(w.kind === "gun" ? 10 : 35); lacT = now + 0.12; } }
    if (net?.host && !visual) newShots.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), +v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1), KINDS.indexOf(w.kind), team, ownerEnt?.owner ?? -1, w.cau ? w.g : 0]);
    return s;
  }
  function fire(e, w, vel) {
    if (w.salvo && !e.salvoing) e.salvoQ = { n: w.salvo - 1, vel: vel.clone(), w, t: 0.2 }; // phóng loạt: các quả sau bắn nối tiếp trong step
    const p = muzzle(e);
    addShot(p, vel, w, e.team, e, !!net && !net.host);
    if (e === me && net && !net.host) netSend({ t: "fire", w: w === e.u.alt ? 1 : 0, p: p.toArray().map((n) => +n.toFixed(2)), v: vel.toArray().map((n) => +n.toFixed(2)) });
  }
  // Vận tốc đầu đạn để rơi đúng điểm P (đạn có trọng lực), hoặc bay thẳng (súng máy).
  function velTo(from, P, w) {
    const dx = P.x - from.x, dz = P.z - from.z, d = Math.hypot(dx, dz) || 1;
    if (!w.g) return P.clone().sub(from).normalize().multiplyScalar(w.v);
    const a = S.aimAngle(d, P.y - from.y, w.v, w.g, !!w.cau);
    return V((dx / d) * Math.cos(a) * w.v, Math.sin(a) * w.v, (dz / d) * Math.cos(a) * w.v);
  }
  const ERR = [0.07, 0.05, 0.042];
  function aiShoot(e, t, w) {
    const from = muzzle(e), tp = t.pos.clone().add(V(0, BODY[t.type][1], 0));
    const bayMat = (p) => (w.cau ? (2 * velTo(from, p, w).y) / w.g : p.distanceTo(from) / (w.v * 0.93)); // cầu vồng bay lâu hơn nhiều so với bắn thẳng
    tp.add(t.vel.clone().multiplyScalar(bayMat(tp)));
    const err = (e === me ? 0.012 : net ? 0.045 : e.team !== myTeam ? ERR[level] : 0.04) * (isAir(t.type) ? 0.5 : 1) * (e.at ? 0.6 : 1), d = from.distanceTo(tp);
    tp.x += (Math.random() - 0.5) * err * d; tp.z += (Math.random() - 0.5) * err * d; tp.y += (Math.random() - 0.5) * err * d * 0.5;
    const bay = bayMat(tp), bu = 0.5 * S.chiuGio(w) * bay * bay; // bù gió như pháo thủ thật
    tp.x -= gioNow[0] * bu; tp.z -= gioNow[1] * bu;
    fire(e, w, velTo(from, tp, w));
  }

  let hinted = false;
  function damage(e, n, by) {
    if (e.dead || over !== null || (hon && isBuilding(e.type)) || (e === me && MIS.bat("batTu"))) return;
    if (by && by === me && MIS.bat("mot")) n = Math.max(n, 1) * 50;
    // Hỗn chiến: công trình chỉ để giữ chỗ hồi sinh, không phá được
    if (e.type === "hq" && by) {
      const towers = ents.filter((o) => o.type === "tower" && o.team === e.team && !o.dead).length;
      n *= S.hqMult(towers, wave);
      if (by === me && towers && !hinted) { hinted = true; say("Sở chỉ huy còn tháp pháo che chắn, phá tháp trước!"); }
    }
    e.hp -= n;
    if (e === me && n >= 2) { flashHurt(); if (by?.pos) huong.push({ x: by.pos.x, z: by.pos.z, t: 1.5 }); }
    if (e.hp <= 0) kill(e, by);
  }
  let huong = [], trungT = 0, trungHa = false, haCuoi = null, lienT = -99, lienN = 0; // hướng bị bắn, dấu trúng đích, chữ báo hạ địch
  function trungDich(ha) { trungT = 0.3; trungHa = ha; if (!ha) phat("tich", { to: 0.5 }); }
  function flashHurt() { if (now > lacT) { cd.lac(50); lacT = now + 0.2; } rungMan = Math.max(rungMan, 0.012); document.body.classList.remove("dau"); void document.body.offsetWidth; document.body.classList.add("dau"); }
  function kill(e, by) {
    e.dead = true;
    scene.remove(e.g);
    const r = e.type === "hq" ? 28 : e.type === "tower" ? 14 : isAir(e.type) && e.pos.y - ground(e.pos.x, e.pos.z) > 6 ? 5 : e.type === "plane_no" ? 14 : 9; // trúng trên trời thì nổ nhỏ, rơi chạm đất mới nổ to
    boom(e.pos.clone().add(V(0, 2, 0)), r, false);
    shrapnel(e.pos.clone().add(V(0, 2, 0)), isBuilding(e.type) ? 16 : 9, isBuilding(e.type) ? 1.6 : 0.7);
    makeWreck(e);
    const killer = by?.owner ?? -1, ban = net?.host && net.peers.get(killer); if (ban && ban.team !== e.team) ban.ha = (ban.ha || 0) + 1;
    const chuXe = net?.host && net.peers.get(e.owner); if (chuXe) chuXe.chet = (chuXe.chet || 0) + 1;
    if (net?.host) events.push(["kill", TYPES.indexOf(e.type), e.team, killer, +e.pos.x.toFixed(1), +e.pos.y.toFixed(1), +e.pos.z.toFixed(1), r]);
    announceKill(e.type, e.team, killer);
    if (e.at && killer === myId() && haCuoi) { kk.co = Math.min(2, kk.co + 1); haCuoi.phu = "Át chủ bài! Thêm 1 lượt không kích"; }
    if (e === me) meDown();
    if (hon) hon.diem[1 - e.team]++;
    if (e.type === "hq") end(1 - e.team);
  }
  function announceKill(type, team, killer) {
    const who = U[type].ten + " " + TEAM_NAME[team];
    if (killer === myId() && team !== myTeam) { kills++; kkThem(); lienN = now - lienT < 9 ? lienN + 1 : 1; lienT = now; haCuoi = { chu: "Hạ " + U[type].ten, phu: lienN > 1 ? `Liên tiếp ×${lienN}` : "", t: 2.2 }; trungDich(true); phat("ha", { to: 0.8 }); cd.lac(60); say("Bạn hạ " + who + "!"); }
    else if (isBuilding(type)) say(who + " bị phá!");
    else if (killer >= 0 && net) say(mic.ten(killer) + " hạ " + who);
  }
  function meDown() {
    chet++; say("Bạn bị hạ. Chọn lại phương tiện…");
    huyHoiSinh();
    respawnAt = performance.now() / 1000 + 3;
    me = null;
    henChon = setTimeout(() => over === null && world && !me && openPick(true), 900);
  }
  // Máy quay trúng đạn. c: [loại xe, phe, chỗ trúng so với xe (trước, phải, cao), hướng đạn (trước, phải, lên), sát thương]
  function soiTrung(c, zone, ha) {
    if (!cd.soi || !nums(c, 9) || !S.HULL[TYPES[c[0]]]) return;
    const [type, team, f, r, y, vf, vr, vy, dmg] = c;
    soi.bat({ type: TYPES[type], team: team ? 1 : 0, f, r, y, vf, vr, vy, dmg, zone, kill: ha });
  }
  // Báo chỗ trúng cho người bắn và người bị bắn.
  function announceHit(targetOwner, shooterOwner, zone, kill, bad) {
    if (!zone) return;
    if (shooterOwner === myId()) trungDich(kill);
    if (shooterOwner === myId() && (bad || kill)) say(zone + (kill ? " — toang!" : ""));
    else if (targetOwner === myId() && me && (bad || kill)) say("Bạn bị " + zone.toLowerCase() + (kill ? " — toang!" : ""));
  }
  // Đạn trúng thẳng vào xe: xét chỗ trúng (giáp trước, hông, đuôi, tháp, xích, kho đạn, cánh, động cơ, phi công).
  function hitDirect(e, s) {
    if (isBuilding(e.type)) { if (s.owner === me && me) { trungs++; trungDich(false); } return damage(e, s.dmg, s.owner); }
    const dx = s.x - e.pos.x, dy = s.y - e.pos.y, dz = s.z - e.pos.z, sn = Math.sin(e.yaw), c = Math.cos(e.yaw);
    const f = -dx * sn - dz * c, r = dx * c - dz * sn, vf = -s.vx * sn - s.vz * c;
    const z = S.hitZone(e.type, s.ap ? "shell" : s.kind, f, r, dy, vf, Math.hypot(s.vx, s.vz), Math.random());
    if (z.eff === "xich") e.trackT = now + 6;
    if (z.eff === "thap") e.jamT = now + 5;
    if (z.eff === "chay") { e.burnT = now + 6; e.burnBy = s.owner; }
    const diem = V(s.x, s.y, s.z), van = V(s.vx, s.vy, s.vz).normalize(), vang = z.mult < 0.5 && !z.kill; // vang: đạn nảy khỏi giáp
    toe(diem, s.kind === "gun" ? 2 : 14, s.kind === "gun" ? 9 : 20, van.multiplyScalar(vang ? 0.3 : -0.9).setY(0.5));
    if (vang) { puff(diem, 0.6, 0xfff3c0, 0.15); if (s.kind !== "gun") phat("trungGiap", { p: diem, to: 1 }); }
    if (s.kind === "gun") phat("trungSat", { p: e === me ? null : diem, to: e === me ? 0.6 : 0.7 }); else if (e === me) phat("trungGiap", { to: 0.8, toc: 0.8 });
    if (s.owner === me && me && !isBuilding(e.type)) trungs++;
    if (z.kill && z.zone === "Trúng kho đạn") e.noKho = true;
    const bad = !!(z.eff || z.kill || (s.kind !== "gun" && (z.mult < 0.5 || z.mult > 1.2)));
    const shooter = s.owner?.owner ?? -1;
    const xem = shooter >= 0 && (s.kind !== "gun" || z.eff || z.kill) ? [TYPES.indexOf(e.type), e.team, f, r, dy, vf, s.vx * c - s.vz * sn, s.vy, s.dmg * z.mult].map((v) => +v.toFixed(1)) : 0;
    if (net?.host && (bad || z.kill || (shooter > 0 && s.kind !== "gun"))) events.push(["hit", e.owner, shooter, z.zone, z.kill ? 1 : 0, bad ? 1 : 0, xem]);
    if (xem && shooter === myId()) soiTrung(xem, z.zone, z.kill);
    announceHit(e.owner, shooter, z.zone, z.kill, bad);
    damage(e, z.kill ? 99999 : s.dmg * z.mult, s.owner);
  }
  function explode(s, direct, water) {
    const p = V(s.x, s.y, s.z);
    if (s.kind === "gun") { if (!direct) puff(p, 0.8, water ? 0xffffff : 0xc9b58a, 0.35); }
    else boom(p, Math.max(3.4, s.r * 0.8), water);
    if (s.visual) { if (direct && s.owner === me && me && s.kind === "gun") trungDich(false); return; }
    let mieng = !direct && s.owner === me && !!me; // mảnh nổ trúng địch cũng tính là một phát trúng
    for (const e of ents) {
      if (e.dead || e.team === s.team) continue;
      if (e === direct) { hitDirect(e, s); continue; }
      if (!s.r || isAir(e.type)) continue;
      const b = BODY[e.type], d = Math.hypot(e.pos.x - s.x, e.pos.y + b[1] - s.y, e.pos.z - s.z) - b[0];
      const n = S.blast(s.dmg, s.r, Math.max(0, d)) * (isGround(e.type) ? 0.7 : 1); // giáp xe đỡ bớt mảnh nổ
      if (n > 0) { if (mieng) { mieng = false; trungs++; trungDich(false); } damage(e, n, s.owner); }
    }
  }
  function stepShots(dt) {
    for (const s of shots) {
      s.life -= dt;
      const sub = s.kind === "gun" ? 3 : 1; // đạn nhanh: chia nhỏ bước để không xuyên qua mục tiêu
      let done = false;
      for (let k = 0; k < sub && !done; k++) {
        const landed = S.stepShot(s, dt / sub, gioNow);
        let hit = null;
        for (const e of ents) {
          if (e.dead || e.team === s.team) continue;
          const b = BODY[e.type], dx = e.pos.x - s.x, dy = e.pos.y + b[1] - s.y, dz = e.pos.z - s.z;
          if (dx * dx + dy * dy + dz * dz < b[0] * b[0]) { hit = e; break; }
        }
        if (hit || landed || s.life <= 0) {
          done = true;
          if (s.life > 0 || hit) explode(s, hit, !hit && S.height(s.x, s.z) < 0);
        }
      }
      if (done) { s.dead = true; scene.remove(s.m); continue; }
      if (s.kind === "rocket" && (s.trail -= dt) <= 0) { puff(V(s.x, s.y, s.z), 0.75, 0xc9c5bd, 1.1, 0.6); if (hi) puff(V(s.x, s.y, s.z), 0.35, 0xffb13a, 0.08); s.trail = 0.035; }
      s.m.position.set(s.x, s.y, s.z);
      s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
    }
    shots = shots.filter((s) => !s.dead);
  }

  // ---------- Màn khói, sửa xe ----------
  let mans = []; // đám khói che tầm nhìn: tâm p, bán kính r, còn t giây
  function toaKhoi(p) { mans.push({ p, r: 2, t: 15, c: 0 }); phat("khoi", { p }); }
  function phunKhoi(e) { // hai quả khói ra trước tháp pháo
    const f = fwd(e.aimYaw);
    for (const s of [-1, 1]) {
      const x = e.pos.x + f.x * 13 - f.z * s * 6, z = e.pos.z + f.z * 13 + f.x * s * 6, p = V(x, ground(x, z) + 2, z);
      toaKhoi(p);
      if (net?.host) events.push(["khoi", +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]);
    }
  }
  function stepMan(dt) {
    for (const m of mans) {
      m.t -= dt; m.r = Math.min(8.5, m.r + dt * 5); m.p.x += gioNow[0] * dt * 0.06; m.p.z += gioNow[1] * dt * 0.06;
      if (m.t > 2.5 && (m.c -= dt) <= 0) { m.c = hi ? 0.09 : 0.16; puff(lech(m.p, m.r * 1.5, Math.random() * 3 - 1), m.r * 0.42, 0xd9dad6, 2.6, 0.4); }
    }
    mans = mans.filter((m) => m.t > 0);
  }
  const khuat = (a, b) => mans.some((m) => { // đường nhìn a → b có xuyên qua đám khói không
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, t = lim(((m.p.x - a.x) * dx + (m.p.y - a.y) * dy + (m.p.z - a.z) * dz) / (dx * dx + dy * dy + dz * dz || 1), 0, 1);
    return (a.x + dx * t - m.p.x) ** 2 + (a.y + dy * t - m.p.y) ** 2 + (a.z + dz * t - m.p.z) ** 2 < (m.r * 0.85) ** 2;
  });
  // ---------- Không kích: hạ 3 mục tiêu được 1 lượt, giữ tối đa 2. Máy bay bạn thả 7 quả bom dọc chỗ đang ngắm. ----------
  const KK_MOI = 3, KK_BOM = { kind: "bomb", v: 0, g: S.G, dmg: 95, r: 15 };
  let kk = { ha: 0, co: 0, dung: 0 }, kks = [];
  const kkLai = () => { kk = { ha: 0, co: 0, dung: 0 }; for (const q of kks) scene.remove(q.g); kks = []; };
  function kkThem() { if (++kk.ha % KK_MOI === 0 && kk.co < 2) { kk.co++; say(touch ? "Có không kích! Ngắm vào địch rồi bấm nút máy bay" : "Có không kích! Ngắm vào địch rồi bấm T"); phat("lapBang", { to: 0.8 }); } }
  function goiKK() {
    if (!me || me.dead || over !== null) return;
    if (!kk.co) return say(`Hạ thêm ${KK_MOI - (kk.ha % KK_MOI)} mục tiêu để có không kích`);
    const p = aimPoint(), d = p.distanceTo(me.pos);
    if (d > 900 || p.y > ground(p.x, p.z) + 12) return say("Ngắm xuống đất, trong vòng 900 m");
    kk.co--; kk.dung++; say("Đã gọi không kích!");
    if (net && !net.host) netSend({ t: "kk", p: [+p.x.toFixed(1), +p.z.toFixed(1)] }); else thaKK(p.x, p.z, me.team, me);
  }
  function thaKK(x, z, team, owner) { // owner null: máy khách chỉ xem, bom thật do chủ phòng gửi
    const g = build("plane_no", team).g, h = toward(team), cao = Math.max(90, ground(x, z) + 75);
    scene.add(g); g.rotation.order = "YXZ"; g.rotation.y = yawOf(h, 0);
    kks.push({ g, x, z, h, cao, team, owner, t: -2.6, n: 0 });
    for (let i = 0; i < 6; i++) puff(V(x, ground(x, z) + 1 + i * 1.4, z), 1.2 + i * 0.3, 0xff5a3a, 2.6, 2); // khói đỏ đánh dấu
    if (net?.host && owner) events.push(["kk", Math.round(x), Math.round(z), team]);
  }
  const kkTieng = Tieng.vong("phanLuc", { p: V() });
  function stepKK(dt) {
    kkTieng.to(kks.length ? 1 : 0); if (kks.length) kkTieng.dat(kks[0].g.position);
    for (const q of kks) {
      q.t += dt;
      const X = q.x + q.h * q.t * 85; q.g.position.set(X, q.cao, q.z);
      const roi = Math.sqrt((2 * (q.cao - ground(q.x, q.z))) / S.G); // bom rơi mất roi giây, thả sớm từng ấy
      while (q.owner && q.n < 7 && q.t > -roi + (q.n - 3) * 0.17) {
        addShot(V(q.x + q.h * (q.n - 3) * 14, q.cao - 3, q.z + (Math.random() - 0.5) * 14), V(0, 0, 0), KK_BOM, q.team, q.owner, false); q.n++;
      }
      if (q.t > 7) { q.dead = true; scene.remove(q.g); }
    }
    kks = kks.filter((q) => !q.dead);
  }
  const SUA = 4, SUA_CHO = 25, KHOI_CHO = 22;
  const hong = (e) => e.hp < e.max * 0.97 || e.trackT > now || e.jamT > now || e.burnT > now;
  function suaXong(e) { e.trackT = e.jamT = e.burnT = 0; e.hp = Math.min(e.max, e.hp + e.max * 0.35); }
  function batSua() { // đứng yên 4 giây: nối xích, chữa cháy, vá giáp
    if (!me || isAir(me.type) || over !== null) return;
    if (me.suaT > 0) { me.suaT = 0; return; }
    if (!hong(me)) return say("Xe chưa hỏng gì");
    if ((me.suaCho || 0) > now) return say(`Đội sửa chữa nghỉ thêm ${Math.ceil(me.suaCho - now)} giây`);
    me.suaT = SUA; phat("thaoBang");
  }
  function stepSua(dt, dangLai) {
    if (!(me.suaT > 0)) return;
    if (dangLai) { me.suaT = 0; return say("Xe chạy, ngừng sửa"); }
    const cu = me.suaT; me.suaT -= dt;
    if (Math.floor(cu * 1.4) !== Math.floor(me.suaT * 1.4)) phat(Math.random() < 0.5 ? "keoKhoa" : "trungSat", { to: 0.5, toc: 0.8 });
    if (me.suaT > 0) return;
    me.suaT = 0; me.suaCho = now + SUA_CHO; phat("lapBang"); say("Sửa xong");
    if (net && !net.host) netSend({ t: "sua" }); else suaXong(me);
  }
  function batKhoi() {
    if (!me || isAir(me.type) || over !== null) return;
    if ((me.khoiCho || 0) > now) return say(`Lựu khói nạp thêm ${Math.ceil(me.khoiCho - now)} giây`);
    me.khoiCho = now + KHOI_CHO;
    if (net && !net.host) netSend({ t: "khoi" }); else phunKhoi(me);
  }
  // Về gần Sở chỉ huy của mình thì được vá dần (máy bay: bay thấp ngang qua căn cứ).
  const oNha = (e) => Math.hypot(e.pos.x - baseX(e.team), e.pos.z - S.BASE_Z) < 115 && e.pos.y - ground(e.pos.x, e.pos.z) < 120;

  // ---------- Di chuyển ----------
  function moveGround(e, go, dt) {
    const muon = e.trackT > now ? 0 : go; // đứt xích: đứng im
    e.ga = (e.ga || 0) + clamp(muon - (e.ga || 0), dt * (muon * (e.ga || 0) < 0 || !muon ? 2.4 : 1.4)); // xe nặng: lấy đà và phanh dần
    if (Math.abs(muon - e.ga) > 0.3 && (e.xaT = (e.xaT || 0) - dt) <= 0) { e.xaT = 0.1; const b = fwd(e.yaw); puff(e.pos.clone().add(V(-b.x * 3.7, 1.7, -b.z * 3.7)), 0.45, 0x2c2a28, 0.8, 1.6); } // khói xả đen lúc rồ ga
    e.dam = (e.dam || 0) + ((muon - e.ga) * 0.05 - (e.dam || 0)) * Math.min(1, dt * 6); // chúi mũi khi phanh, ngóc lên khi rồ ga
    go = Math.abs(e.ga) < 0.02 ? 0 : e.ga;
    const f = fwd(e.yaw), L = 3.2;
    const hf = S.height(e.pos.x + f.x * L, e.pos.z + f.z * L), hb = S.height(e.pos.x - f.x * L, e.pos.z - f.z * L);
    const slope = ((hf - hb) / (2 * L)) * Math.sign(go || 1); // lên dốc thì chậm
    const sp = e.u.speed * go * Math.max(0.3, Math.min(1.15, 1 - slope * 1.3));
    const nx = e.pos.x + f.x * sp * dt, nz = e.pos.z + f.z * sp * dt;
    // lỡ bị đẩy sát nhà thì vẫn cho đi ra xa
    const blocked = ents.some((o) => { if (!isBuilding(o.type) || o.dead) return false; const r = Math.hypot(o.pos.x - nx, o.pos.z - nz); return r < BODY[o.type][0] + 2.5 && r < Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z); });
    if (S.height(nx, nz) > 0.8 && !blocked) { e.pos.x = nx; e.pos.z = nz; e.stuck = 0; } else if (go) { e.stuck += dt; e.ga *= 1 - dt * 5; }
    e.pos.y = S.height(e.pos.x, e.pos.z);
    const rx = -f.z, rz = f.x, hr = S.height(e.pos.x + rx * 2, e.pos.z + rz * 2), hl = S.height(e.pos.x - rx * 2, e.pos.z - rz * 2);
    e.pitch += (Math.atan2(hf - hb, 2 * L) - e.pitch) * Math.min(1, dt * 8);
    e.roll += (Math.atan2(hl - hr, 4) - e.roll) * Math.min(1, dt * 8);
  }
  // Tháp pháo quay về hướng muốn (bị kẹt thì đứng yên, pháo chống tăng chỉ xoay trong góc hẹp).
  function turnTurret(e, want, dt) {
    if (e.jamT > now) return;
    e.aimYaw += clamp(angDiff(want, e.aimYaw), dt * 2.6);
    const tr = U[e.type].traverse;
    if (tr) e.aimYaw = e.yaw + clamp(angDiff(e.aimYaw, e.yaw), tr);
  }
  function steerPlane(e, dir, dt, rate) {
    const wantYaw = yawOf(dir.x, dir.z), wantPitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
    const dy = angDiff(wantYaw, e.yaw);
    e.yaw += clamp(dy, rate * dt);
    e.pitch += clamp(wantPitch - e.pitch, rate * dt);
    e.roll += (clamp(dy * 2, 1.1) - e.roll) * Math.min(1, dt * 3);
  }
  function movePlane(e, dt) {
    e.pos.add(fwd(e.yaw, e.pitch).multiplyScalar(e.speed * dt));
    if (e.pos.y > 320) { e.pos.y = 320; e.pitch = Math.min(e.pitch, 0); }
    if (e.pos.y < ground(e.pos.x, e.pos.z) + 1.5) {
      if (e === me) say("Máy bay đâm xuống đất!");
      if (!net || net.host) damage(e, 99999, null);
      else { e.dead = true; scene.remove(e.g); boom(e.pos, 9); meDown(); netSend({ t: "crash" }); }
    }
  }

  function nearestEnemy(e, range, ok = () => true) {
    let best = null, bd = range * range;
    for (const o of ents) {
      if (o.dead || o.team === e.team || (hon && isBuilding(o.type)) || !ok(o)) continue;
      const d = (o.pos.x - e.pos.x) ** 2 + (o.pos.z - e.pos.z) ** 2 + (o.pos.y - e.pos.y) ** 2 * 0.3;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  // ---------- Máy điều khiển ----------
  const honDiem = (e) => { const [x, z] = S.points()[e.id % 3]; return V(x, 0, z); }; // Hỗn chiến: quân máy chia nhau ra ba chỗ giữa bản đồ tìm địch
  function flagGoal(e) {
    if (e.flagT > now && e.flag && e.flag.own !== e.team) return e.flag;
    e.flagT = now + 8;
    const open = flags.filter((f) => f.own !== e.team);
    if (!open.length) return (e.flag = null);
    open.sort((a, b) => a.pos.distanceTo(e.pos) * (0.7 + Math.random() * 0.6) - b.pos.distanceTo(e.pos) * (0.7 + Math.random() * 0.6));
    return (e.flag = open[0]);
  }
  // Trực thăng: giữ khoảng cách ~130 m phía sau mục tiêu, cao ~45 m, quay mũi về mục tiêu mà bắn.
  function aiHeli(e, dt) {
    const u = U[e.type], t = nearestEnemy(e, 700, (o) => !isBuilding(o.type)) || hq(1 - e.team);
    if (!t) return;
    const hold = V(t.pos.x - toward(e.team) * 130, 0, t.pos.z), dx = hold.x - e.pos.x, dz = hold.z - e.pos.z, dist = Math.hypot(dx, dz);
    const sp = Math.min(u.vmax, dist * 0.35);
    if (dist > 1) { e.pos.x += (dx / dist) * sp * dt; e.pos.z += (dz / dist) * sp * dt; }
    const wantY = ground(e.pos.x, e.pos.z) + 45;
    e.pos.y += lim(wantY - e.pos.y, -12, 12) * dt;
    const at = yawOf(t.pos.x - e.pos.x, t.pos.z - e.pos.z);
    e.yaw += clamp(angDiff(dist > 80 ? yawOf(dx, dz) : at, e.yaw), u.turn * dt);
    e.pitch = -0.15 * (sp / u.vmax); e.roll *= 0.9; e.speed = sp;
    const td = e.pos.distanceTo(t.pos), facing = Math.abs(angDiff(at, e.yaw)) < 0.15;
    if (facing && td < 260 && e.cd <= 0) { aiShoot(e, t, u.weapon); e.cd = u.weapon.cd * 2.5; }
    if (facing && td < 300 && e.cd2 <= 0 && !isAir(t.type)) { aiShoot(e, t, u.alt); e.cd2 = u.alt.cd * 2; }
  }
  function aiGround(e, dt) {
    const w = U[e.type].weapon, aa = !!U[e.type].pk, arty = !!w.cau, td = !!U[e.type].traverse;
    const t = (aa && nearestEnemy(e, 280, (o) => isAir(o.type))) || nearestEnemy(e, aa ? 110 : arty ? 420 : 190, (o) => !isAir(o.type)) || hq(1 - e.team);
    if (!t) return;
    const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz), aimAt = yawOf(dx, dz);
    // vượt địa hình: qua đèo/khúc cạn, hoặc men theo hẻm núi
    // chế độ chiếm cờ: không có địch gần thì đi chiếm điểm chưa phải của phe mình
    const fl = t.type !== "hq" ? null : hon ? { pos: honDiem(e) } : flags.length ? flagGoal(e) : null, goal = fl ? fl.pos : t.pos;
    let gx = goal.x, gz = goal.z;
    const route = S.map().route;
    if (route === "pass" && Math.sign(gx) !== Math.sign(e.pos.x) && Math.abs(e.pos.x) > 45) { gx = Math.sign(e.pos.x) * 30; gz = e.pass; }
    else if (route === "canyon" && Math.abs(goal.x - e.pos.x) > 140) { gx = e.pos.x + Math.sign(goal.x - e.pos.x) * 50; gz = S.canyonZ(e.pass, gx); }
    const range = aa ? (isAir(t.type) ? 280 : 110) : arty ? 420 : 190;
    if (now > e.seeT) { e.seeT = now + 0.5; e.see = arty || isAir(t.type) || (d < range * S.nhin(gio, thoiTiet) && !khuat(V(0, 2.5, 0).add(e.pos), V(0, BODY[t.type][1], 0).add(t.pos)) && S.sees(V(0, 2.5, 0).add(e.pos), V(0, BODY[t.type][1], 0).add(t.pos))); }
    const close = fl ? Math.hypot(goal.x - e.pos.x, goal.z - e.pos.z) < 10 : e.see && d < (aa ? 60 : arty ? 300 : 85); // bị đồi chắn thì đi tiếp, không đứng bắn vào đồi
    let want = yawOf(gx - e.pos.x, gz - e.pos.z), go = isAir(t.type) ? 0.5 : close ? 0 : 1;
    if (td && d < range && !isAir(t.type)) { want = aimAt; if (Math.abs(angDiff(aimAt, e.yaw)) > 0.25) go = 0; } // pháo chống tăng quay cả thân để ngắm
    // sắp hỏng thì một lần thả khói, vừa bắn vừa lùi, ra được khỏi chỗ đánh thì tự vá
    if (!e.luiT && e.hp < e.max * 0.4 && e.see) { e.luiT = now + 7; e === me ? batKhoi() : phunKhoi(e); }
    const f = fwd(e.yaw);
    if (e.luiT > now) { want = aimAt; go = Math.abs(angDiff(aimAt, e.yaw)) > 1 || S.height(e.pos.x - f.x * 10, e.pos.z - f.z * 10) < 1.5 ? 0 : -0.8; }
    else if (e.luiT && !e.daVa) { e.daVa = true; if (e === me && net && !net.host) netSend({ t: "sua" }); else suaXong(e); }
    if (e.stuck > 0.6) e.detourT = now + 1.5;
    if (S.height(e.pos.x + f.x * 12, e.pos.z + f.z * 12) < 1.5 || now < e.detourT) want = e.yaw + (e.team ? -1.4 : 1.4);
    if (e.trackT <= now) e.yaw += clamp(angDiff(want, e.yaw), 1.1 * dt);
    for (const o of ents) if (o !== e && !o.dead && o.team === e.team && isGround(o.type)) {
      const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz);
      if (od < 8 && od > 0.01 && S.height(e.pos.x + (ox / od) * 0.4, e.pos.z + (oz / od) * 0.4) > 1) { e.pos.x += (ox / od) * 4 * dt; e.pos.z += (oz / od) * 4 * dt; }
    }
    moveGround(e, go, dt);
    turnTurret(e, aimAt, dt);
    const lined = Math.abs(angDiff(aimAt, e.aimYaw)) < 0.12;
    if (e.cd <= 0 && e.see && d < range && t.hp > 0 && lined) { aiShoot(e, t, w); e.cd = w.cd * (aa ? 1.4 : 0.9 + Math.random() * 0.5); }
  }
  function aiPlane(e, dt) {
    const u = U[e.type], hunter = !!u.san;
    const t = (hunter && nearestEnemy(e, 600, (o) => isAir(o.type))) || nearestEnemy(e, 900, (o) => (e.type === "plane_no" && !hon ? isBuilding(o.type) : true)) || hq(1 - e.team);
    if (!t) { steerPlane(e, V(baseX(e.team) - e.pos.x, 90 - e.pos.y, -e.pos.z).normalize(), dt, u.turn * 0.4); return movePlane(e, dt); } // hết địch thì lượn quanh nhà
    const tp = t.pos.clone().add(V(0, BODY[t.type][1], 0)), to = tp.clone().sub(e.pos), dist = to.length();
    const alt = e.pos.y - ground(e.pos.x, e.pos.z), dir = to.clone().normalize();
    const cruise = e.type === "plane_no" ? 130 : 90;
    if (!isAir(t.type) && (dist > 260 || e.climb > 0 || e.type === "plane_no")) dir.y = Math.max(dir.y, (cruise - alt) / 120);
    if (alt < 30) dir.y = Math.max(dir.y, 0.45);
    if (Math.abs(e.pos.x) > 1050 || Math.abs(e.pos.z) > 720) dir.copy(V(-e.pos.x, 90 - e.pos.y, -e.pos.z).normalize());
    steerPlane(e, dir, dt, u.turn * 0.75);
    if (dist < 60 && !isAir(t.type)) e.climb = 3.5;
    e.climb -= dt;
    e.speed = u.speed;
    movePlane(e, dt);
    if (e.dead) return;
    const f = fwd(e.yaw, e.pitch), w = u.weapon, a = u.alt;
    if (e.cd <= 0 && dist < 240 && f.angleTo(to) < 0.07) { fire(e, w, f.clone().multiplyScalar(w.v + e.speed)); e.cd = w.cd * 2.2; }
    if (!a || e.cd2 > 0 || isAir(t.type)) return;
    if (a.kind === "rocket" && dist < 260 && f.angleTo(to) < 0.06) { fire(e, a, f.clone().multiplyScalar(a.v + e.speed)); e.cd2 = a.cd * 1.5; }
    if (a.kind === "bomb" && Math.hypot(to.x, to.z) < 18 + e.speed * Math.sqrt((2 * alt) / S.G) * 0.9 && alt > 12 && f.clone().setY(0).angleTo(to.clone().setY(0)) < 0.35) {
      fire(e, a, f.clone().multiplyScalar(e.speed)); e.cd2 = a.cd;
    }
  }
  function aiTower(e) {
    const t = nearestEnemy(e, U.tower.range);
    if (!t) return;
    e.aimYaw = yawOf(t.pos.x - e.pos.x, t.pos.z - e.pos.z);
    if (e.cd > 0 || (mans.length && khuat(muzzle(e), t.pos))) return;
    if (isAir(t.type)) { aiShoot(e, t, { kind: "gun", v: 230, g: 0, dmg: 6, r: 0 }); e.cd = 0.22; }
    else { aiShoot(e, t, U.tower.weapon); e.cd = U.tower.weapon.cd; }
  }

  // Mỗi đợt, hai phe gửi thêm quân. Khó hơn thì địch đông hơn.
  const pickOf = (list, weights) => { let r = Math.random() * weights.reduce((a, b) => a + b); for (let i = 0; i < list.length; i++) if ((r -= weights[i]) < 0) return list[i]; return list[0]; };
  const TANK_W = [3, 4, 2, 1.5, 2, 1, 0, 2, 1.5, 1, 0.6], PLANE_W = [2, 3, 2, 2, 1, 1.5, 1.2, 1.5];
  const conDich = () => ents.filter((e) => e.team === 1 && !e.dead && !isBuilding(e.type) && (e.ai || (net && !net.host && e.owner < 0))).length;
  function spawnGiu() { // Giữ căn cứ: qua đợt cuối là thắng; giữa hai đợt công trình được vá và có thêm quân
    if (wave++ >= S.GIU_DOT) return end(0);
    const cho = Math.max(0, 16 - conDich()); // shortcut: tối đa 16 địch cùng lúc cho điện thoại chạy nổi
    S.dotGiu(wave, level, Math.random).slice(0, cho).forEach((type, i) => {
      const at = !i && wave >= 4 && wave % 2 === 0, e = spawn(type, 1, ...spawnPoint(type, 1), at ? { son: window.HoSo?.sonMa("vang") } : {});
      if (at) { e.at = true; e.hp = e.max *= 1.6; }
    });
    for (const e of ents) if (!e.team && !e.dead && isBuilding(e.type)) e.hp = Math.min(e.max, e.hp + e.max * (e.type === "hq" ? 0.2 : 0.4));
    for (let n = ents.filter((e) => !e.team && !e.dead && e.ai && !isBuilding(e.type)).length, i = 0; i < 3 && n < 7 - level; i++, n++) { const l = pickOf(S.TANKS, TANK_W); spawn(l, 0, ...spawnPoint(l, 0)); }
    say(wave === S.GIU_DOT ? "Đợt cuối! Giữ bằng được căn cứ!" : `Đợt ${wave}: địch đang tiến vào căn cứ Phe Xanh`);
    phat("coi", { to: 0.7 });
  }
  function spawnWave() {
    if (mode === "giu") return spawnGiu();
    wave++;
    if (wave === 19 && !hon) say("Tổng tấn công! Sở chỉ huy hai bên chịu sát thương mạnh hơn.");
    for (const team of [0, 1]) {
      const alive = ents.filter((e) => e.team === team && !e.dead && e.ai && !isBuilding(e.type)).length;
      const enemy = !net && team !== myTeam;
      const cap = enemy ? [9, 10, 11][level] : 10;
      const list = [pickOf(S.TANKS, TANK_W), pickOf(S.TANKS, TANK_W)];
      if (enemy && level === 2 && wave % 3 === 1) list.push(pickOf(S.TANKS, TANK_W));
      if (wave % 2 === 1) list.push(pickOf(S.PLANES, PLANE_W));
      if (wave % 3 === 0) list.push("tank_pk");
      for (const type of list.slice(0, Math.max(0, cap - alive))) spawn(type, team, ...spawnPoint(type, team));
      if (enemy && wave % [8, 5, 5][level] === 0) { // xe át chủ bài: sơn vàng, trâu và bắn chuẩn hơn, hạ được thì có ngay một lượt không kích
        const type = ["tank_nhe", "tank", "tank_nang", "tank_td"][(wave + level) % 4], e = spawn(type, team, ...spawnPoint(type, team), { son: window.HoSo?.sonMa("vang") });
        e.at = true; e.hp = e.max *= 1.6;
        say("Xe át chủ bài của địch ra trận! Hạ nó để có ngay một lượt không kích.");
      }
    }
  }

  // ---------- Người chơi ----------
  const keys = {};
  let zoomed = false, zoomToggle = false;
  const nhayNhin = () => (cd.nhay / 100) * (zoomed && me && !isAir(me.type) ? cd.nhayNgam / 100 / ZOOM : 1) * (touch && cd.hoTro && tieu.gan ? 0.5 : 1);
  const xoayNhin = (dx, dy) => { lookYaw -= dx; lookPitch = Math.max(-1.2, Math.min(0.9, lookPitch - dy)); };
  let lookYaw = -Math.PI / 2, lookPitch = -0.12, fireHeld = false, altHeld = false, altPressed = false, leo = 0; // leo: trực thăng lên (1), xuống (-1)
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    keys[e.code] = true;
    if (e.code === "Space") altPressed = true;
    if (playing && !e.repeat) { if (e.code === "KeyR") batSua(); if (e.code === "KeyG" || e.code === "KeyQ") batKhoi(); if (e.code === "KeyT") goiKK(); }
    if (e.code === "Escape" && playing) pause();
  });
  addEventListener("keyup", (e) => (keys[e.code] = false));
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; fireHeld = altHeld = false; });
  canvas.addEventListener("mousedown", (e) => {
    if (!playing) return;
    if (!touch && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
    if (e.button === 0) fireHeld = true;
    if (e.button === 2) { altHeld = true; altPressed = true; }
  });
  addEventListener("mouseup", (e) => { if (e.button === 0) fireHeld = false; if (e.button === 2) altHeld = false; });
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("mousemove", (e) => {
    if (document.pointerLockElement !== canvas) return;
    const k = 0.0024 * nhayNhin();
    xoayNhin(e.movementX * k, e.movementY * k);
  });
  // Cảm ứng: cần lái bên trái, ngón phải nhắm; giữ nút bắn rồi kéo thì vừa bắn vừa nhắm.
  const cu = CU.tao({ lop: $("touch"), can: $("joy"), nhin(dx, dy) { const k = 0.006 * nhayNhin(); xoayNhin(dx * k, dy * k); } });
  for (const id of ["ban", "ban2"]) cu.nut($(id), () => (fireHeld = true), () => (fireHeld = false));
  const ong = (v) => { zoomToggle = v; $("phu").classList.toggle("bat", v); };
  cu.nut($("phu"), () => { if (isAir(pick)) altHeld = altPressed = true; else ong(cd.giuNgam || !zoomToggle); }, () => { altHeld = false; if (cd.giuNgam) ong(false); });
  cu.nut($("t-sua"), batSua); cu.nut($("t-khoi"), batKhoi); cu.nut($("t-kk"), goiKK);
  cu.nut($("len"), () => (leo = 1), () => (leo = 0));
  cu.nut($("xuong"), () => (leo = -1), () => (leo = 0));
  cu.nut($("thoat"), pause);

  // Điểm tâm ngắm chạm đất hoặc chạm xe địch (dò theo tia từ camera).
  const ray = V();
  function aimPoint() {
    camera.getWorldDirection(ray);
    const p = camera.position;
    for (let t = 6; t < 1300; t += 3) {
      const x = p.x + ray.x * t, y = p.y + ray.y * t, z = p.z + ray.z * t;
      if (y <= ground(x, z)) return V(x, ground(x, z), z);
      if (t % 9 === 0) for (const e of ents) if (!e.dead && e.team !== myTeam && !isAir(e.type)) {
        const b = BODY[e.type];
        if ((e.pos.x - x) ** 2 + (e.pos.y + b[1] - y) ** 2 + (e.pos.z - z) ** 2 < b[0] * b[0] * 1.4) return V(x, y, z);
      }
    }
    return p.clone().add(ray.clone().multiplyScalar(1300));
  }

  // Hướng và tốc độ viên đạn nếu bắn ngay lúc này (dùng cho cả bắn thật và chấm báo điểm rơi).
  function nhamBan(e) {
    const w = e.u.weapon, from = muzzle(e);
    let P = aimPoint();
    if (Math.abs(angDiff(lookYaw, e.aimYaw)) > 0.03) { // tháp chưa quay tới (kẹt hoặc ngoài góc xoay): bắn theo hướng nòng
      const d = Math.hypot(P.x - from.x, P.z - from.z);
      P = from.clone().add(fwd(e.aimYaw).multiplyScalar(d)).setY(P.y);
    }
    return w.g ? velTo(from, P, w) : P.clone().sub(from).normalize().multiplyScalar(w.v);
  }

  function controlMe(dt) {
    const e = me, axisY = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - cu.y;
    const axisX = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + cu.x;
    const u = e.u, w = u.weapon;
    if (MIS.bat("tuDanh")) { // máy lái hộ: khách cũng được, vì chỗ đứng và phát bắn của khách do máy khách gửi
      zoomed = zoomToggle = false; altPressed = false;
      (u.heli ? aiHeli : isAir(e.type) ? aiPlane : aiGround)(e, dt);
      if (!me) return;
      lookYaw += angDiff(isAir(e.type) ? e.yaw : e.aimYaw, lookYaw) * Math.min(1, dt * 4); lookPitch += ((isAir(e.type) && !u.heli ? e.pitch : -0.12) - lookPitch) * Math.min(1, dt * 4);
      return;
    }
    if (u.heli) {
      // trực thăng: W/S tiến lùi, A/D bay ngang, mũi theo hướng nhìn, nhìn lên/xuống (hoặc E/Q) để lên/xuống
      e.speed = lim(e.speed + axisY * 25 * dt, -12, u.vmax);
      if (!axisY) e.speed *= 1 - dt * 0.6;
      e.yaw += clamp(angDiff(lookYaw, e.yaw), u.turn * dt);
      const dead = 0.3, vy = keys.KeyE || leo > 0 ? 14 : keys.KeyQ || leo < 0 ? -14 : Math.abs(lookPitch) > dead ? (lookPitch - Math.sign(lookPitch) * dead) * 45 : 0;
      const f = fwd(e.yaw), r = V(-f.z, 0, f.x);
      e.pos.addScaledVector(f, e.speed * dt).addScaledVector(r, axisX * 12 * dt);
      e.pos.y = lim(e.pos.y + vy * dt, ground(e.pos.x, e.pos.z) + 2.5, 250);
      e.pos.x = clamp(e.pos.x, 1050); e.pos.z = clamp(e.pos.z, 720);
      e.pitch += (-0.25 * (e.speed / u.vmax) - e.pitch) * Math.min(1, dt * 3);
      e.roll += (-axisX * 0.3 - e.roll) * Math.min(1, dt * 3);
      const aim = fwd(lookYaw, lookPitch);
      if (fireHeld && e.cd <= 0) { fire(e, w, aim.clone().multiplyScalar(w.v)); e.cd = w.cd; }
      if ((altHeld || altPressed) && e.cd2 <= 0) { fire(e, u.alt, aim.clone().multiplyScalar(u.alt.v)); e.cd2 = u.alt.cd; }
    } else if (isAir(e.type)) {
      e.speed = Math.max(u.vmin, Math.min(u.vmax, e.speed + (cu.ga === null ? axisY * 30 * dt : clamp(u.vmin + cu.ga * (u.vmax - u.vmin) - e.speed, 30 * dt))));
      let dir = fwd(lookYaw, lookPitch);
      if (Math.abs(e.pos.x) > 1050 || Math.abs(e.pos.z) > 720) { // bay ra quá xa chiến trường: tự quay về
        dir = V(-e.pos.x, 100 - e.pos.y, -e.pos.z).normalize();
        lookYaw = yawOf(dir.x, dir.z);
        if ((e.warnT = (e.warnT || 0) - dt) <= 0) { say("Ra khỏi chiến trường, máy bay tự quay về"); e.warnT = 4; }
      }
      steerPlane(e, dir, dt, u.turn);
      e.yaw -= axisX * 0.5 * dt;
      movePlane(e, dt);
      if (e.dead || !me) return;
      const f = fwd(e.yaw, e.pitch);
      if (fireHeld && e.cd <= 0) { fire(e, w, f.clone().multiplyScalar(w.v + e.speed)); e.cd = w.cd; }
      if (u.alt && (altHeld || altPressed) && e.cd2 <= 0) {
        fire(e, u.alt, f.clone().multiplyScalar(u.alt.kind === "rocket" ? u.alt.v + e.speed : e.speed));
        e.cd2 = u.alt.cd;
      }
    } else {
      zoomed = altHeld || zoomToggle;
      if (e.trackT <= now) {
        e.yaw -= axisX * 1.3 * dt;
        // pháo chống tăng: không bấm lái thì thân tự quay theo hướng nhìn
        if (u.traverse && !axisX && Math.abs(angDiff(lookYaw, e.yaw)) > u.traverse) e.yaw += clamp(angDiff(lookYaw, e.yaw), 0.9 * dt);
      }
      stepSua(dt, Math.abs(axisY) > 0.35 || Math.abs(axisX) > 0.5);
      moveGround(e, Math.max(-0.6, Math.min(1, axisY)), dt);
      turnTurret(e, lookYaw, dt);
      if (fireHeld && e.cd <= 0) { fire(e, w, nhamBan(e)); e.cd = w.cd; }
    }
    altPressed = false;
  }

  const ZOOM = 3.5;
  function updateCamera(dt) {
    if (!me) return;
    const scope = zoomed && !isAir(me.type);
    $("ngam").hidden = !scope; $("tam").hidden = scope;
    const sat = scope ? 7 : 0.5; if (camera.near !== sat) { camera.near = sat; camera.updateProjectionMatrix(); } // trong ống ngắm: bỏ qua thân cây sát ống kính
    const u = me.u, rong = scope ? 62 / ZOOM : isAir(me.type) && !u.heli ? 58 + 14 * lim((me.speed - u.vmin) / (u.vmax - u.vmin), 0, 1) : 62; // máy bay tăng ga thì góc nhìn mở rộng
    if (Math.abs(camera.fov - rong) > 0.02) { camera.fov += (rong - camera.fov) * Math.min(1, dt * (scope || camera.fov < 40 ? 16 : 3)); camera.updateProjectionMatrix(); }
    if (scope) { // nhìn qua ống kính pháo thủ: đặt camera trên nóc tháp
      lookPitch = lim(lookPitch, -0.5, me.type === "tank_pk" ? 0.8 : 0.35);
      const dir = fwd(lookYaw, lookPitch);
      camera.position.copy(me.pos).add(V(0, BODY[me.type][2] + 1.6, 0)).addScaledVector(fwd(lookYaw), 1);
      camera.lookAt(camera.position.clone().add(dir));
      return rungMay(dt, 0.45);
    }
    if (!isAir(me.type)) lookPitch = Math.min(lookPitch, me.type === "tank_pk" ? 0.8 : 0.35); // xe: không ngửa quá mức kẻo chỉ thấy trời
    const size = { tank_nhe: 12, tank: 13, tank_nang: 15, tank_td: 14, tank_pk: 13, tank_tg: 12, arty_tl: 13, xe_lop: 12.5, tank_ten: 12, tank_doi: 14.5, arty_lp: 14, plane_ht: 20, plane_pl: 24, heli_ts: 17, heli: 20, plane_tk: 22, plane: 22, plane_ck: 24, plane_no: 34 }[me.type];
    const dir = fwd(lookYaw, lookPitch), target = me.pos.clone().add(V(0, isAir(me.type) ? 4 : 4.5, 0));
    const want = target.clone().sub(dir.clone().multiplyScalar(size));
    want.y = Math.max(want.y, ground(want.x, want.z) + 1.5);
    camera.position.lerp(want, isAir(me.type) ? 1 : Math.min(1, dt * 12));
    camera.lookAt(target.clone().add(dir.multiplyScalar(30)));
    rungMay(dt, 1);
  }
  function rungMay(dt, k) {
    rungMan *= Math.exp(-dt * 5.5);
    if (rungMan < 0.0004) return;
    const q = () => (Math.random() - 0.5) * 2 * rungMan * k;
    camera.rotateX(q()); camera.rotateY(q()); camera.rotateZ(q() * 0.6);
  }

  // ---------- Online ----------
  const SERVER = window.NGOC_ROOM_SERVER ? window.NGOC_ROOM_SERVER + "/loan-chien/ws" : "";
  let mic = null, tinDoi = null, kenh = null; // mic: lọc tin mic, tên người chơi (../mic.js); kenh: đường tới máy chủ phòng (../phong.js)
  let net = null, newShots = [], events = [], snapT = 0, meT = 0;
  const netSend = (m) => net && kenh?.gui(m);
  function connect(join) {
    if (!SERVER || kenh) return;
    const team = Number($("phe").value), info = $("phong-tin");
    info.hidden = false;
    info.textContent = "Đang kết nối máy chủ phòng…";
    kenh = window.Phong.noi({
      url: SERVER, dau: join ? { t: "join", code: $("ma").value.trim(), team } : { t: "create" },
      cho: (chu) => { info.textContent = chu; },
      hong(chu, daVao) { kenh = null; if (daVao) leaveRoom(chu); else info.textContent = chu; },
      vao(m) {
        net = { host: m.host, id: m.id, code: m.code, peers: new Map(), ghosts: new Map(), gen: -1 };
        myTeam = team;
        mic = window.Mic.phongChu({ id: m.id, host: m.host, doi: team, gui: netSend, ten: $("ten-toi").value.trim() });
        tinDoi = window.Doi.vao({
          id: m.id, host: m.host, gui: netSend, ten: mic.ten, say, keu: () => phat("tich", { to: 1 }), dang: () => playing, cot: ["Hạ", "Mất xe"],
          cungPhe: (id) => { const phe = [[0, myTeam], ...[...net.peers].map(([i, q]) => [i, q.team])], minh = phe.find(([i]) => i === id)?.[1]; return phe.filter(([i, p]) => i !== id && p === minh).map(([i]) => i); },
          ngam: (dich) => (dich && tieu.e ? tieu.e.pos : aimPoint()), minh: () => me?.pos || camera.position,
        });
        openPick(false);
        info.innerHTML = m.host ? `Phòng <b>${m.code}</b>` : `Đã vào phòng <b>${m.code}</b>. Chờ chủ phòng bắt đầu trận…`;
        if (m.host) window.Phong.moi(info, "Loạn chiến", m.code);
        $("vao").disabled = !m.host; vePhong();
      },
      nhan(m) { const xong = mic.tin(m) || tinDoi(m); if (m.t !== "snap" && m.t !== "from") vePhong(); if (xong) return; if (net.host) hostReceive(m); else guestReceive(m); },
    });
  }
  // Sảnh phòng: ai ở phe nào, nút đổi phe (chỉ khi chưa có xe trong trận).
  function vePhong() {
    if (!net || !mic) return;
    const bang = mic.bang(), minh = bang.find(([i]) => i === net.id);
    if (minh) myTeam = minh[1];
    let o = $("phong-nguoi");
    if (!o) { o = Object.assign(document.createElement("span"), { id: "phong-nguoi" }); $("phong-tin").append(o); }
    o.replaceChildren(...[0, 1].map((p) => { const ds = bang.filter((x) => x[1] === p); return Object.assign(document.createElement("span"), { className: "phe" + p, textContent: `${TEAM_NAME[p]} ${ds.length}${ds.length ? ": " + ds.map(([i]) => mic.ten(i)).join(", ") : ""}` }); }));
    const b = $("doi-phe");
    b.hidden = !!me || !bang.length; b.className = "s-nut phe" + myTeam;
    b.replaceChildren(`Phe ${TEAM_NAME[myTeam]}`, Object.assign(document.createElement("small"), { textContent: "Đổi phe" }));
  }
  $("doi-phe").onclick = () => { if (net.host) { myTeam = 1 - myTeam; mic.xep([[0, myTeam]]); vePhong(); } else netSend({ t: "phe", p: 1 - myTeam }); };
  function leaveRoom(msg) {
    alert(msg);
    location.reload();
  }
  // Chủ phòng nhận tin của khách. Kiểm tra mọi số liệu khách gửi trước khi dùng.
  const nums = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
  function hostReceive(m) {
    if (m.t === "peer") { net.peers.set(m.id, { team: m.team }); say(mic.ten(m.id) + " vào phòng (phe " + TEAM_NAME[m.team] + ")"); return; }
    if (m.t === "left") { if (!net.peers.has(m.id)) return; const e = ents.find((x) => x.owner === m.id); if (e) { e.dead = true; scene.remove(e.g); } net.peers.delete(m.id); say(mic.ten(m.id) + " rời phòng"); return; }
    if (m.t === "mat") return say(mic.ten(m.id) + " mất mạng, đang chờ vào lại");
    if (m.t === "ve") return m.chu || say(mic.ten(m.id) + " đã vào lại");
    if (m.t !== "from") return;
    const id = m.id, d = m.d || {}, peer = net.peers.get(id), e = ents.find((x) => x.owner === id && !x.dead);
    if (peer && d.t === "phe" && (d.p === 0 || d.p === 1) && !e) { peer.team = d.p; mic.xep([[id, d.p]]); return vePhong(); } // đang có xe trong trận thì không đổi phe
    if (!peer || !world) return;
    if (d.t === "spawn" && !e && TYPES.includes(d.type) && !isBuilding(d.type) && over === null) {
      spawn(d.type, peer.team, ...spawnPoint(d.type, peer.team), { ai: false, owner: id, son: window.HoSo?.sonMa(d.s), tb: window.ChienDich.chuanDo("loan-chien", d.b) }).remote = true;
    } else if (d.t === "me" && e && nums(d.p, 8)) {
      const [x, y, z, yaw, pitch, roll, aimYaw, speed] = d.p;
      const luc = performance.now() / 1000;
      if (Math.hypot(x - e.pos.x, z - e.pos.z) < 60 + 200 * (luc - (e.meLuc ?? luc))) e.pos.set(x, y, z); // chặn nhảy cóc bất thường, rớt mạng càng lâu thì được đi càng xa
      e.meLuc = luc;
      Object.assign(e, { yaw, pitch, roll, aimYaw, speed: Math.min(speed, 200) });
    } else if (d.t === "fire" && e && nums(d.v, 3) && nums(d.p, 3)) {
      const w = d.w ? e.u.alt : e.u.weapon, key = d.w ? "netCd2" : "netCd";
      if (!w || (e[key] || 0) > now) return;
      e[key] = now + (w.salvo ? 0.15 : w.cd * 0.8); // shortcut: phóng loạt chỉ chặn nhịp 0.15 s, chưa đếm số quả mỗi loạt
      const v = V(...d.v);
      if (v.length() > w.v + 210) v.setLength(w.v + 210);
      const p = V(...d.p);
      if (p.distanceTo(e.pos) > 15) p.copy(muzzle(e));
      addShot(p, v, w, e.team, e, false);
    } else if (d.t === "sua" && e && isGround(e.type)) { if ((e.suaCho || 0) <= now) { e.suaCho = now + SUA_CHO - 3; suaXong(e); } }
    else if (d.t === "khoi" && e && isGround(e.type)) { if ((e.khoiCho || 0) <= now) { e.khoiCho = now + KHOI_CHO - 3; phunKhoi(e); } }
    else if (d.t === "kk" && e && nums(d.p, 2)) { // khách có đủ điểm hạ thì mới được gọi
      if (Math.floor((peer.ha || 0) / KK_MOI) > (peer.kk || 0) && Math.hypot(d.p[0] - e.pos.x, d.p[1] - e.pos.z) < 950) { peer.kk = (peer.kk || 0) + 1; thaKK(...d.p, e.team, e); }
    }
    else if (d.t === "doi" && e) { e.ai = true; e.owner = -1; e.remote = false; } // đổi phương tiện: xe cũ thành quân máy
    else if (d.t === "crash" && e) damage(e, 99999, null);
  }
  const bangDiem = () => [[0, myTeam, kills, chet], ...[...net.peers].map(([id, q]) => [id, q.team, q.ha || 0, q.chet || 0])];
  function hostSnapshot() {
    const e = ents.map((x) => [x.id, TYPES.indexOf(x.type), x.team, +x.pos.x.toFixed(1), +x.pos.y.toFixed(1), +x.pos.z.toFixed(1), +x.yaw.toFixed(2), +x.pitch.toFixed(2), +x.roll.toFixed(2), +x.aimYaw.toFixed(2), Math.round(x.hp), x.owner,
      (x.trackT > now ? 1 : 0) | (x.jamT > now ? 2 : 0) | (x.burnT > now ? 4 : 0), x.sonMa]);
    netSend({ t: "snap", g: gen, m: S.mapId(), c: mode, d: wave, w: [gio, thoiTiet, +gioTran.huong.toFixed(2), gioTran.toc], f: flags.map((f) => +f.prog.toFixed(2)), k: hon && [...hon.diem, Math.ceil(hon.het)], e, s: newShots, x: events, o: over, b: bangDiem() });
    window.Doi.diem(bangDiem());
    newShots = []; events = [];
  }
  // Khách: dựng lại trận từ ảnh chụp của chủ phòng.
  function guestReceive(m) {
    if (m.t !== "snap") return;
    if (m.g !== net.gen) {
      clearWorld(); net.ghosts.clear(); net.gen = m.g; world = true; donTrung(); kills = 0; kkLai(); over = null; chet = 0; batDau = now;
      const [g0, t0, h0, s0] = Array.isArray(m.w) ? m.w : [];
      gio = ["chieu", "dem"].includes(g0) ? g0 : "ngay"; thoiTiet = ["mua", "suong"].includes(t0) ? t0 : "quang";
      if (Number.isFinite(h0) && Number.isFinite(s0)) gioTran = { huong: h0, toc: lim(s0, 0, 20) };
      buildMap(S.MAPS[m.m] ? m.m : "dao");
      mode = ["co", "giu", "hon"].includes(m.c) ? m.c : "can-cu"; hon = mode === "hon" ? { diem: [0, 0], het: S.HON.giay } : null;
      if (mode === "co") makeFlags();
      $("ket").hidden = true;
      $("phong-tin").innerHTML = `Phòng <b>${net.code}</b> · trận đã bắt đầu, chọn phương tiện rồi vào trận.`; vePhong();
      if (!playing) openPick(false);
    }
    if (Number.isInteger(m.d)) wave = m.d;
    if (hon && nums(m.k, 3)) { hon.diem = m.k.slice(0, 2); hon.het = m.k[2]; }
    const seen = new Set();
    for (const r of m.e) {
      const [id, ti, team, x, y, z, yaw, pitch, roll, aimYaw, hp, owner, flags, sonMa] = r, type = TYPES[ti];
      if (!type) continue;
      seen.add(id);
      let g = net.ghosts.get(id);
      if (!g) {
        g = spawn(type, team, x, z, { id, ai: false, owner, son: owner === net.id ? window.HoSo?.son() : window.HoSo?.sonMa(sonMa), tb: owner === net.id ? CD.tb() : null });
        g.pos.set(x, y, z); g.yaw = yaw;
        net.ghosts.set(id, g);
        if (owner === net.id && !me) { me = g; xinLuc = 0; lookYaw = yaw; lookPitch = isAir(type) ? 0 : -0.12; }
      }
      g.owner = owner; g.hp = hp; g.max = Math.max(g.max, hp);
      if (g !== me) g.to = { pos: V(x, y, z), yaw, pitch, roll, aimYaw };
      else if (hp < (g.lastHp ?? hp) - 1) flashHurt();
      g.lastHp = hp;
      g.trackT = flags & 1 ? now + 0.3 : 0; g.jamT = flags & 2 ? now + 0.3 : 0; g.burnT = flags & 4 ? now + 0.3 : 0;
    }
    for (const [id, g] of net.ghosts) if (!seen.has(id)) {
      net.ghosts.delete(id);
      if (!g.dead) { g.dead = true; scene.remove(g.g); makeWreck(g); }
      if (g === me) meDown();
    }
    ents = ents.filter((x) => !x.dead);
    for (const s of m.s || []) if (s[8] !== net.id) addShot(V(s[0], s[1], s[2]), V(s[3], s[4], s[5]), { kind: KINDS[s[6]], g: s[9] || (s[6] === 0 ? 0 : s[6] === 2 ? 2 : S.G), cg: s[9] ? U.arty_tl.weapon.cg : undefined, dmg: 0, r: 0, v: 0 }, s[7], null, true);
    for (const ev of m.x || []) {
      if (ev[0] === "kill") { boom(V(ev[4], ev[5], ev[6]), ev[7]); shrapnel(V(ev[4], ev[5] + 2, ev[6]), ev[7] > 12 ? 16 : 9, ev[7] > 12 ? 1.6 : 0.7); announceKill(TYPES[ev[1]], ev[2], ev[3]); }
      if (ev[0] === "kk" && nums(ev.slice(1), 3)) thaKK(ev[1], ev[2], ev[3] ? 1 : 0, null);
      if (ev[0] === "khoi") toaKhoi(V(ev[1], ev[2], ev[3]));
      if (ev[0] === "hit") announceHit(ev[1], ev[2], String(ev[3]), !!ev[4], ev[5] !== 0), ev[2] === myId() && ev[6] && soiTrung(ev[6], String(ev[3]), !!ev[4]);
    }
    if (Array.isArray(m.f)) m.f.forEach((v, i) => { if (flags[i] && Number.isFinite(v)) setFlag(flags[i], v); });
    if (Array.isArray(m.b)) window.Doi.diem(m.b);
    if (m.o !== null && over === null) end(m.o);
  }

  // ---------- Vòng lặp ----------
  let last = performance.now(), mapT = 0;
  // máy đuối: hạ độ nét, tầm cây chi tiết và mật độ cỏ dần, nấc cuối tắt bóng đổ
  let nac = 0;
  function apGiam() {
    giam = ((muc.khoi ? 1 : [1, 0.85, 0.7, 0.55][nac]) * cd.net) / 100; // mức Thấp không hạ nét: khối trơn mà nhoè thì khó nhìn
    if (!rung) return resize();
    rung.he = [1, 0.85, 0.65, 0.45][nac]; coXanh.he = cd.co ? [1, 0.7, 0.4, 0.2][nac] : 0;
    hk.bat({ ao: muc.ao && cd.tia && !nac, tia: muc.tia && cd.tia && !nac });
    st.den.castShadow = hi && cd.bong && nac < 3;
    st.sang = cd.sang / 100; hat.bat = cd.hat;
    resize();
  }
  const tune = NM.tuChinh(3, (l) => { nac = l; apGiam(); if (l === 3 && muc.ten !== "nhe") say("Máy đang đuối: tạm dừng, vào Cài đặt chọn đồ hoạ Thấp cho mượt"); });
  // Đổi đồ hoạ giữa trận: bộ hình chung tự thay cây, cỏ, đất, bóng, hậu kỳ; ở đây chỉ đặt lại phần của trò.
  MucHinh.khiDoi = async () => { if (!kho) return location.reload(); await D.doiMuc(kho); hi = !!muc.bong; chop.visible = hi; nac = 0; tune.lai(); apGiam(); };
  NM.chayNgam((dt) => { if (world && net?.host) step(dt); });
  function frame(t) {
    requestAnimationFrame(frame);
    const raw = Math.max(0, (t - last) / 1000), dt = Math.min(0.05, raw);
    last = t;
    tune(raw, playing);
    D.G.uGio.value += dt * (0.6 + Math.hypot(gioNow[0], gioNow[1]) * 0.09); hat.step(dt);
    if (world && (net || (playing && over === null))) step(dt);
    const nhin = me ? null : nhinSanh(t, dt); // chỗ đặt phương tiện trưng bày, nếu đang ngắm nó
    chopT = Math.max(0, chopT - dt); if (!nhin) chop.intensity = chopT > 0 ? chopM * (chopT / chopDai) : 0;
    const cao = camera.position.y - ground(camera.position.x, camera.position.z);
    coXanh.hien = cao < 40;
    if (gio === "dem") { const bat = !!me && playing && !isAir(me.type); denXe.visible = bat; if (bat) { const f = fwd(me.yaw); denXe.position.copy(me.pos).addScaledVector(f, 4.2).setY(me.pos.y + 1.6); denXe.target.position.copy(me.pos).addScaledVector(f, 40).setY(me.pos.y - 1); } }
    for (const e of ents) chonBan(e.luoi, e.pos);
    for (const w of wrecks) chonBan(w.luoi, w.pos);
    for (const f of rois) chonBan(f.luoi, f.pos);
    D.G.uGan.value = me && !isAir(me.type) ? (zoomed ? 16 : 11) : 0; // cành lá sát ống kính mờ đi, khỏi che xe mình
    rung.capNhat(camera);
    st.theo(me ? me.pos : nhin || V(), nhin ? 45 : me && !isAir(me.type) ? (zoomed ? 110 : 60) : me ? Math.min(240, 70 + cao * 0.9) : 240); // vùng đổ bóng đi theo người chơi
    hk.ve(scene, camera);
    if (me && playing) soi.ve(dt); else soi.tat();
    tiengNen(dt);
    veLop(dt);
  }
  function step(dt) {
    now += dt;
    thoiGio();
    const host = !net || net.host;
    stepKK(dt);
    if (host && hon && over === null) { hon.het = Math.max(0, hon.het - dt); const t = S.honThang(hon.diem, hon.het); if (t !== null) end(t); }
    if (host && over === null && mode === "giu" && wave && waveT > (wave < S.GIU_DOT ? 12 : 1) && !conDich()) { waveT = wave < S.GIU_DOT ? 12 : 1; if (wave < S.GIU_DOT) say(`Đã chặn đợt ${wave}! 12 giây nữa tới đợt kế`); }
    if (host && over === null && (waveT -= dt) <= 0) { spawnWave(); waveT = mode === "giu" ? 100 : [26, 22, 19][level]; }
    for (const e of ents) {
      if (e.dead) continue;
      const before = e.pos.clone();
      e.cd -= dt; e.cd2 -= dt;
      if (e.salvoQ && (e.salvoQ.t -= dt) <= 0) {
        const q = e.salvoQ;
        e.salvoing = true;
        fire(e, q.w, q.vel.clone().multiplyScalar(0.985 + Math.random() * 0.03).add(V((Math.random() - 0.5) * 3, 0, (Math.random() - 0.5) * 3)));
        e.salvoing = false;
        q.t = 0.2;
        if (--q.n <= 0) e.salvoQ = null;
      }
      if (e === me) { if (playing && over === null) controlMe(dt); else if (isAir(e.type) && !U[e.type].heli) { steerPlane(e, fwd(e.yaw, 0), dt, 1); movePlane(e, dt); } }
      else if (!host) { // khách: trượt mượt tới vị trí trong ảnh chụp
        const k = Math.min(1, dt * 10), to = e.to;
        if (to) {
          e.pos.lerp(to.pos, k);
          e.yaw += angDiff(to.yaw, e.yaw) * k; e.pitch += (to.pitch - e.pitch) * k; e.roll += (to.roll - e.roll) * k; e.aimYaw += angDiff(to.aimYaw, e.aimYaw) * k;
        }
      } else if (e.remote) { /* xe của khách: vị trí do khách gửi */ }
      else if (e.type === "tower") aiTower(e);
      else if (e.type === "hq") { /* đứng yên */ }
      else if (isGround(e.type)) aiGround(e, dt);
      else if (U[e.type].heli) aiHeli(e, dt);
      else aiPlane(e, dt);
      if (e.dead) continue;
      if (e.burnT > now) { // đang cháy: mất máu dần, bốc lửa
        if (host) damage(e, 6 * dt, e.burnBy);
        if (Math.random() < dt * 14) puff(e.pos.clone().add(V((Math.random() - 0.5) * 2, BODY[e.type][1] + 1, (Math.random() - 0.5) * 2)), 1.3, Math.random() < 0.5 ? 0xff8a2a : 0xffc04a, 0.5, 4);
        if (e.dead) continue;
      }
      if (host && !e.ai && !isBuilding(e.type) && e.hp < e.max && oNha(e)) e.hp = Math.min(e.max, e.hp + e.max * 0.05 * dt);
      e.vel.copy(e.pos).sub(before).divideScalar(dt || 1);
      e.g.visible = !(e === me && zoomed && !isAir(e.type)); // ngắm: ẩn xe mình kẻo nòng che ống kính
      e.g.position.copy(e.pos);
      e.lac = (e.lac || 0) + (e.lacV || 0) * dt; e.lacV = ((e.lacV || 0) - e.lac * 90 * dt) * Math.exp(-dt * 5); // thân nhún khi pháo giật
      const lg = e.turret ? angDiff(e.aimYaw, e.yaw) : 0;
      e.g.rotation.set(e.pitch + (e.dam || 0) - e.lac * Math.cos(lg), e.yaw, e.roll - e.lac * Math.sin(lg) * 0.8);
      if (e.turret) {
        const lech = angDiff(e.aimYaw, e.yaw);
        e.turret.rotation.y = lech;
        if (e === me && e.type === "tank_pk") e.gunP = lookPitch;
        e.gunA += clamp(e.gunP - e.gunA, dt * 1.6); e.giat = Math.max(0, e.giat - dt * 1.7);
        e.gun.rotation.x = lim(e.gunA - e.pitch * Math.cos(lech), -0.16, 1.2);
        e.gunZ ??= e.gun.position.z; e.gun.position.z = e.gunZ + (e.giat > 0.85 ? (1 - e.giat) / 0.15 : e.giat / 0.85) * 0.75; // nòng giật lùi nhanh rồi đẩy ra từ từ
      }
      for (const p of e.props) p.rotation.z += dt * 40;
      if (e.rotor) e.rotor.rotation.y += dt * 28;
      if (hi && isAir(e.type) && !U[e.type].heli && Math.abs(e.roll) > 0.75 && (e.vetT = (e.vetT || 0) - dt) <= 0) { // vệt hơi nước ở đầu cánh khi ngoặt gắt
        e.vetT = 0.04; for (const s of [-1, 1]) puff(V(s * BODY[e.type][0] * 0.95, 0.1, 0.5).applyEuler(e.g.rotation).add(e.pos), 0.28, 0xf2f6fa, 0.9, 0);
      }
      // bụi sau xích khi xe chạy, khói khi xe hỏng nặng
      if (isGround(e.type) && e.vel.lengthSq() > 9) {
        const f = fwd(e.yaw);
        if ((e.dustT -= dt) <= 0) { for (const s of [-1, 1]) puff(e.pos.clone().add(V(f.x * -3.4 - f.z * s * 1.6, 0.5, f.z * -3.4 + f.x * s * 1.6)), 0.8 + Math.random() * 0.4, 0xa8977a, 0.9 + Math.random() * 0.5, 0.7); e.dustT = hi ? 0.14 : 0.35; }
        if (e.pos.distanceToSquared(camera.position) < 170 ** 2 && (e.vetD = (e.vetD || 0) + e.vel.length() * dt) > 1) { e.vetD = 0; const n = e.type === "tank_nang" ? 2 : 1.65; for (const s of [-1, 1]) vetXich.them(e.pos.x - f.x * 2.6 - f.z * s * n, e.pos.z - f.z * 2.6 + f.x * s * n, e.yaw, e.type === "tank_nang" ? 0.8 : 0.58); }
        quatCay(e.pos.x + f.x * 2, e.pos.z + f.z * 2, 2.9, e.vel.x, e.vel.z);
        for (const o of nhaCua) if (!o.sap && Math.hypot(o.x - e.pos.x, o.z - e.pos.z) < o.r + 0.8) sapNha(o);
      }
      if (e.hp < e.max * 0.45 && (e.smokeT -= dt) <= 0) { puff(e.pos.clone().add(V(0, BODY[e.type][1] + 1, 0)), isBuilding(e.type) ? 5 : 1.6, 0x3b3936, 1.6, 4); e.smokeT = isAir(e.type) ? 0.06 : 0.3; }
    }
    ents = ents.filter((e) => !e.dead);
    stepShots(dt);
    stepMan(dt); stepRoi(dt); stepTia(dt);
    fx.step(dt);
    for (const n of nga) { // cây đang ngã: nhanh dần như con lắc ngược
      n.c.v += Math.sin(n.c.a) * 5 * dt; n.c.a = Math.min(1.5, n.c.a + n.c.v * dt);
      rung.nga(n.c.ten, n.c.i, n.c.a, n.dx, n.dz);
    }
    nga = nga.filter((n) => n.c.a < 1.5);
    for (const d of debris) {
      d.t -= dt;
      d.v.y -= S.G * dt;
      d.m.position.addScaledVector(d.v, dt);
      d.m.rotation.x += d.spin * dt; d.m.rotation.z += d.spin * 0.7 * dt;
      const gh = ground(d.m.position.x, d.m.position.z);
      if (d.m.position.y < gh) { d.m.position.y = gh; d.v.multiplyScalar(0.3); d.v.y = Math.abs(d.v.y); d.spin *= 0.5; }
    }
    debris = debris.filter((d) => d.t > 0);
    debris.forEach((d, i) => { d.m.updateMatrix(); shards.setMatrixAt(i, d.m.matrix); });
    shards.count = debris.length;
    shards.instanceMatrix.needsUpdate = true;
    for (const w of wrecks) {
      w.t -= dt;
      if (w.t > 60 && (w.smokeT -= dt) <= 0) { // xác xe: lửa liếm sát thân, khói đen cuộn lên cao
        const c = w.big ? 2.6 : 1; w.smokeT = hi ? 0.13 : 0.26;
        puff(w.pos.clone().add(V((Math.random() - 0.5) * 2 * c, (w.big ? 7 : 2) + Math.random(), (Math.random() - 0.5) * 2.6 * c)), 1.3 * c, 0x282624, 2.4, 4);
        if (w.t > 68) for (let i = 0; i < (hi ? 2 : 1); i++) puff(w.pos.clone().add(V((Math.random() - 0.5) * 2.2 * c, (w.big ? 5 : 1.5) + Math.random() * 0.6, (Math.random() - 0.5) * 3 * c)), (0.45 + Math.random() * 0.4) * c, i ? 0xff8a2a : 0xffb13a, 0.45 + Math.random() * 0.25, 3);
      }
      if (w.t <= 0) { boXac(w); w.dead = true; }
    }
    wrecks = wrecks.filter((w) => !w.dead);
    if (flags.length && host && over === null) stepFlags(dt);
    if (net) {
      if (net.host && (snapT -= dt) <= 0) { hostSnapshot(); snapT = 0.1; }
      if (xinLuc && !me && playing && over === null && performance.now() > xinLuc) { netSend({ t: "crash" }); xinXe(); } // bỏ xe cũ nếu chủ phòng còn giữ
      if (!net.host && me && playing && (meT -= dt) <= 0) {
        netSend({ t: "me", p: [me.pos.x, me.pos.y, me.pos.z, me.yaw, me.pitch, me.roll, me.aimYaw, me.speed].map((n) => +n.toFixed(2)) });
        meT = 1 / 15;
      }
    }
    updateCamera(dt);
    hud(dt);
  }

  // ---------- Mảnh văng, xác xe ----------
  const burnt = new T.MeshStandardMaterial({ color: 0x2b2622, roughness: 0.9 }), debrisGeo = new T.BoxGeometry(1, 1, 1);
  const shards = new T.InstancedMesh(debrisGeo, burnt, 160);
  shards.count = 0; shards.frustumCulled = false;
  scene.add(shards);
  let debris = [], wrecks = [];
  function shrapnel(p, n, size) {
    for (let k = 0; k < n && debris.length < 160; k++) {
      const m = new T.Object3D();
      m.scale.set(size * (0.3 + Math.random()), size * (0.2 + Math.random() * 0.5), size * (0.3 + Math.random()));
      m.position.copy(p);
      debris.push({ m, v: V((Math.random() - 0.5) * 26, 8 + Math.random() * 16, (Math.random() - 0.5) * 26), spin: 4 + Math.random() * 8, t: 2.2 + Math.random() });
    }
  }
  let rois = [], bays = []; // máy bay đang rơi, tháp pháo đang văng
  const boXac = (w) => { scene.remove(w.g); if (w.thap) scene.remove(w.thap); };
  function stepRoi(dt) {
    for (const f of rois) {
      f.v.y -= S.G * 0.9 * dt; f.v.multiplyScalar(1 - dt * 0.08); f.pos.addScaledVector(f.v, dt);
      f.roll += f.q * dt; f.yaw += f.xoay * dt; f.pitch += (Math.atan2(f.v.y, Math.hypot(f.v.x, f.v.z)) * 0.9 - f.pitch) * Math.min(1, dt * 1.6);
      f.g.position.copy(f.pos); f.g.rotation.set(f.pitch, f.yaw, f.roll); if (f.rotor) f.rotor.rotation.y += dt * 9;
      if ((f.khoiT -= dt) <= 0) { f.khoiT = hi ? 0.035 : 0.07; puff(lech(f.pos, 1.5), 1.5, 0x262422, 2.6, 1); puff(lech(f.pos, 1.2), 1.1, Math.random() < 0.5 ? 0xff8a2a : 0xffb13a, 0.35, 1); }
      if (f.pos.y < ground(f.pos.x, f.pos.z) + 1) { f.xong = true; scene.remove(f.g); boom(f.pos.clone(), f.r, S.height(f.pos.x, f.pos.z) < 0); shrapnel(f.pos.clone().setY(f.pos.y + 1), 12, 1); }
    }
    rois = rois.filter((f) => !f.xong);
    for (const b of bays) {
      b.v.y -= S.G * 1.3 * dt; b.g.position.addScaledVector(b.v, dt); b.g.rotation.x += b.x * dt; b.g.rotation.z += b.z * dt;
      if (Math.random() < dt * 25) puff(b.g.position.clone(), 0.8, 0x3a3633, 1.1, 1);
      const san = ground(b.g.position.x, b.g.position.z) + 0.35;
      if (b.g.position.y < san && b.v.y < 0) { b.g.position.y = san; b.xong = true; puff(b.g.position.clone(), 2, 0x9c8a6c, 1, 1); phat("trungGiap", { p: b.g.position, toc: 0.6 }); }
    }
    bays = bays.filter((b) => !b.xong);
  }
  // Xe, nhà bị phá để lại xác cháy đen, bốc khói một lúc rồi biến mất.
  function makeWreck(e) {
    if (isAir(e.type)) { // còn trên trời: bốc cháy, xoay tròn rơi xuống
      if (e.pos.y - ground(e.pos.x, e.pos.z) < 5) return;
      scene.add(e.g); e.g.visible = true;
      rois.push({ g: e.g, luoi: e.luoi, pos: e.pos.clone(), v: e.vel.lengthSq() > 4 ? e.vel.clone().clampLength(0, 150) : fwd(e.yaw, e.pitch).multiplyScalar(e.speed || 10), yaw: e.yaw, pitch: e.pitch, roll: e.roll, q: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 3), xoay: U[e.type].heli ? 5 : 0.4, rotor: e.rotor, r: e.type === "plane_no" ? 14 : 9, khoiT: 0 });
      return;
    }
    D.chay(kho, e.g);
    const w0 = { g: e.g, luoi: e.luoi, pos: e.pos.clone(), t: 90, smokeT: 0, big: isBuilding(e.type), thap: null };
    if (e.turret && !isBuilding(e.type) && (e.noKho || Math.random() < 0.35)) { // nổ kho đạn: tháp pháo văng lên trời
      scene.add(e.g); e.g.updateMatrixWorld(true); scene.attach(e.turret);
      bays.push({ g: e.turret, v: V((Math.random() - 0.5) * 9, 15 + Math.random() * 7, (Math.random() - 0.5) * 9), x: (Math.random() - 0.5) * 5, z: (Math.random() - 0.5) * 5 }); w0.thap = e.turret;
      for (let k = 0; k < 6; k++) puff(e.pos.clone().add(V(0, 2.5 + k * 1.3, 0)), 1.5 - k * 0.12, k % 2 ? 0xffb13a : 0xff8a2a, 0.45 + k * 0.09, 12); // cột lửa phụt lên từ thân xe
      e.turret = null;
    }
    if (e.turret && !isBuilding(e.type)) { e.turret.rotation.z = 0.35; e.turret.position.y += 0.4; e.gun.rotation.x = -0.14; }
    if (isBuilding(e.type)) e.g.scale.y = 0.45;
    scene.add(e.g);
    e.g.visible = true; // có thể đang ẩn vì ngắm
    wrecks.push(w0);
    while (wrecks.length > 24) boXac(wrecks.shift());
  }

  // ---------- Chiếm cờ ----------
  let mode = "can-cu", flags = [], hon = null; // hon: tỉ số Hỗn chiến { diem: [Xanh, Đỏ], het: giây còn lại }
  const FLAG_C = [new T.Color(TEAM[0]), new T.Color(0xf2f2f2), new T.Color(TEAM[1])];
  function makeFlags() {
    flags = S.points().map(([x, z], i) => {
      const y = ground(x, z), g = new T.Group(), cloth = new T.MeshStandardMaterial({ color: 0xf2f2f2, side: T.DoubleSide, roughness: 0.9 }), ringM = new T.MeshBasicMaterial({ color: 0xf2f2f2, transparent: true, opacity: 0.5, depthWrite: false });
      const pole = hinh.N.tru(0.12, 0.2, 16, hinh.N.mau.TRANG), chan = hinh.N.tru(1.1, 1.5, 0.8, hinh.N.mau.BT, 8), cot = new T.Group(); pole.position.y = 8; cot.add(pole, chan); g.add(D.gopVat(kho, cot));
      const flag = new T.Mesh(new T.PlaneGeometry(6, 3.6, 12, 4), cloth), p = flag.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 1.5) * 0.09 * (p.getX(k) + 3)); flag.geometry.computeVertexNormals(); flag.castShadow = hi; flag.position.set(3, 14, 0); g.add(flag);
      const ring = new T.Mesh(new T.RingGeometry(28.6, 29.6, 96).rotateX(-Math.PI / 2), ringM), q = ring.geometry.attributes.position; for (let k = 0; k < q.count; k++) q.setY(k, ground(x + q.getX(k), z + q.getZ(k)) - y + 0.5); g.add(ring); // vòng chiếm cờ ôm theo mặt đất
      g.position.set(x, y, z);
      scene.add(g);
      return { name: "ABC"[i], pos: V(x, y, z), prog: 0, own: -1, g, flag, cloth, ringM };
    });
  }
  // prog: −1 = phe Xanh giữ hẳn, +1 = phe Đỏ giữ hẳn. own đổi khi kéo đầy hoặc khi bị kéo qua 0.
  function setFlag(f, prog) {
    f.prog = prog;
    const before = f.own;
    if (prog <= -1) f.own = 0; else if (prog >= 1) f.own = 1; else if ((f.own === 0 && prog > 0) || (f.own === 1 && prog < 0)) f.own = -1;
    if (before !== f.own) say(f.own < 0 ? `Điểm ${f.name} bị mất` : `Phe ${TEAM_NAME[f.own]} chiếm điểm ${f.name}`);
    const c = prog < 0 ? FLAG_C[1].clone().lerp(FLAG_C[0], -prog) : FLAG_C[1].clone().lerp(FLAG_C[2], prog);
    f.cloth.color.copy(c); f.ringM.color.copy(c);
    f.flag.position.y = 6 + 8 * Math.abs(prog);
  }
  function stepFlags(dt) {
    const held = [0, 0];
    for (const f of flags) {
      const n = [0, 0];
      for (const e of ents) if (!e.dead && isGround(e.type) && Math.hypot(e.pos.x - f.pos.x, e.pos.z - f.pos.z) < 30) n[e.team]++;
      let p = f.prog;
      if (n[0] && !n[1]) p -= dt * 0.08 * Math.min(3, n[0]);
      if (n[1] && !n[0]) p += dt * 0.08 * Math.min(3, n[1]);
      setFlag(f, clamp(p, 1));
      f.g.children[1].rotation.y = Math.sin(now * 2) * 0.2;
      if (f.own >= 0) held[f.own]++;
    }
    // phe giữ nhiều điểm hơn làm Sở chỉ huy địch mất máu dần
    if (held[0] !== held[1]) { const win = held[0] > held[1] ? 0 : 1, h = hq(1 - win); if (h) damage(h, Math.abs(held[0] - held[1]) * 3.5 * dt, null); }
  }

  // ---------- HUD ----------
  const mapCtx = $("map").getContext("2d");
  let rangeT = 0;
  function hud(dt) {
    const bars = document.querySelectorAll("#bases i");
    for (const team of [0, 1]) { const h = hq(team); bars[+(team !== myTeam)].style.width = (hon ? Math.min(1, hon.diem[team] / S.HON.diem) : h ? h.hp / h.max : 0) * 100 + "%"; }
    const giu = mode === "giu"; // không có căn cứ địch: thanh bên phải đếm đợt
    $("bar-ta").textContent = hon ? `Phe ta · ${hon.diem[myTeam]}/${S.HON.diem}` : giu && myTeam ? `Đợt ${Math.min(wave, S.GIU_DOT)}/${S.GIU_DOT}` : "Căn cứ ta";
    $("bar-dich").textContent = hon ? `Phe địch · ${hon.diem[1 - myTeam]}/${S.HON.diem}` : giu && myTeam ? "Căn cứ địch" : giu ? `Đợt ${Math.min(wave, S.GIU_DOT)}/${S.GIU_DOT} · Còn ${conDich()} địch` : "Căn cứ địch";
    if (giu) bars[+!myTeam].style.width = (Math.min(wave, S.GIU_DOT) / S.GIU_DOT) * 100 + "%";
    if (me && !me.dead) {
      const u = me.u;
      $("me-hp").style.width = Math.max(0, (me.hp / me.max) * 100) + "%";
      $("me-cd").style.width = Math.min(100, (1 - Math.max(0, me.cd) / u.weapon.cd) * 100) + "%";
      const st = [];
      if (me.trackT > now) st.push("Đứt xích " + Math.ceil(me.trackT - now) + "s");
      if (me.jamT > now) st.push("Kẹt tháp pháo " + Math.ceil(me.jamT - now) + "s");
      if (me.burnT > now) st.push("Đang cháy!");
      if (me.hp < me.max && oNha(me)) st.push("Đang được vá ở căn cứ");
      else if (!isAir(me.type) && hong(me) && !(me.suaCho > now) && !touch) st.push("R: sửa xe");
      if (kk.co && !touch) st.push(`T: không kích ×${kk.co}`);
      if (touch) $("t-kk").hidden = !kk.co;
      if (touch && !isAir(me.type)) { $("t-sua").hidden = !hong(me) || me.suaCho > now; $("t-sua").classList.toggle("bat", me.suaT > 0); $("t-khoi").style.setProperty("--nap", 1 - Math.max(0, (me.khoiCho || 0) - now) / KHOI_CHO); }
      if (isAir(me.type)) st.unshift(`Ga ${Math.round(me.speed)} · Cao ${Math.round(me.pos.y - ground(me.pos.x, me.pos.z))} m` + (u.alt && !touch ? ` · ${u.alt.kind === "bomb" ? "Bom" : "Tên lửa"} ${me.cd2 <= 0 ? "sẵn sàng" : "đang nạp"}` : ""));
      $("me-phu").textContent = st.join(" · ");
      $("tam").classList.toggle("san", me.cd <= 0);
      if (touch) {
        $("ban").style.setProperty("--nap", u.weapon.cd > 0.6 ? 1 - Math.max(0, me.cd) / u.weapon.cd : 0);
        if (u.alt) $("phu").style.setProperty("--nap", 1 - Math.max(0, me.cd2) / u.alt.cd);
      }
    }
    $("dem").textContent = "Hạ " + kills;
    $("co").hidden = !flags.length && !hon;
    if (hon) $("co").innerHTML = `<b class="gio">${hon.het > 0 ? phutGiay(hon.het) : "Ai hạ trước thắng"}</b>`;
    if (flags.length) $("co").innerHTML = flags.map((f) => `<b class="${["xanh", "trung", "do"][f.own + 1]}">${f.name}</b>`).join("");
    if (zoomed && me && !isAir(me.type) && (rangeT -= dt) <= 0) { rangeT = 0.15; $("ngam-cu").textContent = Math.round(aimPoint().distanceTo(me.pos)) + " m"; }
    if ((mapT -= dt) > 0) return;
    mapT = 0.2;
    const W = 180, H = 112, sx = W / (S.SIZE.w + 160), sz = H / (S.SIZE.d + 100);
    mapCtx.clearRect(0, 0, W, H);
    mapCtx.drawImage(mapBg, 0, 0);
    for (const f of flags) { mapCtx.strokeStyle = ["#6ec3ff", "#fff", "#ff5a4a"][f.own + 1]; mapCtx.lineWidth = 2; mapCtx.beginPath(); mapCtx.arc(W / 2 + f.pos.x * sx, H / 2 + f.pos.z * sz, 4, 0, 7); mapCtx.stroke(); }
    for (const e of ents) {
      mapCtx.fillStyle = e === me ? "#fff" : e.team ? "#ff5a4a" : "#6ec3ff";
      const r = e === me ? 4.5 : e.type === "hq" ? 6 : e.type === "tower" ? 3 : isAir(e.type) ? 2.6 : 2.2;
      if (isAir(e.type) && e !== me) { mapCtx.beginPath(); mapCtx.arc(W / 2 + e.pos.x * sx, H / 2 + e.pos.z * sz, r / 1.4, 0, 7); mapCtx.fill(); }
      else mapCtx.fillRect(W / 2 + e.pos.x * sx - r / 2, H / 2 + e.pos.z * sz - r / 2, r, r);
    }
  }
  // ---------- Dấu báo trên màn hình ----------
  const proj = V(), tieu = { e: null, gan: false, roi: null, bom: false, don: null, t: 0 }; // tieu: địch gần tâm nhất, điểm rơi của đạn, chỗ cần bắn đón
  function manHinh(p) { proj.copy(p).project(camera); return { x: (proj.x * 0.5 + 0.5) * lop2.width, y: (0.5 - proj.y * 0.5) * lop2.height, truoc: proj.z < 1 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05 }; }
  function roiThu(p, v, w) { // bay thử một viên với gió hiện tại, trả về chỗ chạm
    const s = { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, g: w.g, cg: S.chiuGio(w) }, h = w.cau ? 0.08 : 0.04;
    for (let i = 0; i < 500; i++) {
      if (S.stepShot(s, h, gioNow)) break;
      if (!w.cau && ents.some((e) => !e.dead && e.team !== myTeam && (e.pos.x - s.x) ** 2 + (e.pos.y + BODY[e.type][1] - s.y) ** 2 + (e.pos.z - s.z) ** 2 < BODY[e.type][0] ** 2)) break;
    }
    return V(s.x, s.y, s.z);
  }
  function doTieu() {
    const air = isAir(me.type), u = me.u, tam = S.nhin(gio, thoiTiet) * (level === 2 && !net ? 0.55 : 1), f = V(); camera.getWorldDirection(f);
    let bd = 0.13; tieu.e = null; tieu.roi = tieu.don = null; tieu.bom = false;
    for (const e of ents) {
      if (e.dead || e.team === myTeam) continue;
      const q = V(0, BODY[e.type][1], 0).add(e.pos), d = q.distanceTo(camera.position);
      e.lo = d < (isAir(e.type) || air ? 1300 : 700) * tam && !khuat(camera.position, q) && (isAir(e.type) || d < 90 || S.sees(camera.position, q.clone().setY(q.y + 1)));
      if (!e.lo) continue;
      const a = q.sub(camera.position).angleTo(f); if (a < bd) { bd = a; tieu.e = e; }
    }
    tieu.gan = !!tieu.e && bd < Math.max(0.03, (BODY[tieu.e.type][0] * 1.6) / tieu.e.pos.distanceTo(camera.position));
    if (!cd.diem || (level === 2 && !net)) return;
    const mui = air && !u.heli ? fwd(me.yaw, me.pitch) : fwd(lookYaw, lookPitch);
    if (!air && u.weapon.g) tieu.roi = roiThu(muzzle(me), nhamBan(me), u.weapon);
    else if (u.alt) { tieu.bom = u.alt.kind === "bomb"; tieu.roi = roiThu(muzzle(me), mui.multiplyScalar(tieu.bom ? me.speed : u.alt.v + (u.heli ? 0 : me.speed)), u.alt); }
    if (tieu.e && !u.weapon.g && tieu.e.vel.lengthSq() > 25) { // súng máy: bắn đón trước mục tiêu đang chạy
      const v = u.weapon.v + (air && !u.heli ? me.speed : 0); let t = 0; for (let i = 0; i < 3; i++) t = tieu.e.pos.clone().addScaledVector(tieu.e.vel, t).distanceTo(me.pos) / v;
      if (t < 1.4) tieu.don = { e: tieu.e, t };
    }
  }
  function veLop(dt) {
    const k = lop2.width / innerWidth, Wd = lop2.width, H = lop2.height, cx = Wd / 2, cy = H / 2;
    hx.clearRect(0, 0, Wd, H);
    if (!me || !playing || me.dead) return;
    if ((tieu.t -= dt) <= 0) { tieu.t = 0.1; doTieu(); }
    const chu = (t, x, y, co, mau, dam = 700) => { hx.font = `${dam} ${co * k}px system-ui`; hx.fillStyle = mau; hx.fillText(t, x, y); };
    hx.textAlign = "center"; hx.shadowColor = "rgba(0,0,0,.8)"; hx.shadowBlur = 3 * k;
    const muiTen = (x, y, c, mau) => { hx.fillStyle = mau; hx.beginPath(); hx.moveTo(x, y); hx.lineTo(x - c * k, y - c * 1.3 * k); hx.lineTo(x + c * k, y - c * 1.3 * k); hx.fill(); };
    for (const f of flags) { const s = manHinh(V(f.pos.x, f.pos.y + 19, f.pos.z)); if (!s.truoc) continue; hx.globalAlpha = 0.85; hx.fillStyle = ["#2f78d6", "rgba(40,40,40,.7)", "#cf3b31"][f.own + 1]; hx.beginPath(); hx.arc(s.x, s.y, 10 * k, 0, 7); hx.fill(); hx.strokeStyle = "#fff"; hx.lineWidth = 1.5 * k; hx.stroke(); chu(f.name, s.x, s.y + 4 * k, 12, "#fff", 800); chu(Math.round(f.pos.distanceTo(me.pos)) + " m", s.x, s.y + 22 * k, 10, "#fff"); hx.globalAlpha = 1; }
    for (const e of ents) {
      if (e === me || e.dead) continue;
      const ta = e.team === myTeam, d = e.pos.distanceTo(me.pos);
      if (ta ? d > 350 || isBuilding(e.type) : !e.lo && e.type !== "hq") continue;
      const s = manHinh(V(0, isBuilding(e.type) ? (e.type === "hq" ? 27 : 13) : isAir(e.type) ? 3.5 : 5, 0).add(e.pos)); if (!s.truoc) continue;
      if (ta) { hx.globalAlpha = 0.75; muiTen(s.x, s.y, 4, "#6ec3ff"); hx.globalAlpha = 1; if (net && e.owner >= 0) chu(mic.ten(e.owner), s.x, s.y - 10 * k, 11, "#bfe3ff"); continue; }
      muiTen(s.x, s.y, e === tieu.e || e.at ? 6 : 4.5, e.at ? "#ffc93a" : "#ff5a4a");
      if (e === tieu.e || e.type === "hq") chu((e === tieu.e ? (e.at ? "Át chủ bài · " : "") + U[e.type].ten + " · " : "") + Math.round(d) + " m", s.x, s.y - 12 * k, 11, "#ffd9d3");
      if (e === tieu.e) { const w = 46 * k; hx.fillStyle = "rgba(0,0,0,.55)"; hx.fillRect(s.x - w / 2, s.y - 30 * k, w, 4 * k); hx.fillStyle = "#ff6a55"; hx.fillRect(s.x - w / 2, s.y - 30 * k, w * lim(e.hp / e.max, 0, 1), 4 * k); }
    }
    if (tieu.roi) {
      const s = manHinh(tieu.roi);
      if (s.truoc) {
        const trung = ents.some((e) => !e.dead && e.team !== myTeam && !isAir(e.type) && e.pos.distanceTo(tieu.roi) < BODY[e.type][0] + (tieu.bom ? U[me.type].alt.r * 0.5 : 1.5));
        hx.strokeStyle = hx.fillStyle = trung ? "#7dff9a" : "#ffb03a"; hx.lineWidth = 1.8 * k;
        if (tieu.bom) { const c = 13 * k; hx.beginPath(); hx.arc(s.x, s.y, c, 0, 7); hx.moveTo(s.x - c * 1.5, s.y); hx.lineTo(s.x - c * 0.5, s.y); hx.moveTo(s.x + c * 0.5, s.y); hx.lineTo(s.x + c * 1.5, s.y); hx.stroke(); }
        else { const c = 5 * k; hx.beginPath(); hx.moveTo(s.x, s.y - c); hx.lineTo(s.x + c, s.y); hx.lineTo(s.x, s.y + c); hx.lineTo(s.x - c, s.y); hx.closePath(); hx.stroke(); hx.fillRect(s.x - k, s.y - k, 2 * k, 2 * k); }
      }
    }
    if (isAir(me.type) && !U[me.type].heli) { const s = manHinh(fwd(me.yaw, me.pitch).multiplyScalar(260).add(me.pos)); if (s.truoc) { hx.strokeStyle = "#fff"; hx.lineWidth = 1.6 * k; const c = 6 * k; hx.beginPath(); hx.arc(s.x, s.y, c * 0.6, 0, 7); hx.moveTo(s.x - c * 2, s.y); hx.lineTo(s.x - c * 0.8, s.y); hx.moveTo(s.x + c * 0.8, s.y); hx.lineTo(s.x + c * 2, s.y); hx.moveTo(s.x, s.y - c * 0.8); hx.lineTo(s.x, s.y - c * 1.6); hx.stroke(); } } // mũi máy bay: súng bắn về đây
    if (tieu.don && !tieu.don.e.dead) { const s = manHinh(tieu.don.e.pos.clone().addScaledVector(tieu.don.e.vel, tieu.don.t)); if (s.truoc) { hx.strokeStyle = "#ff5a4a"; hx.lineWidth = 2 * k; hx.beginPath(); hx.arc(s.x, s.y, 9 * k, 0, 7); hx.stroke(); hx.fillStyle = "#ff5a4a"; hx.fillRect(s.x - 1.5 * k, s.y - 1.5 * k, 3 * k, 3 * k); } }
    for (const h of huong) { h.t -= dt; const R = Math.min(Wd, H) * 0.32, a = -Math.PI / 2 - angDiff(yawOf(h.x - me.pos.x, h.z - me.pos.z), lookYaw); hx.strokeStyle = `rgba(255,40,30,${lim(h.t, 0, 1) * 0.8})`; hx.lineWidth = 8 * k; hx.beginPath(); hx.arc(cx, cy, R, a - 0.16, a + 0.16); hx.stroke(); }
    huong = huong.filter((h) => h.t > 0);
    if ((trungT -= dt) > 0) { const c = (trungHa ? 13 : 9) * k, b = c * 0.45; hx.strokeStyle = trungHa ? "#ff4a3d" : "#fff"; hx.lineWidth = (trungHa ? 3 : 2) * k; hx.beginPath(); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { hx.moveTo(cx + i * b, cy + j * b); hx.lineTo(cx + i * c, cy + j * c); } hx.stroke(); }
    if (haCuoi && (haCuoi.t -= dt) > 0) { hx.globalAlpha = Math.min(1, haCuoi.t * 2); chu(haCuoi.chu, cx, cy + H * 0.2, 20, "#fff", 800); if (haCuoi.phu) chu(haCuoi.phu, cx, cy + H * 0.2 + 19 * k, 13, "#ffd34a", 800); hx.globalAlpha = 1; }
    if (me.suaT > 0) { const w = 150 * k, y = cy + H * 0.12; hx.fillStyle = "rgba(0,0,0,.5)"; hx.fillRect(cx - w / 2, y, w, 7 * k); hx.fillStyle = "#ffd34a"; hx.fillRect(cx - w / 2, y, w * (1 - me.suaT / SUA), 7 * k); chu("Đang sửa xe, đừng di chuyển", cx, y - 6 * k, 12, "#fff"); }
    hx.shadowBlur = 0;
    if (net) window.Doi.ve(hx, k, (p) => { const s = manHinh(V(...p)); return { x: s.x, y: s.y, truoc: proj.z < 1 }; }, (p) => me.pos.distanceTo(V(...p)));
    const o = $("map").getBoundingClientRect(); // ô gió nằm cạnh bản đồ nhỏ, trong ống ngắm thì nằm trong vòng kính
    if (zoomed && !isAir(me.type)) HudChung.gio(hx, cx - H * 0.2, cy - H * 0.22, k, lookYaw, gioNow); else HudChung.gio(hx, (touch ? o.left - 48 : o.left + o.width / 2) * k, (touch ? o.top + 11 : o.bottom + 16) * k, k, lookYaw, gioNow); // điện thoại: bên trái bản đồ, chừa chỗ cho nút
  }
  function say(text) {
    const s = document.createElement("span");
    s.textContent = text;
    $("log").prepend(s);
    setTimeout(() => s.remove(), 4000);
    while ($("log").children.length > 5) $("log").lastChild.remove();
  }

  // ---------- Sảnh ----------
  let tab = "dat", trung = null; // trung: phương tiện trưng bày giữa sảnh { g, t: tuổi, ... }
  const anhXe = {}; // ảnh chụp từ mô hình thật, có sau khi tải xong
  let chet = 0; // số xe đã mất trong trận
  const CD = window.ChienDich.tao({ game: "loan-chien", ten: "Độ xe", anh: (m) => `anh/ban-do/lc-${m.dat["ban-do"]}.webp`, doi: () => tab !== "ban-do" && tab !== "chien-dich" && veTin() });
  function vaoMan(id) { // chọn một màn: đặt sẵn bản đồ, chế độ, độ khó, giờ, thời tiết
    const m = CD.chon(id); for (const k in m.dat) { $(k).value = m.dat[k]; $(k).veNut?.(); }
    if (m.chi && !m.chi.includes(pick)) pick = m.chi[0];
    showMapInfo();
  }
  const cauHinh = () => S.MAPS[$("ban-do").value];
  function veTin() { // bảng bên trái
    if (tab === "chien-dich") return Sanh.tin(CD.tin());
    if (tab === "ban-do") {
      const kl = docKL()[khoaKL()], tt = { mua: " Mưa: quân máy nhìn kém hơn.", suong: " Sương mù: chỉ thấy nhau ở gần." }[$("tt").value] || "";
      return Sanh.tin({ nhan: "Bản đồ", ten: cauHinh().ten, mo: cauHinh().mo + "." + tt, ky: kl > 0 ? "Thắng nhanh nhất " + phutGiay(kl) : "" });
    }
    const u = window.ChienDich.doXe(U[pick], CD.tb()), w = u.weapon, bay = isAir(pick), v = u.vmax || u.speed, luc = Math.round(Math.max(w.dmg * (w.salvo || 1), u.alt?.dmg || 0)), cho = (u.alt || w).cd, so = (x) => String(+x.toFixed(2)).replace(".", ",");
    Sanh.tin({ nhan: bay ? "Máy bay" : "Xe tăng", ten: u.ten, mo: u.mo, anh: world ? anhXe[pick] : "", so: [
      [bay ? "Độ bền" : "Giáp", u.hp / 280, u.hp], ["Tốc độ", v / (bay ? 170 : 31), Math.round(v * 3.6) + " km/h"], ["Hoả lực", luc / (bay ? 260 : 230), luc],
      cho < 0.5 ? ["Tốc độ bắn", 0.08 / cho, Math.round(60 / cho) + " phát/phút"] : [u.alt ? "Nạp " + u.phu.toLowerCase() : "Nạp đạn", 1.1 / cho, so(cho) + " giây"]] });
  }
  function drawCards() {
    if (tab === "ban-do") CD.man = null; // tự chọn bản đồ là thôi chiến dịch
    if (tab === "chien-dich") { if (!CD.man) vaoMan(CD.dangLam().id); Sanh.the($("loai"), CD.the(), CD.man.id, vaoMan); }
    else if (tab === "ban-do") Sanh.the($("loai"), Object.entries(S.MAPS).map(([id, m]) => ({ id, ten: m.ten, nen: `anh/ban-do/lc-${id}.webp` })), $("ban-do").value, (id) => { $("ban-do").value = id; showMapInfo(); });
    else {
      const chi = !net && CD.man?.chi, hop = (t) => (t === "dat" ? S.TANKS : S.PLANES).filter((x) => !chi || chi.includes(x)); // có màn chỉ cho vài loại xe
      if (!hop(tab).length) return doiThe(tab === "dat" ? "bay" : "dat");
      const ds = hop(tab);
      if (!ds.includes(pick) || (!chi && !KhoDo.co("xe", pick))) pick = !chi && ds.includes("tank") ? "tank" : !chi && ds.includes("plane") ? "plane" : ds[0];
      Sanh.the($("loai"), ds.map((id) => ({ id, ten: U[id].ten, anh: anhXe[id], kho: chi ? "" : "xe" })), pick, (id) => { pick = id; veTin(); bayTrung(); });
    }
    $("loai").classList.toggle("rong", tab === "ban-do" || tab === "chien-dich"); $("tran").hidden = world || !!(net && !net.host) || !!CD.man;
    veTin(); bayTrung();
  }
  const doiThe = Sanh.dau(document.querySelector(".nhom-tab"), (ma) => { tab = ma; if (kho) Sanh.veGoc(); drawCards(); });

  // Phương tiện đang chọn đứng trước Sở chỉ huy; máy bay thì lượn ngay phía trên.
  function bayTrung() {
    const son = window.HoSo?.son();
    if (!hinh || world || (trung?.loai === pick && trung.son === son?.ma)) return;
    if (trung) scene.remove(trung.g);
    else for (const [type, dx, dz] of [["hq", -10, 0], ["tower", 45, -40], ["tower", 45, 40]]) { const n = build(type, 0), x = -S.BASE_X + dx; n.g.position.set(x, S.height(x, dz), dz); n.g.rotation.y = yawOf(1, 0); scene.add(n.g); nenTrung.push(n); }
    trung = { ...build(pick, 0, son), loai: pick, son: son?.ma, t: 0 }; scene.add(trung.g); datNen();
  }
  let nenTrung = [];
  addEventListener("hs-son", bayTrung);
  const datNen = () => { for (const n of nenTrung) n.g.position.y = S.height(n.g.position.x, n.g.position.z); }; // đổi bản đồ thì độ cao đất đổi theo
  function donTrung() { if (trung) scene.remove(trung.g); for (const n of nenTrung) scene.remove(n.g); trung = null; nenTrung = []; chop.color.set(0xffb468); Sanh.thoiMay(camera); }
  // Máy ảnh của sảnh: ngắm phương tiện, hoặc bay vòng quanh bản đồ khi đang chọn bản đồ hay đang chờ hồi sinh.
  function nhinSanh(t, dt) {
    if (!trung || tab === "ban-do" || tab === "chien-dich") {
      Sanh.thoiMay(camera);
      if (camera.fov !== 62 || camera.near !== 0.5) { camera.fov = 62; camera.near = 0.5; camera.updateProjectionMatrix(); $("ngam").hidden = true; }
      const a = t / 14000;
      camera.position.set(Math.sin(a) * 900, 260, Math.cos(a) * 640);
      camera.lookAt(0, 20, 0);
      return null;
    }
    const bay = isAir(trung.loai), x = -S.BASE_X + 58, z = 0, dat = S.height(x, z), [R, H] = bay ? [HINH_BAY[trung.loai], 5] : [BODY[trung.loai][0], BODY[trung.loai][2]], n = Sanh.nay((trung.t += dt * 1.6)), g = trung.g, s = Math.sin(t / 900);
    g.position.set(x, dat + (bay ? 30 + s * 0.35 + n * 5 : n * 0.5), z);
    g.rotation.set(bay ? n * 0.25 : -n * 0.03, yawOf(1, 0), bay ? Math.sin(t / 1500) * 0.07 : 0);
    if (trung.turret) trung.turret.rotation.y = (Math.sin(t / 2600) - 1) * (U[trung.loai].traverse ?? 0.42); // nòng chếch về phía người xem
    if (trung.gun) trung.gun.rotation.x = trung.gunA + 0.03 + Math.sin(t / 1900) * 0.03;
    for (const p of trung.props) p.rotation.z += dt * 40;
    if (trung.rotor) trung.rotor.rotation.y += dt * 28;
    Sanh.may(camera, { x, y: g.position.y + (bay ? 0 : H * 0.5), z, r: R * 1.1, cao: H, huong: 0.72, nang: bay ? 0.06 : 0.12, dat: S.height }, dt);
    chonBan(trung.luoi, g.position); for (const q of nenTrung) chonBan(q.luoi, q.g.position);
    if (chopT <= 0) { chop.color.set(0xfff4e2); chop.position.copy(camera.position); chop.position.y += 4; chop.intensity = 90; } // đèn phụ rọi mặt trước, vì nắng chiếu từ sau lưng
    return g.position;
  }
  const HINH_BAY = { heli: 5.6, plane_tk: 4.9, plane: 4.9, plane_ck: 5.6, plane_no: 9, plane_ht: 4.4, plane_pl: 5, heli_ts: 4.6 }; // nửa bề ngang nhìn thấy
  for (const [id, m] of Object.entries(S.MAPS)) $("ban-do").append(new Option(m.ten, id));
  // Kỷ lục trên máy này: thắng nhanh nhất của từng bản đồ, chế độ, độ khó.
  const KL = "ngoc.loan-chien.ky-luc", khoaKL = () => [$("ban-do").value, $("che-do").value, $("kho").value].join("-"), phutGiay = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const docKL = () => { try { return JSON.parse(localStorage.getItem(KL)) || {}; } catch { return {}; } };
  let batDau = 0;
  function ghiKL() {
    const kl = docKL(), k = khoaKL(), t = Math.round(now - batDau);
    if (kl[k] > 0 && kl[k] <= t) return false;
    kl[k] = t; try { localStorage.setItem(KL, JSON.stringify(kl)); } catch { /* không nhớ được thì thôi */ }
    return true;
  }
  const showMapInfo = () => {
    $("s-noi").textContent = CD.man ? `Màn ${CD.man.so} · ${CD.man.ten}` : `${cauHinh().ten} · ${$("che-do").selectedOptions[0].text}`;
    veTin();
    if (!kho || world) return;
    const dung = () => { if (world) return; gio = $("gio").value; thoiTiet = $("tt").value; buildMap($("ban-do").value); datNen(); };
    if (builtMap && builtMap !== $("ban-do").value) Sanh.chuyen(dung); else dung();
  };
  for (const id of ["che-do", "kho", "gio", "tt", "phe"]) Sanh.nut($(id));
  for (const id of ["ban-do", "gio", "tt", "kho", "che-do"]) $(id).onchange = showMapInfo;
  doiThe("dat"); showMapInfo();
  const THACH = window.Thach.tao({ game: "loan-chien", ten: "Loạn chiến", cach: window.Thach.oChon(["ban-do", "che-do", "kho", "gio", "tt"], ["ban-do", "che-do", "kho"], () => { CD.man = null; doiThe("dat"); showMapInfo(); }) });
  const nutNgay = THACH.homNay($("vao"), (r) => window.Thach.oChon(["ban-do", "che-do", "kho", "gio", "tt"], []).ngau(r, { kho: "1" }), () => $("vao").click());
  $("mo-mang").hidden = $("online").hidden = $("phe-o").hidden = !SERVER;
  $("tao").onclick = () => { $("choi-mang").close(); connect(false); };
  $("vao-phong").onclick = () => { if (!/^\d{6}$/.test($("ma").value.trim())) return $("ma").focus(); $("choi-mang").close(); connect(true); };

  // Khách xin xe: chủ phòng tạo xe, ảnh chụp kế tiếp giao xe cho mình. Tin bị mất vì rớt mạng thì 3 giây sau xin lại.
  let xinLuc = 0;
  function xinXe() { xinLuc = performance.now() + 3000; netSend({ t: "spawn", type: pick, s: window.HoSo?.son()?.ma, b: CD.tb() }); }
  function openPick(dead) {
    clearTimeout(henDem);
    if (world && !me && respawnAt > performance.now() / 1000) dead = true;
    playing = false; window.Doi.dong();
    cu.tha(); fireHeld = altHeld = false; ong(false); if (!net) Tieng.imLang();
    $("chon").classList.toggle("dung", !!me && !dead);
    document.exitPointerLock?.();
    $("chon").hidden = false;
    $("hud").hidden = true;
    $("touch").hidden = true;
    const guest = !!net && !net.host;
    if (net) CD.man = null;
    $("bd-o").hidden = world || guest; $("cd-the").hidden = world || !!net;
    $("mo-mang").hidden = world || !!net || !SERVER; nutNgay.hidden = world || !!net;
    $("bo").hidden = !world || dead;
    $("bo").textContent = net ? "Rời phòng" : "Bỏ trận, chọn lại";
    $("vao").textContent = dead ? "Hồi sinh" : me ? "Tiếp tục" : world ? "Vào trận" : net?.host ? "Bắt đầu trận" : net ? "Vào trận" : "Vào trận";
    doiThe((tab === "ban-do" && (world || guest)) || (tab === "chien-dich" && (world || net)) ? U[pick].loai : tab);
    $("s-noi").textContent = dead ? "Bị hạ! Chọn phương tiện" : guest && !world ? "Chờ chủ phòng chọn bản đồ" : `${CD.man ? `Màn ${CD.man.so}: ${CD.man.ten}` : S.MAPS[world ? S.mapId() : $("ban-do").value].ten} · ${{ co: "Chiếm cờ", giu: "Phòng thủ", hon: "Hỗn chiến" }[world ? mode : $("che-do").value] || "Tấn công"}`;
    vePhong();
    if (dead) {
      const tick = () => {
        const left = Math.ceil(respawnAt - performance.now() / 1000);
        $("vao").disabled = left > 0;
        if (left > 0) { $("vao").textContent = "Hồi sinh sau " + left + " giây"; henDem = setTimeout(tick, 250); }
        else { $("vao").textContent = "Hồi sinh"; respawnAt = 0; }
      };
      tick();
    } else if (!guest || world) $("vao").disabled = false;
  }
  function pause() { if (over === null) openPick(false); }
  $("thoat").onclick = pause;
  $("vao").onclick = () => {
    moTieng();
    if (!net) myTeam = 0;
    if (!world) { if (net && !net.host) return; level = Number($("kho").value); setup(); }
    if (!me || me.dead || me.type !== pick) {
      if (me && !me.dead) { // đổi phương tiện khi tạm dừng: xe cũ thành quân máy (khách thì bỏ xe cũ)
        if (!net || net.host) { me.ai = true; me.owner = -1; } else netSend({ t: "doi" });
        me = null;
      }
      if (net && !net.host) xinXe();
      else {
        me = spawn(pick, myTeam, ...spawnPoint(pick, myTeam), { ai: false, owner: myId(), son: window.HoSo?.son(), tb: CD.tb(), kim: net ? 1 : window.KhoDo.kim("xe", pick) });
        lookYaw = me.yaw; lookPitch = isAir(pick) ? 0 : -0.12;
        camera.position.copy(me.pos).add(V(30, 12, 0));
      }
    }
    const u = U[pick];
    const bay = isAir(pick);
    $("ban").innerHTML = CU.HINH[u.weapon.kind === "gun" ? "ban" : "phao"];
    $("phu").innerHTML = CU.HINH[!bay ? "ngam" : u.alt?.kind === "bomb" ? "bom" : "ten"];
    $("phu").setAttribute("aria-label", bay ? u.phu || "Vũ khí phụ" : "Ống ngắm");
    $("phu").hidden = bay && !u.alt;
    $("phu").style.removeProperty("--nap");
    $("len").hidden = $("xuong").hidden = !u.heli; $("t-khoi").hidden = bay; $("t-sua").hidden = true;
    cu.kieuGa(touch && bay && !u.heli ? ((me?.speed ?? u.speed) - u.vmin) / (u.vmax - u.vmin) : null);
    $("me-ten").textContent = u.ten + (net ? " · phe " + TEAM_NAME[myTeam] : "");
    $("chon").hidden = true;
    $("hud").hidden = false;
    $("touch").hidden = !touch;
    playing = true;
    last = performance.now();
    if (!touch) canvas.requestPointerLock?.();
  };
  function end(winner) {
    if (over !== null) return;
    huyHoiSinh();
    over = winner; window.Doi.dong();
    cu.tha(); fireHeld = altHeld = false; Tieng.imLang();
    if (net?.host) hostSnapshot();
    playing = false;
    document.exitPointerLock?.();
    const win = winner === myTeam, moi = win && !net && ghiKL(), tg = Math.round(now - batDau);
    const sao = CD.ket({ thang: win, ha: kills, chet, tg: now - batDau, trung: bans ? (Math.min(trungs, bans) / bans) * 100 : 0, kk: kk.dung }), ke = win && CD.ke();
    $("lai").textContent = ke ? "Màn tiếp theo" : "Chơi lại";
    window.HoSo?.ghi({ game: "loan-chien", thang: win, ha: kills, kk: kk.dung, sao }, 1700);
    henKet = setTimeout(() => {
      $("ket").classList.toggle("thua", !win);
      $("ket-ten").textContent = win ? "Chiến thắng!" : "Thất bại";
      $("ket-mo").textContent = (hon ? `Phe ta ${hon.diem[myTeam]} – ${hon.diem[1 - myTeam]} phe địch.` : mode === "giu" ? (winner ? `Căn cứ Phe Xanh thất thủ ở đợt ${wave}.` : `Phe Xanh giữ vững căn cứ qua cả ${S.GIU_DOT} đợt.`) : win ? "Sở chỉ huy địch đã bị phá." : "Sở chỉ huy của ta đã bị phá.") + ` Bạn hạ ${kills} mục tiêu${bans ? `, bắn trúng ${Math.round((Math.min(trungs, bans) / bans) * 100)}%` : ""}. Thời gian ${phutGiay(now - batDau)}.` + (moi ? " Kỷ lục mới!" : "");
      $("lai").hidden = !!net && !net.host;
      THACH.ket(!net && $("lai"), { w: +win, g: tg, h: kills });
      if (net && !net.host) $("ket-mo").textContent += " Chờ chủ phòng mở trận mới…";
      $("ket").hidden = false;
      $("chon").hidden = true;
      $("hud").hidden = true;
      $("touch").hidden = true;
    }, 1500);
  }
  $("bo").onclick = () => (net ? location.reload() : $("lai").onclick());
  $("lai").onclick = () => {
    $("ket").hidden = true;
    clearWorld();
    world = false;
    if (CD.man) { tab = "chien-dich"; if ($("lai").textContent === "Màn tiếp theo") { vaoMan(CD.ke().id); $("lai").textContent = "Chơi lại"; } }
    openPick(false); // chủ phòng chọn lại bản đồ rồi bấm Bắt đầu trận, khách tự nhận trận mới
  };
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing && !net) pause(); });

  // Tải ảnh và mô hình rồi mới dựng cảnh; trong lúc đó bảng chọn vẫn dùng được.
  const nut = $("vao"), khoa = [nut, $("tao"), $("vao-phong")];
  for (const b of khoa) b.disabled = true;
  try {
    const bao = (v) => { nut.textContent = `Đang tải đồ hoạ… ${Math.round(v * 100)}%`; };
    bao(0);
    kho = await D.nap(T, renderer, muc, bao); st = D.troi(kho, scene); hk = D.hauKy(kho, st); fx = D.khoi(kho, scene, 520); fx.nen = ground; hat = D.hatBay(kho, scene); vet = D.vetDan(kho, scene, hi ? 60 : 24, true); hinh = window.LoanChienHinh(T, D, kho); soi = window.TrungDan(T, renderer, S, (type, team) => build(type, team).g, $("trung"));
    nut.textContent = "Đang dựng bản đồ…";
    await D.napDat(kho, CANH[$("ban-do").value].lop).xong;
    showMapInfo(); bayTrung(); resize();
    // nặn sẵn mọi loại xe của hai phe, khỏi khựng khi chúng ra trận lần đầu
    for (const t of TYPES) { for (const team of [0, 1]) build(t, team); if (!isBuilding(t)) anhXe[t] = hinh.anh(t, renderer); await new Promise((ok) => setTimeout(ok)); }
    drawCards();
  } catch (e) {
    console.error(e);
    nut.textContent = "Không tải được đồ hoạ. Kiểm tra mạng rồi tải lại trang.";
    return;
  }
  for (const b of khoa) b.disabled = false;
  if (!kenh) window.Phong.sanSang();
  openPick(false);

  TapChoi.tao({ ten: "loan-chien", dang: () => playing && !net && over === null && me && !me.dead && isGround(me.type), buoc: [
    { cham: "Đặt ngón trái vào vòng tròn rồi kéo để lái xe.", chuot: "Bấm W S để tiến lùi, A D để quay xe.", moc: () => me.pos.clone(), xong: (m) => me.pos.distanceTo(m) > 8, chi: () => $("joy") },
    { cham: "Vuốt nửa phải màn hình để quay nòng súng.", chuot: "Rê chuột để quay nòng súng.", moc: () => lookYaw, xong: (m) => Math.abs(angDiff(lookYaw, m)) > 0.4 },
    { cham: "Bấm nút đỏ để bắn, chờ nạp đạn rồi bắn tiếp.", chuot: "Bấm chuột trái để bắn, chờ nạp đạn rồi bắn tiếp.", moc: () => bans, xong: (m) => bans > m, chi: () => $("ban") },
    { cham: "Bấm nút này để nhìn qua ống ngắm. Địch ở xa thì nhắm cao hơn một chút.", chuot: "Giữ chuột phải để nhìn qua ống ngắm. Địch ở xa thì nhắm cao hơn một chút.", xong: () => zoomed, chi: () => $("phu") },
    { cham: "Chấm đỏ trên bản đồ nhỏ là địch. Xe hỏng nặng thì đứng yên rồi bấm nút sửa xe.", chuot: "Chấm đỏ trên bản đồ nhỏ là địch. Xe hỏng nặng thì đứng yên rồi bấm R để sửa.", ...TapChoi.doc(10) },
  ] });
  MIS.menu({ ten: "loan-chien", mang: () => net && (net.host ? "chu" : "khach"), muc: [
    { k: "tuDanh", ten: "Tự đánh", khach: 1, moi: () => { if (!playing && world && !me && !respawnAt && over === null && !$("vao").disabled) $("vao").click(); } }, // xe hỏng thì tự ra xe mới
    { k: "batTu", ten: "Xe không mất máu" },
    { k: "nap", ten: "Không phải nạp đạn", moi: () => { me.cd = Math.min(me.cd, 0.12); me.cd2 = Math.min(me.cd2, 0.12); } },
    { k: "mot", ten: "Một phát là hạ" },
    { ten: "Sửa xe ngay", lam: () => { suaXong(me); me.hp = me.max; } },
    { ten: "Hạ hết xe địch", lam: () => { const ds = playing ? ents.filter((e) => e.team !== myTeam && !e.dead && !isBuilding(e.type)) : []; for (const e of ds) kill(e, me); return `Đã hạ ${ds.length} xe.`; } },
    { ten: "Thắng nhanh", lam: () => { if (!playing || over !== null) return "Vào trận rồi bấm lại."; end(myTeam); } },
  ] });
  // Cho kiểm thử tự động đọc trạng thái.
  window.loanChien = { get hon() { return hon; }, get phe() { return myTeam; }, cu, S, get pick() { return pick; }, set pick(v) { pick = v; }, get ents() { return ents; }, get me() { return me; }, get over() { return over; }, get net() { return net; }, camera, get kho() { return kho; }, get nhaCua() { return nhaCua; }, boom, batSua, batKhoi, goiKK, get kk() { return kk; }, get kks() { return kks; }, kill, damage, tieu, get mans() { return mans; }, get rois() { return rois; }, get wrecks() { return wrecks; }, get gio() { return gioNow; }, set gioTran(v) { gioTran = v; }, get trungs() { return trungs; }, get shots() { return shots; }, nhin(y, p) { lookYaw = y; lookPitch = p; }, step, hitDirect, get soi() { return soi; } };
  last = performance.now();
  requestAnimationFrame(frame);
})();
