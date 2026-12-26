// Thú máy: mỗi con tự đói, khát, đi đàn, trốn, săn, uống nước, ngủ đêm. Hết con thì con khác tới thay, luôn thả ngoài tầm mắt.
// c.may = { viec: { k: "di" | "chay" | "san" | "an" | "uong" | "nghi", … }, nghi: giây tới lần nghĩ kế tiếp, cha: con đầu đàn }
let soDan = 0;
const vungCo = { rung: ["rung"], dong: ["dong"], nui: ["nui"], bai: ["bai"], dam: ["dam"], song: ["song"] };
function choTha(L, xa) {
  for (let i = 0; i < 300; i++) {
    const x = rd(-440, 440),
      z = rd(-440, 440),
      h = caoDat(x, z),
      v = DH.vung(x, z, h);
    if (!L.vung.some((k) => vungCo[k].includes(v)) || h < (L.boi ? -1.2 : 0.3) || h > 60) continue;
    if (tg.con.some((b) => (b === tg.toi || b.xa !== undefined) && Math.hypot(x - b.x, z - b.z) < xa)) continue;
    return [x, z];
  }
  return null;
}
function thaDan(loai, n, xa) {
  const L = LOAI[loai],
    cho = choTha(L, xa);
  if (!cho) return;
  const id = ++soDan;
  let cha = null;
  for (let i = 0; i < n; i++) {
    const lon = i && Math.random() < 0.35 ? rd(0.15, 0.45) : rd(0.7, 1),
      c = themCon(loai, lon, cho[0] + rd(-7, 7), cho[1] + rd(-7, 7), { dan: id });
    Object.assign(c, { doi: rd(25, 90), khat: rd(35, 95), may: { viec: null, nghi: rd(0, 1), cha } });
    if (L.bay && Math.random() < 0.6) {
      c.bay = true;
      c.y = Math.max(c.y, 0) + rd(8, 25);
    }
    cha ||= c;
  }
}
const canCo = (loai) => Math.max(1, Math.round(LOAI[loai].so * (muc.khoi ? 0.7 : 1)));
function thaHet() {
  for (const loai in LOAI) for (let n = canCo(loai); n > 0; n -= LOAI[loai].dan) thaDan(loai, Math.min(n, LOAI[loai].dan), 55);
}
let choTha_ = 0;
function buThem(dt) {
  if (Mang.khach) return;
  if ((choTha_ += dt) < 6) return;
  choTha_ = 0;
  const dem = {};
  for (const c of tg.con) if (c.may && !c.chet && !c.may.riengTu && !c.chua) dem[c.loai] = (dem[c.loai] || 0) + 1;
  const thieu = Object.keys(LOAI).filter((l) => canCo(l) - (dem[l] || 0) >= Math.min(canCo(l), Math.max(1, Math.ceil(LOAI[l].dan / 2))));
  if (thieu.length) {
    const l = lay1(thieu);
    thaDan(l, Math.min(LOAI[l].dan, canCo(l) - (dem[l] || 0)), 190);
  }
}

// Chỗ nước gần nhất, dò theo từng vòng tròn. ngot: chỉ nước uống được.
function timNuoc(x, z, r, ngot = true) {
  for (let d = 4; d < r; d += 7) {
    const n = Math.max(10, Math.round(d / 5));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283,
        u = x + Math.cos(a) * d,
        v = z + Math.sin(a) * d,
        w = nuocTai(u, v);
      if (w && (!ngot || w === "ngot")) return { x: u, z: v, d };
    }
  }
  return null;
}

// a có thấy b không: con to, đang chạy thì dễ thấy; đang rình, tàng hình, nấp trong dương xỉ, ban đêm thì khó.
function thay(a, b, xaThem = 1) {
  if (duocTru(b)) return false;
  let r = (26 + 24 * Math.min(1.6, b.L.kt[4] * b.cs.co * 0.4)) * xaThem;
  if (b.ngoi) r *= 0.4;
  if (b.bu?.an) r *= 0.25;
  if (b.lan) r *= 0.2;
  if (b.chay > 0 && a.L.an !== "co") r *= 1.6; // ngửi thấy mùi máu
  if (b.nghi) r *= 0.7;
  if (b.v > b.cs.chay * 0.6) r *= 1.25;
  if (laDem()) r *= 0.8;
  r *= Luat.he(b, "em");
  if (b.trongLa) r *= 0.6;
  if (b.bun > 0) r *= 0.65; // bùn át mùi
  if (b === tg.toi) r *= daoNay().thay;
  return xa2(a, b) < r;
}
const conNon = (b) => b.non || (b === tg.toi && b.tuoi < (b.doi_ < 2 ? 75 : 40)); // mới vào đời thì thú dữ chưa để ý
const manh = (c) => Luat.suc(c) * (c.theo || c.may?.cha ? 1.25 : 1);
const cungPhe = (a, b) => a.loai === b.loai || a.theo === b || b.theo === a || (a.theo && a.theo === b.theo);
const datViec = (c, k, o) => {
  if (c.may.viec?.k !== k || o?.m !== c.may.viec.m) c.may.viec = { k, t: 0, het: 20, ...o };
};
const soHai = (c, m, het) => {
  c.may.viec = { k: "chay", m, t: 0, het };
  c.may.hoang = 1;
};
function biDanh(c, a) {
  if (cungPhe(c, a)) return;
  const dai = c.L.kt[4] * c.cs.co,
    danh = manh(c) > manh(a) * (c.L.an === "co" ? 0.72 : 0.6) && c.mau > c.cs.mau * 0.25;
  if (danh) datViec(c, "san", { m: a, het: 12, giu: 1 });
  else soHai(c, a, 10);
  for (const b of tg.con)
    if (b !== c && b.dan === c.dan && b.may && !b.chet && xa2(b, c) < 45) {
      if (danh || (b.cs.nang > a.cs.nang * 0.6 && dai > 1)) {
        if (b.may.viec?.k !== "san") datViec(b, "san", { m: a, het: 9, giu: 1 });
      } else soHai(b, a, 8);
    }
}

function nghi(c) {
  const M = c.may,
    L = c.L,
    v = M.viec;
  if (M.cha && (M.cha.chet || !tg.con.includes(M.cha)))
    ((M.cha = tg.con.find((b) => b !== c && b.dan === c.dan && !b.chet) || null), M.cha?.may && M.cha.may.cha === c && (M.cha = null));
  if (v?.k === "chay") return;
  // nguy hiểm: thú ăn thịt mạnh hơn hẳn đang ở gần
  if (v?.k !== "san") {
    let nguy = null,
      dn = 1e9;
    for (const b of tg.con) {
      if (b === c || b.chet || !b.cs || b.L.an === "co" || cungPhe(b, c) || b.bay) continue;
      const d = xa2(b, c);
      if (d > 60 || d > dn || manh(b) < manh(c) * 1.25 || b.nghi) continue;
      if (b.cs.nang > c.cs.nang * 700 || !thay(c, b, b.may?.viec?.m === c ? 0.9 : 0.55)) continue;
      nguy = b;
      dn = d;
    }
    if (nguy) {
      c.nhin = nguy;
      if (dn < 16 + 5 * nguy.cs.co || nguy.may?.viec?.m === c || nguy.v > nguy.cs.chay * 0.6) {
        soHai(c, nguy, rd(5, 9));
        if (Math.random() < 0.3) Tieng3.keu(c, 0.7);
        return;
      }
    } else c.nhin = null;
  }
  if (c.theo) {
    // đang theo con gọi đàn
    if (c.theo.chet) {
      c.theo = null;
      return;
    }
    if (v?.k !== "san") M.viec = null;
    return;
  }
  if (v?.k === "san" || ((v?.k === "an" || v?.k === "uong") && v.t < v.het)) return;
  // ăn xác
  if (L.an !== "co" && c.doi < 85) {
    const xac = tg.con.find(
      (b) =>
        b.chet &&
        b.thit > 0.05 &&
        !b.chim &&
        xa2(b, c) < 55 &&
        Math.abs(b.y - c.y) < 6 &&
        Luat.anDuoc(c.loai, b.L.nhom) &&
        b.loai !== c.loai,
    );
    if (xac) return datViec(c, "an", { m: xac, het: 26 });
  }
  if (c.khat < 45 && !c.bay) {
    const n = M.nuoc && xa2(M.nuoc, c) < 60 ? M.nuoc : timNuoc(c.x, c.z, 230);
    if (n) {
      M.nuoc = n;
      return datViec(c, "uong", { x: n.x, z: n.z, het: 60 });
    }
  }
  // săn
  if (L.an !== "co" && c.doi < 72) {
    let m = null,
      dm = 1e9;
    const no = 1 + (M.cha || c.dan ? 0.25 : 0);
    for (const b of tg.con) {
      if (b === c || b.chet || !b.cs || cungPhe(b, c) || conNon(b) || !Luat.anDuoc(c.loai, b.L.nhom)) continue;
      const d = xa2(b, c);
      if (
        d > dm ||
        manh(b) > manh(c) * no * 1.05 ||
        b.cs.nang < c.cs.nang * 0.004 ||
        (b.bay && b.y - c.y > 4) ||
        (b.sau > 1 && !chanSau(c)) ||
        (chanSau(c) && L.hinh.kieu === "bo" && !b.sau && d > 14)
      )
        continue;
      if (thay(c, b, 1.5)) {
        m = b;
        dm = d;
      }
    }
    if (m) {
      datViec(c, "san", { m, het: rd(14, 22) });
      for (const b of tg.con) if (b.dan === c.dan && b !== c && b.may && !b.chet && xa2(b, c) < 60) datViec(b, "san", { m, het: 16 });
      if (Math.random() < 0.5 && !chanSau(c)) Tieng3.keu(c, 0.8);
      return;
    }
  }
  if (L.an !== "thit" && c.doi < 75 && !c.boi) return datViec(c, "an", { het: rd(8, 16) });
  if (v && v.t < v.het) return;
  // rảnh: ngủ, đứng nghỉ, đi dạo
  if (!c.bay && !c.boi && Math.random() < (laDem() && L.nhom !== "bo" ? 0.6 : 0.16)) return datViec(c, "nghi", { het: rd(10, 26) });
  if (L.bay && Math.random() < 0.35) c.bay ? (M.dap = 1) : catCanh(c);
  let x, z;
  const cha = M.cha;
  if (cha) {
    x = cha.x + rd(-10, 10) * (0.5 + c.cs.co);
    z = cha.z + rd(-10, 10) * (0.5 + c.cs.co);
  } else {
    // đàn ăn cỏ kéo về vùng di cư, thú dữ cũng lần theo nhưng ít hơn
    const dc =
      tg.diCu && !L.boi && !trongDiCu(c) && Math.random() < (L.an === "co" ? 0.8 : 0.3) && Math.atan2(tg.diCu.z - c.z, tg.diCu.x - c.x);
    for (let i = 0; i < 12; i++) {
      const huong = Number.isFinite(dc) && i < 7,
        a = huong ? dc + rd(-0.5, 0.5) : rd(0, 6.283),
        r = huong ? rd(40, 70) : rd(15, L.bay ? 160 : 60);
      x = c.x + Math.cos(a) * r;
      z = c.z + Math.sin(a) * r;
      const h = caoDat(x, z);
      if (
        DH.bo(x, z) > 12 &&
        h < 50 &&
        (h > 0.3 || L.bay || (chanSau(c) && h > -4)) &&
        (huong || i > 7 || L.vung.includes(DH.vung(x, z, h)))
      )
        break;
    }
  }
  datViec(c, "di", { x, z, het: rd(10, 24) });
}

const lenhM = { goc: null, v: 0, len: 0 };
// Máy lái con c: nghĩ, ra đòn, ăn uống, ghi hướng đi vào o. Dùng chung cho thú máy và mục "Tự đánh" của menu MIS.
function mayLai(c, dt, o) {
  const M = c.may,
    L = c.L;
  if (L.bay && c.boi) catCanh(c); // loài bay rơi xuống nước thì bay lên ngay, không thì chết đuối
  if (c.theoT !== undefined && (c.theoT -= dt) <= 0) c.theo = null;
  if ((M.nghi -= dt) <= 0) {
    M.nghi = rd(0.35, 0.7);
    c.trongLa = coLa(c);
    nghi(c);
  }
  const v = M.viec;
  o.goc = null;
  o.v = 0;
  o.len = 0;
  o.lan = false;
  c.an = 0;
  c.nghi = false;
  c.ngoi = false;
  if (v) {
    v.t += dt;
    if (v.t > v.het) {
      if (v.k === "san" && v.m === tg.toi) M.chan = 25;
      M.viec = null;
    }
  }
  const ve = (x, z, toc) => {
    o.goc = Math.atan2(x - c.x, z - c.z);
    o.v = toc;
  };
  if (!M.viec && c.theo) {
    const t = c.theo,
      d = xa2(t, c),
      g = 3 + (banKinh(t) + banKinh(c)) * 1.6 + (c.id % 3) * 1.4;
    if (d > g) ve(t.x, t.z, d > g * 2.2 ? c.cs.chay * 0.95 : Math.max(t.v, c.cs.di));
    else c.nghi = t.nghi && d < g * 1.2;
    c.ngoi = t.ngoi;
  } else if (v?.k === "di") {
    if (Math.hypot(v.x - c.x, v.z - c.z) < 2 + banKinh(c)) M.viec = null;
    else ve(v.x, v.z, M.cha && xa2(M.cha, c) > 26 ? c.cs.chay * 0.55 : c.cs.di);
  } else if (v?.k === "chay") {
    const m = v.m,
      d = xa2(m, c);
    if (d > 75 || m.chet) M.viec = null;
    if (L.bay && !c.bay) catCanh(c);
    ve(
      c.x * 2 - m.x + Math.sin(tg.luc * 0.7 + c.id) * 5,
      c.z * 2 - m.z + Math.cos(tg.luc * 0.6 + c.id) * 5,
      c.suc > 4 ? c.cs.chay : c.cs.chay * 0.55,
    );
    if (d < 9 && Math.random() < dt * 0.7) {
      const i = L.ky.findIndex((k, j) => (k.kieu === "the" || (k.kieu === "lao" && k.x < 1) || (k.sau && d < 4)) && !Luat.vuong(c, j));
      if (i >= 0) raDon(c, i);
    }
    if (DH.bo(c.x, c.z) < 10) ve(0, 0, c.cs.chay);
  } else if (v?.k === "san") {
    const m = v.m,
      d = m.chet ? 1e9 : cachThan(c.x, c.z, m);
    c.nhin = m;
    if (m.chet || d > 85 || duocTru(m) || (m.bay && m.y - c.y > 6 && !L.bay) || (!v.giu && c.mau < c.cs.mau * 0.3)) {
      M.viec = m.chet ? null : { k: "di", x: c.x + rd(-20, 20), z: c.z + rd(-20, 20), t: 0, het: 8 };
      c.nhin = null;
      return;
    }
    const tam = L.kt[1] * c.cs.co * 0.75 + 0.35,
      xaRinh = !v.giu && !v.lo && d > 15 + 3 * c.cs.co && L.hinh.meo;
    // săn theo bầy: con đi giữa, hai con vòng ra hai bên để chặn đường
    const vong = L.dan > 1 && d > 7 && !L.boi ? ((c.id % 3) - 1) * Math.min(d * 0.45, 12) : 0,
      huong = Math.atan2(c.x - m.x, c.z - m.z);
    ve(
      m.x + Math.sin(m.goc) * m.v * 0.25 + Math.cos(huong) * vong,
      m.z + Math.cos(m.goc) * m.v * 0.25 - Math.sin(huong) * vong,
      d < tam * 0.6 ? 0.01 : xaRinh ? c.cs.di * 1.5 : c.suc > 3 ? c.cs.chay : c.cs.chay * 0.5,
    );
    c.ngoi = xaRinh;
    o.lan = !!L.lan && !v.giu && d > 6; // lặn tới sát con mồi
    if (!xaRinh) v.lo = 1;
    const thang = Math.abs(goc_(o.goc - c.goc));
    if (!c.don && c.gamT <= 0 && (M.danh = (M.danh || 0) - dt) <= 0) {
      const gan = d < tam + 0.6 * c.cs.co,
        ds = L.ky
          .map((k, i) => i)
          .filter((i) => {
            if (Luat.vuong(c, i)) return false;
            const k = L.ky[i];
            return k.kieu === "don"
              ? gan && (k.sau ? thang > 0.8 : thang < 0.7)
              : k.kieu === "lao"
                ? d > 2.5 * c.cs.co && d < k.v * (k.t || 0.7) * 0.75 && thang < 0.25 && !(k.x < 1)
                : k.kieu === "phun"
                  ? d < k.r * 0.85 && thang < 0.5
                  : k.kieu === "quan"
                    ? gan
                    : k.kieu === "gam"
                      ? d < 20 && !v.gam
                      : gan && c.mau < c.cs.mau * 0.6;
          });
      if (ds.length && Math.random() < 0.6) {
        const i = lay1(ds);
        if (L.ky[i].kieu === "gam") v.gam = 1;
        raDon(c, i, m);
        M.danh = rd(0.5, 1.1);
      } else if (gan && (L.don.sau ? thang > 0.8 || d < tam : thang < 0.8)) {
        raDon(c, -1, m);
        M.danh = rd(0.35, 0.9) + (m === tg.toi ? 0.35 : 0);
      }
    }
    if (L.don.sau && d < L.kt[2] * c.cs.co * 0.9) ve(c.x * 2 - m.x, c.z * 2 - m.z, 0.01); // loài đánh đuôi thì quay lưng lại
  } else if (v?.k === "an") {
    const m = v.m;
    if (!m) {
      c.an = 1;
      Luat.anMon(c, L.mon[(c.id + (tg.luc >> 5)) % L.mon.length], dt); // đổi món cho đủ chất
      if (c.doi > 97) M.viec = null;
    } else if (m.thit <= 0.05 || c.doi > 98) M.viec = null;
    else if (cachThan(c.x, c.z, m) > L.kt[1] * c.cs.co * 0.7 + 0.3) ve(m.x, m.z, c.cs.di * 1.6);
    else {
      o.goc = Math.atan2(m.x - c.x, m.z - c.z);
      o.v = 0;
      if (c.bay) haCanh(c);
      c.an = 1;
      m.thit -= Luat.anMon(c, m.L.nhom, dt, m.thit);
    }
  } else if (v?.k === "uong") {
    const s = L.kt[1] * c.cs.co * 0.8 + 0.3;
    if (caoDat(c.x + Math.sin(c.goc) * s, c.z + Math.cos(c.goc) * s) < -0.08) {
      c.an = 1;
      Luat.uong(c, dt);
      if (c.khat > 98) M.viec = null;
    } else ve(v.x, v.z, c.cs.di * 1.4);
  } else if (v?.k === "nghi") c.nghi = !c.boi;
  if (c.bay) {
    const cao = c.y - Math.max(0, caoDat(c.x, c.z)),
      muon = M.dap || (v?.k === "an" && v.m) || (v?.k === "san" && xa2(v.m, c) < 25) ? 0 : 12 + (c.id % 4) * 4;
    o.len = kep((muon - cao) / 6, -1, 1);
    if (!o.v) {
      o.v = c.cs.di;
      o.goc = c.goc + 0.5;
    }
    if (M.dap && cao < 1.5) {
      if (c.sau > 0) M.dap = 0;
      else {
        haCanh(c);
        M.dap = 0;
      }
    }
    if (c.suc < 12) M.dap = 1;
  } else if (o.goc != null && !L.boi && L.hinh.kieu !== "bo" && v?.k !== "uong" && !c.boi) {
    // tránh nước sâu
    const x = 3 + banKinh(c) * 2;
    if (caoDat(c.x + Math.sin(o.goc) * x, c.z + Math.cos(o.goc) * x) < -0.7)
      o.goc += (c.id % 2 ? 1 : -1) * (v?.k === "chay" || v?.k === "san" ? 0.9 : 1.6);
  }
  // thú dữ không chui vào chỗ trú
  if (L.an !== "co" && !c.theo && !c.bay && !M.riengTu && DH.trongTru(c.x, c.z)) {
    const [x, z] = DH.TRU.find(([a, b]) => Math.hypot(c.x - a, c.z - b) < DH.TRU_R);
    ve(c.x * 2 - x + 0.1, c.z * 2 - z, c.cs.di * 1.5);
  }
}
function maySong(c, dt) {
  c.cs ||= Luat.chiSo(c);
  if (c.chet) return;
  const M = c.may,
    o = lenhM;
  mayLai(c, dt, o);
  // sống: đói khát chậm lại để đảo không vắng dần
  const viec = Luat.song(c, dt, {
    chay: c.v > c.cs.chay * 0.75 ? 0.8 : 0,
    nghi: c.nghi,
    boi: c.boi,
    lan: c.lan,
    bay: false,
    nhanh: M.riengTu ? 0.6 : 0,
  });
  c.doi = Math.max(8, c.doi);
  c.khat = Math.max(8, c.khat);
  if (viec.includes("chet")) return chetDi(c, c.keDanhT > 0 ? c.keDanh : null);
  c.keDanhT = Math.max(0, (c.keDanhT || 0) - dt);
  buocCon(c, dt, o);
  if (Math.random() < dt * 0.012 && xa2(c, tg.toi || camera.position) < 140) Tieng3.keu(c, 0.7);
}
const coLa = (c) => {
  for (const o of quanh(c.x, c.z)) if (o.k === "duong" && Math.hypot(o.x - c.x, o.z - c.z) < o.tam + 0.4) return c.L.kt[4] * c.cs.co < 1.7;
  return false;
};
// Hai con không đứng chồng lên nhau.
function tachNhau() {
  const ds = tg.con;
  for (let i = 0; i < ds.length; i++) {
    const a = ds[i];
    if (a.chet || !a.cs) continue;
    for (let j = i + 1; j < ds.length; j++) {
      const b = ds[j];
      if (
        b.chet ||
        !b.cs ||
        Math.abs(a.x - b.x) > 9 ||
        Math.abs(a.z - b.z) > 9 ||
        Math.abs(a.y - b.y) > 4 ||
        a.biQuan > 0 ||
        b.biQuan > 0 ||
        a.nhayV ||
        b.nhayV
      )
        continue;
      const dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz) || 0.01,
        R = (banKinh(a) + banKinh(b)) * 0.85;
      if (d >= R || (a.xa !== undefined && b.xa !== undefined)) continue;
      const q = ((R - d) / d) * 0.5,
        w = a.xa !== undefined ? 0 : b.xa !== undefined ? 1 : b.cs.nang / (a.cs.nang + b.cs.nang); // không xê dịch con của máy khác
      a.x -= dx * q * w;
      a.z -= dz * q * w;
      b.x += dx * q * (1 - w);
      b.z += dz * q * (1 - w);
    }
  }
}
