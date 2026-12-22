// Loạn chiến: trận đánh 3D trên hòn đảo. Phe Xanh (căn cứ bên trái) đấu phe Đỏ (bên phải).
// Người chơi lái xe tăng hoặc máy bay, quân hai bên do máy điều khiển. Phá Sở chỉ huy địch để thắng.
// Online: chủ phòng chạy cả trận và gửi ảnh chụp trận; khách tự lái xe của mình rồi gửi vị trí, lệnh bắn.
(() => {
  const T = window.Pho3D, S = window.LoanChienSim, U = S.UNITS, NM = window.NheMay;
  const $ = (id) => document.getElementById(id);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const touch = matchMedia("(pointer: coarse)").matches, hi = !touch; // máy tính: bật bóng đổ, nhiều chi tiết hơn
  const TYPES = Object.keys(U);

  // ---------- Cảnh 3D ----------
  const canvas = $("c");
  const renderer = new T.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  if (hi) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
  const scene = new T.Scene();
  const HORIZON = 0xcfe9ff;
  scene.fog = new T.Fog(HORIZON, 380, 1500);
  const camera = new T.PerspectiveCamera(62, 1, 0.5, 4000);
  scene.add(new T.HemisphereLight(0xdcefff, 0x5d6b3a, 1.0));
  const sun = new T.DirectionalLight(0xfff1d6, 2.1), SUN_OFF = V(-260, 380, 180);
  sun.position.copy(SUN_OFF);
  if (hi) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 1100 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.6;
  }
  scene.add(sun, sun.target);
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  // Bầu trời: vòm chuyển màu từ xanh đậm trên đỉnh xuống trắng xanh ở chân trời, có mặt trời.
  const sky = (() => {
    const g = new T.SphereGeometry(3200, 32, 16), p = g.attributes.position, col = [], c = new T.Color(), top = new T.Color(0x2f86de), low = new T.Color(HORIZON);
    for (let i = 0; i < p.count; i++) { const k = Math.max(0, p.getY(i) / 3200); c.copy(low).lerp(top, Math.pow(k, 0.6)); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
    const disc = new T.Mesh(new T.SphereGeometry(90, 16, 8), new T.MeshBasicMaterial({ color: 0xfff6d8, fog: false }));
    disc.position.copy(SUN_OFF).normalize().multiplyScalar(3000);
    m.add(disc);
    m.renderOrder = -1;
    scene.add(m);
    return m;
  })();
  // Mây: cụm khối cầu dẹt, trôi chậm.
  const CLOUDS = hi ? 46 : 24, clouds = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xa9bccb, emissiveIntensity: 0.55, transparent: true, opacity: 0.92 }), CLOUDS * 5);
  clouds.frustumCulled = false;
  for (let i = 0; i < CLOUDS; i++) {
    const cx = (Math.random() - 0.5) * 2600, cy = 230 + Math.random() * 120, cz = (Math.random() - 0.5) * 1800, m = new T.Matrix4();
    for (let k = 0; k < 5; k++) {
      m.makeScale(30 + Math.random() * 30, 12 + Math.random() * 8, 22 + Math.random() * 20).setPosition(cx + (k - 2) * 26 + Math.random() * 10, cy + Math.random() * 8, cz + Math.random() * 20);
      clouds.setMatrixAt(i * 5 + k, m);
    }
  }
  scene.add(clouds);
  // Biển có sóng: dời đỉnh mỗi khung hình, đổ bóng phẳng nên không phải tính lại pháp tuyến.
  const sea = new T.Mesh(new T.PlaneGeometry(2800, 2000, hi ? 110 : 60, hi ? 80 : 44).rotateX(-Math.PI / 2),
    new T.MeshPhongMaterial({ color: 0x1b7fc4, transparent: true, opacity: 0.86, shininess: 110, specular: 0xbfe3ff, flatShading: true }));
  sea.position.y = 0.05;
  scene.add(sea);
  const deep = new T.Mesh(new T.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0x1872b3 }));
  deep.position.y = -0.4;
  scene.add(deep);
  const seaBase = sea.geometry.attributes.position.array.slice();
  function waves(t) {
    const a = sea.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = seaBase[i * 3], z = seaBase[i * 3 + 2];
      a.array[i * 3 + 1] = Math.sin(x * 0.045 + t * 1.3) * 0.35 + Math.cos(z * 0.05 + t * 1.1) * 0.3;
    }
    a.needsUpdate = true;
  }

  // ---------- Bản đồ: mặt đất, cây, đá, làng ----------
  let mapGroup = null, builtMap = "";
  const mapBg = document.createElement("canvas");
  mapBg.width = 180; mapBg.height = 112;
  const slopeAt = (x, z) => Math.hypot(S.height(x + 3, z) - S.height(x - 3, z), S.height(x, z + 3) - S.height(x, z - 3)) / 6;
  function buildMap(id) {
    S.setMap(id);
    if (builtMap === id) return;
    builtMap = id;
    if (mapGroup) { scene.remove(mapGroup); mapGroup.traverse((o) => { o.geometry?.dispose(); }); }
    mapGroup = new T.Group();
    const info = S.map(), P = info.pal;
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // Mặt đất: màu theo độ cao, độ dốc (cát, cỏ, rừng, đá, tuyết, sân bê tông, ô ruộng).
    const g = new T.PlaneGeometry(S.SIZE.w, S.SIZE.d, hi ? 340 : 220, hi ? 206 : 134).rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = [], c = new T.Color();
    const sand = new T.Color(P.sand), grass = new T.Color(P.grass), forest = new T.Color(P.forest), rock = new T.Color(P.rock), snow = new T.Color(0xeef1f3), pad = new T.Color(0xa7a59c), fieldA = new T.Color(0xc2c860), fieldB = new T.Color(0x5e9e3e);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = S.height(x, z), slope = slopeAt(x, z);
      p.setY(i, h);
      if (h < 1.6) c.copy(sand);
      else c.copy(grass).lerp(forest, Math.min(1, Math.max(0, (h - 4) / 30)));
      if (info.fields && h > 1.6 && slope < 0.15) { const f = Math.sin(x * 0.035) * Math.sin(z * 0.045 + Math.sin(x * 0.01)); c.lerp(f > 0 ? fieldA : fieldB, Math.min(0.5, Math.abs(f) * 2)); }
      if (slope > 0.45) c.lerp(rock, Math.min(1, (slope - 0.45) * 2.5));
      const snowLine = info.snow || 72;
      if (h > snowLine) c.lerp(snow, Math.min(1, (h - snowLine) / 14));
      const bd = Math.min(Math.hypot(x - S.BASE_X, z - S.BASE_Z), Math.hypot(x + S.BASE_X, z - S.BASE_Z));
      if (bd < 75) c.lerp(pad, 0.55 * Math.min(1, (75 - bd) / 15));
      c.offsetHSL(0, 0, Math.sin(x * 1.7 + z * 1.3) * 0.018 + Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.025);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const land = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }));
    land.receiveShadow = true;
    mapGroup.add(land);
    // Cây, đá: InstancedMesh cho nhẹ máy.
    function scatter(geo, material, n, ok, scale, shadow) {
      n = Math.round(n);
      if (!n) return;
      const mesh = new T.InstancedMesh(geo, material, n), m = new T.Matrix4(), q = new T.Quaternion(), s = V();
      let k = 0;
      for (let tries = 0; k < n && tries < n * 30; tries++) {
        const x = (rnd() - 0.5) * S.SIZE.w, z = (rnd() - 0.5) * S.SIZE.d, h = S.height(x, z);
        if (!ok(x, z, h)) continue;
        const sc = scale();
        q.setFromAxisAngle(V(0, 1, 0), rnd() * 6.3);
        m.compose(V(x, h - 0.4, z), q, s.set(sc, sc * (0.8 + rnd() * 0.4), sc));
        mesh.setMatrixAt(k++, m);
      }
      mesh.count = k;
      mesh.castShadow = shadow && hi;
      mesh.receiveShadow = hi;
      mapGroup.add(mesh);
    }
    const away = (x, z) => Math.abs(Math.abs(x) - S.BASE_X) > 130 || Math.abs(z - S.BASE_Z) > 130;
    const inPass = (x, z) => info.route === "pass" && Math.abs(x) < 120 && info.passes.some((pz) => Math.abs(z - pz) < 30);
    const k = info.trees * (hi ? 1 : 0.42);
    const treeOk = (x, z, h) => h > 2.5 && h < 60 && away(x, z) && !inPass(x, z) && slopeAt(x, z) < 0.9;
    scatter(new T.ConeGeometry(2.3, 8, 7).translate(0, 6, 0), new T.MeshLambertMaterial({ color: 0x2c6a2b }), 900 * k, treeOk, () => 0.7 + rnd() * 0.9, true);
    scatter(new T.IcosahedronGeometry(3, 0).translate(0, 5.5, 0), new T.MeshLambertMaterial({ color: 0x4d8f33, flatShading: true }), 500 * k, (x, z, h) => h > 2 && h < 30 && away(x, z) && !inPass(x, z), () => 0.7 + rnd() * 0.6, true);
    if (hi) scatter(new T.CylinderGeometry(0.35, 0.5, 4, 5).translate(0, 2, 0), new T.MeshLambertMaterial({ color: 0x6b4a2b }), 500 * info.trees, (x, z, h) => h > 2 && h < 30 && away(x, z), () => 0.8, false);
    scatter(new T.DodecahedronGeometry(2.2, 0), new T.MeshLambertMaterial({ color: P.rock, flatShading: true }), (hi ? 260 : 120) * (S.mapId() === "hiem" ? 2.5 : 1), (x, z, h) => h > 1 && away(x, z), () => 0.4 + rnd() * 1.6, true);
    // Làng nhỏ: nhà tường vàng mái đỏ.
    const walls = [];
    for (const [cx, cz] of [[-380, 230], [-300, -260], [330, 250], [390, -230], [-520, 300], [520, -300], [-150, -380], [160, 380]]) {
      for (let j = 0; j < 7; j++) {
        const x = cx + (rnd() - 0.5) * 70, z = cz + (rnd() - 0.5) * 60, h = S.height(x, z);
        if (h > 1.5 && slopeAt(x, z) < 0.3) walls.push([x, h, z, rnd() * 3]);
      }
    }
    if (walls.length) {
      const wall = new T.InstancedMesh(new T.BoxGeometry(8, 5, 6).translate(0, 2.5, 0), new T.MeshLambertMaterial({ color: 0xead9a6 }), walls.length);
      const roof = new T.InstancedMesh(new T.ConeGeometry(6.2, 3.4, 4).rotateY(Math.PI / 4).scale(1.25, 1, 0.95).translate(0, 6.7, 0), new T.MeshLambertMaterial({ color: 0xb8432d, flatShading: true }), walls.length);
      const m = new T.Matrix4();
      walls.forEach(([x, h, z, r], i) => { m.makeRotationY(r).setPosition(x, h - 0.3, z); wall.setMatrixAt(i, m); roof.setMatrixAt(i, m); });
      for (const o of [wall, roof]) { o.castShadow = o.receiveShadow = hi; mapGroup.add(o); }
    }
    scene.add(mapGroup);
    renderer.compile(scene, camera); // dựng sẵn chương trình vẽ, khỏi khựng lúc bắn phát đầu
    // Ảnh nền bản đồ nhỏ: tô màu theo độ cao.
    const ctx = mapBg.getContext("2d"), img = ctx.createImageData(180, 112), sx = 180 / (S.SIZE.w + 160), sz = 112 / (S.SIZE.d + 100);
    for (let py = 0; py < 112; py++) for (let px = 0; px < 180; px++) {
      const h = S.height((px - 90) / sx, (py - 56) / sz), o = (py * 180 + px) * 4;
      const rgb = h < 0 ? [38, 120, 190] : h < 1.6 ? [220, 200, 140] : h > 45 ? [150, 140, 125] : [80 + h, 160 - h, 70];
      img.data.set([...rgb, 255], o);
    }
    ctx.putImageData(img, 0, 0);
  }

  // ---------- Mô hình phương tiện ----------
  const TEAM = [0x2f78d6, 0xcf3b31], TEAM_NAME = ["Xanh", "Đỏ"];
  const mat = (c) => new T.MeshLambertMaterial({ color: c });
  const M = { track: mat(0x1d2124), metal: mat(0x7c858b), wheel: mat(0x3c4247), dark: mat(0x2b3034), white: mat(0xf0f0f0), glass: new T.MeshPhongMaterial({ color: 0x9fd8ff, shininess: 120, specular: 0xffffff }), wall: mat(0xd8d0bc), roof: mat(0x6d625a), bomb: mat(0x3b4045) };
  const TM = TEAM.map((c) => mat(c)), TD = TEAM.map((c) => mat(new T.Color(c).multiplyScalar(0.62)));
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const cyl = (r1, r2, h, m, seg = 12) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m);
  const TANK_SHAPE = { // dài, rộng, cao thân; rộng/dài tháp; dài/to nòng
    tank_nhe: [6, 3.8, 1.2, 2.4, 2.6, 3.6, 0.18],
    tank: [7.2, 4.4, 1.4, 3, 3.3, 4.8, 0.24],
    tank_nang: [8.6, 5.2, 1.8, 3.8, 4.2, 5.8, 0.34],
    tank_td: [8, 4.6, 1.3, 3.6, 4.2, 7, 0.3],
    tank_pk: [7, 4.2, 1.4, 2.8, 2.8, 3.6, 0.14],
    tank_tg: [7, 4, 1.7, 2.2, 2.2, 3, 0.12],
    arty_tl: [7.5, 4.2, 1.4, 3.2, 3.4, 0.6, 0.08],
  };
  const moulds = new Map(); // mỗi loại xe dựng và gộp một lần, các xe sau dùng chung hình
  function build(type, team) {
    const key = type + team;
    if (!moulds.has(key)) {
      const m = makeModel(type, team);
      if (m.turret) { m.turret.name = "thap"; NM.gop(T, m.turret); }
      if (m.rotor) { m.rotor.name = "quat"; NM.gop(T, m.rotor); }
      for (const p of m.props) { p.name = "chong"; NM.gop(T, p); }
      moulds.set(key, NM.gop(T, m.g, [m.turret, m.rotor, ...m.props]));
    }
    const g = moulds.get(key).clone();
    return { g, turret: g.getObjectByName("thap"), rotor: g.getObjectByName("quat"), props: g.children.filter((o) => o.name === "chong") };
  }
  function makeModel(type, team) {
    const g = new T.Group(), tc = TM[team], td = TD[team], props = [];
    g.rotation.order = "YXZ";
    let turret = null, gun = null, rotor = null;
    if (TANK_SHAPE[type]) {
      const [L, W, H, tw, tl, bl, br] = TANK_SHAPE[type];
      for (const sx of [-1, 1]) {
        g.add(box(0.9, 1.2, L, M.track, sx * (W / 2 - 0.2), 0.65, 0), box(1, 0.18, L - 0.6, td, sx * (W / 2 - 0.2), 1.35, 0));
        for (let k = 0; k < 5; k++) { const w = cyl(0.5, 0.5, 0.3, M.wheel, 10); w.rotation.z = Math.PI / 2; w.position.set(sx * (W / 2 + 0.3), 0.6, (k - 2) * (L / 5.4)); g.add(w); }
      }
      const hull = box(W - 1.4, H, L - 0.2, tc, 0, 1.2 + H / 2, 0);
      const glacis = box(W - 1.4, 0.3, 1.8, tc, 0, 1.2 + H * 0.65, -L / 2 + 0.3);
      glacis.rotation.x = -0.6;
      g.add(hull, glacis, box(W - 1.5, 0.4, 1.4, td, 0, 1.3 + H, L / 2 - 0.9));
      for (const x of [-0.8, 0.8]) g.add(box(0.5, 0.25, 0.6, M.dark, x, 1.25 + H, L / 2 - 0.3)); // ống xả
      turret = new T.Group(); turret.position.set(0, 1.3 + H + 0.55, type === "tank_td" ? -0.6 : 0);
      const casemate = type === "tank_td";
      turret.add(box(tw, casemate ? 1.3 : 1.1, tl, tc), box(tw * 0.5, 0.4, tl * 0.4, td, 0, 0.7, 0.5));
      if (!casemate) { const hatch = cyl(0.45, 0.45, 0.25, M.dark, 10); hatch.position.set(tw * 0.22, 0.65, 0.4); turret.add(hatch); }
      gun = new T.Group(); gun.position.set(0, 0.1, -tl / 2);
      for (const x of type === "tank_pk" ? [-0.4, 0.4] : [0]) {
        const b = cyl(br, br * 1.15, bl, M.metal); b.rotation.x = Math.PI / 2; b.position.set(x, 0, -bl / 2); gun.add(b);
        if (type !== "tank_pk") { const brake = cyl(br * 1.5, br * 1.5, 0.5, M.dark); brake.rotation.x = Math.PI / 2; brake.position.set(x, 0, -bl); gun.add(brake); }
      }
      if (type === "arty_tl") { // giàn phóng 6 ống
        const pod = new T.Group(); pod.position.set(0, 1, 0.6); pod.rotation.x = 0.55;
        pod.add(box(2.6, 1.4, 3.4, M.dark));
        for (let k = 0; k < 6; k++) { const tube = cyl(0.28, 0.28, 0.2, M.metal, 8); tube.rotation.x = Math.PI / 2; tube.position.set(-0.85 + (k % 3) * 0.85, -0.3 + Math.floor(k / 3) * 0.6, -1.72); pod.add(tube); }
        turret.add(pod);
      }
      if (type === "tank_pk") { gun.rotation.x = 0.55; const dish = cyl(1, 1, 0.15, M.metal, 14); dish.rotation.x = 1.2; dish.position.set(0, 1.4, 1); turret.add(dish); }
      turret.add(gun); g.add(turret);
    } else if (type === "heli") {
      const body = cyl(1.3, 1.1, 5, tc, 14); body.rotation.x = Math.PI / 2; g.add(body);
      g.add(box(1.6, 1.2, 1.6, M.glass, 0, 0.3, -2.6), box(0.5, 0.9, 1.8, td, 0, 1.2, 0.4));
      const boom = cyl(0.4, 0.2, 7, tc, 10); boom.rotation.x = Math.PI / 2; boom.position.set(0, 0.3, 5.5); g.add(boom);
      g.add(box(0.15, 2, 1.2, td, 0, 1.2, 8.6), box(2.4, 0.12, 0.8, td, 0, 0.4, 8.2), box(0.1, 2.2, 0.3, M.dark, 0.35, 1, 8.9));
      for (const x of [-1, 1]) { g.add(box(0.15, 0.15, 5, M.dark, x * 1.2, -1.7, 0), box(0.1, 0.8, 0.1, M.dark, x * 1.1, -1.3, -1.2), box(0.1, 0.8, 0.1, M.dark, x * 1.1, -1.3, 1.2)); }
      g.add(box(5.2, 0.2, 1, td, 0, -0.3, 0.2));
      for (const x of [-2.3, 2.3]) { const pod = cyl(0.35, 0.35, 1.8, M.dark, 8); pod.rotation.x = Math.PI / 2; pod.position.set(x, -0.6, 0); g.add(pod); }
      const gunPod = cyl(0.12, 0.12, 1.4, M.dark, 6); gunPod.rotation.x = Math.PI / 2; gunPod.position.set(0, -1, -3); g.add(gunPod);
      rotor = new T.Group(); rotor.position.y = 1.85;
      rotor.add(box(13, 0.08, 0.45, M.dark), box(0.45, 0.08, 13, M.dark), cyl(0.2, 0.2, 0.5, M.metal, 8));
      g.add(rotor);
    } else if (U[type].loai === "bay") {
      const big = type === "plane_no", wide = type === "plane_ck", fast = type === "plane_tk";
      const len = big ? 14 : wide ? 10 : fast ? 10.5 : 9.5, r = big ? 1.4 : wide ? 1.05 : fast ? 0.8 : 0.85;
      const body = cyl(r, r * 0.5, len, tc, 14); body.rotation.x = Math.PI / 2; g.add(body);
      const nose = cyl(0.25, r, 1.6, M.dark); nose.rotation.x = -Math.PI / 2; nose.position.z = -len / 2 - 0.8; g.add(nose);
      const span = big ? 26 : wide ? 13 : fast ? 10 : 11, chord = big ? 3.4 : wide ? 2.6 : 2.2;
      const wing = box(span, 0.3, chord, tc, 0, -0.2, big ? -1 : fast ? 0 : -0.6);
      if (fast) { // cánh xuôi về sau
        const lw = box(span / 2, 0.28, chord, tc, -span / 4, -0.2, 0.6), rw = box(span / 2, 0.28, chord, tc, span / 4, -0.2, 0.6);
        lw.rotation.y = -0.38; rw.rotation.y = 0.38; g.add(lw, rw);
      } else g.add(wing);
      g.add(box(span * 0.36, 0.22, 1.3, tc, 0, 0.2, len / 2 - 0.4));
      for (const x of big ? [-2.6, 2.6] : [0]) g.add(box(0.22, big ? 3 : 2, 1.6, td, x, big ? 1.6 : 1.1, len / 2 - 0.5));
      g.add(box(r * 1.1, 0.7, big ? 2.6 : 1.8, M.glass, 0, r * 0.75, -len / 2 + (big ? 2 : 3)));
      if (!fast) for (const x of [-span * 0.3, span * 0.3]) g.add(box(span * 0.12, 0.32, chord * 1.02, td, x, -0.18, big ? -1 : -0.6)); // sọc đậm trên cánh
      const prop = (x, z) => { const q = new T.Group(); q.position.set(x, 0, z); q.add(box(0.2, 3.2, 0.12, M.dark), box(3.2, 0.2, 0.12, M.dark)); props.push(q); return q; };
      if (big) for (const x of [-8, -4, 4, 8]) { const en = cyl(0.65, 0.55, 3, M.dark); en.rotation.x = Math.PI / 2; en.position.set(x, -0.3, -2.4); g.add(en, prop(x, -4)); }
      else g.add(prop(0, -len / 2 - 1.6));
      if (fast) for (const x of [-2.4, 2.4]) { const b = cyl(0.12, 0.12, 2.4, M.dark, 6); b.rotation.x = Math.PI / 2; b.position.set(x, -0.25, -1); g.add(b); }
      else if (type === "plane") for (const x of [-3.2, 3.2]) { const b = cyl(0.18, 0.18, 2.2, M.white, 6); b.rotation.x = Math.PI / 2; b.position.set(x, -0.6, -0.4); g.add(b); }
      else for (const x of big ? [-1, 1] : [-2.2, 2.2]) { const b = cyl(0.35, 0.35, 2.2, M.bomb, 8); b.rotation.x = Math.PI / 2; b.position.set(x, -r - 0.3, 0); g.add(b); }
    } else if (type === "tower") {
      const base = cyl(3, 3.8, 6, M.wall); base.position.y = 3; g.add(base);
      g.add(box(7, 0.7, 7, tc, 0, 6.3, 0));
      for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.add(box(1, 1.2, 1, M.wall, x, 7.2, z));
      turret = new T.Group(); turret.position.y = 7.6;
      turret.add(box(2.6, 1.4, 2.6, M.metal));
      gun = new T.Group();
      for (const x of [-0.5, 0.5]) { const b = cyl(0.18, 0.18, 4, M.dark); b.rotation.x = Math.PI / 2; b.position.set(x, 0.2, -2.2); gun.add(b); }
      turret.add(gun); g.add(turret);
    } else if (type === "hq") {
      g.add(box(22, 9, 16, M.wall, 0, 4.5, 0), box(23, 1.2, 17, M.roof, 0, 9.6, 0), box(22.2, 1.4, 16.2, tc, 0, 2, 0));
      g.add(box(6, 4, 0.3, M.glass, 0, 5, -8.1), box(6, 4, 0.3, M.glass, -7, 5, -8.1), box(6, 4, 0.3, M.glass, 7, 5, -8.1), box(4, 3, 4, M.wall, 6, 11.7, 3));
      const pole = cyl(0.15, 0.15, 12, M.metal); pole.position.set(-8, 16, -5); g.add(pole);
      g.add(box(4, 2.4, 0.15, tc, -6, 20.6, -5));
      const dish = cyl(1.6, 1.6, 0.2, M.metal, 16); dish.rotation.x = 1; dish.position.set(6, 14.4, 3); g.add(dish);
      for (const [x, z] of [[-14, 10], [14, 10], [-14, -10], [14, -10]]) g.add(box(4, 1.4, 1.4, M.roof, x, 0.7, z)); // bao cát
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = hi; o.receiveShadow = hi && U[type].loai === "nha"; } });
    return { g, turret, props, rotor };
  }

  // ---------- Thực thể ----------
  const BODY = { tank_nhe: [3.4, 1.4, 2.4], tank: [3.9, 1.6, 2.9], tank_nang: [4.6, 1.9, 3.4], tank_td: [4.3, 1.5, 2.9], tank_pk: [3.8, 1.6, 2.9], tank_tg: [3.6, 1.4, 2.7], arty_tl: [3.8, 1.5, 2.9], heli: [5.5, 0, 0], plane_tk: [5, 0, 0], plane: [5, 0, 0], plane_ck: [5.5, 0, 0], plane_no: [8.5, 0, 0], tower: [5, 4, 7.6], hq: [14, 5, 0] }; // [bán kính trúng, tâm cao, nòng cao]
  const isAir = (t) => U[t].loai === "bay", isGround = (t) => U[t].loai === "dat", isBuilding = (t) => U[t].loai === "nha";
  let ents = [], shots = [], me = null, pick = "tank", level = 1, playing = false, world = false, over = null, kills = 0, waveT = 0, wave = 0, respawnAt = 0, now = 0, nextId = 1, gen = 0, myTeam = 0;
  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
  const fwd = (yaw, pitch = 0) => V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const clamp = (v, a) => Math.max(-a, Math.min(a, v));
  const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ground = (x, z) => Math.max(S.height(x, z), 0);

  function spawn(type, team, x, z, opt = {}) {
    const u = U[type], m = build(type, team), passes = S.map().passes, face = team ? Math.PI / 2 : -Math.PI / 2;
    const e = { id: opt.id ?? nextId++, type, team, ai: opt.ai ?? true, owner: opt.owner ?? -1, hp: u.hp, max: u.hp, yaw: face, pitch: 0, roll: 0,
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
    const bx = baseX(team);
    if (isAir(type)) return [bx - toward(team) * 60, (Math.random() - 0.5) * 120];
    for (let i = 0; i < 20; i++) {
      const x = bx + toward(team) * (30 + Math.random() * 35), z = S.BASE_Z + (Math.random() - 0.5) * 110;
      if (S.height(x, z) > 2 && !ents.some((o) => isBuilding(o.type) && Math.hypot(o.pos.x - x, o.pos.z - z) < BODY[o.type][0] + 5)) return [x, z];
    }
    return [bx + toward(team) * 60, S.BASE_Z];
  }
  const hq = (team) => ents.find((e) => e.type === "hq" && e.team === team);
  function clearWorld() {
    for (const e of ents) scene.remove(e.g);
    for (const w of wrecks) scene.remove(w.g);
    for (const f of flags) scene.remove(f.g);
    wrecks = []; debris = []; flags = [];
    for (const s of shots) scene.remove(s.m);
    fx.clear();
    ents = []; shots = []; me = null;
  }
  function setup() {
    clearWorld();
    buildMap($("ban-do").value);
    kills = 0; wave = 0; waveT = 3; over = null; world = true; gen++;
    mode = $("che-do").value;
    if (mode === "co") makeFlags();
    for (const team of [0, 1]) {
      const bx = baseX(team), t = toward(team);
      spawn("hq", team, bx - t * 10, S.BASE_Z);
      spawn("tower", team, bx + t * 45, S.BASE_Z - 40);
      spawn("tower", team, bx + t * 45, S.BASE_Z + 40);
      spawn("tower", team, bx - t * 20, S.BASE_Z - 55);
      spawn("tower", team, bx - t * 20, S.BASE_Z + 55);
    }
  }

  // ---------- Âm thanh (tự tạo, không cần tệp) ----------
  let ac = null;
  const noise = {};
  function sound(kind, at) {
    if (!ac) return;
    const d = at ? camera.position.distanceTo(at) : 0, vol = Math.max(0, 1 - d / 600) * (kind === "boom" ? 0.9 : kind === "ting" ? 0.35 : 0.22);
    if (vol < 0.02) return;
    if (kind === "ting") { // đạn nảy khỏi giáp
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 1900; g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.25);
      return;
    }
    const long = kind === "boom", b = noise[long] ||= ac.createBuffer(1, ac.sampleRate * (long ? 1 : 0.14), ac.sampleRate);
    if (!b.ready) {
      const data = b.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** (long ? 2 : 4);
      b.ready = true;
    }
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = b; f.type = "lowpass"; f.frequency.value = kind === "boom" ? 480 : kind === "gun" ? 2800 : 1200; g.gain.value = vol;
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
  }

  // ---------- Hiệu ứng ----------
  const fx = NM.khoi(T, scene, hi ? 400 : 180), puff = fx.add;
  function boom(p, r, water) {
    if (water) { puff(p, r * 0.8, 0xffffff, 1, 7); puff(p, r * 0.5, 0xd9f1ff, 1.4, 12); return sound("boom", p); }
    puff(p, r, 0xffb13a, 0.4);
    puff(p, r * 0.6, 0xfff0a0, 0.22);
    for (let k = 0; k < (r > 10 ? 5 : 3); k++) puff(p.clone().add(V((Math.random() - 0.5) * r, r * 0.3, (Math.random() - 0.5) * r)), r * (0.7 + Math.random() * 0.6), 0x4d4a46, 1.8 + Math.random(), 5);
    sound("boom", p);
  }
  const shotGeo = new T.SphereGeometry(0.35, 6, 4), bombGeo = new T.CylinderGeometry(0.35, 0.35, 2.2, 8).rotateX(Math.PI / 2);
  const SHOT_MAT = { gun: new T.MeshBasicMaterial({ color: 0xffe27a }), shell: new T.MeshBasicMaterial({ color: 0xfff1b0 }), rocket: new T.MeshBasicMaterial({ color: 0xff7a2a }), bomb: M.bomb };
  const KINDS = ["gun", "shell", "rocket", "bomb"];

  // ---------- Bắn ----------
  function muzzle(e) {
    const b = BODY[e.type];
    if (isAir(e.type)) return e.pos.clone().add(fwd(e.yaw, e.pitch).multiplyScalar(e.type === "plane_no" ? 9 : 6)).add(V(0, -0.6, 0));
    return e.pos.clone().add(V(0, b[2], 0)).add(fwd(e.aimYaw).multiplyScalar(TANK_SHAPE[e.type]?.[5] ?? 4));
  }
  const myId = () => (net ? net.id : 0);
  // ownerEnt: xe bắn ra viên đạn. visual: khách chỉ vẽ, máu do chủ phòng tính.
  function addShot(p, v, w, team, ownerEnt, visual) {
    const tough = net ? 0.85 : team !== myTeam ? [0.6, 0.85, 1.1][level] : 1; // đạn của quân máy yếu hơn ở mức dễ
    const s = { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, g: w.g, kind: w.kind, ap: w.ap, dmg: w.dmg * (ownerEnt?.ai ? tough : 1), r: w.r, team, owner: ownerEnt, visual, life: w.kind === "gun" ? 1.4 : 30, trail: 0 };
    s.m = new T.Mesh(w.kind === "bomb" ? bombGeo : shotGeo, SHOT_MAT[w.kind]);
    if (w.kind === "gun") s.m.scale.set(0.45, 0.45, 3);
    if (w.kind === "rocket") s.m.scale.set(0.6, 0.6, 2.4);
    s.m.position.copy(p);
    scene.add(s.m);
    shots.push(s);
    if (w.kind === "shell") puff(p, 1.5, 0xfff0b0, 0.14);
    sound(w.kind === "gun" ? "gun" : "shot", p);
    if (net?.host && !visual) newShots.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), +v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1), KINDS.indexOf(w.kind), team, ownerEnt?.owner ?? -1]);
    return s;
  }
  function fire(e, w, vel) {
    if (w.salvo && !e.salvoing) e.salvoQ = { n: w.salvo - 1, vel: vel.clone(), w, t: 0.2 }; // phóng loạt: các quả sau bắn nối tiếp trong step
    const p = muzzle(e);
    addShot(p, vel, w, e.team, e, !!net && !net.host);
    if (e === me && net && !net.host) netSend({ t: "fire", w: w === U[e.type].alt ? 1 : 0, p: p.toArray().map((n) => +n.toFixed(2)), v: vel.toArray().map((n) => +n.toFixed(2)) });
  }
  // Vận tốc đầu đạn để rơi đúng điểm P (đạn có trọng lực), hoặc bay thẳng (súng máy).
  function velTo(from, P, w) {
    const dx = P.x - from.x, dz = P.z - from.z, d = Math.hypot(dx, dz) || 1;
    if (!w.g) return P.clone().sub(from).normalize().multiplyScalar(w.v);
    const a = S.aimAngle(d, P.y - from.y, w.v, w.g, !!w.salvo); // pháo tên lửa bắn cầu vồng
    return V((dx / d) * Math.cos(a) * w.v, Math.sin(a) * w.v, (dz / d) * Math.cos(a) * w.v);
  }
  const ERR = [0.07, 0.045, 0.028];
  function aiShoot(e, t, w) {
    const from = muzzle(e), tp = t.pos.clone().add(V(0, BODY[t.type][1], 0));
    tp.add(t.vel.clone().multiplyScalar(from.distanceTo(tp) / (w.v * 0.9)));
    const err = (net ? 0.045 : e.team !== myTeam ? ERR[level] : 0.04) * (isAir(t.type) ? 0.5 : 1), d = from.distanceTo(tp);
    tp.x += (Math.random() - 0.5) * err * d; tp.z += (Math.random() - 0.5) * err * d; tp.y += (Math.random() - 0.5) * err * d * 0.5;
    fire(e, w, velTo(from, tp, w));
  }

  let hinted = false;
  function damage(e, n, by) {
    if (e.dead || over !== null) return;
    if (e.type === "hq" && by) {
      const towers = ents.filter((o) => o.type === "tower" && o.team === e.team && !o.dead).length;
      n *= S.hqMult(towers, wave);
      if (by === me && towers && !hinted) { hinted = true; say("Sở chỉ huy còn tháp pháo che chắn, phá tháp trước!"); }
    }
    e.hp -= n;
    if (e === me && n >= 2) flashHurt();
    if (e.hp <= 0) kill(e, by);
  }
  function flashHurt() { document.body.classList.remove("dau"); void document.body.offsetWidth; document.body.classList.add("dau"); }
  function kill(e, by) {
    e.dead = true;
    scene.remove(e.g);
    const r = e.type === "hq" ? 28 : e.type === "tower" ? 14 : e.type === "plane_no" ? 14 : 9;
    boom(e.pos.clone().add(V(0, 2, 0)), r, false);
    shrapnel(e.pos.clone().add(V(0, 2, 0)), isBuilding(e.type) ? 16 : 9, isBuilding(e.type) ? 1.6 : 0.7);
    makeWreck(e);
    const killer = by?.owner ?? -1;
    if (net?.host) events.push(["kill", TYPES.indexOf(e.type), e.team, killer, +e.pos.x.toFixed(1), +e.pos.y.toFixed(1), +e.pos.z.toFixed(1), r]);
    announceKill(e.type, e.team, killer);
    if (e === me) meDown();
    if (e.type === "hq") end(1 - e.team);
  }
  function announceKill(type, team, killer) {
    const who = U[type].ten + " " + TEAM_NAME[team];
    if (killer === myId() && team !== myTeam) { kills++; say("Bạn hạ " + who + "!"); }
    else if (isBuilding(type)) say(who + " bị phá!");
    else if (killer > 0 && net) say((killer === 0 ? "Chủ phòng" : "Người chơi " + killer) + " hạ " + who);
  }
  function meDown() {
    say("Bạn bị hạ. Chọn lại phương tiện…");
    respawnAt = performance.now() / 1000 + 3;
    me = null;
    setTimeout(() => over === null && openPick(true), 900);
  }
  // Báo chỗ trúng cho người bắn và người bị bắn.
  function announceHit(targetOwner, shooterOwner, zone, kill, bad) {
    if (!zone) return;
    if (shooterOwner === myId() && (bad || kill)) say(zone + (kill ? " — toang!" : ""));
    else if (targetOwner === myId() && me && (bad || kill)) say("Bạn bị " + zone.toLowerCase() + (kill ? " — toang!" : ""));
  }
  // Đạn trúng thẳng vào xe: xét chỗ trúng (giáp trước, hông, đuôi, tháp, xích, kho đạn, cánh, động cơ, phi công).
  function hitDirect(e, s) {
    if (isBuilding(e.type)) return damage(e, s.dmg, s.owner);
    const dx = s.x - e.pos.x, dy = s.y - e.pos.y, dz = s.z - e.pos.z, sn = Math.sin(e.yaw), c = Math.cos(e.yaw);
    const z = S.hitZone(e.type, s.ap ? "shell" : s.kind, -dx * sn - dz * c, dx * c - dz * sn, dy, -s.vx * sn - s.vz * c, Math.hypot(s.vx, s.vz), Math.random());
    if (z.eff === "xich") e.trackT = now + 6;
    if (z.eff === "thap") e.jamT = now + 5;
    if (z.eff === "chay") { e.burnT = now + 6; e.burnBy = s.owner; }
    if (z.mult < 0.2) { puff(V(s.x, s.y, s.z), 0.6, 0xfff3c0, 0.15); if (s.kind !== "gun") sound("ting", V(s.x, s.y, s.z)); }
    const bad = !!(z.eff || z.kill || (s.kind !== "gun" && (z.mult < 0.5 || z.mult > 1.2)));
    const shooter = s.owner?.owner ?? -1;
    if (net?.host && (bad || z.kill)) events.push(["hit", e.owner, shooter, z.zone, z.kill ? 1 : 0]);
    announceHit(e.owner, shooter, z.zone, z.kill, bad);
    damage(e, z.kill ? 99999 : s.dmg * z.mult, s.owner);
  }
  function explode(s, direct, water) {
    const p = V(s.x, s.y, s.z);
    if (s.kind === "gun") { if (!direct) puff(p, 0.8, water ? 0xffffff : 0xc9b58a, 0.35); }
    else boom(p, Math.max(3, s.r * 0.7), water);
    if (s.visual) return;
    for (const e of ents) {
      if (e.dead || e.team === s.team) continue;
      if (e === direct) { hitDirect(e, s); continue; }
      if (!s.r || isAir(e.type)) continue;
      const b = BODY[e.type], d = Math.hypot(e.pos.x - s.x, e.pos.y + b[1] - s.y, e.pos.z - s.z) - b[0];
      const n = S.blast(s.dmg, s.r, Math.max(0, d)) * (isGround(e.type) ? 0.7 : 1); // giáp xe đỡ bớt mảnh nổ
      if (n > 0) damage(e, n, s.owner);
    }
  }
  function stepShots(dt) {
    for (const s of shots) {
      s.life -= dt;
      const sub = s.kind === "gun" ? 3 : 1; // đạn nhanh: chia nhỏ bước để không xuyên qua mục tiêu
      let done = false;
      for (let k = 0; k < sub && !done; k++) {
        const landed = S.stepShot(s, dt / sub);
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
      if (s.kind === "rocket" && (s.trail -= dt) <= 0) { puff(V(s.x, s.y, s.z), 0.9, 0xdedede, 0.8, 1); s.trail = 0.04; }
      s.m.position.set(s.x, s.y, s.z);
      s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
    }
    shots = shots.filter((s) => !s.dead);
  }

  // ---------- Di chuyển ----------
  function moveGround(e, go, dt) {
    if (e.trackT > now) go = 0; // đứt xích: đứng im
    const f = fwd(e.yaw), L = 3.2;
    const hf = S.height(e.pos.x + f.x * L, e.pos.z + f.z * L), hb = S.height(e.pos.x - f.x * L, e.pos.z - f.z * L);
    const slope = ((hf - hb) / (2 * L)) * Math.sign(go || 1); // lên dốc thì chậm
    const sp = U[e.type].speed * go * Math.max(0.3, Math.min(1.15, 1 - slope * 1.3));
    const nx = e.pos.x + f.x * sp * dt, nz = e.pos.z + f.z * sp * dt;
    // lỡ bị đẩy sát nhà thì vẫn cho đi ra xa
    const blocked = ents.some((o) => { if (!isBuilding(o.type) || o.dead) return false; const r = Math.hypot(o.pos.x - nx, o.pos.z - nz); return r < BODY[o.type][0] + 2.5 && r < Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z); });
    if (S.height(nx, nz) > 0.8 && !blocked) { e.pos.x = nx; e.pos.z = nz; e.stuck = 0; } else if (go) e.stuck += dt;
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
      if (o.dead || o.team === e.team || !ok(o)) continue;
      const d = (o.pos.x - e.pos.x) ** 2 + (o.pos.z - e.pos.z) ** 2 + (o.pos.y - e.pos.y) ** 2 * 0.3;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  // ---------- Máy điều khiển ----------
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
    const aa = e.type === "tank_pk", arty = e.type === "arty_tl", w = U[e.type].weapon, td = !!U[e.type].traverse;
    const t = (aa && nearestEnemy(e, 280, (o) => isAir(o.type))) || nearestEnemy(e, aa ? 110 : arty ? 420 : 190, (o) => !isAir(o.type)) || hq(1 - e.team);
    if (!t) return;
    const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz), aimAt = yawOf(dx, dz);
    // vượt địa hình: qua đèo/khúc cạn, hoặc men theo hẻm núi
    // chế độ chiếm cờ: không có địch gần thì đi chiếm điểm chưa phải của phe mình
    const fl = t.type === "hq" && flags.length ? flagGoal(e) : null, goal = fl ? fl.pos : t.pos;
    let gx = goal.x, gz = goal.z;
    const route = S.map().route;
    if (route === "pass" && Math.sign(gx) !== Math.sign(e.pos.x) && Math.abs(e.pos.x) > 45) { gx = Math.sign(e.pos.x) * 30; gz = e.pass; }
    else if (route === "canyon" && Math.abs(goal.x - e.pos.x) > 140) { gx = e.pos.x + Math.sign(goal.x - e.pos.x) * 50; gz = S.canyonZ(e.pass, gx); }
    const range = aa ? (isAir(t.type) ? 280 : 110) : arty ? 420 : 190;
    if (now > e.seeT) { e.seeT = now + 0.5; e.see = arty || isAir(t.type) || (d < range && S.sees(V(0, 2.5, 0).add(e.pos), V(0, BODY[t.type][1], 0).add(t.pos))); }
    const close = fl ? Math.hypot(goal.x - e.pos.x, goal.z - e.pos.z) < 10 : e.see && d < (aa ? 60 : arty ? 300 : 85); // bị đồi chắn thì đi tiếp, không đứng bắn vào đồi
    let want = yawOf(gx - e.pos.x, gz - e.pos.z), go = isAir(t.type) ? 0.5 : close ? 0 : 1;
    if (td && d < range && !isAir(t.type)) { want = aimAt; if (Math.abs(angDiff(aimAt, e.yaw)) > 0.25) go = 0; } // pháo chống tăng quay cả thân để ngắm
    const f = fwd(e.yaw);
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
    const u = U[e.type], hunter = e.type === "plane_tk" || e.type === "plane";
    const t = (hunter && nearestEnemy(e, 600, (o) => isAir(o.type))) || nearestEnemy(e, 900, (o) => (e.type === "plane_no" ? isBuilding(o.type) : true)) || hq(1 - e.team);
    if (!t) return;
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
    if (e.cd > 0) return;
    if (isAir(t.type)) { aiShoot(e, t, { kind: "gun", v: 230, g: 0, dmg: 6, r: 0 }); e.cd = 0.22; }
    else { aiShoot(e, t, U.tower.weapon); e.cd = U.tower.weapon.cd; }
  }

  // Mỗi đợt, hai phe gửi thêm quân. Khó hơn thì địch đông hơn.
  const pickOf = (list, weights) => { let r = Math.random() * weights.reduce((a, b) => a + b); for (let i = 0; i < list.length; i++) if ((r -= weights[i]) < 0) return list[i]; return list[0]; };
  const TANK_W = [3, 4, 2, 1.5, 2, 1, 0], PLANE_W = [2, 3, 2, 2, 1];
  function spawnWave() {
    wave++;
    if (wave === 19) say("Tổng tấn công! Sở chỉ huy hai bên chịu sát thương mạnh hơn.");
    for (const team of [0, 1]) {
      const alive = ents.filter((e) => e.team === team && !e.dead && e.ai && !isBuilding(e.type)).length;
      const enemy = !net && team !== myTeam;
      const cap = enemy ? [9, 12, 15][level] : 10;
      const list = [pickOf(S.TANKS, TANK_W), pickOf(S.TANKS, TANK_W)];
      if (enemy && level === 2) list.push(pickOf(S.TANKS, TANK_W));
      if (wave % 2 === 1) list.push(pickOf(S.PLANES, PLANE_W));
      if (wave % 3 === 0) list.push("tank_pk");
      for (const type of list.slice(0, Math.max(0, cap - alive))) spawn(type, team, ...spawnPoint(type, team));
    }
  }

  // ---------- Người chơi ----------
  const keys = {};
  const sens = NM.doNhay($("nhay"));
  let zoomed = false, zoomToggle = false;
  let lookYaw = -Math.PI / 2, lookPitch = -0.12, fireHeld = false, altHeld = false, altPressed = false, joy = { x: 0, y: 0 };
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    keys[e.code] = true;
    if (e.code === "Space") altPressed = true;
    if (e.code === "Escape" && playing) pause();
  });
  addEventListener("keyup", (e) => (keys[e.code] = false));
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
    const k = (0.0024 * sens()) / (zoomed && me && !isAir(me.type) ? ZOOM : 1);
    lookYaw -= e.movementX * k;
    lookPitch = Math.max(-1.2, Math.min(0.9, lookPitch - e.movementY * k));
  });
  // Cảm ứng: cần điều khiển bên trái, vuốt bên phải để nhắm.
  const looks = new Map();
  let joyId = null;
  const joyEl = $("joy");
  function joyAt(t) {
    const r = joyEl.getBoundingClientRect(), x = (t.clientX - r.left - r.width / 2) / (r.width / 2), y = (t.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.hypot(x, y) || 1;
    joy = l > 1 ? { x: x / l, y: y / l } : { x, y };
    joyEl.firstElementChild.style.translate = `calc(-50% + ${joy.x * 37}px) calc(-50% + ${joy.y * 37}px)`;
  }
  joyEl.addEventListener("touchstart", (e) => { e.preventDefault(); joyId = e.changedTouches[0].identifier; joyAt(e.changedTouches[0]); }, { passive: false });
  addEventListener("touchstart", (e) => {
    for (const t of e.changedTouches) if (t.target === canvas && t.clientX > innerWidth * 0.35) looks.set(t.identifier, [t.clientX, t.clientY]);
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) joyAt(t);
      const l = looks.get(t.identifier);
      if (l) {
        const k = (0.006 * sens()) / (zoomed && me && !isAir(me.type) ? ZOOM : 1);
        lookYaw -= (t.clientX - l[0]) * k;
        lookPitch = Math.max(-1.2, Math.min(0.9, lookPitch - (t.clientY - l[1]) * k));
        looks.set(t.identifier, [t.clientX, t.clientY]);
      }
    }
  }, { passive: true });
  addEventListener("touchend", (e) => {
    for (const t of e.changedTouches) {
      looks.delete(t.identifier);
      if (t.identifier === joyId) { joyId = null; joy = { x: 0, y: 0 }; joyEl.firstElementChild.style.translate = ""; }
    }
  });
  const hold = (el, on) => {
    el.addEventListener("touchstart", (e) => { e.preventDefault(); el.classList.add("giu"); on(true); }, { passive: false });
    el.addEventListener("touchend", () => { el.classList.remove("giu"); on(false); });
  };
  hold($("ban"), (v) => (fireHeld = v));
  hold($("phu"), (v) => {
    if (me && !isAir(me.type)) { if (v) zoomToggle = !zoomToggle; return; } // xe: nút phụ bật/tắt ống ngắm
    altHeld = v; if (v) altPressed = true;
  });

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

  function controlMe(dt) {
    const e = me, axisY = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y;
    const axisX = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
    const u = U[e.type], w = u.weapon;
    if (u.heli) {
      // trực thăng: W/S tiến lùi, A/D bay ngang, mũi theo hướng nhìn, nhìn lên/xuống (hoặc E/Q) để lên/xuống
      e.speed = lim(e.speed + axisY * 25 * dt, -12, u.vmax);
      if (!axisY) e.speed *= 1 - dt * 0.6;
      e.yaw += clamp(angDiff(lookYaw, e.yaw), u.turn * dt);
      const dead = 0.3, vy = keys.KeyE ? 14 : keys.KeyQ ? -14 : Math.abs(lookPitch) > dead ? (lookPitch - Math.sign(lookPitch) * dead) * 45 : 0;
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
      e.speed = Math.max(u.vmin, Math.min(u.vmax, e.speed + axisY * 30 * dt));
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
      moveGround(e, Math.max(-0.6, Math.min(1, axisY)), dt);
      turnTurret(e, lookYaw, dt);
      if (fireHeld && e.cd <= 0) {
        let P = aimPoint();
        const from = muzzle(e);
        if (Math.abs(angDiff(lookYaw, e.aimYaw)) > 0.03) { // tháp chưa quay tới (kẹt hoặc ngoài góc xoay): bắn theo hướng nòng
          const d = Math.hypot(P.x - from.x, P.z - from.z);
          P = from.clone().add(fwd(e.aimYaw).multiplyScalar(d)).setY(P.y);
        }
        fire(e, w, w.g ? velTo(from, P, w) : P.clone().sub(from).normalize().multiplyScalar(w.v));
        e.cd = w.cd;
      }
    }
    altPressed = false;
  }

  const ZOOM = 3.5;
  function updateCamera(dt) {
    if (!me) return;
    const scope = zoomed && !isAir(me.type);
    $("ngam").hidden = !scope; $("tam").hidden = scope;
    if (camera.fov !== (scope ? 62 / ZOOM : 62)) { camera.fov = scope ? 62 / ZOOM : 62; camera.updateProjectionMatrix(); }
    if (scope) { // nhìn qua ống kính pháo thủ: đặt camera trên nóc tháp
      lookPitch = lim(lookPitch, -0.5, me.type === "tank_pk" ? 0.8 : 0.35);
      const dir = fwd(lookYaw, lookPitch);
      camera.position.copy(me.pos).add(V(0, BODY[me.type][2] + 1.6, 0)).addScaledVector(fwd(lookYaw), 1);
      camera.lookAt(camera.position.clone().add(dir));
      return;
    }
    if (!isAir(me.type)) lookPitch = Math.min(lookPitch, me.type === "tank_pk" ? 0.8 : 0.35); // xe: không ngửa quá mức kẻo chỉ thấy trời
    const size = { tank_nhe: 12, tank: 13, tank_nang: 15, tank_td: 14, tank_pk: 13, tank_tg: 12, arty_tl: 13, heli: 20, plane_tk: 22, plane: 22, plane_ck: 24, plane_no: 34 }[me.type];
    const dir = fwd(lookYaw, lookPitch), target = me.pos.clone().add(V(0, isAir(me.type) ? 4 : 4.5, 0));
    const want = target.clone().sub(dir.clone().multiplyScalar(size));
    want.y = Math.max(want.y, ground(want.x, want.z) + 1.5);
    camera.position.lerp(want, isAir(me.type) ? 1 : Math.min(1, dt * 12));
    camera.lookAt(target.clone().add(dir.multiplyScalar(30)));
  }

  // ---------- Online ----------
  const SERVER = window.NGOC_ROOM_SERVER ? window.NGOC_ROOM_SERVER + "/loan-chien/ws" : "";
  let net = null, newShots = [], events = [], snapT = 0, meT = 0;
  const netSend = (m) => net?.ws.readyState === 1 && net.ws.send(JSON.stringify(m));
  function connect(join) {
    if (!SERVER || net) return;
    const ws = new WebSocket(SERVER), team = Number($("phe").value), info = $("phong-tin");
    info.hidden = false;
    info.textContent = "Đang kết nối máy chủ phòng…";
    const timeout = setTimeout(() => { if (!net) { info.textContent = "Máy chủ chưa phản hồi. Máy chủ miễn phí có thể mất khoảng 1 phút để thức dậy, bấm lại nhé."; ws.close(); } }, 15000);
    ws.onopen = () => ws.send(JSON.stringify(join ? { t: "join", code: $("ma").value.trim(), team } : { t: "create" }));
    ws.onmessage = (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (m.t === "error" || m.t === "closed") { clearTimeout(timeout); if (net) leaveRoom(m.error); else info.textContent = m.error; return; }
      if (m.t === "room") {
        clearTimeout(timeout);
        net = { ws, host: m.host, id: m.id, code: m.code, peers: new Map(), ghosts: new Map(), gen: -1 };
        myTeam = team;
        $("online").hidden = true;
        $("phe").disabled = true;
        $("kho-o").hidden = $("bd-o").hidden = $("cd-o").hidden = !m.host;
        info.innerHTML = m.host ? `Mã phòng: <b>${m.code}</b> · gửi mã này cho bạn bè (tối đa 8 người)` : `Đã vào phòng <b>${m.code}</b>. Chờ chủ phòng bắt đầu trận…`;
        $("vao").textContent = m.host ? "Bắt đầu trận" : "Vào trận";
        $("vao").disabled = !m.host;
        return;
      }
      if (!net) return;
      if (net.host) hostReceive(m); else guestReceive(m);
    };
    ws.onclose = () => { clearTimeout(timeout); if (net && net.ws === ws) leaveRoom("Mất kết nối với máy chủ phòng."); };
  }
  function leaveRoom(msg) {
    alert(msg);
    location.reload();
  }
  // Chủ phòng nhận tin của khách. Kiểm tra mọi số liệu khách gửi trước khi dùng.
  const nums = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
  function hostReceive(m) {
    if (m.t === "peer") { net.peers.set(m.id, { team: m.team }); say("Người chơi " + m.id + " vào phòng (phe " + TEAM_NAME[m.team] + ")"); return; }
    if (m.t === "left") { const e = ents.find((x) => x.owner === m.id); if (e) { e.dead = true; scene.remove(e.g); } net.peers.delete(m.id); say("Người chơi " + m.id + " rời phòng"); return; }
    if (m.t !== "from") return;
    const id = m.id, d = m.d || {}, peer = net.peers.get(id);
    if (!peer || !world) return;
    const e = ents.find((x) => x.owner === id && !x.dead);
    if (d.t === "spawn" && !e && TYPES.includes(d.type) && !isBuilding(d.type) && over === null) {
      spawn(d.type, peer.team, ...spawnPoint(d.type, peer.team), { ai: false, owner: id }).remote = true;
    } else if (d.t === "me" && e && nums(d.p, 8)) {
      const [x, y, z, yaw, pitch, roll, aimYaw, speed] = d.p;
      if (Math.hypot(x - e.pos.x, z - e.pos.z) < 60) e.pos.set(x, y, z); // chặn nhảy cóc bất thường
      Object.assign(e, { yaw, pitch, roll, aimYaw, speed: Math.min(speed, 200) });
    } else if (d.t === "fire" && e && nums(d.v, 3) && nums(d.p, 3)) {
      const w = d.w ? U[e.type].alt : U[e.type].weapon, key = d.w ? "netCd2" : "netCd";
      if (!w || (e[key] || 0) > now) return;
      e[key] = now + (w.salvo ? 0.15 : w.cd * 0.8); // shortcut: phóng loạt chỉ chặn nhịp 0.15 s, chưa đếm số quả mỗi loạt
      const v = V(...d.v);
      if (v.length() > w.v + 210) v.setLength(w.v + 210);
      const p = V(...d.p);
      if (p.distanceTo(e.pos) > 15) p.copy(muzzle(e));
      addShot(p, v, w, e.team, e, false);
    } else if (d.t === "crash" && e) damage(e, 99999, null);
  }
  function hostSnapshot() {
    const e = ents.map((x) => [x.id, TYPES.indexOf(x.type), x.team, +x.pos.x.toFixed(1), +x.pos.y.toFixed(1), +x.pos.z.toFixed(1), +x.yaw.toFixed(2), +x.pitch.toFixed(2), +x.roll.toFixed(2), +x.aimYaw.toFixed(2), Math.round(x.hp), x.owner,
      (x.trackT > now ? 1 : 0) | (x.jamT > now ? 2 : 0) | (x.burnT > now ? 4 : 0)]);
    netSend({ t: "snap", g: gen, m: S.mapId(), c: mode, f: flags.map((f) => +f.prog.toFixed(2)), e, s: newShots, x: events, o: over });
    newShots = []; events = [];
  }
  // Khách: dựng lại trận từ ảnh chụp của chủ phòng.
  function guestReceive(m) {
    if (m.t !== "snap") return;
    if (m.g !== net.gen) {
      clearWorld(); net.ghosts.clear(); net.gen = m.g; world = true; kills = 0; over = null;
      buildMap(S.MAPS[m.m] ? m.m : "dao");
      mode = m.c === "co" ? "co" : "can-cu";
      if (mode === "co") makeFlags();
      $("ket").hidden = true;
      $("phong-tin").innerHTML = `Phòng <b>${net.code}</b> · trận đã bắt đầu, chọn phương tiện rồi vào trận.`;
      if (!playing) openPick(false);
    }
    const seen = new Set();
    for (const r of m.e) {
      const [id, ti, team, x, y, z, yaw, pitch, roll, aimYaw, hp, owner, flags] = r, type = TYPES[ti];
      if (!type) continue;
      seen.add(id);
      let g = net.ghosts.get(id);
      if (!g) {
        g = spawn(type, team, x, z, { id, ai: false, owner });
        g.pos.set(x, y, z); g.yaw = yaw;
        net.ghosts.set(id, g);
        if (owner === net.id && !me) { me = g; lookYaw = yaw; lookPitch = isAir(type) ? 0 : -0.12; }
      }
      g.hp = hp;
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
    for (const s of m.s || []) if (s[8] !== net.id) addShot(V(s[0], s[1], s[2]), V(s[3], s[4], s[5]), { kind: KINDS[s[6]], g: s[6] === 0 ? 0 : s[6] === 2 ? 2 : S.G, dmg: 0, r: 0, v: 0 }, s[7], null, true);
    for (const ev of m.x || []) {
      if (ev[0] === "kill") { boom(V(ev[4], ev[5], ev[6]), ev[7]); shrapnel(V(ev[4], ev[5] + 2, ev[6]), ev[7] > 12 ? 16 : 9, ev[7] > 12 ? 1.6 : 0.7); announceKill(TYPES[ev[1]], ev[2], ev[3]); }
      if (ev[0] === "hit") announceHit(ev[1], ev[2], String(ev[3]), !!ev[4], true);
    }
    if (Array.isArray(m.f)) m.f.forEach((v, i) => { if (flags[i] && Number.isFinite(v)) setFlag(flags[i], v); });
    if (m.o !== null && over === null) end(m.o);
  }

  // ---------- Vòng lặp ----------
  let last = performance.now(), mapT = 0;
  // máy đuối: hạ độ nét dần, nấc cuối tắt bóng đổ
  const ratio = renderer.getPixelRatio();
  const tune = NM.tuChinh(3, (l) => {
    renderer.setPixelRatio(ratio * [1, 0.8, 0.62, 0.5][l]);
    if (l === 2) sun.castShadow = false;
    resize();
  });
  NM.chayNgam((dt) => { if (world && net?.host) step(dt); });
  function frame(t) {
    requestAnimationFrame(frame);
    const raw = (t - last) / 1000, dt = Math.min(0.05, raw);
    last = t;
    tune(raw, playing);
    waves(t / 1000);
    clouds.position.x = Math.sin(t / 150000) * 400;
    if (world && (net || (playing && over === null))) step(dt);
    if (!me && camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); $("ngam").hidden = true; } // chết lúc đang nhìn ống ngắm
    if (!me) { // màn chờ hoặc đang chọn lại: camera bay vòng quanh đảo
      const a = t / 14000;
      camera.position.set(Math.sin(a) * 900, 260, Math.cos(a) * 640);
      camera.lookAt(0, 20, 0);
    }
    sky.position.copy(camera.position);
    if (hi) { // vùng đổ bóng đi theo người chơi
      const c = me ? me.pos : V();
      sun.target.position.copy(c);
      sun.position.copy(c).add(SUN_OFF);
    }
    renderer.render(scene, camera);
    engineTick();
  }
  // Tiếng động cơ của xe mình: gầm trầm khi xe chạy, máy bay rít cao theo ga, trực thăng đập phành phạch.
  let engine = null;
  function engineTick() {
    if (!ac) return;
    const on = !!(me && playing && !me.dead);
    if (on && !engine) {
      const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 420; g.gain.value = 0; lfo.frequency.value = 0; lg.gain.value = 0;
      lfo.connect(lg).connect(g.gain);
      o.connect(f).connect(g).connect(ac.destination); o.start(); lfo.start();
      engine = { o, f, g, lfo, lg };
    }
    if (!engine) return;
    const u = on && U[me.type], tt = ac.currentTime;
    const sp = on ? Math.min(1, Math.abs(me.speed) / (u.vmax || u.speed)) : 0, moving = on && me.vel.lengthSq() > 1;
    engine.o.frequency.setTargetAtTime(!on ? 30 : u.heli ? 55 : isAir(me.type) ? 80 + sp * 90 : 34 + (moving ? 26 : 0), tt, 0.25);
    engine.g.gain.setTargetAtTime(on ? 0.05 : 0, tt, 0.15);
    engine.lfo.frequency.setTargetAtTime(on && u.heli ? 9 : 0, tt, 0.2); // nhịp cánh quạt trực thăng
    engine.lg.gain.setTargetAtTime(on && u.heli ? 0.04 : 0, tt, 0.2);
  }
  function step(dt) {
    now += dt;
    const host = !net || net.host;
    if (host && over === null && (waveT -= dt) <= 0) { spawnWave(); waveT = [26, 22, 19][level]; }
    for (const e of ents) {
      if (e.dead) continue;
      const before = e.pos.clone();
      e.cd -= dt; e.cd2 -= dt;
      if (e.salvoQ && (e.salvoQ.t -= dt) <= 0) {
        const q = e.salvoQ;
        e.salvoing = true;
        fire(e, q.w, q.vel.clone().multiplyScalar(0.97 + Math.random() * 0.06).add(V((Math.random() - 0.5) * 3, 0, (Math.random() - 0.5) * 3)));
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
      e.vel.copy(e.pos).sub(before).divideScalar(dt || 1);
      e.g.visible = !(e === me && zoomed && !isAir(e.type)); // ngắm: ẩn xe mình kẻo nòng che ống kính
      e.g.position.copy(e.pos);
      e.g.rotation.set(e.pitch, e.yaw, e.roll);
      if (e.turret) e.turret.rotation.y = angDiff(e.aimYaw, e.yaw);
      for (const p of e.props) p.rotation.z += dt * 40;
      if (e.rotor) e.rotor.rotation.y += dt * 28;
      // bụi sau xích khi xe chạy, khói khi xe hỏng nặng
      if (isGround(e.type) && e.vel.lengthSq() > 9 && (e.dustT -= dt) <= 0) { const f = fwd(e.yaw); puff(e.pos.clone().add(V(f.x * -3.5, 0.6, f.z * -3.5)), 1.4, 0xcdbb92, 0.9, 1.2); e.dustT = hi ? 0.12 : 0.3; }
      if (e.hp < e.max * 0.45 && (e.smokeT -= dt) <= 0) { puff(e.pos.clone().add(V(0, BODY[e.type][1] + 1, 0)), isBuilding(e.type) ? 5 : 1.6, 0x3b3936, 1.6, 4); e.smokeT = isAir(e.type) ? 0.06 : 0.3; }
    }
    ents = ents.filter((e) => !e.dead);
    stepShots(dt);
    fx.step(dt);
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
      if (w.t > 60 && (w.smokeT -= dt) <= 0) { puff(w.pos.clone().add(V((Math.random() - 0.5) * 2, w.big ? 8 : 3, (Math.random() - 0.5) * 2)), w.big ? 5 : 2, Math.random() < 0.25 ? 0xff7a2a : 0x2f2d2b, 2.2, 5); w.smokeT = w.big ? 0.25 : 0.4; }
      if (w.t <= 0) { scene.remove(w.g); w.dead = true; }
    }
    wrecks = wrecks.filter((w) => !w.dead);
    if (flags.length && host && over === null) stepFlags(dt);
    if (net) {
      if (net.host && (snapT -= dt) <= 0) { hostSnapshot(); snapT = 0.1; }
      if (!net.host && me && playing && (meT -= dt) <= 0) {
        netSend({ t: "me", p: [me.pos.x, me.pos.y, me.pos.z, me.yaw, me.pitch, me.roll, me.aimYaw, me.speed].map((n) => +n.toFixed(2)) });
        meT = 1 / 15;
      }
    }
    updateCamera(dt);
    hud(dt);
  }

  // ---------- Mảnh văng, xác xe ----------
  const burnt = new T.MeshLambertMaterial({ color: 0x26221f }), debrisGeo = new T.BoxGeometry(1, 1, 1);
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
  // Xe, nhà bị phá để lại xác cháy đen, bốc khói một lúc rồi biến mất.
  function makeWreck(e) {
    if (isAir(e.type)) return;
    e.g.traverse((o) => { if (o.isMesh) o.material = burnt; });
    if (e.turret && !isBuilding(e.type)) { e.turret.rotation.z = 0.35; e.turret.position.y += 0.4; }
    if (isBuilding(e.type)) e.g.scale.y = 0.45;
    scene.add(e.g);
    e.g.visible = true; // có thể đang ẩn vì ngắm
    wrecks.push({ g: e.g, pos: e.pos.clone(), t: 90, smokeT: 0, big: isBuilding(e.type) });
    while (wrecks.length > 24) scene.remove(wrecks.shift().g);
  }

  // ---------- Chiếm cờ ----------
  let mode = "can-cu", flags = [];
  const FLAG_C = [new T.Color(TEAM[0]), new T.Color(0xf2f2f2), new T.Color(TEAM[1])];
  function makeFlags() {
    flags = S.points().map(([x, z], i) => {
      const y = ground(x, z), g = new T.Group(), cloth = new T.MeshLambertMaterial({ color: 0xf2f2f2, side: T.DoubleSide }), ringM = new T.MeshBasicMaterial({ color: 0xf2f2f2, transparent: true, opacity: 0.55, depthWrite: false });
      const pole = cyl(0.25, 0.25, 16, M.metal); pole.position.y = 8; g.add(pole);
      const flag = new T.Mesh(new T.PlaneGeometry(6, 3.6), cloth); flag.position.set(3, 14, 0); g.add(flag);
      const ring = new T.Mesh(new T.RingGeometry(28, 30, 56).rotateX(-Math.PI / 2), ringM); ring.position.y = 0.6; g.add(ring);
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
    for (const team of [0, 1]) { const h = hq(team); bars[team].style.width = (h ? (h.hp / h.max) * 100 : 0) + "%"; }
    if (me && !me.dead) {
      const u = U[me.type];
      $("me-hp").style.width = Math.max(0, (me.hp / me.max) * 100) + "%";
      $("me-cd").style.width = Math.min(100, (1 - Math.max(0, me.cd) / u.weapon.cd) * 100) + "%";
      const st = [];
      if (me.trackT > now) st.push("Đứt xích " + Math.ceil(me.trackT - now) + "s");
      if (me.jamT > now) st.push("Kẹt tháp pháo " + Math.ceil(me.jamT - now) + "s");
      if (me.burnT > now) st.push("Đang cháy!");
      if (isAir(me.type)) st.unshift(`Ga ${Math.round(me.speed)} · Cao ${Math.round(me.pos.y - ground(me.pos.x, me.pos.z))} m` + (u.alt ? ` · ${u.alt.kind === "bomb" ? "Bom" : "Tên lửa"} ${me.cd2 <= 0 ? "sẵn sàng" : "đang nạp"}` : ""));
      $("me-phu").textContent = st.join(" · ");
      $("tam").classList.toggle("san", me.cd <= 0);
    }
    $("dem").textContent = "Hạ " + kills;
    $("co").hidden = !flags.length;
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
  function say(text) {
    const s = document.createElement("span");
    s.textContent = text;
    $("log").prepend(s);
    setTimeout(() => s.remove(), 4000);
    while ($("log").children.length > 5) $("log").lastChild.remove();
  }

  // ---------- Bảng chọn ----------
  let tab = "dat";
  const ICON = { dat: "🛡️", bay: "✈️" };
  function drawCards() {
    $("loai").replaceChildren();
    for (const type of tab === "dat" ? S.TANKS : S.PLANES) {
      const u = U[type], b = document.createElement("button");
      b.type = "button";
      b.dataset.type = type;
      b.innerHTML = `<span class="icon" aria-hidden="true">${ICON[u.loai]}</span><b>${u.ten}</b><small>${u.mo}</small><small>Máu ${u.hp} · Tốc ${u.speed}</small>`;
      b.onclick = () => { pick = type; markPick(); };
      $("loai").append(b);
    }
    if (U[pick].loai !== tab) pick = tab === "dat" ? "tank" : "plane";
    markPick();
  }
  document.querySelectorAll(".nhom-tab button").forEach((b) => (b.onclick = () => {
    tab = b.dataset.loai;
    document.querySelectorAll(".nhom-tab button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    drawCards();
  }));
  const markPick = () => document.querySelectorAll("#loai button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === pick)));
  drawCards();
  for (const [id, m] of Object.entries(S.MAPS)) $("ban-do").append(new Option(m.ten, id));
  const showMapInfo = () => { $("bd-mo").textContent = S.MAPS[$("ban-do").value].mo; buildMap($("ban-do").value); };
  $("ban-do").onchange = showMapInfo;
  showMapInfo();
  $("online").hidden = $("phe-o").hidden = !SERVER;
  $("tao").onclick = () => connect(false);
  $("vao-phong").onclick = () => { if (/^\d{6}$/.test($("ma").value.trim())) connect(true); else $("ma").focus(); };

  function openPick(dead) {
    playing = false;
    document.exitPointerLock?.();
    $("chon").hidden = false;
    $("hud").hidden = true;
    $("touch").hidden = true;
    const guest = !!net && !net.host;
    $("kho-o").hidden = $("bd-o").hidden = $("cd-o").hidden = world || guest;
    $("bd-mo").hidden = world || guest;
    $("online").hidden = world || !!net || !SERVER;
    $("bo").hidden = !world || dead;
    $("bo").textContent = net ? "Rời phòng" : "Bỏ trận, chọn lại";
    $("vao").textContent = dead ? "Hồi sinh" : me ? "Tiếp tục" : world ? "Vào trận" : net?.host ? "Bắt đầu trận" : net ? "Vào trận" : "Đấu với máy";
    $("chon-mo").textContent = dead ? "Bạn bị hạ. Chọn phương tiện để quay lại trận." : me ? "Đang tạm dừng" + (net ? " (trận online vẫn tiếp diễn)." : ".") : "Chọn phương tiện, cùng quân ta phá Sở chỉ huy của địch ở đầu kia bản đồ.";
    if (dead) {
      const tick = () => {
        const left = Math.ceil(respawnAt - performance.now() / 1000);
        $("vao").disabled = left > 0;
        if (left > 0) { $("vao").textContent = "Hồi sinh sau " + left + " giây"; setTimeout(tick, 250); }
        else { $("vao").textContent = "Hồi sinh"; respawnAt = 0; }
      };
      tick();
    } else if (!guest || world) $("vao").disabled = false;
  }
  function pause() { if (over === null) openPick(false); }
  $("thoat").onclick = pause;
  $("vao").onclick = () => {
    if (!ac) try { ac = new AudioContext(); } catch {}
    ac?.resume?.();
    if (!net) myTeam = 0;
    if (!world) { if (net && !net.host) return; level = Number($("kho").value); setup(); }
    if (!me || me.dead || me.type !== pick) {
      if (me && !me.dead) { // đổi phương tiện khi tạm dừng: xe cũ thành quân máy (khách thì bỏ xe cũ)
        if (!net || net.host) { me.ai = true; me.owner = -1; } else netSend({ t: "crash" });
        me = null;
      }
      if (net && !net.host) netSend({ t: "spawn", type: pick }); // chủ phòng tạo xe, ảnh chụp kế tiếp giao xe cho mình
      else {
        me = spawn(pick, myTeam, ...spawnPoint(pick, myTeam), { ai: false, owner: myId() });
        lookYaw = me.yaw; lookPitch = isAir(pick) ? 0 : -0.12;
        camera.position.copy(me.pos).add(V(30, 12, 0));
      }
    }
    const u = U[pick];
    $("phu").textContent = isAir(pick) ? u.phu || "—" : "NGẮM";
    $("phu").hidden = isAir(pick) && !u.alt;
    zoomToggle = false;
    $("me-ten").textContent = u.ten + (net ? " · phe " + TEAM_NAME[myTeam] : "");
    $("chon").hidden = true;
    $("hud").hidden = false;
    $("touch").hidden = !touch;
    playing = true;
    last = performance.now();
    if (!touch) canvas.requestPointerLock?.();
  };
  function end(winner) {
    over = winner;
    if (net?.host) hostSnapshot();
    playing = false;
    document.exitPointerLock?.();
    const win = winner === myTeam;
    setTimeout(() => {
      $("ket-ten").textContent = win ? "Chiến thắng!" : "Thất bại";
      $("ket-mo").textContent = (win ? "Sở chỉ huy địch đã bị phá." : "Sở chỉ huy của ta đã bị phá.") + " Bạn hạ " + kills + " mục tiêu.";
      $("lai").hidden = !!net && !net.host;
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
    openPick(false); // chủ phòng chọn lại bản đồ rồi bấm Bắt đầu trận, khách tự nhận trận mới
  };
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing && !net) pause(); });

  // Cho kiểm thử tự động đọc trạng thái.
  window.loanChien = { get ents() { return ents; }, get me() { return me; }, get over() { return over; }, get net() { return net; }, step };
  requestAnimationFrame(frame);
})();
