// Chiến sĩ: góc nhìn thứ nhất, lẻn vào căn cứ địch đặt C4 phá 3 mục tiêu.
// Lính địch nhìn (theo tư thế, áo nguỵ trang, bụi cỏ) và nghe (tiếng chân, tiếng súng, tiếng nổ). Bắn thì lộ vị trí.
// Đạn rơi theo quãng đường và dạt theo gió (sim.js), súng và tay trước mắt ở tay-sung.js, tiếng ở ../tieng.js.
(async () => {
  const T = window.Pho3D, S = window.ChienSiSim, Tieng = window.Tieng, W = { ...S.WEAPONS }, NM = window.NheMay, CU = window.CamUng;
  const $ = (id) => document.getElementById(id);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const touch = matchMedia("(pointer: coarse)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);

  // ---------- Cảnh ----------
  const D = window.DoHoa, muc = D.chonMuc(); let hi = !!muc.bong;
  const cd = window.CaiDat($("cai-dat"), { muc, doi: () => apGiam(), dangChoi: () => started && over === null, them: [["theoDan", "Máy quay bay theo đạn", "Bắn tỉa trúng đầu từ 60 m trở lên thì quay chậm theo viên đạn. Chơi cùng bạn thì không có", true], ["diem", "Chấm báo điểm rơi", "Khi ngắm, chấm đỏ cho biết đạn sẽ trúng đâu. Độ khó Khó thì không có", true], ...(touch ? [["hoTro", "Hỗ trợ ngắm", "Tâm ngắm chậm lại khi lướt qua địch", true]] : [])] });
  const canvas = $("c");
  const renderer = new T.WebGLRenderer({ canvas, antialias: !muc.hau, stencil: false, powerPreference: "high-performance" });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(70, 1, 0.05, 2500);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  // Kho ảnh và mô hình, trời, hậu kỳ, mô hình lính/súng/nhà, rừng, cỏ, khói: có sau khi tải xong (cuối tệp).
  let kho = null, st = null, hk = null, hinh = null, rung = null, coXanh = null, fx = null, hat = null, vet = null, tay = null, giam = 1;
  const chop = new T.PointLight(0xffb468, 0, 70, 1.5); // ánh loé của nòng súng và vụ nổ
  scene.add(chop); chop.visible = hi;
  let chopT = 0, chopM = 0;
  const loe = (p, manh, t) => { chop.position.copy(p); chopM = manh; chopT = t; chop.userData.t = t; };
  const hud2 = $("hud2"), hx = hud2.getContext("2d");
  function resize() {
    renderer.setPixelRatio(D.doNet(muc, giam));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    hk?.co();
    hud2.width = innerWidth * Math.min(devicePixelRatio, 2);
    hud2.height = innerHeight * Math.min(devicePixelRatio, 2);
  }
  addEventListener("resize", resize);
  resize();

  // ---------- Thế giới ----------
  // grid: cây, bụi, cỏ, đá theo ô 16 m để tìm nhanh. boxes: nhà, hàng rào, thùng (solid = chặn đi, opaque = chặn tầm nhìn và đạn).
  const CELL = 16;
  let group = null, grid = new Map(), boxes = [], targets = [], guards = [], level = 1, outfit = "rung", primary = "rifle";
  let gio = "ngay", thoiTiet = "quang", night = false, mission = "pha", towers = [], lamps = [], beams = [], boss = null, pow = null, docs = null;
  const EXIT = V(S.START.x, 0, S.START.z);
  const cellKey = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
  function addItem(it) { const k = cellKey(it.x, it.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(it); }
  function* near(x, z) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get((cx + i) * 4096 + cz + j); if (a) yield* a; }
  }
  // Khối chắn: thêm vào cảnh (nếu có mesh) và danh sách va chạm.
  function solid(x, y, z, w, h, d, opaque = true, mesh, chat = "trungSat") { // chat: tiếng và mảnh văng khi đạn trúng
    boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, opaque, chat });
    if (mesh) group.add(mesh);
  }
  const inBox = (b, x, y, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1;

  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Loài cây: [chiều cao, tán bắt đầu từ độ cao này] (mét, cỡ 1). Cây khô không có tán che mắt.
  const CAY = { soi1: [11, 3], soi2: [15, 3.6], tan1: [12, 3.4], tan2: [17, 4], bach1: [12, 6], bach2: [15, 7.5], thong1: [13, 2], thong2: [19, 2.4], thong3: [8, 1.2], kho: [8, 99], keo: [6.5, 3], co1: [8.5, 6.8], co2: [5.5, 4] };
  const cum = (x, z) => Math.sin(x * 0.019 + 1.7 + Math.sin(z * 0.011) * 1.4) * Math.cos(z * 0.023 - 0.6) * 0.6 + Math.sin(x * 0.053 - z * 0.041) * 0.3 + Math.sin(z * 0.097 + x * 0.071) * 0.15; // chỗ rậm, chỗ thưa
  const dungNhom = (g, keep) => D.gopVat(kho, g, keep);
  // Mọi thứ chắn đường, chắn mắt phải giống hệt trên các máy trong phòng online, nên không phụ thuộc mức đồ hoạ.
  function buildWorld(mapId) {
    S.setMap(mapId);
    if (group) { scene.remove(group); rung.don(); coXanh.don(); group.traverse((o) => { if (!o.isSkinnedMesh) o.geometry?.dispose(); }); }
    group = new T.Group(); grid = new Map(); luoi = null; boxes = []; targets = []; towers = []; lamps = []; beams = []; seed = 7;
    const info = S.map(), C = D.CANH[mapId];
    night = gio === "dem";
    const tuyet = mapId === "tuyet", bao = thoiTiet === "mua";
    st.dat({ ...D.thoiTiet(C, gio, thoiTiet), ...(tuyet && bao ? { uot: 0, xa: 260 } : {}) });
    hat.dat(bao ? (tuyet ? "tuyet" : "mua") : { doi: "la", rung: "la", dong: "bui", cat: "cat", tuyet: "tuyet" }[mapId]);
    vet.don();
    const free = (x, z) => Math.max(Math.abs(x - S.BASE.x) - 88, Math.abs(z - S.BASE.z) - 78) > 0 && Math.hypot(x - S.START.x, z - S.START.z) > 12 && Math.abs(z - roadZ(x)) > 5 && Math.max(Math.abs(x), Math.abs(z)) < S.HALF - 4;
    const slope = (x, z) => Math.hypot(S.height(x + 2, z) - S.height(x - 2, z), S.height(x, z + 2) - S.height(x, z - 2)) / 4;
    const loai = new Map(), bongCay = [], them = (ten, o, c) => { if (!loai.has(ten)) loai.set(ten, { ten, xa: "anh", ds: [], ...o }); loai.get(ten).ds.push(c); };
    function rai(n, ok, dat) {
      for (let i = 0, tries = 0; i < n && tries < n * 25; tries++) {
        const x = (rnd() - 0.5) * 790, z = (rnd() - 0.5) * 790, a = rnd(), b = rnd(), c = rnd(), h = S.height(x, z);
        if (!free(x, z) || !ok(x, z, a)) continue;
        dat(x, z, h, a, b, c); i++;
      }
    }
    const mauCay = (a, b) => { const v = 0.72 + a * 0.4; return new T.Color(v * (0.92 + b * 0.22), v, v * (0.82 + a * 0.12)); };
    rai(info.trees, (x, z, a) => cum(x, z) > a * 1.1 - 0.62 && slope(x, z) < 1.4, (x, z, h, a, b, c) => {
      const ten = C.cay[Math.floor(clamp(0.5 + cum(z * 0.7 + 90, x * 0.7) * 0.75 + (b - 0.5) * 0.55, 0, 0.999) * C.cay.length)], s = 0.78 + c * 0.55, [cao, tan] = CAY[ten], sy = s * (0.9 + a * 0.2);
      them(ten, {}, { x, y: h - 0.15, z, s, sy, ry: b * 40, mau: mauCay(c, b) });
      bongCay.push({ x, z, r: cao * 0.33 * s, h: cao * s });
      addItem({ x, z, h, kind: "tree", r: 1.6 * s, tan: tan * sy, top: h + cao * sy });
    });
    rai(info.bushes, (x, z) => slope(x, z) < 1.5, (x, z, h, a, b, c) => {
      const s = 0.8 + c * 0.6; them(C.bui[Math.floor(b * C.bui.length)], { xa: 150 }, { x, y: h - 0.05, z, s: s * 1.15, ry: a * 6.28, mau: mauCay(c, a) });
      addItem({ x, z, h, kind: "bush", r: 1.7 * s, top: h + 1.3 * s });
    });
    rai(info.grass, (x, z) => slope(x, z) < 0.7, (x, z, h, a, b, c) => {
      const s = 0.9 + c * 0.6; them("cocao", { xa: 95, bong: false }, { x, y: h - 0.04, z, s: s * 0.92, ry: a * 6.28, mau: new T.Color(C.co.mau) });
      addItem({ x, z, h, kind: "grass", r: 1.6 * s, top: h + 0.9 * s });
    });
    // đá: dùng chung vật liệu đất nên rêu, tuyết, cát phủ lên mặt trên
    const lop = D.napDat(kho, C.lop), vatDa = (C.vatDa ??= D.vatDat(kho, lop, { tang: true, da: 0.35, mau: C.mau, phuTren: mapId === "cat" ? 0.75 : 1 })), vatDat = (C.vatDat ??= D.vatDat(kho, lop, { mau: C.mau, da: 0.12 }));
    const da = [1, 2, 3].map((i) => ({ ten: "da" + i, hinh: D.daTang(kho, i), vat: vatDa, xa: "gon", ds: [] })), daNho = [1, 2, 3].map((i) => ({ ten: "sỏi" + i, hinh: [da[i - 1].hinh[1]], vat: vatDa, xa: 55, bong: false, ds: [] }));
    rai(mapId === "cat" ? 260 : 150, () => true, (x, z, h, a, b, c) => {
      const s = 0.6 + a * 1.5; da[Math.floor(b * 3)].ds.push({ x, y: h + 0.3 * s, z, s: 1.45 * s, sy: 1.45 * s * (0.85 + c * 0.3), ry: c * 6.28 });
      addItem({ x, z, h, kind: "rock", r: 1.4 * s, top: h + 1.5 * s });
    });
    // trang trí, không ảnh hưởng luật chơi: dương xỉ, cây đổ, đá nhỏ, cây trên dãy núi ngoài
    if (mapId === "rung" || mapId === "doi") rai(mapId === "rung" ? 1500 : 500, (x, z, a) => cum(x, z) > a - 0.45 && slope(x, z) < 0.9, (x, z, h, a, b, c) => them("duongxi", { xa: 45, bong: false }, { x, y: h - 0.05, z, s: 0.6 + c * 0.6, ry: b * 6.28, mau: mauCay(b, c) }));
    if (mapId !== "cat") rai(mapId === "rung" ? 60 : 22, (x, z) => slope(x, z) < 0.35 && cum(x, z) > 0, (x, z, h, a, b, c) => them("caydo", { xa: 130 }, { x, y: h - 0.08, z, s: 0.55 + c * 0.35, ry: b * 6.28 }));
    rai(500, () => true, (x, z, h, a, b, c) => daNho[Math.floor(b * 3)].ds.push({ x, y: h, z, s: 0.08 + a * a * 0.32, ry: c * 6.28 }));
    const nui = D.nuiXa(kho, vatDat, S.HALF - 4, { doi: 210, dong: 90, rung: 170, cat: 130, tuyet: 330 }[mapId], 2.1), ngoai = [];
    if (info.trees > 300) for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, q = S.HALF + 15 + rnd() * 330, k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), x = Math.cos(a) * q * k, z = Math.sin(a) * q * k, y = nui.cao(x, z), b = rnd(), c = rnd(); if (cum(x, z) > b - 0.6) ngoai.push({ ten: C.cay[Math.floor(b * C.cay.length)], x, y: y - 0.5, z, s: 0.9 + c * 0.5, ry: b * 6.28, mau: mauCay(c, b) }); }
    // mặt đất: lá mục dưới tán cây, đường mòn và sân căn cứ bằng đất nện
    const segs = muc.gan ? 320 : 180, tan = D.phu(segs + 1, 800, bongCay, 6), nguoc = mapId === "rung";
    const land = D.luoiDat(kho, 800, segs, S.height, (x, z, h, doc, i) => {
      const bd = Math.max(Math.abs(x - S.BASE.x) - 78, Math.abs(z - S.BASE.z) - 68), duong = x > S.START.x && x < S.BASE.x - 60 ? 1 - D.smooth(1.6, 4.2, Math.abs(z - roadZ(x))) : 0;
      return [nguoc ? clamp(0.75 - tan[i] * 1.3, 0, 1) : clamp(tan[i] * 1.35 + (mapId === "dong" ? 0.45 + cum(x * 2, z * 2) * 0.6 : 0), 0, 1), Math.max(duong, (1 - D.smooth(-14, 3, bd)) * clamp(0.62 + cum(x * 3.1, z * 3.1) * 0.75, 0.12, 1), 1 - D.smooth(3, 9, Math.hypot(x - S.START.x, z - S.START.z))), 0];
    }, bongCay);
    const dat = new T.Mesh(land.g, vatDat); dat.receiveShadow = true; group.add(dat, nui);
    rung = D.rung(kho, group, [...loai.values(), ...da, ...daNho], { ngoai });
    coXanh = D.co(kho, group, land, (i) => C.co.day * clamp(1 - land.W[i * 4 + 1] * 1.6, 0, 1) * (nguoc ? 0.35 + land.W[i * 4] : 1 - land.W[i * 4] * 0.55), { ...C.co, to: 0.72 });
    apGiam();
    buildBase();
    scene.add(group);
    hk.dung(scene, camera);
  }
  const roadZ = (x) => Math.sin(x * 0.011) * 25;

  // Căn cứ địch: hàng rào có cổng và lỗ thủng, nhà, tháp canh, 3 mục tiêu.
  const FX = 80, FZ = 70;
  function buildBase() {
    const bx = S.BASE.x, bz = S.BASE.z, y0 = S.height(bx, bz), world = group, H = hinh;
    group = new T.Group(); // hàng rào, bao cát, thùng gộp làm một; nhà và tháp để riêng cho máy bỏ qua phần khuất
    // hàng rào lưới: chặn đi, không chặn tầm nhìn. Cổng tây ở z ∈ [−6, 6], lỗ thủng phía nam và phía bắc.
    const seg = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), m = H.rao(L);
      m.position.set(cx, y0, cz);
      if (!alongX) m.rotation.y = Math.PI / 2;
      group.add(m);
      solid(cx, y0 - 1, cz, alongX ? L : 0.4, 3.4, alongX ? 0.4 : L, false);
    };
    const W0 = bx - FX, W1 = bx + FX, N0 = bz - FZ, N1 = bz + FZ;
    seg(W0, N0, W0, bz - 6); seg(W0, bz + 6, W0, N1); // tây, có cổng
    seg(W1, N0, W1, N1);
    seg(W0, N1, bx + 14, N1); seg(bx + 21, N1, W1, N1); // nam, lỗ thủng
    seg(W0, N0, bx - 31, N0); seg(bx - 25, N0, W1, N0); // bắc, lỗ thủng
    const dat = (g, x, z, ry = 0) => { g.position.set(x, y0, z); g.rotation.y = ry; return g; };
    // bao cát ở cổng, trụ cổng và thanh chắn đang nâng
    for (const s of [-1, 1]) { solid(W0 + 7, y0, bz + s * 10, 6, 1.2, 1.4, true, dat(H.baoCat(6, 6), W0 + 7, bz + s * 10), "trungDat"); group.add(H.hop(0.7, 3.2, 0.7, H.mau.BT, W0, y0 + 1.5, bz + s * 6, 0.04)); }
    const chan = new T.Group(); for (let i = 0; i < 9; i++) chan.add(H.hop(0.1, 0.16, 1, i % 2 ? H.mau.TRANG : H.mau.DO, 0, 0, 0.5 + i, 0.01)); chan.position.set(W0, y0 + 1.2, bz - 5.6); chan.rotation.x = -1.15; group.add(chan);
    // cột cờ trước nhà chỉ huy
    const cot = H.tru(0.05, 0.07, 9, H.mau.TRANG, 10); cot.position.set(bx - 38, y0 + 4.5, bz); group.add(cot, H.hop(1.9, 1.2, 0.03, H.mau.DO, bx - 37, y0 + 8.2, bz, 0.005));
    // nhà
    const house = (x, z, w, h, d, kieu) => { solid(x, y0, z, w, h + 0.5, d, true, null, "trungDat"); world.add(dungNhom(dat(H.nha(w, h, d, kieu), x, z))); };
    house(bx - 30, bz - 44, 24, 5, 9, 0);
    house(bx + 2, bz + 50, 20, 5, 9, 1);
    house(bx + 52, bz - 4, 16, 7, 14, 2);
    house(bx - 52, bz + 8, 10, 4, 8, 3);
    // thùng gỗ làm chỗ nấp, phuy xăng sát nhà
    for (const [x, z] of [[-10, -12], [-8, -14], [12, 18], [30, -10], [-20, 20], [40, 22], [-45, -20], [5, -25], [20, 5], [-60, 40], [60, -45]]) {
      const s = 1.4 + (Math.abs(x * z) % 3) * 0.2;
      solid(bx + x, y0, bz + z, s, s, s, true, dat(H.thung(s), bx + x, bz + z), "trungGo");
    }
    for (const [x, z] of [[-17.3, -38.8], [-17, -39.6], [-8.8, 45], [43.3, 4], [43.2, 3.2], [-46.2, 12.6]]) solid(bx + x, y0, bz + z, 0.6, 0.9, 0.6, true, dat(H.phuy((x * 10) % 3 ? H.mau.QS : H.mau.DO), bx + x, bz + z));
    // tháp canh 4 góc
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = bx + sx * (FX - 6), z = bz + sz * (FZ - 6);
      world.add(dungNhom(dat(H.thap(), x, z)));
      for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) solid(x + a, y0, z + b, 0.4, 6, 0.4, true, null, "trungGo");
      solid(x, y0 + 5.8, z, 3.6, 0.4, 3.6, true, null, "trungGo");
      towers.push(V(x, y0, z));
    }
    // ban đêm: 3 cột đèn trong căn cứ, đứng gần là sáng như ban ngày
    if (night) for (const [x, z] of [[-62, 0], [5, -5], [44, 20]]) {
      const bulb = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(9, 6.4, 3.2), fog: false })), l = new T.PointLight(0xffd08a, 42, 34, 1.5);
      bulb.position.set(bx + x + 0.9, y0 + 5.55, bz + z); l.position.copy(bulb.position).setY(y0 + 5.2);
      world.add(bulb, l);
      const c = H.tru(0.06, 0.1, 5.8, H.mau.SAT, 10); c.position.set(bx + x, y0 + 2.9, bz + z);
      group.add(c, H.hop(1.1, 0.07, 0.07, H.mau.SAT, bx + x + 0.5, y0 + 5.75, bz + z, 0.01), H.hop(0.5, 0.1, 0.34, H.mau.SATD, bx + x + 0.9, y0 + 5.72, bz + z, 0.02));
      lamps.push(V(bx + x, y0, bz + z));
    }
    // mục tiêu
    const target = (name, x, z, g) => {
      const dish = g.getObjectByName("dish");
      if (dish) dungNhom(dish);
      world.add(dungNhom(dat(g, x, z), [dish]));
      solid(x, y0, z, 7, 4, 7, true);
      targets.push({ name, pos: V(x, y0 + 1.5, z), g, alive: true });
    };
    target("Kho đạn", bx + 24, bz - 40, H.khoDan());
    target("Trạm radar", bx - 40, bz + 34, H.radar());
    target("Kho xăng", bx + 56, bz + 40, H.khoXang());
    world.add(dungNhom(group));
    group = world;
  }

  // Tầm nhìn từ a tới b có bị chắn không (đất, nhà, tán cây, bụi khi đường nhìn thấp).
  function los(a, b) {
    const d = a.distanceTo(b), n = Math.ceil(d / 1.2), p = V();
    for (const m of mans) { const k = clamp(((m.p.x - a.x) * (b.x - a.x) + (m.p.y - a.y) * (b.y - a.y) + (m.p.z - a.z) * (b.z - a.z)) / (d * d || 1), 0, 1); if (p.lerpVectors(a, b, k).distanceTo(m.p) < m.r * 0.8) return false; } // màn khói
    for (let i = 1; i < n; i++) {
      p.lerpVectors(a, b, i / n);
      if (p.y < S.height(p.x, p.z) + 0.05) return false;
      for (const bx of boxes) if (bx.opaque && inBox(bx, p.x, p.y, p.z)) return false;
      if (i % 2) continue;
      for (const it of near(p.x, p.z)) {
        const dd = (it.x - p.x) ** 2 + (it.z - p.z) ** 2;
        if (it.kind === "tree" && dd < 2.6 && p.y > it.h + it.tan && p.y < it.top) return false; // tán lá
        if ((it.kind === "bush" || it.kind === "grass") && dd < it.r * it.r && p.y < it.top) return false;
        if (it.kind === "rock" && dd < it.r * it.r && p.y < it.top) return false;
      }
    }
    return true;
  }
  // Đạn bay qua điểm p: trúng gì cứng (đất, nhà, thân cây, đá)? Trả về chất liệu, vật bị trúng, hoặc null.
  const DAT_DA = { chat: "trungDat" }, THAN_CAY = { chat: "trungGo" };
  function hardAt(p) {
    if (p.y < S.height(p.x, p.z)) return DAT_DA;
    for (const b of boxes) if (b.opaque && inBox(b, p.x, p.y, p.z)) return b;
    for (const it of near(p.x, p.z)) {
      const dd = (it.x - p.x) ** 2 + (it.z - p.z) ** 2;
      if (it.kind === "tree" && dd < 0.3 && p.y < it.h + 4) return THAN_CAY;
      if (it.kind === "rock" && dd < it.r * it.r * 0.6 && p.y < it.top) return DAT_DA;
    }
    return null;
  }
  // Mặt đứng được dưới chân ở độ cao y: đất, hoặc nóc thùng, bao cát… không cao quá bàn chân.
  function nenAt(x, z, y) {
    let h = S.height(x, z);
    for (const b of boxes) if (b.y1 > h && b.y1 <= y + 0.35 && x > b.x0 - 0.15 && x < b.x1 + 0.15 && z > b.z0 - 0.15 && z < b.z1 + 0.15) h = b.y1;
    return h;
  }
  // Đẩy người ra khỏi nhà, thân cây, đá.
  function pushOut(pos, r, feet) {
    for (const b of boxes) {
      if (feet + 1.5 < b.y0 || feet + 0.3 > b.y1) continue;
      if (pos.x > b.x0 - r && pos.x < b.x1 + r && pos.z > b.z0 - r && pos.z < b.z1 + r) {
        const dx0 = pos.x - (b.x0 - r), dx1 = b.x1 + r - pos.x, dz0 = pos.z - (b.z0 - r), dz1 = b.z1 + r - pos.z, m = Math.min(dx0, dx1, dz0, dz1);
        if (m === dx0) pos.x = b.x0 - r; else if (m === dx1) pos.x = b.x1 + r; else if (m === dz0) pos.z = b.z0 - r; else pos.z = b.z1 + r;
      }
    }
    for (const it of near(pos.x, pos.z)) {
      const rr = it.kind === "tree" ? 0.45 + r : it.kind === "rock" ? it.r * 0.8 + r : 0;
      if (!rr) continue;
      const dx = pos.x - it.x, dz = pos.z - it.z, d = Math.hypot(dx, dz);
      if (d < rr && d > 0.001) { pos.x = it.x + (dx / d) * rr; pos.z = it.z + (dz / d) * rr; }
    }
  }
  // Chỗ nấp tại (x, z): bụi giấu tốt khi ngồi/nằm, cỏ cao chỉ giấu khi nằm.
  function coverAt(x, z, stance) {
    let c = 1;
    for (const it of near(x, z)) {
      if ((it.x - x) ** 2 + (it.z - z) ** 2 > it.r * it.r) continue;
      if (it.kind === "bush") c = Math.min(c, stance === "dung" ? 0.8 : 0.5);
      if (it.kind === "grass") c = Math.min(c, stance === "nam" ? 0.5 : stance === "ngoi" ? 0.78 : 1);
    }
    return c;
  }

  // ---------- Âm thanh ----------
  const SUNG = [...S.SUNG_CHINH, "pistol"], phat = Tieng.phat;
  const nen = { gio: Tieng.vong("gio", { nen: true }), mua: Tieng.vong("mua", { nen: true }), de: Tieng.vong("de", { nen: true }), lua: Tieng.vong("lua", { p: V() }) };
  function initAudio() {
    if (Tieng.mo({ nhe: muc.ten === "nhe" })) Tieng.chuan([W[primary].em ? "pistol" : primary, "pistol", "ak", "smg", "lmg", "sniper", "dat", "co", "cat", "tuyet", "go", "thaoBang", "lapBang", "keoKhoa", "vo", "trungNguoi", "trungDat", "trungGo", "trungSat", "veo", "no", "gio", "coi"]);
  }
  // Mặt đất ở chân: quyết định tiếng bước.
  function matDat(p) {
    const m = S.mapId();
    if (p.y > S.height(p.x, p.z) + 0.3) return "go";
    if (m === "tuyet" || m === "cat") return m;
    return (Math.abs(p.x - S.BASE.x) < 78 && Math.abs(p.z - S.BASE.z) < 68) || Math.abs(p.z - roadZ(p.x)) < 3 ? "dat" : "co";
  }
  const buoc = (a, to) => phat(matDat(a.pos), { p: a === P ? null : a.pos, to, lech: 0.12 });
  let sirenT = -99, amT = 0, chimT = 5;
  function siren() { if (now - sirenT > 20) { sirenT = now; phat("coi", { p: V(S.BASE.x, S.height(S.BASE.x, S.BASE.z) + 8, S.BASE.z), to: 0.7 }); } }
  // Tiếng nền: gió theo sức gió, mưa, dế ban đêm, chim ban ngày, lửa ở mục tiêu đã phá.
  function tiengNen(dt) {
    Tieng.nghe(camera);
    if ((amT -= dt) > 0) return;
    amT = 0.2;
    const s = Math.hypot(gioNow[0], gioNow[1]), am = S.mapId() !== "tuyet" && S.mapId() !== "cat", yen = thoiTiet !== "mua";
    nen.gio.to(0.05 + s * 0.035).toc(0.8 + s * 0.03);
    nen.mua.to(!yen && S.mapId() !== "tuyet" ? 0.5 : 0);
    nen.de.to(night && yen && am ? 0.22 : 0);
    const chay = targets.filter((t) => !t.alive && t.fireT > 0).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0];
    if (chay) nen.lua.dat(chay.pos);
    nen.lua.to(chay ? 0.9 : 0);
    if (!night && yen && am && (chimT -= 0.2) <= 0) { chimT = 3 + Math.random() * 9; const a = Math.random() * 6.28; phat("chim", { p: camera.position.clone().add(V(Math.cos(a) * 18, 7, Math.sin(a) * 18)), to: 0.5, lech: 0.2, nen: true }); }
  }

  // ---------- Gió ----------
  // gioTran: hướng và sức gió của trận (chủ phòng gửi cho khách). gioNow: [x, z] m/s lúc này, đã tính gió giật.
  let gioTran = S.taoGio(Math.random), gioNow = [0, 0];
  function thoiGio() {
    gioNow = S.gioLuc(gioTran, now);
    D.G.uHuong.value.set(gioNow[0], gioNow[1]); fx.gio.x = gioNow[0]; fx.gio.z = gioNow[1];
  }

  // ---------- Hiệu ứng ----------
  const puff = (...a) => fx.add(...a);
  // Vệt đạn sáng: đạn đang bay của mình, đồng đội, và đạn lính địch. Vẽ một lần bằng các thanh mảnh kéo dài theo hướng bay.
  const VET = 90, vetSang = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 5, 1, true).rotateX(Math.PI / 2).translate(0, 0, -0.5), new T.MeshBasicMaterial({ color: new T.Color(7, 4.6, 1.8), transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, fog: false }), VET);
  vetSang.frustumCulled = false; vetSang.count = 0; scene.add(vetSang);
  let tracers = []; // {a, d: hướng, l: quãng đường, q: đã bay}
  const _Z = V(0, 0, 1), _q = new T.Quaternion(), _m = new T.Matrix4(), _s = V(), _d = V();
  function tracer(a, b) { const d = b.clone().sub(a), l = d.length(); tracers.push({ a: a.clone(), d: d.divideScalar(l || 1), l, q: 0 }); }
  function veVet(dt) {
    let n = 0;
    const ve = (p, d, dai) => { if (n < VET && dai > 0.1) { const r = Math.max(0.012, p.distanceTo(camera.position) * 0.0011); vetSang.setMatrixAt(n++, _m.compose(p, _q.setFromUnitVectors(_Z, d), _s.set(r, r, dai))); } };
    for (const s of shots) if (s.bay > 6 && s !== phim?.s) ve(s.p, _d.copy(s.v).normalize(), Math.min(s.bay - 6, 14));
    for (const r of tracers) { r.q += dt * 620; if (r.q - 16 > r.l) r.dead = true; else ve(r.a.clone().addScaledVector(r.d, Math.min(r.q, r.l)), r.d, Math.min(16, r.q, 16 - Math.max(0, r.q - r.l))); }
    tracers = tracers.filter((r) => !r.dead);
    vetSang.count = n; if (n) vetSang.instanceMatrix.needsUpdate = true;
  }
  // Đạn chạm vật cứng: bụi, tia lửa, lỗ đạn, tiếng theo chất liệu.
  function chamDan(p, vat, v) {
    const n = _d.copy(v).normalize().negate();
    if (vat.x0 !== undefined) { const k = [[p.x - vat.x0, -1, 0, 0], [vat.x1 - p.x, 1, 0, 0], [p.z - vat.z0, 0, 0, -1], [vat.z1 - p.z, 0, 0, 1], [vat.y1 - p.y, 0, 1, 0]].sort((a, b) => a[0] - b[0])[0]; n.set(k[1], k[2], k[3]); p.addScaledVector(n, k[0]); vet.them(p, n.x, n.y, n.z); }
    else if (vat === DAT_DA) { p.y = Math.max(p.y, S.height(p.x, p.z)); n.set(0, 1, 0); }
    const xa = p.distanceTo(P.pos);
    phat(vat.chat, { p, to: 0.8 });
    if (xa > 260) return;
    const ra = p.clone().addScaledVector(n, 0.12);
    if (vat.chat === "trungSat") { for (let i = 0; i < 3; i++) puff(ra.clone().addScaledVector(n, i * 0.12), 0.09, 0xffc24a, 0.09 + i * 0.04); puff(ra, 0.16, 0x8c8a86, 0.4, 0.5); }
    else { const m = vat.chat === "trungGo" ? 0xb89a6a : { tuyet: 0xf4f6fa, cat: 0xdcc090 }[S.mapId()] || 0xa8957a; puff(ra, 0.22, m, 0.7, 0.8); puff(ra.clone().addScaledVector(n, 0.25), 0.14, m, 0.45, 1.4); }
  }

  // ---------- Lính địch ----------
  // loat: số phát một loạt, cd: giây giữa hai phát, nghi: nghỉ giữa hai loạt, dmg: nhân sát thương, chay: tốc độ lúc báo động.
  const LINH = {
    linh: { ten: "Lính", sung: "ak", hp: 100, loat: 4, cd: 0.3, nghi: 1.2, dmg: 1, chay: 3.4 },
    xung: { ten: "Xung kích", sung: "smg", hp: 100, loat: 7, cd: 0.13, nghi: 1.1, dmg: 0.6, chay: 4.5, lao: true, mau: 0x2b2e33, mau2: 0x17191c, mu: 0x121416 },
    tia: { ten: "Bắn tỉa", sung: "sniper", hp: 100, loat: 1, cd: 1, nghi: 3, dmg: 2.8, chay: 2.8, mau: 0x5a5e3a, mau2: 0x32361f },
    giap: { ten: "Giáp nặng", sung: "lmg", hp: 200, loat: 11, cd: 0.14, nghi: 1.9, dmg: 0.6, chay: 2.3, mau: 0x868f96, mau2: 0x555d64, mu: 0x9aa4ac }, // 200 máu: trúng đầu mới chết ngay
    pha: { ten: "Phá cửa", sung: "saiga", hp: 130, loat: 2, cd: 0.45, nghi: 1.5, dmg: 1.7, chay: 4.1, lao: true, xa: 45, mau: 0x6b2f24, mau2: 0x3a1a14, mu: 0x1c1c1c }, // chỉ nguy hiểm ở gần
    thien: { ten: "Thiện xạ", sung: "aug", hp: 100, loat: 2, cd: 0.4, nghi: 1.8, dmg: 1.4, chay: 3.1, mau: 0x3f5f73, mau2: 0x24394a, mu: 0x24394a },
  };
  // lao: xông tới gần. xa: tầm bắn tối đa, không ghi là 160 m.
  // Chia loại theo thứ tự lính chứ không bốc thăm: máy chủ phòng và máy khách phải ra giống nhau.
  const loaiLinh = (n, opt) => (opt.boss || opt.post || (level === 0 && opt.tower) ? "linh" : opt.tower ? (n % 2 ? "linh" : "tia") : level === 0 ? (n % 4 === 3 ? "xung" : "linh") : ["linh", "xung", "thien", "linh", "giap", "xung", "linh", "pha"][n % 8]);
  function addGuard(x, z, path, opt = {}) {
    const loai = loaiLinh(guards.length, opt), L = LINH[loai];
    const linh = hinh.linh({ mau: opt.boss ? 0x3b3a34 : L.mau || 0x6d6448, mau2: opt.boss ? 0x2a2926 : L.mau2 || 0x4a4430, ran: 0.4, sungTen: L.sung, muDo: opt.boss || (tdm ? MAU_PHE[opt.phe] : L.mu) }), g = linh.g, y = opt.tower ? S.height(x, z) + 6.15 : S.height(x, z);
    const e = { pos: V(x, y, z), yaw: opt.yaw ?? yawOf(-1, 0), g, linh, path: path || [V(x, 0, z)], wp: 0, tower: !!opt.tower, post: !!opt.post, loai, L, stance: "dung", vong: null, nup: null, nupT: 0, state: "patrol", hp: L.hp, alive: true,
      meter: 0, interest: null, lastKnown: null, t: Math.random() * 10, wait: 0, senseT: Math.random() * 0.1, shootCd: 1.5, burst: 0, stepT: 0, anim: 0, careful: false, marked: 0, fall: 0, target: P, sees: false, speed: 0, baseYaw: opt.yaw ?? 0, neT: 0, ne: 0, nem: level ? 1 : 0, duong: null, lay: false };
    g.position.copy(e.pos);
    group.add(g);
    guards.push(e);
    return e;
  }
  function spawnGuards() {
    guards = [];
    boss = pow = docs = null; dot = vien = null;
    if (mission === "dau") return quanDuPhong(S.DAU.may, tdm.may);
    if (mission === "thu") return taoDot();
    const bx = S.BASE.x, bz = S.BASE.z, P = (x, z) => V(bx + x, 0, bz + z);
    const towers = level === 0 ? [[-1, -1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [sx, sz] of towers) addGuard(bx + sx * (FX - 6), bz + sz * (FZ - 6), null, { tower: true, yaw: yawOf(-sx * 0.3 - 0.7, -sz * 0.6) });
    for (const s of [-1, 1]) addGuard(bx - FX + 5, bz + s * 8, null, { post: true, yaw: yawOf(-1, 0) });
    addGuard(bx + 15, bz - 32, [P(15, -32), P(35, -30), P(30, -50)]);
    addGuard(bx - 30, bz + 24, [P(-30, 24), P(-48, 22), P(-45, 44)]);
    addGuard(bx + 48, bz + 30, [P(48, 30), P(66, 32), P(62, 52)]);
    addGuard(bx - 55, bz - 55, [P(-55, -55), P(55, -55), P(55, 55), P(-55, 55)]);
    if (level >= 1) {
      addGuard(bx + 55, bz + 55, [P(55, 55), P(-55, 55), P(-55, -55), P(55, -55)]);
      addGuard(bx - 150, roadZ(bx - 150), [V(bx - 150, 0, roadZ(bx - 150) + 8), V(bx - 110, 0, -35), V(bx - 120, 0, 40)]);
      addGuard(-60, 70, [V(-60, 0, 70), V(-20, 0, 40), V(-70, 0, 20)]);
    }
    if (level >= 2) {
      addGuard(bx, bz, [P(0, 0), P(-20, -20), P(25, 15)]);
      addGuard(bx + 30, bz - 60, [P(30, -60), P(-10, -62)]);
      addGuard(bx - 20, bz + 62, [P(-20, 62), P(25, 63)]);
      addGuard(0, -80, [V(0, 0, -80), V(40, 0, -50), V(-30, 0, -40)]);
    }
    const y0 = S.height(bx, bz);
    if (mission === "am-sat") boss = addGuard(bx + 38, bz - 18, [P(38, -18), P(0, 28), P(-35, -4)], { boss: true });
    if (mission === "cuu") {
      const linh = hinh.linh({ mau: 0xc8702a, ran: 0, vuKhi: false }), chuong = new T.Group();
      group.add(linh.g);
      pow = { linh, g: linh.g, pos: V(bx + 8, y0, bz + 24), yaw: 0, eye: 1.05, stance: "ngoi", move: "dung", outfit: "da", hp: 100, leader: null, anim: 0, speed: 0, stepT: 0 };
      for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) chuong.add(hinh.hop(0.12, 2.4, 0.12, hinh.mau.SATD, bx + 8 + a, y0 + 1.2, bz + 24 + b, 0.01));
      for (let i = 0; i < 9; i++) chuong.add(hinh.hop(0.03, 2.4, 0.03, hinh.mau.SATD, bx + 6.7 + i * 0.325, y0 + 1.2, bz + 25.3, 0.004));
      chuong.add(hinh.hop(2.9, 0.1, 2.9, hinh.mau.SAT, bx + 8, y0 + 2.4, bz + 24, 0.02));
      group.add(dungNhom(chuong));
      addGuard(bx + 8, bz + 19, null, { post: true, yaw: yawOf(0, -1) });
    }
    if (mission === "tai-lieu") {
      docs = { pos: V(bx + 52, y0, bz + 5), by: null, m: new T.Group() };
      docs.m.add(hinh.hop(0.55, 0.38, 0.13, hinh.mau.DO, 0, 0, 0, 0.03), hinh.hop(0.16, 0.03, 0.03, hinh.mau.SATD, 0, 0.21, 0, 0.01));
      docs.m.position.set(bx + 52, y0 + 1.1, bz + 5);
      const ban = new T.Group(); ban.add(hinh.hop(1.5, 0.08, 0.8, hinh.mau.GOT, 0, 0.86, 0, 0.01)); for (const a of [-1, 1]) for (const b of [-1, 1]) ban.add(hinh.hop(0.08, 0.84, 0.08, hinh.mau.GOT, a * 0.66, 0.42, b * 0.32, 0.01));
      ban.position.set(bx + 52, y0, bz + 5);
      group.add(dungNhom(docs.m), dungNhom(ban));
      addGuard(bx + 47, bz + 8, null, { post: true, yaw: yawOf(-1, 0.4) });
    }
    if (level) { const dau = guards.length; quanDuPhong(level === 1 ? 3 : 5); vien = { ds: guards.slice(dau), t: 0 }; }
    if (night) for (const g of guards) if (g.tower) {
      const L = S.BEAM.len, geo = new T.ConeGeometry(L * Math.tan(S.BEAM.half), L, 24, 6, true).translate(0, -L / 2, 0), gp = geo.attributes.position, col = [];
      for (let i = 0; i < gp.count; i++) { const k = (1 + gp.getY(i) / L) ** 1.5; col.push(k, k * 0.95, k * 0.78); } // sáng ở đèn, tắt dần về cuối chùm
      geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      const cone = new T.Mesh(geo.rotateX(Math.PI / 2), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.09, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      cone.material.onBeforeCompile = (h) => { // mép chùm sáng mờ dần, và mờ khi đứng ngay trong chùm
        h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP, vPN;").replace("#include <project_vertex>", "#include <project_vertex>\nvP = mvPosition.xyz; vPN = normalMatrix * normal;");
        h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP, vPN;").replace("#include <opaque_fragment>", "float mep = abs(dot(normalize(vP), normalize(vPN))); diffuseColor.a *= mep * mep * smoothstep(2.0, 45.0, length(vP));\n#include <opaque_fragment>");
      };
      cone.rotation.order = "YXZ";
      group.add(cone);
      const light = new T.SpotLight(0xfff2c8, 420, L * 1.3, S.BEAM.half, 0.35, 1.3); light.visible = hi; // máy yếu: chỉ vẽ chùm sáng, không tính đèn thật
      group.add(light, light.target);
      beams.push({ g, cone, light });
    }
  }
  // Nhiệm vụ phòng thủ: một nhóm 12 lính dùng đi dùng lại, mỗi đợt gọi dậy một số, tràn vào theo cổng và hai lỗ rào.
  const SO_DOT = 5, CUA = [[-80, 0, -1, 0], [17.5, 70, 0, 1], [-28, -70, 0, -1]];
  function taoDot() {
    dot = { so: 0, cho: 12 };
    quanDuPhong(12);
  }
  function quanDuPhong(n, phe) { // lính nằm sẵn, chưa hiện: hai máy online luôn có cùng số lính
    for (let i = 0; i < n; i++) { const g = addGuard(S.BASE.x, S.BASE.z, [V(S.BASE.x, 0, S.BASE.z)], { phe }); g.phe = phe; g.choT = 0; g.alive = false; g.hp = 0; g.g.visible = false; g.lay = g.chuaRa = true; }
  }
  function goiDay(g, x, z) { // cho lính đã gục đứng dậy ở chỗ mới
    Object.assign(g, { alive: true, hp: g.L.hp, stance: "dung", vong: null, nup: null, nupT: 0, queTay: false, queChan: false, lay: false, heldBy: null, chuaRa: false, meter: 1, state: "alert", t: 0, sees: false, marked: 0, nem: level ? 1 : 0, shootCd: 1, burst: 0, to: null });
    g.pos.set(x, S.height(x, z), z); g.g.visible = true;
  }
  // ---------- Đấu súng: hai phe tính điểm, chết thì vài giây sau vào lại ----------
  // tdm: { may: phe của lính máy, diem: [Xanh, Đỏ], het: giây còn lại, thang: phe thắng }, null là đang làm nhiệm vụ khác.
  let tdm = null, pheMinh = 0;
  const PHE = ["Xanh", "Đỏ"], MAU_PHE = [0x1f5fbf, 0xb3261e], MAU_CHU = ["#7fd0ff", "#ff8a80"];
  const dichCua = (phe) => [...actors(), ...guards.filter((g) => g.alive)].filter((a) => a.phe !== phe);
  const tenTd = (a) => (a.L ? a.L.ten + " (máy)" : a === P && !net ? "Bạn" : tenNguoi(a));
  function choVao(phe) { const c = S.choRa(dichCua(phe).map((a) => a.pos), phe), p = V(c.x, S.height(c.x, c.z), c.z); pushOut(p, 0.4, p.y); return p; }
  function haNguoi(a) { // một người chơi hoặc đồng đội máy vừa bị hạ
    const by = a.bi && now - a.bi.luc < 6 ? a.bi.by : null;
    a.bi = null; tdm.diem[1 - a.phe]++;
    if (by && by !== a && !by.L) { by.ha = (by.ha || 0) + 1; if (by === P) hitMark(true); else if (!by.may) netSend({ t: "hit", to: by.id, k: true }); }
    sayAll(by && by !== a ? `${tenTd(by)} hạ ${tenTd(a)}` : `${tenTd(a)} bị nổ trúng`);
  }
  function trungNguoi(a, cho, s) { // đạn của người trúng người phe kia
    if (s.by === P) { trungs++; hitMark(false); if (cho === "dau") dauN++; } else if (!s.by.may) netSend({ t: "hit", to: s.by.id, k: false });
    puff(s.p.clone(), 0.25, 0x8a1c1c, 0.3); if (a !== P) phat("trungNguoi", { p: a.pos.clone().setY(a.pos.y + 1.2) });
    hurtActor(a, S.satThuong(s.w, cho, s.p.distanceTo(s.by.pos)), cho, s.by.pos, s.by);
  }
  // Khách bắn theo hình họ thấy, trễ khoảng một phần tư giây: xét trúng theo chỗ người kia đứng lúc đó.
  function ghiVet() { for (const a of actors()) { (a.vet ||= []).push({ t: now, x: a.pos.x, y: a.pos.y, z: a.pos.z, yaw: a.yaw, eye: a.eye }); while (a.vet[0].t < now - 0.6) a.vet.shift(); } }
  const cuaLuc = (a, tre) => { const v = a.vet; if (v) for (let i = v.length - 1; i >= 0; i--) if (v[i].t <= now - tre) return v[i]; return { ...a.pos, yaw: a.yaw, eye: a.eye }; };
  function stepTdm(dt) {
    ghiVet();
    tdm.het = Math.max(0, tdm.het - dt);
    const dem = [0, 0]; for (const a of [P, ...mates.values()]) dem[a.phe]++;
    const { phe, so } = S.canBang(...dem, level), can = phe === tdm.may ? so : 0;
    let song = guards.filter((g) => g.alive).length;
    for (const g of guards) {
      if (!g.alive) { if ((g.choT -= dt) > 0 || song >= can) continue; const p = choVao(g.phe); goiDay(g, p.x, p.z); g.sanT = 0; song++; }
      if (!g.sees && (g.sanT -= dt) <= 0) { // không thấy ai thì đi về phía địch gần nhất
        g.sanT = 5 + Math.random() * 4;
        const gan = dichCua(g.phe).sort((a, b) => a.pos.distanceTo(g.pos) - b.pos.distanceTo(g.pos))[0];
        if (gan) { g.state = "alert"; g.t = 0; g.vong = null; g.lastKnown = gan.pos.clone().add(V((Math.random() - 0.5) * 14, 0, (Math.random() - 0.5) * 14)); }
      }
    }
    for (const a of mates.values()) if (a.may && a.hp <= 0 && (a.choT -= dt) <= 0) { a.pos.copy(choVao(a.phe)); a.last.copy(a.pos); Object.assign(a, { hp: 100, dich: null, loi: null, cd: 1 }); }
    const [x, d] = tdm.diem;
    if (x !== d && (Math.max(x, d) >= S.DAU.diem || tdm.het <= 0)) { tdm.thang = x > d ? 0 : 1; end(P.phe === tdm.thang); } // hết giờ mà hoà thì ai hạ trước là thắng
  }
  // Bị phát hiện ở mức thường và khó: 25 giây sau có một tốp viện binh vào cổng xa bạn nhất. Mỗi trận một lần.
  let vien = null;
  function stepVien() {
    if (!vien) return;
    if (!vien.t) { if (alarm) { vien.t = now + 25; sayAll("Địch gọi viện binh! 25 giây nữa tới."); } return; }
    if (now < vien.t) return;
    const xa = ([ex, ez]) => Math.min(...actors().map((a) => Math.hypot(S.BASE.x + ex - a.pos.x, S.BASE.z + ez - a.pos.z))), [ex, ez, nx, nz] = [...CUA].sort((a, b) => xa(b) - xa(a))[0];
    const noi = guards.find((g) => g.alive && g.state === "alert" && g.lastKnown)?.lastKnown || V(S.BASE.x, 0, S.BASE.z);
    vien.ds.forEach((g, i) => vaoCua(g, ex, ez, nx, nz, 30 + i * 4, (i % 2 ? 1 : -1) * 4, noi.clone()));
    sayAll(`${vien.ds.length} lính viện binh đã tới!`); siren(); vien = null;
  }
  function vaoCua(g, ex, ez, nx, nz, xa, ngang, toi) { // từ ngoài căn cứ chạy qua cổng rồi mới toả ra
    goiDay(g, S.BASE.x + ex + nx * xa + nz * ngang, S.BASE.z + ez + nz * xa + nx * ngang);
    g.yaw = yawOf(-nx, -nz); g.lastKnown = toi;
    g.duong = [V(S.BASE.x + ex + nx * 5, 0, S.BASE.z + ez + nz * 5), V(S.BASE.x + ex - nx * 7, 0, S.BASE.z + ez - nz * 7)];
  }
  function stepDot(dt) {
    if (guards.some((g) => g.alive)) { if (guards.filter((g) => g.alive).length <= 3) for (const g of guards) if (g.alive) g.marked = now + 1; return; }
    if (dot.so >= SO_DOT) return end(true);
    if ((dot.cho -= dt) > 0) return;
    dot.so++; dot.cho = 18; bodies = [];
    const n = Math.min(12, Math.round(2.5 + dot.so * 1.7) - (level ? 0 : 1) + (level > 1 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const [ex, ez, nx, nz] = CUA[(i + dot.so) % 3], xa = 48 + Math.random() * 35, ngang = (Math.random() - 0.5) * 50;
      vaoCua(guards[i], ex, ez, nx, nz, xa, ngang, V(S.BASE.x + (Math.random() - 0.5) * 50, 0, S.BASE.z + (Math.random() - 0.5) * 40));
    }
    sayAll(`Đợt ${dot.so}/${SO_DOT}: ${n} lính đang tràn vào!`); siren();
    cast(["dan"]); tiepTe();
  }
  function tiepTe() { // đầu mỗi đợt phát thêm đạn, băng cứu thương
    if (dot.so < 2 && isHost()) return;
    P.ammo[primary].res += W[primary].ammo * 2; P.ammo.pistol.res += W.pistol.ammo;
    P.counts.grenade = Math.min(4, P.counts.grenade + 1); P.counts.bang = Math.min(4, P.counts.bang + 1);
    for (const a of mates.values()) if (a.may) a.hp = 100;
  }
  function updateBeams() {
    for (const b of beams) {
      const on = b.g.alive, e = eye(b.g);
      b.cone.visible = on; if (b.light) b.light.intensity = on ? 420 : 0; // không ẩn đèn: đổi số đèn là phải dịch lại mọi vật liệu
      b.cone.position.copy(e); b.cone.rotation.set(S.BEAM.pitch, b.g.yaw, 0);
      if (b.light) { b.light.position.copy(e); b.light.target.position.copy(e).add(V(...S.beamDir(b.g.yaw)).multiplyScalar(30)); }
    }
  }
  // Người ở chỗ sáng: trong chùm đèn pha hoặc gần cột đèn.
  function isLit(a) {
    const p = actorPoint(a);
    if (lamps.some((l) => Math.hypot(l.x - p.x, l.z - p.z) < 13)) return true;
    return beams.some(({ g }) => { const e = eye(g); return g.alive && S.inBeam(e.x, e.y, e.z, g.yaw, p.x, p.y, p.z) && los(e, p); });
  }

  // ---------- Trạng thái trận ----------
  let playing = false, started = false, over = null, now = 0, alarm = false, alarmT = -99, alarms = 0, kills = 0, bans = 0, trungs = 0, dauN = 0;
  let shots = [], nades = [], c4s = [], bodies = [], dot = null;
  const P = { pos: V(), weapon: "rifle", nem: "grenade", ammo: {}, counts: {}, sway: [0, 0] };
  // Mọi thứ về mặc định mỗi khi vào trận hoặc hồi sinh.
  const MOI = () => ({ yaw: yawOf(1, 0), pitch: 0, stance: "dung", eye: 1.62, hp: 100, st: { v: 100, rest: 0, winded: false }, slow: false, cd: 0, reloadT: 0, aiming: false, ng: 0, hurtT: -99, huong: [], stepAcc: 0, move: "dung", moving: false, bob: 0, swing: 0, breathT: 0, up: null, drag: null, respawnAt: 0, queTay: false, queChan: false, bangT: 0, vy: 0, bay: false, leo: null, giat: 0, toe: 0, nhun: 0, rungMan: 0, fovC: 0 });
  Object.assign(P, MOI());
  const mates = new Map(); // đồng đội online: id → người
  const isHost = () => !net || net.host;
  const actors = () => [P, ...mates.values()].filter((a) => a.hp > 0);
  const actorPoint = (a) => a.pos.clone().setY(a.pos.y + Math.max(0.3, a.eye - 0.15));
  const SLOTS = () => [primary, "pistol", "knife", "grenade", "khoi", "c4", "binoc", "bang", "tay"], NEM = ["grenade", "khoi", "c4"];
  const LEVEL_VIS = [0.8, 1, 1.2], DMG = [7, 10, 12];

  // Cấu hình trận: bản đồ, độ khó, nhiệm vụ, giờ, thời tiết, gió. Khách nhận từ chủ phòng nên phải kiểm lại từng mục.
  const chonCfg = () => { const m = $("ban-do").value, tt = $("tt").value; return { m, k: Number($("kho").value), nv: $("nv").value, gio: $("gio").value, tt, g: S.taoGio(Math.random, m, tt) }; };
  const cfgOk = (c) => Object.hasOwn(S.MAPS, c.m) && [0, 1, 2].includes(c.k) && ["pha", "am-sat", "cuu", "tai-lieu", "thu", "dau"].includes(c.nv) && (c.nv !== "dau" || c.may === 0 || c.may === 1) && ["ngay", "chieu", "dem"].includes(c.gio) && Object.hasOwn(S.THOI_TIET, c.tt) && Number.isFinite(c.g?.huong) && c.g.toc >= 0 && c.g.toc <= 20;
  let henKet;
  function newMission(cfg = chonCfg()) {
    clearTimeout(henKet);
    level = cfg.k; mission = cfg.nv; gio = cfg.gio; thoiTiet = cfg.tt; gioTran = cfg.g;
    P.phe = net ? pheMinh : 0;
    if (mission === "dau" && isHost()) { const dem = [0, 0]; for (const a of [P, ...mates.values()]) if (!a.may) dem[a.phe]++; cfg.may = S.canBang(...dem, level).phe; }
    tdm = mission === "dau" ? { may: cfg.may, diem: [0, 0], het: S.DAU.giay, thang: null } : null;
    if (net?.host) mic.xep([P, ...mates.values()].map((a) => [a.id ?? 0, tdm ? a.phe : 0])); // đấu súng thì mic chỉ nghe trong phe
    if (net?.host) { net.cfg = { ...cfg, so: (net.cfg?.so || 0) + 1 }; netSend({ t: "start", ...net.cfg }); }
    mans = [];
    buildWorld(cfg.m);
    spawnGuards();
    EXIT.y = S.height(EXIT.x, EXIT.z);
    nvg = false; vang = [];
    Object.assign(P, { ha: 0, cuu: 0, lanGuc: 0 });
    for (const m of mates.values()) Object.assign(m, { ha: 0, cuu: 0, lanGuc: 0, drag: null, nades: W.grenade.count, khoi: W.khoi.count, c4: W.c4.count });
    shots = []; for (const n of nades) scene.remove(n.m); nades = []; for (const c of c4s) scene.remove(c.m); c4s = []; bodies = [];
    fx.clear();
    boPhim();
    alarm = false; alarms = 0; kills = bans = trungs = dauN = doiHa = 0; over = null; now = 0; sirenT = -99;
    started = true; donTrung();
    thoiGio();
    revive(); lapDoi();
    if (CD.man && !net) say("Sao phụ: " + CD.dichRa());
    say({ pha: "Nhiệm vụ: lẻn vào căn cứ phía đông, đặt C4 phá 3 mục tiêu.", "am-sat": "Nhiệm vụ: hạ chỉ huy đội mũ đỏ rồi quay về điểm rút.", cuu: "Nhiệm vụ: cởi trói tù binh rồi dẫn về điểm rút.", "tai-lieu": "Nhiệm vụ: lấy tài liệu mật rồi quay về điểm rút.", thu: "Nhiệm vụ: giữ căn cứ vừa chiếm, chặn 5 đợt phản công.", dau: `Đấu súng: phe nào hạ đủ ${S.DAU.diem} trước là thắng. Bạn ở phe ${PHE[P.phe]}.` }[mission]);
  }
  function revive() {
    const i = net ? net.id : 0, thu = mission === "thu", ra = tdm && choVao(P.phe);
    Object.assign(P, MOI(), { id: i, pos: thu ? V(S.BASE.x - 22, 0, S.BASE.z + 2 + i * 1.5) : V(S.START.x, 0, S.START.z + i * 1.5), yaw: thu ? yawOf(-1, 0) : yawOf(1, 0), weapon: primary, nem: "grenade", bi: null, baoVe: now + 2 });
    if (ra) { P.pos.copy(ra); P.yaw = yawOf(S.BASE.x - ra.x, S.BASE.z - ra.z); }
    for (const k of SUNG) W[k] = k === primary ? window.ChienDich.doSung(k, S.WEAPONS[k], CD.tb()) : S.WEAPONS[k]; // súng chính có phụ kiện
    const kim = net ? 1 : window.KhoDo.kim("sung", primary);
    if (kim > 1) W[primary] = { ...W[primary], reload: W[primary].reload / kim, spread: W[primary].spread.map((n) => n / kim) };
    P.ammo = {};
    for (const k of SUNG) P.ammo[k] = { mag: W[k].ammo, res: W[k].reserve, qui: 100 };
    P.counts = { grenade: W.grenade.count, khoi: W.khoi.count, c4: W.c4.count, bang: W.bang.count };
    P.pos.y = S.height(P.pos.x, P.pos.z);
    setWeapon(primary);
    veKhoSung();
  }

  // ---------- Vũ khí trên tay ----------
  function viewModel(w) { const o = S.OUTFITS[outfit]; tay?.doi(w, o.mau, o.mau2, w === primary ? CD.tb() : null); }
  function setWeapon(w) {
    if (P.weapon !== w) { P.reloadT = P.bangT = 0; if (w === "bang") P.truoc = P.weapon; phat(w === "knife" ? "dao" : W[w].loai === "sung" ? "keoKhoa" : "tich", { to: 0.35 }); }
    P.weapon = w; if (NEM.includes(w)) P.nem = w;
    P.aiming = false; ngamCham(false);
    viewModel(w);
  }

  // ---------- Tiếng động và bị phát hiện ----------
  // Lính trong bán kính nghe thấy: tiếng súng gần thì báo động, xa hơn hay tiếng chân thì nghi ngờ và đi kiểm tra.
  function hear(pos, radius, kind) {
    radius *= S.THOI_TIET[thoiTiet].nghe; // mưa át tiếng
    if (!radius || !isHost()) return;
    for (const g of guards) {
      if (!g.alive) continue;
      const d = g.pos.distanceTo(pos);
      if (d > radius) continue;
      const err = d * (kind === "step" ? 0.05 : 0.15), guess = pos.clone().add(V((Math.random() - 0.5) * err, 0, (Math.random() - 0.5) * err));
      if (kind === "shot" && d < radius * 0.5) setAlert(g, guess, false);
      else if (g.state === "alert") { if (!g.sees) g.lastKnown = guess; }
      else { g.state = "suspicious"; g.interest = guess; g.wait = 1.2; g.meter = Math.max(g.meter, kind === "step" ? 0.3 : 0.6); }
    }
  }
  function setAlert(g, pos, spread = true) {
    const was = g.state === "alert";
    g.state = "alert"; g.meter = 1; g.lastKnown = pos.clone(); g.t = 0; g.careful = true;
    if (!alarm && !dot && !tdm) { alarm = true; alarms++; sayAll("Bạn đã bị phát hiện!"); siren(); }
    alarmT = now;
    if (!spread || was) return;
    for (const o of guards) if (o !== g && o.alive && o.state !== "alert" && o.pos.distanceTo(g.pos) < 70) { o.state = "alert"; o.meter = 1; o.lastKnown = pos.clone(); o.careful = true; o.t = 0; }
  }
  const HA = 0.42, thap = (g) => (g.stance === "ngoi" ? HA : 0), eye = (g) => g.pos.clone().setY(g.pos.y + 1.6 - thap(g)); // HA: lính ngồi thì đầu và vai hạ xuống từng này
  function sense(g, dt) {
    g.sees = false;
    const e = eye(g);
    let best = 0;
    for (const a of pow?.leader ? [...actors(), pow] : actors()) {
      if ((tdm && a.phe === g.phe) || (a === P && MIS.bat("tang"))) continue;
      const pp = actorPoint(a), d = e.distanceTo(pp), kin = a.may && !alarm && !dot && !tdm ? 0.5 : 1; // chưa lộ thì đồng đội máy khó bị thấy hơn, kẻo bạn bị lộ oan
      let range = S.seeRange(a.stance, a.move, a.outfit || outfit, a.up ? 0.8 : coverAt(a.pos.x, a.pos.z, a.stance), g.careful || alarm) * LEVEL_VIS[level] * (g.tower ? 1.15 : 1) * S.THOI_TIET[thoiTiet].nhin * kin;
      if (d >= Math.max(range, 3)) continue;
      if (night) range = S.nightRange(range, isLit(a));
      if (d >= Math.max(range, 3)) continue;
      const to = yawOf(pp.x - e.x, pp.z - e.z), off = Math.abs(angDiff(to, g.yaw));
      const close = d < 2.6 && !(a.stance === "nam" && a.move === "dung");
      if (!(off < 1.05 || (off < 1.5 && d < range * 0.6) || close) || !los(e, pp)) continue;
      const rate = close ? 1.4 : S.seeRate(d, range, off > 1.05);
      if (rate > best) { best = rate; g.target = a; }
    }
    if (best) { g.sees = true; g.meter += best * dt; }
    if (!g.sees && g.state !== "alert") g.meter = Math.max(0, g.meter - 0.1 * dt);
    if (g.meter >= 1 && g.sees) setAlert(g, g.target.pos);
    else if (g.sees && g.meter > 0.3 && g.state === "patrol") { g.state = "suspicious"; g.interest = g.target.pos.clone(); g.wait = 1.2; }
    if (g.sees && g.state === "suspicious") g.interest = g.target.pos.clone();
    if (g.sees && g.state === "alert") { g.lastKnown = g.target.pos.clone(); g.t = 0; }
    // thấy xác đồng đội
    for (const b of bodies) {
      if (b.found) continue;
      const bp = b.pos.clone().setY(b.pos.y + 0.3), bd = e.distanceTo(bp);
      if (bd > 6 && coverAt(bp.x, bp.z, "nam") < 1) continue; // xác giấu trong bụi, cỏ
      if (bd < (night ? 20 : 40) && Math.abs(angDiff(yawOf(bp.x - e.x, bp.z - e.z), g.yaw)) < 1 && los(e, bp)) {
        b.found = true;
        sayAll("Lính địch phát hiện xác đồng đội!");
        setAlert(g, b.pos);
        for (const o of guards) o.careful = true;
      }
    }
  }

  // ---------- Lính địch hành động ----------
  // Lưới 1 m quanh căn cứ, ô nào vướng tường, thùng, cây, đá thì đánh dấu. Dựng một lần mỗi bản đồ, khi có người bị kẹt đầu tiên.
  const O_LUOI = 340, luoiX = () => S.BASE.x - O_LUOI / 2, luoiZ = () => S.BASE.z - O_LUOI / 2;
  let luoi = null;
  function timLoi(p, to) {
    const X = luoiX(), Z = luoiZ(), o = (q) => { const x = Math.floor(q.x - X), z = Math.floor(q.z - Z); return x < 0 || z < 0 || x >= O_LUOI || z >= O_LUOI ? -1 : z * O_LUOI + x; };
    if (!luoi) {
      luoi = new Uint8Array(O_LUOI * O_LUOI);
      const to = (x0, x1, z0, z1, ok) => { for (let z = Math.max(0, Math.ceil(z0 - Z - 0.5)); z <= z1 - Z - 0.5 && z < O_LUOI; z++) for (let x = Math.max(0, Math.ceil(x0 - X - 0.5)); x <= x1 - X - 0.5 && x < O_LUOI; x++) if (ok(x + X + 0.5, z + Z + 0.5)) luoi[z * O_LUOI + x] = 1; };
      for (const b of boxes) { const y = S.height((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2); if (y + 1.5 >= b.y0 && y + 0.3 <= b.y1) to(b.x0 - 0.55, b.x1 + 0.55, b.z0 - 0.55, b.z1 + 0.55, () => true); }
      for (const ds of grid.values()) for (const it of ds) { const r = it.kind === "tree" ? 0.9 : it.kind === "rock" ? it.r * 0.8 + 0.45 : 0; if (r) to(it.x - r, it.x + r, it.z - r, it.z + r, (x, z) => (x - it.x) ** 2 + (z - it.z) ** 2 < r * r); }
    }
    const trong = (v, m) => clamp(v, m + 1, m + O_LUOI - 1), a = o(p), b = o({ x: trong(to.x, X), z: trong(to.z, Z) }); // chỗ đến nằm ngoài lưới (điểm rút): tìm tới mép lưới gần đó
    return a < 0 || b < 0 ? [] : S.timDuong(luoi, O_LUOI, a, b).map((c) => V((c % O_LUOI) + X + 0.5, 0, Math.floor(c / O_LUOI) + Z + 0.5));
  }
  function walk(g, to, speed, dt) {
    if (Math.hypot(to.x - g.pos.x, to.z - g.pos.z) < 0.6) { g.speed = 0; g.loi = null; return true; }
    if (g.loi && Math.hypot(g.loiDen.x - to.x, g.loiDen.z - to.z) > 6) g.loi = null; // đổi chỗ đến
    if (g.loi?.length && Math.hypot(g.loi[0].x - g.pos.x, g.loi[0].z - g.pos.z) < 0.7) g.loi.shift();
    const moc = g.loi?.[0] || to, dx = moc.x - g.pos.x, dz = moc.z - g.pos.z, d = Math.hypot(dx, dz), xoay = g.loi?.length ? 8 : 3;
    g.yaw += clamp(angDiff(yawOf(dx, dz), g.yaw), -xoay * dt, xoay * dt);
    if (g.loi?.length) speed *= Math.max(0.15, Math.cos(angDiff(yawOf(dx, dz), g.yaw))); // vào cua thì chậm lại, khỏi lượn vòng quanh mốc
    const x0 = g.pos.x, z0 = g.pos.z;
    if (g.queChan) speed *= 0.35; // què chân: đi cà nhắc
    const s = Math.min(speed * dt, d);
    g.pos.x += (-Math.sin(g.yaw)) * s; g.pos.z += (-Math.cos(g.yaw)) * s;
    pushOut(g.pos, 0.35, g.pos.y);
    g.pos.y = S.height(g.pos.x, g.pos.z);
    g.speed = speed;
    g.ket = Math.hypot(g.pos.x - x0, g.pos.z - z0) < s * 0.4 ? (g.ket || 0) + dt : 0;
    if (g.ket > 0.5) { // húc vào vật cản: tìm đường vòng
      g.ket = 0; g.loi = timLoi(g.pos, to); g.loiDen = to.clone();
      if (!g.loi.length) { g.loi = null; return true; } // không còn chỗ nào gần hơn
    }
    return false;
  }
  const face = (g, p, dt, rate = 3.5) => { g.yaw += clamp(angDiff(yawOf(p.x - g.pos.x, p.z - g.pos.z), g.yaw), -rate * dt, rate * dt); };
  function guardShoot(g, dt, ghim) { // ghim: bắn ghìm vào chỗ vừa thấy bạn, chỉ để doạ
    const L = g.L, truoc = g.shootCd;
    if (L === LINH.tia && truoc > 0.7 && truoc - dt <= 0.7) { puff(eye(g).add(V(-Math.sin(g.yaw) * 0.5, 0, -Math.cos(g.yaw) * 0.5)), 0.34, 0xfff6d8, 0.45); } // kính tỉa loé lên trước khi bắn
    if ((g.shootCd -= dt) > 0) return;
    const a = g.target, from = eye(g).add(V(0, -0.35, 0)), pp = ghim ? g.lastKnown.clone().setY(g.lastKnown.y + 1) : actorPoint(a), d = from.distanceTo(pp);
    if (d > (L.xa || 160) || (!ghim && (a === pow || a.hp <= 0))) return;
    const hit = !ghim && Math.random() < S.hitChance(d, a.stance, a.move !== "dung", level) * (g.queTay ? 0.3 : 1) * (g.speed > 3 ? 0.55 : 1);
    const end = hit ? pp.clone() : pp.clone().add(V((Math.random() - 0.5) * 3, (Math.random() - 0.3) * 2, (Math.random() - 0.5) * 3));
    const nong = from.clone().add(V(-Math.sin(g.yaw) * 0.9, 0, -Math.cos(g.yaw) * 0.9));
    tracer(nong, hit ? end : end.clone().sub(from).setLength(d + 25).add(from)); if (!hi || d < 60) loe(nong, 6, 0.05);
    puff(from.clone().add(V(-Math.sin(g.yaw) * 1, 0, -Math.cos(g.yaw) * 1)), 0.15, 0xffd27a, 0.06);
    phat(L.sung, { p: from }); if (!hit && a === P) phat("veo", { p: end });
    cast(["tr", ...xyz(from), ...xyz(end), L.sung]);
    if (hit) { const k = Math.random(); hurtActor(a, DMG[level] * L.dmg * (0.8 + Math.random() * 0.4), k < 0.2 ? "chan" : k < 0.4 ? "tay" : "than", g.pos, g); }
    if (tdm) g.marked = now + 1.5; // nổ súng là lộ chỗ
    if (++g.burst >= (g.queTay ? 1 : L.loat)) { // què tay: bắn từng phát
      g.burst = 0; g.shootCd = L.nghi + Math.random();
      if (!ghim && L === LINH.linh && Math.random() < 0.5) timNup(g);
    } else g.shootCd = L.cd * (1 + Math.random() * 1.1);
  }
  // Tìm chỗ quanh đó mà người chơi không nhìn thấy, chạy tới ngồi nấp vài giây.
  function timNup(g) {
    if (g.tower || g.post || g.queChan || level === 0 || g.nup || g.duong?.length) return;
    const e = actorPoint(g.target); let hay = null, gan = 99;
    for (let i = 0; i < 9; i++) {
      const goc = Math.random() * 6.283, r = 2.5 + Math.random() * 8, p = V(g.pos.x + Math.cos(goc) * r, 0, g.pos.z + Math.sin(goc) * r); p.y = S.height(p.x, p.z);
      if (r < gan && Math.abs(p.y - g.pos.y) < 2 && !hardAt(p.clone().setY(p.y + 0.8)) && !los(e, p.clone().setY(p.y + 1.1))) { hay = p; gan = r; }
    }
    if (hay) { g.nup = hay; g.nupT = 2 + gan / 3.5 + Math.random() * 1.5; }
  }
  // Đang đấu súng thì bước ngang từng nhịp cho khó bắn.
  function neDan(g, dt) {
    if (g.tower || g.queChan || level === 0) return;
    if ((g.neT -= dt) <= 0) { g.neT = 0.7 + Math.random() * 1.6; g.ne = Math.random() < 0.45 ? 0 : Math.random() < 0.5 ? 1 : -1; }
    if (!g.ne) return;
    const v = 1.9 * dt * g.ne;
    g.pos.x += Math.cos(g.yaw) * v; g.pos.z -= Math.sin(g.yaw) * v;
    pushOut(g.pos, 0.35, g.pos.y); g.pos.y = S.height(g.pos.x, g.pos.z); g.speed = 1.9;
  }
  // Bạn nấp lâu ở chỗ lính biết: chúng ném lựu đạn tới.
  let nemT = 0;
  function nemTra(g) {
    if (!g.nem || g.t < 2.5 || now < nemT || g.duong?.length) return;
    const p = eye(g), d = Math.hypot(g.lastKnown.x - p.x, g.lastKnown.z - p.z), t = 1.5;
    if (d < 11 || d > 34) return;
    g.nem--; nemT = now + 14;
    const dich = V(g.lastKnown.x + (Math.random() - 0.5) * 5, 0, g.lastKnown.z + (Math.random() - 0.5) * 5), v = V((dich.x - p.x) / t, (S.height(dich.x, dich.z) - p.y + 0.5 * S.G * t * t) / t, (dich.z - p.z) / t);
    addNade(p, v, "grenade", tdm ? g : undefined); cast(["nade", ...xyz(p), ...xyz(v), "grenade", -1]);
  }
  function updateGuard(g, dt) {
    if (g.marked && g.marked < now) g.marked = 0;
    if (!isHost() && g.to) { // khách: trượt mượt tới vị trí chủ phòng gửi
      const k = Math.min(1, dt * 10);
      g.pos.lerp(g.to.pos, k); g.yaw += angDiff(g.to.yaw, g.yaw) * k;
      if (g.alive) return walkAnim(g, dt);
    }
    if (!g.alive) {
      g.g.position.copy(g.pos); g.g.rotation.y = g.yaw;
      g.linh.dang(dt, { toc: 0, chet: true }, g.pos.distanceToSquared(P.pos));
      return;
    }
    if (!isHost()) return;
    g.t += dt;
    if ((g.senseT -= dt) <= 0) { sense(g, 0.1); g.senseT = 0.1; }
    g.speed = 0;
    if (g.state === "patrol") {
      if (g.tower || g.post || g.path.length === 1) { if (g.tower || g.post || walk(g, g.path[0], 1.5, dt)) g.yaw = g.baseYaw + Math.sin(g.t * 0.35) * (g.tower ? 1.3 : 0.8); }
      else if (g.wait > 0) g.wait -= dt;
      else if (walk(g, g.path[g.wp], 1.5, dt)) { g.wp = (g.wp + 1) % g.path.length; g.wait = 2 + Math.random() * 3; }
    } else if (g.state === "suspicious") {
      if (g.wait > 0) { g.wait -= dt; face(g, g.interest, dt); }
      else if (g.tower || g.post ? (face(g, g.interest, dt), true) : walk(g, g.interest, 1.8, dt)) {
        g.look = (g.look || 0) + dt;
        g.yaw += Math.sin(g.look * 1.5) * dt * 1.2;
        if (g.look > 5) { g.look = 0; g.state = "patrol"; g.meter = Math.min(g.meter, 0.2); }
      }
    } else if (g.state === "alert") {
      const L = g.L, cach = g.sees ? g.pos.distanceTo(g.target.pos) : 0;
      // vừa tiến vừa bắn: đợt phản công chưa vào tới căn cứ, hoặc xung kích còn ở xa
      const tien = g.sees && !g.tower && (g.duong?.length ? cach > 45 : L.lao && cach > 13 && !g.queChan);
      if (!g.nup) g.stance = L === LINH.giap && g.sees && cach > 12 && !tien ? "ngoi" : "dung"; // súng máy: quỳ xuống bắn
      if (g.nup) { // đang nấp
        g.nupT -= dt;
        if (g.stance === "ngoi" || walk(g, g.nup, 3.8, dt)) { g.stance = "ngoi"; face(g, g.lastKnown, dt, 4); if (g.sees) guardShoot(g, dt); }
        if (g.nupT <= 0) { g.nup = null; g.stance = "dung"; }
      } else if (g.sees) {
        g.vong = null;
        if (tien) { if (walk(g, g.duong?.length ? g.duong[0] : g.target.pos, L.chay * 0.8, dt)) g.duong?.shift(); }
        else { if (L !== LINH.giap) neDan(g, dt); face(g, g.target.pos, dt, 4); }
        guardShoot(g, dt);
      } else if (L === LINH.giap && !tdm && !g.tower && g.t > 0.5 && g.t < 4 && !g.duong?.length) { face(g, g.lastKnown, dt); guardShoot(g, dt, true); } // ghìm cho đồng đội vòng sườn
      else if (!g.tower) {
        nemTra(g);
        // một nửa số lính không lao thẳng mà vòng sang bên
        if (!g.vong && level && !g.duong?.length && (L.lao || guards.indexOf(g) % 2) && g.t < 1) {
          const dx = g.lastKnown.x - g.pos.x, dz = g.lastKnown.z - g.pos.z, xa = Math.hypot(dx, dz), ben = guards.indexOf(g) % 4 < 2 ? 1 : -1;
          if (xa > 22) g.vong = V(g.lastKnown.x - dx / xa * 6 - dz / xa * 17 * ben, 0, g.lastKnown.z - dz / xa * 6 + dx / xa * 17 * ben);
        }
        if (g.duong?.length) { if (walk(g, g.duong[0], 3.6, dt)) g.duong.shift(); g.t = 0; } // đợt phản công: đi qua cổng rồi mới toả ra
        else if (g.vong && !g.vong.xong && g.t < 14) { if (walk(g, g.vong, L.chay, dt)) g.vong.xong = true; }
        else if ((walk(g, g.lastKnown, L.chay, dt) && g.t > 6) || g.t > 40) { g.state = "search"; g.t = 0; g.searchTo = null; }
      } else if (g.t > 10) { g.state = "search"; g.t = 0; }
      if (!g.sees && g.t > 3 && g.lastKnown) face(g, g.lastKnown, dt);
    } else if (g.state === "search") {
      g.stance = "dung"; g.vong = null;
      if (!g.tower) {
        if (!g.searchTo || walk(g, g.searchTo, 2, dt)) g.searchTo = g.lastKnown.clone().add(V((Math.random() - 0.5) * 30, 0, (Math.random() - 0.5) * 30));
      } else g.yaw += dt * 0.8;
      if (g.t > 25) { g.state = "patrol"; g.meter = 0; }
    }
    walkAnim(g, dt);
  }
  // tiếng chân và dáng đi
  function walkAnim(g, dt) {
    if (g.speed > 0) {
      g.anim += dt * g.speed * 3.2;
      g.stepT += g.speed * dt;
      if (g.stepT > (g.speed > 3 ? 1.9 : 1.4)) { g.stepT = 0; if (g.pos.distanceTo(P.pos) < 45) buoc(g, g.speed > 3 ? 1.3 : 0.85); }
    } else g.anim *= 0.9;
    g.g.position.copy(g.pos);
    g.g.rotation.y = g.yaw;
    const d2 = g.pos.distanceToSquared(P.pos); // ở xa thì tính dáng thưa hơn
    g.cho = (g.cho || 0) + dt;
    if (d2 > 8000 && g.cho < 0.06) return;
    g.linh.dang(g.cho, { toc: g.toc ?? g.speed, ngam: !g.queTay && (g.ngam ?? (g.state === "alert" || g.state === "suspicious")), que: !!g.queChan, the: g.stance || "dung" }, d2);
    g.cho = 0;
  }
  function killGuard(g, how, by = P) {
    g.alive = false; g.hp = 0; if (by.may) doiHa++; else kills++;
    by.ha = (by.ha || 0) + 1;
    if (tdm) { tdm.diem[1 - g.phe]++; g.choT = 4; return sayAll(`${tenTd(by)} hạ ${tenTd(g)}`); }
    bodies.push({ pos: g.pos, found: false });
    sayAll(how);
  }
  function hitGuard(g, dmg, how, by = P) {
    g.hp -= dmg;
    if (by === P) { trungs++; hitMark(g.hp <= 0); } else if (!by.L) netSend({ t: "hit", to: by.id, k: g.hp <= 0 });
    phat("trungNguoi", { p: g.pos.clone().setY(g.pos.y + 1.2) });
    puff(g.pos.clone().setY(g.pos.y + 1.2), 0.25, 0x8a1c1c, 0.3);
    if (g.hp <= 0) return killGuard(g, by.may ? `${by.ten}: ${how}` : how, by);
    setAlert(g, by.pos);
    if (Math.random() < 0.6) { g.target = by; if (g.L === LINH.linh) timNup(g); }
  }
  // Đạn trúng lính: đầu, thân là hạ; tay, chân thì què (bắn trượt nhiều, đi cà nhắc), ba phát mới hạ.
  function trungDan(g, cho, by) {
    const que = cho === "tay" ? "queTay" : cho === "chan" ? "queChan" : null, moi = que && !g[que];
    if (moi) { g[que] = true; if (cho === "tay") g.shootCd = Math.max(g.shootCd, 2.5); }
    hitGuard(g, S.DAU_DAN[cho], (cho === "dau" ? "Trúng đầu! Hạ gục" : "Hạ gục lính địch") + ` · ${Math.round(g.pos.distanceTo(by.pos))} m`, by);
    if (cho === "dau" && by === P && !g.alive) dauN++;
    if (cho === "than" && by === P && g.alive) say("Áo giáp đỡ đạn! Bắn vào đầu hoặc thêm một phát");
    if (cho === "dau") phat("dau", { p: by === P ? null : g.pos, to: 0.7 });
    if (moi && g.alive) { if (by === P) baoQue(cho); else netSend({ t: "hit", to: by.id, k: false, q: cho }); }
  }
  const baoQue = (cho) => say(cho === "tay" ? "Địch què tay, bắn trượt nhiều" : "Địch què chân, đi cà nhắc");
  function hitMark(kill) { // dấu X ở tâm ngắm khi bắn trúng, đỏ khi hạ được
    const el = $("trung");
    el.className = ""; void el.offsetWidth; el.className = kill ? "ha" : "co";
    phat(kill ? "ha" : "tich", { to: 0.6 }); cd.lac(kill ? 40 : 15);
  }
  function hurtActor(a, n, cho, tu, by) { // tu: chỗ kẻ bắn, để chỉ hướng trúng đạn. by: ai bắn, để tính điểm
    if (tdm && by) a.bi = { by, luc: now };
    if (a === P) return hurt(n, cho, tu);
    a.hp -= n;
    if (a.may) {
      a.dauT = now;
      if (a.hp <= 0 && tdm) { a.hp = 0; a.move = "dung"; a.choT = S.DAU.cho; return haNguoi(a); }
      if (a.hp <= 0) { a.hp = 0; a.move = "dung"; say(`${a.ten} bị gục! Lại gần để cứu`); }
      return;
    }
    netSend({ t: "hurt", to: a.id, n: Math.round(n), z: cho, p: tu && [n1(tu.x), n1(tu.z)] });
  }

  // ---------- Người chơi ----------
  function hurt(n, cho, tu) {
    if (over !== null || P.hp <= 0 || (tdm && now < P.baoVe) || MIS.bat("batTu")) return;
    P.hp -= n; P.hurtT = now; P.rungMan = Math.max(P.rungMan, 0.02); cd.lac(60);
    phat("trungNguoi", { to: 0.8 });
    if (tu) P.huong.push({ x: tu.x, z: tu.z, t: 1.4 });
    if (cho === "chan" && !P.queChan) { P.queChan = true; cu.dungChay(); say("Trúng đạn vào chân: đi cà nhắc, không chạy được. Băng cứu thương sẽ chữa được."); }
    if (cho === "tay" && !P.queTay) { P.queTay = true; say("Trúng đạn vào tay: rung tay, nạp đạn chậm. Băng cứu thương sẽ chữa được."); }
    document.body.classList.remove("dau"); void document.body.offsetWidth; document.body.classList.add("dau");
    if (P.hp > 0) return;
    if (!net && !tdm && !(cuuCon > 0 && [...mates.values()].some((m) => m.hp > 0))) return end(false);
    P.hp = 0; P.bangT = 0; P.stance = "nam"; P.move = "dung"; P.moving = P.aiming = false; P.up = null; P.respawnAt = now + 20; P.lanGuc = (P.lanGuc || 0) + 1;
    if (tdm) { P.respawnAt = now + S.DAU.cho; if (isHost()) haNguoi(P); return; }
    if (!net) { cuuCon--; P.respawnAt = 0; gucT = now + 30; return say("Bạn bị gục! Đồng đội đang tới cứu"); }
    if (net.host) cast(["say", mic.ten(0) + " bị gục! Lại gần để cứu"]);
    say("Bạn bị gục! Chờ đồng đội tới cứu, hoặc 20 giây nữa hồi sinh ở điểm xuất phát.");
  }
  function dayLai(ai) { // được cứu: đứng dậy tại chỗ
    Object.assign(P, { hp: 50, stance: "ngoi", queTay: false, queChan: false, hurtT: now, respawnAt: 0 });
    say(ai + " đã cứu bạn dậy");
  }
  const lech = (d, k) => d.add(V((Math.random() - 0.5) * k * 2, (Math.random() - 0.5) * k * 2, (Math.random() - 0.5) * k * 2)).normalize();
  function nhaDan(p, v, w, by) { // một phát: một viên, hoặc cả chùm với súng hoa cải
    for (let i = 0; i < (w.vien || 1); i++) shots.push({ bay: 0, p: p.clone(), v: w.vien ? lech(v.clone().normalize(), w.spread[by === P && !P.aiming ? 0 : 1]).multiplyScalar(w.v) : v.clone(), w, life: 2.5, by });
  }
  // Độ toả lúc này (radian): đứng im, ngồi, nằm thì chụm; đi và xả liên tục thì loãng.
  const doTan = (w) => (P.aiming ? w.spread[1] * (1 + P.toe * 0.8) : w.spread[0] * (P.bay ? 2.2 : P.moving ? 1.6 : 1) * (P.stance === "nam" ? 0.5 : P.stance === "ngoi" ? 0.75 : 1) * (1 + P.toe)) * (P.queTay ? 1.5 : 1);
  // Góc nâng nòng theo cự ly quy tâm: súng có kính chỉnh được 100–400 m.
  const quiTam = (w) => (w.scope ? P.ammo[P.weapon].qui : w.qui || 100);
  const huongNong = (w) => { const g = S.gocNang(w, quiTam(w)); return V(0, Math.sin(g), -Math.cos(g)).applyQuaternion(camera.quaternion); };
  function doiQui(k = 1) {
    const w = W[P.weapon];
    if (!w.scope) return;
    const a = P.ammo[P.weapon], i = S.QUI.indexOf(a.qui) + k;
    a.qui = S.QUI[(i + S.QUI.length) % S.QUI.length]; phat("tich", { to: 0.5 });
  }
  function fire() {
    const w = W[P.weapon];
    if (P.cd > 0 || P.reloadT > 0 || P.hp <= 0 || P.leo) return;
    P.baoVe = 0; // vừa vào trận được che chở 2 giây, tự nổ súng thì thôi
    if (w.loai === "sung") {
      const a = P.ammo[P.weapon];
      if (a.mag <= 0) { phat("hetDan"); if (a.res > 0) reload(); else say("Hết đạn. Nhặt đạn ở xác lính hoặc đổi súng"); P.cd = 0.3; return; }
      a.mag--; P.cd = w.cd; bans++; banTheo = now + 1.2;
      const dir = huongNong(w);
      if (!w.vien) lech(dir, doTan(w));
      nhaDan(camera.position, dir.multiplyScalar(w.v), w, P);
      if (w.scope && !w.vien) thuPhim(shots.at(-1));
      const keu = w.em ? "pistol" : P.weapon; // lắp giảm thanh thì kêu như súng ngắn giảm thanh
      if (!isHost()) netSend({ t: "shot", w: P.weapon, b: CD.tb(), p: xyz(camera.position), v: xyz(dir) });
      cast(["snd", keu, ...xyz(P.pos), 0]);
      const giat = w.kick * (P.aiming ? 0.7 : 1) * { dung: 1, ngoi: 0.75, nam: 0.5 }[P.stance]; // nửa giật tự hạ về, nửa phải ghì
      P.pitch += giat * 0.45; P.giat += giat * 0.75; P.yaw += (Math.random() - 0.5) * giat * 0.5; P.toe = Math.min(1.2, P.toe + (w.auto ? 0.2 : 0.4));
      tay.ban(w.kick, P.aiming, w.em); cd.lac(w.auto ? 12 : 35);
      if (keu !== "pistol") loe(camera.localToWorld(V(0.05, -0.05, -0.9)), 9, 0.05);
      phat(keu, keu !== P.weapon ? { toc: 0.85 } : undefined);
      const heard = guards.some((g) => g.alive && g.pos.distanceTo(P.pos) < w.noise * 0.5);
      hear(P.pos, w.noise, "shot");
      if (keu !== "pistol" && heard && !alarm && !dot && !tdm) say("Tiếng súng làm lộ vị trí!");
      if (a.mag === 0 && a.res > 0) setTimeout(() => {
        // Đã đổi súng hoặc hồi sinh thì băng đạn hiện tại không còn là băng vừa bắn hết.
        if (P.ammo[P.weapon] === a && a.mag === 0) reload();
      }, w.cd * 1000 + 120);
    } else if (w.loai === "dao") damDao(); else if (w.loai === "nem") throwNade(P.weapon);
    else if (w.loai === "bom") placeC4();
    else if (w.loai === "bang") bangBo();
    else if (w.loai === "nhom" && P.aiming) markEnemies();
  }
  // Băng bó: 3,5 giây, hồi máu và chữa tay chân. Đổi sang món khác là thôi.
  function bangBo() {
    if (P.hp <= 0 || P.bangT > 0 || P.leo) return;
    if (P.counts.bang <= 0) return say("Hết băng cứu thương");
    if (P.hp > 95 && !P.queTay && !P.queChan) return say("Bạn vẫn khoẻ, chưa cần băng");
    if (P.weapon !== "bang") setWeapon("bang");
    P.bangT = W.bang.reload; phat("bang");
  }
  // Nhảy; có thùng, bao cát thấp ngay trước mặt thì trèo lên.
  function nhay() {
    if (P.hp <= 0 || P.leo || P.bay || P.up || P.drag) return;
    if (P.stance !== "dung") { P.stance = "dung"; return; }
    const fx1 = -Math.sin(P.yaw), fz1 = -Math.cos(P.yaw), y = P.pos.y;
    for (const k of [0.6, 0.9, 1.2, 1.4]) {
      const x = P.pos.x + fx1 * k, z = P.pos.z + fz1 * k, b = boxes.find((o) => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && o.y0 < y + 1 && o.y1 > y + 0.4 && o.y1 < y + 2.15);
      if (!b || P.queChan) continue;
      const m = Math.min(0.3, (b.x1 - b.x0) / 2, (b.z1 - b.z0) / 2);
      P.leo = { t: 0, a: P.pos.clone(), b: V(clamp(x, b.x0 + m, b.x1 - m), b.y1, clamp(z, b.z0 + m, b.z1 - m)) }; P.aiming = false; ngamCham(false);
      phat("nhay", { to: 0.6 }); P.st.v = Math.max(0, P.st.v - 8);
      return;
    }
    if (P.queChan || P.st.v < 10) return;
    P.vy = 4.8; P.bay = true; P.st.v -= 9; P.st.rest = 0;
  }
  function damDao() {
    if (P.cd > 0) return;
    P.cd = 0.6; P.swing = 0.3;
    const tk = P.weapon === "tay";
    phat("dao", { toc: tk ? 0.6 : 1, to: tk ? 0.6 : 1 });
    if (isHost()) stab(P, tk); else netSend({ t: "knife", tay: +tk });
  }
  function stab(a, tk) { // tk: đánh tay không. Từ phía sau thì khoá cổ hạ êm như dao, đánh trước mặt thì cần vài đòn
    const w = tk ? W.tay : W.knife;
    const f = V(-Math.sin(a.yaw), 0, -Math.cos(a.yaw));
    for (const g of tdm ? dichCua(a.phe) : guards) {
      if (!g.L ? g.hp <= 0 : !g.alive) continue;
      const d = V(g.pos.x - a.pos.x, 0, g.pos.z - a.pos.z), dist = d.length();
      if (dist > w.tam || Math.abs(g.pos.y - a.pos.y) > 1.5 || d.normalize().dot(f) < 0.6) continue;
      const gf = V(-Math.sin(g.yaw), 0, -Math.cos(g.yaw)), behind = gf.dot(d) > 0.3; // địch quay lưng về phía mình
      if (!g.L) { if (a === P) hitMark(false); return hurtActor(g, behind ? 200 : w.st, null, a.pos, a); } // người chơi phe kia
      if (behind || (!tk && g.state !== "alert")) killGuard(g, tk ? "Khoá cổ từ phía sau" : behind ? "Hạ gục bằng dao từ phía sau" : "Hạ gục bằng dao", a);
      else hitGuard(g, w.st, tk ? "Hạ gục bằng tay không" : "Hạ gục bằng dao", a);
      return;
    }
  }
  function reload() {
    const w = W[P.weapon], a = P.ammo[P.weapon];
    if (!a || a.mag >= w.ammo || a.res <= 0 || P.reloadT > 0 || P.hp <= 0) return;
    P.reloadT = w.reload * (P.queTay ? 1.4 : 1);
    P.aiming = false;
  }
  const HET = { grenade: "Hết lựu đạn", khoi: "Hết lựu đạn khói" };
  function throwNade(loai = "grenade") {
    if (P.hp <= 0) return;
    if (P.counts[loai] <= 0) return say(HET[loai]);
    P.counts[loai]--; P.cd = 0.8;
    const d = V(); camera.getWorldDirection(d);
    const p = camera.position.clone().add(d.clone().multiplyScalar(0.5)), v = d.multiplyScalar(19).add(V(0, 4, 0));
    addNade(p, v, loai, P); tay.nem(); phat("rutChot"); phat("vo", { to: 0.5, tre: 0.25 });
    if (isHost()) cast(["nade", ...xyz(p), ...xyz(v), loai, P.id]); else netSend({ t: "nade", p: xyz(p), v: xyz(v), k: loai });
    const khoNem = P.counts;
    if (P.weapon === loai && khoNem[loai] === 0) setTimeout(() => {
      if (P.counts === khoNem && P.weapon === loai && !khoNem[loai] && P.hp > 0) setWeapon(primary);
    }, 350);
  }
  function addNade(p, v, loai, by) {
    const m = hinh.sung(loai);
    m.position.copy(p);
    scene.add(m);
    nades.push({ p, v, fuse: loai === "khoi" ? 1.6 : 3.2, m, loai, by });
  }
  // Màn khói: che mắt lính 14 giây, trôi chậm theo gió.
  let mans = [];
  function khoiLan(p) { mans.push({ p: p.clone().setY(p.y + 1.2), t: 14, r: 1, c: 0 }); phat("khoi", { p }); }
  function stepMan(dt) {
    for (const m of mans) {
      m.t -= dt; m.r = Math.min(5.5, m.r + dt * 3); m.p.x += gioNow[0] * dt * 0.05; m.p.z += gioNow[1] * dt * 0.05;
      if (m.t > 3 && (m.c -= dt) <= 0) { m.c = hi ? 0.11 : 0.2; puff(m.p.clone().add(V((Math.random() - 0.5) * m.r * 1.1, (Math.random() - 0.6) * 1.8, (Math.random() - 0.5) * m.r * 1.1)), 2.4 + Math.random(), 0xd4d8da, 4.2, 0.25); }
    }
    mans = mans.filter((m) => m.t > 0);
  }
  function addC4(p, by) {
    const m = hinh.sung("c4");
    m.scale.setScalar(1.7);
    m.position.copy(p);
    scene.add(m);
    c4s.push({ p, m, by });
  }
  const NO = touch ? "bấm nút đỏ để kích nổ" : "bấm G để kích nổ";
  function c4Spot(a) {
    const p = a.pos.clone().add(V(-Math.sin(a.yaw) * 0.8, 0, -Math.cos(a.yaw) * 0.8));
    return p.setY(S.height(p.x, p.z) + 0.09);
  }
  function placeC4() {
    if (P.hp <= 0) return;
    if (P.counts.c4 <= 0) return say("Hết bom C4");
    P.counts.c4--; P.cd = 0.8;
    const p = c4Spot(P);
    if (isHost()) addC4(p, P.id); else netSend({ t: "c4" });
    const near1 = targets.find((t) => t.alive && t.pos.distanceTo(p) < 9);
    phat("tich", { to: 0.8 });
    say(near1 ? "Đã đặt C4 cạnh " + near1.name + ". Ra xa rồi " + NO + "." : "Đã đặt C4. Ra xa rồi " + NO + ".");
  }
  function detonate() {
    if (isHost()) blast(P.id); else netSend({ t: "det" });
  }
  function blast(id) { // mỗi người chỉ kích nổ C4 của mình
    const mine = c4s.filter((c) => c.by === id), by = mates.get(id) || P;
    c4s = c4s.filter((c) => c.by !== id);
    for (const c of mine) { scene.remove(c.m); explode(c.p, 11, true, by); }
  }
  function markEnemies() {
    const f = V(); camera.getWorldDirection(f);
    let n = 0;
    for (const g of dichThay()) {
      const to = g.pos.clone().setY(g.pos.y + 1.2).sub(camera.position), d = to.length();
      if (d < 400 && to.normalize().angleTo(f) < 0.06 + 2 / d) { g.marked = now + (tdm ? 6 : 60); n++; }
    }
    if (n) say("Đã đánh dấu " + n + " lính địch");
  }
  function boomFx(p, r) {
    const quanh = (k, y) => p.clone().add(V((Math.random() - 0.5) * r * k, y + Math.random() * r * 0.15, (Math.random() - 0.5) * r * k));
    for (let k = 0; k < 7; k++) puff(quanh(0.45, 0.8), r * (0.18 + Math.random() * 0.16), k % 2 ? 0xffb13a : 0xff8a2a, 0.3 + Math.random() * 0.35, 4);
    puff(p.clone().setY(p.y + 1), r * 0.42, 0xfff0a0, 0.16);
    for (let k = 0; k < 9; k++) puff(quanh(0.7, 1), r * (0.24 + Math.random() * 0.14), k % 3 ? 0x3d3a36 : 0x5c554a, 1.8 + Math.random() * 1.8, 2 + Math.random() * 4); // khói đen cuộn
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + Math.random() * 0.5; puff(p.clone().add(V(Math.cos(a) * r * 0.5, 0.3, Math.sin(a) * r * 0.5)), r * 0.2, 0x9c8a6c, 0.9 + Math.random() * 0.8, 0.6); } // bụi đất hất ngang
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + Math.random(); for (let j = 1; j < 4; j++) puff(p.clone().add(V(Math.cos(a) * r * 0.16 * j, 0.6 + j * 0.5, Math.sin(a) * r * 0.16 * j)), 0.16, 0xffc24a, 0.12 + j * 0.09, 5); } // mảnh lửa văng
    loe(p.clone().setY(p.y + 2), 900, 0.35);
    P.rungMan = Math.max(P.rungMan, clamp(1 - p.distanceTo(P.pos) / 70, 0, 1) * 0.09);
    phat(r > 10 ? "noTo" : "no", { p });
  }
  function explode(p, r, c4, by) {
    boomFx(p, r);
    cast(["boom", ...xyz(p), r]);
    for (const g of guards) {
      if (!g.alive || (tdm && g.phe === by?.phe)) continue;
      const d = g.pos.distanceTo(p);
      if (d < r * 0.45) killGuard(g, "Lính địch trúng bom nổ", by);
      else if (d < r) hitGuard(g, 110 * (1 - d / r), "Lính địch trúng bom nổ", by);
    }
    for (const a of actors()) { const pd = a.pos.distanceTo(p); if (pd < r && !(tdm && a !== by && a.phe === by?.phe)) hurtActor(a, 150 * (1 - pd / r) * (a.may ? 0.4 : 1), null, p, by); }
    if (c4 && !tdm) for (const t of targets) if (t.alive && t.pos.distanceTo(p) < 9) destroyTarget(t);
    hear(p, c4 ? W.c4.noise : W.grenade.noise, "boom");
  }
  function destroyTarget(t) {
    t.alive = false;
    D.chay(kho, t.g);
    t.g.scale.y = 0.5; t.g.rotation.z = 0.05;
    t.fireT = 40;
    say("Đã phá " + t.name + "!");
  }

  // ---------- Tương tác (phím E): leo tháp, kéo xác, cởi trói, lấy tài liệu ----------
  const tenNguoi = (a) => a.ten || mic.ten(a.id);
  function useAt(a) {
    const near2 = (p, r) => a.pos.distanceTo(p) < r;
    if (a.drag) return { k: "tha", ten: "Thả xác" };
    if (a.up) return { k: "xuong", ten: "Xuống tháp" };
    if (tdm) { const t = towers.find((p) => near2(p, 3)); return t ? { k: "leo", ten: "Leo lên tháp", t } : null; } // đấu súng: không cứu, không kéo xác
    if (pow && !pow.leader && near2(pow.pos, 2.4)) return { k: "coi", ten: "Cởi trói tù binh" };
    if (docs && !docs.by && near2(docs.pos, 2.4)) return { k: "lay", ten: "Lấy tài liệu" };
    const guc = [P, ...mates.values()].find((m) => m !== a && m.hp <= 0 && (m.may || (m === P ? m.respawnAt : m.guc)) && near2(m.pos, 2.4));
    if (guc) return { k: "cuu", ten: "Cứu " + tenNguoi(guc), guc };
    const t = towers.find((p) => near2(p, 3));
    if (t) return { k: "leo", ten: "Leo lên tháp", t };
    const g = guards.find((x) => !x.alive && !x.tower && !x.heldBy && x.g.visible && near2(x.pos, 2));
    return g ? { k: "keo", ten: "Kéo xác", g } : null;
  }
  function use() {
    const u = P.hp > 0 && useAt(P);
    if (!u) return;
    phat("go");
    if (u.k === "leo") { P.up = u.t; P.pos.set(u.t.x, u.t.y + 6.15, u.t.z + 1); P.stance = "dung"; }
    else if (u.k === "xuong") { P.pos.set(P.up.x + 2.6, 0, P.up.z); P.up = null; P.pos.y = S.height(P.pos.x, P.pos.z); }
    else if (isHost()) doUse(P); else netSend({ t: "use" });
  }
  // Việc làm được ngay lúc này (phím E, nút giữa màn hình): đâm dao, đặt C4 cạnh mục tiêu, rồi tới useAt.
  function viec1() {
    const f = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), dich = P.up || P.drag ? null : dichThay().find((g) => { const d = V(g.pos.x - P.pos.x, 0, g.pos.z - P.pos.z), l = d.length(); return l < (P.weapon === "tay" ? W.tay : W.knife).tam && Math.abs(g.pos.y - P.pos.y) < 1.5 && d.dot(f) > l * 0.6; });
    if (dich && P.weapon === "tay") return { ten: "Đánh tay không", lam: damDao };
    if (dich) return { ten: "Đâm dao", lam: () => { if (P.weapon !== "knife") setWeapon("knife"); damDao(); } };
    const u = useAt(P);
    if (u) return { ten: u.ten, lam: use };
    const p = c4Spot(P), t = mission === "pha" && P.counts.c4 > 0 && !P.up && targets.find((x) => x.alive && x.pos.distanceTo(p) < 9 && !c4s.some((c) => c.p.distanceTo(x.pos) < 9));
    return t ? { ten: "Đặt C4 · " + t.name, lam: placeC4 } : null;
  }
  function lamViec() { if (P.hp > 0) viec1()?.lam(); }
  function dropBody(a) { if (a.drag?.heldBy) a.drag.heldBy = null; a.drag = null; }
  function doUse(a) {
    const u = useAt(a);
    if (!u) return;
    if (u.k === "tha") dropBody(a);
    if (u.k === "cuu") {
      a.cuu = (a.cuu || 0) + 1; u.guc.guc = false;
      if (u.guc.may) { u.guc.hp = 60; say(`Đã cứu ${u.guc.ten}`); }
      else if (u.guc === P) dayLai(tenNguoi(a));
      else { netSend({ t: "cuu", to: u.guc.id, ai: a.id }); sayAll(`${tenNguoi(a)} đã cứu ${tenNguoi(u.guc)}`); }
    }
    if (u.k === "keo") { a.drag = u.g; u.g.heldBy = a; }
    if (u.k === "coi") { pow.leader = a; sayAll("Đã cứu tù binh! Dẫn về điểm rút."); }
    if (u.k === "lay") { docs.by = a; docs.m.visible = false; sayAll("Đã lấy tài liệu! Quay về điểm rút."); }
  }
  // Đi qua xác lính là nhặt đạn, đôi khi có lựu đạn, băng.
  function nhatDo() {
    const g = guards.find((x) => !x.alive && !x.lay && x.pos.distanceTo(P.pos) < 1.7);
    if (!g) return;
    g.lay = true;
    const co = [`${W[primary].ammo} viên ${W[primary].ten}`], x = Math.random();
    P.ammo[primary].res += W[primary].ammo; P.ammo.pistol.res += 6;
    if (x < 0.35) { P.counts.grenade++; co.push("1 lựu đạn"); } else if (x < 0.65) { P.counts.bang++; co.push("1 băng cứu thương"); } else if (x < 0.8) { P.counts.khoi++; co.push("1 lựu đạn khói"); }
    phat("lapBang", { to: 0.5 }); say("Nhặt được " + co.join(", "));
  }
  const objDone = () => (mission === "am-sat" ? !!boss && !boss.alive : mission === "cuu" ? !!pow?.leader : mission === "tai-lieu" ? !!docs?.by : false);
  function objectives() {
    if (mission === "pha") return targets.map((t) => ({ name: t.name, pos: t.pos, h: 5, done: !t.alive }));
    const o = [];
    if (boss?.alive) o.push({ name: "Chỉ huy", pos: boss.pos, h: 2.8 });
    if (pow) o.push({ name: "Tù binh", pos: pow.pos, h: 2.8 });
    if (docs && !docs.by) o.push({ name: "Tài liệu mật", pos: docs.pos, h: 2 });
    if (objDone()) o.push({ name: "Điểm rút", pos: EXIT, h: 3 });
    return o;
  }
  // Chỉ chủ phòng (hoặc khi chơi một mình) chạy phần này.
  function stepMission(dt) {
    if (dot) stepDot(dt); else stepVien();
    for (const a of [P, ...mates.values()]) {
      if (!a.drag) continue;
      if (a.hp <= 0) { dropBody(a); continue; }
      a.drag.pos.set(a.pos.x + Math.sin(a.yaw) * 1.3, 0, a.pos.z + Math.cos(a.yaw) * 1.3);
      a.drag.pos.y = S.height(a.drag.pos.x, a.drag.pos.z);
      a.drag.yaw = a.yaw;
    }
    if (docs?.by && (docs.by.hp <= 0 || docs.by.gone)) { // người mang tài liệu gục: rơi tại chỗ
      docs.pos.copy(docs.by.pos).setY(S.height(docs.by.pos.x, docs.by.pos.z));
      docs.m.position.copy(docs.pos).setY(docs.pos.y + 0.2);
      docs.m.visible = true; docs.by = null;
      sayAll("Tài liệu bị rơi, quay lại nhặt!");
    }
    if (pow) {
      const l = pow.leader;
      pow.speed = 0; pow.move = "dung";
      if (l && (l.hp <= 0 || l.gone)) pow.leader = null;
      else if (l) {
        pow.stance = l.stance === "dung" ? "dung" : "ngoi"; pow.eye = pow.stance === "dung" ? 1.62 : 1.05;
        const d = Math.hypot(l.pos.x - pow.pos.x, l.pos.z - pow.pos.z);
        if (d > 2.2) { walk(pow, l.pos, Math.min(6.5, d * 1.4), dt); pow.move = l.move === "dung" ? "di" : l.move; }
      }
    }
    if (mission === "pha" && targets.every((t) => !t.alive && t.fireT < 38.2)) return end(true); // cháy đủ 1,8 giây (fireT đếm từ 40) mới báo thắng
    if (objDone()) {
      if (Math.random() < dt * 5) puff(EXIT.clone().add(V(0, 1, 0)), 1.6, 0x4fd06a, 3, 5); // khói xanh ở điểm rút
      const at = (p) => Math.hypot(p.x - EXIT.x, p.z - EXIT.z) < 12;
      if (mission === "am-sat" ? actors().some((a) => !a.may && at(a.pos)) : at((pow || docs.by).pos)) end(true);
    }
    if (tdm) return stepTdm(dt);
    if (P.hp <= 0 && ([...mates.values()].every((m) => m.hp <= 0) || (!net && now > gucT))) end(false);
  }

  // ---------- Online: chơi chung tối đa 4 người ----------
  // Chủ phòng chạy lính địch, đạn, bom; khách gửi vị trí và hành động, nhận ảnh chụp trận mỗi 0,1 giây.
  // Dùng chung máy chủ chuyển tin của Loạn chiến; tin "hi" có g = "cs" để không lẫn phòng hai game.
  const SERVER = window.NGOC_ROOM_SERVER ? window.NGOC_ROOM_SERVER + "/loan-chien/ws" : "";
  const ST = ["dung", "ngoi", "nam"], MV = ["dung", "cham", "di", "chay"], STATE = ["patrol", "suspicious", "alert", "search"];
  let mic = null, tinDoi = null, kenh = null; // mic: lọc tin mic, tên người chơi (../mic.js); kenh: đường tới máy chủ phòng (../phong.js)
  let net = null, vang = [], snapT = 0, meT = 0, nvg = false;
  const n1 = (v) => +v.toFixed(2), xyz = (p) => [n1(p.x), n1(p.y), n1(p.z)];
  const nums = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
  const netSend = (m) => net && kenh?.gui(m);
  const cast = (e) => { if (net?.host) vang.push(e); };
  const sayAll = (text) => { say(text); cast(["say", text]); };
  function connect(join) {
    if (kenh) return;
    const info = $("phong-tin");
    info.hidden = false;
    if (!SERVER) { info.textContent = "Chưa có máy chủ phòng."; return; }
    info.textContent = "Đang kết nối máy chủ phòng…";
    kenh = window.Phong.noi({
      url: SERVER, dau: join ? { t: "join", code: $("ma").value.trim() } : { t: "create" },
      cho: (chu) => { info.textContent = chu; },
      hong(chu, daVao) { kenh = null; if (daVao) leaveRoom(chu); else info.textContent = chu; },
      vao(m) {
        net = { host: m.host, id: m.id, code: m.code, cfg: null, ok: false }; P.id = m.id; P.phe = pheMinh = 0;
        mic = window.Mic.phongChu({ id: m.id, host: m.host, doi: 0, gui: netSend, ten: $("ten-toi").value.trim() });
        tinDoi = window.Doi.vao({
          id: m.id, host: m.host, gui: netSend, ten: mic.ten, say, keu: () => phat("tich", { to: 1 }), dang: () => playing, cot: ["Hạ", "Cứu", "Gục"],
          cungPhe: (id) => { const ds = [P, ...mates.values()], phe = ds.find((a) => a.id === id)?.phe; return ds.filter((a) => a.id !== id && (!tdm || a.phe === phe)).map((a) => a.id); }, ngam: diemNgam, minh: () => P.pos,
        });
        info.innerHTML = m.host ? `Phòng <b></b> <span id="phong-dem">1/4 người</span>` : `Đã vào phòng <b></b>. Chọn súng, áo rồi chờ chủ phòng bắt đầu…`;
        info.querySelector("b").textContent = m.code;
        if (m.host) window.Phong.moi(info, "Chiến sĩ", m.code);
        else {
          let lan = 0;
          const chao = () => { // tin chào hoặc tin nhận có thể mất vì rớt mạng, nên chào lại vài lần
            if (net.ok) return;
            if (++lan > 3) return leaveRoom("Mã này không phải phòng Chiến sĩ, hoặc phòng đã đủ người.");
            netSend({ t: "hi", g: "cs", ...doMinh() });
            setTimeout(chao, 4000);
          };
          chao();
        }
        openPick(false);
      },
      nhan(m) { if (mic.tin(m) || tinDoi(m)) return; if (net.host) hostReceive(m); else guestReceive(m); },
    });
  }
  function leaveRoom(msg) { alert(msg); location.reload(); }
  // Áo, màu sơn và súng chính, để bạn cùng phòng thấy đúng đồ mình đang mang.
  const doMinh = () => ({ o: outfit, s: window.HoSo?.son()?.ma, w: primary, f: net ? P.phe ?? pheMinh : 0 });
  function macDo(a, { o, s, w }) {
    o = Object.hasOwn(S.OUTFITS, o) ? o : "rung"; w = Object.hasOwn(W, w) && W[w].loai === "sung" ? w : "rifle";
    const son = window.HoSo?.sonMa(s), khoa = [o, son?.ma, w, tdm && a.phe].join();
    if (a.doKhoa === khoa) return;
    if (a.g) scene.remove(a.g);
    const linh = hinh.linh({ mau: S.OUTFITS[o].mau, mau2: S.OUTFITS[o].mau2, sungTen: w, son, muDo: tdm && MAU_PHE[a.phe] });
    scene.add(linh.g);
    Object.assign(a, { linh, g: linh.g, outfit: o, sonMa: son?.ma, sungChinh: w, doKhoa: khoa });
  }
  function addMate(id, d) {
    const a = { id, phe: d.f ? 1 : 0, pos: V(S.START.x, S.height(S.START.x, S.START.z), S.START.z), yaw: 0, stance: "dung", move: "dung", eye: 1.62, hp: 0, up: false, drag: null, speed: 0, anim: 0, stepT: 0, stepAcc: 0, nades: W.grenade.count, khoi: W.khoi.count, c4: W.c4.count, cdT: 0, last: V() };
    a.last.copy(a.pos);
    macDo(a, d);
    mates.set(id, a);
    return a;
  }
  function dropMate(id) {
    const a = mates.get(id);
    if (!a) return;
    dropBody(a); a.gone = true; scene.remove(a.g); mates.delete(id);
  }
  const demPhong = () => { const d = $("phong-dem"), do_ = [...mates.values()].filter((a) => a.phe).length + pheMinh; if (d) d.textContent = `${mates.size + 1}/4 người` + ($("nv").value === "dau" ? ` · Xanh ${mates.size + 1 - do_}, Đỏ ${do_}` : ""); };
  // Chủ phòng nhận tin của khách. Kiểm tra mọi số liệu khách gửi trước khi dùng.
  function hostReceive(m) {
    if (m.t === "left") { const a = mates.get(m.id); if (tdm && over === null && a?.song && a.hp <= 0) { if (a.bi) a.bi.luc = now; haNguoi(a); } if (a) sayAll(mic.ten(m.id) + " rời phòng"); dropMate(m.id); demPhong(); return; }
    if (m.t === "mat") return sayAll(mic.ten(m.id) + " mất mạng, đang chờ vào lại");
    if (m.t === "ve") {
      if (started && over === null) netSend({ t: "start", to: m.id, ...net.cfg }); // lỡ tin bắt đầu thì nhận lại, đang chơi thì bỏ qua
      else if (over !== null) hostSnapshot(); // lỡ tin kết quả thì nhận lại
      const a = mates.get(m.id);
      if (tdm && over === null && a?.song && a.hp < a.bao) { if (a.bi) a.bi.luc = now; netSend({ t: "hurt", to: m.id, n: a.bao - a.hp }); } // đấu súng: trúng đạn lúc mất mạng vẫn tính
      return a && !m.chu && sayAll(mic.ten(m.id) + " đã vào lại"); // chu: chính chủ phòng vừa vào lại
    }
    if (m.t !== "from") return;
    const d = m.d || {};
    let a = mates.get(m.id);
    if (d.t === "hi") {
      if (d.g !== "cs" || (!a && mates.size >= 3)) return;
      if (!a) { // người mới vào phe đang ít người hơn, sau đó tự đổi được
        const do_ = [...mates.values()].filter((x) => x.phe).length + pheMinh;
        addMate(m.id, { ...d, f: do_ * 2 < mates.size + 1 });
      } else if (d.doi && !started) a.phe = d.f ? 1 : 0;
      const ban = mates.get(m.id);
      netSend({ t: "ok", to: m.id, f: ban.phe });
      if (started && over === null && tdm) mic.xep([P, ...mates.values()].map((x) => [x.id, x.phe]));
      if (started && over === null) netSend({ t: "start", to: m.id, ...net.cfg });
      demPhong();
      return a || say(mic.ten(m.id) + " vào phòng");
    }
    if (!a || !started || over !== null) return;
    if (d.t === "me" && nums(d.p, 8)) {
      const [x, y, z, yaw, st, mv, hp, up] = d.p, gy = S.height(x, z);
      // hồi sinh hoặc mới vào trận thì được nhảy về điểm xuất phát, còn lại chặn nhảy cóc
      const luc = performance.now() / 1000;
      if (a.hp <= 0 || a.pos.distanceTo(V(x, y, z)) < 15 + 10 * (luc - (a.meLuc ?? luc))) a.pos.set(clamp(x, -S.HALF, S.HALF), clamp(y, gy - 1, gy + 8), clamp(z, -S.HALF, S.HALF));
      if (hp <= 0 && a.song) { a.guc = true; a.lanGuc = (a.lanGuc || 0) + 1; if (tdm) haNguoi(a); else sayAll(mic.ten(a.id) + " bị gục! Lại gần để cứu"); }
      if (hp > 0) a.guc = false;
      a.song = hp > 0; // theo lời khách báo (bao là máu khách báo): máu chủ phòng trừ trước có thể đã về 0
      Object.assign(a, { meLuc: luc, yaw, stance: ST[st] || "dung", move: MV[mv] || "dung", hp: Math.min(100, hp), bao: Math.min(100, hp), up: !!up });
      macDo(a, d);
      a.eye = { dung: 1.62, ngoi: 1.05, nam: 0.38 }[a.stance];
      return;
    }
    if (a.hp <= 0) return;
    if (d.t === "shot" && Object.hasOwn(W, d.w) && W[d.w].loai === "sung" && nums(d.p, 3) && nums(d.v, 3)) {
      const w = SUNG.slice(0, -1).includes(d.w) ? window.ChienDich.doSung(d.w, S.WEAPONS[d.w], d.b) : S.WEAPONS[d.w], keu = w.em ? "pistol" : d.w;
      if (a.cdT > now) return;
      a.cdT = now + w.cd * 0.7;
      const p = V(...d.p), v = V(...d.v).setLength(w.v);
      if (p.distanceTo(a.pos) > 4) p.copy(actorPoint(a));
      nhaDan(p, v, w, a);
      phat(keu, { p: a.pos }); if (tdm && keu !== "pistol") a.marked = now + 1.5;
      cast(["snd", keu, ...xyz(a.pos), a.id]);
      hear(a.pos, w.noise, "shot");
    } else if (d.t === "knife" && !(a.cdT > now)) { a.cdT = now + 0.5; stab(a, !!d.tay); }
    else if (d.t === "nade" && nums(d.p, 3) && nums(d.v, 3)) {
      const k = d.k === "khoi" ? "khoi" : "grenade", kho1 = k === "khoi" ? "khoi" : "nades";
      if (a[kho1] <= 0 || a.nemT > now) return;
      a[kho1]--; a.nemT = now + 0.6;
      const p = V(...d.p), v = V(...d.v).clampLength(0, 25), tu = p.distanceTo(a.pos) > 4 ? actorPoint(a) : p;
      addNade(tu, v, k, a); cast(["nade", ...xyz(tu), ...xyz(v), k, a.id]);
    } else if (d.t === "c4" && a.c4 > 0) { a.c4--; addC4(c4Spot(a), a.id); }
    else if (d.t === "det") blast(a.id);
    else if (d.t === "use") { const u = useAt(a); if (u && u.k !== "leo" && u.k !== "xuong") doUse(a); }
  }
  const bangDiem = () => [P, ...mates.values()].map((a) => [a.id, tdm ? a.phe : 0, a.ha || 0, a.cuu || 0, a.lanGuc || 0]);
  // Chỗ đang ngắm để đánh dấu: lính địch gần tâm nhất, không có thì chỗ tia nhìn chạm đất.
  function diemNgam(dich) {
    const f = camera.getWorldDirection(V()), o = camera.position;
    if (dich) {
      const goc = (g) => f.angleTo(g.pos.clone().setY(g.pos.y + 1.2).sub(o)), g = dichThay().filter((x) => x.g.visible).sort((a, b) => goc(a) - goc(b))[0];
      if (g && goc(g) < 0.06) return g.pos;
    }
    const p = o.clone();
    for (let i = 0; i < 500; i++) { p.add(f); if (p.y <= S.height(p.x, p.z)) break; }
    return p;
  }
  function hostSnapshot() {
    const row = (a) => [a.id, ...xyz(a.pos), n1(a.yaw), ST.indexOf(a.stance), MV.indexOf(a.move), Math.ceil(a.hp), a.drag ? 1 : 0, ...(a === P ? Object.values(doMinh()) : [a.outfit, a.sonMa, a.sungChinh, a.phe])];
    netSend({
      t: "snap", g: guards.map((g) => [...xyz(g.pos), n1(g.yaw), STATE.indexOf(g.state), g.alive ? 1 : 0, n1(g.meter), n1(g.speed), (g.queTay ? 1 : 0) + (g.queChan ? 2 : 0) + (g.stance === "ngoi" ? 4 : 0)]),
      pl: [P, ...mates.values()].map(row), tg: targets.map((x) => (x.alive ? 1 : 0)), c4: c4s.map((c) => [...xyz(c.p), c.by]),
      pw: pow && [...xyz(pow.pos), n1(pow.yaw), pow.leader ? 1 : 0, n1(pow.speed), ST.indexOf(pow.stance)], dc: docs && [...xyz(docs.pos), docs.by ? 1 : 0],
      al: alarm, n: [kills, alarms], ev: vang, o: tdm && over !== null ? tdm.thang : over, td: tdm && [...tdm.diem, Math.ceil(tdm.het)], dt: dot && [dot.so, Math.ceil(dot.cho)], bd: bangDiem(),
    });
    window.Doi.diem(bangDiem());
    vang = [];
  }
  function guestReceive(m) {
    if (m.t === "ok") { net.ok = true; if (Number.isInteger(m.f)) pheMinh = P.phe = m.f ? 1 : 0; return veDoiPhe(); }
    if (m.t === "start" && cfgOk(m)) {
      net.ok = true;
      if (m.so === net.so) return;
      net.so = m.so;
      $("ket").hidden = true;
      for (const id of [...mates.keys()]) dropMate(id);
      newMission({ may: m.may, m: m.m, k: m.k, nv: m.nv, gio: m.gio, tt: m.tt, g: { huong: m.g.huong, toc: m.g.toc } });
      P.hp = 0; // chưa bấm vào trận
      openPick(false);
      $("phong-tin").textContent = "Chủ phòng đã bắt đầu. Bấm Vào trận!";
      return;
    }
    if (m.t === "cuu") return P.hp <= 0 && P.respawnAt && dayLai(mic.ten(m.ai));
    if (m.t === "hit") return m.q ? baoQue(m.q) : hitMark(!!m.k);
    if (m.t === "hurt" && Number.isFinite(m.n)) return hurt(m.n, m.z, nums(m.p, 2) ? V(m.p[0], 0, m.p[1]) : null);
    if (m.t !== "snap" || !started || over !== null || !Array.isArray(m.g) || m.g.length !== guards.length) return;
    m.g.forEach(([x, y, z, yaw, st, alive, meter, speed, que], i) => {
      const g = guards[i];
      g.to = { pos: V(x, y, z), yaw };
      g.state = STATE[st]; g.meter = meter; g.speed = speed; g.queTay = !!(que & 1); g.queChan = !!(que & 2); g.stance = que & 4 ? "ngoi" : "dung";
      if (!alive) g.alive = false; else if (!g.alive && (dot || tdm || g.chuaRa)) goiDay(g, x, z); // đợt phản công mới, viện binh: lính đứng dậy ở chỗ mới
    });
    const seen = new Set();
    for (const [id, x, y, z, yaw, st, mv, hp, drag, o, s, w, f] of m.pl) {
      if (id === net.id) { P.drag = drag ? true : null; P.phe = f ? 1 : 0; continue; }
      seen.add(id);
      const a = mates.get(id) || addMate(id, { o, s, w, f });
      a.phe = f ? 1 : 0;
      macDo(a, { o, s, w });
      a.guc = hp <= 0 && (a.hp > 0 || a.guc);
      Object.assign(a, { to: V(x, y, z), yaw, stance: ST[st], move: MV[mv], hp, drag: drag ? true : null });
    }
    for (const id of [...mates.keys()]) if (!seen.has(id)) dropMate(id);
    m.tg.forEach((v, i) => { if (!v && targets[i].alive) destroyTarget(targets[i]); });
    if (m.c4.length !== c4s.length) { for (const c of c4s) scene.remove(c.m); c4s = []; for (const [x, y, z, by] of m.c4) addC4(V(x, y, z), by); }
    if (pow && m.pw) { const [x, y, z, yaw, free, sp, st] = m.pw; pow.to = V(x, y, z); Object.assign(pow, { yaw, leader: free || null, speed: sp, stance: ST[st] }); }
    if (docs && m.dc) { const [x, y, z, by] = m.dc; docs.pos.set(x, y, z); docs.by = by || null; docs.m.visible = !by; }
    if (dot && nums(m.dt, 2)) [dot.so, dot.cho] = m.dt;
    if (tdm && nums(m.td, 3)) { tdm.diem = m.td.slice(0, 2); tdm.het = m.td[2]; }
    if (m.al && !alarm) siren();
    alarm = m.al; [kills, alarms] = m.n;
    for (const e of m.ev) {
      if (e[0] === "say") say(e[1]);
      if (e[0] === "boom") boomFx(V(e[1], e[2], e[3]), e[4]);
      if (e[0] === "snd" && e[5] !== net.id && SUNG.includes(e[1])) { phat(e[1], { p: V(e[2], e[3], e[4]) }); const a = mates.get(e[5]); if (tdm && a && e[1] !== "pistol") a.marked = now + 1.5; }
      if (e[0] === "nade" && e[8] !== net.id) addNade(V(e[1], e[2], e[3]), V(e[4], e[5], e[6]), e[7] === "khoi" ? "khoi" : "grenade");
      if (e[0] === "dan") tiepTe();
      if (e[0] === "tr") { const f = V(e[1], e[2], e[3]); tracer(f, V(e[4], e[5], e[6])); phat(SUNG.includes(e[7]) ? e[7] : "ak", { p: f }); }
    }
    if (Array.isArray(m.bd)) { window.Doi.diem(m.bd); const toi = m.bd.find((h) => h[0] === net.id); if (toi) [, , P.ha, , P.lanGuc] = toi; }
    if (m.o !== null) end(tdm ? m.o === P.phe : m.o);
  }
  // ---------- Tiểu đội máy khi chơi một mình ----------
  // Là "mates" như đồng đội online nhưng máy này tự điều khiển. Chưa lộ thì im lặng đi theo, chỉ nổ súng ngay sau phát bắn của bạn; đã lộ thì bắn tự do.
  const DOI = [["Sơn", "rifle"], ["Hải", "smg"], ["Lâm", "dmr"]]; // tên, súng
  let giuCho = false, banTheo = -9, gucT = 0, cuuCon = 0, doiHa = 0, huongDoi = 0; // cuuCon: số lần đội còn cứu được bạn
  function boDoi() { for (const [id, a] of [...mates]) if (a.may) dropMate(id); }
  function lapDoi() {
    boDoi(); giuCho = false; cuuCon = 2; banTheo = -9; huongDoi = P.yaw;
    if (!net && !CD.man) DOI.slice(0, Number($("doi").value)).forEach(([ten, w], i) => {
      const a = addMate("may" + i, { o: outfit, w });
      Object.assign(a, { may: true, ten, i, hp: 100, cd: 0, loat: 0, ngamT: 0, dich: null, quetT: i * 0.1, dauT: -99, cuuT: 0, di: false });
      choDoi(a, a.pos); a.last.copy(a.pos);
    });
    veLenh();
  }
  function choDoi(a, ra = V()) { // chỗ của người này trong đội hình quanh bạn
    const [x, z] = S.doiHinh(a.i, huongDoi);
    ra.set(P.pos.x + x, 0, P.pos.z + z); ra.y = S.height(ra.x, ra.z);
    return ra;
  }
  function doiLenh() {
    if (!mates.size || net) return;
    giuCho = !giuCho; for (const a of mates.values()) a.giu = a.pos.clone();
    phat("tich"); say(giuCho ? "Đồng đội: giữ nguyên chỗ này" : "Đồng đội: đi theo bạn"); veLenh();
  }
  function veLenh() { const b = $("lenh"); b.hidden = !!net || !mates.size; b.setAttribute("aria-pressed", String(giuCho)); b.lastChild.textContent = giuCho ? "Giữ" : "Theo"; }
  function timDich(a) {
    const e = actorPoint(a), tam = (night ? 55 : 95) * S.THOI_TIET[thoiTiet].nhin, co = (g) => [...mates.values()].some((m) => m !== a && m.may && m.dich === g);
    return guards.filter((g) => g.alive && g.pos.distanceTo(e) < tam).map((g) => [g.pos.distanceTo(e) + (co(g) ? 30 : 0), g]).sort((x, y) => x[0] - y[0]).slice(0, 5).find(([, g]) => los(e, g.pos.clone().setY(g.pos.y + 1.2 - thap(g))))?.[1] || null;
  }
  function banDoi(a, g, lo) {
    const tu = actorPoint(a), p = g.pos.clone().setY(g.pos.y + 1.2 - thap(g)), d = tu.distanceTo(p), san = a.san;
    const trung = Math.random() < (san ? 0.9 : clamp(0.14 - d / 900, 0.04, 0.12) * (g.speed > 3 ? 0.6 : 1) * (tdm ? 0.5 : 1)), dir = p.clone().sub(tu).normalize(), nong = tu.clone().addScaledVector(dir, 0.8), keu = lo && !san ? a.sungChinh : "pistol";
    tracer(nong, trung ? p : p.clone().add(V((Math.random() - 0.5) * 2, (Math.random() - 0.3) * 1.4, (Math.random() - 0.5) * 2)));
    if (keu !== "pistol") loe(nong, 6, 0.05); puff(nong, 0.13, 0xffd27a, 0.06); phat(keu, { p: tu });
    hear(a.pos, W[keu].noise * (lo ? 0.5 : 1), "shot");
    if (trung) { const x = Math.random(); trungDan(g, san || x < 0.12 ? "dau" : x < 0.6 ? "than" : x < 0.8 ? "tay" : "chan", a); }
    a.ngamT = 0.4; a.san = false;
    if (++a.loat >= (a.sungChinh === "dmr" || san ? 1 : 3)) { a.loat = 0; a.cd = 1.8 + Math.random() * 1.6; } else a.cd = 0.13;
  }
  function stepMay(a, dt) {
    a.speed = 0;
    if (a.hp <= 0) return;
    if (now - a.dauT > 8) a.hp = Math.min(100, a.hp + 4 * dt);
    a.cd -= dt;
    if ((a.quetT -= dt) <= 0) { a.quetT = 0.3; const g = timDich(a); if (g !== a.dich) { a.dich = g; a.ngamT = 0; } }
    const g = a.dich?.alive ? a.dich : null, lo = alarm || !!dot || !!tdm || g?.state === "alert";
    if (g) a.ngamT += dt;
    if (!lo) a.san = !!g && a.ngamT > 1; else if (now > banTheo) a.san = false; // san: đã ngắm sẵn từ lúc chưa lộ, bạn nổ súng là bắn trúng ngay
    const toi = (den, v) => { a.stance = v > 3 ? "dung" : a.stance; a.move = v > 5 ? "chay" : v > 2 ? "di" : "cham"; return walk(a, den, v, dt); };
    // bạn bị gục: người gần nhất chạy tới, băng bó 2,5 giây
    if (P.hp <= 0 && !tdm) {
      const gan = [...mates.values()].filter((m) => m.hp > 0).sort((x, y) => x.pos.distanceTo(P.pos) - y.pos.distanceTo(P.pos))[0];
      if (a === gan) {
        const kc = Math.hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z);
        if (kc > 1.7) { a.cuuT = 0; if (toi(P.pos, 6.2) && kc > 2) a.pos.set(P.pos.x + 1, S.height(P.pos.x + 1, P.pos.z), P.pos.z); return; } // không còn đường tới thì đặt cạnh luôn
        a.move = "dung"; a.stance = "ngoi"; a.eye = 1.05; face(a, P.pos, dt, 6);
        if ((a.cuuT += dt) > 2.5) { a.cuuT = 0; dayLai(a.ten); if (!cuuCon) say("Lần sau không còn đồ cứu thương"); }
        return;
      }
    }
    const kc = a.pos.distanceTo(P.pos);
    if (!giuCho && (kc > 90 || (kc > 45 && !toScreen(a.pos).front))) { choDoi(a, a.pos); a.last.copy(a.pos); a.loi = null; return; } // lạc quá xa, lúc bạn không nhìn
    const cho = giuCho ? a.giu : choDoi(a), xa = Math.hypot(cho.x - a.pos.x, cho.z - a.pos.z), dau = g && (lo || now < banTheo);
    a.di = xa > (a.di ? 0.8 : dau ? 12 : 3); // đang đấu súng thì đứng lại bắn, chỉ chạy theo khi bạn đi xa
    if (a.di) { if (toi(cho, xa > 13 || P.move === "chay" ? 6.2 : lo || (P.move === "di" && P.stance === "dung") ? 4.4 : xa > 6 ? 2.8 : P.stance === "nam" ? 1.2 : 1.7)) a.di = false; }
    else { a.move = "dung"; if (g) face(a, g.pos, dt, 6); else face(a, a.pos.clone().add(V(-Math.sin(huongDoi + (a.i - 1) * 0.9), 0, -Math.cos(huongDoi + (a.i - 1) * 0.9))), dt, 2); }
    if (!a.di || a.move === "cham") a.stance = lo ? (a.di ? "dung" : "ngoi") : P.stance;
    a.eye = { dung: 1.62, ngoi: 1.05, nam: 0.38 }[a.stance];
    if (dau && a.cd <= 0 && a.ngamT > 0.35 && !(a.di && a.move === "chay")) banDoi(a, g, lo);
  }
  // Dáng đứng, ngồi, nằm của đồng đội và tù binh.
  function pose(a, dt) {
    if (a.to) a.pos.lerp(a.to, Math.min(1, dt * 10));
    if (a !== pow) { a.toc = { dung: 0, cham: 1.4, di: 3.2, chay: 6 }[a.move]; a.ngam = a.move === "dung" || a.move === "cham"; }
    walkAnim(a, a.hp <= 0 ? 0 : dt);
    if (a.hp <= 0) a.linh.dang(dt, { toc: 0, chet: true }, 0);
  }
  function updateMates(dt) {
    huongDoi += angDiff(P.yaw, huongDoi) * Math.min(1, dt * (P.moving ? 2 : 0.8)); // quay người thì đội vòng ra sau, không đứng chắn trước mặt
    for (const a of mates.values()) {
      if (a.may && !phim && over === null) stepMay(a, dt);
      a.speed = 0;
      pose(a, dt);
      const moved = Math.min(3, a.pos.distanceTo(a.last));
      a.last.copy(a.pos);
      a.anim += moved * 3.2; a.stepAcc += moved;
      if (a.stepAcc > (a.move === "chay" ? 2.2 : 1.6)) { a.stepAcc = 0; const r = S.stepNoise(a.move, a.stance); if (r) { if (!a.may || alarm) hear(a.pos, r, "step"); buoc(a, 0.6); } }
    }
    if (pow) pose(pow, dt);
  }
  function stepNet(dt) {
    if (P.respawnAt && now > P.respawnAt) { revive(); say("Bạn đã hồi sinh"); }
    if (!net) return;
    if (net.host) { if ((snapT -= dt) <= 0) { snapT = 0.1; hostSnapshot(); } }
    else if (P.in && (meT -= dt) <= 0) { meT = 1 / 15; netSend({ t: "me", ...doMinh(), p: [...xyz(P.pos), n1(P.yaw), ST.indexOf(P.stance), MV.indexOf(P.move), Math.ceil(P.hp), P.up ? 1 : 0] }); }
  }

  // ---------- Điều khiển ----------
  const keys = {}, nhayNhin = () => (cd.nhay / 100) * (P.aiming ? cd.nhayNgam / 100 / zoomNow() : 1);
  let lookY = 0, lookP = 0, fireHeld = false, aimHeld = false;
  const toggleStance = (s) => { P.stance = P.stance === s ? "dung" : s; P.thoiChay = true; }; // thoiChay: đang giữ chạy mà bấm ngồi, nằm thì thôi chạy tới khi nhả phím chạy
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT") return;
    keys[e.code] = true;
    if (!playing) return;
    if (e.code === "Space") { e.preventDefault(); nhay(); }
    if (e.repeat) return;
    const slot = /^(Digit|Numpad)[1-9]$/.test(e.code) ? +e.code.slice(-1) - 1 : -1; // không dùng e.key: giữ Shift chạy thì phím 1 thành "!"
    if (slot >= 0) { if (tdm && P.hp <= 0) chonLuotSau(S.SUNG_CHINH[slot]); else setWeapon(SLOTS()[slot]); }
    if (e.code === "KeyC") toggleStance("ngoi");
    if (e.code === "KeyZ") toggleStance("nam");
    if (e.code === "KeyV") { P.slow = !P.slow; say(P.slow ? "Đi chậm: không có tiếng chân" : "Đi bình thường"); }
    if (e.code === "KeyR") reload();
    if (e.code === "KeyF") placeC4();
    if (e.code === "KeyG") detonate();
    if (e.code === "KeyE") lamViec();
    if (e.code === "KeyN") toggleNvg();
    if (e.code === "KeyQ" && P.cd <= 0) throwNade(P.weapon === "khoi" ? "khoi" : "grenade");
    if (e.code === "KeyH") bangBo();
    if (e.code === "KeyT") doiQui();
    if (e.code === "KeyX") doiLenh();
    if (e.code === "Escape") pause();
  });
  function toggleNvg() { if (!night) return say("Kính nhìn đêm chỉ dùng ban đêm"); nvg = !nvg; phat("tich"); }
  addEventListener("keyup", (e) => (keys[e.code] = false));
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; fireHeld = aimHeld = false; });
  canvas.addEventListener("mousedown", (e) => {
    if (!playing) return;
    if (!touch && document.pointerLockElement !== canvas) return canvas.requestPointerLock?.();
    if (e.button === 0) { fireHeld = true; fire(); }
    if (e.button === 2) aimHeld = true;
  });
  addEventListener("mouseup", (e) => { if (e.button === 0) fireHeld = false; if (e.button === 2) aimHeld = false; });
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("wheel", (e) => {
    if (!playing) return;
    if (P.aiming && W[P.weapon].scope) return doiQui(e.deltaY > 0 ? -1 : 1);
    const s = SLOTS(), i = s.indexOf(P.weapon); setWeapon(s[(i + (e.deltaY > 0 ? 1 : s.length - 1)) % s.length]);
  });
  addEventListener("mousemove", (e) => {
    if (document.pointerLockElement !== canvas) return;
    const k = 0.0022 * nhayNhin();
    lookY -= e.movementX * k; lookP -= e.movementY * k;
  });
  // cảm ứng: ngón trái đi, ngón phải nhìn; giữ nút bắn rồi kéo thì vừa bắn vừa xoay
  const cu = CU.tao({ lop: $("touch"), can: $("joy"), nhin(dx, dy) { const k = 0.005 * nhayNhin(); lookY -= dx * k; lookP -= dy * k; } });
  const ngamCham = (v) => { aimHeld = v; $("t-ngam").classList.toggle("bat", v); };
  const banXuong = () => { fireHeld = true; fire(); }, banLen = () => (fireHeld = false);
  for (const id of ["t-ban", "t-ban2"]) cu.nut($(id), banXuong, banLen);
  cu.nut($("t-ngam"), () => ngamCham(cd.giuNgam || !aimHeld), () => cd.giuNgam && ngamCham(false));
  cu.nut($("t-qui"), () => doiQui());
  cu.nut($("t-nhay"), nhay);
  cu.nut($("t-nap"), reload);
  // một nút cho ba tư thế: chạm để ngồi hoặc đứng dậy, giữ để nằm
  let giuNgoi = 0;
  cu.nut($("t-ngoi"), () => { cu.dungChay(); toggleStance(P.stance === "dung" ? "ngoi" : P.stance); if (P.stance === "ngoi") giuNgoi = setTimeout(() => (P.stance = "nam"), 330); }, () => clearTimeout(giuNgoi));
  cu.nut($("t-no"), detonate);
  cu.nut($("t-dem"), toggleNvg);
  cu.nut($("goi-y"), lamViec);
  cu.nut($("thoat"), pause);
  cu.nut($("lenh"), doiLenh);
  // Thanh vũ khí trên điện thoại: súng chính, súng ngắn, một ô đồ ném (chạm nhiều lần để đổi loại), ống nhòm, băng. Chạm súng đang cầm là nạp đạn.
  const anhVK = { tay: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fff" d="M5 11V8.2a1.9 1.9 0 0 1 3.4-1.1A1.9 1.9 0 0 1 12 6.6a1.9 1.9 0 0 1 3.6.6A1.8 1.8 0 0 1 19 8.4V14c0 2.300-1 3.700-2 4.700V22H8v-3.200C6 17.300 5 15 5 13z"/><path d="M8.500 7v4M12 6.800V11M15.500 7.200V11M5 12.500h7.500" stroke="#000" fill="none"/></svg>') };
  const oNem = () => (NEM.includes(P.weapon) ? P.weapon : P.counts[P.nem] ? P.nem : NEM.find((k) => P.counts[k]) || "grenade");
  function chonNem() {
    const co = NEM.filter((k) => P.counts[k]);
    if (!co.length) return say("Hết đồ ném");
    setWeapon(NEM.includes(P.weapon) ? co[(co.indexOf(P.weapon) + 1) % co.length] : oNem());
  }
  function veKhoSung() {
    $("kho-sung").replaceChildren(...[[primary, () => (P.weapon === primary ? reload() : setWeapon(primary))], ["pistol", () => (P.weapon === "pistol" ? reload() : setWeapon("pistol"))], ["knife", () => setWeapon("knife")], ["tay", () => setWeapon("tay")], ["nem", chonNem], ["binoc", () => setWeapon(P.weapon === "binoc" ? primary : "binoc")], ["bang", bangBo]].map(([w, lam]) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.vk = w; b.setAttribute("aria-label", w === "nem" ? "Đồ ném" : W[w].ten); b.append(Object.assign(new Image(), { src: anhVK[w] || anhVK.grenade, alt: "" }), document.createElement("span"));
      cu.nut(b, lam);
      return b;
    }));
  }

  function chonLuotSau(w) { // bị hạ ở Đấu súng: chọn súng chính cho lượt sau
    if (!w || P.hp > 0) return;
    if (!KhoDo.co("sung", w)) return say(`${W[w].ten} chưa mở, mở ở sảnh`);
    primary = w; phat("keoKhoa", { to: 0.35 }); veLuotSau();
  }
  function veLuotSau() {
    const o = $("doi-sung");
    o.hidden = !tdm || P.hp > 0;
    if (o.hidden) return;
    if (!o.children.length) S.SUNG_CHINH.forEach((w, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.vk = w; if (i < 9) b.append(Object.assign(document.createElement("kbd"), { textContent: i + 1 })); b.append(Object.assign(new Image(), { src: anhVK[w], alt: "" }), W[w].ten);
      cu.nut(b, () => chonLuotSau(w)); o.append(b);
    });
    for (const b of o.children) b.setAttribute("aria-pressed", String(b.dataset.vk === primary));
  }

  const zoomNow = () => (P.aiming ? W[P.weapon].zoom || 1.3 : 1);
  // Kéo nhẹ tâm ngắm về lính gần tâm nhất (chỉ trên cảm ứng). Trả về hệ số làm chậm tay vuốt.
  let hoTro = { g: null, t: 0 };
  function troNgam(dt) {
    if (!touch || !cd.hoTro || !(P.aiming || fireHeld) || W[P.weapon].loai !== "sung") { hoTro.g = null; return 1; }
    if ((hoTro.t -= dt) <= 0) {
      hoTro.t = 0.12; hoTro.g = null;
      let gan = 0.075 / Math.sqrt(zoomNow());
      const f = V(); camera.getWorldDirection(f);
      for (const g of dichThay()) { const d = g.pos.clone().setY(g.pos.y + 1.15).sub(camera.position), l = d.length(), a = d.divideScalar(l).angleTo(f); if (l < 260 && a < gan && los(camera.position, g.pos.clone().setY(g.pos.y + 1.4))) { gan = a; hoTro.g = g; } }
    }
    if (!hoTro.g || (hoTro.g.L ? !hoTro.g.alive : hoTro.g.hp <= 0)) return 1;
    const d = hoTro.g.pos.clone().setY(hoTro.g.pos.y + 1.15).sub(camera.position), k = Math.min(1, dt * 2.2);
    P.yaw += clamp(angDiff(yawOf(d.x, d.z), P.yaw), -0.05, 0.05) * k; P.pitch += clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)) - P.pitch, -0.05, 0.05) * k * 0.6;
    return 0.55;
  }
  let nhatT = 0;
  // Menu MIS "Tự đánh": máy bấm nút hộ (nhìn, đi, bắn, băng bó, đặt bom, cởi trói…), nên khách trong phòng cũng dùng được. Bạn tự kéo cần đi thì máy chỉ còn ngắm bắn.
  const tu = { co: false, dich: null, t: 0, bom: null, viecT: 0, ma: { pos: V(), yaw: 0 }, ne: 1, neT: 0, ketT: 0, ket: 0, lachT: 0, cho: V(), bo: new WeakMap(), tuLuc: 0 };
  function tuDich() {
    if (objDone()) return EXIT;
    if (mission === "pha") return targets.filter((t) => t.alive).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]?.pos;
    if (boss?.alive) return boss.pos;
    if (pow) return pow.pos;
    if (docs) return docs.pos;
    return tdm ? dichThay().filter((g) => (g.L ? g.alive : g.hp > 0)).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]?.pos : null;
  }
  function tuDanh(dt) {
    if (!MIS.bat("tuDanh")) { if (tu.co) { tu.co = false; fireHeld = false; ngamCham(false); } return null; }
    tu.co = true;
    if (P.leo) return null;
    if (P.up || P.drag) { use(); return null; }
    if ((tu.t -= dt) <= 0) {
      tu.t = 0.15;
      const cu = tu.dich; tu.dich = null;
      for (const g of dichThay().filter((x) => (x.L ? x.alive : x.hp > 0) && !(tu.bo.get(x) > now) && x.pos.distanceTo(P.pos) < 130).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos)).slice(0, 8)) if (los(camera.position, g.pos.clone().setY(g.pos.y + 1.2 - thap(g)))) { tu.dich = g; break; }
      // Bắn một người mãi không hạ được (đạn vướng vật chắn): bỏ qua 5 giây, đi tiếp cho đổi góc.
      if (tu.dich !== cu) tu.tuLuc = now;
      else if (cu && now - tu.tuLuc > 4 && cu.pos.distanceTo(P.pos) > 6) { tu.bo.set(cu, now + 5); tu.dich = null; }
    }
    const g = tu.dich, ra = { ax: 0, ay: 0, chay: false, nhe: false }, den = tuDich(), het = (k) => P.ammo[k].mag + P.ammo[k].res <= 0;
    let nhin = null;
    fireHeld = false;
    if (tu.bom) { // đã đặt bom: chạy ra xa rồi kích nổ
      const d = P.pos.distanceTo(tu.bom);
      if (d > 19 || (tu.bomT += dt) > 15) { detonate(); tu.bom = null; }
    }
    if (g) {
      const sung = !het(primary) ? primary : !het("pistol") ? "pistol" : "knife", d = g.pos.distanceTo(P.pos);
      if (P.weapon !== sung && P.bangT <= 0) setWeapon(sung);
      const dan = P.ammo[sung], v = W[sung].v || 400, p = g.pos.clone().setY(g.pos.y + 1.25 - thap(g)).add(V(-Math.sin(g.yaw), 0, -Math.cos(g.yaw)).multiplyScalar(((g.speed || 0) * d) / v));
      nhin = p.sub(camera.position);
      if (aimHeld !== (d > 9 && sung !== "knife")) ngamCham(!aimHeld);
      if ((tu.neT -= dt) <= 0) { tu.neT = 0.5 + Math.random(); tu.ne = -tu.ne; }
      if (sung === "knife") { ra.ay = 1; if (d < W.knife.tam) damDao(); } else if (d < 18) ra.ax = tu.ne * 0.7;
      else if (P.stance === "dung" && d > 30) P.stance = "ngoi"; // xa thì ngồi bắn cho chụm
      if (sung !== "knife") {
        const f = V(), w = W[sung]; camera.getWorldDirection(f);
        const len = nhin.length(), nang = S.gocNang(w, Math.max(10, Math.round(len / 10) * 10)) - S.gocNang(w, quiTam(w)); // đạn rơi: gần hơn cự ly quy tâm thì ngắm thấp xuống
        nhin.y += Math.tan(nang) * Math.hypot(nhin.x, nhin.z);
        // Xa thì bắn từng loạt ngắn, chờ súng hết nảy mới bắn tiếp.
        if (f.angleTo(nhin) < Math.min(0.12, 0.004 + 0.22 / d) && (P.aiming || d < 9) && (d < 15 || P.toe < 9 / d)) { if (dan.mag <= 0) reload(); else fire(); }
      }
    } else {
      if (aimHeld) ngamCham(false);
      if (P.stance === "ngoi") P.stance = "dung";
      const a = P.ammo[primary];
      if (P.hp < 55 && P.counts.bang > 0) { if (P.bangT <= 0) bangBo(); }
      else if (a && a.mag < W[primary].ammo * 0.5 && a.res > 0) { if (P.weapon !== primary) setWeapon(primary); reload(); }
      if ((tu.viecT -= dt) <= 0 && !tu.bom) {
        tu.viecT = 0.4;
        const v = viec1();
        if (v && /^(Đặt C4|Cởi trói|Lấy|Cứu|Đâm)/.test(v.ten)) { v.lam(); if (v.ten.startsWith("Đặt C4")) { tu.bom = P.pos.clone(); tu.bomT = 0; } }
      }
    }
    const toi = tu.bom ? EXIT : den;
    if (toi && !g && P.hp > 0) {
      if (Math.hypot(tu.ma.pos.x - P.pos.x, tu.ma.pos.z - P.pos.z) > 8) tu.ma.loi = null; // vừa hồi sinh hay trượt dây: đường cũ bỏ đi
      tu.ma.speed = 0; tu.ma.pos.copy(P.pos);
      const toiNoi = walk(tu.ma, toi, 5, dt) && P.pos.distanceTo(toi) < 3;
      if ((tu.ketT += dt) > 1) { // một giây gần như không nhích: tìm đường vòng, vẫn kẹt thì bước ngang rồi nhảy qua
        const ket = !toiNoi && Math.hypot(P.pos.x - tu.cho.x, P.pos.z - tu.cho.z) < 0.7;
        tu.ketT = 0; tu.cho.copy(P.pos); tu.ket = ket ? tu.ket + 1 : 0;
        if (tu.ket === 1) { const l = timLoi(P.pos, toi); if (l?.length) { tu.ma.loi = l; tu.ma.loiDen = toi.clone(); } }
        else if (tu.ket > 1) { tu.ma.loi = null; tu.ne = -tu.ne; tu.lachT = 0.6 + tu.ket * 0.25; nhay(); }
      }
      if (!toiNoi) {
        const x = tu.ma.loi?.[0] || toi, dx = x.x - P.pos.x, dz = x.z - P.pos.z, l = Math.hypot(dx, dz) || 1, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
        ra.ax = (dx * c - dz * s) / l; ra.ay = (-dx * s - dz * c) / l;
        if ((tu.lachT -= dt) > 0) { ra.ax = tu.ne; ra.ay = 0.25; }
        ra.chay = l > 12 || !!tu.bom || !!tu.ma.loi;
        nhin = V(dx, 0, dz);
      }
    } else tu.ketT = 0;
    if (nhin) {
      const k = Math.min(1, dt * (g ? 14 : 6));
      lookY += angDiff(yawOf(nhin.x, nhin.z), P.yaw) * k; lookP += (Math.atan2(nhin.y, Math.hypot(nhin.x, nhin.z)) - P.pitch - (g ? P.giat : 0)) * k;
    }
    return ra;
  }
  function controlPlayer(dt) {
    const ho = tuDanh(dt), w = W[P.weapon];
    let ax = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + cu.x, ay = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - cu.y;
    const slow = P.slow || cu.nhe, tuDi = ho && !ax && !ay;
    if (tuDi) ({ ax, ay } = ho);
    const len = Math.min(1, Math.hypot(ax, ay));
    const muonChay = keys.ShiftLeft || keys.ShiftRight || cu.chay || (tuDi && ho.chay && P.st.v > 25);
    if (!muonChay || P.stance === "dung") P.thoiChay = false;
    const sprint = muonChay && !P.thoiChay && ay > 0.3 && !P.st.winded && !P.aiming && !P.drag && !P.queChan && P.bangT <= 0;
    if (sprint && P.stance !== "dung") P.stance = "dung";
    P.aiming = aimHeld && P.reloadT <= 0 && !P.leo && (w.loai === "sung" || w.loai === "nhom");
    // tốc độ
    let sp = (sprint ? 7 : slow ? 1.6 : 4.2) * (w.toc || 1) * (P.queChan ? 0.55 : 1) * (P.bangT > 0 ? 0.45 : 1);
    sp *= { dung: 1, ngoi: 0.55, nam: 0.24 }[P.stance] * (P.aiming ? 0.6 : 1) * (P.st.winded ? 0.8 : 1) * (P.drag ? 0.5 : 1);
    if (P.leo) { // đang trèo lên thùng: 0,45 giây, đưa người lên rồi ra trước
      const L = P.leo; L.t = Math.min(1, L.t + dt / 0.45);
      const e = L.t * L.t * (3 - 2 * L.t), q = Math.max(0, L.t * 2 - 1);
      P.pos.set(L.a.x + (L.b.x - L.a.x) * q, L.a.y + (L.b.y - L.a.y) * Math.min(1, e * 1.35), L.a.z + (L.b.z - L.a.z) * q);
      P.moving = false;
      if (L.t >= 1) { P.leo = null; P.vy = 0; buoc(P, 0.5); }
    } else if (len > 0.05) {
      const f = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), r = V(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
      const mv = f.multiplyScalar(ay).add(r.multiplyScalar(ax));
      if (mv.lengthSq() > 1 || cu.nhe) mv.normalize(); // đẩy nhẹ cần đi: tốc độ đi khẽ đã đủ chậm
      mv.multiplyScalar(sp * dt);
      const before = P.pos.clone();
      P.pos.add(mv);
      if (P.up) { P.pos.x = clamp(P.pos.x, P.up.x - 1.3, P.up.x + 1.3); P.pos.z = clamp(P.pos.z, P.up.z - 1.3, P.up.z + 1.3); }
      else pushOut(P.pos, 0.4, P.pos.y);
      const lim = S.HALF - 50;
      P.pos.x = clamp(P.pos.x, -lim, lim); P.pos.z = clamp(P.pos.z, -lim, lim);
      if (S.height(P.pos.x, P.pos.z) - before.y > 1.2 * mv.length() + 0.4 && !P.up) P.pos.copy(before); // dốc quá đứng thì không leo
      const moved = Math.hypot(P.pos.x - before.x, P.pos.z - before.z);
      P.moving = moved > 0.001;
      if (!P.bay) { P.stepAcc += moved; P.bob += moved * 2.2; }
    } else P.moving = false;
    // độ cao: đứng trên đất hoặc nóc thùng, nhảy và rơi
    if (P.up) { P.pos.y = P.up.y + 6.15; P.bay = false; }
    else if (!P.leo) {
      const san = nenAt(P.pos.x, P.pos.z, P.pos.y);
      if (P.bay || P.pos.y > san + 0.5) {
        P.bay = true; P.vy -= 13 * dt; P.pos.y += P.vy * dt;
        if (P.pos.y <= san) { P.pos.y = san; P.bay = false; P.nhun = Math.min(0.22, -P.vy * 0.022); if (P.vy < -10) hurt((-P.vy - 10) * 12, "chan"); P.vy = 0; phat("nhay", { to: 0.5 }); hear(P.pos, 14, "step"); }
      } else { P.pos.y = san; P.vy = 0; }
    }
    P.nhun *= Math.exp(-dt * 9);
    P.move = !P.moving ? "dung" : sprint ? "chay" : slow ? "cham" : "di";
    const stride = sprint ? 2.2 : 1.6;
    if (P.stepAcc > stride) { P.stepAcc = 0; const r = S.stepNoise(P.move, P.stance); if (r) { hear(P.pos, r, "step"); buoc(P, sprint ? 0.6 : 0.4); } }
    S.tickStamina(P.st, dt, sprint && P.moving);
    if (P.st.winded && (P.breathT -= dt) <= 0) { phat("tho", { to: 0.5 }); P.breathT = 1.1; }
    if ((nhatT -= dt) <= 0) { nhatT = 0.25; nhatDo(); }
    // tư thế: hạ mắt từ từ
    const eyeTo = { dung: 1.62, ngoi: 1.05, nam: 0.38 }[P.stance];
    P.eye += (eyeTo - P.eye) * Math.min(1, dt * 8);
    // nhìn
    const cham = troNgam(dt); lookY *= cham; lookP *= cham;
    P.dy = lookY; P.dp = lookP;
    P.yaw += lookY; P.pitch = clamp(P.pitch + lookP, -1.4, 1.4); lookY = 0; lookP = 0;
    if (fireHeld && w.auto) fire();
    if (P.cd > 0) P.cd -= dt;
    if (P.reloadT > 0 && (P.reloadT -= dt) <= 0) {
      const a = P.ammo[P.weapon], need = W[P.weapon].ammo - a.mag, take = Math.min(need, a.res);
      a.mag += take; a.res -= take;
    }
    if (P.bangT > 0 && (P.bangT -= dt) <= 0) {
      P.counts.bang--; P.hp = Math.min(100, P.hp + W.bang.hoi); P.queTay = P.queChan = false;
      say("Đã băng bó xong"); setWeapon(P.truoc);
    }
    if (P.swing > 0) P.swing -= dt;
    P.toe = Math.max(0, P.toe - dt * 2.6); P.giat *= Math.exp(-dt * 8);
    if (now - P.hurtT > 7 && P.hp < 100 && (P.hp = Math.min(100, P.hp + 5 * dt)) === 100 && (P.queTay || P.queChan)) { P.queTay = P.queChan = false; say("Vết thương đã đỡ"); }
    // tay rung nhẹ khi ngắm: chỉ nhiều lên khi đang đi, mệt vì chạy, hoặc tay bị thương
    const amp = (P.aiming ? (w.scope ? 0.0011 : 0.0016) : 0.0018) * (1 + (P.st.winded ? 3 : 0) + (P.moving ? 2 : 0) + (P.queTay ? 5 : 0)) * { dung: 1, ngoi: 0.6, nam: 0.25 }[P.stance];
    P.sway = [Math.sin(now * 1.3) * amp + Math.sin(now * 2.9) * amp * 0.5, Math.sin(now * 1.7 + 1) * amp * 0.8];
  }
  function updateCamera(dt) {
    const w = W[P.weapon], zoom = P.aiming ? w.zoom || 1.3 : 1;
    P.ng = clamp(P.ng + (P.aiming ? dt : -dt) / (w.scope ? 0.24 : 0.17), 0, 1);
    P.zoom = P.aiming ? zoom : P.zoom || 1; // thu ống kính dần cả khi thôi ngắm
    const e = P.ng * P.ng * (3 - 2 * P.ng); if (P.ng === 0) P.zoom = 1;
    P.fovC += ((P.move === "chay" ? 5 : 0) - P.fovC) * Math.min(1, dt * 6);
    camera.fov = (70 + P.fovC) / (1 + (P.zoom - 1) * e);
    camera.updateProjectionMatrix();
    P.rungMan *= Math.exp(-dt * 5);
    const rm = () => (Math.random() - 0.5) * 2 * P.rungMan;
    camera.position.set(P.pos.x, P.pos.y + P.eye - P.nhun + (P.moving && !P.bay && !P.aiming ? Math.sin(P.bob * 2) * (P.queChan ? 0.09 : P.move === "chay" ? 0.055 : 0.032) : 0), P.pos.z);
    P.nga = (P.nga || 0) + ((P.hp <= 0 ? 0.9 : P.moving && P.move === "chay" ? Math.sin(P.bob) * 0.008 : 0) - (P.nga || 0)) * Math.min(1, dt * 5);
    camera.rotation.set(P.pitch + P.giat + P.sway[1] + rm(), P.yaw + P.sway[0] + rm(), P.nga + rm() * 0.5);
    camera.updateMatrixWorld();
    const scoped = P.aiming && P.ng > 0.86 && (w.scope || P.weapon === "binoc");
    P.kinh = scoped;
    document.body.classList.toggle("ong", scoped);
    $("ong").classList.toggle("nhom", P.weapon === "binoc");
    const loc = nvg ? "grayscale(1) brightness(1.55) sepia(1) hue-rotate(55deg) saturate(3.5)" : "";
    if (canvas.style.filter !== loc) canvas.style.filter = loc;
    tay.khung.visible = !scoped && P.hp > 0;
    tay.step(dt, { ngam: P.aiming, moving: P.moving && !P.bay, chay: P.move === "chay", bob: P.bob, nap: P.reloadT > 0 ? 1 - P.reloadT / (w.reload * (P.queTay ? 1.4 : 1)) : -1, dyaw: P.dy || 0, dpitch: P.dp || 0, gio: now, dam: P.swing > 0 ? P.swing / 0.3 : 0, bang: P.bangT > 0 ? 1 - P.bangT / W.bang.reload : -1, nen: P.pos.y });
  }

  // ---------- Máy quay theo đạn ----------
  // Bay thử viên đạn: trúng đầu lính ở xa thì cho thời gian chậm lại và máy quay bám sau viên đạn tới lúc chạm.
  let phim = null; // { s: viên đạn, he: hệ số chậm, cuoi: giây còn nán lại sau khi chạm }
  const dauDan = new T.Mesh(new T.CylinderGeometry(0.004, 0.012, 0.055, 12).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xc98a3c, metalness: 0.6, roughness: 0.35, emissive: 0x6b3d12 }));
  dauDan.visible = false; scene.add(dauDan);
  function thuPhim(s) {
    if (net || !cd.theoDan || phim || dot) return;
    const p = s.p.clone(), v = s.v.clone(), h = 0.0007; let bay = 0;
    for (let t = 0; t < 1.2; t += h) {
      const cu3 = [p.x, p.y, p.z]; S.dan(p, v, s.w.can, gioNow, h); bay += v.length() * h;
      if (hardAt(p)) return;
      for (const g of guards) if (g.alive && Math.abs(g.pos.x - p.x) < 1.2 && Math.abs(g.pos.z - p.z) < 1.2) {
        const cho = S.hitSoldier(cu3, [p.x, p.y, p.z], [g.pos.x, g.pos.y - thap(g), g.pos.z], g.yaw);
        if (cho) { if (cho === "dau" && bay >= 60 && (g.speed || 0) * t < 0.12) { // lính đang chạy thì khó đoán, bỏ qua
          phim = { s, he: t / 1.5, cuoi: 1.1, v: s.v.clone().normalize() }; document.body.classList.add("phim"); } return; }
      }
    }
  }
  function boPhim() { phim = null; dauDan.visible = false; document.body.classList.remove("phim"); }
  function quayPhim(that) { // that: giây thật
    const { s } = phim;
    if (s.dead) { if ((phim.cuoi -= that) <= 0) return boPhim(); }
    else phim.v.copy(s.v).normalize();
    const v = phim.v, ngang = V(-v.z, 0, v.x).normalize(), lui = s.dead ? 2.6 : 0.42;
    camera.position.copy(s.p).addScaledVector(v, -lui).addScaledVector(ngang, s.dead ? 0.9 : 0.11); camera.position.y += s.dead ? 0.35 : 0.07;
    camera.position.y = Math.max(camera.position.y, S.height(camera.position.x, camera.position.z) + 0.3);
    camera.fov = 52; camera.updateProjectionMatrix(); camera.lookAt(s.p.x + v.x, s.p.y + v.y, s.p.z + v.z); camera.updateMatrixWorld();
    dauDan.visible = !s.dead; dauDan.position.copy(s.p); dauDan.lookAt(s.p.x + v.x, s.p.y + v.y, s.p.z + v.z);
    tay.khung.visible = false; canvas.style.filter = nvg ? canvas.style.filter : "";
  }

  // ---------- Đạn, lựu đạn ----------
  function stepShots(dt) {
    const nguoi = tdm && isHost() && shots.length ? actors() : [];
    for (const s of shots) {
      s.life -= dt;
      const steps = Math.ceil((s.v.length() * dt) / 0.6), h = dt / steps;
      for (let i = 0; i < steps && !s.dead; i++) {
        const cu = [s.p.x, s.p.y, s.p.z];
        S.dan(s.p, s.v, s.w.can, gioNow, h);
        s.bay += s.v.length() * h;
        if (isHost()) for (const g of guards) {
          if (!g.alive || (tdm && g.phe === s.by.phe) || Math.abs(g.pos.x - s.p.x) > 1.2 || Math.abs(g.pos.z - s.p.z) > 1.2) continue;
          const cho = S.hitSoldier(cu, [s.p.x, s.p.y, s.p.z], [g.pos.x, g.pos.y - thap(g), g.pos.z], g.yaw);
          if (cho) { s.dead = true; trungDan(g, cho, s.by); break; }
        }
        for (const a of nguoi) {
          if (s.dead || a.phe === s.by.phe || a.hp <= 0) continue;
          const c = cuaLuc(a, s.by === P || s.by.may ? 0 : 0.25);
          if (Math.abs(c.x - s.p.x) > 1.2 || Math.abs(c.z - s.p.z) > 1.2) continue;
          const cho = S.hitSoldier(cu, [s.p.x, s.p.y, s.p.z], [c.x, c.y - (1.62 - c.eye), c.z], c.yaw);
          if (cho) { s.dead = true; trungNguoi(a, cho, s); }
        }
        if (Math.abs(s.p.x) > S.HALF || Math.abs(s.p.z) > S.HALF) s.dead = true; // bay ra ngoài bản đồ
        const cham = !s.dead && hardAt(s.p);
        if (cham) { s.dead = true; chamDan(s.p, cham, s.v); if (s.p.distanceTo(P.pos) > 20) hear(s.p, 8, "step"); }
      }
      if (s.life <= 0) s.dead = true;
    }
    shots = shots.filter((s) => !s.dead);
    for (const n of nades) {
      n.fuse -= dt;
      n.v.y -= S.G * dt;
      n.p.addScaledVector(n.v, dt);
      const gh = S.height(n.p.x, n.p.z);
      if (n.p.y < gh + 0.09) { n.p.y = gh + 0.09; n.v.multiplyScalar(0.35); n.v.y = Math.abs(n.v.y) * 0.3; }
      for (const b of boxes) if (inBox(b, n.p.x, n.p.y, n.p.z)) { n.v.x *= -0.3; n.v.z *= -0.3; n.p.addScaledVector(n.v, dt * 2); }
      n.m.position.copy(n.p); n.m.rotation.x += n.v.length() * dt * 0.8;
      if (n.fuse <= 0) { n.dead = true; scene.remove(n.m); if (n.loai === "khoi") khoiLan(n.p); else if (isHost()) explode(n.p, 10, false, n.by); }
    }
    nades = nades.filter((n) => !n.dead);
  }

  // Ngắm đâu trúng đâu: dò dọc đường ngắm lấy cự ly, và bay thử một viên với gió hiện tại để biết điểm rơi.
  const ngam = { d: 0, p: null, t: 0 };
  // Kẻ địch mình nhắm được: lính địch còn sống, đấu súng thì thêm người chơi phe kia.
  const dichThay = () => (tdm ? dichCua(P.phe) : guards.filter((g) => g.alive));
  const coLinh = (p) => dichThay().some((g) => Math.abs(g.pos.x - p.x) < 0.4 && Math.abs(g.pos.z - p.z) < 0.4 && p.y > g.pos.y && p.y < g.pos.y + 1.85);
  function doNgam(dt) {
    if (!P.aiming) { ngam.d = 0; ngam.p = null; return; }
    if ((ngam.t -= dt) > 0) return;
    ngam.t = 0.08;
    const w = W[P.weapon], f = V(), p = camera.position.clone(); camera.getWorldDirection(f);
    ngam.d = 0; ngam.p = null;
    for (let q = 2; q < 620; q += q < 80 ? 0.8 : 1.6) { p.copy(camera.position).addScaledVector(f, q); if (hardAt(p) || coLinh(p)) { ngam.d = q; break; } }
    if (w.loai !== "sung" || !cd.diem || level > 1) return;
    const v = huongNong(w).multiplyScalar(w.v), b = camera.position.clone();
    for (let q = 0; q < 620; q += 1.2) { S.dan(b, v, w.can, gioNow, 1.2 / v.length()); if (q > 2 && (hardAt(b) || coLinh(b))) { ngam.p = b; return; } }
    ngam.p = b;
  }

  // ---------- Vòng lặp ----------
  let last = performance.now(), hudT = 0;
  // Máy đuối thì hạ dần: bớt tia nắng và bóng khe, giảm nét, thu tầm cây chi tiết, sau cùng tắt bóng đổ.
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
  MucHinh.khiDoi = async () => { if (!kho) return location.reload(); await D.doiMuc(kho); hi = !!muc.bong; chop.visible = hi; for (const b of beams) b.light.visible = hi; nac = 0; tune.lai(); apGiam(); };
  NM.chayNgam((dt) => { if (net?.host && started && over === null) step(dt); });
  function frame(t) {
    requestAnimationFrame(frame);
    const raw = Math.max(0, (t - last) / 1000), dt = Math.min(0.05, raw);
    last = t;
    tune(raw, playing);
    let nhin = null;
    if ((playing || (net && started)) && over === null) step(phim ? dt * (phim.s.dead ? 0.25 : phim.he) : dt, dt); // online: mở bảng tạm dừng thì trận vẫn chạy
    else if (!started || !playing) { // sảnh
      nhin = nhinSanh(t, dt);
      tay.khung.visible = false; vetSang.count = 0;
    }
    const xaBong = playing || (net && started) || nhin ? 60 : 130;
    D.G.uGio.value += dt * (0.6 + Math.hypot(gioNow[0], gioNow[1]) * 0.09); hat.step(dt);
    chopT = Math.max(0, chopT - dt); if (!nhin) chop.intensity = chopT > 0 ? chopM * (chopT / chop.userData.t) : 0;
    rung.capNhat(camera); st.theo(xaBong > 60 ? V(S.BASE.x, 0, S.BASE.z) : camera.position, xaBong);
    for (const tg of targets) { const d = tg.g.getObjectByName("dish"); if (d && tg.alive) d.rotation.y += dt * 0.8; }
    hk.ve(scene, camera);
  }
  function step(dt, that = dt) {
    now += dt;
    thoiGio();
    if (playing && P.hp > 0 && !phim) controlPlayer(dt);
    if (P.hp <= 0) P.eye += (0.4 - P.eye) * Math.min(1, dt * 5);
    if (!phim || phim.s.dead) for (const g of guards) updateGuard(g, dt); // đang bám viên đạn thì lính đứng yên, đúng như lúc đã tính trúng
    updateMates(dt);
    updateBeams();
    stepShots(dt); stepMan(dt);
    if (isHost()) stepMission(dt);
    stepNet(dt);
    if (over !== null) return;
    if (isHost() && alarm && now - alarmT > 40 && guards.every((g) => !g.alive || g.state !== "alert")) { alarm = false; sayAll("Địch đã thôi báo động, nhưng vẫn cảnh giác"); }
    for (const tg of targets) if (!tg.alive && (tg.fireT -= dt) > 0 && Math.random() < dt * 14) { const lua = Math.random() < 0.55; puff(tg.pos.clone().add(V((Math.random() - 0.5) * 5, lua ? 0 : 1.6, (Math.random() - 0.5) * 5)), lua ? 1.1 + Math.random() * 0.6 : 1.7, lua ? 0xff8a2a : 0x33302d, lua ? 0.8 : 3.6, lua ? 2.4 : 3.8); }
    fx.step(dt);
    if (phim) quayPhim(that); else updateCamera(dt);
    veVet(dt);
    doNgam(dt);
    tiengNen(dt);
    hud(dt);
  }

  // ---------- HUD ----------
  const proj = V();
  function toScreen(p) {
    proj.copy(p).project(camera);
    return { x: (proj.x * 0.5 + 0.5) * hud2.width, y: (-proj.y * 0.5 + 0.5) * hud2.height, front: proj.z < 1 };
  }
  const HUONG = ["B", "ĐB", "Đ", "ĐN", "N", "TN", "T", "TB"]; // bắc là −z
  const daXa = (d) => (d < 100 ? Math.round(d) : Math.round(d / 5) * 5);
  // La bàn trên đỉnh màn hình: hướng nhìn, mục tiêu, và gió thổi về đâu so với mắt.
  function veLaBan(k, Wd) {
    const R = Math.min(170 * k, Wd * 0.17), cx = Wd / 2, y = (touch ? 17 : 24) * k, rong = 1.15; // rong: nửa góc hiện trên la bàn
    const goc = -P.yaw, x = (a) => cx + (angDiff(a, goc) / rong) * R; // góc tính theo chiều kim đồng hồ từ bắc
    const g = hx.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.2, "rgba(0,0,0,.42)"); g.addColorStop(0.8, "rgba(0,0,0,.42)"); g.addColorStop(1, "rgba(0,0,0,0)");
    hx.fillStyle = g; hx.fillRect(cx - R, y - 13 * k, R * 2, 24 * k);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12, d = Math.abs(angDiff(a, goc)); if (d > rong) continue;
      hx.globalAlpha = 1 - (d / rong) ** 3; hx.fillStyle = "#fff";
      if (i % 3) hx.fillRect(x(a) - 0.5 * k, y - 1 * k, 1 * k, 5 * k);
      else { hx.font = `${i % 6 ? 600 : 800} ${(i % 6 ? 10 : 13) * k}px system-ui`; hx.fillStyle = i === 0 ? "#ff8b7a" : "#fff"; hx.fillText(HUONG[i / 3], x(a), y + 4 * k); }
    }
    hx.globalAlpha = 1;
    for (const t of objectives()) if (!t.done) { const X = x(clampGoc(-yawOf(t.pos.x - P.pos.x, t.pos.z - P.pos.z), goc, rong)); hx.fillStyle = "#ffd246"; hx.beginPath(); hx.moveTo(X, y + 11 * k); hx.lineTo(X - 4 * k, y + 5 * k); hx.lineTo(X + 4 * k, y + 5 * k); hx.fill(); }
    hx.fillStyle = "#fff"; hx.beginPath(); hx.moveTo(cx, y - 9 * k); hx.lineTo(cx - 4 * k, y - 14 * k); hx.lineTo(cx + 4 * k, y - 14 * k); hx.fill();
    veGio(cx, y + 24 * k, k);
  }
  const clampGoc = (a, goc, m) => goc + clamp(angDiff(a, goc), -m, m);
  // Mũi tên gió: chỉ lên là gió thổi xuôi về phía trước, chỉ ngang là gió tạt ngang. Càng mạnh càng đỏ.
  const veGio = (x, y, k) => HudChung.gio(hx, x, y, k, P.yaw, gioNow);
  // Kính ngắm: vạch rơi cho từng cự ly xa hơn cự ly đang quy tâm, vạch ngang bù gió, cự ly đo được.
  function veKinh(k, cx, cy, H) {
    const w = W[P.weapon], px = H / 2 / Math.tan((camera.fov * Math.PI) / 360), R = Math.min(H, hud2.width) * 0.38;
    if (w.loai === "sung") {
      const q = quiTam(w), g0 = S.gocNang(w, q);
      hx.strokeStyle = "rgba(0,0,0,.9)"; hx.lineWidth = 3.4 * k; hx.beginPath();
      for (const s of [-1, 1]) { hx.moveTo(cx + s * R, cy); hx.lineTo(cx + s * R * 0.5, cy); } hx.moveTo(cx, cy + R); hx.lineTo(cx, cy + R * 0.62); hx.stroke();
      hx.lineWidth = 1.2 * k; hx.beginPath(); hx.moveTo(cx - R * 0.5, cy); hx.lineTo(cx - 5 * k, cy); hx.moveTo(cx + 5 * k, cy); hx.lineTo(cx + R * 0.5, cy); hx.moveTo(cx, cy - R); hx.lineTo(cx, cy - 5 * k); hx.moveTo(cx, cy + 5 * k); hx.lineTo(cx, cy + R * 0.62);
      for (let i = 1; i <= 10; i++) for (const s of [-1, 1]) { const x = cx + s * i * 0.002 * px, h = (i % 5 ? 3 : 6) * k; if (Math.abs(x - cx) < R * 0.5) { hx.moveTo(x, cy - h); hx.lineTo(x, cy + h); } }
      hx.stroke();
      hx.font = `700 ${10 * k}px system-ui`; hx.textAlign = "left"; let cu = 0;
      for (const d of [150, 200, 250, 300, 350, 400, 500]) {
        if (d <= q) continue;
        const y = Math.atan(-S.duongDan(w, d, 0, 0, g0).y / d) * px; if (y > R * 0.9 || y - cu < 5 * k) continue; cu = y;
        const l = (d % 100 ? 5 : 11) * k; hx.beginPath(); hx.moveTo(cx - l, cy + y); hx.lineTo(cx + l, cy + y); hx.stroke();
        if (d % 100 === 0) { hx.fillStyle = "rgba(0,0,0,.92)"; hx.fillText(d / 100, cx + l + 3 * k, cy + y + 3.5 * k); }
      }
      hx.fillStyle = "#ff3b2e"; hx.beginPath(); hx.arc(cx, cy, 1.7 * k, 0, 7); hx.fill();
      hx.textAlign = "center"; hx.font = `700 ${11 * k}px system-ui`; hx.fillStyle = "#d9f0c8"; hx.shadowColor = "#000"; hx.shadowBlur = 4 * k; hx.fillText(`Quy tâm ${q} m`, cx - R * 0.5, cy + R * 0.58); hx.shadowBlur = 0;
    }
    hx.textAlign = "center"; hx.font = `800 ${13 * k}px ui-monospace, monospace`; hx.fillStyle = "#ffb03a"; hx.shadowColor = "#000"; hx.shadowBlur = 4 * k;
    hx.fillText(ngam.d ? daXa(ngam.d) + " m" : "--- m", cx + R * 0.5, cy - R * 0.55); hx.shadowBlur = 0;
    veGio(cx - R * 0.5, cy - R * 0.55 - 4 * k, k);
  }
  let nutT = 0;
  function hud(dt) {
    const k = hud2.width / innerWidth, Wd = hud2.width, H = hud2.height, cx = Wd / 2, cy = H / 2;
    hx.clearRect(0, 0, Wd, H);
    hx.textAlign = "center";
    if (!P.kinh) veLaBan(k, Wd);
    const w0 = W[P.weapon];
    if (P.kinh) veKinh(k, cx, cy, H);
    else if (P.hp > 0) { // tâm ngắm: bốn vạch xoè theo độ toả thật của súng; đang ngắm bằng thước ngắm thì thôi
      const px = H / 2 / Math.tan((camera.fov * Math.PI) / 360), g = w0.loai === "sung" ? Math.max(3 * k, doTan(w0) * px * 0.7) : 5 * k;
      hx.globalAlpha = w0.loai === "sung" ? 1 - P.ng : 0.9; hx.fillStyle = "rgba(255,255,255,.92)"; hx.shadowColor = "#000"; hx.shadowBlur = 2 * k;
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const l = 7 * k, b = 1.7 * k; hx.fillRect(cx + x * (g + l / 2) - (x ? l : b) / 2, cy + y * (g + l / 2) - (y ? l : b) / 2, x ? l : b, y ? l : b); }
      hx.fillRect(cx - 0.9 * k, cy - 0.9 * k, 1.8 * k, 1.8 * k); hx.shadowBlur = 0; hx.globalAlpha = 1;
    }
    if (ngam.p && P.ng > 0.8) { // chấm báo điểm rơi
      const s = toScreen(ngam.p); if (s.front) { hx.strokeStyle = "#ff4a3d"; hx.lineWidth = 1.6 * k; hx.beginPath(); hx.arc(s.x, s.y, 4 * k, 0, 7); hx.stroke(); hx.fillStyle = "#ff4a3d"; hx.fillRect(s.x - k, s.y - k, 2 * k, 2 * k); }
      if (!P.kinh && ngam.d > 40) { hx.font = `700 ${11 * k}px system-ui`; hx.fillStyle = "#ffd08a"; hx.fillText(daXa(ngam.d) + " m", cx + 34 * k, cy + 22 * k); }
    }
    // hướng vừa trúng đạn
    for (const h of P.huong) { h.t -= dt; const R = Math.min(Wd, H) * 0.3, a = -Math.PI / 2 - angDiff(yawOf(h.x - P.pos.x, h.z - P.pos.z), P.yaw); hx.strokeStyle = `rgba(255,40,30,${clamp(h.t, 0, 1) * 0.85})`; hx.lineWidth = 9 * k; hx.beginPath(); hx.arc(cx, cy, R, a - 0.16, a + 0.16); hx.stroke(); }
    P.huong = P.huong.filter((h) => h.t > 0);
    // lựu đạn rơi gần mình
    for (const n of nades) if (n.loai !== "khoi" && n.p.distanceTo(P.pos) < 13) { const a = -Math.PI / 2 - angDiff(yawOf(n.p.x - P.pos.x, n.p.z - P.pos.z), P.yaw), R = Math.min(Wd, H) * 0.21; hx.font = `800 ${13 * k}px system-ui`; hx.fillStyle = Math.sin(now * 18) > 0 ? "#ff5a3c" : "#ffd0a0"; hx.fillText("LỰU ĐẠN", cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    // mục tiêu
    const dauDo = (g, s, ten) => { hx.fillStyle = "rgba(255,70,60,.95)"; hx.beginPath(); hx.moveTo(s.x, s.y + 6 * k); hx.lineTo(s.x - 6 * k, s.y - 4 * k); hx.lineTo(s.x + 6 * k, s.y - 4 * k); hx.fill(); if (ten) { hx.font = `700 ${12 * k}px system-ui`; hx.fillStyle = "#fff"; hx.strokeStyle = "rgba(0,0,0,.75)"; hx.lineWidth = 3 * k; hx.strokeText(ten, s.x, s.y + 19 * k); hx.fillText(ten, s.x, s.y + 19 * k); } };
    for (const a of mates.values()) {
      const s = toScreen(a.pos.clone().setY(a.pos.y + 2.1));
      if (tdm && a.phe !== P.phe) { if (s.front && a.hp > 0 && a.marked > now) dauDo(a, s, mic.ten(a.id)); continue; } // địch chỉ hiện khi vừa nổ súng hoặc bị ống nhòm đánh dấu
      if (s.front) { hx.font = `700 ${12 * k}px system-ui`; hx.fillStyle = a.hp > 0 ? (tdm ? MAU_CHU[a.phe] : "#7fd0ff") : "#ff8a80"; const ten = a.may ? a.ten : mic.ten(a.id); hx.fillText(a.hp <= 0 ? `▼ ${ten} gục` : (a.san ? "◎ " : "▼ ") + ten, s.x, s.y); if (a.may && a.hp > 0 && a.hp < 100) { hx.fillStyle = "rgba(0,0,0,.5)"; hx.fillRect(s.x - 16 * k, s.y + 4 * k, 32 * k, 3 * k); hx.fillStyle = a.hp < 40 ? "#ff5a4a" : "#6fdc7a"; hx.fillRect(s.x - 16 * k, s.y + 4 * k, 0.32 * a.hp * k, 3 * k); } }
    }
    if (net) window.Doi.ve(hx, k, (p) => { const s = toScreen(V(...p)); return { x: s.x, y: s.y, truoc: s.front }; }, (p) => P.pos.distanceTo(V(...p)));
    const daGhi = [];
    for (const tg of objectives()) {
      const s = toScreen(tg.pos.clone().setY(tg.pos.y + tg.h)), d = Math.round(tg.pos.distanceTo(P.pos));
      if (!s.front) continue;
      const x = clamp(s.x, 30 * k, Wd - 30 * k), y = clamp(s.y, 74 * k, H - 80 * k);
      hx.fillStyle = !tg.done ? "rgba(255,210,70,.95)" : "rgba(120,220,120,.9)";
      hx.beginPath(); hx.moveTo(x, y - 8 * k); hx.lineTo(x + 7 * k, y); hx.lineTo(x, y + 8 * k); hx.lineTo(x - 7 * k, y); hx.fill();
      hx.font = `600 ${12 * k}px system-ui`;
      if (daGhi.some((q) => Math.abs(q[0] - x) < 44 * k && Math.abs(q[1] - y) < 14 * k)) continue; // chữ chồng nhau thì chỉ ghi một
      daGhi.push([x, y]);
      hx.fillText(!tg.done ? (d < 150 ? `${tg.name} · ${d} m` : `${d} m`) : "✓", x, y - 12 * k); // xa thì chỉ ghi khoảng cách cho đỡ chồng chữ
    }
    for (const g of guards) {
      if (!g.alive) continue;
      const d = g.pos.distanceTo(P.pos), head = g.pos.clone().setY(g.pos.y + 2.1), s = toScreen(head);
      // đánh dấu bằng ống nhòm: thấy xuyên tường
      if (tdm && g.phe === P.phe) { if (s.front) { hx.font = `700 ${12 * k}px system-ui`; hx.fillStyle = MAU_CHU[P.phe]; hx.fillText("▼ Máy", s.x, s.y); } continue; }
      if (g.marked && s.front) dauDo(g, s, g.L !== LINH.linh && d < 250 && g.L.ten);
      if (!tdm && s.front && d < 90 && g.state !== "patrol") { hx.font = `800 ${18 * k}px system-ui`; hx.fillStyle = g.state === "alert" ? "#ff3b30" : "#ffd23a"; hx.fillText(g.state === "alert" ? "!" : "?", s.x, s.y - 8 * k); }
      // vạch báo hướng đang bị nhìn thấy
      const rel = angDiff(yawOf(g.pos.x - P.pos.x, g.pos.z - P.pos.z), P.yaw);
      if (!tdm && g.meter > 0.04) {
        const R = Math.min(Wd, H) * 0.16, a = -Math.PI / 2 - rel;
        hx.strokeStyle = g.meter >= 1 ? "rgba(255,50,40,.9)" : `rgba(255,${Math.round(220 - g.meter * 150)},40,${0.35 + g.meter * 0.6})`;
        hx.lineWidth = (4 + g.meter * 6) * k;
        hx.beginPath(); hx.arc(cx, cy, R, a - 0.22, a + 0.22); hx.stroke();
      }
      // tiếng chân địch gần: hiện hướng như vết chân
      if (g.speed > 0.5 && d < 30) {
        const R = Math.min(Wd, H) * 0.24, a = -Math.PI / 2 - rel;
        hx.globalAlpha = 1 - d / 30;
        hx.font = `${16 * k}px system-ui`;
        hx.fillText("👣", cx + Math.cos(a) * R, cy + Math.sin(a) * R + 6 * k);
        hx.globalAlpha = 1;
      }
    }
    if ((hudT -= dt) > 0) return;
    hudT = 0.1;
    const w = W[P.weapon], a = P.ammo[P.weapon];
    $("b-mau").style.width = Math.max(0, P.hp) + "%";
    $("b-the").style.width = P.st.v + "%"; $("b-the").parentElement.classList.toggle("can", P.st.winded);
    $("b-mau").parentElement.classList.toggle("can", P.hp < 35);
    const cover = coverAt(P.pos.x, P.pos.z, P.stance) < 1;
    const tt = [touch ? "" : { dung: "Đứng", ngoi: "Ngồi", nam: "Nằm" }[P.stance], P.slow || cu.nhe ? "Đi khẽ" : "", P.up ? "Trên tháp" : "", P.drag ? "Đang kéo xác" : "", P.bangT > 0 ? `Đang băng bó ${Math.ceil(P.bangT)}…` : "", night ? (isLit(P) ? "Bị đèn soi!" : "Trong bóng tối") : "", cover ? "Đang ẩn nấp" : "", P.st.winded ? "Mệt!" : "", P.queTay ? "Què tay" : "", P.queChan ? "Què chân" : ""].filter(Boolean).join(" · ");
    $("tu-the").textContent = tt; $("tu-the").hidden = !tt;
    $("vk-ten").textContent = w.ten;
    $("vk-dan").textContent = a ? (P.reloadT > 0 ? "Đang nạp…" : `${a.mag} / ${a.res}`) : P.counts[P.weapon] !== undefined ? "× " + P.counts[P.weapon] : "";
    const mine = c4s.filter((c) => c.by === P.id).length;
    $("vk-do").textContent = `Lựu đạn ${P.counts.grenade} · Khói ${P.counts.khoi} · Băng ${P.counts.bang} · C4 ${P.counts.c4}${mine ? " (đã đặt " + mine + ", G nổ)" : ""}`;
    const left = targets.filter((t) => t.alive).length;
    const viec = objDone() ? "Quay về điểm rút (khói xanh)" : { pha: `Mục tiêu còn ${left}/3`, "am-sat": "Hạ chỉ huy mũ đỏ", cuu: "Cởi trói tù binh", "tai-lieu": "Lấy tài liệu mật", thu: dot && (guards.some((g) => g.alive) ? `Đợt ${dot.so}/${SO_DOT} · còn ${guards.filter((g) => g.alive).length} lính` : `Đợt ${dot.so + 1}/${SO_DOT} sau ${Math.max(0, Math.ceil(dot.cho))} giây`) }[mission];
    veLuotSau();
    const u = P.hp > 0 && viec1();
    $("goi-y").hidden = !u && P.hp > 0;
    $("goi-y").textContent = P.hp <= 0 ? (tdm ? "Vào lại sau " : net ? "Chờ đồng đội cứu, hoặc hồi sinh sau " : "Chờ đồng đội cứu · ") + Math.max(0, Math.ceil((net || tdm ? P.respawnAt : gucT) - now)) + " giây" : u ? (touch ? "" : "E · ") + u.ten : "";
    if (touch && (nutT -= dt) <= 0) { // 10 lần mỗi giây là đủ, đỡ bắt điện thoại tính lại giao diện mỗi khung
      nutT = 0.1;
      $("t-dem").hidden = !night; $("t-dem").classList.toggle("bat", nvg);
      $("t-no").hidden = !mine;
      $("t-qui").hidden = !P.kinh || !w.scope; if (w.scope) $("t-qui").textContent = a.qui + " m";
      $("t-ngoi").classList.toggle("bat", P.stance !== "dung"); $("t-ngoi").classList.toggle("nam", P.stance === "nam");
      $("t-nap").hidden = !a || (P.reloadT <= 0 && (a.mag > w.ammo * 0.5 || !a.res));
      $("t-nap").style.setProperty("--nap", P.reloadT > 0 ? 1 - P.reloadT / (w.reload * (P.queTay ? 1.4 : 1)) : 0);
      for (const b of $("kho-sung").children) {
        const nem = b.dataset.vk === "nem", k = nem ? oNem() : b.dataset.vk, d = P.ammo[k];
        if (nem && b.firstChild.dataset.k !== k) { b.firstChild.dataset.k = k; b.firstChild.src = anhVK[k]; }
        b.setAttribute("aria-pressed", String(k === P.weapon)); b.classList.toggle("het", d ? !d.mag && !d.res : P.counts[k] === 0);
        b.lastChild.textContent = d ? `${d.mag}/${d.res}` : P.counts[k] ?? "";
      }
    }
    const ha = `Hạ ${kills}${doiHa ? ` · Đội hạ ${doiHa}` : ""}`;
    if (tdm) { $("ti-so").children[0].textContent = tdm.diem[0]; $("ti-so").children[2].textContent = tdm.diem[1]; $("ti-so").children[1].textContent = phut(tdm.het); }
    $("ti-so").hidden = !tdm;
    $("muc").textContent = tdm ? `${tdm.het > 0 ? `Hạ đủ ${S.DAU.diem} là thắng` : "Hết giờ: ai hạ trước là thắng"}\nBạn phe ${PHE[P.phe]} · hạ ${P.ha || 0}, bị hạ ${P.lanGuc || 0}` : dot ? `${viec}\n${ha}` : `${viec}\n${ha} · Bị phát hiện ${alarms} lần`;
    $("bao").hidden = !alarm;
  }
  const phut = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  function say(text) {
    const s = document.createElement("span");
    s.textContent = text;
    $("log").prepend(s);
    setTimeout(() => s.remove(), 4500);
    while ($("log").children.length > 5) $("log").lastChild.remove();
  }

  // ---------- Sảnh ----------
  const CD = window.ChienDich.tao({ game: "chien-si", ten: "Phụ kiện", anh: (m) => `anh/ban-do/cs-${m.dat["ban-do"]}.webp`, doi: () => tab === "sung" && veTin() });
  function vaoMan(id) { // chọn một màn: đặt sẵn bản đồ, nhiệm vụ, độ khó, giờ, thời tiết
    const m = CD.chon(id); for (const k in m.dat) { $(k).value = m.dat[k]; $(k).veNut?.(); }
    if (m.chi && !m.chi.includes(primary)) { primary = m.chi[0]; linhTrung(); }
    onMap();
  }
  let tab = "sung", trung = null; // trung: người lính trưng bày giữa sảnh
  const NHIEM_VU = {
    pha: "Đặt bom C4 vào 3 mục tiêu trong căn cứ rồi kích nổ.", "am-sat": "Tìm và hạ chỉ huy đội mũ đỏ, sau đó quay về điểm rút.", cuu: "Lẻn vào cởi trói tù binh, dẫn về điểm rút an toàn.",
    dau: "Hai phe bắn nhau trong căn cứ, hạ đủ 20 trước là thắng. Chơi một mình thì đấu với máy, chơi cùng bạn thì chia phe đấu nhau.", "tai-lieu": "Lấy tập tài liệu mật rồi thoát ra, càng ít bị thấy càng tốt.", thu: "Trụ lại trong căn cứ qua 5 đợt tấn công, mỗi đợt một đông hơn.",
  };
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");
  // Hình chiếc áo có vân rằn ri đúng màu của bộ đồ.
  const hinhAo = (o, id) => `<svg viewBox="0 0 64 56" aria-hidden="true"><clipPath id="ao-${id}"><path d="M22 4 6 11 2 28l9 3 2-6v27h38V25l2 6 9-3-4-17-16-7a10 8 0 0 1-20 0z"/></clipPath><g clip-path="url(#ao-${id})"><path fill="${hex(o.mau)}" d="M0 0h64v56H0z"/><path fill="${hex(o.mau2)}" d="M4 10c7-5 12 2 9 8S2 24 1 18s1-6 3-8zm18 6c7-4 13 0 12 6s-11 6-14 3-2-7 2-9zm20-8c6-4 15-1 15 5s-9 8-14 5-5-7-1-10zM15 33c6-3 11 1 10 6s-9 7-13 4-1-8 3-10zm20-1c7-4 15 0 14 6s-10 8-15 5-4-9 1-11zM22 47c6-3 14 0 14 5s-8 6-14 5-5-8 0-10zm24 2c5-3 9 0 8 4s-8 4-10 2-1-5 2-6z"/></g></svg>`;
  function veTin() {
    if (tab === "chien-dich") return Sanh.tin(CD.tin());
    const c = chonCfg(), m = S.MAPS[c.m], o = S.OUTFITS[outfit], w = window.ChienDich.doSung(primary, S.WEAPONS[primary], CD.tb());
    if (tab === "sung") {
      const chuan = 1 - (Math.log10(w.spread[1]) + 3.3) / 2.1;
      Sanh.tin({ nhan: "Súng chính", ten: w.ten, mo: w.mo, so: [["Độ chuẩn", chuan, chuan > 0.75 ? "Rất cao" : chuan > 0.5 ? "Cao" : chuan > 0.3 ? "Vừa" : "Thấp"], ["Tốc độ bắn", 0.075 / w.cd, Math.round(60 / w.cd) + " phát/phút"], ["Băng đạn", Math.sqrt(w.ammo / 100), w.ammo + " viên"], ["Tiếng ồn", w.noise / 330, `nghe từ ${w.noise} m`]] });
    } else if (tab === "ao") {
      const k = m.camo[outfit], khuat = (1.4 - k) / 0.9;
      Sanh.tin({ nhan: "Áo nguỵ trang", ten: o.ten, mo: `Ở bản đồ ${m.ten}: ${k < 0.7 ? "lẫn vào cảnh, địch khó thấy." : k < 0.9 ? "tạm được." : "nổi bật, dễ bị lộ."}`, so: [["Độ khuất", khuat, k < 0.7 ? "Tốt" : k < 0.9 ? "Vừa" : "Kém"]] });
    } else {
      const kl = docKL()[khoaKL(c)], ky = kl > 0 ? "Kỷ lục " + phutGiay(kl) : "";
      if (tab === "nv") Sanh.tin({ nhan: "Nhiệm vụ", ten: $("nv").selectedOptions[0].text, mo: NHIEM_VU[c.nv], ky });
      else Sanh.tin({ nhan: "Bản đồ", ten: m.ten, mo: [m.mo, S.THOI_TIET[c.tt].mo].filter(Boolean).join(". ") + ".", ky });
    }
  }
  function drawCards() {
    const c = chonCfg(), camo = S.MAPS[c.m].camo, hop = Object.keys(camo).reduce((a, b) => (camo[b] < camo[a] ? b : a));
    const chon = (id) => (v) => { $(id).value = v; $(id).onchange(); veTin(); };
    if (tab === "nv" || tab === "ban-do") CD.man = null; // tự chọn nhiệm vụ, bản đồ là thôi chiến dịch
    if ((net || !CD.man?.chi) && !KhoDo.co("sung", primary)) { primary = "rifle"; linhTrung(); }
    if (tab === "chien-dich") { if (!CD.man) vaoMan(CD.dangLam().id); Sanh.the($("loai"), CD.the(), CD.man.id, vaoMan); }
    else if (tab === "sung") Sanh.the($("loai"), S.SUNG_CHINH.filter((id) => net || !CD.man?.chi || CD.man.chi.includes(id)).map((id) => ({ id, ten: W[id].ten, phu: W[id].mo.split(",")[0], anh: anhVK[id], kho: !net && CD.man?.chi ? "" : "sung" })), primary, (v) => { primary = v; veTin(); linhTrung(); });
    else if (tab === "ao") Sanh.the($("loai"), Object.entries(S.OUTFITS).map(([id, o]) => ({ id, ten: o.ten, hinh: hinhAo(o, id), kho: "ao", nhan: id === hop ? "Hợp" : "" })), outfit, (v) => { outfit = v; veTin(); linhTrung(); });
    else if (tab === "nv") Sanh.the($("loai"), [...$("nv").options].map((o) => ({ id: o.value, ten: o.text, hinh: Sanh.HINH[o.value] })), c.nv, chon("nv"));
    else Sanh.the($("loai"), Object.entries(S.MAPS).map(([id, m]) => ({ id, ten: m.ten, nen: `anh/ban-do/cs-${id}.webp` })), c.m, chon("ban-do"));
    $("loai").classList.toggle("rong", tab === "ban-do" || tab === "nv" || tab === "chien-dich");
    if (!$("chon").classList.contains("dung")) $("tran").hidden = !!(net && !net.host) || !!CD.man;
    veTin();
  }
  const doiThe = Sanh.dau($("nhom-tab"), (ma) => { tab = ma; drawCards(); });
  function veNoi() { $("s-noi").textContent = CD.man ? `Màn ${CD.man.so} · ${CD.man.ten}` : playing || started ? S.map().ten : net && !net.host ? "Chờ chủ phòng chọn bản đồ" : `${S.MAPS[$("ban-do").value].ten} · ${$("nv").selectedOptions[0].text}`; }

  // Người lính mặc áo, cầm súng đang chọn đứng ở điểm xuất phát.
  function linhTrung() {
    if (!hinh || started) return;
    if (trung) scene.remove(trung.g);
    const o = S.OUTFITS[outfit];
    trung = hinh.linh({ mau: o.mau, mau2: o.mau2, sungTen: primary }); trung.t = 0; scene.add(trung.g);
  }
  function donTrung() { if (trung) scene.remove(trung.g); trung = null; camera.near = 0.05; chop.color.set(0xffb468); Sanh.thoiMay(camera); }
  function nhinSanh(t, dt) {
    if (!trung || tab === "nv" || tab === "ban-do" || tab === "chien-dich") { // bay vòng quanh căn cứ
      Sanh.thoiMay(camera);
      const a = t / 16000, g = tab === "nv" && trung ? 95 : 180;
      camera.position.set(S.BASE.x + Math.sin(a) * g, g * 0.39, S.BASE.z + Math.cos(a) * g);
      camera.fov = 60; camera.near = 0.05; camera.updateProjectionMatrix();
      camera.lookAt(S.BASE.x, 0, S.BASE.z); return null;
    }
    const x = S.START.x, z = S.START.z, y = S.height(x, z);
    trung.t += dt; trung.g.position.set(x, y, z); trung.g.rotation.y = yawOf(-0.62, 0.78);
    trung.dang(dt, { toc: 0, ngam: trung.t > 0.25 && trung.t < 1.7, the: "dung" }, 0); // vừa chọn súng thì đưa lên ngắm thử
    Sanh.may(camera, { x, y: y + 0.98, z, r: 0.62, cao: 2, huong: Math.atan2(-0.86, 0.5), nang: 0.05, dat: S.height }, dt);
    if (chopT <= 0) { chop.color.set(0xfff4e2); chop.position.copy(camera.position); chop.position.y += 1.2; chop.intensity = 15; } // đèn phụ: mặt và áo không bị chìm khi đứng dưới bóng cây, ban đêm
    return trung.g.position;
  }
  for (const [id, m] of Object.entries(S.MAPS)) $("ban-do").append(new Option(m.ten, id));
  function onMap() {
    const dung = () => {
      if (started) return;
      const c = chonCfg();
      gio = c.gio; thoiTiet = c.tt; gioTran = c.g; mans = []; fx.clear(); thoiGio();
      buildWorld(c.m); guards = []; dot = null;
    };
    $("tt").options[1].text = $("ban-do").value === "tuyet" ? "Bão tuyết" : "Mưa"; $("tt").veNut();
    veTin(); veNoi();
    if (group) Sanh.chuyen(dung); else dung();
  }
  for (const id of ["kho", "gio", "tt", "doi"]) Sanh.nut($(id));
  for (const id of ["ban-do", "gio", "tt"]) $(id).onchange = onMap;
  for (const id of ["nv", "kho", "doi"]) $(id).onchange = () => { veTin(); veNoi(); demPhong(); veDoiPhe(); };
  // Phòng online: nút đổi phe, chỉ có tác dụng ở kiểu Đấu súng.
  function veDoiPhe() {
    const b = $("doi-phe");
    b.hidden = !net || started || (net.host && $("nv").value !== "dau");
    b.className = "s-nut phe" + pheMinh; b.replaceChildren(`Phe ${PHE[pheMinh]}`, Object.assign(document.createElement("small"), { textContent: "Đấu súng · đổi phe" }));
  }
  $("doi-phe").onclick = () => { pheMinh = P.phe = 1 - pheMinh; veDoiPhe(); demPhong(); if (!isHost()) netSend({ t: "hi", g: "cs", ...doMinh(), doi: 1 }); };
  // Kỷ lục từng bản đồ, nhiệm vụ, độ khó: nhớ trên máy.
  const KL = "ngoc.chien-si.ky-luc", khoaKL = (c) => `${c.m}|${c.nv}|${c.k}` + (net || CD.man || $("doi").value === "0" ? "" : "|doi"), docKL = () => { try { return JSON.parse(localStorage.getItem(KL)) || {}; } catch { return {}; } };
  const phutGiay = (t) => `${Math.floor(t / 60)} phút ${Math.floor(t % 60)} giây`;
  function ghiKL() {
    const c = { m: S.mapId(), nv: mission, k: level }, kl = docKL(), cu = kl[khoaKL(c)];
    if (cu > 0 && cu <= now) return false;
    kl[khoaKL(c)] = Math.round(now); try { localStorage.setItem(KL, JSON.stringify(kl)); } catch { /* không nhớ được thì thôi */ }
    return true;
  }
  doiThe("sung"); veNoi();
  const THACH = window.Thach.tao({ game: "chien-si", ten: "Chiến sĩ", cach: window.Thach.oChon(["ban-do", "nv", "kho", "gio", "tt", "doi"], ["ban-do", "nv", "kho"], () => { CD.man = null; doiThe("sung"); if (kho) onMap(); }) });

  const nutNgay = THACH.homNay($("vao"), (r) => window.Thach.oChon(["ban-do", "nv", "kho", "gio", "tt", "doi"], []).ngau(r, { kho: "1", doi: $("doi").options[0].value }), () => $("vao").click());

  function openPick(paused) {
    playing = false; window.Doi.dong();
    document.exitPointerLock?.();
    $("chon").hidden = false; $("hud").hidden = true; $("touch").hidden = true;
    canvas.style.filter = ""; document.body.classList.remove("ong"); Tieng.imLang();
    const guest = net && !net.host;
    if (net) CD.man = null;
    cu.tha(); fireHeld = false; ngamCham(false);
    $("chon").classList.toggle("dung", paused);
    $("nhom-tab").hidden = $("loai").hidden = paused; $("tran").hidden = paused || !!guest;
    for (const b of $("nhom-tab").children) b.hidden = (!!guest && (b.dataset.loai === "nv" || b.dataset.loai === "ban-do")) || (!!net && b.dataset.loai === "chien-dich");
    $("mo-mang").hidden = nutNgay.hidden = paused || !!net;
    $("vao").textContent = paused ? "Tiếp tục" : "Vào trận";
    $("vao").disabled = !!guest && !started;
    $("bo").textContent = net ? "Rời phòng" : "Bỏ nhiệm vụ, chọn lại";
    $("bo").hidden = !paused;
    if (!paused) doiThe((guest && (tab === "nv" || tab === "ban-do")) || (net && tab === "chien-dich") ? "sung" : tab); veNoi();
    if (paused && net) $("s-noi").textContent = "Trận online vẫn đang chạy, bạn đứng yên";
    $("doi-o").hidden = !!net; $("tran").classList.toggle("ba", !!net);
    if (!paused) { boDoi(); linhTrung(); }
    veDoiPhe();
  }
  $("bo").onclick = () => { if (net) return location.reload(); started = false; for (const g of guards) group.remove(g.g); guards = []; openPick(false); };
  function pause() { if (playing && over === null) openPick(true); }
  $("thoat").onclick = pause;
  $("vao").onclick = () => {
    initAudio();
    if (isHost() ? !started || over !== null : !P.in) { if (isHost()) newMission(); else revive(); }
    P.in = true;
    $("chon").hidden = true; $("hud").hidden = false; $("touch").hidden = !touch;
    playing = true;
    last = performance.now();
    if (!touch) canvas.requestPointerLock?.();
  };
  function end(win) {
    if (over !== null) return;
    over = win; window.Doi.dong();
    cu.tha();
    playing = false; P.in = false; boPhim();
    if (net?.host) hostSnapshot(); // báo kết quả cho khách
    document.exitPointerLock?.();
    canvas.style.filter = ""; document.body.classList.remove("ong"); Tieng.imLang();
    const chuan = bans ? ` · Bắn trúng ${Math.round((Math.min(trungs, bans) / bans) * 100)}%` : "", moi = win && !tdm && ghiKL(), dotCuoi = dot?.so, tg = Math.round(now);
    const rank = alarms === 0 ? "Bóng ma (không bị phát hiện lần nào)" : alarms <= 1 ? "Sát thủ" : "Chiến binh";
    const sao = CD.ket({ thang: win, ha: kills, tg: now, trung: bans ? (Math.min(trungs, bans) / bans) * 100 : 0, dau: dauN, lo: alarms }), ke = win && CD.ke();
    $("lai").textContent = ke ? "Màn tiếp theo" : net && !net.host ? "Về phòng chờ" : "Chơi lại";
    window.HoSo?.ghi({ game: "chien-si", thang: win, ha: tdm ? P.ha || 0 : kills, dau: dauN, ma: win && !tdm && alarms === 0, sao }, win ? 900 : 1500);
    const kd = tdm && `${PHE[0]} ${tdm.diem[0]} – ${tdm.diem[1]} ${PHE[1]} · Bạn hạ ${P.ha || 0}, bị hạ ${P.lanGuc || 0} lần${dauN ? `, ${dauN} phát trúng đầu` : ""}${chuan}.`;
    henKet = setTimeout(() => {
      $("ket").classList.toggle("thua", !win);
      $("ket-ten").textContent = win ? "Hoàn thành nhiệm vụ!" : net ? "Cả đội đã hi sinh" : "Bạn đã hi sinh";
      $("ket-mo").textContent = win ? `${moi ? "KỶ LỤC MỚI! " : ""}Thời gian ${phutGiay(now)} · Hạ ${kills} lính${doiHa ? `, đội hạ ${doiHa}` : ""}${chuan}${dotCuoi ? "." : ` · Bị phát hiện ${alarms} lần. Danh hiệu: ${rank}.`}` : `${dotCuoi !== undefined ? `Trụ được tới đợt ${dotCuoi}/${SO_DOT}, hạ` : mission === "pha" ? `Phá được ${targets.filter((t) => !t.alive).length}/3 mục tiêu, hạ` : "Hạ"} ${kills} lính. ${dotCuoi !== undefined ? "Thử nấp sau bao cát, ném lựu đạn vào cổng." : "Thử nấp kỹ hơn, đi chậm và tránh bắn súng to."}`;
      THACH.ket(!net && $("lai"), { w: +win, g: tg, h: tdm ? P.ha || 0 : kills });
      if (kd) { $("ket-ten").textContent = win ? "Phe bạn thắng!" : "Phe bạn thua"; $("ket-mo").textContent = kd; }
      $("ket").hidden = false; $("hud").hidden = true; $("touch").hidden = true;
    }, win ? 600 : 1200);
  }
  $("tao").onclick = () => { $("choi-mang").close(); connect(false); };
  $("vao-phong").onclick = () => { if (!/^\d{6}$/.test($("ma").value.trim())) return $("ma").focus(); $("choi-mang").close(); connect(true); };
  $("lai").onclick = () => { $("ket").hidden = true; started = false; if (CD.man) { tab = "chien-dich"; if ($("lai").textContent === "Màn tiếp theo") { vaoMan(CD.ke().id); $("lai").textContent = "Chơi lại"; } } openPick(false); };
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

  // Tải ảnh và mô hình rồi mới dựng cảnh; trong lúc đó bảng chọn vẫn dùng được.
  const nut = $("vao"), khoa = [nut, nutNgay, $("tao"), $("vao-phong")];
  for (const b of khoa) b.disabled = true;
  try {
    let a = 0, b = 0;
    const bao = () => { nut.textContent = `Đang tải đồ hoạ… ${Math.round(a * 75 + b * 25)}%`; };
    bao();
    const [k, linh] = await Promise.all([D.nap(T, renderer, muc, (v) => { a = v; bao(); }), fetch("linh.glb").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("linh.glb " + r.status)))).then((d) => new NapGLTF.GLTFLoader().parseAsync(d, "")).then((g) => { b = 1; bao(); return g; })]);
    kho = k; st = D.troi(kho, scene); hk = D.hauKy(kho, st); fx = D.khoi(kho, scene, 300); fx.nen = S.height; hat = D.hatBay(kho, scene); vet = D.vetDan(kho, scene, hi ? 60 : 24); hinh = window.ChienSiHinh(T, D, kho, linh);
    tay = window.ChienSiTay({ T, hinh, camera, scene, lua: kho.khoi, tieng: (k, to = 0.7) => phat(k, { to }) });
    nut.textContent = "Đang dựng bản đồ…";
    await D.napDat(kho, D.CANH[$("ban-do").value].lop).xong;
    for (const w of [...S.SUNG_CHINH, "pistol", "knife", "grenade", "khoi", "c4", "binoc", "bang"]) anhVK[w] = hinh.anh(w, renderer);
    drawCards(); onMap(); viewModel(P.weapon); resize();
  } catch (e) {
    console.error(e);
    nut.textContent = "Không tải được đồ hoạ. Kiểm tra mạng rồi tải lại trang.";
    return;
  }
  for (const b of khoa) b.disabled = false;
  if (!kenh) window.Phong.sanSang();
  MIS.menu({ ten: "chien-si", mang: () => net && (net.host ? "chu" : "khach"), muc: [
    { k: "tuDanh", ten: "Tự đánh", khach: 1 },
    { k: "batTu", khach: 1, ten: "Không mất máu" },
    { k: "dan", khach: 1, ten: "Đạn, lựu đạn không hết", moi: () => { for (const k in P.ammo) Object.assign(P.ammo[k], { mag: W[k].ammo, res: Math.max(P.ammo[k].res, W[k].ammo) }); for (const k in P.counts) P.counts[k] = Math.max(P.counts[k], 2); } },
    { k: "nhin", khach: 1, ten: "Nhìn địch xuyên tường", moi: () => { for (const g of guards) if (g.alive && !(tdm && g.phe === P.phe)) g.marked = now + 1; } },
    { k: "tang", ten: "Địch không thấy bạn" },
    { ten: "Hạ hết địch", lam: () => { const ds = playing ? guards.filter((g) => g.alive && !(tdm && g.phe === P.phe)) : []; for (const g of ds) killGuard(g, "Hạ gục lính địch"); return `Đã hạ ${ds.length} lính.`; } },
    { ten: "Thắng nhanh", lam: () => { if (!playing || over !== null) return "Vào trận rồi bấm lại."; end(true); } },
  ] });
  window.chienSi = { get tdm() { return tdm; }, choVao, get phim() { return phim; }, P, cu, get shots() { return shots; }, trungDan, doiLenh, hurt, get doiHa() { return doiHa; }, get guards() { return guards; }, get targets() { return targets; }, get over() { return over; }, get alarm() { return alarm; }, camera, get kho() { return kho; }, step, fire, end, placeC4, detonate, setWeapon, use, toggleNvg, get mates() { return mates; }, get net() { return net; }, get pow() { return pow; }, get docs() { return docs; }, get boss() { return boss; }, get towers() { return towers; }, nhay, bangBo, doiQui, throwNade, reload, get gio() { return gioNow; }, set gioTran(g) { gioTran = g; }, get dot() { return dot; }, get mans() { return mans; }, get nades() { return nades; }, get ngam() { return ngam; }, get hinh() { return hinh; }, los };
  TapChoi.tao({ ten: "chien-si", dang: () => playing && !net && over === null && P.hp > 0 && !phim, buoc: [
    { cham: "Đặt ngón trái vào vòng tròn rồi kéo để đi.", chuot: "Bấm W A S D để đi, giữ Shift để chạy.", moc: () => P.pos.clone(), xong: (m) => P.pos.distanceTo(m) > 4, chi: () => $("joy") },
    { cham: "Vuốt nửa phải màn hình để nhìn quanh.", chuot: "Rê chuột để nhìn quanh.", moc: () => P.yaw, xong: (m) => Math.abs(angDiff(P.yaw, m)) > 0.5 },
    { cham: "Bấm nút này để ngồi, giữ để nằm. Càng thấp thì địch càng khó thấy.", chuot: "Bấm C để ngồi, Z để nằm. Càng thấp thì địch càng khó thấy.", xong: () => P.stance !== "dung", chi: () => $("t-ngoi") },
    { cham: "Bấm nút này để đưa súng lên ngắm cho chuẩn.", chuot: "Giữ chuột phải để đưa súng lên ngắm cho chuẩn.", xong: () => P.aiming, chi: () => $("t-ngam") },
    { cham: "Nút này để bắn. Tiếng súng làm địch báo động, nên lại gần sau lưng thì dùng dao.", chuot: "Chuột trái để bắn. Tiếng súng làm địch báo động, nên lại gần sau lưng thì dùng dao (phím 3).", chi: () => $("t-ban"), ...TapChoi.doc(9) },
    { cham: "Hình thoi vàng là mục tiêu, dải trên cùng là la bàn. Tới đó làm nhiệm vụ rồi quay về điểm rút.", ...TapChoi.doc(10) },
  ] });
  openPick(false);
  last = performance.now();
  requestAnimationFrame(frame);
})();
