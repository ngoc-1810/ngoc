// Bá Vô: vòng chạy.

function nhanSuKien(ds) {
  for (const [t, toc] of ve.suKien(ds, s, minh)) if (!demo) Nhac.phat(t, toc);
  for (const e of ds) {
    if (demo) return;
    if (e[0] === "bao") bao(e[1], e[2] === minh?.phe ? "vui" : "");
    if (e[0] === "lien") {
      const u = s.u.find((v) => v.id === e[3]);
      if (!u) continue;
      const o = $("lien"),
        anhXe = new Image(),
        chu = document.createElement("b"),
        ten = document.createElement("span");
      anhXe.src = BVXe.anh(u.xe, u.son, 160, u.do);
      anhXe.alt = "";
      chu.textContent = ["Mở hàng", "Hạ đôi", "Hạ ba", "Hạ bốn"][e[4] - 1] || "Càn quét";
      ten.textContent = u.ten;
      const the = document.createElement("div");
      the.className = "p" + u.phe;
      the.append(anhXe, chu, ten);
      the.addEventListener("animationend", () => the.remove());
      o.replaceChildren(the);
      if (u === minh) Nhac.phat("len");
    }
    if (e[0] === "so" && e[4] === minh?.id && e[3] >= 180) rungMay(40);
    if (e[0] === "guc" && e[3] === minh?.id) {
      guc_ = { ai: e[4], gop: Array.isArray(e[6]) ? e[6] : [] };
      rungMay(160);
    }
    if (e[0] === "guc") {
      const a = s.u.find((u) => u.id === e[3]),
        b = s.u.find((u) => u.id === e[4]);
      if (a?.loai === "xe" || a?.trum) {
        const l = document.createElement("li");
        l.innerHTML = `${b ? `<span class="p${b.phe}">${an(b.ten)}</span> hạ ` : ""}<span class="p${a.phe}">${an(a.ten)}</span>${b ? "" : " đã gục"}`;
        $("tin").append(l);
        while ($("tin").children.length > 4) $("tin").firstChild.remove();
        setTimeout(() => l.remove(), 5000);
      }
    }
  }
}
const rungMay = (n) => hs.tay.may && MucHinh.cham && navigator.vibrate?.(n);
const mot = 1 / 30,
  motKy = (id, b) => {
    const cuB = daXem.get(id) || 0;
    if (!Array.isArray(b) || !(b[0] > cuB)) return null;
    daXem.set(id, b[0]);
    return b;
  };
function buocChu() {
  // máy này tính trận
  const m = new Map();
  if (minh) {
    const k = motKy(-1, bam);
    m.set(minh.id, { ...lenh, ky: k ? k[1] : 0, xa: k ? k[3] : 1, n: k ? k[2] : lenh.n });
  }
  if (phong.net?.host && !demo)
    for (const u of s.u)
      if (u.chu && u !== minh) {
        const l = lenhKhach.get(u.chu);
        if (l) {
          const k = motKy(u.chu, l.b);
          m.set(u.id, BV.sachLenh(k ? { ...l, ky: k[1], n: k[2], xa: k[3] } : { ...l, ky: 0 }));
        }
      }
  BV.buoc(s, mot, m);
  if (s.sk.length) {
    nhanSuKien(s.sk);
    if (phong.net?.host && !demo) tich.push(...s.sk.filter((e) => e[0] !== "ban" || Math.random() < 0.7));
    if (tich.length > 60) tich.splice(0, tich.length - 60);
  }
}
function buocKhach(dt) {
  // khách: nội suy xe người khác, tự lái trước xe mình
  s.t += dt;
  for (const u of s.u) {
    if (u.x1 === undefined) continue;
    if (u === minh && BV.song(u)) {
      u.tang = D.XE[u.xe].ky.find((k) => k.nhanh) || {};
      BV.lai(s, u, lenh, dt);
    }
    const k = 1 - Math.exp(-dt * (u === minh ? 4 : 13)),
      xa = Math.hypot(u.x1 - u.x, u.y1 - u.y) > 2.5;
    u.x += (u.x1 - u.x) * (xa ? 1 : k);
    u.y += (u.y1 - u.y) * (xa ? 1 : k);
    if (u !== minh) {
      u.n += BV.quay(u.n1 - u.n) * k;
      u.h += BV.quay(u.h1 - u.h) * k;
    }
  }
  for (const b of s.dan) {
    b.x += Math.cos(b.n) * b.v * dt;
    b.y += Math.sin(b.n) * b.v * dt;
  }
}
let xem_ = null, // xe đang xem nhờ
  cho_ = 0, // gục được bao lâu
  hiepCu = "";
let truoc = performance.now(),
  cuU = new Map(), // chỗ đứng của xe và đạn ở nhịp trước, để vẽ mượt giữa hai nhịp
  cuDan = new Map(),
  nhoT = 0;
function khung(nay) {
  requestAnimationFrame(khung);
  const dt = Math.min(0.1, (nay - truoc) / 1000);
  truoc = nay;
  if (!s) return;
  phong.buoc(dt);
  const dung = !demo && !phong.net && $("nv-bang").open;
  if (!dung) {
    if (!demo) docLenh();
    if (khach) buocKhach(dt);
    else if (s.win === null) {
      du = Math.min(0.2, du + dt);
      while (du >= mot) {
        du -= mot;
        cuU = MucHinh.nhoCho(s.u, ["x", "y", "n", "h"]);
        cuDan = MucHinh.nhoCho(s.dan, ["x", "y"]);
        buocChu();
      }
    }
  }
  const k = khach || s.win !== null ? 1 : du / mot,
    tra = [
      MucHinh.chenGiua(s.u, cuU, k, ["x", "y", "n", "h"], { xa: 1.6, goc: ["n", "h"] }),
      MucHinh.chenGiua(s.dan, cuDan, k, ["x", "y"]),
    ];
  // gục rồi thì xem nhờ một xe đội mình còn sống
  let theo = null;
  if (minh && !BV.song(minh) && s.win === null) {
    xem_ = s.u.find((u) => u.id === xem_?.id && BV.song(u)) || s.u.find((u) => u.loai === "xe" && u.phe === minh.phe && BV.song(u)) || null;
    if ((cho_ += dt) > 1.5) theo = xem_;
  } else cho_ = 0;
  const tam = !demo && chuot && !document.querySelector("dialog[open]") ? chuot : null;
  document.body.classList.toggle("co-tam", !!tam && !!minh && BV.song(minh) && s.win === null);
  ve.ve(s, minh, dung ? 0 : dt, {
    theo,
    tam,
    ngam: ngam || (dungTay && lenh.keo ? { n: lenh.n, xa: 1, k: 0 } : null),
  });
  for (const f of tra) f();
  if (demo) {
    if (s.win !== null) xemThu();
    return;
  }
  if ((nhoT += dt) > 0.1) {
    nhoT = 0;
    ve.banNho($("nho"), s, minh);
    veHud();
  }
  if (s.win !== null && !het) {
    het = 1;
    if (s.win === minh?.phe) ve.mung();
    const cuS = s;
    setTimeout(() => {
      if (s === cuS && het === 1) ketThuc();
    }, 1600);
  }
}
function veHud() {
  const C = D.CHE[s.che],
    [a, b, c] = $("ti-so").children;
  let con = Math.max(0, Math.ceil(C.gio - s.t));
  const trum = s.che === "trum",
    nha = (p) => {
      const u = s.u.find((v) => v.loai === "nha" && v.phe === p);
      return u ? Math.ceil((u.hp / u.max) * 100) + "%" : "";
    };
  if (s.bo) {
    // Sinh Tử: đếm 3, 2, 1 rồi đánh
    const dem_ = Math.ceil(s.hiepT - s.t),
      ma = s.hiep + "/" + Math.max(0, dem_);
    if (ma !== hiepCu && s.win === null) {
      hiepCu = ma;
      moMan(
        dem_ > 0 ? String(dem_) : "Đánh!",
        dem_ > 0 ? `Hiệp ${s.hiep}. Còn xe cuối cùng là thắng hiệp` : "Vòng khói sắp khép, đừng ở ngoài",
      );
      Nhac.phat(dem_ > 0 ? "bam" : "len");
    }
  }
  const pt = s.trong ? "%" : "";
  a.textContent = trum || s.che === "thanh" ? nha(0) : s.diem[0] + pt;
  c.textContent = trum ? "" : s.che === "thanh" ? nha(1) : s.diem[1] + pt;
  if (s.phu) con = Math.max(0, Math.ceil(s.phu - s.t));
  b.textContent = trum
    ? `Đợt ${s.dot}/${C.dich}`
    : s.bo
      ? `Hiệp ${s.hiep}`
      : `${s.phu ? "Phụ " : ""}${Math.floor(con / 60)}:${String(con % 60).padStart(2, "0")}`;
  const chet = minh && !BV.song(minh);
  $("cho").hidden = !(chet && s.win === null);
  if (chet) {
    const [p1, p2] = $("cho").children,
      ten = (id) => {
        const u = s.u.find((v) => v.id === id);
        return u ? u.ten + (u.xe ? ` (${D.XE[u.xe].ten})` : "") : "";
      },
      ai = ten(guc_?.ai);
    p1.textContent = s.bo ? "Chờ hiệp sau" : `Sửa xe: ${Math.max(0, Math.ceil(minh.chet - s.t))}`;
    p2.textContent = [
      ai && `${ai} hạ bạn`,
      ...(guc_?.gop || [])
        .filter(([id], i, ds) => ds.length > 1 || id !== guc_.ai) // chỉ một người đánh thì khỏi kể lại
        .map(([id, n]) => [ten(id), n])
        .filter(([t]) => t)
        .map(([t, n]) => `${t}: ${Math.round(n)}`),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  if (minh) {
    const k = Math.max(0, minh.hp / minh.max),
      m = $("mau");
    m.hidden = chet;
    m.style.setProperty("--v", k * 100 + "%");
    m.style.setProperty("--k", Math.min(1, (minh.tt.kh > s.t ? minh.kh : 0) / minh.max) * 100 + "%");
    m.classList.toggle("it", k < 0.3);
    m.firstChild.textContent = `${Math.ceil(minh.hp)}/${minh.max}`;
    m.lastChild.textContent = [
      minh.tt.kh > s.t && minh.kh > 0 && `Khiên ${Math.ceil(minh.kh)}`,
      minh.buff > s.t && "Đau gấp rưỡi",
      minh.nhanh > s.t && "Chạy nhanh",
      minh.tt.an > s.t && "Tàng hình",
      minh.tt.choang > s.t && "Choáng",
      minh.tt.cham > s.t && "Chậm",
      minh.tt.doc > s.t && "Độc",
    ]
      .filter(Boolean)
      .join(" · ");
    $("nguy").hidden = chet || k >= 0.3 || s.win !== null;
  } else $("mau").hidden = true;
  $("bang-tran").hidden = !xemDiem;
  if (xemDiem) $("bang-tran").innerHTML = bangDiem();
  if (minh)
    for (let i = 0; i < 4; i++) {
      const m = Math.max(0, minh.cd[i] - s.t),
        e = $("n-" + (i + 1)).querySelector("em");
      if (e) {
        e.textContent = m > 0 ? Math.ceil(m) : "";
        e.style.setProperty("--v", (m / (BV.kyCua(minh, i)?.cho || 1)) * 100 + "%");
      }
    }
}
function veNut() {
  if (!minh) {
    $("nut").hidden = true;
    return;
  }
  [...D.XE[minh.xe].ky, D.DAO[minh.dao] || D.DAO.cuu].forEach((k, i) => {
    const b = $("n-" + (i + 1));
    b.innerHTML = `${BT(k.bt || HINH[k.kieu])}<em></em><kbd>${i + 1}</kbd><small class="chi-may">${k.ten}</small>`;
    b.setAttribute("aria-label", k.ten);
  });
}
