// Mô hình 3D có động tác, dùng chung cho các game nhập vai. Cần three.js (Pho3D), do-hoa/gltf.js, do-hoa/meshopt.js nạp trước.
// Tên động tác đã thống nhất: dung, di, chay, danh, danh2, dau, chet, vui, nhay. Tên mini_* là người, do nhan-vat.js tự dựng.
window.MoHinh = (() => {
  const T = window.Pho3D, may = new NapGLTF.GLTFLoader(), kho = new Map(), goc = new URL("mo-hinh/", document.currentScript.src).href;
  may.setMeshoptDecoder(MeshoptDecoder);
  // Cây lá trong bộ gốc hơi xanh lam: đưa về xanh lá cho hợp đồng cỏ.
  const LA = { leafsGreen: 0x5fae3f, leafsDark: 0x3f8a45, leafsFall: 0xe39a35, grass: 0x6dbb45, woodBark: 0x9a6a45, woodBarkDark: 0x7d5338, dirt: 0x9a8a78, dirtDark: 0x7f7265 };
  function nap(ten) {
    if (!kho.has(ten)) kho.set(ten, MeshoptDecoder.ready.then(() => may.loadAsync(goc + ten + ".glb")).then((g) => {
      g.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        const m = o.material; m.metalness = 0; m.roughness = 0.85;
        if (LA[m.name]) m.color.set(LA[m.name]);
        else if (!m.map && m.name !== "colormap") { const h = {}; m.color.getHSL(h); m.color.setHSL(h.h, Math.min(1, h.s * 1.1), Math.min(0.92, h.l * 1.25 + 0.05)); } // màu gốc hơi tối
      });
      // Đo khi đang đứng yên, vì tư thế gốc có con nằm lệch hẳn.
      const an = Object.fromEntries(g.animations.map((a) => [a.name, a]));
      if (an.dung) { const mx = new T.AnimationMixer(g.scene); mx.clipAction(an.dung).play(); mx.update(0.01); }
      g.scene.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(g.scene, true);
      return { goc: g.scene, an, cao: b.max.y - b.min.y, day: b.min.y, rong: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) };
    }).catch((e) => { kho.delete(ten); throw e; }));
    return kho.get(ten);
  }
  const BAY = new Set("dragon_whelp dragon wyvern bat bee armored_bee fluffy_flyer pebble_flyer jelly_flyer robot_flyer robot_flyer_gun ghost ghost_skull imp".split(" ")); // vỗ cánh thì phải lơ lửng
  // Đổi màu cả con theo một sắc (độ 0..360), giữ sáng tối từng mảng. [sắc, đậm, sáng]
  function nhuom(g, [sac, dam = 1, sang = 1]) {
    g.traverse((o) => {
      if (!o.isMesh || /eye|pupil|white|tooth|teeth|tongue|claw|horn/i.test(o.material.name)) return;
      const h = {}; o.material = o.material.clone(); o.material.color.getHSL(h);
      if (o.material.map) o.material.color.setHSL(sac / 360, Math.min(1, 0.6 * dam), 0.6).multiplyScalar(sang);
      else o.material.color.setHSL(sac / 360 + (h.h - 0.5) * 0.06, Math.min(1, (0.25 + h.s * 0.75) * dam), Math.min(0.9, h.l * sang));
    });
  }
  // Tạo một con: { g: nhóm để đặt vào cảnh, choi(ten, {lap, xong}), buoc(dt) }. cao: chiều cao mong muốn.
  async function tao(ten, { cao = 1, mau = null, dep = 1, ao = "baba" } = {}) {
    if (ten.startsWith("mini_")) return NhanVat.tao(ten, { cao, ao, mau });
    const k = await nap(ten), than = NapGLTF.clone(k.goc), g = new T.Group();
    const s = cao / k.cao; than.scale.multiplyScalar(s); than.position.y = -k.day * s + (BAY.has(ten) ? cao * 0.32 : 0);
    if (mau) nhuom(than, mau); if (Object.keys(k.an).length) NhanVat.net(than); // chỉ con vật sống mới có viền
    if (dep !== 1) than.scale.x *= dep;
    g.add(than);
    const mx = new T.AnimationMixer(than); let dang = null, ten0 = "", het = null;
    mx.addEventListener("finished", () => { const f = het; het = null; f?.(); });
    const o = {
      g, than, k, cao, ten,
      xuong: (t) => than.getObjectByName(t),
      co: (t) => !!k.an[t],
      choi(t, { lap = true, toc = 1, xong = null, tron = 0.18 } = {}) {
        const a = k.an[t] || (t === "chay" && k.an.di) || (t === "di" && (k.an.chay || k.an.dung)) || (t === "danh2" && k.an.danh) || (t === "danh" && k.an.danh2) || (t === "nem" && (k.an.danh || k.an.danh2)) || k.an.dung;
        if (!a) { xong?.(); return 0; }
        if (lap && ten0 === t) { dang.timeScale = toc; return a.duration; }
        const m = mx.clipAction(a); het = null; m.reset(); m.timeScale = toc; m.setLoop(lap ? T.LoopRepeat : T.LoopOnce); m.clampWhenFinished = !lap;
        if (dang && dang !== m) m.crossFadeFrom(dang, tron, false);
        m.play(); dang = m; ten0 = lap ? t : ""; het = xong;
        return a.duration / toc;
      },
      buoc(dt) { mx.update(dt); },
      bo() { mx.stopAllAction(); mx.uncacheRoot(than); g.removeFromParent(); },
    };
    o.choi("dung"); mx.update(Math.random() * 2);
    return o;
  }
  // Rải nhiều bản của một vật đứng yên bằng một lần vẽ. ds: [x, z, cỡ, xoay, y?]. mau: { tên vật liệu: màu }.
  async function rai(ten, ds, { cao = 1, mau = {}, bong = true, xuyen = false } = {}) {
    const that = await CanhThat.thay(ten, ds, { cao, mau, bong }); if (that) return that;
    const k = await nap(ten), g = new T.Group(), m = new T.Matrix4(), q = new T.Quaternion(), truc = new T.Vector3(0, 1, 0), s0 = cao / k.cao;
    k.goc.updateMatrixWorld(true);
    k.goc.traverse((o) => {
      if (!o.isMesh || !ds.length) return;
      const vl = o.material.clone(); if (mau[vl.name]) vl.color.set(mau[vl.name]); if (xuyen) CanhXa.xuyen(vl);
      const n = new T.InstancedMesh(o.geometry, vl, ds.length); n.castShadow = bong; n.receiveShadow = true;
      ds.forEach(([x, z, s = 1, r = 0, y = 0], i) => { m.compose(new T.Vector3(x, y - k.day * s0 * s, z), q.setFromAxisAngle(truc, r), new T.Vector3(1, 1, 1).multiplyScalar(s0 * s)).multiply(o.matrixWorld); n.setMatrixAt(i, m); });
      n.computeBoundingSphere(); g.add(n);
    });
    return g;
  }
  return { nap, tao, rai, nhuom };
})();
