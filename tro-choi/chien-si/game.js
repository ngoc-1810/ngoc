// Chiến sĩ: góc nhìn thứ nhất, lẻn vào căn cứ địch đặt C4 phá 3 mục tiêu.
// Lính địch nhìn (theo tư thế, áo nguỵ trang, bụi cỏ) và nghe (tiếng chân, tiếng súng, tiếng nổ). Bắn thì lộ vị trí.
(() => {
  const T = window.Pho3D, S = window.ChienSiSim, W = S.WEAPONS;
  const $ = (id) => document.getElementById(id);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const touch = matchMedia("(pointer: coarse)").matches, hi = !touch;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);

  // ---------- Cảnh ----------
  const canvas = $("c");
  const renderer = new T.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  if (hi) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
  const scene = new T.Scene();
  scene.fog = new T.Fog(0xcfe3f2, 120, 620);
  const camera = new T.PerspectiveCamera(70, 1, 0.05, 2500);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  const hemi = new T.HemisphereLight(0xdcefff, 0x5d6b3a, 1.0);
  const sun = new T.DirectionalLight(0xfff0d6, 2), SUN_OFF = V(-120, 220, 90);
  if (hi) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 10, far: 600 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.4;
  }
  scene.add(hemi, sun, sun.target);
  const hud2 = $("hud2"), hx = hud2.getContext("2d");
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    hud2.width = innerWidth * Math.min(devicePixelRatio, 2);
    hud2.height = innerHeight * Math.min(devicePixelRatio, 2);
  }
  addEventListener("resize", resize);
  resize();
  const skyGeo = new T.SphereGeometry(2000, 32, 16);
  const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -1;
  scene.add(sky);
  function paintSky(top, low) {
    const p = skyGeo.attributes.position, col = [], c = new T.Color(), a = new T.Color(top), b = new T.Color(low);
    for (let i = 0; i < p.count; i++) { c.copy(b).lerp(a, Math.pow(Math.max(0, p.getY(i) / 2000), 0.55)); col.push(c.r, c.g, c.b); }
    skyGeo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  }

  // ---------- Thế giới ----------
  // grid: cây, bụi, cỏ, đá theo ô 16 m để tìm nhanh. boxes: nhà, hàng rào, thùng (solid = chặn đi, opaque = chặn tầm nhìn và đạn).
  const CELL = 16;
  let group = null, grid = new Map(), boxes = [], targets = [], guards = [], level = 1, outfit = "rung", primary = "rifle";
  const cellKey = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
  function addItem(it) { const k = cellKey(it.x, it.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(it); }
  function* near(x, z) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get((cx + i) * 4096 + cz + j); if (a) yield* a; }
  }
  const mat = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = hi; return o; };
  const cyl = (r1, r2, h, m, seg = 12) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.castShadow = o.receiveShadow = hi; return o; };
  // Khối chắn: thêm vào cảnh (nếu có mesh) và danh sách va chạm.
  function solid(x, y, z, w, h, d, opaque = true, mesh) {
    boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, opaque });
    if (mesh) group.add(mesh);
  }
  const inBox = (b, x, y, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1;

  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function buildWorld(mapId) {
    S.setMap(mapId);
    if (group) { scene.remove(group); group.traverse((o) => o.geometry?.dispose()); }
    group = new T.Group(); grid = new Map(); boxes = []; targets = []; seed = 7;
    const info = S.map(), P = info.pal;
    paintSky(info.sky, info.fog);
    scene.fog.color.set(info.fog);
    scene.fog.near = mapId === "rung" ? 60 : 120; scene.fog.far = mapId === "rung" ? 380 : 650;
    hemi.groundColor.set(info.snow ? 0xa8b4bf : 0x5d6b3a);
    // Mặt đất
    const segs = hi ? 220 : 150, g = new T.PlaneGeometry(800, 800, segs, segs).rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = [], c = new T.Color(), lo = new T.Color(P.low), hiC = new T.Color(P.high), rock = new T.Color(P.rock), road = new T.Color(info.snow ? 0xc8cdd2 : info.desert ? 0xc9a56a : 0x9a8462), pad = new T.Color(0x9c9a90);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = S.height(x, z);
      p.setY(i, h);
      const sl = Math.hypot(S.height(x + 2, z) - S.height(x - 2, z), S.height(x, z + 2) - S.height(x, z - 2)) / 4;
      c.copy(lo).lerp(hiC, clamp((h + 10) / 40, 0, 1));
      if (sl > 0.8) c.lerp(rock, clamp((sl - 0.8) * 1.5, 0, 0.85));
      if (Math.abs(z - roadZ(x)) < 3.5 && x > S.START.x && x < S.BASE.x - 70) c.lerp(road, 0.7);
      const bd = Math.max(Math.abs(x - S.BASE.x) - 78, Math.abs(z - S.BASE.z) - 68);
      if (bd < 0) c.lerp(pad, 0.5);
      c.offsetHSL(0, 0, Math.sin(x * 1.9 + z * 1.4) * 0.02 + Math.sin(x * 0.13) * Math.cos(z * 0.11) * 0.03);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const land = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }));
    land.receiveShadow = true;
    group.add(land);
    // Cây, bụi, cỏ cao, đá
    const free = (x, z) => Math.max(Math.abs(x - S.BASE.x) - 88, Math.abs(z - S.BASE.z) - 78) > 0 && Math.hypot(x - S.START.x, z - S.START.z) > 12 && Math.abs(z - roadZ(x)) > 5 && Math.max(Math.abs(x), Math.abs(z)) < S.HALF - 5;
    function scatter(n, geos, ok, scale, kind, r) {
      const k = Math.round(n * (hi ? 1 : 0.5));
      if (!k) return;
      const meshes = geos.map(([geo, m]) => new T.InstancedMesh(geo, m, k)), M4 = new T.Matrix4(), q = new T.Quaternion(), sc = V();
      let n2 = 0;
      for (let tries = 0; n2 < k && tries < k * 20; tries++) {
        const x = (rnd() - 0.5) * 760, z = (rnd() - 0.5) * 760, h = S.height(x, z);
        if (!free(x, z) || !ok(x, z, h)) continue;
        const s = scale();
        q.setFromAxisAngle(V(0, 1, 0), rnd() * 6.3);
        M4.compose(V(x, h - 0.2, z), q, sc.set(s, s * (0.85 + rnd() * 0.3), s));
        for (const m of meshes) m.setMatrixAt(n2, M4);
        addItem({ x, z, h, kind, r: r * s, top: h + (kind === "tree" ? 9 : kind === "bush" ? 1.3 : kind === "grass" ? 0.9 : 1.6 * s) * s });
        n2++;
      }
      for (const m of meshes) { m.count = n2; m.castShadow = hi && kind !== "grass"; m.receiveShadow = hi; group.add(m); }
    }
    const trunk = mat(info.desert ? 0x7a5a3a : 0x5d4129), leaf = mat(info.snow ? 0x35553e : info.desert ? 0x7d8a3a : 0x2f6a2c), leaf2 = mat(info.desert ? 0x8f9a48 : 0x4c8a32, { flatShading: true });
    const snowCap = mat(0xf5f8fa);
    const pine = [[new T.CylinderGeometry(0.25, 0.4, 3, 6).translate(0, 1.5, 0), trunk], [new T.ConeGeometry(2.4, 7.5, 8).translate(0, 6, 0), leaf]];
    if (info.snow) pine.push([new T.ConeGeometry(1.4, 2.6, 8).translate(0, 8.6, 0), snowCap]);
    scatter(info.trees * 0.6, pine, (x, z, h) => h < 60, () => 0.8 + rnd() * 0.7, "tree", 1.6);
    scatter(info.trees * 0.4, [[new T.CylinderGeometry(0.3, 0.45, 4, 6).translate(0, 2, 0), trunk], [new T.IcosahedronGeometry(3, 1).scale(1, 0.8, 1).translate(0, 5.5, 0), leaf2]], (x, z, h) => h < 40, () => 0.7 + rnd() * 0.6, "tree", 1.6);
    scatter(info.bushes, [[new T.IcosahedronGeometry(1.4, 1).scale(1.2, 0.75, 1.2).translate(0, 0.7, 0), mat(info.desert ? 0x9a9248 : info.snow ? 0x5a6e55 : 0x3f7a2e, { flatShading: true })]], () => true, () => 0.8 + rnd() * 0.6, "bush", 1.7);
    scatter(info.grass, [[new T.ConeGeometry(0.9, 1.3, 5, 1, true).translate(0, 0.6, 0), mat(0xa8b85a, { side: T.DoubleSide })]], (x, z, h) => h < 30, () => 0.9 + rnd() * 0.6, "grass", 1.6);
    scatter(mapId === "cat" ? 260 : 140, [[new T.DodecahedronGeometry(1.6, 0), mat(P.rock, { flatShading: true })]], () => true, () => 0.6 + rnd() * 1.5, "rock", 1.4);
    buildBase();
    scene.add(group);
  }
  const roadZ = (x) => Math.sin(x * 0.011) * 25;

  // Căn cứ địch: hàng rào có cổng và lỗ thủng, nhà, tháp canh, 3 mục tiêu.
  const FX = 80, FZ = 70;
  function buildBase() {
    const bx = S.BASE.x, bz = S.BASE.z, y0 = S.height(bx, bz);
    const wall = mat(0xd6cdb5), roof = mat(0x5f5a52), dark = mat(0x2e3236), metal = mat(0x8a9196), wood = mat(0x8a6a44), sand = mat(0xb9a57a), red = mat(0xb8342c), olive = mat(0x5c6a3c);
    // hàng rào lưới: chặn đi, không chặn tầm nhìn. Cổng tây ở z ∈ [−6, 6], lỗ thủng phía nam và phía bắc.
    const fenceMat = new T.MeshLambertMaterial({ color: 0x9aa0a4, transparent: true, opacity: 0.55, side: T.DoubleSide });
    const seg = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      const m = new T.Mesh(new T.PlaneGeometry(L, 2.2), fenceMat);
      m.position.set(cx, y0 + 1.1, cz);
      if (!alongX) m.rotation.y = Math.PI / 2;
      group.add(m);
      for (let t = 0; t <= L; t += 5) group.add(cyl(0.08, 0.08, 2.4, metal, 5).translateX(x0 + (x1 - x0) * (t / L)).translateY(y0 + 1.2).translateZ(z0 + (z1 - z0) * (t / L)));
      solid(cx, y0 - 1, cz, alongX ? L : 0.4, 3.4, alongX ? 0.4 : L, false);
    };
    const W0 = bx - FX, W1 = bx + FX, N0 = bz - FZ, N1 = bz + FZ;
    seg(W0, N0, W0, bz - 6); seg(W0, bz + 6, W0, N1); // tây, có cổng
    seg(W1, N0, W1, N1);
    seg(W0, N1, bx + 14, N1); seg(bx + 21, N1, W1, N1); // nam, lỗ thủng
    seg(W0, N0, bx - 31, N0); seg(bx - 25, N0, W1, N0); // bắc, lỗ thủng
    // bao cát ở cổng
    for (const s of [-1, 1]) solid(W0 + 7, y0, bz + s * 10, 6, 1.2, 1.4, true, box(6, 1.2, 1.4, sand, W0 + 7, y0 + 0.6, bz + s * 10));
    // nhà
    const house = (x, z, w, h, d) => {
      const g = new T.Group();
      g.add(box(w, h, d, wall, 0, h / 2, 0), box(w + 0.8, 0.5, d + 0.8, roof, 0, h + 0.25, 0), box(2, 2.6, 0.1, dark, 0, 1.3, d / 2 + 0.05));
      for (let i = -1; i <= 1; i += 2) g.add(box(1.6, 1.1, 0.1, mat(0x9fc7e0), i * w * 0.3, h * 0.6, d / 2 + 0.05));
      g.position.set(x, y0, z);
      solid(x, y0, z, w, h + 0.5, d, true, g);
    };
    house(bx - 30, bz - 44, 24, 5, 9);
    house(bx + 2, bz + 50, 20, 5, 9);
    house(bx + 52, bz - 4, 16, 7, 14);
    house(bx - 52, bz + 8, 10, 4, 8);
    // thùng gỗ làm chỗ nấp
    for (const [x, z] of [[-10, -12], [-8, -14], [12, 18], [30, -10], [-20, 20], [40, 22], [-45, -20], [5, -25], [20, 5], [-60, 40], [60, -45]]) {
      const s = 1.4 + (Math.abs(x * z) % 3) * 0.2;
      solid(bx + x, y0, bz + z, s, s, s, true, box(s, s, s, wood, bx + x, y0 + s / 2, bz + z));
    }
    // tháp canh 4 góc
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = bx + sx * (FX - 6), z = bz + sz * (FZ - 6), g = new T.Group();
      for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) g.add(box(0.3, 6, 0.3, wood, a, 3, b));
      g.add(box(3.6, 0.3, 3.6, wood, 0, 6, 0), box(3.6, 1, 0.15, wood, 0, 6.6, -1.75), box(3.6, 1, 0.15, wood, 0, 6.6, 1.75), box(0.15, 1, 3.6, wood, -1.75, 6.6, 0), box(0.15, 1, 3.6, wood, 1.75, 6.6, 0), box(4.2, 0.3, 4.2, roof, 0, 8.8, 0));
      for (const [a, b] of [[-1.7, -1.7], [1.7, 1.7]]) g.add(box(0.12, 2.4, 0.12, wood, a, 7.6, b));
      g.position.set(x, y0, z);
      group.add(g);
      for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) solid(x + a, y0, z + b, 0.4, 6, 0.4, true);
      solid(x, y0 + 5.8, z, 3.6, 0.4, 3.6, true);
    }
    // mục tiêu
    const target = (name, x, z, make) => {
      const g = make();
      g.position.set(x, y0, z);
      g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = hi; } });
      group.add(g);
      solid(x, y0, z, 7, 4, 7, true);
      targets.push({ name, pos: V(x, y0 + 1.5, z), g, alive: true });
    };
    target("Kho đạn", bx + 24, bz - 40, () => {
      const g = new T.Group();
      g.add(box(8, 3.2, 6, olive, 0, 1.6, 0), box(8.4, 0.3, 6.4, mat(0x47512e), 0, 3.3, 0));
      for (let i = 0; i < 6; i++) g.add(box(1.2, 0.8, 0.8, mat(0x6a5a32), -3 + (i % 3) * 1.3, 0.4 + Math.floor(i / 3) * 0.8, 3.6));
      g.add(box(1.4, 1, 0.08, red, 0, 2.2, 3.05));
      return g;
    });
    target("Trạm radar", bx - 40, bz + 34, () => {
      const g = new T.Group();
      g.add(box(5, 2.6, 5, wall, 0, 1.3, 0), cyl(0.25, 0.35, 9, metal).translateY(6.5));
      const dish = new T.Group();
      const d = cyl(2.6, 2.6, 0.2, metal, 20); d.rotation.x = 1.2; dish.add(d, box(0.15, 0.15, 2, dark, 0, 0.4, -0.8));
      dish.position.y = 11; dish.name = "dish";
      g.add(dish);
      return g;
    });
    target("Kho xăng", bx + 56, bz + 40, () => {
      const g = new T.Group();
      for (const z of [-2.2, 0, 2.2]) { const t = cyl(1, 1, 6, mat(0xc9c2b2), 16); t.rotation.z = Math.PI / 2; t.position.set(0, 1.3, z); g.add(t); g.add(box(0.4, 1.2, 0.4, dark, -2.5, 0.6, z), box(0.4, 1.2, 0.4, dark, 2.5, 0.6, z)); }
      g.add(box(6.4, 0.25, 0.25, red, 0, 2.4, -2.2));
      return g;
    });
  }

  // Tầm nhìn từ a tới b có bị chắn không (đất, nhà, tán cây, bụi khi đường nhìn thấp).
  function los(a, b) {
    const d = a.distanceTo(b), n = Math.ceil(d / 1.2), p = V();
    for (let i = 1; i < n; i++) {
      p.lerpVectors(a, b, i / n);
      if (p.y < S.height(p.x, p.z) + 0.05) return false;
      for (const bx of boxes) if (bx.opaque && inBox(bx, p.x, p.y, p.z)) return false;
      if (i % 2) continue;
      for (const it of near(p.x, p.z)) {
        const dd = (it.x - p.x) ** 2 + (it.z - p.z) ** 2;
        if (it.kind === "tree" && dd < 2.6 && p.y > it.h + 2.2 && p.y < it.top) return false; // tán lá
        if ((it.kind === "bush" || it.kind === "grass") && dd < it.r * it.r && p.y < it.top) return false;
        if (it.kind === "rock" && dd < it.r * it.r && p.y < it.top) return false;
      }
    }
    return true;
  }
  // Đạn bay qua điểm p: trúng gì cứng (đất, nhà, thân cây, đá)?
  function hardAt(p) {
    if (p.y < S.height(p.x, p.z)) return true;
    for (const b of boxes) if (b.opaque && inBox(b, p.x, p.y, p.z)) return true;
    for (const it of near(p.x, p.z)) {
      const dd = (it.x - p.x) ** 2 + (it.z - p.z) ** 2;
      if (it.kind === "tree" && dd < 0.3 && p.y < it.h + 4) return true;
      if (it.kind === "rock" && dd < it.r * it.r * 0.6 && p.y < it.top) return true;
    }
    return false;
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

  // ---------- Âm thanh 3D ----------
  let ac = null, master = null;
  const bufs = {};
  function initAudio() {
    if (ac) return ac.resume();
    try { ac = new AudioContext(); } catch { return; }
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    for (const [k, len, pow] of [["shot", 0.4, 3], ["boom", 1.4, 2], ["step", 0.07, 2], ["short", 0.12, 4], ["breath", 0.7, 1]]) {
      const b = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const t = i / d.length; d[i] = (Math.random() * 2 - 1) * (k === "breath" ? Math.sin(Math.PI * t) : (1 - t) ** pow); }
      bufs[k] = b;
    }
  }
  // kind: shot, sniper, pistol, step, boom, knife, click, breath, hit. pos = null: âm thanh của chính mình.
  const SND = { shot: ["shot", "lowpass", 1700, 0.9, 14], sniper: ["shot", "lowpass", 1100, 1, 20], pistol: ["short", "bandpass", 700, 0.35, 3], step: ["step", "lowpass", 520, 0.55, 2], boom: ["boom", "lowpass", 420, 1, 25], knife: ["short", "highpass", 3000, 0.35, 2], click: ["short", "highpass", 4000, 0.2, 1], breath: ["breath", "bandpass", 900, 0.12, 1], hit: ["short", "lowpass", 300, 0.6, 2] };
  function play(kind, pos, vol = 1) {
    if (!ac) return;
    const [buf, type, freq, v, ref] = SND[kind], src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = bufs[buf]; f.type = type; f.frequency.value = freq * (0.9 + Math.random() * 0.2); g.gain.value = v * vol;
    src.playbackRate.value = kind === "step" ? 0.8 + Math.random() * 0.4 : 1;
    src.connect(f).connect(g);
    if (pos) {
      const pn = ac.createPanner();
      Object.assign(pn, { panningModel: "HRTF", distanceModel: "inverse", refDistance: ref, maxDistance: 600, rolloffFactor: 1.3 });
      pn.positionX.value = pos.x; pn.positionY.value = pos.y; pn.positionZ.value = pos.z;
      g.connect(pn).connect(master);
    } else g.connect(master);
    src.start();
  }
  function listen() {
    if (!ac) return;
    const L = ac.listener, f = V(), p = camera.position;
    camera.getWorldDirection(f);
    if (L.positionX) { L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z; L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
  }
  let sirenT = 0;
  function siren() {
    if (!ac || now - sirenT < 20) return;
    sirenT = now;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sawtooth"; g.gain.value = 0.05;
    for (let i = 0; i < 6; i++) { o.frequency.setValueAtTime(520, ac.currentTime + i); o.frequency.linearRampToValueAtTime(880, ac.currentTime + i + 0.5); o.frequency.linearRampToValueAtTime(520, ac.currentTime + i + 1); }
    g.gain.setValueAtTime(0.05, ac.currentTime + 5.5); g.gain.linearRampToValueAtTime(0, ac.currentTime + 6);
    o.connect(g).connect(master); o.start(); o.stop(ac.currentTime + 6);
  }

  // ---------- Hiệu ứng ----------
  let fx = [], tracers = [];
  const ball = new T.IcosahedronGeometry(1, 1);
  function puff(p, r, color, life, rise = 0) {
    const m = new T.Mesh(ball, new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.copy(p);
    scene.add(m);
    fx.push({ m, t: 0, life, r, rise });
  }
  function tracer(a, b, color = 0xffe08a) {
    const g = new T.BufferGeometry().setFromPoints([a, b]), l = new T.Line(g, new T.LineBasicMaterial({ color, transparent: true }));
    scene.add(l);
    tracers.push({ l, t: 0.07 });
  }

  // ---------- Lính địch ----------
  const SKIN = mat(0xd5a173), UNI = mat(0x6d5c3c), HELM = mat(0x3d4a2c), GUN = mat(0x26292b), BOOT = mat(0x2a241c);
  function soldierMesh() {
    const g = new T.Group(), legs = [];
    for (const x of [-0.13, 0.13]) {
      const l = new T.Group(); l.position.set(x, 0.85, 0);
      l.add(box(0.2, 0.8, 0.22, UNI, 0, -0.4, 0), box(0.22, 0.12, 0.32, BOOT, 0, -0.8, -0.05));
      g.add(l); legs.push(l);
    }
    g.add(box(0.5, 0.62, 0.3, UNI, 0, 1.18, 0), box(0.52, 0.12, 0.32, mat(0x4a3e28), 0, 0.88, 0));
    const head = new T.Mesh(new T.SphereGeometry(0.17, 12, 8), SKIN); head.position.y = 1.62; head.castShadow = hi; g.add(head);
    const helm = new T.Mesh(new T.SphereGeometry(0.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), HELM); helm.position.y = 1.66; g.add(helm);
    g.add(box(0.14, 0.5, 0.14, UNI, -0.3, 1.2, -0.1), box(0.14, 0.5, 0.14, UNI, 0.3, 1.2, -0.15));
    g.add(box(0.08, 0.12, 0.9, GUN, 0.18, 1.2, -0.45), box(0.06, 0.18, 0.1, GUN, 0.18, 1.08, -0.3));
    g.add(box(0.5, 0.06, 0.06, mat(0xb8342c), 0, 1.38, 0.0).translateX(-0.25).translateZ(-0.16)); // băng tay đỏ phía trước
    return { g, legs };
  }
  function addGuard(x, z, path, opt = {}) {
    const { g, legs } = soldierMesh(), y = opt.tower ? S.height(x, z) + 6.15 : S.height(x, z);
    const e = { pos: V(x, y, z), yaw: opt.yaw ?? yawOf(-1, 0), g, legs, path: path || [V(x, 0, z)], wp: 0, tower: !!opt.tower, post: !!opt.post, state: "patrol", hp: 100, alive: true,
      meter: 0, interest: null, lastKnown: null, t: Math.random() * 10, wait: 0, senseT: Math.random() * 0.1, shootCd: 1.5, burst: 0, stepT: 0, anim: 0, careful: false, marked: 0, fall: 0, sees: false, speed: 0, baseYaw: opt.yaw ?? 0 };
    g.position.copy(e.pos);
    group.add(g);
    guards.push(e);
    return e;
  }
  function spawnGuards() {
    guards = [];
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
  }

  // ---------- Trạng thái trận ----------
  let playing = false, started = false, over = null, now = 0, alarm = false, alarmT = -99, alarms = 0, kills = 0, startT = 0;
  let shots = [], nades = [], c4s = [], bodies = [];
  const P = { pos: V(), yaw: 0, pitch: 0, stance: "dung", eye: 1.62, hp: 100, st: { v: 100, rest: 0, winded: false }, br: { v: 100, tired: false }, slow: false, weapon: "rifle", ammo: {}, counts: {}, cd: 0, reloadT: 0, aiming: false, hurtT: -99, stepAcc: 0, move: "dung", moving: false, bob: 0, swing: 0, sway: [0, 0], breathT: 0 };
  const SLOTS = () => [primary, "pistol", "knife", "grenade", "c4", "binoc"];
  const LEVEL_VIS = [0.8, 1, 1.2], DMG = [8, 11, 14];

  function newMission() {
    level = Number($("kho").value);
    buildWorld($("ban-do").value);
    spawnGuards();
    shots = []; nades = []; for (const c of c4s) scene.remove(c.m); c4s = []; bodies = [];
    for (const f of fx) scene.remove(f.m); fx = [];
    alarm = false; alarms = 0; kills = 0; over = null; now = 0; startT = 0;
    Object.assign(P, { pos: V(S.START.x, 0, S.START.z), yaw: yawOf(1, 0), pitch: 0, stance: "dung", eye: 1.62, hp: 100, st: { v: 100, rest: 0, winded: false }, br: { v: 100, tired: false }, slow: false, weapon: primary, cd: 0, reloadT: 0, aiming: false, hurtT: -99 });
    P.ammo = {};
    for (const k of ["rifle", "sniper", "pistol"]) P.ammo[k] = { mag: W[k].ammo, res: W[k].reserve };
    P.counts = { grenade: W.grenade.count, c4: W.c4.count };
    P.pos.y = S.height(P.pos.x, P.pos.z);
    setWeapon(primary);
    started = true;
    say("Nhiệm vụ: lẻn vào căn cứ phía đông, đặt C4 phá 3 mục tiêu.");
  }

  // ---------- Vũ khí trên tay ----------
  const view = new T.Group();
  camera.add(view);
  const sleeve = mat(0x4f6b35), glove = mat(0x2b2b28);
  function viewModel(w) {
    view.clear();
    const g = new T.Group();
    g.add(box(0.07, 0.07, 0.3, sleeve, 0.02, -0.09, 0.2), box(0.06, 0.06, 0.06, glove, 0, -0.05, 0.02)); // tay áo theo màu áo nguỵ trang
    if (w !== "knife" && w !== "grenade" && w !== "c4") g.add(box(0.07, 0.07, 0.28, sleeve, -0.09, -0.1, -0.08), box(0.06, 0.06, 0.06, glove, -0.04, -0.05, -0.24));
    if (w === "rifle") g.add(box(0.06, 0.09, 0.62, GUN, 0, 0, -0.3), box(0.05, 0.14, 0.06, GUN, 0, -0.1, -0.22), box(0.05, 0.12, 0.2, mat(0x5a4630), 0, -0.02, 0.06), box(0.03, 0.03, 0.28, GUN, 0, 0.02, -0.7));
    if (w === "sniper") { g.add(box(0.05, 0.08, 0.85, mat(0x3e4a2c), 0, 0, -0.35), box(0.025, 0.025, 0.45, GUN, 0, 0.02, -0.95)); const sc = cyl(0.035, 0.035, 0.32, GUN); sc.rotation.x = Math.PI / 2; sc.position.set(0, 0.09, -0.3); g.add(sc); }
    if (w === "pistol") g.add(box(0.04, 0.08, 0.2, GUN, 0, 0, -0.1), box(0.035, 0.1, 0.05, GUN, 0, -0.07, -0.03), box(0.03, 0.03, 0.16, mat(0x40464a), 0, 0.015, -0.28));
    if (w === "knife") g.add(box(0.02, 0.03, 0.22, mat(0xc9d0d4), 0, 0, -0.2), box(0.03, 0.04, 0.1, mat(0x3a2a1c), 0, 0, -0.04));
    if (w === "grenade") g.add(new T.Mesh(new T.SphereGeometry(0.05, 10, 8), mat(0x4b5a32)));
    if (w === "c4") g.add(box(0.16, 0.06, 0.1, mat(0xc7b98a), 0, 0, 0), box(0.04, 0.02, 0.05, mat(0x2a2a2a), 0.04, 0.04, 0));
    if (w === "binoc") for (const x of [-0.04, 0.04]) { const c = cyl(0.03, 0.03, 0.14, GUN); c.rotation.x = Math.PI / 2; c.position.x = x; g.add(c); }
    g.scale.setScalar(0.6);
    g.position.set(0.2, -0.2, -0.42);
    g.name = "gun";
    view.add(g);
    view.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.renderOrder = 5; } });
  }
  function setWeapon(w) {
    if (P.weapon !== w) P.reloadT = 0;
    P.weapon = w;
    P.aiming = false;
    viewModel(w);
  }

  // ---------- Tiếng động và bị phát hiện ----------
  // Lính trong bán kính nghe thấy: tiếng súng gần thì báo động, xa hơn hay tiếng chân thì nghi ngờ và đi kiểm tra.
  function hear(pos, radius, kind) {
    if (!radius) return;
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
    if (!alarm) { alarm = true; alarms++; say("Bạn đã bị phát hiện!"); siren(); }
    alarmT = now;
    if (!spread || was) return;
    for (const o of guards) if (o !== g && o.alive && o.state !== "alert" && o.pos.distanceTo(g.pos) < 70) { o.state = "alert"; o.meter = 1; o.lastKnown = pos.clone(); o.careful = true; o.t = 0; }
  }
  const eye = (g) => g.pos.clone().setY(g.pos.y + 1.6);
  const playerPoint = () => P.pos.clone().setY(P.pos.y + Math.max(0.3, P.eye - 0.15));
  function sense(g, dt) {
    g.sees = false;
    const e = eye(g), pp = playerPoint(), d = e.distanceTo(pp);
    const range = S.seeRange(P.stance, P.move, outfit, coverAt(P.pos.x, P.pos.z, P.stance), g.careful || alarm) * LEVEL_VIS[level] * (g.tower ? 1.15 : 1);
    if (d < Math.max(range, 3)) {
      const to = yawOf(pp.x - e.x, pp.z - e.z), off = Math.abs(angDiff(to, g.yaw));
      const close = d < 2.6 && !(P.stance === "nam" && P.move === "dung");
      if ((off < 1.05 || (off < 1.5 && d < range * 0.6) || close) && los(e, pp)) {
        g.sees = true;
        g.meter += (close ? 1.4 : S.seeRate(d, range, off > 1.05)) * dt;
        g.seenPos = P.pos.clone();
      }
    }
    if (!g.sees && g.state !== "alert") g.meter = Math.max(0, g.meter - 0.1 * dt);
    if (g.meter >= 1 && g.sees) setAlert(g, P.pos);
    else if (g.sees && g.meter > 0.3 && g.state === "patrol") { g.state = "suspicious"; g.interest = P.pos.clone(); g.wait = 1.2; }
    if (g.sees && g.state === "suspicious") g.interest = P.pos.clone();
    if (g.sees && g.state === "alert") { g.lastKnown = P.pos.clone(); g.t = 0; }
    // thấy xác đồng đội
    for (const b of bodies) {
      if (b.found) continue;
      const bp = b.pos.clone().setY(b.pos.y + 0.3), bd = e.distanceTo(bp);
      if (bd < 40 && Math.abs(angDiff(yawOf(bp.x - e.x, bp.z - e.z), g.yaw)) < 1 && los(e, bp)) {
        b.found = true;
        say("Lính địch phát hiện xác đồng đội!");
        setAlert(g, b.pos);
        for (const o of guards) o.careful = true;
      }
    }
  }

  // ---------- Lính địch hành động ----------
  function walk(g, to, speed, dt) {
    const dx = to.x - g.pos.x, dz = to.z - g.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.6) { g.speed = 0; return true; }
    g.yaw += clamp(angDiff(yawOf(dx, dz), g.yaw), -3 * dt, 3 * dt);
    const s = Math.min(speed * dt, d);
    g.pos.x += (-Math.sin(g.yaw)) * s; g.pos.z += (-Math.cos(g.yaw)) * s;
    pushOut(g.pos, 0.35, g.pos.y);
    g.pos.y = S.height(g.pos.x, g.pos.z);
    g.speed = speed;
    return false;
  }
  const face = (g, p, dt, rate = 3.5) => { g.yaw += clamp(angDiff(yawOf(p.x - g.pos.x, p.z - g.pos.z), g.yaw), -rate * dt, rate * dt); };
  function guardShoot(g, dt) {
    if ((g.shootCd -= dt) > 0) return;
    const from = eye(g).add(V(0, -0.35, 0)), pp = playerPoint(), d = from.distanceTo(pp);
    if (d > 160) return;
    const hit = Math.random() < S.hitChance(d, P.stance, P.moving, level);
    const end = hit ? pp.clone() : pp.clone().add(V((Math.random() - 0.5) * 3, (Math.random() - 0.3) * 2, (Math.random() - 0.5) * 3));
    tracer(from.clone().add(V(-Math.sin(g.yaw) * 0.9, 0, -Math.cos(g.yaw) * 0.9)), end);
    puff(from.clone().add(V(-Math.sin(g.yaw) * 1, 0, -Math.cos(g.yaw) * 1)), 0.15, 0xffd27a, 0.06);
    play("shot", from, 0.8);
    if (hit) hurt(DMG[level] * (0.8 + Math.random() * 0.4));
    if (++g.burst >= 4) { g.burst = 0; g.shootCd = 1.2 + Math.random(); } else g.shootCd = 0.3 + Math.random() * 0.35;
  }
  function updateGuard(g, dt) {
    if (!g.alive) {
      if (g.fall < 1) { g.fall = Math.min(1, g.fall + dt * 2.5); g.g.rotation.x = -g.fall * Math.PI / 2; g.g.position.y = g.pos.y + 0.15 * g.fall; }
      return;
    }
    g.t += dt;
    if ((g.senseT -= dt) <= 0) { sense(g, 0.1); g.senseT = 0.1; }
    if (g.marked && g.marked < now) g.marked = 0;
    g.speed = 0;
    if (g.state === "patrol") {
      if (g.tower || g.post || g.path.length === 1) { g.yaw = g.baseYaw + Math.sin(g.t * 0.35) * (g.tower ? 1.3 : 0.8); if (!g.tower && !g.post) walk(g, g.path[0], 1.5, dt); }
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
      if (g.sees) { face(g, P.pos, dt, 4); guardShoot(g, dt); }
      else if (!g.tower) {
        if (walk(g, g.lastKnown, 3.4, dt) && g.t > 6) { g.state = "search"; g.t = 0; g.searchTo = null; }
      } else if (g.t > 10) { g.state = "search"; g.t = 0; }
      if (!g.sees && g.t > 3 && g.lastKnown) face(g, g.lastKnown, dt);
    } else if (g.state === "search") {
      if (!g.tower) {
        if (!g.searchTo || walk(g, g.searchTo, 2, dt)) g.searchTo = g.lastKnown.clone().add(V((Math.random() - 0.5) * 30, 0, (Math.random() - 0.5) * 30));
      } else g.yaw += dt * 0.8;
      if (g.t > 25) { g.state = "patrol"; g.meter = 0; }
    }
    // tiếng chân và dáng đi
    if (g.speed > 0) {
      g.anim += dt * g.speed * 3.2;
      g.stepT += g.speed * dt;
      if (g.stepT > (g.speed > 3 ? 1.9 : 1.4)) { g.stepT = 0; if (g.pos.distanceTo(P.pos) < 45) play("step", g.pos, g.speed > 3 ? 1.2 : 0.8); }
    } else g.anim *= 0.9;
    const sw = Math.sin(g.anim) * 0.6 * Math.min(1, g.speed);
    g.legs[0].rotation.x = sw; g.legs[1].rotation.x = -sw;
    g.g.position.copy(g.pos);
    g.g.rotation.y = g.yaw;
  }
  function killGuard(g, how) {
    g.alive = false; g.hp = 0; kills++;
    g.g.rotation.order = "YXZ";
    bodies.push({ pos: g.pos.clone(), found: false });
    say(how);
  }
  function hitGuard(g, dmg, how) {
    g.hp -= dmg;
    play("hit", g.pos, 0.6);
    puff(g.pos.clone().setY(g.pos.y + 1.2), 0.25, 0x8a1c1c, 0.3);
    if (g.hp <= 0) killGuard(g, how);
    else setAlert(g, P.pos);
  }

  // ---------- Người chơi ----------
  function hurt(n) {
    if (over !== null) return;
    P.hp -= n; P.hurtT = now;
    document.body.classList.remove("dau"); void document.body.offsetWidth; document.body.classList.add("dau");
    if (P.hp <= 0) end(false);
  }
  function fire() {
    const w = W[P.weapon];
    if (P.cd > 0 || P.reloadT > 0) return;
    if (w.loai === "sung") {
      const a = P.ammo[P.weapon];
      if (a.mag <= 0) { play("click"); if (a.res > 0) reload(); P.cd = 0.3; return; }
      a.mag--; P.cd = w.cd;
      const dir = V(), spread = P.aiming ? w.spread[1] : w.spread[0] * (P.moving ? 1.6 : 1) * (P.stance === "nam" ? 0.5 : P.stance === "ngoi" ? 0.75 : 1);
      camera.getWorldDirection(dir);
      dir.x += (Math.random() - 0.5) * spread * 2; dir.y += (Math.random() - 0.5) * spread * 2; dir.z += (Math.random() - 0.5) * spread * 2;
      dir.normalize();
      shots.push({ p: camera.position.clone(), v: dir.multiplyScalar(w.v), w, life: 2.5 });
      P.pitch += w.kick * (P.aiming ? 0.6 : 1); P.kickT = 0.08;
      play(P.weapon === "pistol" ? "pistol" : P.weapon === "sniper" ? "sniper" : "shot", null, P.weapon === "pistol" ? 1 : 0.7);
      const heard = guards.some((g) => g.alive && g.pos.distanceTo(P.pos) < w.noise * 0.5);
      hear(P.pos, w.noise, "shot");
      if (P.weapon !== "pistol" && heard) say("Tiếng súng làm lộ vị trí!");
      if (a.mag === 0 && a.res > 0) setTimeout(reload, 250);
    } else if (w.loai === "dao") {
      P.cd = 0.6; P.swing = 0.3;
      play("knife");
      const f = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
      for (const g of guards) {
        if (!g.alive) continue;
        const d = V(g.pos.x - P.pos.x, 0, g.pos.z - P.pos.z), dist = d.length();
        if (dist > 2.4 || Math.abs(g.pos.y - P.pos.y) > 1.5 || d.normalize().dot(f) < 0.6) continue;
        const gf = V(-Math.sin(g.yaw), 0, -Math.cos(g.yaw)), behind = gf.dot(d) > 0.3; // địch quay lưng về phía mình
        if (behind || g.state !== "alert") { killGuard(g, behind ? "Hạ gục bằng dao từ phía sau" : "Hạ gục bằng dao"); }
        else hitGuard(g, 45, "Hạ gục bằng dao");
        break;
      }
    } else if (w.loai === "nem") throwNade();
    else if (w.loai === "bom") placeC4();
    else if (w.loai === "nhom" && P.aiming) markEnemies();
  }
  function reload() {
    const w = W[P.weapon], a = P.ammo[P.weapon];
    if (!a || a.mag >= w.ammo || a.res <= 0 || P.reloadT > 0) return;
    P.reloadT = w.reload;
    P.aiming = false;
    play("click");
  }
  function throwNade() {
    if (P.counts.grenade <= 0) return say("Hết lựu đạn");
    P.counts.grenade--; P.cd = 0.8;
    const d = V(); camera.getWorldDirection(d);
    const m = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), mat(0x4b5a32));
    m.position.copy(camera.position);
    scene.add(m);
    nades.push({ p: camera.position.clone().add(d.clone().multiplyScalar(0.5)), v: d.multiplyScalar(19).add(V(0, 4, 0)), fuse: 3.2, m });
    if (P.weapon === "grenade" && P.counts.grenade === 0) setWeapon(primary);
  }
  function placeC4() {
    if (P.counts.c4 <= 0) return say("Hết bom C4");
    P.counts.c4--; P.cd = 0.8;
    const m = new T.Group();
    m.add(box(0.5, 0.18, 0.32, mat(0xc7b98a)), box(0.1, 0.05, 0.1, mat(0xd02020), 0.12, 0.12, 0));
    const p = P.pos.clone().add(V(-Math.sin(P.yaw) * 0.8, 0, -Math.cos(P.yaw) * 0.8));
    p.y = S.height(p.x, p.z) + 0.09;
    m.position.copy(p);
    scene.add(m);
    c4s.push({ p, m });
    const near1 = targets.find((t) => t.alive && t.pos.distanceTo(p) < 9);
    say(near1 ? "Đã đặt C4 cạnh " + near1.name + ". Ra xa rồi bấm G để kích nổ." : "Đã đặt C4. Bấm G để kích nổ.");
  }
  function detonate() {
    if (!c4s.length) return;
    for (const c of c4s) { scene.remove(c.m); explode(c.p, 11, true); }
    c4s = [];
  }
  function markEnemies() {
    const f = V(); camera.getWorldDirection(f);
    let n = 0;
    for (const g of guards) {
      if (!g.alive) continue;
      const to = g.pos.clone().setY(g.pos.y + 1.2).sub(camera.position), d = to.length();
      if (d < 400 && to.normalize().angleTo(f) < 0.06 + 2 / d) { g.marked = now + 60; n++; }
    }
    if (n) say("Đã đánh dấu " + n + " lính địch");
  }
  function explode(p, r, c4) {
    puff(p.clone().setY(p.y + 1), r * 0.6, 0xffb13a, 0.45);
    puff(p.clone().setY(p.y + 1), r * 0.35, 0xfff0a0, 0.25);
    for (let k = 0; k < 5; k++) puff(p.clone().add(V((Math.random() - 0.5) * r * 0.6, 1 + Math.random() * 2, (Math.random() - 0.5) * r * 0.6)), r * 0.4, 0x4a4743, 2 + Math.random(), 4);
    play("boom", p, 1);
    for (const g of guards) {
      if (!g.alive) continue;
      const d = g.pos.distanceTo(p);
      if (d < r * 0.45) killGuard(g, "Lính địch trúng bom nổ");
      else if (d < r) hitGuard(g, 110 * (1 - d / r), "Lính địch trúng bom nổ");
    }
    const pd = P.pos.distanceTo(p);
    if (pd < r) hurt(150 * (1 - pd / r));
    if (c4) for (const t of targets) if (t.alive && t.pos.distanceTo(p) < 9) destroyTarget(t);
    hear(p, c4 ? W.c4.noise : W.grenade.noise, "boom");
  }
  function destroyTarget(t) {
    t.alive = false;
    t.g.traverse((o) => { if (o.isMesh) { o.material = mat(0x2b2724); } });
    t.g.scale.y = 0.45;
    t.fireT = 40;
    say("Đã phá " + t.name + "!");
    if (targets.every((x) => !x.alive)) setTimeout(() => end(true), 1800);
  }

  // ---------- Điều khiển ----------
  const keys = {};
  let lookY = 0, lookP = 0, fireHeld = false, aimHeld = false, sprintHeld = false, joy = { x: 0, y: 0 };
  const toggleStance = (s) => { P.stance = P.stance === s ? "dung" : s; };
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT") return;
    keys[e.code] = true;
    if (!playing) return;
    const slot = "123456".indexOf(e.key);
    if (slot >= 0) setWeapon(SLOTS()[slot]);
    if (e.code === "KeyC") toggleStance("ngoi");
    if (e.code === "KeyZ") toggleStance("nam");
    if (e.code === "KeyV") { P.slow = !P.slow; say(P.slow ? "Đi chậm: không có tiếng chân" : "Đi bình thường"); }
    if (e.code === "KeyR") reload();
    if (e.code === "KeyF") placeC4();
    if (e.code === "KeyG") detonate();
    if (e.code === "KeyQ" && P.cd <= 0) throwNade();
    if (e.code === "Escape") pause();
  });
  addEventListener("keyup", (e) => (keys[e.code] = false));
  canvas.addEventListener("mousedown", (e) => {
    if (!playing) return;
    if (!touch && document.pointerLockElement !== canvas) return canvas.requestPointerLock?.();
    if (e.button === 0) { fireHeld = true; fire(); }
    if (e.button === 2) aimHeld = true;
  });
  addEventListener("mouseup", (e) => { if (e.button === 0) fireHeld = false; if (e.button === 2) aimHeld = false; });
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("wheel", (e) => { if (!playing) return; const s = SLOTS(), i = s.indexOf(P.weapon); setWeapon(s[(i + (e.deltaY > 0 ? 1 : 5)) % 6]); });
  addEventListener("mousemove", (e) => {
    if (document.pointerLockElement !== canvas) return;
    const k = 0.0022 / zoomNow();
    lookY -= e.movementX * k; lookP -= e.movementY * k;
  });
  // cảm ứng
  const looks = new Map(), joyEl = $("joy");
  let joyId = null;
  function joyAt(t) {
    const r = joyEl.getBoundingClientRect(), x = (t.clientX - r.left - r.width / 2) / (r.width / 2), y = (t.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.hypot(x, y) || 1;
    joy = l > 1 ? { x: x / l, y: y / l } : { x, y };
    joyEl.firstElementChild.style.translate = `calc(-50% + ${joy.x * 36}px) calc(-50% + ${joy.y * 36}px)`;
  }
  joyEl.addEventListener("touchstart", (e) => { e.preventDefault(); joyId = e.changedTouches[0].identifier; joyAt(e.changedTouches[0]); }, { passive: false });
  addEventListener("touchstart", (e) => { for (const t of e.changedTouches) if (t.target === canvas && t.clientX > innerWidth * 0.35) looks.set(t.identifier, [t.clientX, t.clientY]); }, { passive: true });
  addEventListener("touchmove", (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) joyAt(t);
      const l = looks.get(t.identifier);
      if (l) { const k = 0.005 / zoomNow(); lookY -= (t.clientX - l[0]) * k; lookP -= (t.clientY - l[1]) * k; looks.set(t.identifier, [t.clientX, t.clientY]); }
    }
  }, { passive: true });
  addEventListener("touchend", (e) => {
    for (const t of e.changedTouches) { looks.delete(t.identifier); if (t.identifier === joyId) { joyId = null; joy = { x: 0, y: 0 }; joyEl.firstElementChild.style.translate = ""; } }
  });
  const tap = (id, on, off) => {
    const el = $(id);
    el.addEventListener("touchstart", (e) => { e.preventDefault(); el.classList.add("giu"); on(); }, { passive: false });
    el.addEventListener("touchend", () => { el.classList.remove("giu"); off?.(); });
  };
  tap("t-ban", () => { fireHeld = true; fire(); }, () => (fireHeld = false));
  tap("t-ngam", () => { aimHeld = !aimHeld; $("t-ngam").classList.toggle("bat", aimHeld); });
  tap("t-doi", () => { const s = SLOTS(); setWeapon(s[(s.indexOf(P.weapon) + 1) % 6]); aimHeld = false; $("t-ngam").classList.remove("bat"); });
  tap("t-nap", reload);
  tap("t-ngoi", () => toggleStance("ngoi"));
  tap("t-nam", () => toggleStance("nam"));
  tap("t-chay", () => (sprintHeld = true), () => (sprintHeld = false));
  tap("t-cham", () => { P.slow = !P.slow; $("t-cham").classList.toggle("bat", P.slow); });
  tap("t-c4", placeC4);
  tap("t-no", detonate);

  const zoomNow = () => (P.aiming ? W[P.weapon].zoom || 1.3 : 1);
  function controlPlayer(dt) {
    const w = W[P.weapon];
    const ax = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joy.x, ay = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - joy.y;
    const len = Math.min(1, Math.hypot(ax, ay));
    let sprint = (keys.ShiftLeft || keys.ShiftRight || sprintHeld) && ay > 0.3 && !P.st.winded && !P.aiming;
    if (sprint && P.stance !== "dung") P.stance = "dung";
    P.aiming = aimHeld && P.reloadT <= 0 && (w.loai === "sung" || w.loai === "nhom");
    const holding = P.aiming && w.scope && (keys.ShiftLeft || keys.ShiftRight);
    // tốc độ
    let sp = sprint ? 7 : P.slow ? 1.6 : 4.2;
    sp *= { dung: 1, ngoi: 0.55, nam: 0.24 }[P.stance] * (P.aiming ? 0.6 : 1) * (P.st.winded ? 0.8 : 1);
    if (len > 0.05) {
      const f = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), r = V(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
      const mv = f.multiplyScalar(ay).add(r.multiplyScalar(ax));
      if (mv.lengthSq() > 1) mv.normalize();
      mv.multiplyScalar(sp * dt);
      const before = P.pos.clone();
      P.pos.add(mv);
      pushOut(P.pos, 0.4, P.pos.y);
      const lim = S.HALF - 50;
      P.pos.x = clamp(P.pos.x, -lim, lim); P.pos.z = clamp(P.pos.z, -lim, lim);
      const nh = S.height(P.pos.x, P.pos.z);
      if (nh - before.y > 1.2 * mv.length() + 0.4 && !onPlatform()) P.pos.copy(before); // dốc quá đứng thì không leo
      const moved = P.pos.distanceTo(before);
      P.moving = moved > 0.001;
      P.stepAcc += moved;
      P.bob += moved * 2.2;
    } else P.moving = false;
    P.pos.y = S.height(P.pos.x, P.pos.z);
    P.move = !P.moving ? "dung" : sprint ? "chay" : P.slow ? "cham" : "di";
    const stride = sprint ? 2.2 : 1.6;
    if (P.stepAcc > stride) { P.stepAcc = 0; const r = S.stepNoise(P.move, P.stance); if (r) { hear(P.pos, r, "step"); play("step", null, 0.25); } }
    S.tickStamina(P.st, dt, sprint && P.moving);
    S.tickBreath(P.br, dt, P.aiming, holding, !!w.scope || P.weapon === "binoc");
    if ((P.st.winded || P.br.tired) && (P.breathT -= dt) <= 0) { play("breath", null, 1); P.breathT = 1.1; }
    // tư thế: hạ mắt từ từ
    const eyeTo = { dung: 1.62, ngoi: 1.05, nam: 0.38 }[P.stance];
    P.eye += (eyeTo - P.eye) * Math.min(1, dt * 8);
    // nhìn
    P.yaw += lookY; P.pitch = clamp(P.pitch + lookP, -1.4, 1.4); lookY = 0; lookP = 0;
    if (fireHeld && w.auto) fire();
    if (P.cd > 0) P.cd -= dt;
    if (P.reloadT > 0 && (P.reloadT -= dt) <= 0) {
      const a = P.ammo[P.weapon], need = W[P.weapon].ammo - a.mag, take = Math.min(need, a.res);
      a.mag += take; a.res -= take;
    }
    if (P.swing > 0) P.swing -= dt;
    if (now - P.hurtT > 7 && P.hp < 100) P.hp = Math.min(100, P.hp + 5 * dt);
    // rung tay khi ngắm: mệt, thở dốc, đang đi thì rung nhiều; nín thở thì đứng yên
    const amp = (P.aiming ? (w.scope ? 0.006 : 0.003) : 0.002) * (1 + (P.br.tired ? 3 : 0) + (P.st.winded ? 2 : 0) + (P.moving ? 1.2 : 0)) * { dung: 1, ngoi: 0.7, nam: 0.4 }[P.stance] * (holding ? 0.05 : 1);
    P.sway = [Math.sin(now * 1.3) * amp + Math.sin(now * 2.9) * amp * 0.5, Math.sin(now * 1.7 + 1) * amp * 0.8];
    // mắt mờ, loá khi nhắm quá lâu
    const blur = P.br.tired ? (P.aiming ? 4 : 1.2) : P.br.v < 25 && P.aiming ? 1.2 : 0;
    canvas.style.filter = blur ? `blur(${blur}px) brightness(${1 + blur * 0.06})` : "";
    $("loa").style.opacity = P.br.tired && P.aiming ? 0.55 : P.br.tired ? 0.15 : 0;
    if (P.br.tired && P.aiming && !P.warnEye) { say("Mắt mỏi, bị loá. Thôi ngắm để nghỉ!"); P.warnEye = true; }
    if (!P.br.tired) P.warnEye = false;
  }
  const onPlatform = () => false;

  function updateCamera() {
    const zoom = zoomNow();
    camera.fov = 70 / zoom;
    camera.updateProjectionMatrix();
    camera.position.set(P.pos.x, P.pos.y + P.eye + (P.moving && !P.aiming ? Math.sin(P.bob * 2) * 0.035 : 0), P.pos.z);
    camera.rotation.set(P.pitch + P.sway[1], P.yaw + P.sway[0], 0);
    const scoped = P.aiming && (W[P.weapon].scope || P.weapon === "binoc");
    document.body.classList.toggle("ong", scoped);
    $("ong").classList.toggle("nhom", P.weapon === "binoc");
    view.visible = !scoped;
    const gun = view.getObjectByName("gun");
    if (gun) {
      const aimPos = P.aiming ? [0, -0.085, -0.36] : [0.2, -0.2, -0.42];
      gun.position.lerp(V(...aimPos).add(V(0, P.reloadT > 0 ? -0.15 : 0, P.swing > 0 ? -0.25 * Math.sin((P.swing / 0.3) * Math.PI) : 0)), 0.3);
      gun.rotation.x = P.reloadT > 0 ? -0.6 : 0;
    }
    $("tam").classList.toggle("ngam", P.aiming);
    if (hi) { sun.target.position.copy(P.pos); sun.position.copy(P.pos).add(SUN_OFF); }
  }

  // ---------- Đạn, lựu đạn ----------
  function stepShots(dt) {
    for (const s of shots) {
      s.life -= dt;
      const steps = Math.ceil((s.v.length() * dt) / 0.6), h = dt / steps;
      for (let i = 0; i < steps && !s.dead; i++) {
        s.v.y -= S.G * h;
        s.p.addScaledVector(s.v, h);
        for (const g of guards) {
          if (!g.alive || Math.abs(g.pos.x - s.p.x) > 1 || Math.abs(g.pos.z - s.p.z) > 1) continue;
          const zone = S.hitSoldier(s.p.x, s.p.y, s.p.z, g.pos.x, g.pos.y, g.pos.z);
          if (zone) { s.dead = true; hitGuard(g, s.w.dmg * (zone === "head" ? s.w.head : 1), zone === "head" ? "Trúng đầu! Hạ gục" : "Hạ gục lính địch"); if (zone === "head") play("hit", g.pos, 1); break; }
        }
        if (!s.dead && hardAt(s.p)) { s.dead = true; puff(s.p, 0.3, 0xb8a888, 0.4); if (s.p.distanceTo(P.pos) > 20) hear(s.p, 8, "step"); }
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
      n.m.position.copy(n.p);
      if (n.fuse <= 0) { n.dead = true; scene.remove(n.m); explode(n.p, 10, false); }
    }
    nades = nades.filter((n) => !n.dead);
  }

  // ---------- Vòng lặp ----------
  let last = performance.now(), hudT = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (playing && over === null) step(dt);
    else if (!started || !playing) { // màn chọn: bay vòng quanh căn cứ
      const a = t / 16000;
      camera.position.set(S.BASE.x + Math.sin(a) * 180, 70, S.BASE.z + Math.cos(a) * 180);
      camera.fov = 60; camera.updateProjectionMatrix();
      camera.lookAt(S.BASE.x, 0, S.BASE.z);
      view.visible = false;
    }
    sky.position.copy(camera.position);
    for (const tg of targets) { const d = tg.g.getObjectByName("dish"); if (d && tg.alive) d.rotation.y += dt * 0.8; }
    renderer.render(scene, camera);
  }
  function step(dt) {
    now += dt;
    controlPlayer(dt);
    for (const g of guards) updateGuard(g, dt);
    stepShots(dt);
    if (alarm && now - alarmT > 40 && guards.every((g) => !g.alive || g.state !== "alert")) { alarm = false; say("Địch đã thôi báo động, nhưng vẫn cảnh giác"); }
    for (const tg of targets) if (!tg.alive && (tg.fireT -= dt) > 0 && Math.random() < dt * 8) puff(tg.pos.clone().add(V((Math.random() - 0.5) * 5, 1, (Math.random() - 0.5) * 5)), 1.5, Math.random() < 0.4 ? 0xff8a2a : 0x3a3633, 2, 5);
    for (const f of fx) {
      f.t += dt;
      const k = f.t / f.life;
      f.m.scale.setScalar(f.r * (0.4 + k));
      f.m.position.y += f.rise * dt;
      f.m.material.opacity = Math.max(0, 1 - k);
      if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); f.dead = true; }
    }
    fx = fx.filter((f) => !f.dead);
    for (const r of tracers) if ((r.t -= dt) <= 0) { scene.remove(r.l); r.l.geometry.dispose(); r.dead = true; }
    tracers = tracers.filter((r) => !r.dead);
    updateCamera();
    listen();
    hud(dt);
  }

  // ---------- HUD ----------
  const proj = V();
  function toScreen(p) {
    proj.copy(p).project(camera);
    return { x: (proj.x * 0.5 + 0.5) * hud2.width, y: (-proj.y * 0.5 + 0.5) * hud2.height, front: proj.z < 1 };
  }
  function hud(dt) {
    const k = hud2.width / innerWidth, Wd = hud2.width, H = hud2.height, cx = Wd / 2, cy = H / 2;
    hx.clearRect(0, 0, Wd, H);
    hx.textAlign = "center";
    // mục tiêu
    for (const tg of targets) {
      const s = toScreen(tg.pos.clone().setY(tg.pos.y + 5)), d = Math.round(tg.pos.distanceTo(P.pos));
      if (!s.front) continue;
      const x = clamp(s.x, 30 * k, Wd - 30 * k), y = clamp(s.y, 40 * k, H - 80 * k);
      hx.fillStyle = tg.alive ? "rgba(255,210,70,.95)" : "rgba(120,220,120,.9)";
      hx.beginPath(); hx.moveTo(x, y - 8 * k); hx.lineTo(x + 7 * k, y); hx.lineTo(x, y + 8 * k); hx.lineTo(x - 7 * k, y); hx.fill();
      hx.font = `600 ${12 * k}px system-ui`;
      hx.fillText(tg.alive ? (d < 150 ? `${tg.name} · ${d} m` : `${d} m`) : "✓", x, y - 12 * k); // xa thì chỉ ghi khoảng cách cho đỡ chồng chữ
    }
    for (const g of guards) {
      if (!g.alive) continue;
      const d = g.pos.distanceTo(P.pos), head = g.pos.clone().setY(g.pos.y + 2.1), s = toScreen(head);
      // đánh dấu bằng ống nhòm: thấy xuyên tường
      if (g.marked && s.front) { hx.fillStyle = "rgba(255,70,60,.95)"; hx.beginPath(); hx.moveTo(s.x, s.y + 6 * k); hx.lineTo(s.x - 6 * k, s.y - 4 * k); hx.lineTo(s.x + 6 * k, s.y - 4 * k); hx.fill(); }
      if (s.front && d < 90 && g.state !== "patrol") { hx.font = `800 ${18 * k}px system-ui`; hx.fillStyle = g.state === "alert" ? "#ff3b30" : "#ffd23a"; hx.fillText(g.state === "alert" ? "!" : "?", s.x, s.y - 8 * k); }
      // vạch báo hướng đang bị nhìn thấy
      const rel = angDiff(yawOf(g.pos.x - P.pos.x, g.pos.z - P.pos.z), P.yaw);
      if (g.meter > 0.04) {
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
    $("b-tho").style.width = P.br.v + "%"; $("b-tho").parentElement.classList.toggle("can", P.br.tired);
    const cover = coverAt(P.pos.x, P.pos.z, P.stance) < 1;
    $("tu-the").textContent = { dung: "Đứng", ngoi: "Ngồi", nam: "Nằm" }[P.stance] + (P.slow ? " · Đi chậm" : "") + (cover ? " · Đang ẩn nấp" : "") + (P.st.winded ? " · Mệt!" : "");
    $("vk-ten").textContent = w.ten;
    $("vk-dan").textContent = a ? (P.reloadT > 0 ? "Đang nạp…" : `${a.mag} / ${a.res}`) : w.loai === "nem" ? "× " + P.counts.grenade : w.loai === "bom" ? "× " + P.counts.c4 : "";
    $("vk-do").textContent = `Lựu đạn ${P.counts.grenade} · C4 ${P.counts.c4}${c4s.length ? " (đã đặt " + c4s.length + ", G nổ)" : ""}`;
    const left = targets.filter((t) => t.alive).length;
    $("muc").textContent = `Mục tiêu còn ${left}/3\nHạ ${kills} · Bị phát hiện ${alarms} lần`;
    $("bao").hidden = !alarm;
  }
  function say(text) {
    const s = document.createElement("span");
    s.textContent = text;
    $("log").prepend(s);
    setTimeout(() => s.remove(), 4500);
    while ($("log").children.length > 5) $("log").lastChild.remove();
  }

  // ---------- Bảng chọn ----------
  function cards(el, list, get, set, extra) {
    el.replaceChildren();
    for (const [id, item] of list) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.id = id;
      b.innerHTML = extra(id, item);
      b.onclick = () => { set(id); cards(el, list, get, set, extra); };
      b.setAttribute("aria-pressed", String(get() === id));
      el.append(b);
    }
  }
  const drawGuns = () => cards($("sung"), [["rifle", W.rifle], ["sniper", W.sniper]], () => primary, (v) => (primary = v), (id, w) => `<b>${w.ten}</b><small>${id === "rifle" ? "Bắn liên thanh, 30 viên, ngắm 1.7×" : "Kính 6×, 1 phát hạ ngay, tiếng rất to"}</small>`);
  const drawOutfits = () => {
    const best = Object.entries(S.map().camo).sort((a, b) => a[1] - b[1])[0][0];
    cards($("ao"), Object.entries(S.OUTFITS), () => outfit, (v) => { outfit = v; sleeve.color.set(S.OUTFITS[v].mau); }, (id, o) => `<span class="mau" style="background:linear-gradient(90deg,#${o.mau.toString(16).padStart(6, "0")} 60%,#${o.mau2.toString(16).padStart(6, "0")})"></span><b>${o.ten}</b><small${id === best ? ' class="hop-hop">Hợp bản đồ này' : ">" + (S.map().camo[id] < 0.9 ? "Tạm được" : "Dễ bị lộ")}</small>`);
  };
  for (const [id, m] of Object.entries(S.MAPS)) $("ban-do").append(new Option(m.ten, id));
  function onMap() { $("bd-mo").textContent = S.MAPS[$("ban-do").value].mo; buildWorld($("ban-do").value); guards = []; drawOutfits(); }
  $("ban-do").onchange = onMap;
  drawGuns(); onMap();
  sleeve.color.set(S.OUTFITS[outfit].mau);

  function openPick(paused) {
    playing = false;
    document.exitPointerLock?.();
    $("chon").hidden = false; $("hud").hidden = true; $("touch").hidden = true;
    canvas.style.filter = ""; $("loa").style.opacity = 0; document.body.classList.remove("ong");
    for (const el of document.querySelectorAll("#chon h2, #sung, #ao, .hang-chon, #bd-mo")) el.hidden = paused;
    $("vao").textContent = paused ? "Tiếp tục" : "Bắt đầu nhiệm vụ";
    $("bo").hidden = !paused;
    $("chon-mo").innerHTML = paused ? "Đang tạm dừng." : "Lẻn vào căn cứ địch, đặt bom C4 phá <b>3 mục tiêu</b>: kho đạn, trạm radar, kho xăng. Bắn sẽ lộ vị trí, hãy ẩn nấp.";
  }
  const bo = document.createElement("button");
  bo.id = "bo"; bo.type = "button"; bo.className = "ve"; bo.style.cssText = "border:0;background:none;cursor:pointer;display:block;margin:10px auto 0;font:inherit"; bo.textContent = "Bỏ nhiệm vụ, chọn lại"; bo.hidden = true;
  $("vao").after(bo);
  bo.onclick = () => { started = false; for (const g of guards) group.remove(g.g); guards = []; openPick(false); };
  function pause() { if (playing && over === null) openPick(true); }
  $("thoat").onclick = pause;
  $("vao").onclick = () => {
    initAudio();
    if (!started || over !== null) newMission();
    $("chon").hidden = true; $("hud").hidden = false; $("touch").hidden = !touch;
    playing = true;
    last = performance.now();
    if (!touch) canvas.requestPointerLock?.();
  };
  function end(win) {
    if (over !== null) return;
    over = win;
    playing = false;
    document.exitPointerLock?.();
    canvas.style.filter = ""; $("loa").style.opacity = 0; document.body.classList.remove("ong");
    const m = Math.floor(now / 60), s = Math.floor(now % 60);
    const rank = alarms === 0 ? "Bóng ma (không bị phát hiện lần nào)" : alarms <= 1 ? "Sát thủ" : "Chiến binh";
    setTimeout(() => {
      $("ket-ten").textContent = win ? "Hoàn thành nhiệm vụ!" : "Bạn đã hi sinh";
      $("ket-mo").textContent = win ? `Thời gian ${m} phút ${s} giây · Hạ ${kills} lính · Bị phát hiện ${alarms} lần. Danh hiệu: ${rank}.` : `Phá được ${targets.filter((t) => !t.alive).length}/3 mục tiêu, hạ ${kills} lính. Thử nấp kỹ hơn, đi chậm và tránh bắn súng to.`;
      $("ket").hidden = false; $("hud").hidden = true; $("touch").hidden = true;
    }, win ? 600 : 1200);
  }
  $("lai").onclick = () => { $("ket").hidden = true; started = false; openPick(false); };
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

  window.chienSi = { P, get guards() { return guards; }, get targets() { return targets; }, get over() { return over; }, get alarm() { return alarm; }, step, fire, placeC4, detonate, setWeapon };
  requestAnimationFrame(frame);
})();
