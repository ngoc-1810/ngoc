// Con vật trong thế giới: đi lại, va chạm, bơi, bay, ra đòn, ăn, chết, và phần hình. Người chơi và thú máy dùng chung các hàm ở đây.
let soCon = 0;
function themCon(loai, lon, x, z, them = {}) {
  const c = Luat.taoCon(loai, lon, them.dot || []);
  Object.assign(
    c,
    {
      id: ++soCon,
      L: LOAI[loai],
      x,
      z,
      y: caoDat(x, z),
      goc: rd(-3, 3),
      v: 0,
      vy: 0,
      xoay: 0,
      don: null,
      gamT: 0,
      an: 0,
      nghi: false,
      ngoi: false,
      boi: false,
      lan: false,
      bay: false,
      trungT: 0,
      dayX: 0,
      dayZ: 0,
      chet: false,
      xac: 0,
      thit: 0,
      hinhNua: null,
      nhip: rd(0, 1),
      dan: 0,
    },
    them,
  );
  tg.con.push(c);
  return c;
}
function boHinh(c) {
  c.hinhNua?.than?.bo();
  c.hinhNua = null;
}
function boCon(c) {
  boHinh(c);
  const i = tg.con.indexOf(c);
  if (i >= 0) tg.con.splice(i, 1);
}
const caoCua = (c) => c.L.kt[0] * c.cs.co, // cao hông lúc này
  banKinh = (c) => Math.max(c.L.kt[3], c.L.kt[1] * 0.3) * c.cs.co;
const ran = (c) => c.L.hinh.kieu === "ran";
// Khoảng cách từ điểm tới thân con vật (đoạn từ gần đuôi tới gần mũi), đã trừ bề ngang.
function cachThan(x, z, c) {
  const co = c.cs.co,
    s = Math.sin(c.goc),
    k = Math.cos(c.goc),
    t = kep((x - c.x) * s + (z - c.z) * k, -c.L.kt[2] * 0.45 * co, c.L.kt[1] * 0.75 * co);
  return Math.hypot(x - c.x - s * t, z - c.z - k * t) - c.L.kt[3] * co;
}
const chanSau = (c) => c.L.boi || c.L.hinh.kieu === "bo"; // loài quen nước

// lenh: { goc: hướng muốn đi hoặc null, v: tốc độ muốn có (m/s), len: bay lên xuống -1..1 }
function buocCon(c, dt, lenh) {
  c.cs = Luat.chiSo(c);
  const L = c.L,
    co = c.cs.co,
    cao = caoCua(c),
    lao = c.don?.k.kieu === "lao" && c.don.t > 0.18 && c.don.t < 0.82;
  if (c.chet) return;
  let v = lenh.v || 0;
  if (c.choang > 0 || c.biQuan > 0) v = 0;
  if (c.don && !lao) v *= c.don.k.dt === "xoay" || c.don.k.kieu === "quan" ? 0 : 0.45;
  if (c.gamT > 0) v *= 0.35;
  if (c.ngoi) v = Math.min(v, Math.max(c.cs.di, c.cs.chay * 0.28));
  if (c.boi) v = Math.min(v * 0.62, c.cs.chay * 0.45);
  if (c.boi && L.boi) v = lenh.v > c.cs.di * 1.3 ? L.boi * (0.5 + 0.5 * c.lon) : L.boi * 0.45;
  if (!lenh.v) v = 0;
  // xoay người: con nhỏ xoay lẹ, đang chạy nhanh thì vòng rộng hơn
  let xoay = 0;
  if (lenh.goc != null && !(c.choang > 0) && !(c.don?.k.dt === "xoay") && !(c.biQuan > 0)) {
    const lech = goc_(lenh.goc - c.goc),
      nhanh = L.quay * (1.7 - 0.7 * c.lon) * (c.v > c.cs.chay * 0.7 ? 0.7 : 1) * (lao ? 0.35 : 1);
    xoay = kep(lech * 5, -nhanh, nhanh);
    v *= Math.max(0.12, Math.cos(kep(lech, -1.5, 1.5)));
  }
  c.xoay += (xoay - c.xoay) * Math.min(1, dt * 9);
  c.goc = goc_(c.goc + c.xoay * dt);
  if (c.bay) v = lenh.v ? (lenh.v > c.cs.chay * 0.8 ? L.bay : L.bay * 0.72) * (0.6 + 0.4 * c.lon) : L.bay * 0.42;
  if (lao) v = c.don.k.v * (0.55 + 0.45 * c.lon) * (c.boi && !L.boi ? 0.4 : 1);
  const gia = lao ? 60 : (v > c.v ? L.chay * (L.nang > 1500 ? 0.55 : 1.1) : L.chay * 1.6) * (c.bay ? 0.8 : 1);
  c.v += kep(v - c.v, -gia * dt, gia * dt);
  // tiến lên, tránh dốc đứng
  const s = Math.sin(c.goc),
    k = Math.cos(c.goc);
  let buoc = c.v * dt,
    h0 = caoDat(c.x, c.z);
  if (!c.bay && buoc > 0) {
    const doc = (caoDat(c.x + s * 1.2, c.z + k * 1.2) - h0) / 1.2;
    if (doc > 0.35 && !c.boi) buoc *= Math.max(0.04, 1 - (doc - 0.35) * 1.5);
  }
  c.x += s * buoc + c.dayX * dt;
  c.z += k * buoc + c.dayZ * dt;
  const tat = Math.exp(-5 * dt);
  c.dayX *= tat;
  c.dayZ *= tat;
  // thân cây, đá: con nhỏ lách sát, con to đi xuyên bụi nhưng vẫn vướng cây
  if (!c.bay || c.y - h0 < 6) {
    const r = Math.min(banKinh(c), 0.9);
    for (const o of quanh(c.x, c.z))
      if (o.r) {
        const dx = c.x - o.x,
          dz = c.z - o.z,
          d = Math.hypot(dx, dz),
          R = o.r + r;
        if (d < R && d > 1e-3) {
          c.x = o.x + (dx / d) * R;
          c.z = o.z + (dz / d) * R;
        }
      }
  }
  // ra biển xa thì sóng đẩy về
  const e = DH.bo(c.x, c.z),
    dayBien = c.bay ? -70 : -34;
  if (e < dayBien) {
    const d = Math.hypot(c.x, c.z),
      q = Math.min(1, (dayBien - e) * 0.06) * (Math.abs(c.v) + 1) * dt;
    c.x -= (c.x / d) * q;
    c.z -= (c.z / d) * q;
  }
  // cao thấp
  const h = caoDat(c.x, c.z),
    sau = -h,
    noi = L.hinh.kieu === "bo" ? 1.2 : 0.62;
  c.sau = Math.max(0, sau);
  if (c.bay) {
    const tran_ = Math.max(h, 0) + 70;
    c.vy += ((lenh.len || 0) * 7 - c.vy) * Math.min(1, dt * 2.4);
    c.y = Math.min(c.y + c.vy * dt, tran_);
    c.boi = false;
    if (c.y <= Math.max(h, sau > cao * 0.5 ? 0.1 : h) + 0.02) {
      if (sau > cao * 0.5) {
        c.y = 0.1;
        c.vy = Math.max(c.vy, 0);
      } // lướt mặt nước chứ không chìm
      else haCanh(c);
    }
  } else if (c.nhayV) {
    c.vy -= 16 * dt;
    c.y += c.vy * dt;
    if (c.vy < 0 && c.y <= Math.max(h, sau > cao * noi ? -cao * noi : h)) {
      const doc = (caoDat(c.x + s * 0.6, c.z + k * 0.6) - caoDat(c.x - s * 0.6, c.z - k * 0.6)) / 1.2,
        va = (doc * c.v - c.vy) / Math.hypot(1, doc); // lao xuống theo sườn dốc thì cú chạm nhẹ hơn rơi thẳng
      c.nhayV = 0;
      c.vy = 0;
      bui(c, 3);
      if (sau <= 0.3 && !(c === tg.toi && MIS.bat("batTu"))) ngaDau(c, va);
      if (c.chet) return;
    }
  } else {
    const cuBoi = c.boi;
    c.boi = sau > cao * (ran(c) ? 1.2 : noi) * (c.boi ? 0.9 : 1);
    if (c.boi && !cuBoi) toe(c.x, c.z, 4 + co * 4);
    const lanY = -L.kt[4] * co - 0.25; // đủ sâu để không còn gì nhô lên
    c.lan = !!lenh.lan && c.boi && h < lanY && c.tho > 0;
    const y = c.lan ? lanY : c.boi ? -cao * noi + Math.sin(tg.luc * 1.7 + c.id) * 0.04 * cao : h;
    c.y = Math.abs(c.y - y) > 7 ? y : c.y + (y - c.y) * Math.min(1, dt * (c.boi ? 4 : 14));
    if (c.lan && Math.random() < dt * 0.8) toe(c.x, c.z, 1); // bọt khí nổi lên
  }
  if (c.boi && !c.lan && c.v > 1 && Math.random() < dt * 5) toe(c.x + s * L.kt[1] * co * 0.4, c.z + k * L.kt[1] * co * 0.4, 1);
  else if (!c.bay && c.v > c.cs.chay * 0.7 && L.nang > 60 && sau < 0 && Math.random() < dt * 5) bui(c, 1);
  // đòn đang ra
  c.gamT = Math.max(0, c.gamT - dt);
  c.trungT = Math.max(0, c.trungT - dt * 2.5);
  if (c.biQuan > 0) c.biQuan -= dt;
  if (c.don) buocDon(c, dt);
}
function ngaDau(c, v) {
  const m = Luat.nga(c, v);
  if (!m) return;
  bui(c, 5);
  Tieng3.phat("trung", c);
  if (c === tg.toi) {
    rungMay(0.6);
    matDo(kep((m / c.cs.mau) * 2, 0.3, 1), c);
    bao(c.gay > 0 ? "Gãy chân! Nằm nghỉ cho mau lành" : "Ngã đau", 4);
    tg.vuaNga = tg.luc;
  }
  if (c.mau <= 0) chetDi(c, null);
}
const haCanh = (c) => {
  c.bay = false;
  c.vy = 0;
  c.y = caoDat(c.x, c.z);
  bui(c, 4);
};
function catCanh(c) {
  if (!c.L.bay || c.bay || c.suc < 8 || c.choang > 0) return false;
  c.bay = true;
  c.boi = false;
  c.nghi = false;
  c.vy = 7;
  c.y += 0.4;
  Tieng3.phat("canh", c);
  return true;
}

// ---------- Ra đòn ----------
const DON_CHINH = (L) => ({ kieu: "don", dt: L.don.ten, x: 1, sau: L.don.sau, dai: L.don.t, chinh: 1, suc: 0 });
// i: 0..2 là kỹ năng, -1 là đòn thường. Trả về lý do nếu chưa dùng được.
function raDon(c, i, dich) {
  if (c.chet || c.don || c.choang > 0 || c.biQuan > 0) return "Chưa đánh được";
  const bong = c.xa !== undefined; // con của máy khác: bên đó đã xét sức và hồi chiêu rồi
  let k;
  if (i < 0) {
    k = DON_CHINH(c.L);
    if (k.sau && dich !== null) {
      // loài đánh bằng đuôi mà địch ở trước mặt thì húc
      const d = dich || ganNhat(c, 9 * c.cs.co + 3);
      if (d && Math.abs(goc_(Math.atan2(d.x - c.x, d.z - c.z) - c.goc)) < 0.9) k = { ...k, dt: "huc", sau: 0, x: 0.6 };
    }
  } else {
    const v = !bong && Luat.vuong(c, i);
    if (v) return v;
    k = bong ? c.L.ky[i] : Luat.dung(c, i);
  }
  Mang.don(c, i);
  const rinh = c.ngoi || c.lan || c.bu?.an;
  c.loRa = tg.luc + 8; // ra đòn thì lộ, chỗ trú hết che
  c.nghi = false;
  c.an = 0;
  if (k.kieu === "the") {
    Luat.doiThe(c, k);
    Tieng3.phat("the", c);
    return;
  }
  if (k.kieu === "gam") return gam(c, k);
  c.don = {
    k,
    i,
    t: 0,
    T: k.kieu === "lao" ? k.t || 0.7 : k.kieu === "quan" ? k.t : k.dai || c.L.don.t * (k.dt === "dam" ? 1.15 : 1),
    rinh,
    trai: Math.random() < 0.5,
    trung: new Set(),
    dich,
    lan: 0,
  };
  if (k.kieu === "lao") {
    c.ngoi = false;
    if (k.nhay && !c.bay && !c.boi) {
      c.nhayV = 1;
      c.vy = 4.6 + c.L.kt[0] * c.cs.co * 0.7;
    }
  }
  Tieng3.phat(k.dt === "quat" || k.kieu === "lao" ? "vut" : "can", c);
}
function gam(c, k) {
  c.gamT = Math.max(1.1, c.L.keu.dai * 1.05);
  Tieng3.keu(c, 1);
  if (k.can || k.toc || k.giap) Luat.doiThe(c, k);
  for (const b of tg.con) {
    if (b === c || b.chet || b.xa !== undefined || xa2(b, c) > k.r) continue;
    if (k.goi && b.loai === c.loai && !b.may?.riengTu) {
      if (b !== tg.toi) {
        b.theo = c;
        b.theoT = k.t;
        if (b.may) b.may.viec = null;
      }
      Luat.doiThe(b, k);
    } else if (k.so && b.may && b.theo !== c && b.cs && b.cs.nang < c.cs.nang * 1.15) soHai(b, c, k.so);
  }
  if (c === tg.toi) rungMay(0.25 + c.cs.co * 0.35);
}
const ganNhat = (c, r, ok = () => true) => {
  let m = null,
    md = r;
  for (const b of tg.con)
    if (b !== c && !b.chet && b.cs && ok(b)) {
      const d = cachThan(c.x, c.z, b);
      if (d < md) {
        md = d;
        m = b;
      }
    }
  return m;
};
function buocDon(c, dt) {
  const d = c.don,
    k = d.k,
    L = c.L,
    co = c.cs.co;
  d.t += dt / d.T;
  if (d.t >= 1) {
    c.don = null;
    return;
  }
  if (k.kieu === "phun") {
    if (d.t > 0.42 && !d.lan) {
      d.lan = 1;
      const m =
          d.dich && !d.dich.chet
            ? d.dich
            : ganNhat(c, k.r, (b) => b.theo !== c && Math.abs(goc_(Math.atan2(b.x - c.x, b.z - c.z) - c.goc)) < 0.7),
        xa = m ? xa2(c, m) : k.r;
      const h = m ? Math.atan2(m.x - c.x, m.z - c.z) : c.goc,
        y0 = c.y + L.kt[4] * co * 0.8;
      for (let i = 0; i < 9; i++)
        fx.add(
          {
            x: c.x + Math.sin(h) * xa * (i / 9),
            y: y0 + Math.sin((i / 9) * 3.1) * 0.5 - (i / 9) * (y0 - (m ? m.y + 0.4 : c.y)),
            z: c.z + Math.cos(h) * xa * (i / 9),
          },
          0.12 + i * 0.02,
          0x55702a,
          0.5 + i * 0.05,
          -0.3,
        );
      if (m && xa < k.r + 1) trungDon(c, m, k, d);
    }
    return;
  }
  if (k.kieu === "quan") {
    if (!d.dich || d.dich.chet) d.dich = ganNhat(c, 1.2 + 1.6 * co);
    const m = d.dich;
    if (!m || cachThan(c.x, c.z, m) > 1.6 + 1.6 * co || m.cs.nang > c.cs.nang * 9) {
      if (c === tg.toi && !d.lan) bao(m && m.cs.nang > c.cs.nang * 9 ? "Con này to quá, quấn không nổi" : "Lại gần hơn rồi mới quấn được");
      c.don = null;
      return;
    }
    m.biQuan = 0.25;
    m.bay = false;
    d.quan = { x: m.x, z: m.z, r: banKinh(m) * 0.9, cao: m.L.kt[0] * m.cs.co * 1.3 };
    if ((d.t * d.T) / 0.5 > d.lan) {
      d.lan++;
      trungDon(c, m, { ...k, x: k.x / 6 }, d);
    }
    return;
  }
  const lao = k.kieu === "lao",
    mo = lao ? 0.12 : 0.4,
    dong = lao ? 0.95 : 0.62;
  if (d.t < mo) return;
  if (k.dt === "xoay") {
    // cá sấu lăn: ba nhịp xé
    if (d.t > 0.25 + d.lan * 0.25 && d.lan < 3) {
      d.lan++;
      const m = d.dich || (d.dich = timTrung(c, k)[0]);
      if (m && !m.chet) {
        m.biQuan = 0.5;
        trungDon(c, m, { ...k, x: k.x / 3, mau: k.mau / 3 }, d);
      }
    }
    return;
  }
  if (d.t > dong) return;
  if (k.dt === "dam" && !d.lan) {
    d.lan = 1;
    for (let i = 0; i < 8; i++) bui(c, 1, 1 + co);
    if (L.nang > 900) rungGan(c, 0.5 * co);
    Tieng3.phat("dam", c);
  }
  for (const m of timTrung(c, k))
    if (!d.trung.has(m)) {
      d.trung.add(m);
      trungDon(c, m, k, d);
      if (!k.vong && !k.sau) break;
    }
  if (lao && d.trung.size && d.t < 0.8) d.t = 0.8;
}
// Những con đang nằm trong tầm đòn k, gần trước.
function timTrung(c, k) {
  const L = c.L,
    co = c.cs.co,
    s = Math.sin(c.goc),
    z = Math.cos(c.goc),
    ra = [];
  const truoc = ran(c) ? 0.12 * L.kt[2] : L.kt[1] * (k.dt === "dam" || L.kt[1] > 7 ? 0.75 : 0.8),
    tam = (0.5 + (ran(c) ? 0.1 * L.kt[2] : L.kt[1] * 0.3)) * co ** 0.8 * (k.tam || 1);
  for (const b of tg.con) {
    if (
      b === c ||
      b.chet ||
      !b.cs ||
      b.theo === c ||
      c.theo === b ||
      (c === tg.toi && b.xa > -1 && !b.may && typeof b.ma === "string" && b.loai === c.loai) ||
      (c.may && b.loai === c.loai && b !== c.don?.dich)
    )
      continue;
    if (Math.abs(b.y - c.y) > (L.kt[4] * co + b.L.kt[4] * b.cs.co) * 0.8 + 0.6) continue;
    let d;
    if (k.vong) d = cachThan(c.x, c.z, b) - Math.max(L.kt[1], L.kt[2]) * co * 0.95 * (k.tam || 1) + tam;
    else if (k.sau) {
      if (Math.abs(goc_(Math.atan2(b.x - c.x, b.z - c.z) - c.goc)) < 0.8) continue;
      d = Math.min(cachThan(c.x - s * L.kt[2] * 0.6 * co, c.z - z * L.kt[2] * 0.6 * co, b), cachThan(c.x, c.z, b)) - L.kt[2] * 0.3 * co;
    } else d = cachThan(c.x + s * truoc * co, c.z + z * truoc * co, b);
    if (d < tam) ra.push([d, b]);
  }
  return ra.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
function trungDon(a, b, k, d) {
  if (a.xa !== undefined && !d.tuXa) return; // bóng chỉ diễn lại cho thấy, máy giữ nó mới tính trúng hay không
  const xa = b.xa !== undefined;
  if (xa) Mang.trung(a, b, k, d);
  const mat = xa
    ? 0
    : Luat.trung(
        a,
        b,
        k,
        d.tuXa || { nuoc: a.boi || a.sau > 0.3, bay: a.bay, rinh: d.rinh, dau: b === tg.toi && a.may ? daoNay().dau : 1 },
      );
  if (MIS.bat("batTu") && b === tg.toi) {
    b.mau = Math.max(b.mau, 1);
    b.mau = b.cs.mau;
    b.chay = b.doc = 0;
  }
  if (MIS.bat("motDon") && a === tg.toi) b.mau = 0;
  for (const x of tg.con)
    if (x.may && x !== b && (x.theo === b || (x.theo === a && x.may.viec?.k !== "san")))
      x.may.viec = { k: "san", m: x.theo === b ? a : b, t: 0, het: 14 }; // cả bầy đánh giúp, cùng săn
  b.trungT = 1;
  if (!xa) {
    b.nghi = false;
    b.an = 0;
  }
  if (k.day && !xa) {
    const h = Math.atan2(b.x - a.x, b.z - a.z),
      q = k.day * 2.2 * kep(a.cs.nang / b.cs.nang, 0.1, 1.3);
    b.dayX += Math.sin(h) * q;
    b.dayZ += Math.cos(h) * q;
  }
  const y = b.y + caoCua(b) * 0.8;
  for (let i = 0; i < 3; i++)
    fx.add({ x: b.x + rd(-0.4, 0.4) * b.cs.co, y, z: b.z + rd(-0.4, 0.4) * b.cs.co }, 0.1 + 0.16 * b.cs.co, 0x5a0d0a, 0.45, -0.8);
  Tieng3.phat("trung", b);
  if (a === tg.toi) {
    tg.dich = b;
    tg.dichT = 6;
    tg.matVua = Math.round(mat);
    if (d.rinh) banNang("rinh");
  }
  if (b === tg.toi) {
    matDo(kep(mat / b.cs.mau, 0.15, 1), a);
    rungMay(kep((mat / b.cs.mau) * 2, 0.15, 0.7));
    tg.keDanh = a;
  }
  if (b.sau <= 0 && !b.bay) vungMau(b);
  if (xa) return;
  b.keDanh = a;
  b.keDanhT = 12;
  if (b.mau <= 0) return chetDi(b, a);
  if (b.may) biDanh(b, a);
}
const baoHa = (loai) => bao(`Hạ được ${LOAI[loai].ten}${Luat.anDuoc(tg.toi.loai, LOAI[loai].nhom) ? ". Lại gần rồi bấm Ăn" : ""}`);
function chetDi(c, ai) {
  if (c.chet) return;
  Object.assign(c, {
    chet: true,
    mau: 0,
    don: null,
    bay: false,
    boi: false,
    an: 0,
    nghi: false,
    xac: 0,
    thit: c.cs.nang * 0.55 + 0.3,
    ngaTrai: Math.random() < 0.5,
  });
  if (ai) vungMau(c, 2.6);
  if (c.sau > 0) c.y = Math.max(-c.sau, -caoCua(c) * 0.5);
  Tieng3.keu(c, 0.6);
  if (ai === tg.toi && ai) {
    ai.ha++;
    if (c.chua) haChua(c);
    else baoHa(c.loai);
    banNang("san");
  } else if (c.chua && ai?.theo === tg.toi && tg.toi)
    haChua(c); // đàn của mình hạ thì cũng tính
  else if (ai?.xa !== undefined) Mang.ha(ai, c);
  if (c === tg.toi) toiChet(ai);
}
// Xác nằm lại cho con khác ăn, hết thịt hoặc quá lâu thì chìm xuống đất.
function buocXac(c, dt) {
  c.xac += dt;
  const h = caoDat(c.x, c.z);
  if (c.y > h && c.sau <= 0) c.y = Math.max(h, c.y - 14 * dt);
  if (c.thit <= 0.05 || c.xac > 170) {
    c.chim = (c.chim || 0) + dt;
    c.y -= dt * caoCua(c) * 0.35;
    if (c.chim > 5) return false;
  }
  return true;
}

// ---------- Hiệu ứng nhỏ ----------
const bui = (c, n, k = 1) => {
  for (let i = 0; i < n; i++)
    fx.add(
      { x: c.x + rd(-0.5, 0.5) * c.cs.co * k * 2, y: caoDat(c.x, c.z) + 0.1, z: c.z + rd(-0.5, 0.5) * c.cs.co * k * 2 },
      (0.25 + c.cs.co * 0.5) * k,
      0x9b8a6c,
      0.8,
      0.5,
    );
};
const toe = (x, z, n) => {
  for (let i = 0; i < n; i++) fx.add({ x: x + rd(-0.5, 0.5), y: 0.1, z: z + rd(-0.5, 0.5) }, rd(0.05, 0.16), 0xcfe0e2, 0.4, rd(0.6, 1.8));
};

// ---------- Hình ----------
// Chỉ con ở gần mới có hình; mô hình tải khi cần, đi xa quá thì bỏ để nhẹ máy.
const TAM_VE = { thap: 130, trung: 170, cao: 230, cuc: MucHinh.cham ? 230 : 320, sieu: 400 };
const vM = new T.Vector3(),
  cauM = new T.Sphere(),
  khungM = new T.Frustum(),
  maM = new T.Matrix4();
let dangTai = 0;
async function taoHinh(c) {
  const cho = (c.hinhNua = { cho: true });
  dangTai++;
  try {
    const k = await Thu.nap(c.loai, { bong: true, long: { cao: 5, cuc: MucHinh.cham ? 5 : 9, sieu: 12 }[MucHinh.muc] || 0 });
    if (c.hinhNua !== cho) return; // đã bỏ, hoặc đang dựng lại theo mức đồ hoạ mới
    const than = k.tao();
    scene.add(than.nhom);
    c.hinhNua = { than, dt: DongTac.tao(k, than, c.L.hinh), no: 0 };
    nhuomCon(c, c.da || "goc");
  } catch (e) {
    console.error(e);
    if (c.hinhNua !== cho) return;
    c.hinhNua = null;
    c.hinhCho = 6; // mạng hỏng: lát nữa thử lại
  } finally {
    dangTai--;
  }
}
function veCacCon(dt) {
  khungM.setFromProjectionMatrix(maM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const c of tg.con) {
    if (!c.cs) continue;
    const d = camera.position.distanceTo(vM.set(c.x, c.y, c.z)),
      tam = TAM_VE[MucHinh.muc] * kep(0.35 + c.L.kt[4] * c.cs.co * 0.35, 0.4, 1.25),
      h = c.hinhNua,
      la = c === tg.toi || c === mau;
    if (c.hinhCho > 0) {
      c.hinhCho -= dt;
      continue;
    }
    if (!h) {
      if (d < tam && (la || dangTai < 3)) taoHinh(c);
      continue;
    }
    if (h.cho) continue;
    if (d > tam * 1.35 && !la) {
      h.than.bo();
      c.hinhNua = null;
      continue;
    }
    const than = h.than,
      dai = (c.L.kt[1] + c.L.kt[2]) * c.cs.co;
    cauM.center.set(c.x, c.y + caoCua(c), c.z);
    cauM.radius = dai * 0.7 + 1;
    const thay = la || khungM.intersectsSphere(cauM) || d < 34; // ngoài khung hình mà gần thì vẫn vẽ vì còn bóng đổ
    than.nhom.visible = thay && d < tam * 1.2;
    if (!than.nhom.visible) {
      h.no = 0;
      continue;
    }
    than.dat(d < dai * 2.4 + 5 ? (muc.khoi ? 1 : 0) : d < dai * 8 + 14 ? 1 : 2);
    // con ở xa tính động tác thưa hơn
    h.no += dt;
    if (!la && d > 60 && h.no < (d > 120 ? 1 / 15 : 1 / 30)) continue;
    const nhom = than.nhom,
      m = c.nhin;
    nhom.position.set(c.x, c.y, c.z);
    nhom.rotation.y = c.goc;
    nhom.scale.setScalar(c.cs.co);
    than.uot.value += ((c.sau > 0.2 || tg.mua > 0 ? 1 : 0) - than.uot.value) * Math.min(1, h.no * 0.6);
    than.ban(c.chua ? 0.55 : kep((0.75 - c.mau / c.cs.mau) * 1.3, 0, 1), c.bun > 0 ? Math.min(1, 0.35 + c.bun / 90) : 0);
    h.dt.buoc(h.no, {
      x: c.x,
      y: c.y,
      z: c.z,
      goc: c.goc,
      v: c.bay ? c.v * 0.2 : c.v,
      vy: c.vy,
      xoay: c.xoay,
      dat: caoDat,
      gan: d < 70,
      co: c.cs.co,
      lon: c.lon,
      an: c.an,
      nghi: c.nghi,
      cui: c.ngoi || c.bu?.cui,
      gam: c.gamT > 0 || (c.L.hinh.banh && (c.bu?.giap || c.may?.viec?.k === "san")),
      boi: c.boi,
      bay: c.bay,
      dap: c.bay && c.vy > 1 ? 0.4 : 0,
      vo: !!c.nhayV,
      que: c.gay > 0,
      met: 1 - c.suc / c.cs.suc,
      trung: c.trungT,
      chet: c.chet,
      ngaTrai: c.ngaTrai,
      quan: c.don?.quan,
      ngoc: c.ngoi ? 0 : undefined,
      nhin: m && !m.chet && !c.chet ? { ngang: goc_(Math.atan2(m.x - c.x, m.z - c.z) - c.goc), doc: 0 } : c.nhinGoc,
      don:
        c.don && !["phun", "quan"].includes(c.don.k.kieu)
          ? { ten: c.don.k.dt || (c.don.k.nhay ? "can" : c.L.don.ten === "huc" ? "huc" : "can"), t: c.don.t, trai: c.don.trai }
          : c.don?.k.kieu === "phun"
            ? { ten: "phun", t: c.don.t }
            : null,
    });
    h.no = 0;
  }
}
