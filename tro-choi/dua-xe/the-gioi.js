// Bản đồ thật ở bất kỳ đâu: tải ô bản đồ OpenStreetMap (qua OpenFreeMap) quanh chỗ xe đang chạy rồi dựng thành phố từng ô nhỏ.
// Toạ độ game tính bằng mét quanh điểm xuất phát: x về đông, z về nam.
const NGUON = "https://tiles.openfreemap.org/planet", Z14 = 2 ** 14, CHIA = 6, DAU_VIET = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const RONG = { motorway: 11.5, trunk: 11, primary: 10.5, secondary: 10, tertiary: 8.5, minor: 6.5, service: 4.2, track: 3.6, raceway: 12 };
let khoO; // thư viện đọc ô bản đồ và địa chỉ ô, chỉ tải một lần

async function moKho() {
  if (globalThis.DOC_O) return globalThis.DOC_O;
  const [v, p, tj] = await Promise.all([import("https://cdn.jsdelivr.net/npm/@mapbox/vector-tile@2.0.3/+esm"), import("https://cdn.jsdelivr.net/npm/pbf@4.0.1/+esm"), fetch(NGUON).then(r => r.json())]);
  const Pbf = p.default || p.PbfReader;
  return { mau: tj.tiles[0], doc: b => new v.VectorTile(new Pbf(b)) };
}

// Cắt đa giác và đường theo khung [x0, z0, x1, z1].
function catVung(p, [x0, z0, x1, z1]) {
  for (const [k, g, dau] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
    const ra = [];
    p.forEach((b, i) => {
      const a = p.at(i - 1), ta = (a[k] - g) * dau >= 0, tb = (b[k] - g) * dau >= 0;
      if (ta !== tb) { const t = (g - a[k]) / (b[k] - a[k]); ra.push([a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t]); }
      if (tb) ra.push(b);
    });
    p = ra; if (p.length < 3) return [];
  }
  return p;
}
function catDuong(p, [x0, z0, x1, z1]) {
  const ra = []; let dang = null;
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i-1], dx = p[i][0] - ax, dz = p[i][1] - az; let t0 = 0, t1 = 1;
    for (const [d, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) { if (!d) { if (q < 0) t0 = 2; } else if (d < 0) t0 = Math.max(t0, q / d); else t1 = Math.min(t1, q / d); }
    if (t0 >= t1) { dang = null; continue; }
    if (!dang || t0 > 0) ra.push(dang = [[ax + dx*t0, az + dz*t0]]);
    dang.push([ax + dx*t1, az + dz*t1]);
    if (t1 < 1) dang = null;
  }
  return ra;
}
const dienTich = p => p.reduce((t, b, i) => { const a = p.at(i - 1); return t + a[0]*b[1] - b[0]*a[1]; }, 0) / 2;
const trongVung = (p, x, z) => { let t = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0]-p[i][0]) * (z-p[i][1]) / (p[j][1]-p[i][1]) + p[i][0]) t = !t; return t; };
const chieu = (x, z, a, b) => { const dx = b[0]-a[0], dz = b[1]-a[1], t = Math.max(0, Math.min(1, ((x-a[0])*dx + (z-a[1])*dz) / (dx*dx + dz*dz || 1))); return [Math.hypot(x-a[0]-dx*t, z-a[1]-dz*t), a[0]+dx*t, a[1]+dz*t, Math.atan2(dz, dx), t]; };
// Lưới tra nhanh các đoạn thẳng gần một điểm.
function luoi(O) {
  const m = new Map();
  return {
    them(x0, z0, x1, z1, v) { for (let i = Math.floor(x0/O); i <= Math.floor(x1/O); i++) for (let j = Math.floor(z0/O); j <= Math.floor(z1/O); j++) { const k = i + "|" + j; (m.get(k) || m.set(k, []).get(k)).push(v); } },
    o: (x, z) => m.get(Math.floor(x/O) + "|" + Math.floor(z/O)) || [],
  };
}

// coHam: có vẽ đường hầm không (chỉ cần khi đường đua chạy qua hầm, vì game không có cao độ).
function taoTheGioi(THREE, la0, lo0, coHam) {
  const oX = lo => (lo + 180) / 360 * Z14, oY = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * Z14;
  const X0 = oX(lo0), Y0 = oY(la0), M = 40075016.686 * Math.cos(la0 * Math.PI / 180) / Z14, CANH = M / CHIA;
  const sang = (la, lo) => [(oX(lo) - X0) * M, (oY(la) - Y0) * M];
  const nguoc = (x, z) => [Math.atan(Math.sinh(Math.PI * (1 - 2 * (z / M + Y0) / Z14))) * 180 / Math.PI, (x / M + X0) / Z14 * 360 - 180];
  const o = new Map(), manh = new Map(), nhom = THREE && new THREE.Group(); // o: ô bản đồ đã tải, manh: ô phố đã dựng

  function taiO(tx, ty) {
    const k = tx + "|" + ty;
    if (o.has(k)) return o.get(k).hua;
    const muc = {}; o.set(k, muc);
    return muc.hua = (async () => {
      khoO ??= moKho().catch(e => { khoO = null; throw e; });
      const { mau, doc } = await khoO, r = await fetch(mau.replace("{z}", 14).replace("{x}", (tx % Z14 + Z14) % Z14).replace("{y}", ty));
      if (!r.ok && r.status !== 404 && r.status !== 204) throw new Error("ô bản đồ " + r.status);
      const b = r.ok ? new Uint8Array(await r.arrayBuffer()) : [];
      return muc.du = docO(b.length ? doc(b).layers : {}, tx, ty);
    })().catch(e => { setTimeout(() => o.delete(k), 4000); throw e; }); // lát nữa thử lại
  }

  function docO(lop, tx, ty) {
    const du = { duong: [], ten: [], nha: [], nuoc: [], xanh: [], cat: [], dan: [], bien: [] }, gx = (tx - X0) * M, gz = (ty - Y0) * M, khung = [gx, gz, gx + M, gz + M];
    const moi = (ten, ham) => { const l = lop[ten]; for (let i = 0; l && i < l.length; i++) { const f = l.feature(i); ham(f.properties, () => f.loadGeometry().map(v => v.map(q => [gx + q.x / f.extent * M, gz + q.y / f.extent * M])), f); } };
    const vung = (hinh, ham) => { // vòng ngoài và các lỗ của nó
      let v; for (const p of hinh()) { if (p.length > 3 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]) p.pop(); if (p.length < 3) continue; if (dienTich(p) > 0) { v = [p, []]; ham(v); } else v?.[1].push(p); }
    };
    moi("transportation", (p, hinh) => {
      let r = RONG[p.class]; if (!r || p.brunnel === "tunnel" && !(coHam && p.class !== "service")) return;
      if (p.ramp) r = 6.5; else if (!p.oneway && /trunk|primary|motorway/.test(p.class)) r = 14;
      if (p.oneway && /minor|tertiary/.test(p.class)) r = Math.max(5.5, r - 1);
      for (const q of hinh()) for (const d of catDuong(q, khung)) du.duong.push({ r, lop: p.class, cau: p.brunnel === "bridge" ? 1 : 0, mot: p.oneway ? 1 : 0, p: d });
    });
    moi("transportation_name", (p, hinh) => { const ten = p.name || p["name:latin"] || p.ref; if (ten && RONG[p.class]) for (const q of hinh()) du.ten.push([p.name && p["name:latin"] && !DAU_VIET.test(p.name) ? p["name:latin"] : ten, q]); });
    du.viet = du.ten.filter(t => DAU_VIET.test(t[0])).length > du.ten.length * .25;
    moi("building", (p, hinh) => { if (!(p.render_min_height > 2)) vung(hinh, v => { if (dienTich(v[0]) > 8) du.nha.push([p.render_height || 5, v[0]]); }); });
    moi("water", (p, hinh) => { if (p.brunnel !== "tunnel") vung(hinh, v => du.nuoc.push(v)); });
    moi("landcover", (p, hinh) => vung(hinh, v => { if (p.class === "sand") du.cat.push(v[0]); else if (/wood|grass|farmland|wetland/.test(p.class)) du.xanh.push([v[0], p.class === "wood" ? 1 : p.class === "grass" ? .5 : .08]); }));
    moi("park", (p, hinh, f) => { if (f.type === 3) vung(hinh, v => du.xanh.push([v[0], .6])); });
    moi("landuse", (p, hinh) => vung(hinh, v => { if (/pitch|cemetery|stadium/.test(p.class)) du.xanh.push([v[0], 0]); else if (/residential|commercial|retail|industrial|suburb|quarter|neighbourhood/.test(p.class)) du.dan.push(v[0]); }));
    moi("poi", (p, hinh) => { const q = hinh()[0][0], ten = du.viet || !p["name:latin"] ? p.name : p["name:latin"]; if (ten && q[0] >= gx && q[0] < gx + M && q[1] >= gz && q[1] < gz + M && !/bus|gate|bollard|rail|entrance|toll/.test(p.class + p.subclass)) du.bien.push([q[0], q[1], ten.slice(0, 34), p.rank || 99]); });
    du.bien.sort((a, b) => a[3] - b[3]);
    du.gan = luoi(30); // các đoạn đường trong ô bản đồ, để nhà mới không đè lên đường
    for (const d of du.duong) for (let i = 1; i < d.p.length; i++) { const [a, b] = [d.p[i-1], d.p[i]], v = d.r/2 + 14; du.gan.them(Math.min(a[0], b[0]) - v, Math.min(a[1], b[1]) - v, Math.max(a[0], b[0]) + v, Math.max(a[1], b[1]) + v, [a, b, d]); }
    return du;
  }
  const duongGan = (ds, x, z, tru) => { let tot = [1e9]; for (const [a, b, d] of ds) { if (d === tru) continue; const c = chieu(x, z, a, b); if (c[0] - d.r/2 < tot[0]) tot = [c[0] - d.r/2, c[1], c[2], c[3], d]; } return tot; };

  // Gom dữ liệu của một ô phố rộng khoảng 400 m thành dạng dungPho hiểu được.
  function gomManh(du, i, j) {
    const nen = [i * CANH - X0 % (1 / CHIA) * M, j * CANH - Y0 % (1 / CHIA) * M]; nen.push(nen[0] + CANH, nen[1] + CANH);
    const trong = (x, z) => x >= nen[0] && x < nen[2] && z >= nen[1] && z < nen[3], R = p => p.flatMap(q => [q[0] * 10, q[1] * 10]);
    const cham = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of p) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return a < nen[2] && c > nen[0] && b < nen[3] && d > nen[1]; };
    const cat = p => cham(p) ? catVung(p, nen) : [], viet = du.viet;
    const duong = du.duong.filter(d => cham(d.p)).flatMap(d => catDuong(d.p, nen).map(p => ({ ...d, p, goc: d })));
    const nuoc = du.nuoc.map(([p, lo]) => [cat(p), lo.map(cat).filter(q => q.length)]).filter(v => v[0].length), xanh = du.xanh.map(([p, c]) => [cat(p), c]).filter(v => v[0].length);
    const oNuoc = (x, z) => nuoc.some(([p, lo]) => trongVung(p, x, z) && !lo.some(q => trongVung(q, x, z)));
    const nha = [], chiem = luoi(12), giu = (cao, p) => { const xs = p.map(q => q[0]), zs = p.map(q => q[1]), n = [cao, p, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; nha.push(n); chiem.them(n[2], n[3], n[4], n[5], n); };
    for (const [cao, p] of du.nha) {
      const x = p.reduce((t, q) => t + q[0], 0) / p.length, z = p.reduce((t, q) => t + q[1], 0) / p.length;
      if (!trong(x, z)) continue;
      const s = dienTich(p); // 5 m là số mặc định khi bản đồ không ghi chiều cao
      giu(cao !== 5 ? cao : (s < 260 ? chon([2, 2, 3, 3, 4, 5]) : s < 1200 ? chon([2, 3, 4, 5]) : chon([2, 3, 4])) * 3.4, p);
    }
    const vuong = (x, z, lui) => { const g = duongGan(du.gan.o(x, z), x, z); return g[0] < lui || chiem.o(x, z).some(n => x > n[2] - .3 && x < n[4] + .3 && z > n[3] - .3 && z < n[5] + .3) || oNuoc(x, z); };
    // Việt Nam nhiều nơi bản đồ chưa vẽ nhà: xếp nhà ống dọc hai bên đường, dày ở khu dân cư.
    if (viet) for (const d of duong) {
      if (d.cau || /motorway|track/.test(d.lop) || d.r === 6.5 && d.lop === "trunk") continue;
      for (const s of [1, -1]) for (let k = 1; k < d.p.length; k++) {
        const [ax, az] = d.p[k-1], [bx, bz] = d.p[k], L = Math.hypot(bx-ax, bz-az), tx = (bx-ax) / L, tz = (bz-az) / L, nx = -tz * s, nz = tx * s;
        for (let u = 1; u < L - 3;) {
          const w = chon([4, 4, 4.5, 5, 5, 6, 8]), sau = chon([11, 13, 15]), t0 = d.r/2 + (d.r > 9 ? 4 : d.r > 5 ? 2.2 : 1), q = (a, b) => [ax + tx*a + nx*b, az + tz*a + nz*b], g = q(u + w/2, t0 + sau/2);
          u += w;
          if (!trong(...g) || u > L) continue;
          const dan = du.dan.some(p => trongVung(p, ...g)), day = dan ? .93 : /trunk|primary|secondary/.test(d.lop) ? .62 : .35;
          if (nn() > day || xanh.some(([p]) => trongVung(p, ...g))) { u += dan ? 0 : 3; continue; }
          const p = [q(u - w, t0), q(u, t0), q(u, t0 + sau), q(u - w, t0 + sau)], thu = [...p, q(u - w/2, t0), q(u - w/2, t0 + sau/2), q(u - w/2, t0 + sau)].map(([x, z]) => [x + (g[0]-x) * .08, z + (g[1]-z) * .08]);
          if (thu.some(([x, z]) => vuong(x, z, 1))) continue;
          giu(chon([1, 2, 2, 3, 3, 4, 5]) * 3.4, p);
        }
      }
    }
    const den = [], cay = [], xeDau = [];
    duong.forEach((d, id) => {
      if (d.lop === "track") return;
      let du_ = ngau(2, 8), n = 0;
      for (let k = 1; k < d.p.length; k++) {
        const [ax, az] = d.p[k-1], [bx, bz] = d.p[k], L = Math.hypot(bx-ax, bz-az), h = Math.atan2(bz-az, bx-ax), tai = (u, o) => [ax + Math.cos(h)*u - Math.sin(h)*o, az + Math.sin(h)*u + Math.cos(h)*o];
        for (; du_ < L; du_ += 6, n++) for (const s of [1, -1]) {
          const le = (d.r/2 + (d.r > 9 ? 1.5 : .9)) * s, c = tai(du_, le);
          if (duongGan(du.gan.o(...c), ...c, d.goc)[0] < .8) continue;
          if (d.r > 5 && n % 6 === 0 && (s > 0) === (n % 12 === 0)) den.push([...c, 1, -h + (s > 0 ? 0 : Math.PI), id]);
          else if (d.cau || d.r < 5) continue;
          else if (n % 2 && nn() < (d.r > 8 ? .55 : .25)) cay.push(...c);
          else if (viet && nn() < .1) for (let m = 0; m < ngau(1, 6); m++) xeDau.push([...tai(du_ + m * .62 - 1.5, (d.r/2 + 1.9) * s), 1, -h + Math.PI/2 * s + ngau(-.1, .1)]);
        }
        du_ -= L;
      }
    });
    for (const [p, day] of xanh) { // rừng, công viên
      const xs = p.map(q => q[0]), zs = p.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), e = Math.max(...zs);
      for (let n = Math.min(260, (b-a) * (e-c) / 130 * day); n > 0; n--) { const x = ngau(a, b), z = ngau(c, e); if (trongVung(p, x, z) && !vuong(x, z, 3)) cay.push(x, z); }
    }
    // Biển tên thật: gắn lên bức tường gần con đường gần nhất.
    const bien = [], co = new Set();
    for (const [x, z, ten] of du.bien) {
      if (bien.length >= 32) break;
      if (!trong(x, z)) continue;
      const [kc, rx, rz] = duongGan(du.gan.o(x, z), x, z); if (kc > 13) continue;
      const toi = (n) => Math.hypot(Math.max(n[2] - x, 0, x - n[4]), Math.max(n[3] - z, 0, z - n[5])), n = nha.reduce((t, n) => toi(n) < 9 && (!t || toi(n) < toi(t)) ? n : t, null);
      if (n && !co.has(n)) {
        co.add(n);
        const ds = n[1].map((b, i) => { const a = n[1].at(i - 1); return { a, b, L: Math.hypot(b[0]-a[0], b[1]-a[1]), kc: Math.hypot((a[0]+b[0])/2 - rx, (a[1]+b[1])/2 - rz) }; }).filter(c => c.L > 2.4), c = ds.sort((u, v) => u.kc - v.kc)[0];
        if (c) { const mx = (c.a[0]+c.b[0])/2, mz = (c.a[1]+c.b[1])/2; let h = Math.atan2(c.b[1]-c.a[1], c.b[0]-c.a[0]), nx = -Math.sin(h), nz = Math.cos(h); if (nx*(rx-mx) + nz*(rz-mz) < 0) { h += Math.PI; nx = -nx; nz = -nz; } bien.push([mx + nx*.25, mz + nz*.25, h, Math.min(c.L, 9), 3.65, ten]); }
      }
    }
    return { nen, duong: duong.map(d => [d.r * 10, 0, d.cau, d.mot, R(d.p), /motorway|trunk|track/.test(d.lop) ? (viet && d.lop === "trunk" ? 2.4 : 1) : d.r < 5 ? .3 : 2.6]), pho: [""], nha: nha.map(([c, p]) => [c, R(p)]), nuoc: nuoc.map(([p, lo]) => [R(p), lo.map(R)]), xanh: xanh.map(([p]) => R(p)), cat: du.cat.map(cat).filter(p => p.length).map(R), cay: cay.map(v => v * 10), den, xeDau, bien, tay: !viet };
  }

  const viTri = (x, z) => [Math.floor((x / M + X0) * CHIA), Math.floor((z / M + Y0) * CHIA)], G0 = [Math.floor(X0 * CHIA), Math.floor(Y0 * CHIA)];
  function dungManh(i, j) {
    const k = i + "|" + j, du = o.get(Math.floor(i / CHIA) + "|" + Math.floor(j / CHIA))?.du;
    if (manh.has(k) || !du) return false;
    gieo(i * 73856093 ^ j * 19349663);
    const m = dungPho(THREE, gomManh(du, i - G0[0], j - G0[1])); Object.assign(m, { i, j });
    manh.set(k, m); nhom.add(m.nhom);
    return true;
  }
  const can = (x, z, h) => { // các ô cần có, gần trước xa sau, nhìn thêm về phía trước
    const [i, j] = viTri(x, z), ds = new Map(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) ds.set((i+a) + "|" + (j+b), [i+a, j+b]);
    for (const l of [0, -.5, .5]) { const [a, b] = viTri(x + Math.cos(h + l) * CANH * 1.7, z + Math.sin(h + l) * CANH * 1.7); ds.set(a + "|" + b, [a, b]); }
    return [...ds.values()].sort((u, v) => Math.hypot(u[0]-i, u[1]-j) - Math.hypot(v[0]-i, v[1]-j));
  };
  const tg = {
    nhom, lo: [], vong: false, dau: 0, dai: 0, ten: "", sang, nguoc, manh, taiO, o, M,
    get duong() { return [...manh.values()].flatMap(m => m.duong); }, get nuocPoly() { return [...manh.values()].flatMap(m => m.nuocPoly); },
    get khung() { const k = [...manh.values()].map(m => m.khung); return [Math.min(...k.map(q => q[0])), Math.min(...k.map(q => q[1])), Math.max(...k.map(q => q[2])), Math.max(...k.map(q => q[3]))]; },
    tim(x, z) { let tot = { kc: 1e9 }; for (const m of manh.values()) { const t = m.tim(x, z); if (t.kc < tot.kc) tot = t; } return tot; },
    chamNha(x, z) { for (const m of manh.values()) if (m.chamNha(x, z)) return true; return false; },
    chamNuoc(x, z) { for (const m of manh.values()) if (m.chamNuoc(x, z)) return true; return false; },
    ngoai(x, z) { return !manh.has(viTri(x, z).join("|")); },
    tenPho(x, z) { // tên đường thật gần nhất
      const du = o.get(Math.floor(x / M + X0) + "|" + Math.floor(z / M + Y0))?.du; let tot = [16, ""];
      for (const [ten, p] of du?.ten || []) for (let i = 1; i < p.length; i++) { const a = p[i-1], b = p[i]; if (Math.min(a[0], b[0]) - 16 > x || Math.max(a[0], b[0]) + 16 < x || Math.min(a[1], b[1]) - 16 > z || Math.max(a[1], b[1]) + 16 < z) continue; const c = chieu(x, z, a, b)[0]; if (c < tot[0]) tot = [c, ten]; }
      return tot[1];
    },
    // Dựng đủ các ô quanh một chỗ rồi mới cho chạy.
    async moO(x, z, h = 0) {
      const ds = can(x, z, h);
      await Promise.all([...new Set(ds.map(([i, j]) => Math.floor(i / CHIA) + "|" + Math.floor(j / CHIA)))].map(k => taiO(...k.split("|").map(Number))));
      for (const [i, j] of ds) { if (dungManh(i, j)) await new Promise(r => setTimeout(r)); }
    },
    // Gọi mỗi khung hình: thêm nhiều nhất một ô mới, bỏ ô đã xa. Trả về true khi bản đồ nhỏ cần vẽ lại.
    capNhat(x, z, h) {
      const [ci, cj] = viTri(x, z);
      for (const [i, j] of can(x, z, h)) {
        if (manh.has(i + "|" + j)) continue;
        taiO(Math.floor(i / CHIA), Math.floor(j / CHIA)).catch(() => {});
        if (dungManh(i, j)) { for (const [k, m] of manh) if (Math.hypot(m.i - ci, m.j - cj) > 3) { nhom.remove(m.nhom); boPho(m.nhom); manh.delete(k); } return true; }
      }
      return false;
    },
    // Đường ngắn nhất qua các mốc theo đường thật, ưu tiên đường lớn.
    async timDuong(moc, vong) {
      const d = moc.map(([la, lo]) => sang(la, lo)); if (vong) d.push(d[0]);
      const xs = d.map(q => q[0] / M + X0), ys = d.map(q => q[1] / M + Y0), le = .12, hen = [];
      for (let a = Math.floor(Math.min(...xs) - le); a <= Math.max(...xs) + le; a++) for (let b = Math.floor(Math.min(...ys) - le); b <= Math.max(...ys) + le; b++) hen.push(taiO(a, b));
      const doan = (await Promise.all(hen)).flatMap(u => u.duong.filter(v => v.lop !== "track").flatMap(v => v.p.slice(1).map((b, i) => [v.p[i], b, v])));
      const dinh = [], gan = luoi(6), soDinh = q => { for (const n of gan.o(...q)) if (Math.hypot(dinh[n][0] - q[0], dinh[n][1] - q[1]) < 1.6) return n; dinh.push([q[0], q[1], []]); gan.them(q[0] - 1.6, q[1] - 1.6, q[0] + 1.6, q[1] + 1.6, dinh.length - 1); return dinh.length - 1; };
      for (const s of doan) { s.push(soDinh(s[0]), soDinh(s[1])); }
      // Đỉnh nằm giữa đoạn khác là ngã ba: tách đoạn đó ra.
      const luoiDinh = luoi(40); dinh.forEach((q, n) => luoiDinh.them(q[0], q[1], q[0], q[1], n));
      for (const [a, b, v, na, nb] of doan) {
        const giua = new Set(), L = Math.hypot(b[0]-a[0], b[1]-a[1]); for (let u = 0; u <= L + 40; u += 30) { const t = Math.min(1, u / (L || 1)), x = a[0] + (b[0]-a[0])*t, z = a[1] + (b[1]-a[1])*t; for (const ox of [-40, 0, 40]) for (const oz of [-40, 0, 40]) for (const n of luoiDinh.o(x + ox, z + oz)) giua.add(n); }
        const chuoi = [[0, na], [1, nb]]; for (const n of giua) if (n !== na && n !== nb) { const c = chieu(dinh[n][0], dinh[n][1], a, b); if (c[0] < 1.6) chuoi.push([c[4], n]); }
        chuoi.sort((u, w) => u[0] - w[0]);
        for (let i = 1; i < chuoi.length; i++) { const u = chuoi[i-1][1], w = chuoi[i][1], g = Math.hypot(dinh[u][0]-dinh[w][0], dinh[u][1]-dinh[w][1]) * (v.r < 5 ? 4 : v.r < 8 ? 1.6 : 1); dinh[u][2].push([w, g, v.r]); dinh[w][2].push([u, g, v.r]); }
      }
      const moCho = ([x, z]) => dinh.reduce((t, q, n) => { const k = q[2].some(c => c[2] > 5) ? Math.hypot(q[0]-x, q[1]-z) : 1e9; return k < t[0] ? [k, n] : t; }, [1e9, 0])[1];
      const ra = [];
      for (let i = 1, tu = moCho(d[0]); i < d.length; i++) {
        const den = moCho(d[i]), xa = new Map([[tu, 0]]), truoc = new Map(), cho = [[0, tu]], xong = new Set();
        while (cho.length) { // hàng đợi nhị phân
          const [g, n] = cho[0], cuoi = cho.pop(); if (cho.length) { let k = 0; for (;;) { let c = 2*k + 1; if (c >= cho.length) break; if (c + 1 < cho.length && cho[c+1][0] < cho[c][0]) c++; if (cho[c][0] >= cuoi[0]) break; cho[k] = cho[c]; k = c; } cho[k] = cuoi; }
          if (n === den) break; if (xong.has(n)) continue; xong.add(n);
          for (const [w, dg, r] of dinh[n][2]) { const t = g + dg; if (t < (xa.get(w) ?? 1e12)) { xa.set(w, t); truoc.set(w, [n, r]); let k = cho.push([t, w]) - 1; while (k) { const c = (k - 1) >> 1; if (cho[c][0] <= t) break; cho[k] = cho[c]; k = c; } cho[k] = [t, w]; } }
        }
        if (den !== tu && !truoc.has(den)) throw new Error("Không có đường nối hai mốc");
        const p = []; for (let n = den, r = 8; ; ) { const t = truoc.get(n); r = t?.[1] || r; p.push([dinh[n][0], dinh[n][1], r]); if (n === tu) break; n = t[0]; }
        ra.push(...p.reverse().slice(ra.length ? 1 : 0)); tu = den;
      }
      if (vong) ra.pop();
      return ra.filter((q, i) => !i || Math.hypot(q[0]-ra[i-1][0], q[1]-ra[i-1][1]) > .5);
    },
    bo() { for (const m of manh.values()) boPho(m.nhom); manh.clear(); o.clear(); },
  };
  return tg;
}
