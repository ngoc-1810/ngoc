// Nạp mô hình thú (thu/*.bin, tạo bằng cong-cu/) và vật liệu da: ảnh màu + ảnh nổi riêng từng loài, thêm vảy hoặc lông mịn phủ theo hình.
// Thu.nap(ten) -> khuôn; khuôn.tao() -> { nhom, xuong: { tên: Bone }, luoi: [3 mức chi tiết], dat(mức), nhuom(màu da, lệch), ban(vết thương, bùn) }. Mọi xương lúc nghỉ đều không xoay, chỉ có vị trí.
window.Thu = (() => {
  const T = window.Pho3D,
    GOC = new URL("thu/", document.currentScript.src).href,
    kho = new Map(),
    gio = { value: 0 };
  let chiTiet = null;
  const anh = (url, mau) =>
    new Promise((ok, hong) => {
      const t = new T.TextureLoader().load(url, ok, undefined, () => hong(new Error("Không tải được " + url)));
      if (mau) t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = MucHinh.cao ? 8 : 2;
    });

  // Nhuộm da: màu riêng của con đó, vết thương rỉ máu (uVet 0..1), bùn khô bám từ chân lên lưng (uBun 0..1). Mắt và miệng giữ nguyên màu.
  const NHUOM_KHAI = `uniform vec3 uDa; uniform vec4 uNhuom; uniform float uCaoCon;
float nhLoang(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  #define NH(a) fract(sin(dot(i + a, vec3(127.1, 311.7, 74.7))) * 43758.5453)
  return mix(mix(mix(NH(vec3(0,0,0)), NH(vec3(1,0,0)), f.x), mix(NH(vec3(0,1,0)), NH(vec3(1,1,0)), f.x), f.y), mix(mix(NH(vec3(0,0,1)), NH(vec3(1,0,1)), f.x), mix(NH(vec3(0,1,1)), NH(vec3(1,1,1)), f.x), f.y), f.z); }`,
    NHUOM_THAN = `{ float da = step(0.09, vMapUv.y); vec3 g = diffuseColor.rgb; g = mix(vec3(dot(g, vec3(0.3, 0.55, 0.15))), g, uNhuom.x) * uDa + uNhuom.y;
  vec3 q = vOP / uCaoCon;
  if (uNhuom.z > 0.01) { float v = nhLoang(q * 4.5 + 3.0) * 0.65 + nhLoang(q * 17.0) * 0.35; g = mix(g, mix(vec3(0.2, 0.012, 0.01), vec3(0.055, 0.004, 0.004), nhLoang(q * 30.0)), smoothstep(0.78 - uNhuom.z * 0.26, 0.86 - uNhuom.z * 0.26, v) * 0.9); }
  if (uNhuom.w > 0.01) { float b = nhLoang(q * 5.0) * 0.6 + nhLoang(q * 22.0) * 0.4; g = mix(g, vec3(0.105, 0.075, 0.045) * (0.7 + 0.6 * b), smoothstep(0.0, 0.25, uNhuom.w * 1.25 - q.y * 0.75 + (b - 0.5) * 0.7) * 0.92); }
  diffuseColor.rgb = mix(diffuseColor.rgb, g, da); }`,
    nhuomVao = (h, u, doc) => {
      Object.assign(h.uniforms, u);
      if (doc) {
        h.vertexShader = h.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vOP;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position;");
        h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP;");
      }
      h.fragmentShader = h.fragmentShader
        .replace("varying vec3 vOP;", "varying vec3 vOP;\n" + NHUOM_KHAI)
        .replace("#include <map_fragment>", "#include <map_fragment>\n" + NHUOM_THAN);
    };

  // chiTiet.webp: đỏ là vảy, lục là lông, lam là da nhăn
  function vatLieu(d, mau, noi, o = {}) {
    const m = new T.MeshStandardMaterial({ map: mau, side: o.haiMat ? T.DoubleSide : T.FrontSide, roughness: 0.85 }); // Lambert không nhận ánh trời, mặt khuất nắng đen kịt
    if (!noi) {
      m.onBeforeCompile = (h) => nhuomVao(h, m.userData.nhuom, true);
      m.customProgramCacheKey = () => "thu-thap";
      return m;
    } // mức Thấp không tải ảnh nổi; đừng hỏi mức ở đây, người chơi có thể vừa đổi trong lúc tải
    Object.assign(m, { bumpMap: noi, bumpScale: o.noi ?? 6, roughness: o.nham ?? 0.72, metalness: 0 });
    const kenh = { vay: "r", long: "g", nhan: "b" }[o.da || "vay"];
    m.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, { uCT: { value: chiTiet }, uCo: { value: o.co || 1.4 }, uUot: m.userData.uot });
      h.vertexShader = h.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec3 vON;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position; vON = normal;");
      h.fragmentShader = h.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vOP; varying vec3 vON; uniform sampler2D uCT; uniform float uCo, uUot;
float chiTiet(vec3 p, vec3 n){ vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; return texture2D(uCT, p.zy).${kenh} * w.x + texture2D(uCT, p.xz).${kenh} * w.y + texture2D(uCT, p.xy).${kenh} * w.z; }`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
float gCung = step(vMapUv.y, 0.09), gCT = mix(chiTiet(vOP * uCo, normalize(vON)), 0.5, gCung), gMat = gCung * step(vMapUv.x, 0.095);
diffuseColor.rgb *= 0.62 + 0.76 * gCT; diffuseColor.rgb *= 1.0 - 0.35 * uUot * (1.0 - gCung);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `float roughnessFactor = mix(clamp(roughness + (0.5 - gCT) * 0.35 - uUot * 0.45, 0.12, 1.0), mix(0.42, 0.06, gMat), gCung);`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `{ vec2 dh = dHdxy_fwd(); dh += vec2(dFdx(gCT), dFdy(gCT)) * ${(o.sau ?? 0.02).toFixed(4)} * (1.0 - gCung); normal = perturbNormalArb(- vViewPosition, normal, dh, faceDirection); }`,
        );
    };
    const da = m.onBeforeCompile;
    m.onBeforeCompile = (h) => {
      da(h);
      nhuomVao(h, m.userData.nhuom, false);
    };
    m.customProgramCacheKey = () => "thu" + kenh + (o.sau ?? 0.02);
    return m;
  }

  function vatLong(mau, f, dai, mat, nhuom) {
    const m = new T.MeshStandardMaterial({ map: mau, roughness: 1 });
    m.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, { uF: { value: f }, uDai: { value: dai }, uMat: { value: mat } });
      h.vertexShader = h.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vOP; uniform float uF, uDai; uniform vec2 uMat;")
        .replace(
          "#include <begin_vertex>",
          "vOP = position; vec3 transformed = position + (normal + vec3(0.0, -0.25, -0.9) * uF) * uF * uDai * (1.0 - 0.85 * smoothstep(uMat.x, uMat.y, position.z));",
        );
      h.fragmentShader = h.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vOP; uniform float uF, uDai;
float ngau(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
if (vMapUv.y < 0.09) discard;
{ vec3 q = vOP / uDai * vec3(3.0, 3.0, 1.1); vec3 c = floor(q), l = fract(q) - 0.5; float r = ngau(c); if (r < uF * 0.85 || dot(l, l) > 0.42 * (1.15 - uF)) discard; diffuseColor.rgb *= 0.84 + 0.22 * uF * (0.7 + 0.5 * r); }`,
        );
      nhuomVao(h, nhuom, false);
    };
    m.customProgramCacheKey = () => "long";
    return m;
  }

  async function nap(ten, o = {}) {
    if (!kho.has(ten))
      kho.set(
        ten,
        (async () => {
          chiTiet ??= await anh(GOC + "chi-tiet.webp").then((t) => ((t.wrapS = t.wrapT = T.RepeatWrapping), t));
          const [bin, mau, noi] = await Promise.all([
            fetch(GOC + ten + ".bin").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(ten + " " + r.status)))),
            anh(GOC + ten + ".webp", true),
            MucHinh.muc === "thap" ? null : anh(GOC + ten + "-n.webp"),
            MeshoptDecoder.ready,
          ]);
          const dai = new DataView(bin).getUint32(0, true),
            d = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, dai))),
            than = 4 + dai,
            giai = (m, n, i, kieu) => {
              const [vt, l, buoc] = m.k[i],
                ra = new Uint8Array(n * buoc);
              MeshoptDecoder.decodeGltfBuffer(ra, n, buoc, new Uint8Array(bin, than + vt, l), kieu);
              return ra.buffer;
            };
          const hinh = d.lod.map((m) => {
            const g = new T.BufferGeometry(),
              a = (i, K, k, chuan) => new T.BufferAttribute(new K(giai(m, m.v, i, "ATTRIBUTES")), k, chuan);
            const p = new Int16Array(giai(m, m.v, 0, "ATTRIBUTES")),
              P = new Float32Array(m.v * 3);
            for (let i = 0; i < m.v; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = p[i * 4 + j] * d.co;
            g.setAttribute("position", new T.BufferAttribute(P, 3));
            g.setAttribute("normal", a(1, Int8Array, 4, true));
            g.setAttribute("uv", a(2, Uint16Array, 2, true));
            g.setAttribute("skinIndex", a(3, Uint8Array, 4, false));
            g.setAttribute("skinWeight", a(4, Uint8Array, 4, true));
            g.setIndex(new T.BufferAttribute(new Uint16Array(giai(m, m.i, 5, "TRIANGLES")), 1));
            g.computeBoundingSphere();
            g.computeBoundingBox();
            g.boundingSphere.radius *= 1.25; // tay chân vung ra ngoài tư thế gốc
            return g;
          });
          const cha = d.xuong.map((x) => x[1]),
            vt = d.xuong.map((x) => new T.Vector3(...x[2]));
          const nghich = vt.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
          return {
            ten,
            hinh,
            vt: Object.fromEntries(d.xuong.map((x, i) => [x[0], vt[i]])),
            cha: Object.fromEntries(d.xuong.map((x) => [x[0], d.xuong[x[1]]?.[0]])),
            tao() {
              const b = vt.map((p, i) => Object.assign(new T.Bone(), { name: d.xuong[i][0] })),
                nhom = new T.Group();
              b.forEach((x, i) => {
                x.position.copy(vt[i]);
                if (cha[i] >= 0) {
                  x.position.sub(vt[cha[i]]);
                  b[cha[i]].add(x);
                } else nhom.add(x);
              });
              const xg = new T.Skeleton(b, nghich),
                uot = { value: 0 },
                vat = vatLieu(d, mau, noi, { noi: d.noi, co: d.coVay, da: d.da, sau: 0.028 / d.coVay, ...o });
              vat.userData.uot = uot;
              const nhuom = {
                uDa: { value: new T.Vector3(1, 1, 1) },
                uNhuom: { value: new T.Vector4(1, 0, 0, 0) }, // x độ tươi, y cộng sáng, z vết thương, w bùn
                uCaoCon: { value: Math.max(0.12, hinh[0].boundingBox.max.y) },
              };
              vat.userData.nhuom = nhuom;
              // lông: vài lớp vỏ chồng ra ngoài thân, mỗi lớp thủng nhiều hơn, chỉ vẽ khi ở gần
              const long = [],
                g0 = vt[d.xuong.findIndex((x) => x[0] === "dau")]?.z ?? 0,
                m0 = hinh[0].boundingBox.max.z,
                mat = new T.Vector2(g0 + (m0 - g0) * 0.2, g0 + (m0 - g0) * 0.5); // từ má tới mõm lông ngắn dần, không che mắt và miệng
              if (d.dai && d.da === "long" && o.long && MucHinh.cao)
                for (let i = 1, n = o.long; i <= n; i++) {
                  const m = new T.SkinnedMesh(hinh[0], vatLong(mau, i / n, d.dai, mat, nhuom));
                  m.bind(xg, new T.Matrix4());
                  m.receiveShadow = !!o.bong;
                  m.boundingSphere = hinh[0].boundingSphere.clone();
                  nhom.add(m);
                  long.push(m);
                }
              const luoi = hinh.map((g, i) => {
                const m = new T.SkinnedMesh(g, vat);
                m.bind(xg, new T.Matrix4());
                m.castShadow = m.receiveShadow = !!o.bong;
                m.visible = !i;
                m.boundingSphere = g.boundingSphere.clone();
                nhom.add(m);
                return m;
              });
              return {
                nhom,
                xuong: Object.fromEntries(b.map((x) => [x.name, x])),
                luoi,
                vat,
                uot,
                nhuom(m, lech = 1) {
                  nhuom.uDa.value.set(...m.mau).multiplyScalar(lech);
                  nhuom.uNhuom.value.x = m.bao;
                  nhuom.uNhuom.value.y = m.nen;
                },
                ban(vet, bun) {
                  nhuom.uNhuom.value.z = vet;
                  nhuom.uNhuom.value.w = bun;
                },
                dat(k) {
                  luoi.forEach((m, i) => (m.visible = i === k));
                  long.forEach((m) => (m.visible = !k));
                },
                bo() {
                  long.forEach((m) => m.material.dispose());
                  nhom.removeFromParent();
                  vat.dispose();
                  xg.dispose();
                },
              };
            },
          };
        })().catch((e) => {
          kho.delete(ten);
          throw e;
        }),
      );
    return kho.get(ten);
  }
  return { nap, gio, quen: () => kho.clear() }; // quen: đổi mức đồ hoạ thì nạp lại da và lông theo mức mới
})();
