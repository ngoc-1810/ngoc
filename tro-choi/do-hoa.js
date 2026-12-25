// Đồ hoạ chân thật dùng chung cho Loạn chiến và Chiến sĩ: trời mây, ánh sáng môi trường, đất nhiều lớp, cây ba mức chi tiết,
// cỏ theo chân người chơi, vật liệu nhà cửa/xe, khói lửa, hậu kỳ. Ảnh và mô hình ở thư mục do-hoa/ (nguồn: do-hoa/nguon.txt).
((root, make) => { const api = make(); if (typeof module === "object") module.exports = api; else root.DoHoa = api; })(globalThis, () => {
  const GOC = typeof document === "object" ? new URL("do-hoa/", document.currentScript?.src || location.href).href : "";
  // Hướng nắng cố định (đám mây trong ảnh đã tô sáng theo góc cao 38 độ này).
  const NANG = (() => { const el = (38 * Math.PI) / 180, az = 2.2; return [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]; })();
  const vec = (a) => `vec3(${a.map((v) => v.toFixed(5)).join(",")})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- Mức đồ hoạ ----------
  // gan/giua: tầm (m) cây dùng hình chi tiết và hình gọn, xa hơn là ảnh chụp. co: số bụi cỏ quanh người, la: số khóm lá cỏ mảnh trong tầm laR (m), mỗi khóm laN lá.
  const MUC = {
    cao: { ten: "cao", net: 3, px: 6, bong: 4096, hau: true, msaa: 4, ao: true, tia: true, gan: 40, giua: 100, co: 6500, coR: 30, la: 21000, laR: 42, laN: 9, anhCay: 256, phap: true, dat: 1024, troi: true },
    vua: { ten: "vua", net: 1.5, px: 2.1, bong: 1536, hau: true, msaa: 2, ao: false, tia: false, gan: 16, giua: 55, co: 1800, coR: 18, la: 4200, laR: 24, laN: 7, anhCay: 128, phap: true, dat: 1024, troi: true },
    // khoi: hình khối màu trơn (cây khối, đất một màu, không cỏ), đổi lại giữ đủ nét.
    nhe: { ten: "nhe", khoi: true, net: 1.5, px: 2.6, bong: 0, hau: false, msaa: 0, ao: false, tia: false, gan: 0, giua: 70, co: 0, coR: 12, la: 0, laR: 16, laN: 6, anhCay: 96, phap: false, dat: 1, troi: false },
  };
  // Cực cao và Siêu cao (chỉ máy tính): cỏ và cây chi tiết xa hơn. Vẫn mang tên "cao" vì mọi chỗ khác xử lý như mức Cao.
  MUC.cuc = { ...MUC.cao, net: 4, px: 8.5, bong: 4096, tia: true, gan: 75, giua: 190, co: 11000, coR: 38, la: 38000, laR: 58, anhCay: 384, du: 1.5 };
  MUC.sieu = { ...MUC.cuc, px: 12, msaa: 8, gan: 100, giua: 260, co: 15000, coR: 44, la: 52000, laR: 70, anhCay: 512, du: 2 };
  // Điện thoại: màn 3x vẽ đủ điểm là gần 4 triệu điểm mỗi khung cộng ba triệu tam giác, máy nóng rồi giật. Bớt chỗ mắt không thấy trên màn nhỏ.
  if (globalThis.MucHinh?.cham) {
    Object.assign(MUC.cao, { px: 1.9, bong: 2048, gan: 26, giua: 75, co: 3600, coR: 24, la: 9500, laR: 32 });
    Object.assign(MUC.cuc, { px: 2.5, bong: 2048, gan: 42, giua: 110, co: 6000, coR: 30, la: 17000, laR: 42, anhCay: 256 });
  }
  const doNet = (muc, giam = 1) => Math.min(Math.max(devicePixelRatio, muc.du || 0), muc.net, Math.sqrt((muc.px * 1e6) / (innerWidth * innerHeight))) * giam * ((MucHinh.tuy.net ?? 100) / 100); // màn 4K không vẽ đủ mọi điểm ảnh
  // Vùng cảnh. lop: 4 lớp đất, mau: màu nhuộm từng lớp, dinh/chan: màu trời ở đỉnh và chân trời, xa: tầm sương (m), cay/bui: loài mọc ở đó.
  const CANH = {
    doi: { lop: ["co", "la", "dat", "da"], mau: [0xcfe6a0, 0xa3b08e, 0xe0d2bc, 0xb9b4a8], dinh: 0x3d7cc6, chan: 0xbfd6e8, dat: 0x5c6b38, xa: 1000, cay: ["soi1", "soi2", "tan1", "bach1", "tan2", "bach2", "thong1", "thong3", "thong2"], bui: ["bui1", "bui2", "bui3"], co: { mau: 0xf2ffd8, day: 0.95, la: [0x7da52c, 0xa8ab4a], hoa: 0.05 } },
    dong: { lop: ["co", "co-kho", "dat", "da"], mau: [0xd8e8a4, 0xf0e8b8, 0xe0d2bc, 0xb9b4a8], dinh: 0x4585cc, chan: 0xcfdfe8, dat: 0x69703c, xa: 1100, cay: ["soi1", "soi2", "bach1", "tan1", "tan2"], bui: ["bui2", "bui1", "bui3"], co: { mau: 0xfff6c8, day: 1, cao: 1.15, la: [0x92a23c, 0xc9b45e], hoa: 0.06 } },
    rung: { lop: ["la", "co", "dat", "da"], mau: [0x9fae86, 0xb4d08a, 0xd0c4ae, 0xa0a392], dinh: 0x4a80b8, chan: 0xb7cdd0, dat: 0x3f4a2a, xa: 560, nang: 4.9, mayDay: false, cay: ["thong2", "thong1", "soi1", "tan1", "soi2", "tan2", "bach1", "thong3"], bui: ["bui1", "bui3", "bui2"], co: { mau: 0xd8f0c0, day: 0.6, la: [0x5f8a2c, 0x88953c], hoa: 0.02 } },
    cat: { lop: ["cat", "dat", "soi", "da"], mau: [0xffffff, 0xffe9c4, 0xf4dfba, 0xe6c79c], dinh: 0x3f7fc4, chan: 0xe2d6c0, dat: 0x9a7b4c, xa: 1000, cay: ["co1", "co2", "keo", "co1", "kho"], bui: ["bui3", "bui2"], co: { mau: 0xe8d49a, day: 0.1, la: [0xc2a55e, 0xa89a55] } },
    tuyet: { lop: ["tuyet", "la", "soi", "da"], mau: [0xffffff, 0xa0a498, 0xd6d8de, 0xa8aab0], dinh: 0x7f9dbc, chan: 0xd3dde6, dat: 0xaab4be, am: 0xfff0e0, xa: 760, mayDay: true, nang: 3.4, tuyet: 1, cay: ["thong2", "thong1", "thong3", "thong1", "bach1", "kho"], bui: ["bui2", "bui1"], co: { mau: 0xc8c4a0, day: 0.12, la: [0xb3a56c, 0x8f8a5c] } },
  };
  // Buổi trong ngày và thời tiết: sửa màu trời, nắng, tầm sương của một cảnh. gio: ngay | chieu | dem. tt: quang | mua | suong.
  function thoiTiet(C, gio, tt) {
    const o = { ...C, dem: gio === "dem" };
    if (gio === "dem") Object.assign(o, { gan: 20, xa: 560 });
    if (gio === "chieu") Object.assign(o, { dinh: 0x3f6296, chan: 0xf0ae78, am: 0xffa65c, nang: (C.nang ?? 4.6) * 0.86, phoi: 1.02, xa: (C.xa ?? 700) * 0.8 });
    if (tt === "mua") Object.assign(o, { mayDay: true, phu: 1, uot: 1, gan: 8, xa: Math.min(o.xa ?? 700, 420) }, gio === "dem" ? {} : gio === "chieu" ? { dinh: 0x59626f, chan: 0xb39c8a, am: 0xe8c3a0, nang: 1.5 } : { dinh: 0x67747f, chan: 0x9ca8b0, am: 0xd6dee6, nang: 1.7, phoi: 1.25 });
    if (tt === "suong") Object.assign(o, { gan: 3, xa: gio === "dem" ? 170 : 200 }, gio === "ngay" ? { dinh: 0x9db0bd, chan: 0xc9d2d4, am: 0xfff0da, nang: 2.5 } : {});
    return o;
  }
  // Người chơi chọn mức ở bảng cài đặt chung, và có thể chỉnh riêng từng mục.
  const chonMuc = () => {
    const m = { khoi: false, du: 0, ...MUC[{ thap: "nhe", trung: "vua", cao: "cao", cuc: "cuc", sieu: "sieu" }[MucHinh.muc]] }, t = MucHinh.tuy, nhan = (k, he) => { m[k] = Math.round((m[k] * (he ?? 100)) / 100); };
    if (m.khoi) return m;
    m.msaa = t.rang ?? m.msaa; m.bong = t.bong ?? m.bong; m.ao = !!(t.ao ?? m.ao); m.tia = !!(t.tia ?? m.tia);
    nhan("co", t.co); nhan("la", t.co); nhan("gan", t.xa); nhan("giua", t.xa);
    return m;
  };
  // Đổi mức giữa trận, không dựng lại bản đồ: sửa kho.muc tại chỗ (mọi nơi đang cầm chung vật này) rồi gọi các phần đã ghi tên ở kho.khiDoi.
  // Sang hay rời mức Thấp thì tải bộ ảnh, hình cây của mức kia rồi thế vào vật cũ. Mất mạng thì giữ hình cũ, vẫn đổi độ nét, bóng, hậu kỳ.
  let lanDoi = 0;
  async function doiMuc(kho) {
    const lan = ++lanDoi, moi = chonMuc();
    let k = null;
    if (moi.khoi !== kho.muc.khoi) { try { k = await nap(kho.T, kho.renderer, moi); } catch (e) { console.warn("Không tải được đồ hoạ mức mới", e); moi.khoi = kho.muc.khoi; } }
    if (lan !== lanDoi) return; // đã bấm sang mức khác trong lúc chờ
    Object.assign(kho.muc, moi);
    if (k) {
      for (const t of ["cay", "xay", "xayN"]) { kho[t].dispose(); kho[t].image = k[t].image; kho[t].needsUpdate = true; }
      kho.hinh = k.hinh;
      for (const [khoa, v] of kho.dat) taiDat(kho, khoa.split(","), v);
    }
    for (const f of [...kho.khiDoi]) f();
  }

  // ---------- Nạp ảnh và mô hình ----------
  async function lay(url, kieu) {
    for (let i = 0; ; i++) {
      try { const r = await fetch(GOC + url); if (!r.ok) throw new Error(r.status + " " + url); return await r[kieu](); }
      catch (e) { if (i >= 2) throw e; await new Promise((ok) => setTimeout(ok, 800 * (i + 1))); }
    }
  }
  // Mức Thấp chỉ cần màu trung bình của ảnh và cỡ của cây, đã tính sẵn trong mot-diem.json nên không phải tải ảnh và hình cây.
  let tho;
  const motDiem = () => (tho ??= lay("mot-diem.json", "json").catch((e) => { tho = null; throw e; }));
  async function diem(url, w, h) { // điểm ảnh RGBA đã co về w×h
    if (w === 1) return new Uint8Array((await motDiem()).anh[url]);
    const bmp = await createImageBitmap(await lay(url, "blob")), c = document.createElement("canvas");
    c.width = w; c.height = h || Math.round((w * bmp.height) / bmp.width);
    const x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
    return x.getImageData(0, 0, c.width, c.height).data;
  }
  function mang(T, data, size, n, srgb, aniso) {
    const t = new T.DataArrayTexture(data, size, size, n);
    t.format = T.RGBAFormat; t.type = T.UnsignedByteType; if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true;
    return t;
  }
  async function anh(T, url, o = {}) {
    const bmp = await createImageBitmap(await lay(url, "blob"), { imageOrientation: "flipY", premultiplyAlpha: "none" }), t = new T.Texture(bmp);
    t.flipY = false; if (o.srgb) t.colorSpace = T.SRGBColorSpace;
    if (o.lap) t.wrapS = t.wrapT = T.RepeatWrapping;
    if (o.phang) { t.minFilter = T.LinearFilter; t.generateMipmaps = false; }
    t.needsUpdate = true;
    return t;
  }
  // Nạp phần dùng chung. bao(phần trăm) để hiện tiến độ. Trả về kho dùng cho các hàm dưới.
  async function nap(T, renderer, muc, bao = () => {}) {
    const aniso = Math.min(muc.gan >= 40 ? 16 : 4, renderer.capabilities.getMaxAnisotropy());
    let xong = 0;
    const viec = (p) => p.then((v) => { bao(++xong / (muc.khoi ? 6 : 8)); return v; }), cs = muc.khoi ? 1 : 512;
    const [[rgb, al, cay], xay, xayN, may1, may2, khoi] = await Promise.all([
      muc.khoi ? viec(motDiem()).then((d) => [null, null, d]) : Promise.all([viec(diem("cay.webp", 512)), viec(diem("cay-a.webp", 512)), viec(napCay())]),
      viec(diem("xay.webp", cs)), viec(diem("xay-n.webp", cs)), viec(anh(T, "may-thua.webp", { phang: true, lap: true })), viec(anh(T, "may-day.webp", { phang: true, lap: true })), viec(anh(T, "khoi.webp")),
    ]);
    const tb = cay.tb || []; // màu trung bình mỗi lớp, làm nền cho ảnh chụp cây để mép lá không viền đen
    for (let l = tb.length, n = 512 * 512 * 4; l < 14; l++) { let a = 0, b = 0, c = 0, w = 0; for (let i = l * n; i < l * n + n; i += 4) { rgb[i + 3] = al[i]; if (al[i] > 128) { a += rgb[i]; b += rgb[i + 1]; c += rgb[i + 2]; w++; } } tb.push([a / w / 255, b / w / 255, c / w / 255]); }
    const la = muc.khoi ? new Uint8Array(tb.flatMap((c) => [...c.map((x) => x * 255), 255])) : rgb;
    const kho = { T, renderer, muc, aniso, tb, cay: mang(T, la, muc.khoi ? 1 : 512, 14, true, aniso), xay: mang(T, xay, cs, 8, true, aniso), xayN: mang(T, xayN, cs, 8, false, aniso), may1, may2, khoi, hinh: {}, dat: new Map(), khiDoi: new Set() };
    for (const [ten, lods] of Object.entries(cay.ds)) kho.hinh[ten] = lods.map((l) => (muc.khoi ? cayKhoi(T, ten, l) : hinhCay(T, cay.bin, l)));
    suaSuong(T);
    return kho;
  }
  // Hình cây nén bằng meshopt, trang phải nạp do-hoa/meshopt.js.
  async function napCay() {
    const [bin, ds] = await Promise.all([lay("cay-nen.bin", "arrayBuffer"), lay("cay-nen.json", "json"), MeshoptDecoder.ready]);
    return { bin, ds };
  }
  // o: chỗ bắt đầu, k: độ dài năm khối (vị trí, toạ độ ảnh, pháp tuyến, aC, tam giác), v: số đỉnh, i: số chỉ mục, s: cỡ.
  function hinhCay(T, bin, { o, k, v, i, s }) {
    const giai = (j, n, buoc, kieu = "ATTRIBUTES") => { const ra = new Uint8Array(n * buoc); MeshoptDecoder.decodeGltfBuffer(ra, n, buoc, new Uint8Array(bin, k.slice(0, j).reduce((a, b) => a + b, o), k[j]), kieu); return ra.buffer; };
    const g = new T.BufferGeometry(), p = new Int16Array(giai(0, v, 8)), uv = new Int16Array(giai(1, v, 4)), P = new Float32Array(v * 3), U = new Float32Array(v * 2);
    for (let q = 0; q < v; q++) for (let j = 0; j < 3; j++) P[q * 3 + j] = (p[q * 4 + j] / 32767) * s;
    for (let k = 0; k < U.length; k++) U[k] = uv[k] / 4096;
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("uv", new T.BufferAttribute(U, 2));
    g.setAttribute("normal", new T.BufferAttribute(new Int8Array(giai(2, v, 4)), 4, true));
    g.setAttribute("aC", new T.BufferAttribute(new Uint8Array(giai(3, v, 4)), 4));
    g.setIndex(new T.BufferAttribute(new Uint16Array(giai(4, i, 2, "TRIANGLES")), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }

  // Cây khối cho mức Thấp: thân hộp, tán vài khối tròn hay nón ít cạnh, vừa bằng cây thật nên luật va chạm và tầm nhìn không đổi.
  function cayKhoi(T, ten, [cao, r, lopLa, lopThan]) {
    const ds = [], bui = /^bui/.test(ten), thong = /^thong/.test(ten);
    const them = (g, x, y, z, lop) => { ds.push([(g.index ? g.toNonIndexed() : g).translate(x, y, z), lop]); };
    if (!bui) them(new T.CylinderGeometry(cao * 0.018, cao * 0.03, cao * 0.8, 6), 0, cao * 0.4, 0, lopThan);
    if (ten === "kho") for (const [h, a] of [[0.45, 0.6], [0.6, 2.7], [0.72, 4.6]]) them(new T.CylinderGeometry(cao * 0.008, cao * 0.014, cao * 0.3, 5).rotateZ(-0.9).rotateY(a), Math.cos(a) * cao * 0.1, cao * h, -Math.sin(a) * cao * 0.1, lopThan);
    else if (thong) for (const [h, k] of [[0.34, 1], [0.58, 0.74], [0.82, 0.46]]) them(new T.ConeGeometry(r * k, cao * 0.36, 7), 0, cao * h, 0, lopLa);
    else if (bui) for (const [x, k] of [[-0.35, 0.8], [0.35, 1]]) them(new T.IcosahedronGeometry(r * k * 0.8, 0).scale(1, Math.min(1, cao / r), 1), x * r, cao * 0.4, x * r * 0.5, lopLa);
    else for (const [x, y, z, k] of [[0, 0.74, 0, 1], [0.55, 0.6, 0.2, 0.72], [-0.5, 0.63, -0.3, 0.68]]) them(new T.IcosahedronGeometry(r * k * 0.85, 0), x * r, cao * y, z * r, lopLa);
    const P = [], N = [], C = [], U = [];
    for (const [g, lop] of ds) { g.computeVertexNormals(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { U.push(0.5, 0.5); C.push(255 * Math.min(1, 0.55 + 0.45 * (g.attributes.position.getY(i) / cao)), 0, lop, 255); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
    g.setAttribute("aC", new T.BufferAttribute(new Uint8Array(C), 4)); g.setIndex([...Array(P.length / 3).keys()]); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }

  // ---------- Sương mù ----------
  // Sương đặc dần theo khoảng cách, ửng vàng về phía mặt trời. Sửa một lần cho mọi vật liệu của three.js.
  const SUONG = `vec3 mauSuong(vec3 c, vec3 d){ float s = max(dot(d, ${vec(NANG)}), 0.0); return mix(c, vec3(1.18, 0.98, 0.74) * dot(c, vec3(0.42)), pow(s, 6.0) * 0.5); }`;
  function suaSuong(T) {
    const C = T.ShaderChunk;
    C.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vFogDir;\n#endif";
    C.fog_vertex = "#ifdef USE_FOG\n vFogDir = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif";
    C.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogDir; uniform float fogNear; uniform float fogFar;\n${SUONG}\n#endif`;
    C.fog_fragment = `#ifdef USE_FOG
      { float fd = length(vFogDir); float ff = 1.0 - exp(-1.7 * pow(max(fd - fogNear, 0.0) / fogFar, 1.35)); gl_FragColor.rgb = mix(gl_FragColor.rgb, mauSuong(fogColor, vFogDir / fd), ff); }\n#endif`;
  }

  // ---------- Trời, nắng, ánh sáng môi trường ----------
  function troi(kho, scene) {
    const { T, renderer, muc } = kho, c = (h, k = 1) => new T.Color(h).multiplyScalar(k), nang = new T.Vector3(...NANG);
    const u = { uDinh: { value: c(0) }, uChan: { value: c(0) }, uNang: { value: c(0) }, uMay: { value: kho.may1 }, uMayS: { value: c(0) }, uMayT: { value: c(0) }, uDem: { value: 0 }, uDat: { value: c(0) }, uMT: { value: 0 }, uPhu: { value: 1 } };
    const vom = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: u, toneMapped: true,
      vertexShader: "varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }",
      fragmentShader: `varying vec3 vD; uniform vec3 uDinh, uChan, uNang, uMayS, uMayT, uDat; uniform sampler2D uMay; uniform float uDem, uMT, uPhu; ${SUONG}
        float h3(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        void main(){
          vec3 d = normalize(vD); float y = max(d.y, 0.0), s = dot(d, ${vec(NANG)}); vec3 hor = mauSuong(uChan, d);
          vec3 c = mix(hor, mix(uChan, uDinh, 0.5), 1.0 - exp(-y * 6.0)); c = mix(c, uDinh, 1.0 - exp(-y * 1.9));
          c += uNang * (pow(max(s, 0.0), 24.0) * 0.05 + pow(max(s, 0.0), 220.0) * 0.12);
          if (uDem > 0.5 && uMT < 0.5) { vec3 g = floor(d * 190.0); float r = h3(g); vec3 f = fract(d * 190.0) - 0.5; c += vec3(0.9, 0.95, 1.0) * step(0.9975, r) * smoothstep(0.3, 0.0, length(f)) * (0.25 + 0.9 * fract(r * 913.0)) * smoothstep(0.03, 0.25, y); }
          float dia = uDem > 0.5 ? smoothstep(0.99964, 0.99972, s) : smoothstep(0.99986, 0.99994, s);
          float el = asin(clamp(y, 0.0, 1.0)); vec2 uv = vec2((atan(d.z, d.x) - ${Math.atan2(NANG[2], NANG[0]).toFixed(5)}) / 6.28318, pow(el / 1.570796, 0.625));
          vec3 m = texture2D(uMay, uv).rgb; float a = smoothstep(0.02, 0.98, m.b) * uPhu; vec3 may = m.r * m.r * uMayS + m.g * uMayT; may = mix(may, hor, exp(-el * 7.0) * 0.85);
          if (uMT < 0.5) c += uNang * dia * (uDem > 0.5 ? 2.2 : 26.0) * (1.0 - a);
          c = mix(c, may, a);
          if (d.y < 0.0) c = uMT > 0.5 ? mix(uChan, uDat, smoothstep(0.0, -0.12, d.y)) : hor;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    vom.frustumCulled = false; vom.renderOrder = -10; scene.add(vom);
    const den = new T.DirectionalLight(0xffffff, 1);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; den.shadow.bias = -0.0004; den.shadow.normalBias = 0.05; den.shadow.radius = 2.2;
    const datBong = () => { den.castShadow = !!muc.bong; if (muc.bong) den.shadow.mapSize.setScalar(Math.min(muc.bong, renderer.capabilities.maxTextureSize)); den.shadow.map?.dispose(); den.shadow.map = null; };
    datBong(); kho.khiDoi.add(datBong);
    scene.add(den, den.target);
    scene.fog = new T.Fog(0, 0, 1000);
    const pm = new T.PMREMGenerator(renderer), phu = new T.Scene();
    let rt = null;
    const o = {
      den, vom, nang, dem: false, troiMau: c(0), datMau: c(0), phoi: 1, sang: 1, // sang: độ sáng người chơi chỉnh
      // cfg: dinh, chan (màu trời, chân trời), xa (tầm sương), gan, mayDay, dem, dat (màu đất hắt lên), am (nắng ấm)
      dat(cfg) {
        const dem = (o.dem = !!cfg.dem);
        u.uDem.value = dem ? 1 : 0; u.uMay.value = cfg.mayDay ? kho.may2 : kho.may1; u.uPhu.value = cfg.phu ?? 1;
        if (dem) { u.uDinh.value.setRGB(0.02, 0.034, 0.07); u.uChan.value.setRGB(0.066, 0.09, 0.128); u.uNang.value.setRGB(0.5, 0.6, 0.85); u.uMayS.value.setRGB(0.12, 0.148, 0.2); u.uMayT.value.setRGB(0.038, 0.05, 0.075); }
        else { u.uDinh.value.copy(c(cfg.dinh)); u.uChan.value.copy(c(cfg.chan)); u.uNang.value.copy(c(cfg.am || 0xffe2b8, 1)); u.uMayS.value.setRGB(1.7, 1.56, 1.36); u.uMayT.value.copy(c(cfg.chan)).multiplyScalar(cfg.mayDay ? 0.95 : 0.62); }
        u.uDat.value.copy(c(cfg.dat, dem ? 0.12 : 0.5));
        den.color.copy(dem ? c(0xa9c4ff) : c(cfg.am || 0xffe2b8)); den.intensity = dem ? 2 : cfg.nang ?? 4.6; // đêm trăng sáng: vẫn tối nhưng nhìn rõ đường và cây
        scene.fog.color.copy(u.uChan.value).multiplyScalar(dem ? 1 : 0.92); scene.fog.near = cfg.gan ?? 20; scene.fog.far = cfg.xa ?? 700;
        o.phoi = dem ? 2.3 : cfg.phoi ?? 0.92;
        u.uMT.value = 1; phu.add(vom);
        const cu = rt; rt = pm.fromScene(phu, 0, 0.1, 10); scene.environment = rt.texture; cu?.dispose();
        scene.add(vom); u.uMT.value = 0;
        scene.environmentIntensity = dem ? 2.1 : 0.95;
        // ánh trời cho lá và cỏ (vật liệu nhẹ không đọc ảnh môi trường)
        o.troiMau.copy(u.uDinh.value).multiplyScalar(0.55).add(u.uChan.value.clone().multiplyScalar(0.5)).multiplyScalar(dem ? 2.2 : 0.92); { const l = o.troiMau.r * 0.3 + o.troiMau.g * 0.6 + o.troiMau.b * 0.1; o.troiMau.lerp(new T.Color(l, l, l * 0.92), dem ? 0.2 : 0.55); }
        o.datMau.copy(u.uDat.value).multiplyScalar(0.6).add(u.uChan.value.clone().multiplyScalar(0.2));
        G.uTuyet.value = cfg.tuyet || 0; G.uUot.value = cfg.uot || 0; G.uTroi.value.copy(o.troiMau); G.uHat.value.copy(o.datMau);
      },
      // Khung bóng đổ đi theo người chơi, bám lưới điểm ảnh của bóng để viền bóng không rung.
      theo(p, r) {
        if (!den.castShadow) { den.target.position.copy(p); den.position.copy(p).addScaledVector(nang, 200); return; }
        const s = den.shadow.camera, buoc = (r * 2) / muc.bong;
        if (s.right !== r) { Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 7 }); s.updateProjectionMatrix(); }
        X.set(0, 1, 0).cross(nang).normalize(); Y.crossVectors(nang, X);
        const a = Math.round(p.dot(X) / buoc) * buoc, b = Math.round(p.dot(Y) / buoc) * buoc, d = p.dot(nang);
        den.target.position.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(nang, d);
        den.position.copy(den.target.position).addScaledVector(nang, r * 3.5);
      },
    };
    const X = new T.Vector3(), Y = new T.Vector3();
    G.uTroi.value = new T.Color(); G.uHat.value = new T.Color(); G.uHuong.value ??= new T.Vector2();
    return o;
  }
  // Giá trị chung cho mọi vật liệu ở đây: giờ (gió), ánh trời, đất hắt, tầm ảnh chụp, vị trí người.
  const G = { uGio: { value: 0 }, uTroi: { value: null }, uHat: { value: null }, uXa: { value: 60 }, uTuyet: { value: 0 }, uTam: { value: null }, uGan: { value: 0 }, uHuong: { value: null }, uUot: { value: 0 } }; // uGan: lá gần ống kính hơn mức này (m) thì mờ đi

  // ---------- Đất ----------
  // Bốn lớp: 0 nền, 1 dưới tán cây, 2 đường, 3 vách đá (tự hiện ở chỗ dốc). Trọng số ở đỉnh: aW = (lớp 1, lớp 2, lớp 3, bóng nướng sẵn).
  // Trả về ngay với màu tạm, ảnh thật thế vào khi tải xong (xong: Promise).
  function napDat(kho, ten) {
    const khoa = ten.join();
    if (!kho.dat.has(khoa)) {
      const tam = (v) => mang(kho.T, new Uint8Array(Array.from({ length: 16 }, (_, i) => v[i % 4])), 1, 4, false, 1), v = { uM: { value: tam([60, 62, 40, 255]) }, uP: { value: tam([128, 128, 128, 255]) } };
      taiDat(kho, ten, v);
      kho.dat.set(khoa, v);
    }
    return kho.dat.get(khoa);
  }
  function taiDat(kho, ten, v) {
    const { T, muc, aniso } = kho, s = muc.dat, sn = muc.khoi ? 1 : 512;
    v.xong = (async () => {
      const a = new Uint8Array(s * s * 16), n = new Uint8Array(sn * sn * 16);
      await Promise.all(ten.map(async (t, i) => { const [c, p] = await Promise.all([diem(t + ".webp", s, s), diem((t === "co-kho" ? "co" : t) + "-n.webp", sn, sn)]); a.set(c, s * s * 4 * i); n.set(p, sn * sn * 4 * i); }));
      if (s !== muc.dat) return; // đổi mức trong lúc tải
      v.uM.value.dispose(); v.uP.value.dispose();
      v.uM.value = mang(T, a, s, 4, true, aniso); v.uP.value = mang(T, n, sn, 4, false, aniso);
    })().catch((e) => { if (s === muc.dat) kho.dat.delete(ten.join()); console.warn("Không tải được ảnh đất", e); });
  }
  const DAT_GLSL = `
    uniform sampler2DArray uM, uP; uniform vec3 uS[4]; uniform vec4 uCo; uniform float uUot; varying vec3 vWP; varying vec3 vWN; varying vec4 vW;
    vec3 gN; float gR; float gH;
    void lop(int i, vec2 uv, float w, float xa, inout vec3 c, inout vec2 n, inout float h){
      if (w < 0.012) return; vec3 a = texture(uM, vec3(uv, float(i))).rgb; vec4 p = vec4(0.5);
      #ifdef PHAP
        vec3 u2 = vec3(uv.yx * 0.217 + 0.37, float(i)); p = mix(texture(uP, vec3(uv, float(i))), texture(uP, u2).yxzw, 0.75 * xa); a = mix(a, texture(uM, u2).rgb, 0.18 + 0.67 * xa); // ở xa đổi sang vân to, khỏi thấy ô lặp
      #endif
      c += a * uS[i] * w; n += (p.xy * 2.0 - 1.0) * w; h += p.z * w;
    }
    vec3 datDa(){
      vec3 g = normalize(vWN); float xa = smoothstep(14.0, 90.0, length(vWP - cameraPosition));
      float m1 = texture(uP, vec3(vWP.xz * 0.021, 0.0)).z, m2 = texture(uP, vec3(vWP.zx * 0.0047, 1.0)).z, doc = 1.0 - g.y, mm = m1 * 0.5 + m2 * 0.5 - 0.5;
      #ifdef TANG
        float r = 1.0 - smoothstep(0.62, 0.86, g.y + mm * 0.5) * uCo.w; vec4 w = vec4(1.0 - r, 0.0, 0.0, r);
      #else
        vec4 w = vec4(0.0, clamp(vW.x + mm * 0.8 * step(0.02, vW.x), 0.0, 1.0), clamp(vW.y + mm * 0.7 * step(0.02, vW.y) , 0.0, 1.0), 0.0);
        w.w = clamp(smoothstep(0.20, 0.40, doc + mm * 0.22) + vW.z, 0.0, 1.0); w.y *= 1.0 - w.w; w.z = min(w.z * (1.0 - w.w), 1.0 - w.w); w.y = min(w.y, 1.0 - w.w - w.z); w.x = 1.0 - w.y - w.z - w.w;
      #endif
      vec3 c = vec3(0.0); vec2 n = vec2(0.0); float h = 0.0, h3 = 0.0;
      lop(0, vWP.xz * uCo.x, w.x, xa, c, n, h); lop(1, vWP.xz * 0.27, w.y, xa, c, n, h); lop(2, vWP.xz * 0.33, w.z, xa, c, n, h);
      gN = normalize(g + vec3(n.x, 0.0, -n.y) * 0.85);
      if (w.w > 0.012) { vec3 b = abs(g); b = pow(b, vec3(4.0)); b /= b.x + b.y + b.z; vec3 c2 = vec3(0.0); vec2 nx = vec2(0.0), ny = vec2(0.0), nz = vec2(0.0); float k = DA_CO;
        lop(3, vWP.zy * k, b.x, xa, c2, nx, h3); lop(3, vWP.xz * k, b.y, xa, c2, ny, h3); lop(3, vWP.xy * k, b.z, xa, c2, nz, h3);
        vec4 to = texture(uP, vec3((vWP.x + vWP.z) * 0.011, vWP.y * 0.019, 3.0)); c2 *= 0.5 + to.z; c += c2 * w.w; h += h3 * w.w; vec3 ngang = normalize(vec3(g.z, 0.0, -g.x) + 1e-4); g += (ngang * (to.x * 2.0 - 1.0) + vec3(0.0, to.y * 2.0 - 1.0, 0.0)) * 1.5 * xa; gN = normalize(gN * (1.0 - w.w) + w.w * (g + vec3(0.0, nx.y, nx.x) + vec3(ny.x, 0.0, -ny.y) + vec3(nz.x, nz.y, 0.0))); }
      c *= 0.80 + 0.42 * m2 + 0.10 * mm; gR = mix(uCo.y, uCo.z, w.w) - 0.10 * h;
      #ifdef DINH_TUYET
        { float t = smoothstep(0.0, 14.0, vWP.y - DINH_TUYET + m2 * 22.0 - 11.0) * smoothstep(0.42, 0.72, normalize(vWN).y + mm * 0.3); c = mix(c, vec3(0.72, 0.77, 0.84), t); gN = normalize(mix(gN, g, t * 0.6)); }
      #endif
      #ifdef BO_NUOC
        { float u = 1.0 - smoothstep(0.25, 1.3, vWP.y); c *= 1.0 - 0.45 * u; gR -= 0.35 * u; } // cát ướt sát mép nước
      #endif
      c *= 1.0 - 0.28 * uUot; gR = mix(gR, max(gR - 0.2 - 0.3 * m2, 0.5), uUot);
      #ifdef KHOI
        gN = normalize(cross(dFdx(vWP), dFdy(vWP))); gN *= sign(gN.y + 1e-4); h = 0.5;
      #endif
      gH = h; return c;
    }`;
  function vatDat(kho, lop, o = {}) {
    const { T, muc } = kho, m = muc.hau ? new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }) : new T.MeshLambertMaterial(); // máy yếu: đất chiếm nửa màn hình, dùng loại rẻ
    const s = (o.mau || [0xffffff, 0xffffff, 0xffffff, 0xffffff]).map((v) => { const k = new T.Color(v); return new T.Vector3(k.r, k.g, k.b); });
    const theoMuc = () => { for (const [t, co] of [["PHAP", muc.phap], ["KHOI", muc.khoi]]) if (co) m.defines[t] = 1; else delete m.defines[t]; m.needsUpdate = true; };
    m.defines = { ...(o.tang ? { TANG: 1 } : {}), ...(o.dinhTuyet ? { DINH_TUYET: o.dinhTuyet.toFixed(1) } : {}), ...(o.boNuoc ? { BO_NUOC: 1 } : {}), DA_CO: (o.da || 0.14).toFixed(3) };
    theoMuc(); kho.khiDoi.add(theoMuc);
    m.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, { uM: lop.uM, uP: lop.uP, uS: { value: s }, uTroi: G.uTroi, uHat: G.uHat, uUot: G.uUot, uCo: { value: new T.Vector4(o.co || 0.3, o.nham ?? 0.97, 0.92, o.phuTren ?? 1) } });
      h.vertexShader = h.vertexShader.replace("#include <common>", `#include <common>\n varying vec3 vWP; varying vec3 vWN; varying vec4 vW; ${o.tang ? "" : "attribute vec4 aW;"}`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n mat3 mw = mat3(modelMatrix)${o.tang ? " * mat3(instanceMatrix)" : ""}; vWN = ${o.tang ? "normalize(mw * (objectNormal / vec3(dot(mw[0], mw[0]), dot(mw[1], mw[1]), dot(mw[2], mw[2]))))" : "mw * objectNormal"};`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\n vWP = (modelMatrix * ${o.tang ? "instanceMatrix * " : ""}vec4(position, 1.0)).xyz; vW = ${o.tang ? "vec4(0.0, 0.0, 0.0, 1.0)" : "aW"};`);
      h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uTroi, uHat;\n" + DAT_GLSL)
        .replace("#include <map_fragment>", "diffuseColor.rgb = datDa();")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = gR;")
        .replace("#include <normal_fragment_maps>", "normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);")
        .replace("#include <aomap_fragment>", `${m.isMeshStandardMaterial ? "" : "reflectedLight.indirectDiffuse = diffuseColor.rgb * mix(uHat, uTroi, gN.y * 0.5 + 0.5) * 1.6;"} { float kx = ${muc.bong ? "smoothstep(45.0, 75.0, length(vWP - cameraPosition))" : "1.0"}; reflectedLight.directDiffuse *= mix(1.0, vW.w, kx); reflectedLight.directSpecular *= 0.35; reflectedLight.indirectDiffuse *= (0.45 + 0.55 * vW.w) * (0.72 + 0.4 * gH); reflectedLight.indirectSpecular *= 0.4 * vW.w; }`);
    };
    m.customProgramCacheKey = () => "dat" + m.type + JSON.stringify(m.defines) + !!muc.bong;
    return m;
  }
  // Lưới đất size×size, cao(x, z) là độ cao, tron(x, z, h, dốc) trả [lớp 1, lớp 2, lớp 3]. bongCay: danh sách {x, z, r, h} để nướng bóng tán cây.
  function luoiDat(kho, size, segs, cao, tron, bongCay = [], chim = -1e9) { // chim: bỏ các ô nằm sâu hơn mức này (đáy biển)
    const { T } = kho, n = segs + 1, b = size / segs, P = new Float32Array(n * n * 3), N = new Float32Array(n * n * 3), W = new Float32Array(n * n * 4), H = new Float32Array(n * n), id = new Uint32Array(segs * segs * 6);
    for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) { const x = k * b - size / 2, z = j * b - size / 2; H[i] = cao(x, z); P[i * 3] = x; P[i * 3 + 1] = H[i]; P[i * 3 + 2] = z; }
    const at = (k, j) => H[clamp(j, 0, segs) * n + clamp(k, 0, segs)];
    const doc = (x, z) => { const u = clamp(x / b + segs / 2, 0, segs - 1e-3), v = clamp(z / b + segs / 2, 0, segs - 1e-3), k = Math.floor(u), j = Math.floor(v), a = u - k, c = v - j; return (at(k, j) * (1 - a) + at(k + 1, j) * a) * (1 - c) + (at(k, j + 1) * (1 - a) + at(k + 1, j + 1) * a) * c; };
    const [sx, sy, sz] = NANG, q = Math.hypot(sx, sz);
    for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) {
      const dx = (at(k + 1, j) - at(k - 1, j)) / (2 * b), dz = (at(k, j + 1) - at(k, j - 1)) / (2 * b), l = Math.hypot(dx, 1, dz), x = P[i * 3], z = P[i * 3 + 2];
      N[i * 3] = -dx / l; N[i * 3 + 1] = 1 / l; N[i * 3 + 2] = -dz / l;
      const t = tron(x, z, H[i], Math.hypot(dx, dz), i); W[i * 4] = t[0]; W[i * 4 + 1] = t[1]; W[i * 4 + 2] = t[2] || 0;
      let sang = 1; // núi che nắng
      for (let d = b * 1.5; d < 170; d *= 1.5) { const hh = H[i] + (d / q) * sy, g = doc(x + (sx / q) * d, z + (sz / q) * d); sang = Math.min(sang, 0.5 + ((hh - g) / (d * 0.10))); if (sang <= 0) break; }
      W[i * 4 + 3] = clamp(sang, 0.12, 1);
    }
    for (const c of bongCay) { // bóng tán cây ngả theo nắng
      const d = (c.h * 0.55 * q) / sy, cx = c.x - (sx / q) * d, cz = c.z - (sz / q) * d, r = c.r + b * 0.6;
      for (const [ox, oz, rr, m] of [[cx, cz, r, 0.62], [c.x, c.z, r * 0.8, 0.3]]) {
        for (let j = Math.max(0, Math.ceil((oz - rr) / b + segs / 2)); j <= Math.min(segs, (oz + rr) / b + segs / 2); j++) for (let k = Math.max(0, Math.ceil((ox - rr) / b + segs / 2)); k <= Math.min(segs, (ox + rr) / b + segs / 2); k++) {
          const i = j * n + k, e = Math.hypot(P[i * 3] - ox, P[i * 3 + 2] - oz) / rr; if (e < 1) W[i * 4 + 3] = Math.max(Math.min(W[i * 4 + 3], 0.26), W[i * 4 + 3] * (1 - m * (1 - e * e))); // rừng rậm vẫn còn ánh trời lọt xuống
        }
      }
    }
    for (let j = 0, o = 0; j < segs; j++) for (let k = 0; k < segs; k++) { const a = j * n + k; if (Math.max(H[a], H[a + 1], H[a + n], H[a + n + 1]) < chim) continue; id[o++] = a; id[o++] = a + n; id[o++] = a + 1; id[o++] = a + 1; id[o++] = a + n; id[o++] = a + n + 1; }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("aW", new T.BufferAttribute(W, 4)); g.setIndex(new T.BufferAttribute(id, 1));
    { let c = id.length; while (c && !id[c - 1] && !id[c - 2] && !id[c - 3]) c -= 3; g.setDrawRange(0, c); }
    return { g, H, W, n, b, size, cao: doc };
  }

  // Mặt nước ở y = 0: gợn sóng, nông thì trong và xanh ngọc, sâu thì xanh thẫm, mép bờ có bọt. dat: kết quả luoiDat.
  function nuoc(kho, dat, o = {}) {
    const { T } = kho, n = dat.n, D = new Uint16Array(n * n); for (let i = 0; i < n * n; i++) D[i] = T.DataUtils.toHalfFloat(clamp(dat.H[i], -60, 20));
    const sau = new T.DataTexture(D, n, n, T.RedFormat, T.HalfFloatType); sau.minFilter = sau.magFilter = T.LinearFilter; sau.needsUpdate = true;
    kho.songN ??= new T.TextureLoader().load(GOC + "nuoc.webp", (t) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = kho.aniso; t.needsUpdate = true; });
    kho.songN.wrapS = kho.songN.wrapT = T.RepeatWrapping;
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0, transparent: true });
    m.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, { uSong: { value: kho.songN }, uSau: { value: sau }, uO: { value: new T.Vector2(dat.size, n) }, uGio: G.uGio, uNong: { value: new T.Color(o.nong || 0x2f8f8c) }, uTham: { value: new T.Color(o.tham || 0x0a3350) } });
      h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(position, 1.0)).xyz;");
      h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; uniform sampler2D uSong; uniform sampler2D uSau; uniform vec2 uO; uniform float uGio; uniform vec3 uNong, uTham; vec3 gS; vec3 song(vec2 u){ return texture2D(uSong, u).xzy * 2.0 - 1.0; }")
        .replace("#include <map_fragment>", `{ vec2 q = vWP.xz; float xa = length(vWP - cameraPosition), t = uGio; vec2 uv = (q / uO.x + 0.5) * (uO.y - 1.0) / uO.y + 0.5 / uO.y;
          float s = any(greaterThan(abs(q), vec2(uO.x * 0.499))) ? 40.0 : max(0.0, -texture2D(uSau, uv).r);
          gS = song(q * 0.09 + t * vec2(0.021, 0.013)) + song(q.yx * 0.043 - t * vec2(0.012, 0.017)) + song(q * 0.0113 + t * 0.0045) * 1.3 + song(q.yx * 0.0031 + t * 0.0012) * 0.9; gS = normalize(vec3(gS.x, gS.y * (1.5 + xa * 0.004) + 0.6, gS.z)); gS.y = max(gS.y, 0.2);
          float k = 1.0 - exp(-s * 0.16), bot = smoothstep(0.55, 0.0, s + (gS.x + gS.z) * 0.55 + sin(t * 0.7 + (q.x + q.y) * 0.05) * 0.22) * smoothstep(0.0, 0.06, s);
          diffuseColor.rgb = mix(mix(uNong, uTham, k), vec3(0.86, 0.9, 0.9), bot * 0.85); diffuseColor.a = max(mix(0.42, 0.97, 1.0 - exp(-s * 0.55)), bot * 0.9) * smoothstep(0.0, 0.05, s); }`)
        .replace("#include <normal_fragment_maps>", "normal = normalize((viewMatrix * vec4(normalize(gS), 0.0)).xyz);");
    };
    const mat = new T.Mesh(new T.PlaneGeometry(9000, 9000, 24, 24).rotateX(-Math.PI / 2), m); mat.receiveShadow = false; mat.renderOrder = 2;
    mat.don = () => { sau.dispose(); m.dispose(); };
    return mat;
  }
  // Độ phủ của các điểm (cây) lên lưới n×n: 1 ở gốc, 0 ở bán kính r.
  function phu(n, size, ds, r) {
    const A = new Float32Array(n * n), b = size / (n - 1);
    for (const c of ds) for (let j = Math.max(0, Math.ceil((c.z - r + size / 2) / b)); j <= Math.min(n - 1, (c.z + r + size / 2) / b); j++) for (let k = Math.max(0, Math.ceil((c.x - r + size / 2) / b)); k <= Math.min(n - 1, (c.x + r + size / 2) / b); k++) {
      const d = Math.hypot(k * b - size / 2 - c.x, j * b - size / 2 - c.z) / r; if (d < 1) A[j * n + k] = 1 - (1 - A[j * n + k]) * d;
    }
    return A;
  }
  // Dãy núi mờ phía xa, bao quanh bản đồ có nửa cạnh R.
  function nuiXa(kho, vatDat2, R, cao, seed = 1, dao = false) { // dao: chia thành từng hòn đảo giữa biển
    const { T } = kho, f = (x, z, k, s) => Math.sin(x * k + s + Math.sin(z * k * 1.7 + s) * 1.3) * Math.cos(z * k * 1.13 - s * 2 + Math.sin(x * k * 0.8) * 1.1);
    const h = (x, z) => { const d = Math.max(Math.abs(x), Math.abs(z)) - R; if (d < 0) return -90; const n = 0.5 + 0.5 * f(x, z, 0.0032, seed), m = Math.abs(f(x, z, 0.0083, seed * 2.3)), k = f(x, z, 0.021, seed); if (dao) return -20 + smooth(0.02, 0.75, f(x, z, 0.0021, seed * 3.7)) * smooth(0, 500, d) * (1 - smooth(800, 1250, d)) * cao * (0.45 + n * 0.5 + 0.4 * (1 - m) + 0.07 * k); return -20 + smooth(0, 700, d) * cao * (0.25 + n * 0.9) + smooth(20, 260, d) * cao * (0.18 + 0.3 * (1 - m) + 0.07 * k); };
    const l = luoiDat(kho, R * 2 + 2600, kho.muc.gan ? 120 : 70, h, (x, z, y, doc) => [0.5 + 0.5 * f(x, z, 0.012, seed), 0, smooth(0.62, 1.1, doc)], [], dao ? -12 : -1e9);
    const m = new T.Mesh(l.g, vatDat2); m.frustumCulled = false; m.cao = h;
    return m;
  }

  // ---------- Cây ----------
  const LA_VERT = `attribute vec4 aC; attribute vec3 aT; varying vec2 vU; varying float vL; varying float vAO; varying vec3 vT; varying float vMo; varying vec3 vN2; uniform float uGio, uGan; uniform vec3 uTam; uniform vec2 uHuong;
    vec3 gio(vec3 p, vec3 goc, float la, float cao, vec3 w){ float t = uGio, ph = goc.x * 0.13 + goc.z * 0.17; float b = cao * cao * 0.0011, giat = 0.6 + 0.4 * sin(t * 1.1 + goc.x * 0.05 + goc.z * 0.04); p += w * giat * (b * 0.11 + la * 0.016); p.x += (sin(t * 0.9 + ph) + 0.5 * sin(t * 2.1 + ph * 2.0)) * b; p.z += cos(t * 0.75 + ph) * b * 0.7;
      p += la * 0.045 * vec3(sin(t * 3.1 + p.x * 2.0 + p.y + ph), sin(t * 3.7 + p.z * 2.3 + ph), cos(t * 2.9 + p.x * 1.7 + p.y)); return p; }`;
  // Lấy mẫu lá: nhoè theo mức thu nhỏ nhưng vẫn giữ độ phủ của tán.
  const LA_FRAG = `uniform sampler2DArray uCay; uniform vec3 uTroi, uHat; uniform float uTuyet; varying vec2 vU; varying float vL; varying float vAO; varying vec3 vT; varying float vMo; varying vec3 vN2;
    vec4 layCay(){ vec4 c = texture(uCay, vec3(vU, floor(vL + 0.5))); vec2 px = vU * float(textureSize(uCay, 0).x), a = dFdx(px), b = dFdy(px); float lod = max(0.0, 0.5 * log2(max(dot(a, a), dot(b, b)) + 1e-6)); c.a *= 1.0 + lod * 0.28; if (vL > 3.5 && vL < 11.5) c.rgb = mix(vec3(dot(c.rgb, vec3(0.3, 0.6, 0.1))), c.rgb, 0.8); return c; }
    float cham(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }`;
  function vatCay(kho, kieu = "cay") { // kieu: cay (instanceMatrix), co (cỏ quấn quanh người), anh (ảnh chụp từ xa)
    const { T, muc } = kho, m = new T.MeshLambertMaterial({ side: T.DoubleSide, alphaTest: 0.42 });
    const theoMuc = () => { m.alphaToCoverage = muc.hau && muc.msaa > 0; m.needsUpdate = true; };
    theoMuc(); kho.khiDoi.add(theoMuc); m.addEventListener("dispose", () => kho.khiDoi.delete(theoMuc));
    m.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, { uCay: { value: kho.cay }, uGio: G.uGio, uTroi: G.uTroi, uHat: G.uHat, uTuyet: G.uTuyet, uTam: G.uTam, uGan: G.uGan, uHuong: G.uHuong, ...(m.userData.u || {}) });
      let v = h.vertexShader.replace("#include <common>", "#include <common>\n" + (kieu === "anh" ? ANH_VERT : kieu === "co" ? LA_VERT + CO_VERT : kieu === "la" ? LA_VERT + CO_VERT + "uniform vec3 uKho; uniform float uHoa;" : LA_VERT));
      if (kieu === "anh") v = v.replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);").replace("#include <begin_vertex>", ANH_THAN);
      else v = v.replace("#include <begin_vertex>", `${kieu === "co" ? CO_THAN : kieu === "la" ? LA_THAN : "vec3 goc = (modelMatrix * instanceMatrix)[3].xyz; vec3 transformed = gio(position, goc, aC.y / 255.0, position.y, vec3(uHuong.x, 0.0, uHuong.y) * mat3(instanceMatrix) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz)); vT = aT; vMo = uGan > 0.0 ? smoothstep(uGan * 0.82, uGan, length((modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz - uTam)) : 1.0;"}
        vU = uv; vL = aC.z; vAO = aC.x / 255.0; vN2 = normalize(mat3(modelMatrix) * ${kieu === "co" || kieu === "la" ? "" : "mat3(instanceMatrix) * "}normal.xyz);`);
      h.vertexShader = v;
      h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\n" + LA_FRAG + (kieu === "anh" ? "\nuniform sampler2D uA, uB; varying vec2 vR;" : ""))
        .replace("#include <map_fragment>", kieu === "anh"
          ? `vec4 tx = texture2D(uA, vU); { vec2 px = vU * vec2(textureSize(uA, 0)), a = dFdx(px), b = dFdy(px); tx.a *= 1.0 + max(0.0, 0.5 * log2(max(dot(a, a), dot(b, b)) + 1e-6)) * 0.35; } if (vMo < cham()) discard; diffuseColor = vec4(tx.rgb * tx.rgb * mix(vec3(1.0), vT, 0.85), tx.a); vec3 nx = texture2D(uB, vU).xyz * 2.0 - 1.0; vec3 vNx = normalize(vec3(nx.x * vR.x + nx.z * vR.y, nx.y, nx.z * vR.x - nx.x * vR.y)); float la = 1.0, ao = 1.0;`
          : kieu === "la" ? `diffuseColor = vec4(vT * mix(0.3, 1.12, vU.y), 1.0); vec3 vNx = normalize(vN2); float la = 1.0, ao = 0.45 + 0.55 * vU.y;`
          : `vec4 tx = layCay(); if (${kieu === "cay" ? "vMo < 0.5" : "vMo < 0.999 && vMo < cham()"}) discard; float la = step(3.5, vL) * step(vL, 11.5), ao = vAO; diffuseColor = vec4(tx.rgb * mix(vec3(1.0), vT, la), la > 0.5 ? tx.a : 1.0); vec3 vNx = normalize(vN2); if (la < 0.5 && !gl_FrontFacing) vNx = -vNx;`)
        .replace("#include <alphatest_fragment>", `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.64, 0.7), uTuyet * smoothstep(${kieu === "anh" ? "0.3, 1.0" : "0.35, 0.95"}, vNx.y) * (0.25 + 0.55 * ao)${kieu === "anh" ? "" : " * (vL > 8.5 && vL < 10.5 ? 0.45 : 1.0)"});\n#include <alphatest_fragment>`)
        .replace("#include <normal_fragment_begin>", "vec3 normal = normalize((viewMatrix * vec4(vNx, 0.0)).xyz); vec3 nonPerturbedNormal = normal;")
        .replace("#include <lights_lambert_pars_fragment>", T.ShaderChunk.lights_lambert_pars_fragment.replace("float dotNL = saturate( dot( geometryNormal, directLight.direction ) );",
          "float dRaw = dot(geometryNormal, directLight.direction); float dotNL = saturate(dRaw) * (gLa > 0.5 ? 0.82 : 1.0) + gLa * (0.10 + 0.75 * pow(saturate(dot(geometryViewDir, -directLight.direction)), 3.0) + 0.22 * saturate(-dRaw)); dotNL *= mix(1.0, 0.35 + 0.65 * gAO, gLa);"))
        .replace("varying vec3 vN2;", "varying vec3 vN2; float gLa; float gAO;")
        .replace("#include <lights_fragment_begin>", "gLa = la; gAO = ao;\n#include <lights_fragment_begin>")
        .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse = diffuseColor.rgb * mix(uHat, uTroi, vNx.y * 0.5 + 0.5) * (0.35 + 0.65 * ao) * 1.7;");
    };
    m.customProgramCacheKey = () => "cay" + kieu + m.alphaToCoverage;
    return m;
  }
  function sauCay(kho) { // vật liệu đổ bóng có đục lỗ theo lá
    const { T } = kho, m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
    m.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, { uCay: { value: kho.cay }, uGio: G.uGio });
      h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aC; varying vec2 vU; varying float vL;").replace("#include <begin_vertex>", "vec3 transformed = position; vU = uv; vL = aC.z;");
      h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2DArray uCay; varying vec2 vU; varying float vL;").replace("#include <map_fragment>", "if (vL > 3.5 && vL < 11.5 && texture(uCay, vec3(vU, floor(vL + 0.5))).a < 0.4) discard;");
    };
    return m;
  }
  // Ảnh chụp cây từ 8 hướng × 3 độ nghiêng, chụp ngay trên máy lúc nạp bản đồ nên khớp hẳn với cây gần.
  const NGHIENG = [0.06, 0.55, 1.15];
  const ANH_VERT = `attribute vec4 aG; attribute vec4 aK; attribute vec3 aT; uniform vec3 uTam; uniform float uXa; uniform vec4 uO[LOAI]; varying vec2 vU; varying vec2 vR; varying vec3 vT; varying float vMo; varying float vL; varying float vAO; varying vec3 vN2; uniform vec2 uL;`;
  const ANH_THAN = `int lo = int(aK.w + 0.5); vec4 o = uO[lo]; vec3 tam = aG.xyz + vec3(0.0, o.y * aK.y, 0.0); vec3 den = cameraPosition - tam; float dx = max(length(den.xz), 0.001), ng = atan(den.y, dx);
    float e = ng < 0.3 ? 0.0 : ng < 0.85 ? 1.0 : 2.0, E = e < 0.5 ? ${NGHIENG[0]} : e < 1.5 ? ${NGHIENG[1]} : ${NGHIENG[2]}; vec3 dh = vec3(den.x, 0.0, den.z) / dx;
    float az = atan(dh.z, dh.x), k = mod(floor((az + aG.w) / 0.7853982 + 0.5), 8.0); vec3 ph = vec3(dh.z, 0.0, -dh.x), tr = vec3(0.0, cos(E), 0.0) - dh * sin(E);
    vec3 transformed = tam + ph * position.x * o.x * aK.x + tr * position.y * o.x * mix(aK.y, aK.x, sin(E));
    float d = length(uTam - aG.xyz); vMo = smoothstep(uXa * 0.86, uXa, d); if (d < uXa * 0.86) transformed = vec3(0.0, -9999.0, 0.0);
    vU = (vec2(k + mod(o.z, 2.0) * 8.0, e + floor(o.z * 0.5) * 3.0) + (position.xy * 0.5 + 0.5)) / uL; float qx = k * 0.7853982 - az; vR = vec2(cos(qx), sin(qx)); vT = aT; vL = 5.0; vAO = 1.0; vN2 = vec3(0.0, 1.0, 0.0);`;
  function chupCay(kho, loai) { // loai: [{hinh, tuyet}] → hai ảnh tổng: màu và pháp tuyến
    const { T, renderer, muc } = kho, px = muc.anhCay, hang = Math.ceil(loai.length / 2), W = 16 * px, Hh = 3 * hang * px;
    const tao = () => new T.WebGLRenderTarget(W, Hh, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: true });
    const A = tao(), B = tao(), sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), O = [];
    const chup = (phap) => { const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uCay: { value: kho.cay } }, blending: T.NoBlending,
      vertexShader: "attribute vec4 aC; varying vec2 vU; varying float vL, vAO; varying vec3 vN; void main(){ vU = uv; vL = aC.z; vAO = aC.x / 255.0; vN = normal.xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform sampler2DArray uCay; varying vec2 vU; varying float vL, vAO; varying vec3 vN; void main(){ vec4 c = texture(uCay, vec3(vU, floor(vL + 0.5))); if (vL > 3.5 && vL < 11.5 && c.a < 0.35) discard; vec3 n = normalize(vN); if (vL < 3.5 && !gl_FrontFacing) n = -n; gl_FragColor = ${phap ? "vec4(n * 0.5 + 0.5, 1.0)" : "vec4(sqrt(c.rgb * (0.35 + 0.65 * vAO)), 1.0)"}; }` }); return m; };
    const mA = chup(false), mB = chup(true), mesh = new T.Mesh(undefined, mA), cu = renderer.getRenderTarget(), gl = renderer.getContext(), tuDong = renderer.autoClear, bong = renderer.shadowMap.autoUpdate;
    sc.add(mesh); renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
    for (const [rt, m] of [[A, mA], [B, mB]]) {
      mesh.material = m;
      loai.forEach((g, i) => {
        const lop = g.attributes.aC.array, la = lop[lop.length - 2], b = g.boundingBox, cy = (b.max.y + Math.max(0, b.min.y)) / 2, R = Math.max(b.max.y - cy, b.max.x, -b.min.x, b.max.z, -b.min.z) * 1.04;
        O[i] = new T.Vector4(R, cy, i, 0); mesh.geometry = g; Object.assign(cam, { left: -R, right: R, top: R, bottom: -R, far: R * 6 }); cam.updateProjectionMatrix();
        rt.viewport.set((i % 2) * 8 * px, Math.floor(i / 2) * 3 * px, 8 * px, 3 * px); rt.scissor.copy(rt.viewport); rt.scissorTest = true; renderer.setRenderTarget(rt);
        // xoá bằng WebGL trực tiếp: three.js nhân màu nền với alpha 0 thành đen
        gl.clearColor(...(m === mA ? kho.tb[la].map((v) => v ** 1.1 * 0.85) : [0.5, 0.9, 0.5]), 0); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); renderer.resetState();
        for (let e = 0; e < 3; e++) for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4, E = NGHIENG[e]; cam.position.set(Math.cos(a) * Math.cos(E), Math.sin(E), Math.sin(a) * Math.cos(E)).multiplyScalar(R * 3).add(new T.Vector3(0, cy, 0)); cam.lookAt(0, cy, 0);
          rt.viewport.set((k + (i % 2) * 8) * px, (e + Math.floor(i / 2) * 3) * px, px, px); rt.scissor.copy(rt.viewport); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.render(sc, cam);
        }
      });
      rt.viewport.set(0, 0, W, Hh); rt.scissorTest = false;
    }
    renderer.setRenderTarget(cu); renderer.autoClear = tuDong; renderer.shadowMap.autoUpdate = bong; mA.dispose(); mB.dispose();
    return { A, B, O, L: new T.Vector2(16, 3 * hang) };
  }
  // Rừng: mỗi loài {ten, ds: [{x, y, z, s, sy, ry, mau}], xa: "anh" | "gon" | tầm (m) rồi ẩn}. capNhat() chia cây vào các mức theo khoảng cách.
  const doiHinh = (g, h) => { if (g.index === h.index) return; g.dispose(); for (const k in h.attributes) g.setAttribute(k, h.attributes[k]); g.setIndex(h.index); };
  function rung(kho, cha, loai, o = {}) {
    const { T, muc } = kho, mat = (kho.vatCay ??= vatCay(kho)), sau = (kho.sauCay ??= sauCay(kho)), M = new T.Matrix4(), Q = new T.Quaternion(), QN = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), S3 = new T.Vector3(), P3 = new T.Vector3(), cot = new T.Color();
    const luoi = (g, vat, max, bong) => { // bản sao dùng chung đỉnh, thêm màu riêng từng cây
      const h = new T.InstancedBufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index);
      const mau = new T.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); mau.setUsage(T.DynamicDrawUsage); h.setAttribute("aT", mau);
      const m = new T.InstancedMesh(h, vat, max); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.receiveShadow = !bong; m.castShadow = !!bong; if (bong) { m.customDepthMaterial = vat.isMeshStandardMaterial ? undefined : sau; m.onBeforeRender = () => { m.dem = m.count; m.count = 0; }; m.onAfterRender = () => { m.count = m.dem; }; }
      m.mau = mau; cha.add(m); return m;
    };
    const kieu = loai.filter((l) => l.ds.length).map((l) => {
      const n = l.ds.length, D = new Float32Array(n * 16), C = new Float32Array(n * 3), X = new Float32Array(n * 5), g = l.hinh || kho.hinh[l.ten], v = l.vat || mat;
      l.ds.forEach((c, i) => { Q.setFromAxisAngle(UP, c.ry); if (c.q) Q.premultiply(c.q); M.compose(P3.set(c.x, c.y, c.z), Q, S3.set(c.s, c.sy ?? c.s, c.s)); M.toArray(D, i * 16); cot.set(c.mau ?? 0xffffff); C.set([cot.r, cot.g, cot.b], i * 3); const b = g[0].boundingBox, h = b.max.y * (c.sy ?? c.s); X.set([c.x, c.y + h / 2, c.z, Math.max(h / 2, b.max.x * c.s, b.max.z * c.s) * 1.1, 0], i * 5); });
      const g0 = g[0], g1 = g[1] || g[0], tran = Math.min(n, l.max || 700);
      return { ...l, n, D, C, X, m0: g[1] ? luoi(g0, v, Math.min(n, 220)) : null, m1: luoi(g1, v, tran), mb: l.bong !== false ? luoi(g1, v, Math.min(n, 260), true) : null };
    });
    // ảnh chụp cho cây xa
    const anhs = kieu.filter((k) => k.xa === "anh"), ngoai = o.ngoai || []; // ngoai: cây ngoài bản đồ, chỉ có ảnh
    let chup = null, vatAnh = null;
    const chupMoi = () => chupCay(kho, anhs.map((k) => kho.hinh[k.ten][muc.gan ? 0 : 1]));
    if (anhs.length) {
      chup = chupMoi();
      const tong = anhs.reduce((s, k) => s + k.n, 0) + ngoai.length, q = new T.InstancedBufferGeometry(), aG = new Float32Array(tong * 4), aK = new Float32Array(tong * 4), aT = new Float32Array(tong * 3);
      q.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setAttribute("normal", new T.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
      let i = 0; const them = (c, lo) => { aG.set([c.x, c.y, c.z, c.ry], i * 4); aK.set([c.s, c.sy ?? c.s, 0, lo], i * 4); cot.set(c.mau ?? 0xffffff); aT.set([cot.r, cot.g, cot.b], i++ * 3); };
      anhs.forEach((k, lo) => { k.dau = i; k.ds.forEach((c) => them(c, lo)); }); for (const c of ngoai) { const lo = anhs.findIndex((k) => k.ten === c.ten); if (lo >= 0) them(c, lo); }
      q.setAttribute("aG", new T.InstancedBufferAttribute(aG, 4)); q.setAttribute("aK", new T.InstancedBufferAttribute(aK, 4)); q.setAttribute("aT", new T.InstancedBufferAttribute(aT, 3)); q.instanceCount = i;
      const m = (vatAnh = vatCay(kho, "anh")); m.defines = { LOAI: anhs.length }; m.userData.u = { uA: { value: chup.A.texture }, uB: { value: chup.B.texture }, uO: { value: chup.O }, uL: { value: chup.L }, uXa: G.uXa };
      const tam = new T.Mesh(q, m); tam.frustumCulled = false; cha.add(tam); chup.aK = q.attributes.aK;
    }
    G.uTam.value = new T.Vector3();
    const F = new T.Frustum(), PM = new T.Matrix4(), cau = new T.Sphere(), cu = { p: new T.Vector3(1e9, 0, 0), q: new T.Quaternion(), f: 0 };
    let he = 1;
    const theoMuc = () => {
      for (const k of kieu) if (!k.hinh) { const g = kho.hinh[k.ten]; for (const [m, h] of [[k.m0, g[0]], [k.m1, g[1] || g[0]], [k.mb, g[1] || g[0]]]) if (m) doiHinh(m.geometry, h); }
      if (chup) { const c = chupMoi(), u = vatAnh.userData.u; chup.A.dispose(); chup.B.dispose(); Object.assign(chup, c); u.uA.value = c.A.texture; u.uB.value = c.B.texture; u.uO.value = c.O; u.uL.value = c.L; }
      cu.f = 0;
    };
    kho.khiDoi.add(theoMuc);
    return {
      set he(v) { he = v; cu.f = 0; }, // hệ số tầm chi tiết khi máy đuối
      capNhat(cam) {
        const zoom = Math.max(1, Math.tan((35 * Math.PI) / 180) / Math.tan((cam.fov * Math.PI) / 360));
        if (cu.f === cam.fov && cu.p.distanceToSquared(cam.position) < 1 && cu.q.angleTo(cam.quaternion) < 0.05 / zoom) return;
        cu.f = cam.fov; cu.p.copy(cam.position); cu.q.copy(cam.quaternion);
        cam.updateMatrixWorld(); F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); G.uTam.value.copy(cam.position);
        const px = cam.position.x, py = cam.position.y, pz = cam.position.z, r0 = muc.gan * he * zoom, r1 = muc.giua * he * zoom, rb = 62; G.uXa.value = r1;
        for (const k of kieu) {
          let a = 0, b = 0, c = 0; const { D, C, X } = k, xa = k.xa === "gon" ? 1e9 : typeof k.xa === "number" ? k.xa * (0.5 + 0.5 * he) * zoom : r1, x0 = k.m0 ? r0 * (k.gan || 1) : 0;
          const dat = (m, i, n) => { m.instanceMatrix.array.set(D.subarray(i * 16, i * 16 + 16), n * 16); m.mau.array.set(C.subarray(i * 3, i * 3 + 3), n * 3); };
          for (let i = 0; i < k.n; i++) {
            const x = X[i * 5], y = X[i * 5 + 1], z = X[i * 5 + 2], r = X[i * 5 + 3], d = Math.hypot(x - px, y - py, z - pz);
            if (k.mb && muc.bong && d < rb && c < k.mb.instanceMatrix.count) dat(k.mb, i, c++);
            if (d > xa) continue;
            cau.center.set(x, y, z); cau.radius = r * 1.25 + 1.5; if (!F.intersectsSphere(cau)) continue;
            if (d < x0 && a < k.m0.instanceMatrix.count) dat(k.m0, i, a++); else if (b < k.m1.instanceMatrix.count) dat(k.m1, i, b++);
          }
          for (const [m, n] of [[k.m0, a], [k.m1, b], [k.mb, c]]) if (m) { m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; m.mau.needsUpdate = true; } }
        }
      },
      // Quật cây thứ i của loài ten nghiêng góc a (0 đứng, π/2 nằm) về hướng (dx, dz).
      nga(ten, i, a, dx, dz) {
        const k = kieu.find((e) => e.ten === ten), c = k.ds[i];
        Q.setFromAxisAngle(UP, c.ry).premultiply(QN.setFromAxisAngle(S3.set(dz, 0, -dx).normalize(), a));
        M.compose(P3.set(c.x, c.y, c.z), Q, S3.set(c.s, c.sy ?? c.s, c.s)).toArray(k.D, i * 16);
        if (chup && k.dau !== undefined && chup.aK.getX(k.dau + i)) { chup.aK.setXY(k.dau + i, 0, 0); chup.aK.needsUpdate = true; } // ảnh chụp chỉ vẽ được cây đứng nên bỏ
        k.X[i * 5 + 3] = (k.hinh || kho.hinh[ten])[0].boundingBox.max.y * c.s * 1.2;
        cu.f = 0;
      },
      don() { chup?.A.dispose(); chup?.B.dispose(); vatAnh?.dispose(); kho.khiDoi.delete(theoMuc); },
    };
  }

  // ---------- Cỏ quanh người ----------
  // Bụi cỏ nằm trong ô vuông trượt theo người chơi, độ cao và mật độ đọc từ ảnh dữ liệu nên CPU không phải làm gì.
  const CO_VERT = `attribute vec4 aB; uniform sampler2D uCao; uniform vec4 uO; uniform vec3 uCoMau; uniform vec2 uCoK;
    vec2 oDat(ivec2 p){ p = clamp(p, ivec2(0), ivec2(int(uO.z) - 1)); return texelFetch(uCao, p, 0).rg; }`;
  const CO_THAN = `float L = uO.w * 2.0; vec2 xz = mod(aB.xy * L - uTam.xz, L) - uO.w + uTam.xz; vec2 g = (xz - uO.x) / uO.y; ivec2 g0 = ivec2(floor(g)); vec2 f = g - vec2(g0);
    vec2 h = mix(mix(oDat(g0), oDat(g0 + ivec2(1, 0)), f.x), mix(oDat(g0 + ivec2(0, 1)), oDat(g0 + ivec2(1, 1)), f.x), f.y); float dd = length(xz - uTam.xz);
    float to = step(aB.w * 0.9 + 0.05, h.y) * (1.0 - smoothstep(uO.w * 0.72, uO.w * 0.98, dd)) * uCoK.x * (0.62 + 0.75 * fract(aB.w * 7.31)); float ca = cos(aB.z), sa = sin(aB.z);
    vec3 goc = vec3(xz.x, h.x, xz.y), transformed = position * to; transformed.y *= uCoK.y; transformed = gio(transformed, goc, aC.y / 255.0 * 1.3, 0.0, vec3(uHuong.x * ca - uHuong.y * sa, 0.0, uHuong.x * sa + uHuong.y * ca)); transformed = vec3(transformed.x * ca + transformed.z * sa, transformed.y, transformed.z * ca - transformed.x * sa) + goc; transformed.y -= 0.03;
    if (to < 0.02) transformed = vec3(0.0, -9999.0, 0.0); vT = uCoMau * (0.78 + 0.5 * fract(aB.w * 3.7)); vMo = 1.0;`;
  // Lá cỏ mảnh: cùng cách trải như bụi cỏ, thêm sóng gió chạy trên mặt cỏ và ít hoa dại (aC.z = 1).
  const LA_THAN = CO_THAN.slice(0, CO_THAN.indexOf("float ca =")) + `to *= 1.0 + 0.25 * sin(xz.x * 0.21) * sin(xz.y * 0.17); float ca = cos(aB.z), sa = sin(aB.z), nga = fract(aB.w * 91.7), coHoa = step(fract(aB.w * 57.3), uHoa); to *= mix(1.0, coHoa, aC.z);
    vec3 goc = vec3(xz.x, h.x, xz.y), transformed = position * to; transformed.xz *= 1.0 + dd / uO.w * 0.7; transformed.y *= uCoK.y; transformed = vec3(transformed.x * ca + transformed.z * sa, transformed.y, transformed.z * ca - transformed.x * sa);
    float k2 = aC.y * aC.y * to, manh = length(uHuong), song = sin(uGio * 1.7 - dot(xz, uHuong) / (manh + 0.01) * 0.32 + sin(xz.x * 0.11) + sin(xz.y * 0.13)); transformed.xz += (uHuong * (0.022 + 0.016 * song) + vec2(sin(uGio * 3.3 + nga * 40.0), cos(uGio * 2.9 + nga * 31.0)) * 0.02) * k2; transformed.y -= manh * 0.008 * (1.0 + song) * k2; transformed += goc; transformed.y -= 0.02;
    if (to < 0.02) transformed = vec3(0.0, -9999.0, 0.0); vT = mix(mix(uCoMau, uKho, smoothstep(0.35, 1.0, nga + 0.3 * sin(xz.x * 0.09 + 1.0) * sin(xz.y * 0.07))), nga < 0.4 ? vec3(0.9, 0.88, 0.8) : nga < 0.75 ? vec3(0.9, 0.62, 0.06) : vec3(0.42, 0.24, 0.7), aC.z) * (0.85 + 0.3 * song * 0.5 * aC.y); vMo = 1.0;`;
  function hinhLa(kho) { // một khóm: laN lá cong nhọn đầu, kèm một bông hoa
    if (kho.hinhLa) return kho.hinhLa;
    const { T, muc } = kho, g = new T.BufferGeometry(), P = [], N = [], U = [], C = [], I = [], dot = muc.ten === "nhe" ? [0, 1] : muc.ten === "vua" ? [0, 0.5, 1] : [0, 0.4, 0.75, 1];
    let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, diem = (x, y, z, n, v, hoa) => { P.push(x, y, z); N.push(...n); U.push(0, v); C.push(1, hoa ? 0.8 : v, hoa, 0); return P.length / 3 - 1; };
    for (let i = 0; i < muc.laN; i++) {
      const a = rnd() * 6.283, x = (rnd() - 0.5) * 0.62, z = (rnd() - 0.5) * 0.62, cao = 0.26 + rnd() * 0.3, cong = 0.05 + rnd() * 0.16, day = (muc.ten === "nhe" ? 0.024 : 0.017) * (0.8 + rnd() * 0.5), cx = Math.cos(a), cz = Math.sin(a), n = [cz * 0.45, 0.85, -cx * 0.45]; let cu = null;
      for (const v of dot) {
        const ox = x + cz * cong * v * v, oz = z - cx * cong * v * v, w = day * (1 - v * v * 0.9), y = cao * v * (1 - 0.12 * v);
        const moi = v === 1 ? [diem(ox, y, oz, n, v, 0)] : [diem(ox - cx * w, y, oz - cz * w, n, v, 0), diem(ox + cx * w, y, oz + cz * w, n, v, 0)];
        if (cu) { I.push(cu[0], cu[1], moi[0]); if (moi[1] !== undefined) I.push(cu[1], moi[1], moi[0]); }
        cu = moi;
      }
    }
    for (const a of [0.4, 1.97]) { const c = Math.cos(a) * 0.045, s = Math.sin(a) * 0.045, q = [diem(-c, 0.5, -s, [0, 1, 0], 0.9, 1), diem(0, 0.47, 0, [0, 1, 0], 0.6, 1), diem(c, 0.5, s, [0, 1, 0], 0.9, 1), diem(0, 0.55, 0, [0, 1, 0], 1, 1)]; I.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    for (const [k, A, n] of [["position", P, 3], ["normal", N, 3], ["uv", U, 2], ["aC", C, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(A, n));
    g.setIndex(I); return (kho.hinhLa = g);
  }
  function co(kho, cha, dat, matDo, o = {}) { // dat: kết quả luoiDat; matDo(i) 0..1 tại đỉnh i; o: {hinh: [tên], mau, to, cao, nhieu, la: [màu tươi, màu khô], hoa: phần khóm có hoa, xa: nới tầm lá cỏ}
    const { T, muc } = kho, n = dat.n, D = new Float32Array(n * n * 2), ds = [];
    for (let i = 0; i < n * n; i++) { D[i * 2] = dat.H[i]; D[i * 2 + 1] = matDo(i); }
    const cao = new T.DataTexture(D, n, n, T.RGFormat, T.FloatType); cao.needsUpdate = true;
    const ten = o.hinh || ["co", "co3"];
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (const t of o.la ? [...ten, "la"] : ten) {
      const la = t === "la", g = la ? hinhLa(kho) : kho.hinh[t][muc.gan ? 0 : 1], h = new T.InstancedBufferGeometry(), so = (M) => (la ? M.la : Math.round((M.co * (o.nhieu || 1)) / ten.length)), sl = Math.ceil(so(MUC.sieu) * 1.4), B = new Float32Array(sl * 4); // chừa chỗ cho mức cao nhất cộng tuỳ chỉnh 140%, mức đang chọn vẽ bao nhiêu thì tính ở ap()
      for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index);
      for (let i = 0; i < B.length; i += 4) { B[i] = rnd(); B[i + 1] = rnd(); B[i + 2] = rnd() * 6.283; B[i + 3] = rnd(); }
      h.setAttribute("aB", new T.InstancedBufferAttribute(B, 4)); h.setAttribute("aT", new T.InstancedBufferAttribute(new Float32Array(sl * 3), 3));
      const m = vatCay(kho, la ? "la" : "co"); m.userData.u = { uCao: { value: cao }, uO: { value: new T.Vector4(-dat.size / 2, dat.b, n, 1) }, uCoMau: { value: new T.Color(la ? o.la[0] : o.mau || 0xffffff) }, uKho: { value: new T.Color(o.la?.[1]) }, uHoa: { value: o.hoa || 0 }, uCoK: { value: new T.Vector2((o.to || 0.8), o.cao || 1) } };
      const tam = new T.Mesh(h, m); tam.frustumCulled = false; tam.receiveShadow = true; tam.renderOrder = 1; cha.add(tam); ds.push({ tam, t, la, so, uO: m.userData.u.uO.value });
    }
    let he = 1, hien = true;
    const ap = () => { for (const { tam, la, so, uO } of ds) { const sl = Math.round(so(muc) * he); tam.geometry.instanceCount = sl; tam.visible = hien && sl > 0; uO.w = la ? muc.laR * (o.xa || 1) : muc.coR; } }; // mức Thấp không có cỏ
    const theoMuc = () => { for (const { tam, t, la } of ds) if (!la) doiHinh(tam.geometry, kho.hinh[t][muc.gan ? 0 : 1]); ap(); };
    ap(); kho.khiDoi.add(theoMuc);
    return { set he(v) { he = v; ap(); }, set hien(v) { hien = v; ap(); }, don() { cao.dispose(); kho.khiDoi.delete(theoMuc); for (const { tam } of ds) tam.material.dispose(); } };
  }

  // ---------- Đá tảng ----------
  function hinhDa(T, seed, chiTiet) {
    let r = seed * 7919 + 3; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, cat = Array.from({ length: 14 }, () => { const v = new T.Vector3(rnd() - 0.5, rnd() - 0.4, rnd() - 0.5).normalize(); return [v, 0.62 + rnd() * 0.3]; });
    const g = new T.IcosahedronGeometry(1, chiTiet), p = g.attributes.position, v = new T.Vector3(), k = [1 + rnd() * 0.35, 0.66 + rnd() * 0.25, 0.85 + rnd() * 0.3], idx = new Map(), P = [], I = [];
    for (let i = 0; i < p.count; i++) { // hàn đỉnh trùng để pháp tuyến mượt, cắt phẳng vài mặt cho giống đá vỡ
      v.fromBufferAttribute(p, i); const key = v.toArray().map((e) => e.toFixed(3)).join();
      if (!idx.has(key)) { let d = 1; for (const [n, c] of cat) { const t = v.dot(n); if (t > 0.01) d = Math.min(d, c / t); } d *= 1 + 0.05 * Math.sin(v.x * 9 + seed) * Math.cos(v.z * 8 - seed) + 0.03 * Math.sin(v.y * 19 + v.x * 13); idx.set(key, P.length / 3); P.push(v.x * d * k[0], v.y * d * k[1], v.z * d * k[2]); }
      I.push(idx.get(key));
    }
    const h = new T.BufferGeometry(); h.setAttribute("position", new T.Float32BufferAttribute(P, 3)); h.setIndex(I); h.computeVertexNormals(); h.computeBoundingBox(); h.computeBoundingSphere();
    return h;
  }
  const daTang = (kho, i) => [hinhDa(kho.T, i, kho.muc.gan ? 7 : 4), hinhDa(kho.T, i, 3)];

  // ---------- Vật liệu nhà cửa, súng, xe ----------
  // Lớp trong ảnh xay.webp. Một vật liệu dùng chung, mỗi đỉnh mang màu + (lớp, độ kim loại, độ nhám, tỉ lệ vân).
  const LOP = { beTong: [0, 0, 0.9, 0.33], ton: [1, 0.55, 0.62, 0.5], go: [2, 0, 0.86, 0.62], son: [3, 0.25, 0.62, 0.5], gach: [4, 0, 0.92, 0.42], vai: [5, 0, 0.98, 2], thep: [6, 0.85, 0.42, 3], ran: [7, 0.12, 0.72, 0.3], nhua: [5, 0.0, 0.55, 14], cao: [5, 0, 0.9, 5] };
  const vats = new WeakMap(); // T → {chung, chay}
  function vatChung(kho) {
    if (vats.has(kho)) return vats.get(kho);
    const { T, muc } = kho, tao = (chay) => {
      const m = new T.MeshStandardMaterial({ vertexColors: true });
      m.onBeforeCompile = (h) => {
        Object.assign(h.uniforms, { uX: { value: kho.xay }, uXN: { value: kho.xayN } });
        h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aV; varying vec4 vV; varying vec3 vOP, vON;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vV = aV; vOP = position; vON = normal;");
        h.fragmentShader = h.fragmentShader.replace("#include <common>", `#include <common>\nuniform sampler2DArray uX, uXN; varying vec4 vV; varying vec3 vOP, vON; vec2 gUV; vec3 gA; vec3 gX;`)
          .replace("#include <map_fragment>", `gA = abs(vON); gUV = (gA.y > gA.x && gA.y > gA.z ? vOP.xz : gA.x > gA.z ? vOP.zy : vOP.xy) * vV.w; { vec2 dx = dFdx(vOP.xy + vOP.zz) * vV.w, dy = dFdy(vOP.xy + vOP.zz) * vV.w; gX = textureGrad(uX, vec3(gUV, floor(vV.x + 0.5)), dx, dy).rgb; diffuseColor.rgb *= gX * 2.0; ${chay ? "diffuseColor.rgb = diffuseColor.rgb * 0.06 + 0.012;" : ""} }`)
          .replace("#include <roughnessmap_fragment>", `vec3 nXN = texture(uXN, vec3(gUV, floor(vV.x + 0.5))).xyz; float roughnessFactor = ${chay ? "0.95" : "clamp(vV.z * (0.55 + 0.75 * nXN.z), 0.05, 1.0)"};`)
          .replace("#include <metalnessmap_fragment>", `float metalnessFactor = ${chay ? "0.1" : "vV.y"};`)
          .replace("#include <normal_fragment_maps>", muc.phap ? `{ vec2 t = (nXN.xy * 2.0 - 1.0) * (vV.x > 5.5 && vV.x < 6.5 ? 0.15 : 0.8); vec3 on = normalize(vON), pt = gA.y > gA.x && gA.y > gA.z ? vec3(t.x, 0.0, t.y) : gA.x > gA.z ? vec3(0.0, t.y, t.x) : vec3(t.x, t.y, 0.0); vec3 q = normalize(on + pt) - on; mat3 nm = mat3(uNM); normal = normalize(normal + (viewMatrix * vec4(nm * q, 0.0)).xyz * faceDirection); }` : "")
          .replace("varying vec4 vV;", "varying vec4 vV; uniform mat4 uNM;");
        h.uniforms.uNM = m.userData.nm;
      };
      m.userData.nm = { value: new T.Matrix4() };
      m.customProgramCacheKey = () => "xay" + chay + muc.phap; kho.khiDoi.add(() => { m.needsUpdate = true; });
      return m;
    };
    const v = { chung: tao(false), chay: tao(true) };
    vats.set(kho, v);
    return v;
  }
  // Phiếu vật liệu: màu + loại. gopVat() đọc phiếu và nướng vào đỉnh.
  const vat = (T, mau, loai = "son", them = {}) => { const m = new T.MeshBasicMaterial({ color: mau }), l = LOP[loai]; m.userData.v = [l[0], them.kim ?? l[1], them.nham ?? l[2], them.co ?? l[3]]; return m; };
  // Gộp mọi mesh dùng phiếu vat() trong group thành một mesh. keep: nhóm con chuyển động riêng.
  function gopVat(kho, group, keep = []) {
    const { T } = kho; group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert(), ds = [], M = new T.Matrix4(), pos = [], nor = [], col = [], av = [], idx = [];
    const tham = (o) => { if (keep.includes(o)) return; if (o.isMesh && o.material.userData?.v) ds.push(o); for (const c of o.children) tham(c); };
    tham(group);
    if (!ds.length) return group;
    for (const o of ds) {
      const g = o.geometry.clone().applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)), base = pos.length / 3, n = g.attributes.position.count, c = o.material.color, v = o.material.userData.v, lat = o.matrixWorld.determinant() < 0;
      const A = g.attributes.position.array, B = g.attributes.normal.array;
      for (let i = 0; i < n * 3; i++) { pos.push(A[i]); nor.push(B[i]); }
      for (let i = 0; i < n; i++) { col.push(c.r, c.g, c.b); av.push(...v); }
      const I = g.index ? g.index.array : null, m = I ? I.length : n;
      for (let i = 0; i < m; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, d = I ? I[i + 2] : i + 2; if (lat) idx.push(base + a, base + d, base + b); else idx.push(base + a, base + b, base + d); }
      g.dispose(); o.removeFromParent(); o.geometry.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setAttribute("aV", new T.Float32BufferAttribute(av, 4)); g.setIndex(idx);
    const m = new T.Mesh(g, vatChung(kho).chung); m.castShadow = m.receiveShadow = true; m.name = "gop"; ganNM(m); group.add(m);
    return group;
  }
  // Vân nổi tính theo hệ toạ độ của mô hình nên cần ma trận xoay của từng mesh trước khi vẽ.
  const ganNM = (m) => { m.onBeforeRender = function (r, s, c, g, mat) { if (mat.userData.nm) { mat.userData.nm.value.extractRotation(this.matrixWorld); mat.uniformsNeedUpdate = true; } }; };
  const chay = (kho, group) => group.traverse((o) => { if (o.isMesh && o.material === vatChung(kho).chung) o.material = vatChung(kho).chay; });

  // Hộp vát cạnh: cạnh bắt sáng nên trông như vật thật thay vì khối vuông trơ.
  const hopMem = new Map();
  function hop(T, w, h, d, r = 0.03) {
    const k = [w, h, d, r].map((v) => v.toFixed(3)).join();
    if (hopMem.has(k)) return hopMem.get(k).clone();
    r = Math.min(r, w * 0.45, h * 0.45, d * 0.45);
    const P = [], N = [], I = [], x = w / 2, y = h / 2, z = d / 2, s = Math.SQRT1_2, q = 1 / Math.sqrt(3), tam = (pts, n) => { const b = P.length / 3; for (const p of pts) { P.push(...p); N.push(...n); } for (let i = 1; i < pts.length - 1; i++) I.push(b, b + i, b + i + 1); };
    const mat = (pts, n) => { const [a, b, c] = pts, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) pts.reverse(); tam(pts, n); };
    for (const e of [-1, 1]) {
      mat([[e * x, -y + r, -z + r], [e * x, y - r, -z + r], [e * x, y - r, z - r], [e * x, -y + r, z - r]], [e, 0, 0]);
      mat([[-x + r, e * y, -z + r], [x - r, e * y, -z + r], [x - r, e * y, z - r], [-x + r, e * y, z - r]], [0, e, 0]);
      mat([[-x + r, -y + r, e * z], [x - r, -y + r, e * z], [x - r, y - r, e * z], [-x + r, y - r, e * z]], [0, 0, e]);
      for (const f of [-1, 1]) {
        mat([[e * x, f * (y - r), -z + r], [e * x, f * (y - r), z - r], [e * (x - r), f * y, z - r], [e * (x - r), f * y, -z + r]], [e * s, f * s, 0]);
        mat([[e * x, -y + r, f * (z - r)], [e * x, y - r, f * (z - r)], [e * (x - r), y - r, f * z], [e * (x - r), -y + r, f * z]], [e * s, 0, f * s]);
        mat([[-x + r, e * y, f * (z - r)], [x - r, e * y, f * (z - r)], [x - r, e * (y - r), f * z], [-x + r, e * (y - r), f * z]], [0, e * s, f * s]);
        for (const g of [-1, 1]) mat([[e * x, f * (y - r), g * (z - r)], [e * (x - r), f * y, g * (z - r)], [e * (x - r), f * (y - r), g * z]], [e * q, f * q, g * q]);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setIndex(I);
    hopMem.set(k, g);
    return g.clone();
  }

  // ---------- Khói, lửa, bụi ----------
  // Cùng cách gọi với NheMay.khoi: add(vị trí, bán kính, màu, giây sống, tốc độ bay lên). Màu sáng rực là lửa (tự phát sáng), còn lại là khói ăn nắng.
  function khoi(kho, scene, max, tran = () => max) { // tran: số hạt đang cho phép, đổi được giữa trận
    const { T } = kho, q = new T.InstancedBufferGeometry(), aP = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), aM = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), aX = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    q.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, a] of [["aP", aP], ["aM", aM], ["aX", aX]]) { a.setUsage(T.DynamicDrawUsage); q.setAttribute(k, a); }
    q.instanceCount = 0;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), uK: { value: kho.khoi }, uTroi: G.uTroi, uNang: { value: new T.Color(1, 1, 1) } },
      vertexShader: `attribute vec4 aP, aM; attribute vec3 aX; varying float vC; varying vec2 vU; varying vec4 vM; varying float vN; varying vec2 vS; uniform vec3 uTroi;
        #include <fog_pars_vertex>
        void main(){ vec4 mvPosition = viewMatrix * vec4(aP.xyz, 1.0); float a = aX.x, c = cos(a), s = sin(a); vec2 p = vec2(position.x * c - position.y * s, position.x * s + position.y * c); mvPosition.xy += p * aP.w; mvPosition.z += aP.w * 0.35;
          vC = (aP.y - aX.z) / aP.w + p.y * 0.9; vU = position.xy * 0.5 + 0.5; vM = aM; vN = aX.y; vS = p; gl_Position = projectionMatrix * mvPosition; vec4 gan = projectionMatrix * vec4(mvPosition.xy, min(mvPosition.z + aP.w * 0.8, -0.1), 1.0); gl_Position.z = gan.z / gan.w * gl_Position.w; // kéo độ sâu lại gần mắt, khỏi bị mặt đất cắt thành vệt thẳng
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform sampler2D uK; uniform vec3 uTroi, uNang; varying vec2 vU; varying vec4 vM; varying float vN, vC; varying vec2 vS;
        #include <common>
        #include <fog_pars_fragment>
        void main(){ vec4 t = texture2D(uK, vU); float a = t.a * vM.a * smoothstep(-0.08, 0.38, vC); /* tan dần sát mặt đất */ if (a < 0.004) discard; vec3 sun = normalize((viewMatrix * vec4(${vec(NANG)}, 0.0)).xyz); vec3 n = normalize(vec3(vS, 0.75)); float l = max(dot(n, sun) * 0.6 + 0.4, 0.0);
          vec3 c = mix(vM.rgb * t.r * (uNang * l * 1.1 + uTroi * 1.3), vM.rgb * mix(vec3(0.75, 0.16, 0.03), vec3(1.0, 0.95, 0.8), smoothstep(0.35, 0.95, t.r)) * 4.2, vN); gl_FragColor = vec4(c, a);
          #include <fog_fragment>
          gl_FragColor.rgb *= a; gl_FragColor.a = a * (1.0 - vN * 0.85);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const mesh = new T.Mesh(q, m); mesh.frustumCulled = false; mesh.renderOrder = 8; scene.add(mesh);
    const c = new T.Color(); let ds = [];
    return {
      gio: { x: 0, z: 0 }, nen: null /* (x, z) => độ cao đất */, get count() { return ds.length; }, nang: m.uniforms.uNang.value,
      add(p, r, color, life, rise = 0) {
        while (ds.length && ds.length >= Math.min(max, tran())) ds.shift();
        c.set(color); const lua = c.r > 0.75 && c.g > 0.2 && c.b < 0.5 ? 1 : 0;
        ds.push({ n: this.nen ? this.nen(p.x, p.z) : -1e4, x: p.x, y: p.y, z: p.z, r, life, rise, t: 0, cr: c.r, cg: c.g, cb: c.b, a: Math.random() * 6.3, w: (Math.random() - 0.5) * 0.7, lua });
      },
      step(dt) {
        ds = ds.filter((f) => (f.t += dt) < f.life);
        ds.forEach((f, i) => { const k = f.t / f.life; f.y += f.rise * dt; const g = dt * Math.min(1, k * 2.5) * (f.lua ? 0.12 : 0.55); f.x += this.gio.x * g + dt * f.rise * 0.06; f.z += this.gio.z * g; f.a += f.w * dt; aP.setXYZW(i, f.x, f.y, f.z, f.r * (0.55 + 1.25 * Math.sqrt(k))); aM.setXYZW(i, f.cr, f.cg, f.cb, (1 - k) * Math.min(1, 0.35 + k * 6) * (f.lua ? 1 : 0.85)); aX.setXYZ(i, f.a, f.lua * (1 - k * 0.6), f.n); });
        q.instanceCount = ds.length; mesh.visible = ds.length > 0; aP.needsUpdate = aM.needsUpdate = aX.needsUpdate = true;
      },
      clear() { ds = []; q.instanceCount = 0; },
    };
  }

  // ---------- Mưa, tuyết, bụi, lá bay ----------
  // Hạt nằm trong khối vuông trượt theo mắt, vị trí tính trong shader nên CPU chỉ gửi vài con số mỗi khung.
  const HAT = { // so: phần số hạt, L: cạnh khối, to: cỡ, dai: vệt dài (giây bay), roi: tốc độ rơi, gio: ăn gió, xoay
    mua: { so: 1, L: 18, to: 0.007, dai: 0.028, roi: 11, gio: 0.75, mau: 0xc4d2de, mo: 0.42 }, tuyet: { so: 0.8, L: 22, to: 0.022, dai: 0, roi: 1.1, gio: 0.8, mau: 0xffffff, mo: 0.95 },
    cat: { so: 0.45, L: 26, to: 0.016, dai: 0.02, roi: 0.12, gio: 1.1, mau: 0xe8cfa0, mo: 0.6 }, la: { so: 0.045, L: 30, to: 0.055, dai: 0, roi: 0.55, gio: 0.6, mau: 0xb49a48, mo: 1, xoay: 1 }, bui: { so: 0.12, L: 16, to: 0.008, dai: 0, roi: 0.03, gio: 0.25, mau: 0xfff2cf, mo: 0.55 },
  };
  function hatBay(kho, scene) {
    const { T, muc } = kho, SO = { cao: 3200, vua: 2000, nhe: 700 }, q = new T.InstancedBufferGeometry(), B = new Float32Array(SO.cao * 4);
    for (let i = 0; i < B.length; i++) B[i] = Math.random();
    q.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute("aB", new T.InstancedBufferAttribute(B, 4));
    const U = { ...T.UniformsUtils.clone(T.UniformsLib.fog), uTroi: G.uTroi, uT: { value: new T.Vector3() }, uV: { value: new T.Vector3() }, uK: { value: new T.Vector4() }, uM: { value: new T.Vector4() }, uGio: { value: 0 } };
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: T.DoubleSide, uniforms: U,
      vertexShader: `attribute vec4 aB; uniform vec3 uT, uV; uniform vec4 uK; uniform float uGio; varying vec2 vU; varying float vA;
        #include <fog_pars_vertex>
        void main(){ vec3 d = uT * (0.75 + 0.5 * aB.w) + vec3(sin(uGio * (0.6 + aB.w) + aB.x * 40.0), 0.0, cos(uGio * (0.5 + aB.w) + aB.y * 40.0)) * 0.35 * uK.w; vec3 p = mod(aB.xyz * uK.x + d - cameraPosition, uK.x) - uK.x * 0.5 + cameraPosition;
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); float xa = -mvPosition.z; vU = position.xy; vA = smoothstep(uK.x * 0.5, uK.x * 0.32, length(p - cameraPosition)) * smoothstep(1.3, 3.2, xa);
          vec3 v = (viewMatrix * vec4(uV * uK.z, 0.0)).xyz; float to = uK.y * (0.6 + 0.8 * aB.w);
          if (uK.z > 0.0) { vec2 h = normalize(v.xy + vec2(1e-5, 0.0)); mvPosition.xyz += v * position.y * 0.5; mvPosition.xy += vec2(-h.y, h.x) * position.x * max(to, xa * 0.0011); }
          else { float a = uGio * (aB.w * 5.0 - 2.5) + aB.x * 9.0, c = cos(a), s = sin(a), g = abs(cos(uGio * (1.0 + aB.y * 3.0) + aB.z * 9.0)); vec2 e = position.xy * vec2(1.0, uK.w > 0.5 && uK.y > 0.04 ? g * 0.6 : 1.0); mvPosition.xy += vec2(e.x * c - e.y * s, e.x * s + e.y * c) * max(to, xa * 0.0009); }
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform vec4 uM; uniform vec3 uTroi; varying vec2 vU; varying float vA;
        #include <common>
        #include <fog_pars_fragment>
        void main(){ float a = uM.w * vA * (1.0 - smoothstep(0.55, 1.0, dot(vU, vU) * 0.75)); if (a < 0.01) discard; gl_FragColor = vec4(uM.rgb * (uTroi * 1.7 + 0.06), a);
          #include <fog_fragment>
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const mesh = new T.Mesh(q, m); mesh.frustumCulled = false; mesh.renderOrder = 9; mesh.visible = false; scene.add(mesh);
    let k = null, bat = true;
    const dem = () => { if (k) q.instanceCount = Math.round(SO[muc.ten] * k.so); };
    kho.khiDoi?.add(dem);
    return {
      dat(kieu) { k = HAT[kieu] || null; mesh.visible = bat && !!k; if (!k) return; dem(); U.uK.value.set(k.L, k.to, k.dai, kieu === "mua" || kieu === "cat" ? 0 : 1); const c = new T.Color(k.mau); U.uM.value.set(c.r, c.g, c.b, k.mo); },
      set bat(v) { bat = v; mesh.visible = v && !!k; },
      step(dt) { if (!k) return; const h = G.uHuong.value; U.uV.value.set(h.x * k.gio, -k.roi, h.y * k.gio); U.uT.value.addScaledVector(U.uV.value, dt); U.uGio.value += dt; },
    };
  }

  // ---------- Vết đạn ----------
  // Lỗ đạn dán lên tường, đất: vòng nhớ cố định, đầy thì vết cũ nhất nhường chỗ.
  // Chụp một mô hình thành ảnh nền trong suốt cho thẻ chọn súng, chọn xe. tu: hướng đặt máy ảnh.
  function chupAnh(kho, renderer, m, W, H, tu) {
    const { T } = kho, sc = new T.Scene(), b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), v = new T.Vector3(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 200);
    cam.position.copy(c).addScaledVector(v.set(...tu).normalize(), 60); cam.lookAt(c); cam.updateMatrixWorld();
    let rx = 0, ry = 0;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z).applyMatrix4(cam.matrixWorldInverse); rx = Math.max(rx, Math.abs(v.x)); ry = Math.max(ry, Math.abs(v.y)); }
    const nua = Math.max(rx, (ry * W) / H) * 1.04; Object.assign(cam, { left: -nua, right: nua, top: (nua * H) / W, bottom: (-nua * H) / W }); cam.updateProjectionMatrix();
    const den = new T.DirectionalLight(0xffffff, 3.2), rt = new T.WebGLRenderTarget(W, H, { samples: 4 }), cu = renderer.getClearColor(new T.Color()), cuA = renderer.getClearAlpha();
    den.position.set(-3, 5, 1.5); sc.add(m, den, new T.HemisphereLight(0xffffff, 0x8890a0, 2.6));
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(sc, cam);
    const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); renderer.setClearColor(cu, cuA); rt.dispose();
    const g = document.createElement("canvas"); g.width = W; g.height = H; const x = g.getContext("2d"), d = x.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const a = ((H - 1 - y) * W + i) * 4, q = (y * W + i) * 4; for (let j = 0; j < 3; j++) d.data[q + j] = 255 * Math.pow(px[a + j] / 255, 1 / 2.2); d.data[q + 3] = px[a + 3]; }
    x.putImageData(d, 0, 0);
    return g.toDataURL();
  }
  // nam: true là vết cháy sém của bom đạn nổ trên đất, false là lỗ đạn nhỏ.
  function vetDan(kho, scene, max = 48, nam = false) {
    const { T } = kho, c = document.createElement("canvas"), n = (c.width = c.height = 64), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [a, m] of nam ? [[0, "rgba(14,11,8,.95)"], [0.3, "rgba(22,17,12,.88)"], [0.55, "rgba(36,28,19,.6)"], [0.8, "rgba(46,36,25,.22)"], [1, "rgba(50,40,28,0)"]] : [[0, "rgba(8,7,6,1)"], [0.2, "rgba(16,14,12,1)"], [0.27, "rgba(120,112,100,.85)"], [0.42, "rgba(70,62,52,.5)"], [1, "rgba(60,52,44,0)"]]) g.addColorStop(a, m);
    x.fillStyle = g; x.fillRect(0, 0, n, n);
    if (nam) for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = 13 + Math.random() * 15; x.strokeStyle = `rgba(20,15,10,${0.15 + Math.random() * 0.3})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(32 + Math.cos(a) * 9, 32 + Math.sin(a) * 9); x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); x.stroke(); } // tia đất cháy bắn ra
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), max);
    mesh.count = 0; mesh.frustumCulled = false; scene.add(mesh);
    const Z = new T.Vector3(0, 0, 1), Q = new T.Quaternion(), M = new T.Matrix4(), S = new T.Vector3(), P = new T.Vector3(), N = new T.Vector3(); let i = 0;
    return {
      them(p, nx, ny, nz, to = 0.11) { N.set(nx, ny, nz).normalize(); mesh.setMatrixAt(i, M.compose(P.copy(p).addScaledVector(N, 0.012), Q.setFromUnitVectors(Z, N), S.setScalar(to * (0.8 + Math.random() * 0.5)))); i = (i + 1) % max; mesh.count = Math.min(max, mesh.count + 1); mesh.instanceMatrix.needsUpdate = true; },
      don() { mesh.count = i = 0; },
    };
  }

  // ---------- Hậu kỳ ----------
  // Vẽ cảnh ra ảnh dải sáng rộng rồi thêm: tối khe kẽ (AO), quầng sáng, tia nắng xuyên lá, chỉnh màu phim.
  // st.nguong: [sáng từ đâu thì toả quầng, sáng tới đâu thì toả hết], st.quang: nhân độ mạnh của quầng. st.guong: màu trời hắt xuống mặt đường ướt, có thì soi bóng cảnh vật (chỉ hợp mặt đất phẳng ở y = 0, kể cả đất không ghi chiều sâu).
  // Đổi mức thì dựng lại. Khung vẽ mở ở mức cao không tự khử răng cưa, nên sang mức Thấp vẫn vẽ qua ảnh trung gian nhưng bỏ quầng sáng, khe tối, tia nắng.
  function hauKy(kho, st) {
    let h = taoHau(kho, st), nho = {};
    kho.khiDoi?.add(() => { h.don(); h = taoHau(kho, st); h.co(); h.bat(nho); });
    return { ve: (a, b) => h.ve(a, b), dung: (a, b) => h.dung(a, b), co: () => h.co(), bat(o) { nho = { ...nho, ...o }; h.bat(o); } };
  }
  function taoHau(kho, st) {
    const { T, renderer, muc } = kho, gon = !muc.hau;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    if (gon && renderer.getContext().getContextAttributes().antialias) return { don() {}, ve(scene, camera) { renderer.toneMappingExposure = (st.phoi * st.sang * (MucHinh.tuy.sang ?? 100)) / 100; renderer.render(scene, camera); }, dung(scene, camera) { renderer.compile(scene, camera); }, co() {}, bat() {} };
    const HF = { type: T.HalfFloatType, depthBuffer: false }, anhTo = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: gon ? MucHinh.tuy.rang ?? 4 : muc.msaa }), bloom = [], cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), man = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene();
    anhTo.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); man.frustumCulled = false; sc.add(man);
    for (let i = 0; i < 5; i++) bloom.push(new T.WebGLRenderTarget(4, 4, HF));
    const aoRT = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), guongRT = st.guong !== undefined && new T.WebGLRenderTarget(4, 4, HF), tiaRT = new T.WebGLRenderTarget(4, 4, HF);
    const V = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", mk = (f, uniforms) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: "varying vec2 v;\n" + f, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    const xuong = mk(`uniform sampler2D t; uniform vec2 p; uniform float dau; uniform vec2 ng; vec3 s(vec2 o){ vec3 c = min(texture2D(t, v + o * p).rgb, vec3(24.0)); return c; }
      void main(){ vec3 c = s(vec2(0.0)) * 0.25 + (s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0))) * 0.125 + (s(vec2(-2.0, 0.0)) + s(vec2(2.0, 0.0)) + s(vec2(0.0, -2.0)) + s(vec2(0.0, 2.0))) * 0.0625;
        if (dau > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(ng.x, ng.y, l); } gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, p: { value: new T.Vector2() }, dau: { value: 0 }, ng: { value: new T.Vector2(1.1, 2.6) } });
    const len = mk(`uniform sampler2D t; uniform vec2 p; void main(){ vec3 c = vec3(0.0); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) c += texture2D(t, v + vec2(float(i), float(j)) * p).rgb * (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0); gl_FragColor = vec4(c / 16.0 * 0.85, 1.0); }`, { t: { value: null }, p: { value: new T.Vector2() } });
    len.blending = T.AdditiveBlending; len.transparent = true;
    const ao = mk(`uniform highp sampler2D d; uniform mat4 iP; uniform vec2 px; uniform float cao;
      vec3 vt(vec2 u){ vec4 q = iP * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return q.xyz / q.w; }
      void main(){ vec3 p = vt(v); if (-p.z > 220.0) { gl_FragColor = vec4(1.0); return; } vec3 a = vt(v + vec2(px.x, 0.0)) - p, a2 = p - vt(v - vec2(px.x, 0.0)), b = vt(v + vec2(0.0, px.y)) - p, b2 = p - vt(v - vec2(0.0, px.y)); vec3 n = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2));
        float r = 0.55 + 0.012 * -p.z, R = clamp(r * cao / -p.z, 3.0 * px.y, 0.16), ph = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, o = 0.0;
        for (int i = 0; i < 12; i++) { float k = (float(i) + 0.5) / 12.0, g = ph + float(i) * 2.39996; vec2 u = v + vec2(cos(g) * px.x / px.y, sin(g)) * R * sqrt(k); vec3 q = vt(u) - p; float l = length(q); o += max(0.0, dot(q, n) / (l + 1e-4) - 0.12) * smoothstep(r * 2.2, r * 0.3, l); }
        gl_FragColor = vec4(vec3(clamp(1.0 - o / 12.0 * 2.1, 0.0, 1.0)), 1.0); }`, { d: { value: anhTo.depthTexture }, iP: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, cao: { value: 1 } });
    const tia = mk(`uniform sampler2D t; uniform highp sampler2D d; uniform vec2 n; void main(){ vec2 b = (n - v) / 26.0 * 0.85, u = v + b * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))); vec3 c = vec3(0.0); float w = 1.0; for (int i = 0; i < 26; i++) { if (texture2D(d, u).r > 0.99999) c += min(texture2D(t, u).rgb, vec3(3.0)) * w; w *= 0.955; u += b; } float k = length((v - n) * vec2(1.6, 1.0)); gl_FragColor = vec4(c / 26.0 * smoothstep(1.15, 0.0, k), 1.0); }`, { t: { value: anhTo.texture }, d: { value: anhTo.depthTexture }, n: { value: new T.Vector2() } });
    const guong = guongRT && mk(`uniform sampler2D t; uniform highp sampler2D d; uniform mat4 iVP, VP; uniform vec3 mat, nen; uniform float gio;
      vec3 vt(vec2 u){ vec4 q = iVP * vec4(vec3(u, texture2D(d, u).r) * 2.0 - 1.0, 1.0); return q.xyz / q.w; }
      void main(){ gl_FragColor = vec4(0.0); vec3 p = vt(v), n = normalize(cross(dFdx(p), dFdy(p))), e = p - mat; if (texture2D(d, v).r > 0.99999) { if (e.y >= 0.0) return; e *= -mat.y / e.y; p = mat + e; n = vec3(0.0, 1.0, 0.0); } float xa = length(e); e /= xa; if (abs(n.y) < 0.96 || e.y > -0.004 || xa > 160.0) return;
        vec2 q = (p.xz + vec2(p.z, -p.x) * 0.29) * 0.071; float vung = smoothstep(-0.15, 0.55, sin(q.x * 0.85) * sin(q.y * 0.77) + sin(q.x * 2.6 + q.y * 1.7) * sin(q.y * 3.2 - q.x * 0.8) * 0.5);
        vec2 g = vec2(sin(p.x * 9.0 + gio * 5.0) + sin(p.z * 13.0 - gio * 7.0), sin(p.z * 11.0 + gio * 6.0) + sin(p.x * 15.0 + gio * 4.0)) * mix(0.011, 0.003, vung);
        vec3 r = reflect(e, normalize(vec3(g.x, 1.0, g.y))), c = nen; float s = 0.35 * (0.7 + 0.6 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))));
        for (int i = 0; i < 40; i++) { vec3 w = p + r * s; vec4 h = VP * vec4(w, 1.0); if (h.w <= 0.0) break; vec2 u = h.xy / h.w * 0.5 + 0.5; if (u.x < 0.0 || u.x > 1.0 || u.y > 1.0 || u.y < 0.0) break; float k = distance(w, mat) - distance(vt(u), mat); if (k > 0.0 && k < s * 0.2 + 0.4) { c = mix(nen, min(texture2D(t, u).rgb, vec3(6.0)), smoothstep(0.0, 0.08, min(u.x, 1.0 - u.x))); break; } s *= 1.12; }
        float f = mix(0.1, 0.85, pow(1.0 + e.y, 3.0)) * (0.35 + 0.65 * vung) * smoothstep(160.0, 90.0, xa); gl_FragColor = vec4(c * f, f); }`, { t: { value: anhTo.texture }, d: { value: anhTo.depthTexture }, iVP: { value: new T.Matrix4() }, VP: { value: new T.Matrix4() }, mat: { value: new T.Vector3() }, nen: { value: new T.Color() }, gio: G.uGio });
    const cuoi = mk(`uniform sampler2D t, bl, aT, tT, gT; uniform highp sampler2D d; uniform float phang, phoi, coAO, coTia, coGuong, gio, dem, quang, lam, mau, vien; uniform vec2 px;
      vec3 aces(vec3 c){ mat3 A = mat3(0.59719, 0.076, 0.0284, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); c = A * (c * phoi / 0.6); c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081); return clamp(B * c, 0.0, 1.0); }
      void main(){ vec3 c = texture2D(t, v).rgb;
        vec3 q = (texture2D(t, v + vec2(px.x, 0.0)).rgb + texture2D(t, v - vec2(px.x, 0.0)).rgb + texture2D(t, v + vec2(0.0, px.y)).rgb + texture2D(t, v - vec2(0.0, px.y)).rgb) * 0.25; c = max(c + clamp((c - q) * lam, -0.12, 0.12), vec3(0.0));
        if (coAO > 0.5) { float a = 0.0; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) a += texture2D(aT, v + (vec2(float(i), float(j)) - 1.5) * px * 2.0).r; a /= 16.0; c *= mix(1.0, a, clamp(1.25 - dot(c, vec3(0.2)), 0.35, 1.0)); }
        if (coGuong > 0.5) { vec4 g = vec4(0.0); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) g += texture2D(gT, v + (vec2(float(i), float(j)) - 1.5) * px * vec2(2.0, 5.0)); g /= 16.0; c = c * (1.0 - g.a) + g.rgb; }
        c += texture2D(bl, v).rgb * 0.055 * quang; if (coTia > 0.0) c += texture2D(tT, v).rgb * coTia;
        c = phang > 0.5 ? clamp(c * phoi, 0.0, 1.0) : aces(c); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, (1.04 - dem * 0.2) * mau), vec3(0.0)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.22); c *= mix(vec3(0.97, 1.0, 1.035), vec3(1.025, 1.0, 0.965), smoothstep(0.1, 0.7, l));
        vec2 e = v - 0.5; c *= 1.0 - dot(e, e) * vien;
        c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); c += (fract(sin(dot(gl_FragCoord.xy + gio, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.016; gl_FragColor = vec4(c, 1.0); }`,
      { t: { value: anhTo.texture }, bl: { value: bloom[0].texture }, aT: { value: aoRT.texture }, tT: { value: tiaRT.texture }, gT: { value: guongRT ? guongRT.texture : null }, coGuong: { value: 0 }, quang: { value: 1 }, lam: { value: 0.28 }, mau: { value: 1 }, vien: { value: 0.42 }, phang: { value: st.phang ? 1 : 0 }, d: { value: anhTo.depthTexture }, phoi: { value: 1 }, coAO: { value: 0 }, coTia: { value: 0 }, gio: { value: 0 }, dem: { value: 0 }, px: { value: new T.Vector2() } });
    const chay = (m, rt, xoa = true) => { man.material = m; renderer.setRenderTarget(rt); renderer.autoClear = xoa; renderer.render(sc, cam); renderer.autoClear = true; };
    const S = new T.Vector3(), D = new T.Vector3(), Z = new T.Vector2(); let boBong = false, bat = { ao: muc.ao, tia: muc.tia };
    return {
      don() { for (const x of [anhTo, ...bloom, aoRT, tiaRT, guongRT, xuong, len, ao, tia, guong, cuoi, man.geometry]) x && x.dispose(); anhTo.depthTexture.dispose(); },
      bat(o) { bat = { ...bat, ...o, ...(gon && { ao: false, tia: false }) }; },
      dung(scene, camera) { renderer.setRenderTarget(anhTo); renderer.compile(scene, camera); renderer.setRenderTarget(null); }, // dịch sẵn chương trình vẽ, khỏi khựng giữa trận
      co() {
        renderer.getDrawingBufferSize(Z); const w = Z.x, h = Z.y; anhTo.setSize(w, h);
        bloom.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); aoRT.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); tiaRT.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); guongRT && guongRT.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); cuoi.uniforms.px.value.set(1 / w, 1 / h); ao.uniforms.px.value.set(2 / w, 2 / h);
      },
      ve(scene, camera) {
        const tu = MucHinh.tuy, nac = MucHinh.nac, bg = renderer.shadowMap.autoUpdate;
        // Từ 75 FPS trở lên thì bóng đổ vẽ lại cách một khung: bóng trễ chưa tới 1/75 giây, mắt không thấy, mà đỡ nửa việc vẽ bóng.
        boBong = !boBong && MucHinh.chuKy < 1 / 75; if (boBong && !renderer.shadowMap.needsUpdate) renderer.shadowMap.autoUpdate = false;
        renderer.setRenderTarget(anhTo); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = false;
        if (st.nguong) xuong.uniforms.ng.value.set(...st.nguong);
        const quang = gon ? 0 : ((st.quang ?? 1) * (tu.quang ?? 100)) / 100;
        if (quang) for (let i = 0; i < 5; i++) { const s = i ? bloom[i - 1] : anhTo; xuong.uniforms.t.value = s.texture; xuong.uniforms.p.value.set(1 / s.width, 1 / s.height); xuong.uniforms.dau.value = i ? 0 : 1; chay(xuong, bloom[i]); }
        if (quang) for (let i = 4; i > 0; i--) { len.uniforms.t.value = bloom[i].texture; len.uniforms.p.value.set(1 / bloom[i].width, 1 / bloom[i].height); chay(len, bloom[i - 1], false); }
        const veAo = bat.ao && nac < 3; if (veAo) { ao.uniforms.iP.value.copy(camera.projectionMatrixInverse); ao.uniforms.cao.value = camera.projectionMatrix.elements[5] * 0.5; chay(ao, aoRT); }
        if (st.guong) { const u = guong.uniforms; u.VP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); u.iVP.value.copy(u.VP.value).invert(); u.mat.value.setFromMatrixPosition(camera.matrixWorld); u.nen.value.copy(st.guong); chay(guong, guongRT); }
        cuoi.uniforms.coGuong.value = st.guong ? 1 : 0; cuoi.uniforms.quang.value = quang; cuoi.uniforms.lam.value = (tu.lam ?? 28) / 100; cuoi.uniforms.mau.value = (tu.mau ?? 100) / 100; cuoi.uniforms.vien.value = tu.vien === 0 ? 0 : 0.42;
        let ct = 0;
        if (bat.tia && nac < 2 && !st.dem) { camera.getWorldDirection(D); const k = D.dot(st.nang); if (k > 0.1) { S.copy(camera.position).addScaledVector(st.nang, 1000).project(camera); tia.uniforms.n.value.set(S.x * 0.5 + 0.5, S.y * 0.5 + 0.5); ct = 0.16 * smooth(0.1, 0.65, k); chay(tia, tiaRT); } }
        cuoi.uniforms.phoi.value = (st.phoi * st.sang * (tu.sang ?? 100)) / 100; cuoi.uniforms.coAO.value = veAo ? 1 : 0; cuoi.uniforms.coTia.value = ct; cuoi.uniforms.gio.value = (G.uGio.value * 60) % 997; cuoi.uniforms.dem.value = st.dem ? 1 : 0;
        chay(cuoi, null); renderer.shadowMap.autoUpdate = bg;
      },
    };
  }

  return { NANG, MUC, CANH, G, LOP, doNet, phu, nuiXa, chonMuc, doiMuc, nap, anh, troi, napDat, vatDat, luoiDat, nuoc, rung, co, daTang, vat, gopVat, vatChung, chay, hop, khoi, hatBay, vetDan, chupAnh, thoiTiet, hauKy, smooth, diem, mang, napCay, hinhCay, hinhDa };
});
