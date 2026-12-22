// Dùng chung cho game 3D (Loạn chiến, Chiến sĩ): gộp mô hình, vẽ khói một lần, tự hạ độ nét khi máy yếu, chạy tiếp khi ẩn tab.
((root, make) => { const api = make(); if (typeof module === "object") module.exports = api; else root.NheMay = api; })(globalThis, () => {
  // Gộp mọi mesh con của group thành vài mesh (mỗi vật liệu một mesh). Vật liệu Lambert trơn được nướng màu vào đỉnh nên
  // cả mô hình chỉ còn một lần vẽ. keep: các nhóm có chuyển động riêng (tháp pháo, cánh quạt, chân), không gộp vào thân.
  const lam = new Map();
  function gop(T, group, keep = []) {
    group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert(), sets = new Map(), used = [];
    const visit = (o) => {
      if (keep.includes(o)) return;
      if (o.isMesh && !o.isInstancedMesh && !o.geometry.attributes.color) {
        const m = o.material, plain = m.isMeshLambertMaterial && !m.transparent && !m.map;
        const key = (plain ? "lam" + m.flatShading + m.side : m.uuid) + o.castShadow + o.receiveShadow;
        if (!sets.has(key)) sets.set(key, { plain, m, o, list: [] });
        sets.get(key).list.push(o);
        used.push(o);
      }
      for (const c of o.children) visit(c);
    };
    visit(group);
    for (const { plain, m, o: first, list } of sets.values()) {
      const pos = [], nor = [], col = [], idx = [];
      for (const o of list) {
        const g = o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)), base = pos.length / 3, n = g.attributes.position.count, c = o.material.color;
        for (const v of g.attributes.position.array) pos.push(v);
        for (const v of g.attributes.normal.array) nor.push(v);
        if (plain) for (let i = 0; i < n; i++) col.push(c.r, c.g, c.b);
        if (g.index) for (const i of g.index.array) idx.push(base + i); else for (let i = 0; i < n; i++) idx.push(base + i);
        g.dispose();
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      if (plain) g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      let mt = m;
      if (plain) {
        const k = m.flatShading + "|" + m.side;
        if (!lam.has(k)) lam.set(k, new T.MeshLambertMaterial({ vertexColors: true, flatShading: m.flatShading, side: m.side }));
        mt = lam.get(k);
      }
      const mesh = new T.Mesh(g, mt);
      mesh.castShadow = first.castShadow; mesh.receiveShadow = first.receiveShadow;
      group.add(mesh);
    }
    for (const o of used) { o.removeFromParent(); o.geometry.dispose(); }
    return group;
  }

  // Khói, lửa, tia nổ: tất cả vẽ bằng một InstancedMesh. Đầy chỗ thì cụm cũ nhất nhường chỗ.
  function khoi(T, scene, max) {
    const geo = new T.IcosahedronGeometry(1, 1), rgba = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    geo.setAttribute("color", rgba);
    const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }), max);
    mesh.count = 0; mesh.frustumCulled = false;
    scene.add(mesh);
    const a = mesh.instanceMatrix.array, c = new T.Color();
    let list = [];
    return {
      get count() { return list.length; },
      add(p, r, color, life, rise = 0) {
        if (list.length >= max) list.shift();
        c.set(color);
        list.push({ x: p.x, y: p.y, z: p.z, r, life, rise, t: 0, cr: c.r, cg: c.g, cb: c.b });
      },
      step(dt) {
        list = list.filter((f) => (f.t += dt) < f.life);
        list.forEach((f, i) => {
          const k = f.t / f.life, s = f.r * (0.38 + k), o = i * 16;
          f.y += f.rise * dt;
          a[o] = a[o + 5] = a[o + 10] = s; a[o + 12] = f.x; a[o + 13] = f.y; a[o + 14] = f.z; a[o + 15] = 1;
          rgba.setXYZW(i, f.cr, f.cg, f.cb, 1 - k);
        });
        mesh.count = list.length;
        mesh.instanceMatrix.needsUpdate = rgba.needsUpdate = true;
      },
      clear() { list = []; mesh.count = 0; },
    };
  }

  // Đo tốc độ khung hình, máy đuối (dưới ~40 khung/giây) thì hạ dần một nấc. dt: giây thật giữa hai khung.
  function tuChinh(maxLevel, apply) {
    let level = 0, sum = 0, n = 0;
    return (dt, active) => {
      if (!active || dt > 0.25) { sum = n = 0; return level; } // vừa đổi tab hoặc đang nạp: không tính
      sum += dt;
      if (++n < 90) return level;
      const slow = sum / n > 1 / 40;
      sum = n = 0;
      if (slow && level < maxLevel) apply(++level);
      return level;
    };
  }

  // Chủ phòng online chuyển tab: trình duyệt ngừng vẽ, Worker vẫn đếm nhịp để trận không đứng với người khác.
  function chayNgam(fn) {
    let w = null, last = 0;
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) { w?.terminate(); w = null; return; }
      last = performance.now();
      w = new Worker(URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 50)"])));
      w.onmessage = () => { const t = performance.now(); fn(Math.min(0.1, (t - last) / 1000)); last = t; };
    });
  }

  // Độ nhạy nhìn: một thanh kéo trong bảng chọn (#nhay), nhớ trên máy.
  function doNhay(el) {
    let v = 1;
    try { v = Number(localStorage.getItem("ngoc.do-nhay")) || 1; } catch { /* chế độ riêng tư */ }
    el.value = v;
    el.oninput = () => { v = Number(el.value); try { localStorage.setItem("ngoc.do-nhay", v); } catch { /* chế độ riêng tư */ } };
    return () => v;
  }
  return { gop, khoi, tuChinh, chayNgam, doNhay };
});
