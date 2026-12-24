// Bá Vô: vòng chạy.

function nhanSuKien(ds) {
  for (const t of ve.suKien(ds, s, minh)) Nhac.phat(t);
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
  ve.ve(s, minh, dung ? 0 : dt, { ngam: ngam || (dungTay && lenh.keo ? { n: lenh.n, xa: 1, k: 0 } : null) });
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
    const cuS = s;
    setTimeout(() => {
      if (s === cuS && het === 1) ketThuc();
    }, 1600);
  }
}
function veHud() {
  const C = D.CHE[s.che],
    [a, b, c] = $("ti-so").children,
    con = Math.max(0, Math.ceil(C.gio - s.t)),
    trum = s.che === "trum",
    nha = (p) => {
      const u = s.u.find((v) => v.loai === "nha" && v.phe === p);
      return u ? Math.ceil((u.hp / u.max) * 100) + "%" : "";
    };
  const pt = s.trong ? "%" : "";
  a.textContent = trum || s.che === "thanh" ? nha(0) : s.diem[0] + pt;
  c.textContent = trum ? "" : s.che === "thanh" ? nha(1) : s.diem[1] + pt;
  b.textContent = trum ? `Đợt ${s.dot}/${C.dich}` : `${Math.floor(con / 60)}:${String(con % 60).padStart(2, "0")}`;
  const chet = minh && !BV.song(minh);
  $("cho").hidden = !(chet && s.win === null);
  if (chet) $("cho").firstChild.textContent = `Sửa xe: ${Math.max(0, Math.ceil(minh.chet - s.t))}`;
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
    b.innerHTML = `${BT(k.bt || HINH[k.kieu])}<em></em><kbd>${i + 1}</kbd>`;
    b.setAttribute("aria-label", k.ten);
  });
}
