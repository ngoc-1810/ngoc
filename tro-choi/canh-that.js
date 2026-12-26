// Cảnh chân thật cho hai trò nhập vai (mức đồ hoạ Trung và Cao): cây có vỏ và lá thật, đá có vân, đất cỏ cát tuyết chụp thật, tường gỗ ngói có thớ, nước có sóng.
// Ảnh và hình cây lấy chung trong thư mục do-hoa/ với Chiến sĩ. Mức Thấp không nạp tệp nào ở đây, vẫn dùng cây khối cho nhẹ máy.
// MoHinh.rai hỏi CanhThat.thay trước: tên cây, đá nào có bản thật thì dùng bản thật.
window.CanhThat = (() => {
  const T = window.Pho3D;
  let bat,
    cao,
    kho = null,
    song = null,
    dangNap = null,
    sau = null;

  // Đọc lại mức đồ hoạ và quên ảnh của mức cũ. the-gioi.js gọi khi đổi mức giữa ván, rồi dựng lại vùng.
  function doi() {
    bat = MucHinh.muc !== "thap";
    cao = MucHinh.cao;
    kho = dangNap = sau = null;
    U.uCo.value = 0;
  }

  // ---------- Nạp ----------
  const trungBinh = (d) => {
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) (r += d[i]), (g += d[i + 1]), (b += d[i + 2]);
    return new T.Vector3(r, g, b).multiplyScalar(4 / d.length / 255);
  };
  // Hỏng mạng thì thôi: thế giới vẫn chạy bằng cây khối như mức Thấp.
  const nap = () =>
    bat
      ? (dangNap ??= (async () => {
          const c = cao ? 512 : 256,
            [rgb, al, { bin, ds }, xay] = await Promise.all([DoHoa.diem("cay.webp", c), DoHoa.diem("cay-a.webp", c), DoHoa.napCay(), DoHoa.diem("xay.webp", c)]);
          song = await DoHoa.anh(T, "nuoc.webp", { lap: true });
          for (let i = 0; i < al.length; i += 4) rgb[i + 3] = al[i];
          const n = c * c * 4;
          kho = { cay: DoHoa.mang(T, rgb, c, 14, true, 4), xay: DoHoa.mang(T, xay, c, 8, true, 4), tbXay: Array.from({ length: 8 }, (_, l) => trungBinh(xay.subarray(l * n, l * n + n)).toArray().reduce((a, b) => a + b) / 3), bin, ds, hinh: {}, anh: new Map() };
          U.uXay.value = kho.xay;
          U.uCo.value = 1;
          U.uTbXay.value = kho.tbXay;
          return kho;
        })().catch((e) => { console.warn("Không nạp được cảnh thật:", e.message); return null; }))
      : Promise.resolve(null);
  // Một ảnh nền lặp được, kèm màu trung bình để nhuộm theo vùng mà không mất vân.
  function anh(ten, mau = true) {
    if (!kho.anh.has(ten))
      kho.anh.set(ten, DoHoa.anh(T, ten + ".webp", { srgb: mau, lap: true }).then((t) => {
        t.anisotropy = cao ? 8 : 4;
        const c = document.createElement("canvas"), g = c.getContext("2d");
        c.width = c.height = 32;
        g.drawImage(t.image, 0, 0, 32, 32);
        t.tb = trungBinh(g.getImageData(0, 0, 32, 32).data);
        return t;
      }));
    return kho.anh.get(ten);
  }

  // ---------- Vân gỗ, vữa, đá cho nhà cửa ----------
  const U = { uXay: { value: null }, uCo: { value: 0 }, uTbXay: { value: Array(8).fill(1) } };
  // Màu nâu là gỗ, màu xám là đá, còn lại là vữa sơn.
  function lopCua(mau) {
    const h = {};
    new T.Color(mau).getHSL(h);
    return h.s < 0.16 ? [0, 0.35] : h.h > 0.02 && h.h < 0.12 && h.l < 0.4 ? [2, 0.7] : [3, 0.45];
  }
  // Phủ vân lên một vật liệu có sẵn, chiếu theo ba mặt nên không cần toạ độ ảnh.
  function van(m, lop = lopCua(m.color)) {
    if (!bat) return m;
    const cu = m.onBeforeCompile, k = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => {
      cu.call(m, s, r);
      Object.assign(s.uniforms, U, { uLop: { value: new T.Vector2(...lop) } });
      s.vertexShader = "varying vec3 vTg;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\n vTg = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;\n#else\n vTg = (modelMatrix * vec4(transformed, 1.)).xyz;\n#endif");
      s.fragmentShader = "varying vec3 vTg; uniform sampler2DArray uXay; uniform float uCo, uTbXay[8]; uniform vec2 uLop;\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        if (uCo > .5) { vec3 a = abs(cross(dFdx(vTg), dFdy(vTg))); vec2 q = a.x > a.y && a.x > a.z ? vTg.zy : a.y > a.z ? vTg.xz : vTg.xy; vec3 x = texture(uXay, vec3(q * uLop.y, uLop.x)).rgb;
          float l = dot(x, vec3(.333)) / max(.05, uTbXay[int(uLop.x)] * uTbXay[int(uLop.x)]); diffuseColor.rgb *= mix(1., clamp(l, .3, 1.7), .75) * mix(.72, 1., smoothstep(0., .55, vTg.y)); }`);
    };
    m.customProgramCacheKey = () => k + "van";
    return m;
  }

  // ---------- Cây ----------
  // Tên cây khối → loài cây thật, cao gấp mấy lần cây khối.
  const LOAI = { tree_oak: ["soi1", 1.25], tree_fat: ["tan1", 1.3], tree_autumn: ["bach1", 1.45], tree_dark: ["soi2", 1.45], tree_pine: ["thong1", 1.4], tree_pine_tall: ["thong2", 1.7], tree_palm: ["co1", 1.3], bush: ["bui1", 1.5] };
  const DA = { rock_large: 0.85, rock_small: 0.8, rock_tall: 1.7 };
  const gocGio = CanhXa.gio;
  function vatCay(mau, pha) {
    const m = CanhXa.xuyen(new T.MeshLambertMaterial({ side: T.DoubleSide, alphaTest: 0.4 })), cu = m.onBeforeCompile, u = { uCay: { value: kho.cay }, uT: gocGio, uMau: { value: new T.Vector4(...new T.Color(mau).toArray(), pha) } };
    m.onBeforeCompile = (s) => {
      cu(s);
      Object.assign(s.uniforms, u);
      s.vertexShader = "attribute vec4 aC; varying vec2 vU; varying vec2 vL; uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vU = uv; vL = vec2(aC.z, aC.x / 255.); { float f = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5, l = aC.y / 255.; transformed.xz += vec2(sin(uT * 1.1 + f), cos(uT * .9 + f)) * position.y * position.y * .0016; transformed += l * .07 * sin(uT * vec3(3.1, 3.7, 2.9) + position * 2. + f); }`);
      s.fragmentShader = "uniform sampler2DArray uCay; uniform vec4 uMau; varying vec2 vU; varying vec2 vL;\n" + s.fragmentShader
        .replace("#include <map_fragment>", `float lop = floor(vL.x + .5), la = step(3.5, vL.x) * step(vL.x, 11.5); vec4 x = texture(uCay, vec3(vU, lop));
          { vec2 px = vU * vec2(textureSize(uCay, 0).xy), a = dFdx(px), b = dFdy(px); x.a *= 1. + max(0., .5 * log2(max(dot(a, a), dot(b, b)) + 1e-6)) * .3; }
          float sg = dot(x.rgb, vec3(.3, .6, .1)); x.rgb = mix(x.rgb, uMau.rgb * sg * 5.5, uMau.a * la); diffuseColor = vec4(x.rgb * mix(.42, 1.12, vL.y) * mix(1.5, 1.3, la), la > .5 ? x.a : 1.);`)
        .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); if (la < .5 && !gl_FrontFacing) normal = -normal; vec3 nonPerturbedNormal = normal;");
    };
    m.customProgramCacheKey = () => "cay-that";
    return m;
  }
  function sauCay() { // bóng đổ có đục lỗ theo lá
    if (sau) return sau;
    sau = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
    sau.onBeforeCompile = (s) => {
      s.uniforms.uCay = { value: kho.cay };
      s.vertexShader = "attribute vec4 aC; varying vec2 vU; varying float vL;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vU = uv; vL = aC.z;");
      s.fragmentShader = "uniform sampler2DArray uCay; varying vec2 vU; varying float vL;\n" + s.fragmentShader.replace("#include <map_fragment>", "if (vL > 3.5 && vL < 11.5 && texture(uCay, vec3(vU, floor(vL + .5))).a < .4) discard;");
    };
    return sau;
  }
  // Chia theo ô 14 đơn vị để phần ngoài khung hình khỏi phải vẽ.
  function rai(hinh, vl, ds, ma, { bong = true, sauVl = null, mau = 0.16 } = {}) {
    const g = new T.Group(), o = new Map(), c = new T.Color();
    for (const d of ds) {
      const k = Math.floor(d[0] / 14) + "," + Math.floor(d[1] / 14);
      if (!o.has(k)) o.set(k, []);
      o.get(k).push(d);
    }
    for (const nhom of o.values()) {
      const n = new T.InstancedMesh(hinh, vl, nhom.length);
      n.castShadow = bong;
      n.receiveShadow = true;
      if (sauVl) n.customDepthMaterial = sauVl;
      nhom.forEach((d, i) => {
        n.setMatrixAt(i, ma(d));
        const r = Math.abs(Math.sin(d[0] * 12.9 + d[1] * 78.2)); // mỗi cây đậm nhạt, ngả vàng một chút
        n.setColorAt(i, c.setRGB(1 - mau * 0.6 + r * mau * 1.4, 1 - mau * 0.5 + r * mau, 1 - mau * r));
      });
      n.computeBoundingSphere();
      g.add(n);
    }
    return g;
  }
  const q = new T.Quaternion(), TRUC = new T.Vector3(0, 1, 0), ma4 = (d, day, sx, sy = sx) => new T.Matrix4().compose(new T.Vector3(d[0], -day * sy * (d[2] ?? 1), d[1]), q.setFromAxisAngle(TRUC, d[3] || 0), new T.Vector3(sx, sy, sx).multiplyScalar(d[2] ?? 1));
  function hinhCay(ten, muc) {
    const k = ten + muc;
    if (!kho.hinh[k]) {
      const g = (kho.hinh[k] = DoHoa.hinhCay(T, kho.bin, kho.ds[ten][muc]));
      g.dispose = () => {}; // dùng lại cho vùng sau: đổi vùng thì the-gioi.js bỏ hình của vùng cũ
    }
    return kho.hinh[k];
  }
  // Trả về nhóm đã rải, hoặc null nếu tên này không có bản thật.
  async function thay(ten, ds, { cao: h = 1, mau = {}, bong = true } = {}) {
    if (!bat || !(LOAI[ten] || DA[ten]) || !(await nap())) return null;
    if (!ds.length) return new T.Group();
    if (DA[ten]) return raiDa(ten, ds, h, mau, bong);
    const [loai, to] = LOAI[ten], g = hinhCay(loai, cao && ten !== "bush" ? 0 : 1), b = g.boundingBox, s = (h * to) / b.max.y;
    const nhuom = mau.leafsGreen ?? mau.leafsDark ?? mau.leafsFall ?? (ten === "tree_autumn" ? 0xd9822a : null);
    return rai(g, vatCay(nhuom ?? 0xffffff, nhuom === null ? 0 : 0.8), ds, (d) => ma4(d, 0, s), { bong, sauVl: sauCay() });
  }

  // ---------- Đá ----------
  async function raiDa(ten, ds, h, mau, bong) {
    const [t, n] = await Promise.all([anh("da"), anh("da-n", false)]), g = new T.Group(), phu = new T.Color(mau.grass ?? 0x6f8f45), than = new T.Color(mau.dirt ?? mau.rock ?? 0x9b958a);
    if (!kho) return null; // đổi mức đồ hoạ lúc ảnh đang tải: vùng sắp được dựng lại
    for (let l = 0; l < 3; l++) {
      const k = "da" + l;
      const hinh = (kho.hinh[k] ??= Object.assign(DoHoa.hinhDa(T, l * 3 + 2, cao ? 7 : 4), { dispose() {} })), b = hinh.boundingBox;
      const vl = CanhXa.xuyen(new T.MeshLambertMaterial()), cu = vl.onBeforeCompile;
      vl.onBeforeCompile = (s) => {
        cu(s);
        Object.assign(s.uniforms, { uDa: { value: t }, uDaN: { value: n }, uTb: { value: t.tb }, uThan: { value: than }, uReu: { value: phu } });
        s.vertexShader = "varying vec3 vTg; varying vec3 vNg;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vTg = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vNg = mat3(modelMatrix) * mat3(instanceMatrix) * normal;");
        s.fragmentShader = "varying vec3 vTg; varying vec3 vNg; uniform sampler2D uDa, uDaN; uniform vec3 uTb, uThan, uReu;\n" + s.fragmentShader
          .replace("#include <map_fragment>", `vec3 nG = normalize(vNg), w = pow(abs(nG), vec3(4.)); w /= w.x + w.y + w.z; vec3 p = vTg * .55; vec3 x = texture2D(uDa, p.zy).rgb * w.x + texture2D(uDa, p.xz).rgb * w.y + texture2D(uDa, p.xy).rgb * w.z;
            x /= uTb * uTb; float reu = smoothstep(.5, .85, nG.y + (x.g - 1.) * .35) * .8; diffuseColor.rgb = mix(uThan * .8, uReu * .75, reu) * clamp(x, .25, 2.) * mix(.55, 1., smoothstep(0., .5, vTg.y));`)
          .replace("#include <normal_fragment_maps>", "{ vec2 z = (texture2D(uDaN, p.zy).xy * w.x + texture2D(uDaN, p.xz).xy * w.y + texture2D(uDaN, p.xy).xy * w.z) * 2. - 1.; normal = normalize(normal + (viewMatrix * vec4(z.x, 0., z.y, 0.)).xyz * .7); }");
      };
      vl.customProgramCacheKey = () => "da-that";
      const kc = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), y = (h * DA[ten]) / (b.max.y - b.min.y), x = ten === "rock_tall" ? (h * 0.62) / kc : (h * 1.7) / kc;
      const nhom = ds.filter((_, i) => i % 3 === l);
      if (nhom.length) g.add(rai(hinh, vl, nhom, (d) => ma4(d, b.min.y * 0.6, x, y), { bong, mau: 0.12 }));
    }
    return g;
  }

  // ---------- Mặt đất ----------
  // Mỗi vùng: ảnh nền, ảnh đường, phần giữ lại màu riêng của vùng (0: màu thật hẳn, 1: đúng màu vẽ).
  const NEN = { co: ["co", "dat", 0.45], rung: ["co", "la", 0.4], cat: ["cat", "soi", 0.3], tuyet: ["tuyet", "soi", 0.3], nui: ["soi", "dat", 0.5], ma: ["la", "da", 0.8], lua: ["dat", "soi", 0.7], dao: ["co", "soi", 0.75], thu: ["la", "dat", 0.5], bien: ["cat", "soi", 0.5], may: ["soi", "da", 0.7], keo: ["co", "cat", 0.9], tinh: ["da", "soi", 0.9], thanh: ["da", "da", 0.8] };
  // matNa: tấm vẽ tay thưa điểm (đỏ: đường, lục: bóng gốc cây, lam: bờ cát) phủ rong × dai đơn vị. gach: tấm lát đá vẽ sẵn, dùng làm màu.
  async function datNen(n, ten, { matNa = null, rong = 1, dai = 1, gach = null } = {}) {
    if (!(await nap())) return null;
    const [a, b, k] = NEN[ten] || NEN.co, [A, B, C, An, Bn] = await Promise.all([anh(a), anh(b), anh("cat"), anh(a + "-n", false).catch(() => anh("co-n", false)), anh(b + "-n", false).catch(() => anh("co-n", false))]);
    const mau = (m, t) => { const c = new T.Color(m), th = new T.Color().setRGB(t.tb.x, t.tb.y, t.tb.z, T.SRGBColorSpace); th.multiplyScalar(1.45).lerp(c, k); const m2 = Math.max(th.r, th.g, th.b); return m2 > 0.62 ? th.multiplyScalar(0.62 / m2) : th; /* tuyết, cát sáng quá thì hạ bớt cho khỏi cháy trắng */ };
    const vl = new T.MeshLambertMaterial(gach ? { map: gach } : {}), rongU = { uA: { value: A }, uB: { value: B }, uC: { value: C }, uAn: { value: An }, uBn: { value: Bn }, uTa: { value: A.tb }, uTb: { value: B.tb }, uTc: { value: C.tb }, uMa: { value: mau(n.dat, A) }, uMb: { value: mau(n.duong, B) }, uM: { value: matNa }, uKc: { value: new T.Vector3(rong, dai, matNa ? 1 : 0) } };
    vl.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, rongU);
      s.vertexShader = "varying vec3 vTg;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vTg = (modelMatrix * vec4(transformed, 1.)).xyz;");
      s.fragmentShader = `varying vec3 vTg; uniform sampler2D uA, uB, uC, uAn, uBn, uM; uniform vec3 uTa, uTb, uTc, uMa, uMb, uKc;
        float ng(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float nh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ng(i), ng(i + vec2(1, 0)), f.x), mix(ng(i + vec2(0, 1)), ng(i + vec2(1, 1)), f.x), f.y); }
        vec3 lay(sampler2D t, vec2 p, vec3 tb, float k){ return mix(texture2D(t, p).rgb, texture2D(t, p.yx * .73 + .37).rgb, k) / (tb * tb); }\n` + s.fragmentShader
        .replace("#include <map_fragment>", `vec2 p = vTg.xz * .3; float to = nh(vTg.xz * .35) * .6 + nh(vTg.xz * 1.1) * .4; vec3 a = lay(uA, p, uTa, smoothstep(.35, .65, to)), b = lay(uB, p * 1.25, uTb, smoothstep(.35, .65, to));
          vec3 mn = uKc.z > .5 ? texture2D(uM, vec2(vTg.x / uKc.x, 1. - vTg.z / uKc.y)).rgb : vec3(0.); float duong = smoothstep(.38, .62, mn.r + (nh(vTg.xz * 3.) - .5) * .34 + (b.g - a.g) * .1), bo = smoothstep(.35, .6, mn.b + (nh(vTg.xz * 2.3) - .5) * .3);
          ${gach ? "vec4 gc = texture2D(map, vMapUv); a = mix(vec3(dot(gc.rgb, vec3(.3, .59, .11))), gc.rgb, .74) * clamp(a, .25, 1.9) * mix(.62, 1.02, nh(vTg.xz * .12) * .6 + to * .4); duong = 0.;" : "a = uMa * clamp(a, .2, 2.2) * mix(.78, 1.16, to); b = uMb * clamp(b, .2, 2.2) * mix(.86, 1.1, to);"}
          vec3 c = mix(a, b, duong); c *= 1. - .3 * smoothstep(0., .5, duong) * smoothstep(1., .5, duong); c = mix(c, vec3(.62, .47, .27) * clamp(lay(uC, p * 1.4, uTc, 0.), .3, 1.8), bo); c *= 1. - mn.g * .62; diffuseColor.rgb = c;`)
        .replace("#include <normal_fragment_maps>", "{ vec2 z = mix(texture2D(uAn, p).xy, texture2D(uBn, p * 1.25).xy, duong) * 2. - 1.; normal = normalize((viewMatrix * vec4(z.x * 1.1, 1., -z.y * 1.1, 0.)).xyz); }");
    };
    vl.customProgramCacheKey = () => "dat-that" + !!gach;
    return vl;
  }

  // ---------- Cỏ ----------
  // Một khóm: lá mảnh cong, gốc sẫm ngọn sáng.
  function hinhCo(rn, so = cao ? 16 : 11) {
    const p = [], c = [], n = [], ix = [];
    for (let i = 0; i < so; i++) {
      const a = rn() * 6.3, r = rn() * 0.34, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.42 + rn() * 0.42, b = rn() * 3.14, w = 0.028 + rn() * 0.018, nga = 0.1 + rn() * 0.24, hx = Math.cos(a), hz = Math.sin(a), d = p.length / 3, sac = 0.85 + rn() * 0.3, vang = rn() < 0.16 ? 1.35 : 1;
      for (const [t, k] of [[0, 1], [0.5, 0.8], [1, 0]]) for (const s of k ? [-1, 1] : [0]) { p.push(x + Math.cos(b) * w * k * s + hx * nga * t * t, h * t, z + Math.sin(b) * w * k * s + hz * nga * t * t); const l = (0.34 + t * 0.95) * sac; c.push(l * vang, l, l * 0.82); n.push(hx * 0.35, 1, hz * 0.35); }
      ix.push(d, d + 1, d + 2, d + 1, d + 3, d + 2, d + 2, d + 3, d + 4);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
    g.setIndex(ix);
    return g;
  }

  doi();
  return { get bat() { return bat; }, doi, nap, thay, van, datNen, hinhCo, anh, anhSong: () => song, get co() { return !!kho; } };
})();
