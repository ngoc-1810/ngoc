// Nhân vật người 3D tự dựng bằng mã: đầu to kiểu hoạt hình, 12 gương mặt, y phục theo môn phái hoặc theo nghề, tự cử động không cần tệp động tác.
// Mỗi người là một lưới có xương (cả người một lần vẽ), thêm một lớp viền và một tấm mặt. MoHinh.tao("mini_*", { ao }) gọi sang đây.
// Người cao 1,25 đơn vị, nhìn về phía +z. Tay trái ở phía +x.
window.NhanVat = (() => {
  const T = window.Pho3D, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);

  // ---------- Xương: [tên, xương cha, chỗ gắn so với gốc toạ độ của người đang đứng thẳng] ----------
  const XUONG = [
    ["goc", "", 0, 0, 0], ["hong", "goc", 0, 0.42, 0], ["torso", "hong", 0, 0.47, 0], ["dau", "torso", 0, 0.78, 0], ["duoi", "dau", 0, 1.08, -0.2], ["khan", "torso", 0, 0.76, -0.1],
    ["vaiT", "torso", 0.135, 0.725, 0], ["vaiP", "torso", -0.135, 0.725, 0], ["khuyuT", "vaiT", 0.15, 0.575, 0], ["khuyuP", "vaiP", -0.15, 0.575, 0], ["tayT", "khuyuT", 0.155, 0.425, 0], ["tayP", "khuyuP", -0.155, 0.425, 0],
    ["chanT", "hong", 0.07, 0.42, 0], ["chanP", "hong", -0.07, 0.42, 0], ["goiT", "chanT", 0.075, 0.23, 0], ["goiP", "chanP", -0.075, 0.23, 0],
  ], SO = Object.fromEntries(XUONG.map(([t], i) => [t, i]));

  // ---------- Dáng người thật (mức Trung, Cao): đầu nhỏ lại và thon về cằm, chân tay dài ra, vạt áo có nếp. Hình vẫn dựng theo số đo cũ rồi kéo giãn ở đây ----------
  const THAT = !!window.CanhThat?.bat, NHO = 0.74, doc = (y) => (y < 0.42 ? y * 1.27 : 0.533 + (y - 0.42)), VAI_X = 0.15, DAU = new Set(["dau", "duoi"]), TAY = new Set(["vaiT", "vaiP", "khuyuT", "khuyuP", "tayT", "tayP"]), CO = doc(0.78);
  const cam = (v) => { const t = Math.min(1.1, Math.max(0, (0.99 - v.y) / 0.225)); v.x *= 1 - 0.27 * t ** 1.5; return v; }; // tâm đầu ở y = 1, bán kính 0,225
  function dang(ten, v, nep) {
    if (!THAT) return v; const s = Math.sign(v.x) || 1;
    if (ten === "dau") cam(v); if (DAU.has(ten)) return v.set(v.x * NHO, CO + (v.y - 0.78) * NHO, v.z * NHO);
    if (TAY.has(ten)) return v.set(s * VAI_X + (v.x - s * 0.135) * 0.98, doc(0.725) + (v.y - 0.725) * 1.13, v.z * 0.98);
    const r = Math.hypot(v.x, v.z); if (nep && v.y < 0.44) { const k = 1 - (1 - Math.cos(Math.atan2(v.x, v.z) * 11)) * 0.055 * Math.min(1, (0.44 - v.y) / 0.25); v.x *= k; v.z *= k; }
    return v.set(v.x, doc(v.y), v.z * 0.94);
  }
  // Chỗ gắn của từng xương so với xương cha. Xương đầu thu nhỏ cả cụm nên mũ, tóc gắn vào đầu tự nhỏ theo.
  const GAN = XUONG.map(([t, cha, x, y, z]) => { const c = XUONG[SO[cha]] || [0, 0, 0, 0, 0]; return DAU.has(cha) ? V(x - c[2], y - c[3], z - c[4]) : dang(t === "dau" ? "torso" : t, V(x, y, z)).sub(cha ? dang(cha, V(c[2], c[3], c[4])) : V(0, 0, 0)); });

  // ---------- Gom nhiều khối thành một lưới, mỗi điểm nhớ màu và xương của nó ----------
  function gom() {
    const p = [], n = [], c = [], xi = [], xw = [], ix = [], m = new T.Matrix4(), q = new T.Quaternion(), mau = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
    // xuong: tên xương, hoặc hàm (x, y, z) trả về [[tên, phần]…] cho vạt áo lay theo chân. o: { p: chỗ đặt, r: xoay, s: cỡ }
    function them(xuong, hinh, sac, { p: [px, py, pz] = [0, 0, 0], r: [rx, ry, rz] = [0, 0, 0], s = 1, nep } = {}) {
      m.compose(V(px, py, pz), q.setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s)); nm.getNormalMatrix(m); mau.set(sac);
      const a = hinh.attributes.position, b = hinh.attributes.normal, dau = p.length / 3, lat = m.determinant() < 0;
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m); const w = typeof xuong === "string" ? [[xuong, 1]] : xuong(v.x, v.y, v.z); dang(w[0][0], v, nep); p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); c.push(mau.r, mau.g, mau.b); for (let k = 0; k < 4; k++) { xi.push(w[k] ? SO[w[k][0]] : 0); xw.push(w[k] ? w[k][1] : 0); }
      }
      const id = hinh.index; for (let i = 0; i < (id ? id.count : a.count); i += 3) { const t = [0, 1, 2].map((k) => dau + (id ? id.getX(i + k) : i + k)); if (lat) t.reverse(); ix.push(...t); }
      hinh.dispose();
    }
    const xong = () => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setAttribute("skinIndex", new T.Uint16BufferAttribute(xi, 4)); g.setAttribute("skinWeight", new T.Float32BufferAttribute(xw, 4)); g.setIndex(ix); if (THAT) g.computeVertexNormals(); g.boundingSphere = new T.Sphere(V(0, 0.7, 0), 1.6); return g; };
    return { them, xong };
  }
  const cau = (r, a = 14, b = 10, ...o) => new T.SphereGeometry(r, a, b, ...o), nang = (r, l) => new T.CapsuleGeometry(r, l, 3, 10), tru = (a, b, h, n = 14, ho = false) => new T.CylinderGeometry(a, b, h, n, 1, ho), non = (r, h, n = 12) => new T.ConeGeometry(r, h, n), vong = (r, d, n = 18, g = PI * 2) => new T.TorusGeometry(r, d, 6, n, g);
  const xoay = (ds, n = 18) => new T.LatheGeometry(ds.map(([r, y]) => new T.Vector2(r, y)), n).rotateY(THAT ? PI : 0) /* đường ráp ra sau lưng */, hop = (a, b, c) => new T.BoxGeometry(a, b, c), ong = (ds, r, n = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(ds.map((x) => V(...x))), n, r, 6);
  const day = (hinh, d) => new T.ExtrudeGeometry(hinh, { depth: d, bevelEnabled: false, curveSegments: 6 });

  // ---------- 12 gương mặt: da, mắt, tóc (màu, kiểu), nam hay nữ, râu ----------
  const MAT = {
    mini_male_a: { da: 0xf3c9a2, mat: "#4a3526", toc: 0x2a2226, kieu: "bui", rau: "dai" }, mini_male_b: { da: 0xe2a878, mat: "#3b2a20", toc: 0x3a2a22, kieu: "ngan", rau: "quaiNon" }, mini_male_c: { da: 0xffddc0, mat: "#2f5f9e", toc: 0x1f2130, kieu: "dai" },
    mini_male_d: { da: 0xffd6b4, mat: "#3f7a4c", toc: 0x6b3f24, kieu: "duoi" }, mini_male_e: { da: 0xf6cfa8, mat: "#6a4a9c", toc: 0xd9dbe6, kieu: "dai", rau: "nhe" }, mini_male_f: { da: 0xd99a68, mat: "#a04a24", toc: 0xb5482a, kieu: "xu" },
    mini_female_a: { nu: 1, da: 0xffe2cb, mat: "#8a3f8f", toc: 0x2b2040, kieu: "duoiCao" }, mini_female_b: { nu: 1, da: 0xffdcc4, mat: "#c25a2a", toc: 0xc8553a, kieu: "haiDuoi" }, mini_female_c: { nu: 1, da: 0xf7cfa9, mat: "#5a3c28", toc: 0x4a2c20, kieu: "bimBen" },
    mini_female_d: { nu: 1, da: 0xffe6d2, mat: "#2f8a78", toc: 0x23252f, kieu: "haiBui" }, mini_female_e: { nu: 1, da: 0xffe4d4, mat: "#3f86d8", toc: 0xeef0fa, kieu: "xoa" }, mini_female_f: { nu: 1, da: 0xe8b184, mat: "#4d7a2a", toc: 0x7a4a26, kieu: "duoiCao" },
  };

  // Vẽ mặt lên một tấm nhỏ: hai ô, ô trái mắt mở, ô phải mắt nhắm.
  const KHO_MAT = new Map();
  // Gương mặt thật: mắt đúng cỡ, hốc mắt và cánh mũi có bóng, môi có khối.
  function veMatThat(g, m, che, nham) {
    const da = new T.Color(m.da), s = (k, a = 1) => { const c = da.clone().multiplyScalar(k); return `rgb(${[c.r, c.g, c.b].map((v) => Math.round(Math.min(1, T.MathUtils.clamp(v, 0, 1) ** (1 / 2.2)) * 255)).join(" ")} / ${a})`; }, toc = "#" + new T.Color(m.toc).multiplyScalar(0.55).getHexString();
    const bong = (x, y, rx, ry, mau) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, mau); q.addColorStop(1, mau.replace(/\/ [\d.]+\)/, "/ 0)")); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (const b of [-1, 1]) {
      const x = 128 + b * 42, y = 130; bong(x, y - 4, 40, 30, s(0.5, 0.45)); g.save(); g.translate(x, y); g.scale(b * 1.4, 1.5);
      if (nham) { g.strokeStyle = "#2a1a16"; g.lineWidth = 4; g.beginPath(); g.moveTo(-17, 1); g.quadraticCurveTo(0, 9, 19, 0); g.stroke(); }
      else {
        const mi = () => { g.beginPath(); g.moveTo(-18, 3); g.quadraticCurveTo(-2, m.nu ? -20 : -16, 19, -2); g.quadraticCurveTo(2, 16, -18, 3); }; g.fillStyle = "#efe9e2"; mi(); g.fill(); g.save(); g.clip();
        g.fillStyle = m.mat; g.beginPath(); g.arc(0, 0, 10.5, 0, 7); g.fill(); g.fillStyle = "#0b0808"; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.fillStyle = "rgb(0 0 0 / .3)"; g.fillRect(-22, -18, 44, 9); g.restore(); g.fillStyle = "#fff"; g.beginPath(); g.arc(b * 3, -4, 2.4, 0, 7); g.fill();
        g.strokeStyle = "#1c1210"; g.lineWidth = m.nu ? 5 : 3.5; g.beginPath(); g.moveTo(-18, 3); g.quadraticCurveTo(-2, m.nu ? -20 : -16, 19, -2); if (m.nu) g.lineTo(24, -6); g.stroke();
      }
      g.strokeStyle = toc; g.lineWidth = m.nu ? 4.5 : 8; g.beginPath(); g.moveTo(-17, -21); g.quadraticCurveTo(4, -29, 24, -20); g.stroke(); g.restore(); if (!che) bong(128 + b * 52, 160, 26, 16, m.nu ? "rgb(214 90 80 / .22)" : "rgb(190 90 60 / .14)");
    }
    if (che) return; bong(128, 172, 20, 9, s(0.4, 0.6)); bong(116, 150, 7, 24, s(0.5, 0.28)); bong(140, 150, 7, 24, s(0.5, 0.28)); bong(128, 144, 6, 22, "rgb(255 245 230 / .3)");
    g.fillStyle = m.nu ? "#b8504a" : "#9a5a48"; g.beginPath(); g.moveTo(110, 194); g.quadraticCurveTo(121, 187, 128, 190); g.quadraticCurveTo(135, 187, 146, 194); g.quadraticCurveTo(128, m.nu ? 208 : 203, 110, 194); g.fill(); g.strokeStyle = "rgb(70 24 20 / .8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(110, 194); g.quadraticCurveTo(128, 197, 146, 194); g.stroke(); bong(128, 211, 18, 6, s(0.45, 0.4));
  }
  function veMat(ten, m, che) {
    const k = ten + (che || ""); if (KHO_MAT.has(k)) return KHO_MAT.get(k);
    const c = document.createElement("canvas"), g = c.getContext("2d"), da = "#" + new T.Color(m.da).getHexString(), dam = "#" + new T.Color(m.da).multiplyScalar(0.62).getHexString(), toc = "#" + new T.Color(m.toc).multiplyScalar(m.toc > 0xc00000 ? 0.62 : 1).getHexString(); c.width = 512; c.height = 256; g.lineCap = g.lineJoin = "round";
    for (const nham of [0, 1]) {
      g.save(); g.translate(nham * 256, 0); if (THAT) { veMatThat(g, m, che, nham); g.restore(); continue; }
      for (const b of [-1, 1]) {
        const x = 128 + b * 48, y = 130; g.save(); g.translate(x, y); g.scale(b * 1.16, 1.2);
        if (nham) { g.strokeStyle = "#2a1c1c"; g.lineWidth = 7; g.beginPath(); g.moveTo(-19, 6); g.quadraticCurveTo(0, 19, 20, 4); g.stroke(); }
        else {
          g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 4, 21, m.nu ? 27 : 23, 0, 0, 7); g.fill(); g.save(); g.clip();
          const q = g.createLinearGradient(0, -20, 0, 30); q.addColorStop(0, "#1b1418"); q.addColorStop(0.45, m.mat); q.addColorStop(1, "#ffffff"); g.fillStyle = q; g.beginPath(); g.ellipse(-3, 5, 16, m.nu ? 24 : 20, 0, 0, 7); g.fill(); g.fillStyle = "#120c10"; g.beginPath(); g.ellipse(-3, 4, 7.5, 11, 0, 0, 7); g.fill(); g.restore();
          g.fillStyle = "#fff"; g.beginPath(); g.ellipse(b * 5 - 3, -5, 6.5, 8, 0, 0, 7); g.fill(); g.beginPath(); g.arc(-b * 6 - 3, 15, 3.4, 0, 7); g.fill();
          g.strokeStyle = "#241619"; g.lineWidth = 8; g.beginPath(); g.moveTo(-20, m.nu ? -10 : -6); g.quadraticCurveTo(0, m.nu ? -31 : -25, 22, -6); if (m.nu) g.lineTo(30, -13); g.stroke();
        }
        g.strokeStyle = toc; g.lineWidth = m.nu ? 5 : 9; g.beginPath(); g.moveTo(-17, m.nu ? -42 : -35); g.quadraticCurveTo(4, m.nu ? -51 : -47, 24, m.nu ? -40 : -38); g.stroke();
        if (!che) { g.fillStyle = m.nu ? "rgb(255 110 110 / .34)" : "rgb(240 110 80 / .2)"; g.beginPath(); g.ellipse(14, 45, 17, 9, 0, 0, 7); g.fill(); }
        g.restore();
      }
      if (!che) { g.strokeStyle = dam; g.lineWidth = 4.5; g.beginPath(); g.moveTo(125, 160); g.lineTo(131, 161); g.stroke(); g.strokeStyle = m.nu ? "#c0413f" : "#8a3a30"; g.lineWidth = 5.5; g.beginPath(); g.moveTo(114, 183); g.quadraticCurveTo(128, m.rau ? 187 : 194, 142, 183); g.stroke(); }
      g.restore();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.repeat.x = 0.5;
    const nham = t.clone(); nham.offset.x = 0.5; const vl = [t, nham].map((x) => (THAT ? new T.MeshLambertMaterial({ map: x, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }) : vien(new T.MeshToonMaterial({ map: x, transparent: true, depthWrite: false, gradientMap: BAC, polygonOffset: true, polygonOffsetFactor: -2 }), 0))); KHO_MAT.set(k, vl); return vl;
  }

  // ---------- Vật liệu: tô mảng sáng tối như phim hoạt hình, viền tối quanh người ----------
  const BAC = new T.DataTexture(new Uint8Array([150, 205, 255, 255]), 4, 1, T.RedFormat); BAC.minFilter = BAC.magFilter = T.NearestFilter; BAC.needsUpdate = true;
  // Thêm viền sáng ở mép người (ngược sáng) cho nổi khối.
  function vien(m, k = 0.3) { if (k) m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float mep = 1. - max(0., dot(normalize(normal), normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * smoothstep(.55, .95, mep) * ${k.toFixed(2)};\n#include <opaque_fragment>`); }; return m; }
  function vlVien(day = 0.0085, o = {}) { const m = new T.MeshBasicMaterial({ side: T.BackSide, ...o }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <skinning_vertex>", `#include <skinning_vertex>\n#ifdef USE_SKINNING\n transformed += normalize(objectNormal) * ${day.toFixed(4)};\n#else\n transformed += normalize(normal) * ${day.toFixed(4)};\n#endif`); s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= .3;"); }; m.customProgramCacheKey = () => "vien" + day; return m; }
  // Chất liệu thật: thớ vải, nếp gấp, lông tơ tính theo chỗ trên người lúc đứng thẳng nên không trôi khi cử động. tho: độ mịn của thớ.
  function chat(o, tho, nep) {
    const m = new T.MeshStandardMaterial({ roughness: 0.78, metalness: 0, ...o });
    m.onBeforeCompile = (s) => {
      s.vertexShader = "varying vec3 vGoc;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vGoc = position;");
      s.fragmentShader = `varying vec3 vGoc; float bam(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } float mo3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(bam(i), bam(i + vec3(1, 0, 0)), f.x), mix(bam(i + vec3(0, 1, 0)), bam(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(bam(i + vec3(0, 0, 1)), bam(i + vec3(1, 0, 1)), f.x), mix(bam(i + vec3(0, 1, 1)), bam(i + vec3(1)), f.x), f.y), f.z); }\n` + s.fragmentShader
        .replace("#include <color_fragment>", `#include <color_fragment>\n float gap = mo3(vGoc * vec3(${nep}, ${nep} * .3, ${nep})), to2 = mo3(vGoc * ${tho}); diffuseColor.rgb *= .88 + gap * .13 + to2 * .06;`)
        .replace("#include <normal_fragment_maps>", "vec3 dg = vec3(dFdx(gap), dFdy(gap), 0.); normal = normalize(normal - dg * .8);")
        .replace("#include <opaque_fragment>", "float mep = 1. - max(0., dot(normalize(normal), normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * pow(mep, 3.) * .35;\n#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "chat" + tho + nep; return m;
  }
  const VL = THAT ? chat({ vertexColors: true, side: T.DoubleSide }, "95.", "16.") : vien(new T.MeshToonMaterial({ vertexColors: true, gradientMap: BAC, side: T.DoubleSide })), VL_VIEN = vlVien(0.0085, { vertexColors: true });

  // ---------- Đầu và tóc ----------
  const DY = 1.0, DR = 0.225; // tâm đầu, bán kính đầu
  function dau(b, m, ao) {
    const h = (hinh, sac, o) => b.them("dau", hinh, sac, o), toc = ao.toc ?? m.toc, tuc = ao.kieuToc ?? m.kieu;
    h(cau(DR, 22, 16), m.da, { p: [0, DY, 0], s: [1, 0.97, 0.96] }); b.them("torso", tru(0.05, 0.055, 0.1), m.da, { p: [0, 0.78, 0] });
    for (const x of [-1, 1]) h(cau(0.042, 8, 6), m.da, { p: [x * DR * 0.98, DY - 0.03, 0], s: [0.5, 1, 0.8] });
    if (THAT && !ao.che) { h(cau(0.03, 10, 8), m.da, { p: [0, DY - 0.045, DR * 0.93], s: [0.72, 0.8, 0.75] }); h(cau(0.02, 8, 6), m.da, { p: [0, DY + 0.005, DR * 0.955], s: [0.6, 1.7, 0.6] }); } // sống mũi, đầu mũi
    if (tuc === "troc") { for (const x of [-0.045, 0.045]) for (const z of [0.05, 0.1]) h(cau(0.011, 6, 4), 0xc99a70, { p: [x, DY + DR * 0.93 - z * 0.25, z + 0.02] }); return; }
    // chỏm tóc ngả ra sau, rồi các lọn mái
    if (!ao.kinDau) {
      h(cau(DR + 0.022, 22, 12, 0, PI * 2, 0, 1.72), toc, { p: [0, DY + 0.004, -0.006], r: [-0.62, 0, 0] });
      const lon = (a, dai, rong, len = 0.12, xe = 0) => h(xoay([[0.001, -0.6], [0.42, -0.25], [0.86, 0.12], [0.98, 0.4], [0.7, 0.66], [0.001, 0.78]], 10).scale(rong, dai, rong * 0.5).rotateZ(xe).rotateX(-0.42).rotateY(a), toc, { p: [Math.sin(a) * (DR - 0.012), DY + len - dai * 0.2, Math.cos(a) * (DR - 0.014)] });
      const kieuMai = m.nu ? [[-0.86, 0.24, 0.07], [-0.5, 0.17, 0.075], [-0.14, 0.13, 0.075], [0.24, 0.15, 0.075], [0.58, 0.18, 0.075], [0.9, 0.25, 0.07]] : [[-0.8, 0.17, 0.075, 0.13, 0.3], [-0.42, 0.13, 0.08, 0.14, 0.34], [-0.05, 0.15, 0.08, 0.15, 0.3], [0.36, 0.12, 0.08, 0.15, -0.2], [0.78, 0.17, 0.07, 0.13, -0.3]];
      for (const l of kieuMai) lon(...l);
      for (const x of [-1, 1]) h(nang(0.03, m.nu ? 0.17 : 0.07), toc, { p: [x * (DR + 0.002), DY - (m.nu ? 0.09 : 0.03), 0.045], r: [0, 0, x * 0.08], s: [0.6, 1, 1] }); // tóc mai
    }
    const d = (hinh, sac, o) => b.them("duoi", hinh, sac, o);
    if (tuc === "bui" && !ao.non) { h(cau(0.075, 12, 9), toc, { p: [0, DY + DR + 0.055, -0.05] }); h(vong(0.045, 0.014), ao.day ?? 0xd9a33a, { p: [0, DY + DR + 0.012, -0.045], r: [PI / 2 - 0.2, 0, 0] }); h(tru(0.007, 0.007, 0.24, 6), 0xe9c25a, { p: [0, DY + DR + 0.05, -0.05], r: [0, 0, PI / 2 - 0.15] }); }
    if (tuc === "dai" || tuc === "xoa") { d(xoay([[0.02, 0], [0.17, -0.04], [0.19, -0.18], [0.16, -0.36], [0.1, -0.5], [0.01, -0.58]], 12), toc, { p: [0, DY + 0.09, -0.12], s: [1, tuc === "xoa" ? 1.05 : 0.86, 0.5] }); if (tuc === "dai" && !ao.non) { h(cau(0.06, 10, 8), toc, { p: [0, DY + DR + 0.03, -0.07] }); h(vong(0.036, 0.012), ao.day ?? 0xe9eef5, { p: [0, DY + DR + 0.002, -0.06], r: [PI / 2 - 0.2, 0, 0] }); } }
    if (tuc === "duoi" || tuc === "duoiCao") { const cao = tuc === "duoiCao" ? 0.15 : 0.02; h(vong(0.04, 0.016), ao.day ?? 0xd8342c, { p: [0, DY + cao, -DR - 0.005], r: [0.4, 0, 0] }); d(xoay([[0.012, 0.02], [0.06, -0.03], [0.075, -0.14], [0.055, -0.3], [0.005, -0.44]], 10), toc, { p: [0, DY + cao, -DR - 0.05], r: [0.28, 0, 0] }); }
    if (tuc === "haiDuoi") for (const x of [-1, 1]) { h(vong(0.034, 0.014), ao.day ?? 0xffd23f, { p: [x * (DR + 0.005), DY + 0.08, -0.07], r: [0, PI / 2, 0] }); d(xoay([[0.012, 0.02], [0.06, -0.03], [0.07, -0.14], [0.045, -0.28], [0.005, -0.38]], 10), toc, { p: [x * (DR + 0.05), DY + 0.08, -0.08], r: [0.1, 0, x * 0.3] }); }
    if (tuc === "haiBui") for (const x of [-1, 1]) { h(cau(0.078, 12, 9), toc, { p: [x * 0.15, DY + DR - 0.005, -0.05] }); h(vong(0.05, 0.013), ao.day ?? 0xe0567a, { p: [x * 0.125, DY + DR - 0.05, -0.045], r: [PI / 2, x * 0.6, 0] }); for (const k of [0, 1]) d(nang(0.009, 0.2), ao.day ?? 0xe0567a, { p: [x * (0.2 + k * 0.03), DY + 0.06, -0.09], r: [0, 0, x * 0.16] }); }
    if (tuc === "bimBen") { for (let i = 0; i < 5; i++) b.them("dau", cau(0.052 - i * 0.004, 9, 7), toc, { p: [0.19 + i * 0.004, DY - 0.1 - i * 0.062, 0.07 + i * 0.008] }); b.them("dau", vong(0.032, 0.012), ao.day ?? 0x2f9e78, { p: [0.206, DY - 0.38, 0.1], r: [PI / 2, 0, 0] }); }
    if (tuc === "xu") for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 0.2 + (i % 5) * 0.2, r = Math.sqrt(1 - y * y * 0.72); h(non(0.072, 0.17, 6), toc, { p: [Math.sin(a) * DR * r, DY + DR * y + 0.03, Math.cos(a) * DR * r * 0.9 - 0.05], r: [Math.cos(a) * 1.05 * r - 0.35, 0, -Math.sin(a) * 1.05 * r] }); }
    if (tuc === "ngan") h(cau(DR + 0.026, 18, 8, 0, PI * 2, 0, 1.25), toc, { p: [0, DY + 0.012, -0.012], r: [-0.42, 0, 0] });
    if (ao.che) return;
    if (m.rau === "dai") { h(non(0.062, 0.24, 9), m.toc, { p: [0, DY - 0.29, 0.16], r: [PI - 0.12, 0, 0], s: [1, 1, 0.55] }); for (const x of [-1, 1]) h(nang(0.013, 0.07), m.toc, { p: [x * 0.043, DY - 0.105, DR - 0.022], r: [0, 0.2 * x, x * 1.1] }); }
    if (m.rau === "quaiNon") { h(vong(0.17, 0.034, 14, PI), m.toc, { p: [0, DY - 0.06, 0.055], r: [0.35, 0, PI], s: [1, 0.86, 1] }); }
    if (m.rau === "nhe") { for (const x of [-1, 1]) h(nang(0.009, 0.1), m.toc, { p: [x * 0.052, DY - 0.13, DR - 0.03], r: [0, 0, x * 0.55] }); h(non(0.024, 0.16, 7), m.toc, { p: [0, DY - 0.27, 0.16], r: [PI - 0.1, 0, 0] }); }
  }

  // ---------- Thân, tay, chân, áo quần ----------
  const nhat = (m, k) => new T.Color(m).lerp(new T.Color(k > 0 ? 0xffffff : 0x000000), Math.abs(k)).getHex();
  // Vạt áo: càng xuống thấp càng lay theo chân cùng bên.
  const vat = (tren, duoi) => (x, y, z) => { const t = Math.min(1, Math.max(0, (tren - y) / (tren - duoi))) * 0.62, l = Math.min(1, Math.max(0, 0.5 + x * 4)); return [["hong", 1 - t], ["chanT", t * l], ["chanP", t * (1 - l)]]; };
  // ao: { a: màu áo, a2: màu viền, q: quần, g: giày, dai: đai, vay: vạt áo dài tới đâu (0 là không có), tay: ống tay ("rong", "gon", "tran") }
  function than(b, m, o) {
    const { a, a2 = nhat(a, 0.5), q = 0x3b3a44, g = 0x2f2a2c, dai = a2, vay = 0.13, tay = "rong" } = o, t = (hinh, sac, x) => b.them("torso", hinh, sac, x);
    t(xoay([[0.001, 0.785], [0.062, 0.782], [0.112, 0.752], [0.132, 0.705], [0.128, 0.62], [0.108, 0.53], [0.108, 0.46], [0.118, 0.41], [0.001, 0.4]].reverse(), 18), a, { s: [1.06, 1, 0.84] });
    if (o.co !== 0) { for (const x of [-1, 1]) t(ong([[x * 0.062, 0.79, -0.02], [x * 0.055, 0.772, 0.075], [x * 0.012, 0.69, 0.115], [-x * 0.05, 0.585, 0.103]], 0.0135), a2); t(vong(0.066, 0.016, 16), a2, { p: [0, 0.783, -0.006], r: [PI / 2 + 0.1, 0, 0] }); }
    if (dai) { b.them("hong", tru(0.12, 0.124, 0.052, 18), dai, { p: [0, 0.49, 0], s: [1.04, 1, 0.86] }); if (vay) { b.them(vat(0.5, 0.2), hop(0.04, 0.23, 0.012), dai, { p: [0.03, 0.36, 0.125], r: [-0.12, 0, 0.05] }); b.them(vat(0.5, 0.2), hop(0.034, 0.18, 0.012), nhat(dai, -0.15), { p: [-0.012, 0.385, 0.128], r: [-0.12, 0, -0.07] }); } b.them("hong", cau(0.026, 9, 7), nhat(dai, 0.4), { p: [0.01, 0.49, 0.106] }); }
    if (vay) { const r = o.xoe ?? 0.2; b.them(vat(0.46, vay), xoay([[0.116, 0.49], [0.13, 0.42], [(0.13 + r) / 2 + 0.008, (0.42 + vay) / 2], [r, vay], [r - 0.012, vay]].reverse(), THAT ? 66 : 20), a, { s: [1.04, 1, 0.92], nep: 1 }); b.them(vat(0.46, vay), xoay([[r + 0.004, vay + 0.034], [r + 0.008, vay - 0.002]].reverse(), THAT ? 66 : 20), a2, { s: [1.04, 1, 0.92], nep: 1 }); }
    for (const [x, vai, kh, ta, ch, go] of [[1, "vaiT", "khuyuT", "tayT", "chanT", "goiT"], [-1, "vaiP", "khuyuP", "tayP", "chanP", "goiP"]]) {
      const tr = tay === "tran";
      if (THAT) { // tay chân liền một khối, khuỷu và gối uốn mềm; bàn tay có ngón
        const khop = (tren, duoi, y0) => (_, y) => { const k = Math.min(1, Math.max(0, (y0 + 0.035 - y) / 0.07)); return k > 0.5 ? [[duoi, k], [tren, 1 - k]] : [[tren, 1 - k], [duoi, k]]; }, tron = (ds, n = 16) => xoay(ds.reverse(), n), cT = khop(vai, kh, 0.575), cC = khop(ch, go, 0.23), da = tr ? m.da : a, X = x * 0.14;
        b.them(cT, tron([[0.001, 0.762], [0.026, 0.757], [0.046, 0.738], [0.053, 0.705], [0.049, 0.66], [0.045, 0.61], [0.042, 0.575], [0.041, 0.54], [0.036, 0.48], [0.03, 0.43], [0.001, 0.425]]), da, { p: [X, 0, 0] }); if (tr && !o.vaiTran) b.them(vai, tron([[0.001, 0.782], [0.036, 0.774], [0.058, 0.745], [0.06, 0.7], [0.058, 0.67]]), a, { p: [X, 0, 0] });
        if (tay === "rong") { b.them(kh, tron([[0.044, 0.6], [0.05, 0.54], [0.076, 0.45], [0.066, 0.45]], 20), a, { p: [X, 0, 0] }); b.them(kh, tron([[0.0745, 0.47], [0.08, 0.446], [0.068, 0.446]], 20), a2, { p: [X, 0, 0] }); } else if (o.bao) b.them(kh, tron([[0.04, 0.545], [0.047, 0.535], [0.041, 0.45], [0.034, 0.445]]), o.bao, { p: [X, 0, 0] });
        const t2 = o.gang ?? m.da; b.them(ta, cau(0.03, 10, 8), t2, { p: [X, 0.42, 0], s: [0.62, 1.15, 1] }); for (let i = 0; i < 4; i++) b.them(ta, nang(0.0085, 0.03), t2, { p: [X, 0.384, -0.02 + i * 0.0135], r: [0, 0, -x * 0.12] }); b.them(ta, nang(0.0095, 0.026), t2, { p: [X - x * 0.006, 0.412, 0.034], r: [-0.55, 0, 0] });
        const ch2 = o.dui ? m.da : q, Y = x * 0.072; b.them(cC, tron([[0.001, 0.455], [0.05, 0.45], [0.066, 0.41], [0.062, 0.34], [0.052, 0.27], [0.047, 0.23], [0.048, 0.19], [0.043, 0.12], [0.034, 0.05], [0.001, 0.045]], 18), ch2, { p: [Y, 0, 0] }); if (o.dui) b.them(ch, tron([[0.066, 0.44], [0.072, 0.4], [0.07, 0.31], [0.062, 0.31]], 18), q, { p: [Y, 0, 0] });
        const u = o.ung ?? 0.1; b.them(go, tron([[0.043, u + 0.05], [0.054, u + 0.045], [0.052, u * 0.6 + 0.02], [0.045, 0.045], [0.044, 0.012]], 18), g, { p: [Y, 0, 0] }); b.them(go, xoay([[0.001, -0.062], [0.026, -0.05], [0.038, -0.02], [0.041, 0.02], [0.034, 0.06], [0.018, 0.084], [0.001, 0.09]], 14), g, { p: [Y, 0.032, 0.036], r: [PI / 2, 0, 0], s: [1, 1, 0.72] }); b.them(go, hop(0.076, 0.012, 0.145), nhat(g, -0.45), { p: [Y, 0.007, 0.034] }); continue;
      }
      b.them(vai, cau(0.056, 12, 9), tr && o.vaiTran ? m.da : a, { p: [x * 0.135, 0.722, 0] }); b.them(vai, nang(tr ? 0.037 : 0.045, 0.1), tr ? m.da : a, { p: [x * 0.143, 0.65, 0], r: [0, 0, x * 0.1] });
      if (tay === "rong") { b.them(kh, xoay([[0.044, 0.02], [0.05, -0.04], [0.078, -0.13], [0.07, -0.13]].reverse(), 12), a, { p: [x * 0.151, 0.575, 0] }); b.them(kh, xoay([[0.076, -0.108], [0.082, -0.133], [0.07, -0.133]].reverse(), 12), a2, { p: [x * 0.151, 0.575, 0] }); }
      else { b.them(kh, nang(tr ? 0.033 : 0.04, 0.1), tr ? m.da : a, { p: [x * 0.152, 0.51, 0] }); if (o.bao) b.them(kh, tru(0.044, 0.04, 0.085, 12), o.bao, { p: [x * 0.152, 0.49, 0] }); }
      b.them(ta, cau(0.043, 11, 9), o.gang ?? m.da, { p: [x * 0.155, 0.418, 0], s: [0.9, 1.05, 1] });
      b.them(ch, nang(0.052, 0.13), o.dui ? m.da : q, { p: [x * 0.072, 0.33, 0] }); if (o.dui) b.them(ch, tru(0.062, 0.068, 0.13, 12), q, { p: [x * 0.072, 0.37, 0] });
      b.them(go, nang(0.044, 0.1), o.dui ? m.da : q, { p: [x * 0.075, 0.16, 0] }); b.them(go, tru(0.053, 0.05, o.ung ?? 0.1, 12), g, { p: [x * 0.075, 0.05 + (o.ung ?? 0.1) / 2, 0] }); b.them(go, cau(0.058, 12, 8), g, { p: [x * 0.075, 0.042, 0.028], s: [0.92, 0.72, 1.42] }); b.them(go, hop(0.096, 0.018, 0.15), nhat(g, -0.45), { p: [x * 0.075, 0.009, 0.028] });
    }
  }
  const giapVai = (b, m1, m2, to = 1) => { for (const [x, vai] of [[1, "vaiT"], [-1, "vaiP"]]) for (let i = 0; i < 2; i++) b.them(vai, cau((0.085 - i * 0.008) * to, 14, 7, 0, PI * 2, 0, 1.35), i ? m2 : m1, { p: [x * (0.15 + i * 0.012), 0.725 - i * 0.04, 0], r: [0, 0, -x * 0.45], s: [1, 0.85, 1.1] }); };
  const vay2 = (b, m1, m2) => { for (let i = 0; i < 6; i++) { const g = (i / 6) * PI * 2 + 0.52; b.them(vat(0.47, 0.2), hop(0.105, 0.17, 0.018), i % 2 ? m1 : m2, { p: [Math.sin(g) * 0.148, 0.385, Math.cos(g) * 0.13], r: [Math.cos(g) * -0.2, g, 0] }); } };
  const canhVay = (b, sac, n = 3, y0 = 0.7) => { for (let i = 0; i < n; i++) b.them("torso", vong(0.108 - i * 0.004, 0.011, 16), sac, { p: [0, y0 - i * 0.055, 0.002], r: [PI / 2, 0, 0], s: [1.12, 0.92, 1] }); };

  // ---------- Mũ nón ----------
  const nonRong = (b, sac, vanh, cao, day2, r0 = 0.15) => { b.them("dau", tru(vanh, vanh, 0.014, 24), sac, { p: [0, DY + 0.12, -0.015], r: [-0.1, 0, 0] }); b.them("dau", xoay([[r0 + 0.075, 0], [r0 + 0.045, cao * 0.4], [r0 * 0.5, cao * 0.8], [0.012, cao * 1.08]].reverse(), 18), sac, { p: [0, DY + 0.12, -0.015], r: [-0.16, 0, 0] }); b.them("dau", tru(r0 + 0.075, r0 + 0.082, 0.042, 20), day2, { p: [0, DY + 0.143, -0.018], r: [-0.12, 0, 0] }); };

  // ---------- Y phục. Mỗi bộ: { thông số thân }, và hàm gắn thêm đồ riêng ----------
  const AO = {
    // Mười môn phái của Bắc Nam Truyền Kỳ
    kiem: [{ a: 0xf2f6fc, a2: 0x3f7fd6, dai: 0x2f5fb5, q: 0xdfe6f2, g: 0x35507e, day: 0x3f7fd6 }, (b) => { for (const x of [-1, 1]) b.them("khan", hop(0.035, 0.42, 0.01), 0x3f7fd6, { p: [x * 0.045, 0.56, -0.17], r: [0.18, 0, x * 0.08] }); b.them("dau", vong(DR + 0.008, 0.014, 26), 0x3f7fd6, { p: [0, DY + 0.085, 0], r: [PI / 2 - 0.08, 0, 0] }); b.them("dau", cau(0.026, 9, 7), 0x9fe0ff, { p: [0, DY + 0.1, DR + 0.012] }); giapVai(b, 0xcfdcf0, 0x3f7fd6, 0.82); }],
    tang: [{ a: 0xf0902c, a2: 0xffd98a, dai: 0xa3431f, q: 0xffd98a, g: 0x8a5a34, kieuToc: "troc", tay: "gon", bao: 0xa3431f }, (b, m) => { b.them("torso", ong([[0.13, 0.76, -0.02], [0.07, 0.72, 0.1], [-0.03, 0.6, 0.128], [-0.11, 0.5, 0.06]], 0.032, 12), 0xb8361f); for (let i = 0; i < 14; i++) { const g = (i / 14) * PI * 2; b.them("torso", cau(0.023, 8, 6), i ? 0x6b3a1e : 0xe2b04a, { p: [Math.sin(g) * 0.105, 0.7 - Math.cos(g) * -0.055 - 0.02, 0.03 + 0.085 * (1 - Math.cos(g)) * 0.62 + 0.04] }); } if (m.nu) b.them("dau", cau(DR + 0.03, 20, 12, 0, PI * 2, 0, 1.75), 0xe07a24, { p: [0, DY, -0.01], r: [-0.55, 0, 0] }); }],
    dao: [{ a: 0xf3d25c, a2: 0x2b2a3c, dai: 0x2b2a3c, q: 0xf6f0da, g: 0x26253a, non: 1, xoe: 0.215 }, (b) => { b.them("dau", xoay([[0.15, 0], [0.155, 0.1], [0.125, 0.21], [0.001, 0.215]].reverse(), 4), 0x25243a, { p: [0, DY + 0.15, -0.035], r: [-0.14, PI / 4, 0] }); b.them("dau", cau(0.03, 9, 7), 0xffd75a, { p: [0, DY + 0.23, 0.12] }); b.them("torso", cau(0.062, 16, 10), 0xffffff, { p: [0, 0.625, -0.1], s: [1, 1, 0.3] }); b.them("torso", cau(0.062, 16, 10, PI / 2, PI), 0x1c1b28, { p: [0, 0.625, -0.103], s: [1.02, 1.02, 0.32] }); b.them("torso", tru(0.045, 0.045, 0.014, 18), 0xffffff, { p: [0.0, 0.655, 0.112], r: [PI / 2, 0, 0] }); b.them("torso", new T.CylinderGeometry(0.046, 0.046, 0.017, 16, 1, false, 0, PI), 0x1c1b28, { p: [0.0, 0.655, 0.113], r: [PI / 2, 0, 0] }); }],
    y: [{ a: 0xdff5e6, a2: 0x3fae7f, dai: 0x3fae7f, q: 0xffffff, g: 0x5fae8a, xoe: 0.23, vay: 0.09, day: 0x3fae7f }, (b) => { b.them("dau", cau(0.034, 10, 8), 0xffe28a, { p: [0.17, DY + 0.16, 0.1] }); for (let i = 0; i < 5; i++) { const g = i * 1.257; b.them("dau", cau(0.034, 9, 7), 0xff9fc0, { p: [0.17 + Math.cos(g) * 0.034, DY + 0.16 + Math.sin(g) * 0.04, 0.098], s: [1, 1, 0.6] }); } b.them("hong", cau(0.07, 12, 9), 0xb98556, { p: [-0.15, 0.42, 0.03], s: [0.75, 1, 1] }); b.them("hong", cau(0.05, 10, 7), 0x7f5432, { p: [-0.158, 0.455, 0.03], s: [0.85, 0.6, 1.15] }); b.them("torso", ong([[0.1, 0.77, 0], [0.02, 0.66, 0.122], [-0.1, 0.5, 0.075], [-0.14, 0.45, 0.02]], 0.011), 0x7f5432); for (const x of [-1, 1]) b.them("khan", hop(0.06, 0.4, 0.01), 0xa9e6c6, { p: [x * 0.09, 0.55, -0.16], r: [0.22, 0, x * 0.16] }); }],
    thich: [{ a: 0x2b2738, a2: 0x7a3fd0, dai: 0xc43a5a, q: 0x24202f, g: 0x191722, tay: "gon", bao: 0x5a5468, vay: 0.3, xoe: 0.165, ung: 0.13, che: 1, gang: 0x3a354a, day: 0xc43a5a }, (b) => { b.them("dau", cau(DR + 0.013, 22, 9, 0, PI * 2, 1.72, 0.95), 0x2b2738, { p: [0, DY, 0] }); b.them("torso", vong(0.088, 0.036, 18), 0xc43a5a, { p: [0, 0.79, 0], r: [PI / 2 + 0.12, 0, 0] }); for (const x of [-1, 1]) b.them("khan", hop(0.075, 0.44, 0.012), 0xc43a5a, { p: [x * 0.05, 0.57, -0.16], r: [0.34, 0, x * 0.14] }); b.them("dau", hop(0.15, 0.058, 0.02), 0xaeb6c6, { p: [0, DY + 0.105, DR - 0.002], r: [-0.42, 0, 0] }); for (const [x, c] of [[1, "chanT"], [-1, "chanP"]]) b.them(c, vong(0.056, 0.013), 0x5a5468, { p: [x * 0.072, 0.34, 0], r: [PI / 2, 0, 0] }); }],
    hiep: [{ a: 0xb9c6d8, a2: 0xe2b04a, dai: 0xb0322c, q: 0x5a6478, g: 0x8a97ac, tay: "gon", bao: 0xd3dcea, vay: 0, ung: 0.14, gang: 0x8a97ac, kinDau: 1, kieuToc: "", co: 0 }, (b) => { giapVai(b, 0xe3eaf4, 0xe2b04a, 1.12); vay2(b, 0xd3dcea, 0xb0322c); b.them("torso", cau(0.128, 18, 12), 0xdfe7f2, { p: [0, 0.655, 0.018], s: [1.02, 0.82, 0.86] }); b.them("torso", hop(0.026, 0.13, 0.02), 0xe2b04a, { p: [0, 0.655, 0.126] }); b.them("torso", hop(0.085, 0.026, 0.02), 0xe2b04a, { p: [0, 0.675, 0.126] }); b.them("dau", cau(DR + 0.03, 24, 14, 0, PI * 2, 0, 1.62), 0xd3dcea, { p: [0, DY + 0.01, -0.012], r: [-0.42, 0, 0] }); b.them("dau", vong(DR + 0.028, 0.016, 26), 0xe2b04a, { p: [0, DY - 0.002, -0.012], r: [PI / 2 - 0.42, 0, 0] }); for (const x of [-1, 1]) b.them("dau", cau(0.07, 10, 8), 0xc2cede, { p: [x * (DR - 0.005), DY - 0.075, 0.02], s: [0.45, 1.25, 1] }); for (let i = 0; i < 6; i++) b.them("dau", cau(0.05, 9, 7), 0xd8342c, { p: [0, DY + 0.27 - i * i * 0.011, 0.07 - i * 0.07], s: [0.55, 1.1, 1.2] }); }],
    phap: [{ a: 0x5a3fae, a2: 0xffcf5a, dai: 0xffcf5a, q: 0x33265f, g: 0x3a2a55, non: 1, xoe: 0.225, vay: 0.08, day: 0xffcf5a }, (b) => { nonRong(b, 0x4b3296, 0.37, 0.34, 0xffcf5a); b.them("dau", new T.OctahedronGeometry(0.036), 0xff8a3f, { p: [0, DY + 0.155, DR + 0.012] }); b.them("dau", cau(0.036, 9, 7), 0xffcf5a, { p: [0, DY + 0.475, -0.085] }); for (const [x, y, z] of [[0.09, 0.25, 0.165], [-0.11, 0.2, 0.17], [0.0, 0.15, 0.2], [0.17, 0.17, 0.08]]) b.them(vat(0.46, 0.08), new T.OctahedronGeometry(0.02), 0xffe9a8, { p: [x, y, z], s: [1, 1, 0.4] }); b.them("torso", xoay([[0.19, 0.64], [0.13, 0.75], [0.07, 0.79]], 18), 0x6d50c8, { s: [1, 1, 0.9] }); b.them("torso", new T.OctahedronGeometry(0.03), 0xff8a3f, { p: [0, 0.735, 0.13] }); }],
    cung: [{ a: 0x4f8f4a, a2: 0xe7d6a0, dai: 0x7a4a2a, q: 0xb98f62, g: 0x6b4226, tay: "gon", bao: 0x7a4a2a, vay: 0.29, xoe: 0.18, ung: 0.14, day: 0x4f8f4a }, (b) => { b.them("dau", xoay([[0.245, 0], [0.235, 0.05], [0.15, 0.13], [0.01, 0.165]].reverse(), 20), 0x3f7a3c, { p: [0, DY + 0.105, -0.025], r: [-0.22, 0, 0] }); b.them("dau", tru(0.26, 0.29, 0.022, 22), 0x35692f, { p: [0, DY + 0.105, -0.02], r: [-0.22, 0, 0] }); b.them("dau", cau(0.05, 9, 8), 0xf4f0e2, { p: [0.21, DY + 0.24, -0.08], r: [0.5, 0, -0.35], s: [0.3, 2.9, 0.9] }); b.them("torso", tru(0.05, 0.042, 0.3, 12), 0x7a4a2a, { p: [0.04, 0.64, -0.155], r: [0.1, 0, -0.42] }); for (const [x, z] of [[0, 0], [0.03, -0.02], [-0.025, 0.015]]) { b.them("torso", tru(0.006, 0.006, 0.12, 5), 0xe7d6a0, { p: [0.115 + x, 0.835, -0.165 + z], r: [0.1, 0, -0.42] }); b.them("torso", non(0.018, 0.05, 4), 0xe0483a, { p: [0.134 + x, 0.88, -0.168 + z], r: [0.1, 0, -0.42] }); } b.them("torso", ong([[0.11, 0.76, 0], [0.03, 0.68, 0.118], [-0.09, 0.54, 0.09], [-0.12, 0.5, 0]], 0.013), 0x7a4a2a); }],
    cuong: [{ a: 0x8c3a26, a2: 0x3a2620, dai: 0x3a2620, q: 0x5a3a2a, g: 0x4a3226, tay: "tran", vaiTran: 1, bao: 0x6b4226, vay: 0.3, xoe: 0.185, ung: 0.13, co: 0, day: 0xe2b04a }, (b, m) => { for (let i = 0; i < 13; i++) { const g = (i / 13) * PI * 2; b.them("torso", non(0.062, 0.13, 6), i % 2 ? 0xe8d9bd : 0xcdb68e, { p: [Math.sin(g) * 0.135, 0.765, Math.cos(g) * 0.105], r: [Math.cos(g) * 1.95, 0, -Math.sin(g) * 1.95] }); } b.them("torso", cau(0.1, 14, 10), m.da, { p: [0, 0.655, 0.05], s: [0.72, 0.9, 0.72] }); b.them("dau", vong(DR + 0.008, 0.022, 26), 0x6b4226, { p: [0, DY + 0.09, 0], r: [PI / 2 - 0.08, 0, 0] }); for (const x of [-1, 1]) { b.them("dau", ong([[x * 0.2, DY + 0.12, 0.01], [x * 0.3, DY + 0.15, 0.02], [x * 0.345, DY + 0.24, 0.03], [x * 0.32, DY + 0.33, 0.04]], 0.026, 9), 0xf2e6c8); b.them("dau", vong(0.03, 0.013), 0xe2b04a, { p: [x * 0.225, DY + 0.122, 0.01], r: [0, PI / 2, 0] }); } b.them("hong", cau(0.045, 10, 8), 0xf2e6c8, { p: [0, 0.485, 0.118], s: [1, 0.95, 0.5] }); }],
    giao: [{ a: 0xb5362a, a2: 0xf0c04e, dai: 0x2f3550, q: 0x3a3f5c, g: 0x2a2d42, tay: "gon", bao: 0xf0c04e, vay: 0.24, xoe: 0.175, ung: 0.13, kinDau: 1, kieuToc: "", co: 0 }, (b) => { giapVai(b, 0xf0c04e, 0xb5362a, 1.05); canhVay(b, 0xf0c04e, 4); vay2(b, 0xf0c04e, 0xd24a36); b.them("torso", tru(0.05, 0.05, 0.02, 18), 0xffe9a8, { p: [0, 0.66, 0.118], r: [PI / 2, 0, 0] }); b.them("dau", xoay([[DR + 0.034, -0.03], [DR + 0.03, 0.06], [0.15, 0.19], [0.03, 0.265], [0.012, 0.32], [0.001, 0.33]].reverse(), 22), 0xf0c04e, { p: [0, DY + 0.045, -0.012], r: [-0.2, 0, 0] }); b.them("dau", xoay([[DR + 0.07, -0.05], [DR + 0.036, 0.0]].reverse(), 22), 0xb5362a, { p: [0, DY + 0.045, -0.012], r: [-0.2, 0, 0] }); b.them("duoi", cau(0.055, 10, 8), 0xd8342c, { p: [0, DY + 0.35, -0.09], s: [1, 1.1, 1] }); for (const x of [-1, 0, 1]) b.them("duoi", nang(0.022, 0.17), 0xd8342c, { p: [x * 0.028, DY + 0.25, -0.16], r: [0.5, 0, x * 0.18] }); for (const x of [-1, 1]) b.them("dau", hop(0.02, 0.15, 0.13), 0xb5362a, { p: [x * (DR + 0.012), DY - 0.07, -0.02], r: [0, 0, x * 0.1] }); }],
    // Thời trang của Bắc Nam Truyền Kỳ
    longbao: [{ a: 0xf2b92a, a2: 0xc4302a, dai: 0xc4302a, q: 0xfff0c8, g: 0x8c2f22, vay: 0.06, xoe: 0.24, non: 1 }, (b) => { b.them("dau", tru(0.15, 0.17, 0.13, 18), 0x2b2834, { p: [0, DY + 0.24, -0.02] }); b.them("dau", hop(0.32, 0.02, 0.48), 0xf2b92a, { p: [0, DY + 0.315, 0] }); for (const x of [-0.12, -0.04, 0.04, 0.12]) b.them("dau", nang(0.009, 0.1), 0xff5a4a, { p: [x, DY + 0.25, 0.235] }); b.them("torso", vong(0.05, 0.014, 18), 0xc4302a, { p: [0, 0.62, 0.112] }); b.them("torso", new T.OctahedronGeometry(0.026), 0xfff0a0, { p: [0, 0.62, 0.118] }); for (const x of [-1, 1]) b.them(x > 0 ? "vaiT" : "vaiP", cau(0.07, 12, 7, 0, PI * 2, 0, 1.3), 0xc4302a, { p: [x * 0.145, 0.72, 0], r: [0, 0, -x * 0.45] }); }],
    phuongbao: [{ a: 0xc4302a, a2: 0xffd75a, dai: 0xffd75a, q: 0xffffff, g: 0xffd75a, vay: 0.05, xoe: 0.26, day: 0xffd75a }, (b) => { b.them("dau", vong(DR + 0.01, 0.018, 26), 0xffd23f, { p: [0, DY + 0.12, 0], r: [PI / 2 - 0.12, 0, 0] }); for (let i = -2; i <= 2; i++) b.them("dau", non(0.03, 0.2 - Math.abs(i) * 0.03, 6), i ? 0xffd23f : 0xff5a4a, { p: [i * 0.07, DY + 0.24 - Math.abs(i) * 0.02, 0.17 - Math.abs(i) * 0.02], r: [0.1, 0, -i * 0.22] }); for (const x of [-1, 1]) { b.them("dau", nang(0.008, 0.13), 0xffd23f, { p: [x * 0.235, DY - 0.02, 0.05] }); for (const k of [0, 1]) b.them("khan", hop(0.06, 0.46, 0.01), k ? 0xffd75a : 0xe8604a, { p: [x * (0.06 + k * 0.075), 0.54, -0.17 - k * 0.01], r: [0.24, 0, x * (0.12 + k * 0.16)] }); } }],
    aodai: [{ a: 0xffffff, a2: 0xf58fb5, dai: 0, q: 0xfff4f8, g: 0xf58fb5, tay: "gon", vay: 0.08, xoe: 0.165, ung: 0.1, non: 1, co: 0 }, (b) => { b.them("torso", vong(0.066, 0.02, 16), 0xf58fb5, { p: [0, 0.785, -0.004], r: [PI / 2 + 0.1, 0, 0] }); b.them("dau", vong(DR + 0.03, 0.05, 26), 0xf58fb5, { p: [0, DY + 0.13, -0.03], r: [PI / 2 - 0.35, 0, 0] }); for (const [x, y] of [[0.05, 0.62], [-0.03, 0.55], [0.04, 0.47]]) for (let i = 0; i < 5; i++) { const g = i * 1.257; b.them("torso", cau(0.013, 7, 5), 0xf58fb5, { p: [x + Math.cos(g) * 0.017, y + Math.sin(g) * 0.017, 0.106] }); } }],
    holy: [{ a: 0xfdf3ea, a2: 0xff7a3a, dai: 0xff7a3a, q: 0xffffff, g: 0xc2502a, vay: 0.1, xoe: 0.22, day: 0xff7a3a }, (b) => { for (const x of [-1, 1]) { b.them("dau", non(0.075, 0.2, 4), 0xff8a4a, { p: [x * 0.15, DY + 0.27, 0], r: [0, PI / 4, -x * 0.25], s: [1, 1, 0.6] }); b.them("dau", non(0.042, 0.13, 4), 0xffe6d8, { p: [x * 0.148, DY + 0.255, 0.03], r: [0, PI / 4, -x * 0.25], s: [1, 1, 0.5] }); } for (const [x, k] of [[-0.5, 0.9], [0, 1.1], [0.5, 0.9]]) { b.them("hong", nang(0.055 * k, 0.24 * k), 0xff8a4a, { p: [x * 0.36, 0.5, -0.27], r: [-0.75, 0, -x * 1.1] }); b.them("hong", cau(0.06 * k, 9, 7), 0xffffff, { p: [x * 0.6, 0.64, -0.41], s: [1, 1.2, 1] }); } }],
    tuhiep: [{ a: 0x6b3fae, a2: 0xe8dcff, dai: 0x2b2440, q: 0x2b2440, g: 0x241d36, tay: "gon", bao: 0x2b2440, vay: 0.16, xoe: 0.19, ung: 0.13, day: 0x6b3fae }, (b) => { nonRong(b, 0x2b2440, 0.4, 0.2, 0x8a5ad0); for (const x of [-1, 1]) b.them("khan", hop(0.08, 0.44, 0.012), 0x8a5ad0, { p: [x * 0.06, 0.55, -0.17], r: [0.3, 0, x * 0.14] }); b.them("torso", vong(0.09, 0.034, 18), 0x8a5ad0, { p: [0, 0.775, -0.005], r: [PI / 2 + 0.1, 0, 0] }); }],
    // Dân thường và nhân vật cốt truyện
    lao: [{ a: 0x3a4f7a, a2: 0xe7dcc0, dai: 0x24324f, q: 0xf4efe2, g: 0x2b2a33, vay: 0.1, xoe: 0.21, non: 1, kieuToc: "ngan" }, (b) => { for (let i = 0; i < 4; i++) b.them("dau", vong(DR - 0.012 + i * 0.006, 0.026, 26), i % 2 ? 0x2b3a60 : 0x33466f, { p: [0, DY + 0.1 + i * 0.033, -0.012 - i * 0.006], r: [PI / 2 + 0.16, 0, 0] }); b.them("dau", cau(DR - 0.02, 18, 8, 0, PI * 2, 0, 1.2), 0x24324f, { p: [0, DY + 0.05, -0.02] }); }], // khăn đóng áo the
    nong: [{ a: 0x8a5a3c, a2: 0x6b4329, dai: 0, q: 0x3a302c, g: 0x8a6a4a, tay: "gon", vay: 0.34, xoe: 0.15, non: 1, kieuToc: "ngan" }, (b) => { b.them("dau", non(0.42, 0.27, 24), 0xf0dfae, { p: [0, DY + 0.245, -0.02], r: [-0.12, 0, 0] }); for (const r of [0.4, 0.29, 0.17]) b.them("dau", vong(r, 0.006, 26), 0xcfb87c, { p: [0, DY + 0.245 + 0.135 - r * 0.643 + 0.008, -0.02 + (0.4 - r) * 0.0], r: [PI / 2 - 0.12, 0, 0] }); for (const x of [-1, 1]) b.them("dau", ong([[x * 0.2, DY + 0.14, 0.04], [x * 0.215, DY - 0.08, 0.06], [x * 0.05, DY - 0.215, 0.11]], 0.008), 0xc43a5a); }], // nón lá áo nâu
    baba: [{ a: 0x7b5bd0, a2: 0xe8dcff, dai: 0, q: 0x24222c, g: 0x6b4a35, vay: 0.32, xoe: 0.16 }, (b) => { for (let i = 0; i < 4; i++) b.them("torso", cau(0.012, 7, 5), 0xffffff, { p: [0, 0.7 - i * 0.055, 0.112 - i * 0.004] }); }],
    tiem: [{ a: 0xe05a7a, a2: 0xffe4b0, dai: 0xffe4b0, q: 0xffffff, g: 0xc24a68, vay: 0.09, xoe: 0.23, day: 0xffd23f }, (b) => { for (const x of [-1, 1]) b.them("khan", hop(0.05, 0.36, 0.01), 0xffc2d2, { p: [x * 0.1, 0.56, -0.16], r: [0.24, 0, x * 0.2] }); b.them("dau", cau(0.04, 10, 8), 0xffd23f, { p: [-0.16, DY + 0.17, 0.09] }); }],
    thuySi: [{ a: 0xf4f7fb, a2: 0x2f6fc0, dai: 0x2f6fc0, q: 0x2c4a7a, g: 0x23324f, tay: "gon", vay: 0, non: 1 }, (b) => { b.them("dau", xoay([[0.235, 0], [0.245, 0.08], [0.22, 0.12], [0.001, 0.135]].reverse(), 20), 0xffffff, { p: [0, DY + 0.12, -0.02], r: [-0.15, 0, 0] }); b.them("dau", tru(0.238, 0.238, 0.045, 20), 0x2f6fc0, { p: [0, DY + 0.142, -0.022], r: [-0.15, 0, 0] }); canhVay(b, 0x2f6fc0, 3, 0.68); }],
    aoLong: [{ a: 0x6f8fb5, a2: 0xf6f8fc, dai: 0x4a3226, q: 0x4f5f7a, g: 0x5a4030, tay: "gon", vay: 0.26, xoe: 0.2, ung: 0.14 }, (b) => { for (let i = 0; i < 12; i++) { const g = (i / 12) * PI * 2; b.them("torso", cau(0.05, 8, 6), 0xf6f8fc, { p: [Math.sin(g) * 0.115, 0.785, Math.cos(g) * 0.092] }); } for (const [x, k] of [[1, "khuyuT"], [-1, "khuyuP"]]) b.them(k, vong(0.042, 0.022), 0xf6f8fc, { p: [x * 0.153, 0.465, 0], r: [PI / 2, 0, 0] }); b.them("dau", cau(DR + 0.034, 20, 10, 0, PI * 2, 0, 1.45), 0xdfe6f0, { p: [0, DY + 0.02, -0.02], r: [-0.5, 0, 0] }); }],
    tien: [{ a: 0xbfe8ff, a2: 0xffffff, dai: 0xffd75a, q: 0xffffff, g: 0x7fb8e0, vay: 0.06, xoe: 0.25, day: 0xffd75a }, (b) => { b.them("khan", new T.TorusGeometry(0.27, 0.018, 6, 22, 3.6), 0xffffff, { p: [0, 0.72, -0.13], r: [0.2, 0, -0.23] }); b.them("dau", new T.OctahedronGeometry(0.034), 0x5fd0ff, { p: [0, DY + 0.1, DR + 0.02] }); for (const x of [-1, 1]) b.them("khan", hop(0.05, 0.46, 0.01), 0xffffff, { p: [x * 0.12, 0.52, -0.16], r: [0.26, 0, x * 0.22] }); }],
    // Đấu sĩ của Linh Thú Phiêu Lưu
    dauSi: [{ a: 0xe8433a, a2: 0xffffff, dai: 0x2f3550, q: 0x3f4f7a, g: 0xf4f4f6, tay: "gon", bao: 0xffffff, vay: 0, non: 1, ung: 0.06 }, (b, m, o) => { muLuoi(b, o.a, 0xffffff); baLo(b, 0xffc53a, 0x7a4a2a); khoaKeo(b); }],
    dauSi2: [{ a: 0x2f9e8f, a2: 0xffe28a, dai: 0x24324f, q: 0x5a4632, g: 0xd9573f, tay: "gon", vay: 0, dui: 1, ung: 0.07 }, (b) => { b.them("dau", vong(DR + 0.008, 0.02, 26), 0xffe28a, { p: [0, DY + 0.09, 0], r: [PI / 2 - 0.08, 0, 0] }); baLo(b, 0x7a5ad0, 0x4a3790); khoaKeo(b); }],
    dauSi3: [{ a: 0x4a86e8, a2: 0xffffff, dai: 0xffffff, q: 0xf2f4fa, g: 0x35507e, tay: "gon", bao: 0xffffff, vay: 0.33, xoe: 0.19, dui: 1, ung: 0.12, non: 1 }, (b) => { b.them("dau", xoay([[0.235, 0], [0.25, 0.04], [0.2, 0.13], [0.001, 0.16]].reverse(), 20), 0xffffff, { p: [0, DY + 0.105, -0.03], r: [-0.3, 0, 0] }); b.them("dau", cau(0.036, 10, 8), 0x4a86e8, { p: [0, DY + 0.26, -0.075] }); baLo(b, 0xff8fb0, 0xc25a7a); }],
    giaoSu: [{ a: 0xffffff, a2: 0xdfe6ee, dai: 0, q: 0x5a4a3a, g: 0x4a3226, tay: "gon", vay: 0.17, xoe: 0.18 }, (b) => { kinh(b); b.them("torso", non(0.035, 0.15, 5), 0xc43a3a, { p: [0, 0.68, 0.112], r: [PI, 0, 0], s: [1, 1, 0.4] }); }],
    thuLinh: [{ a: 0x2f3550, a2: 0xf0c04e, dai: 0xf0c04e, q: 0x24283c, g: 0x1f2233, tay: "gon", bao: 0xf0c04e, vay: 0.14, xoe: 0.2, ung: 0.14 }, (b) => { giapVai(b, 0xf0c04e, 0x2f3550, 0.85); b.them("khan", xoay([[0.12, 0.02], [0.19, -0.2], [0.27, -0.58]].reverse(), 14), 0xc43a3a, { p: [0, 0.77, -0.06], s: [1, 1, 0.42] }); b.them("torso", vong(0.085, 0.026, 18), 0xc43a3a, { p: [0, 0.785, 0], r: [PI / 2 + 0.1, 0, 0] }); khoaKeo(b); }],
  };
  function muLuoi(b, m1, m2) { b.them("dau", cau(DR + 0.032, 22, 9, 0, PI * 2, 0, 1.25), m1, { p: [0, DY + 0.035, -0.012], r: [-0.18, 0, 0] }); b.them("dau", cau(DR + 0.036, 14, 9, PI * 0.32, PI * 0.36, 0.25, 0.95), m2, { p: [0, DY + 0.035, -0.012], r: [-0.18, 0, 0] }); b.them("dau", tru(0.17, 0.18, 0.02, 20), nhat(m1, -0.18), { p: [0, DY + 0.105, DR * 0.82], r: [0.12, 0, 0], s: [1, 1, 0.95] }); b.them("dau", cau(0.022, 8, 6), m2, { p: [0, DY + DR + 0.065, -0.05] }); }
  function baLo(b, m1, m2) { b.them("torso", cau(0.13, 16, 12), m1, { p: [0, 0.635, -0.165], s: [0.95, 1.15, 0.66] }); b.them("torso", cau(0.085, 12, 9), m2, { p: [0, 0.585, -0.232], s: [0.95, 0.8, 0.45] }); for (const x of [-1, 1]) b.them("torso", ong([[x * 0.085, 0.765, -0.09], [x * 0.09, 0.765, 0.06], [x * 0.095, 0.66, 0.108], [x * 0.1, 0.56, 0.06]], 0.016), m2); }
  const khoaKeo = (b) => b.them("torso", hop(0.012, 0.2, 0.012), 0xe8ecf2, { p: [0, 0.65, 0.114], r: [0.08, 0, 0] });
  const kinh = (b) => { for (const x of [-1, 1]) b.them("dau", vong(0.058, 0.009, 20), 0x2b2a33, { p: [x * 0.088, DY - 0.01, DR - 0.012], r: [0, x * 0.4, 0] }); b.them("dau", nang(0.007, 0.05), 0x2b2a33, { p: [0, DY, DR + 0.012], r: [0, 0, PI / 2] }); };

  // ---------- Dựng lưới, nhớ lại để người sau dùng chung ----------
  const KHO = new Map();
  function luoi(ten, ao, mau) { // mau: đổi vài màu của bộ, ví dụ { a: màu áo, a2: màu viền }
    const k = ten + "|" + ao + "|" + JSON.stringify(mau || 0); if (KHO.has(k)) return KHO.get(k); const m = MAT[ten] || MAT.mini_male_c, [o0, rieng] = AO[ao] || AO.dauSi, o = { ...o0, ...mau }, b = gom();
    than(b, m, o); dau(b, m, o); rieng?.(b, m, o); const r = { hinh: b.xong(), mat: veMat(ten, m, o.che) }; KHO.set(k, r); return r;
  }
  const HINH_MAT = cau(DR + 0.0035, 20, 14, PI * 0.2, PI * 0.6, 0.98, 1.2).scale(1, 0.97, 0.96); if (THAT) { const p = HINH_MAT.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.y += 1; cam(v); p.setX(i, v.x); } HINH_MAT.computeVertexNormals(); }

  // ---------- Động tác: mỗi tư thế là góc xoay của các xương, tính theo thời gian ----------
  // Trả về { xương: [x, y, z] } và y: người nhấc lên bao nhiêu. u: 0..1 trong đòn, t: giây.
  const S = Math.sin, C = Math.cos, doan = (u, a, b) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
  const DUNG = (t) => ({ y: S(t * 2.1) * 0.004, torso: [S(t * 2.1) * 0.02, 0, 0], dau: [S(t * 2.1 + 0.6) * -0.02, S(t * 0.55) * 0.12, 0], vaiT: [0.04, 0, 0.17 + S(t * 2.1) * 0.02], vaiP: [0.04, 0, -0.17 - S(t * 2.1) * 0.02], khuyuT: [-0.32, 0, 0], khuyuP: [-0.42, 0, 0], chanT: [0, 0, 0.05], chanP: [0, 0, -0.05] });
  // Tung đòn theo vũ khí: lấy đà tới 0,32, ra đòn tới 0,5, thu về tới 1.
  const DON = {
    chem: (u) => { const a = doan(u, 0, 0.32), b = doan(u, 0.32, 0.5), c = 1 - doan(u, 0.62, 1), l = a * (1 - b) * c, d = b * c; return { vk: [l * -0.75 + d * 1.95, 1 - l - d], y: d * 0.02, torso: [l * -0.2 + d * 0.34, l * -0.7 + d * 0.75, 0], vaiP: [l * -2.9 + d * -0.75, 0, l * -0.4 + d * 0.5], khuyuP: [l * -0.9 + d * -0.1, 0, 0], vaiT: [d * 0.9 - l * 0.6, 0, 0.35], khuyuT: [-0.7, 0, 0], chanT: [d * -0.75, 0, 0.05], goiT: [d * 0.5, 0, 0], chanP: [d * 0.6, 0, -0.05], goiP: [d * 0.35, 0, 0] }; },
    dam: (u) => { const a = doan(u, 0, 0.32), b = doan(u, 0.32, 0.46), c = 1 - doan(u, 0.62, 1), l = a * (1 - b) * c, d = b * c; return { vk: [(l + d) * 1.56, 1 - l - d], torso: [d * 0.3, l * -0.95 + d * 0.65, 0], vaiP: [l * 0.75 + d * -1.45, 0, -0.2], khuyuP: [l * -1.7 + d * -0.08, 0, 0], vaiT: [l * -1.2 + d * 0.6, 0, 0.25], khuyuT: [-0.6, 0, 0], chanT: [d * -0.95, 0, 0.05], goiT: [d * 0.75, 0, 0], chanP: [d * 0.7, 0, -0.05], goiP: [d * 0.15, 0, 0] }; },
    ban: (u) => { const a = doan(u, 0, 0.3), b = doan(u, 0.42, 0.5), c = 1 - doan(u, 0.7, 1), k = a * c; return { torso: [0, k * -0.85, 0], dau: [0, k * 0.8, 0], vaiT: [k * -1.55, 0, 0.12 + k * 0.7], khuyuT: [k * -0.05 - 0.2 * (1 - k), 0, 0], vaiP: [k * -1.45, 0, k * -0.75], khuyuP: [k * (-2.1 + b * 0.7), 0, 0], chanT: [k * -0.25, 0, 0.12], chanP: [k * 0.25, 0, -0.12] }; },
    phep: (u) => { const a = doan(u, 0, 0.35), b = doan(u, 0.35, 0.5), c = 1 - doan(u, 0.65, 1), l = a * (1 - b) * c, d = b * c; return { vk: [d * 0.75, 1 - l - d], y: l * 0.09, torso: [l * -0.22 + d * 0.28, 0, 0], dau: [l * -0.2, 0, 0], vaiP: [l * -2.75 + d * -1.45, 0, -0.18], khuyuP: [l * -0.35 + d * -0.1, 0, 0], vaiT: [l * -2.4 + d * -1.35, 0, 0.3], khuyuT: [l * -0.5 + d * -0.15, 0, 0], chanT: [l * -0.35, 0, 0.08], goiT: [l * 0.7, 0, 0], chanP: [l * 0.15, 0, -0.05] }; },
    xoay: (u) => { const k = doan(u, 0.15, 0.62), c = S(Math.min(1, u) * PI); return { vk: [c * 1.5, 1 - c], quay: k * PI * 2, y: c * 0.08, torso: [c * 0.15, 0, 0], vaiP: [c * -1.4, 0, c * -0.7], khuyuP: [c * -0.3, 0, 0], vaiT: [c * -1.2, 0, c * 0.8], khuyuT: [c * -0.6, 0, 0], chanT: [c * -0.5, 0, 0.1], goiT: [c * 0.9, 0, 0] }; },
  };
  const NHAY = (u) => { const l = S(Math.min(1, u / 0.6) * PI) * (u < 0.6 ? 1 : 0), a = doan(u, 0, 0.35) * (1 - doan(u, 0.4, 0.56)), d = doan(u, 0.4, 0.56) * (1 - doan(u, 0.72, 1)); return { y: l * 0.42 - d * 0.1, torso: [a * -0.35 + d * 0.6, 0, 0], vaiP: [a * -3 + d * -0.5, 0, -0.1], vaiT: [a * -2.8 + d * -0.4, 0, 0.1], khuyuP: [a * -0.7, 0, 0], khuyuT: [a * -0.8, 0, 0], chanT: [a * -1.1 + d * -1, 0, 0.1], goiT: [a * 1.6 + d * 1.2, 0, 0], chanP: [a * 0.5 + d * 0.5, 0, -0.1], goiP: [a * 1.2 + d * 0.9, 0, 0] }; };
  const TU = {
    dung: { dai: 1, f: (u, t) => DUNG(t) },
    di: { dai: 0.72, f: (u) => { const a = u * PI * 2, s = S(a); return { y: Math.abs(C(a)) * 0.018, torso: [0.05, s * -0.08, 0], vaiT: [s * 0.5, 0, 0.14], vaiP: [s * -0.5, 0, -0.14], khuyuT: [-0.35, 0, 0], khuyuP: [-0.35, 0, 0], chanT: [s * -0.55, 0, 0.02], chanP: [s * 0.55, 0, -0.02], goiT: [Math.max(0, C(a)) * 0.75, 0, 0], goiP: [Math.max(0, -C(a)) * 0.75, 0, 0] }; } },
    chay: { dai: 0.5, f: (u) => { const a = u * PI * 2, s = S(a); return { y: Math.abs(C(a)) * 0.05, torso: [0.24, s * -0.18, 0], dau: [-0.16, 0, 0], vaiT: [s * 0.95 + 0.1, 0, 0.2], vaiP: [s * -0.95 + 0.1, 0, -0.2], khuyuT: [-1.25, 0, 0], khuyuP: [-1.25, 0, 0], chanT: [s * -0.95 - 0.12, 0, 0.02], chanP: [s * 0.95 - 0.12, 0, -0.02], goiT: [0.25 + Math.max(0, C(a)) * 1.25, 0, 0], goiP: [0.25 + Math.max(0, -C(a)) * 1.25, 0, 0] }; } },
    danh: { dai: 0.62, f: (u, t, o) => (DON[o.kieuDon] || DON.chem)(u) }, danh2: { dai: 0.85, f: (u, t, o) => (o.kieuDon === "ban" || o.kieuDon === "phep" ? DON[o.kieuDon](u) : NHAY(u)) },
    nem: { dai: 0.62, f: (u) => DON.chem(u) }, ban: { dai: 0.6, f: (u) => DON.ban(u) }, cam: { dai: 1, f: (u, t) => ({ ...DUNG(t), vaiP: [-1.2, 0, -0.1], khuyuP: [-0.5, 0, 0] }) }, om: { dai: 1, f: (u, t) => ({ ...DUNG(t), vaiT: [-1, 0, -0.1], vaiP: [-1, 0, 0.1], khuyuT: [-1, 0, 0], khuyuP: [-1, 0, 0] }) },
    dau: { dai: 0.42, f: (u) => { const k = S(Math.min(1, u * 1.1) * PI); return { torso: [k * -0.5, k * 0.25, 0], dau: [k * -0.35, 0, 0], vaiT: [k * -0.9, 0, 0.25 + k * 0.7], vaiP: [k * -0.7, 0, -0.25 - k * 0.7], khuyuT: [-0.6, 0, 0], khuyuP: [-0.6, 0, 0], chanT: [k * 0.35, 0, 0.05], chanP: [k * -0.35, 0, -0.05], goiP: [k * 0.4, 0, 0] }; } },
    chet: { dai: 0.95, f: (u) => { const k = doan(u, 0.05, 0.75), n = u > 0.75 ? S((u - 0.75) * 12.5) * 0.03 * (1 - u) * 4 : 0; return { nga: -k * 1.48, y: S(Math.min(1, u * 1.5) * PI) * 0.1 + k * 0.12 + n, torso: [-0.1 * k, 0, 0], dau: [0.25 * k, 0.3 * k, 0], vaiT: [-0.5 * k, 0, 0.3 + k * 1.0], vaiP: [-0.4 * k, 0, -0.3 - k * 0.8], khuyuT: [-0.4, 0, 0], khuyuP: [-0.5, 0, 0], chanT: [-0.25 * k, 0, 0.15 * k], chanP: [0.05, 0, -0.18 * k], goiT: [0.6 * k, 0, 0] }; } },
    vui: { dai: 0.8, f: (u) => { const k = Math.abs(S(u * PI * 2)), a = S(u * PI * 4); return { y: k * 0.16, torso: [-0.08, 0, 0], dau: [-0.15, 0, a * 0.08], vaiT: [0, 0, 2.5 + a * 0.2], vaiP: [0, 0, -2.5 - a * 0.2], khuyuT: [0, 0, 0.25], khuyuP: [0, 0, -0.25], chanT: [k * -0.35, 0, 0.12], chanP: [k * -0.2, 0, -0.12], goiT: [k * 0.8, 0, 0], goiP: [k * 0.6, 0, 0] }; } },
    bay: { dai: 1, f: (u, t) => ({ torso: [0.5, 0, 0], dau: [-0.35, 0, 0], vaiT: [0.95, 0, 0.55 + S(t * 9) * 0.05], vaiP: [0.95, 0, -0.55 - S(t * 9) * 0.05], khuyuT: [-0.15, 0, 0], khuyuP: [-0.15, 0, 0], chanT: [0.45, 0, 0.04], goiT: [0.35, 0, 0], chanP: [-0.95, 0, -0.04], goiP: [1.5, 0, 0] }) }, // khinh công
    nhay: { dai: 0.8, f: (u) => NHAY(u) }, ngoi: { dai: 1, f: (u, t) => ({ y: S(t * 3) * 0.006, torso: [0.06, 0, 0], dau: [-0.03, S(t * 0.6) * 0.1, 0], vaiT: [-0.75, 0, 0.12], vaiP: [-0.75, 0, -0.12], khuyuT: [-0.6, 0, 0], khuyuP: [-0.6, 0, 0], chanT: [-1.25, 0, 0.5], chanP: [-1.25, 0, -0.5], goiT: [1.35, 0, 0], goiP: [1.35, 0, 0] }) },
  };
  // Mỗi loại vũ khí: cách tung đòn, và góc cầm lúc thường (0 là dựng đứng, PI/2 là chĩa thẳng ra trước).
  const VK = { kiem: ["chem", 2], kiemkhien: ["chem", 1.9], riu: ["chem", 1.1], dao: ["chem", 1.8], gay: ["xoay", 0.05], giao: ["dam", 0.05], truong: ["phep", 0.08], phattran: ["phep", 0.5], quat: ["phep", 0.45], cung: ["ban", 0] };

  // Tạo một người, cùng cách dùng với MoHinh.tao: { g, choi, buoc, xuong, co, bo }. ao: tên y phục trong AO, mau: đổi màu áo.
  function tao(ten, { cao = 1.25, ao = "dauSi", mau = null } = {}) {
    let { hinh, mat } = luoi(ten, ao, mau); const g = new T.Group(), than = new T.Group(), xg = {}, ds = XUONG.map(([t, cha, x, y, z]) => { const b = new T.Bone(); b.name = t; b.position.copy(GAN[SO[t]]); if (THAT && t === "dau") b.scale.setScalar(NHO); if (cha) xg[cha].add(b); return (xg[t] = b); });
    than.scale.setScalar(cao / 1.25); than.add(xg.goc); g.add(than); than.updateMatrixWorld(true); const bo = new T.Skeleton(ds), luoi1 = new T.SkinnedMesh(hinh, VL), luoi2 = new T.SkinnedMesh(hinh, VL_VIEN), m = new T.Mesh(HINH_MAT, mat[0]); luoi1.castShadow = true;
    luoi2.visible = !api.nhe && !THAT; for (const l of [luoi1, luoi2]) { l.frustumCulled = false; than.add(l); l.bind(bo, new T.Matrix4()); } m.position.y = DY - 0.78; m.renderOrder = 2; xg.dau.add(m);
    let dang = TU.dung, ten0 = "dung", u = 0, t = Math.random() * 9, toc = 1, lap = true, het = null, nhanh = 1, chop = 1 + Math.random() * 3, lac = 0, yCu = 0; const nay = {}; for (const x of ds) nay[x.name] = [0, 0, 0]; let y = 0, nga = 0;
    const o = {
      g, than, cao, ten, nguoi: true, kieuDon: "chem", vk: null, mat: m,
      cam(vk) { this.vk = vk; this.kieuDon = VK[vk]?.[0] || "chem"; }, // cầm loại vũ khí này
      mac(ao, mau) { const x = luoi(ten, ao, mau); luoi1.geometry = luoi2.geometry = x.hinh; mat = x.mat; m.material = mat[0]; },
      xuong: (t) => xg[t], co: (t) => t in TU,
      choi(ten, { lap: l = true, toc: v = 1, xong = null, tron = 0.12 } = {}) { const a = TU[ten] || TU.dung; toc = v; if (l && ten0 === ten) return a.dai; dang = a; ten0 = l ? ten : ""; lap = l; u = 0; het = xong; nhanh = tron; return a.dai / v; },
      buoc(dt) {
        t += dt; u += (dt * toc) / dang.dai; if (u >= 1) { if (lap) u %= 1; else { u = 1; const f = het; het = null; f?.(); } }
        const p = dang.f(u, t, o); if (o.vk) { const g = VK[o.vk][1], v = p.vk ? p.vk[0] + p.vk[1] * g : g; p.tayP = [v - (p.vaiP?.[0] || 0) - (p.khuyuP?.[0] || 0), 0, 0]; p.tayT = [(o.vk === "cung" ? 0 : v) - (p.vaiT?.[0] || 0) - (p.khuyuT?.[0] || 0), 0, 0]; }
        const k = nhanh ? 1 - Math.exp(-dt / (nhanh * 0.32)) : 1;
        for (const b of ds) { if (b.name === "duoi" || b.name === "khan" || b.name === "goc") continue; const a = nay[b.name], d = p[b.name]; for (let i = 0; i < 3; i++) a[i] += ((d ? d[i] : 0) - a[i]) * k; b.rotation.set(a[0], a[1], a[2]); }
        y += ((p.y || 0) - y) * k; nga += ((p.nga || 0) - nga) * k; xg.goc.position.y = y; xg.goc.rotation.set(nga, p.quay || 0, 0);
        // tóc, khăn đong đưa: chạy nhanh hay nhảy lên thì bay ra sau
        const bay = (dang === TU.chay || dang === TU.bay ? 0.95 : dang === TU.di ? 0.38 : dang === TU.dung || dang === TU.ngoi ? 0.06 : 0.45) + (y - yCu) * -9; yCu = y; lac += (Math.max(-0.2, Math.min(1.5, bay)) - lac) * Math.min(1, dt * 7); xg.duoi.rotation.set(lac * 0.6 + S(t * (2 + lac * 7)) * 0.05, 0, S(t * 1.7) * 0.06); xg.khan.rotation.set(lac + S(t * (2.4 + lac * 9)) * (0.05 + lac * 0.09), 0, S(t * 1.9) * 0.05);
        if ((chop -= dt) < 0) { chop = m.material === mat[0] ? 0.12 : 2 + Math.random() * 3.5; m.material = m.material === mat[0] ? mat[1] : mat[0]; } if (dang === TU.chet && u > 0.5) m.material = mat[1];
      },
      bo() { bo.dispose(); g.removeFromParent(); },
    };
    o.buoc(0.01); return o;
  }
  // Ảnh chân dung nửa người, chụp một lần rồi nhớ lại. Trả về đường dẫn ảnh dùng ngay trong <img>.
  const ANH = new Map(); let may = null;
  function anh(ten, ao, mau) {
    const k = ten + "|" + ao + "|" + JSON.stringify(mau || 0); if (ANH.has(k)) return ANH.get(k);
    if (!may) { const ren = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), canh = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 0.1, 9), d = new T.DirectionalLight(0xffffff, 2); ren.setSize(144, 144, false); d.position.set(-2, 3, 4); canh.add(new T.HemisphereLight(0xffffff, 0xb0a090, 1.9), d); if (THAT) { cam.fov = 15; cam.updateProjectionMatrix(); cam.position.set(0.5, 1.16, 2.1); cam.lookAt(0, 1.04, 0); } else { cam.position.set(0.55, 1.08, 2.1); cam.lookAt(0, 0.98, 0); } may = { ren, canh, cam }; }
    const m = tao(ten, { ao, mau }); may.canh.add(m.g); may.ren.render(may.canh, may.cam); const a = may.ren.domElement.toDataURL("image/png"); m.bo(); ANH.set(k, a); return a;
  }
  // Cho quái, linh thú cùng nét vẽ với người: tô mảng sáng tối và thêm viền. g: nhóm vừa chép từ mô hình gốc.
  const TOON = new Map(), VIEN = new Map();
  function net(g) {
    const ds = []; g.traverse((o) => { if (o.isMesh) ds.push(o); });
    for (const o of ds) {
      const m = o.material, k = [m.name, m.color.getHexString(), m.map?.uuid, m.vertexColors, m.side, m.emissive?.getHexString(), m.emissiveMap?.uuid].join(); if (m.transparent) continue;
      if (!TOON.has(k)) { TOON.set(k, THAT ? chat({ name: m.name, color: m.color, map: m.map, vertexColors: m.vertexColors, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, emissiveMap: m.emissiveMap, roughness: /eye|pupil|metal/i.test(m.name) ? 0.25 : 0.7 }, "60.", "9.") : vien(new T.MeshToonMaterial({ name: m.name, color: m.color, map: m.map, vertexColors: m.vertexColors, gradientMap: BAC, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, emissiveMap: m.emissiveMap }), 0.22)); }
      o.material = TOON.get(k); o.receiveShadow = false; if (api.nhe || THAT || /eye|pupil|white|tooth|teeth/i.test(m.name)) continue;
      if (!VIEN.has(k)) { const v = new T.MeshBasicMaterial({ side: T.BackSide, color: m.color, map: m.map, vertexColors: m.vertexColors }); v.color.multiplyScalar(0.28); v.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n#ifdef USE_SKINNING\n vec3 huong = normalMatrix * objectNormal;\n#else\n vec3 huong = normalMatrix * normal;\n#endif\n mvPosition.xyz += normalize(huong) * .011; gl_Position = projectionMatrix * mvPosition;"); }; v.customProgramCacheKey = () => "vien-quai"; VIEN.set(k, v); }
      const v = o.isSkinnedMesh ? new T.SkinnedMesh(o.geometry, VIEN.get(k)) : new T.Mesh(o.geometry, VIEN.get(k)); if (o.isSkinnedMesh) v.bind(o.skeleton, o.bindMatrix); v.position.copy(o.position); v.quaternion.copy(o.quaternion); v.scale.copy(o.scale); v.frustumCulled = o.frustumCulled; o.parent.add(v);
    }
  }
  const api = { tao, anh, net, AO, MAT, VK, TU, nhe: false };
  return api;
})();
