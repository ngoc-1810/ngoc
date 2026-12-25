// Di Tích Rồng: màn Giữ Tổ Rồng. Đặt rồng lên ụ đá chặn bầy cướp trứng. Luật ở luat-to.js, số liệu ở du-lieu/che-do.js.

const cto = $("cto"),
  gT = cto.getContext("2d");
let giuTo = null, // trận đang chơi
  manTo = 0; // màn đang chọn ở bảng
function moTo() {
  bang(D.TO.ten, (h, _, lai) => {
    const max = Math.min(D.TO.man, v.to + 1),
      con = Math.max(0, D.TO.qua - (v.ngay.d.to || 0)),
      ds = DR.doiCua(v);
    manTo = Math.min(manTo || max, max);
    h.innerHTML = `<p class="ghi-chu">Bầy rồng hoang kéo tới cướp trứng. Đặt năm rồng của bạn lên ụ đá để chặn, hạ địch lấy <b>long khí</b> mà nâng bậc. Còn trứng là thắng, giữ đủ ${D.TO.trung} quả thì ba sao.</p>
      <div class="vs">${hangDoi(ds)}<button type="button" class="phu nho" data-doi>Đổi đội hình</button></div>
      <div class="hang"><button type="button" class="chinh" data-vao>Giữ tổ, màn ${manTo}</button></div>
      <p class="ghi-chu">${con ? `Hôm nay còn <b>${con} lần đủ vàng</b>. ` : ""}Màn mới luôn đủ quà, năm màn có một trứng.</p>
      <div class="luoi luoi-man">${Array.from({ length: D.TO.man }, (_, i) => i + 1)
        .map(
          (i) =>
            `<button type="button" class="o" data-man="${i}" aria-pressed="${i === manTo}" ${i > max ? "disabled" : ""}><b>${i}</b><span class="sao-chu">${"★".repeat(v.saoTo[i] || 0)}<i>${"★".repeat(3 - (v.saoTo[i] || 0))}</i></span></button>`,
        )
        .join("")}</div>
      <h3>Mỗi tộc chặn một kiểu</h3><p class="huong">${Object.entries(D.KIEU_TO)
        .map(([k, K]) => `<span class="toc" style="--m:${D.TOC[k].mau}">${BI(D.TOC[k].bt)}${D.TOC[k].ten}: ${K.ta}</span>`)
        .join("")}</p>`;
    h.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if ("doi" in b.dataset) return moDoi(moTo);
      if ("vao" in b.dataset) return vaoTo(manTo);
      if (!b.dataset.man) return;
      manTo = +b.dataset.man;
      Nhac.phat("bam");
      lai(true);
    };
  });
}
function vaoTo(man) {
  if (!sanSang()) return;
  dongBang();
  giuTo = {
    s: DR.taoTo(DR.doiCua(v).map(DR.gonRong), man),
    chon: 0,
    toc: 1,
    nghi: false,
    du: 0,
    t: 0,
    dan: [],
    hat: [],
    chu: [],
    lac: 0,
    xong: 0,
    tin: "",
  };
  $("man-to").hidden = false;
  document.body.classList.add("trong-tran");
  $("to-toc").textContent = "×1";
  dungTo(false);
  veTheTo();
  coTo();
  Nhac.nen("dau");
}
function dongTo() {
  giuTo = null;
  $("man-to").hidden = true;
  document.body.classList.remove("trong-tran");
  Nhac.nen("dong");
  veVeBanDo();
}
let nenTo = null;
function coTo() {
  if (!giuTo) return;
  const q = MucHinh.net(),
    w = innerWidth,
    h = innerHeight,
    duoi = $("to-doi").offsetHeight + 10,
    tren = h > w ? 56 : 0, // màn dọc thì chừa chỗ cho hàng chữ phía trên
    k = Math.min(w / 1600, (h - duoi - tren) / 850);
  cto.width = w * q;
  cto.height = h * q;
  Object.assign(giuTo, { q, k, w, h, x0: (w - 1600 * k) / 2, y0: tren + (h - duoi - tren - 850 * k) / 2 - 20 * k });
  nenTo = DRTo.nen(giuTo.s.ban, w, h, k, giuTo.x0, giuTo.y0, Math.min(q, 2));
}
const caoTo = (a) => [1.15, 0.62, 0.47][a.x.doan] * (1 + a.bac * 0.08);
// Thẻ rồng ở dưới: chạm để chọn rồi chạm ụ đá. Nộ đầy thì chạm thẻ là tung chiêu.
function veTheTo() {
  $("to-doi").innerHTML = giuTo.s.ta
    .map(
      (a, i) =>
        `<div class="the-to" style="--m:${D.TOC[a.toc].mau}"><button type="button" class="mat-to" data-i="${i}" aria-label="${an(a.x.ten)}, ${D.KIEU_TO[a.toc].ta}"><img src="${R.anh(a.x.loai, a.x.doan, a.x.mac)}" alt=""><kbd class="chi-may">${i + 1}</kbd><span class="bac"></span><i class="no"><i></i></i></button><button type="button" class="len-to" data-len="${i}"></button></div>`,
    )
    .join("");
}
function capNhatTo() {
  const { s, chon } = giuTo,
    dang = s.w < s.dot.length && !s.cho.length,
    tin = [s.trung, s.khi, s.w, dang && Math.ceil(s.nghi), chon, ...s.ta.map((a) => `${a.u},${a.bac},${Math.floor(a.no / 4)}`)].join("|");
  if (tin === giuTo.tin) return;
  giuTo.tin = tin;
  $("to-tin").innerHTML =
    `<span aria-label="còn ${s.trung} trứng">${BI("trung")}${s.trung}</span><span class="khi" aria-label="${s.khi} long khí">◆ ${s.khi}</span><small>Đợt ${s.w}/${s.dot.length}</small>`;
  const g = $("to-goi");
  g.hidden = !dang;
  g.textContent = s.w ? `Gọi đợt ${s.w + 1} (+${Math.ceil(s.nghi)} ◆)` : `Bắt đầu (${Math.ceil(s.nghi)})`;
  [...$("to-doi").children].forEach((h, i) => {
    const a = s.ta[i],
      gia = a.u < 0 ? D.TO.gia[0] : D.TO.gia[a.bac + 1],
      nut = h.lastChild;
    h.classList.toggle("chon", chon === i);
    h.classList.toggle("day", a.no >= 100 && a.u >= 0);
    h.classList.toggle("cho", a.u < 0);
    h.querySelector(".bac").textContent = "★".repeat(a.u < 0 ? 0 : a.bac + 1);
    h.querySelector(".no i").style.width = a.no + "%";
    nut.textContent = a.no >= 100 && a.u >= 0 ? "Chiêu!" : !gia ? "Tối đa" : `${a.u < 0 ? "Đặt" : "Nâng"} ◆${gia}`;
    nut.classList.toggle("thieu", !!gia && s.khi < gia);
  });
}
function chieuCuaTo(i) {
  const ra = DR.chieuTo(giuTo.s, i);
  if (!ra.length) return false;
  dienTo(ra);
  return true;
}
function chamThe(i, len) {
  const { s } = giuTo,
    a = s.ta[i];
  if (!a || s.xong) return;
  if (a.u >= 0 && a.no >= 100 && chieuCuaTo(i)) return;
  giuTo.chon = i;
  if (!len || a.u < 0) return Nhac.phat("bam");
  const q = DR.lenBac(s, i);
  if (q) return loi(q);
  Nhac.phat("tang");
  bui(...D.BAN_TO[s.ban].u[a.u], "#fff3b0", 16);
}
$("to-doi").onclick = (e) => {
  const b = e.target.closest("button");
  if (b && giuTo) chamThe(+(b.dataset.i ?? b.dataset.len), "len" in b.dataset);
};
cto.addEventListener("pointerdown", (e) => {
  if (!giuTo || giuTo.s.xong) return;
  const { s, k, x0, y0 } = giuTo,
    ds = D.BAN_TO[s.ban].u.map(([x, y], u) => [Math.hypot(x0 + x * k - e.clientX, (y0 + (y - 25) * k - e.clientY) * 0.9), u]),
    [xa, u] = ds.sort((a, b) => a[0] - b[0])[0];
  if (xa > Math.max(40, 80 * k)) return;
  const dung = s.ta.findIndex((a) => a.u === u);
  if (dung >= 0) return chamThe(dung, false);
  let i = giuTo.chon;
  if (i < 0) i = s.ta.findIndex((a) => a.u < 0);
  if (i < 0) return bao("Chạm một rồng trước, rồi chạm ụ trống để dời nó sang.");
  const q = DR.datTo(s, i, u);
  if (q) return loi(q);
  Nhac.phat("dat");
  bui(...D.BAN_TO[s.ban].u[u], "#e8d3a4", 12);
  giuTo.chon = s.ta.findIndex((a) => a.u < 0); // tự chọn con kế tiếp chưa đặt
});
$("to-goi").onclick = () => giuTo && DR.goiDot(giuTo.s) && Nhac.phat("rong");
$("to-toc").className = $("to-dung").className = "o-vang";
$("to-toc").onclick = () => {
  giuTo.toc = (giuTo.toc % 3) + 1;
  $("to-toc").textContent = "×" + giuTo.toc;
  Nhac.phat("bam");
};
const dungTo = (d) => {
  giuTo.nghi = d;
  $("to-dung").textContent = d ? "▶" : "❚❚";
  $("to-dung").setAttribute("aria-label", d ? "Chơi tiếp" : "Tạm dừng");
};
$("to-dung").onclick = () => dungTo(!giuTo.nghi);
document.addEventListener("visibilitychange", () => document.hidden && giuTo && dungTo(true));
$("to-ve").innerHTML = BI("thoat");
$("to-ve").onclick = dongTo;
function bui(x, y, mau, n) {
  for (let i = 0; i < n * MucHinh.hat; i++) {
    const a = Math.random() * 6.283,
      l = 40 + Math.random() * 130;
    giuTo.hat.push({ x, y, vx: Math.cos(a) * l, vy: Math.sin(a) * l * 0.7 - 50, mau, s: 4 + Math.random() * 8, t: 0 });
  }
}
function dienTo(ra) {
  const { s, dan, chu } = giuTo;
  for (const e of ra) {
    if (e.l === "ban" || e.l === "chieu") {
      const [x, y] = D.BAN_TO[s.ban].u[e.a.u],
        to = e.l === "chieu";
      e.a.day = to ? 1 : 0.5; // rồng nhún một cái lúc ra đòn
      e.a.phai = e.ds[0] ? DR.viTriTo(s, e.ds[0])[0] > x : e.a.phai;
      for (const d of e.ds.slice(0, 12)) {
        const [p, q] = DR.viTriTo(s, d);
        dan.push({ x, y: y - 70, p, q: q - 25, toc: e.a.toc, to, t: 0 });
      }
      if (to) {
        Nhac.phat("rong");
        Nhac.phat(KEU[e.a.toc]);
        giuTo.lac = 1;
        chu.push({ x, y: y - 130, chu: D.TOC[e.a.toc].chieu, mau: D.TOC[e.a.toc].mau, to: 1.5, t: 0 });
      }
    } else if (e.l === "trung") {
      e.d.chop = 1;
      if (e.chi && chu.length < 14) {
        const [x, y] = DR.viTriTo(s, e.d);
        chu.push({ x, y: y - 60, chu: "-" + soDep(e.n), mau: "#ff5a4a", to: 0.9, t: 0 });
      }
    } else if (e.l === "ha") {
      const [x, y] = DR.viTriTo(s, e.d);
      bui(x, y - 25, D.LOAI[e.d.loai].m[0], e.d.trum ? 34 : 9);
      Nhac.phat(e.d.trum ? "no" : "trung");
      chu.push({ x, y: y - 50, chu: `+${e.d.trum ? 40 : 9} ◆`, mau: "#8fe8ff", to: 0.8, t: 0.25 });
    } else if (e.l === "mat") {
      Nhac.phat("loi");
      giuTo.lac = 1;
      const [x, y] = D.BAN_TO[s.ban].duong.at(-1);
      chu.push({ x, y: y - 90, chu: "Mất trứng!", mau: "#ff5a4a", to: 1.3, t: 0 });
    } else if (e.l === "dot") {
      Nhac.phat("mo");
      const cuoi = e.n === s.dot.length;
      if (cuoi) Nhac.nen("trum");
      chu.push({ x: 800, y: 380, chu: cuoi ? "Đợt cuối: có trùm!" : "Đợt " + e.n, mau: "#ffe14d", to: 2, t: 0 });
    }
  }
}
function veTo(dt) {
  const T = giuTo,
    { s, k, q, w, h, x0, y0 } = T,
    g = gT;
  if (T.nghi) dt = 0;
  T.t += dt;
  if (!s.xong) {
    // bước đều 1/60 giây để máy nhanh máy chậm chơi như nhau
    T.du = Math.min(0.25, T.du + dt * T.toc);
    while (T.du >= 1 / 60 && !s.xong) {
      T.du -= 1 / 60;
      T.cu = MucHinh.nhoCho(s.dich, ["s"]);
      dienTo(DR.buocTo(s));
    }
  } else if ((T.xong += dt) > 1.3) return hetTo();
  capNhatTo();
  const tra = T.cu ? MucHinh.chenGiua(s.dich, T.cu, T.du * 60, ["s"]) : () => {};
  T.lac = Math.max(0, T.lac - dt * 3);
  g.setTransform(q, 0, 0, q, 0, 0);
  g.drawImage(nenTo, 0, 0, w, h);
  g.translate(x0 + Math.sin(T.t * 75) * 5 * T.lac, y0 + Math.cos(T.t * 63) * 4 * T.lac);
  g.scale(k, k);
  const u = D.BAN_TO[s.ban].u,
    a0 = s.ta[T.chon],
    chuaDat = a0 && a0.u < 0;
  DRTo.to(g, ...D.BAN_TO[s.ban].duong.at(-1), s.trung, T.t);
  u.forEach(([x, y], i) => DRTo.u(g, x, y, !s.ta.some((a) => a.u === i) && !!a0, T.t));
  if (a0 && !chuaDat) DRTo.tam(g, ...u[a0.u], DR.tamTo(a0), D.TOC[a0.toc].mau);
  const ve = [
    ...s.ta.filter((a) => a.u >= 0).map((a) => ({ a, x: u[a.u][0], y: u[a.u][1] })),
    ...s.dich.map((d) => (([x, y, phai]) => ({ d, x, y, phai }))(DR.viTriTo(s, d))),
  ].sort((a, b) => a.y - b.y);
  for (const { a, d, x, y, phai } of ve) {
    if (a) {
      a.day = Math.max(0, (a.day || 0) - dt * 4);
      if (a.no >= 100) DRTo.tam(g, x, y - 8, 52 + Math.sin(T.t * 7) * 6, "#ffe14d");
      R.dan(g, a.x.loai, a.x.doan, x, y - 12 - a.day * 14, caoTo(a) * (1 + a.day * 0.1), T.t + a.u, !!a.phai, { mac: a.x.mac });
      continue;
    }
    d.chop = Math.max(0, (d.chop || 0) - dt * 8);
    const kk = [0.92, 0.5, 0.62][d.doan];
    g.fillStyle = "rgb(20 10 30 / .28)";
    g.beginPath();
    g.ellipse(x, y, 40, 11, 0, 0, 7);
    g.fill();
    R.dan(g, d.loai, d.doan, x, y + 4, kk, d.bang > 0 ? 0 : T.t * 1.6 + d.id, phai, { lop: 1 - d.chop * 0.45 });
    if (d.bang > 0 || d.chay > 0 || d.cham > 0) {
      g.fillStyle = d.bang > 0 ? "rgb(150 225 255 / .5)" : d.chay > 0 ? "rgb(255 120 30 / .3)" : "rgb(110 200 80 / .3)";
      g.beginPath();
      g.ellipse(x, y - 32, 40, 40, 0, 0, 7);
      g.fill();
    }
    const r = d.trum ? 62 : 32,
      cao = d.trum ? 158 : d.doan ? 100 : 82;
    g.fillStyle = "#1b1020";
    g.fillRect(x - r - 3, y - cao - 3, r * 2 + 6, 14);
    g.fillStyle = d.trum ? "#ff9d3c" : "#ff5a4a";
    g.fillRect(x - r, y - cao, r * 2 * Math.max(0, d.mau / d.max), 8);
  }
  T.dan = T.dan.filter((p) => (p.t += dt * 5.5 * Math.min(2, T.toc)) < 1);
  for (const p of T.dan) DRTo.dan(g, p);
  T.hat = T.hat.filter((p) => (p.t += dt) < 0.6);
  for (const p of T.hat) {
    g.globalAlpha = 1 - p.t / 0.6;
    g.fillStyle = p.mau;
    g.beginPath();
    g.arc(p.x + p.vx * p.t, p.y + p.vy * p.t + 220 * p.t * p.t, p.s, 0, 7);
    g.fill();
  }
  T.chu = T.chu.filter((c) => (c.t += dt) < 1.1);
  g.textAlign = "center";
  g.lineJoin = "round";
  g.strokeStyle = "#1b1020";
  for (const c of T.chu) {
    const co_ = Math.max(34, 15 / k) * c.to;
    g.globalAlpha = Math.min(1, (1.1 - c.t) * 3);
    g.font = `700 ${co_}px "Saira Condensed", system-ui, sans-serif`;
    g.lineWidth = co_ / 5;
    g.fillStyle = c.mau;
    const y = Math.max(co_, c.y - c.t * 46);
    g.strokeText(c.chu, c.x, y);
    g.fillText(c.chu, c.x, y);
  }
  g.globalAlpha = 1;
  g.setTransform(q, 0, 0, q, 0, 0);
  MucHinh.hau(g);
  tra();
}
function hetTo() {
  const { s } = giuTo,
    q = DR.xongTo(v, s),
    thang = s.xong === 1,
    ke = Math.min(D.TO.man, s.man + 1);
  doi();
  dongTo();
  Nhac.phat(thang ? "thang" : "thua");
  baoKq(thang, q.sao, q.qua, {
    ten: thang ? `Giữ được ${s.trung}/${D.TO.trung} trứng` : "Mất hết trứng rồi",
    chuThua: "Đào tạo rồng, hoặc đổi chỗ đặt: ụ gần khúc cua thì bắn được lâu hơn. Đổi rồng khắc tộc với bầy cướp cũng đỡ nhiều.",
    cong: s.ta.map((a) => ({ x: a.x, n: a.st })),
    tiep: () => ((manTo = thang ? ke : s.man), vaoTo(manTo)),
    chuTiep: thang ? "Màn " + ke : "Chơi lại",
    ve: veVeBanDo,
  });
}
