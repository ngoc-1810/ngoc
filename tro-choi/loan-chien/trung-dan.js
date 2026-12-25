// Loạn chiến: máy quay trúng đạn. Bắn trúng xe địch thì một ô nhỏ hiện xe đó trong suốt, viên đạn bay vào và chỗ bị hỏng đỏ lên.
window.TrungDan = (T, renderer, S, dung, o) => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), GIAY = 2.6, BAY = 0.4; // BAY: lúc viên đạn chạm vỏ
  const canh = new T.Scene(), may = new T.PerspectiveCamera(34, 1.6, 0.1, 120), chu = o.querySelector("b"), nho = new Map();
  canh.background = new T.Color(0x0b1a26);
  // Vỏ xe trong suốt, rìa sáng: càng nghiêng so với mắt nhìn càng rõ.
  const vo = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: "varying vec3 n,m;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;m=-p.xyz;gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n,m;void main(){float r=1.-abs(dot(normalize(n),normalize(m)));gl_FragColor=vec4(vec3(.36,.68,.92)*(.035+.42*r*r*r),1.);}",
  });
  const mau = (m, x = 1) => new T.MeshBasicMaterial({ color: m, transparent: true, opacity: x, toneMapped: false });
  const hop = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
  const tru = (r, d, x, y, z, nam, r2 = r) => { const g = new T.CylinderGeometry(r2, r, d, 12); if (nam) g.rotateX(-Math.PI / 2); g.translate(x, y, z); return g; };
  // Ruột xe: mỗi bộ phận là một nhóm khối cùng màu, trúng thì đổi sang đỏ. Mũi xe hướng về −z.
  function ruot(type) {
    const [L, H] = S.HULL[type], W = S.rongXe(type), bay = S.UNITS[type].loai === "bay", ds = {};
    const them = (ten, m, ...khoi) => { const vl = mau(m, 0.85), g = new T.Group(); for (const k of khoi) { const m = new T.Mesh(k, vl); m.renderOrder = 1; g.add(m); } g.userData = { goc: vl.color.clone(), vl }; ds[ten] = g; };
    const nguoi = (x, y, z) => { const dau = new T.SphereGeometry(0.17, 10, 8); dau.translate(x, y + 0.52, z); return [tru(0.24, 0.65, x, y, z, false, 0.17), dau]; };
    if (bay) {
      const truc = S.UNITS[type].heli;
      them("may", 0x9fb4c0, tru(H * 0.42, L * 0.2, 0, truc ? H * 0.9 : 0, truc ? 0 : -L * 0.36, true));
      them("lai", 0x7fe0a0, ...nguoi(0, H * 0.35, -L * (truc ? 0.3 : 0.12)));
      const c = new T.BoxGeometry(L * 0.9, 0.05, L * 0.12); them("canh", 0x5c87a0, c);
    } else {
      const xilanh = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => tru(0.13, 0.4, s * W * 0.1, H * 0.6, L * (0.27 + i * 0.05), false)));
      them("may", 0x9fb4c0, hop(W * 0.42, H * 0.3, L * 0.2, 0, H * 0.36, L * 0.32), ...xilanh);
      them("dan", 0xe6b04a, ...[...Array(10)].flatMap((_, i) => { const x = (i % 5 - 2) * W * 0.09, y = H * (0.3 + 0.17 * Math.floor(i / 5)), z = L * 0.1; return [tru(0.09, 0.62, x, y, z, true), tru(0.09, 0.26, x, y, z - 0.44, true, 0.01)]; }));
      them("thap", 0x8ea6b5, hop(0.5, 0.42, 1.1, 0, H * 0.95, -L * 0.07), tru(0.12, L * 0.2, 0, H * 0.95, -L * 0.24, true));
      them("lai", 0x7fe0a0, ...nguoi(-W * 0.14, H * 0.36, -L * 0.22), ...nguoi(W * 0.17, H * 0.72, -L * 0.03));
      them("xich", 0x4d6a7c, ...[-1, 1].map((s) => hop(W * 0.13, H * 0.42, L * 0.94, s * W * 0.43, H * 0.21, 0)));
    }
    return ds;
  }
  const HONG = { "Trúng kho đạn": "dan", "Cháy khoang máy": "may", "Trúng khoang máy": "may", "Kẹt tháp pháo": "thap", "Trúng tháp pháo": "thap", "Đứt xích": "xich", "Nổ lốp": "xich", "Cháy động cơ": "may", "Trúng động cơ": "may", "Phi công trúng đạn": "lai", "Gãy cánh": "canh", "Trúng cánh": "canh" };
  function lay(type, team) {
    const k = type + team; if (nho.has(k)) return nho.get(k);
    const g = new T.Group(), xe = dung(type, team), r = ruot(type), bo = [];
    xe.traverse((c) => { if (c.isMesh) { c.material = vo; c.castShadow = false; c.onBeforeRender = () => {}; } if (c.name === "gan") bo.push(c); else if (c.name === "gon") c.visible = true; });
    for (const c of bo) c.removeFromParent(); // chỉ cần bản gọn
    g.add(...Object.values(r), xe);
    nho.set(k, { g, r }); return nho.get(k);
  }
  const vien = new T.Mesh(tru(0.09, 0.9, 0, 0, 0, true, 0.03), mau(0xfff0b0)), vach = new T.Mesh(tru(0.035, 1, 0, 0, 0, true), mau(0xffd34a, 0.8)), cham = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), mau(0xff5a3a)), manh = [...Array(9)].map(() => new T.Mesh(vach.geometry, mau(0xff8a3a, 0.9)));
  canh.add(vien, vach, cham, ...manh);
  const noi = (m, a, b) => { m.visible = a.distanceTo(b) > 0.05; m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.scale.z = a.distanceTo(b); };
  let ca = null; // lần trúng đang chiếu
  function bat(d) { // d: { type, team, f, r, y, vf, vr, vy, dmg, zone, kill }
    const m = lay(d.type, d.team), diem = S.diemVao(d.type, d.f, d.r, d.y, d.vf, d.vr), P = V(diem.r, diem.y, -diem.f), huong = V(d.vr, d.vy, -d.vf);
    if (huong.lengthSq() < 0.01) huong.set(0, -1, 0); huong.normalize();
    if (ca) canh.remove(ca.m.g);
    canh.add(m.g);
    const nay = /nảy|chặn/.test(d.zone), hong = m.r[HONG[d.zone]], L = S.HULL[d.type][0];
    for (const g of Object.values(m.r)) g.userData.vl.color.copy(g.userData.goc);
    // mảnh văng: xuyên thì toả vào trong xe, nảy thì bật ngược lên
    const di = nay ? huong.clone().multiplyScalar(-0.35).add(V(0, 0.9, 0)).normalize() : huong;
    const dich = manh.map((_, i) => P.clone().addScaledVector(di.clone().add(V(Math.sin(i * 2.4) * 0.38, Math.cos(i * 2.4) * 0.3, Math.sin(i * 4.1) * 0.38)).normalize(), L * (nay ? 0.14 : 0.2 + 0.03 * (i % 4))));
    ca = { m, P, huong, hong, dich, L, t: 0, tam: S.UNITS[d.type].loai === "bay" ? 0 : 1.2, goc: Math.atan2(-huong.x, -huong.z) + 0.75 };
    chu.textContent = d.zone + (d.kill ? " · hạ ngay" : ` · −${Math.max(1, Math.round(d.dmg))}`);
    o.classList.toggle("ha", !!d.kill); o.classList.toggle("nay", nay); o.hidden = false;
  }
  function tat() { if (ca) canh.remove(ca.m.g); ca = null; o.hidden = true; }
  function ve(dt) {
    if (!ca) return;
    if ((ca.t += dt) > GIAY) return tat();
    const { t, P, huong, L } = ca, k = Math.min(1, t / BAY), sau = Math.min(1, Math.max(0, t - BAY) / 0.18), xa = P.clone().addScaledVector(huong, -L * 0.8);
    const dau = xa.clone().lerp(P, k);
    vien.visible = k < 1; vien.position.copy(dau); vien.lookAt(dau.clone().sub(huong)); // đầu nhọn của khối ở −z, lookAt quay +z về đích
    noi(vach, xa, dau);
    cham.visible = k === 1; cham.position.copy(P); cham.scale.setScalar(1 + 1.6 * Math.max(0, 1 - (t - BAY) * 4));
    manh.forEach((m, i) => { if (sau > 0) noi(m, P, P.clone().lerp(ca.dich[i], sau)); else m.visible = false; });
    if (ca.hong && k === 1) ca.hong.userData.vl.color.setHex(Math.sin((t - BAY) * 14) > -0.3 ? 0xff2d1c : 0xff9a4a);
    const a = ca.goc + t * 0.16, R = L * 1.75, giua = V(0, ca.tam, 0);
    may.position.set(Math.sin(a) * R, R * 0.42, Math.cos(a) * R).add(giua); may.lookAt(giua);
    const b = o.getBoundingClientRect(), y = innerHeight - b.bottom;
    may.aspect = b.width / b.height; may.updateProjectionMatrix();
    renderer.setScissorTest(true); renderer.setScissor(b.left, y, b.width, b.height); renderer.setViewport(b.left, y, b.width, b.height);
    renderer.render(canh, may);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
  }
  return { bat, ve, tat };
};
