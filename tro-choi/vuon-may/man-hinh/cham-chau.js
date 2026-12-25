// Khu Vườn: chạm chậu.

let quet = null;
const lien = { n: 0, luc: 0 }; // đang hái liền tay bao nhiêu cây
function demLien(e) {
  const t = performance.now();
  lien.n = t - lien.luc < 1600 ? lien.n + 1 : 1;
  lien.luc = t;
  const r = VM.lienTay(v, lien.n),
    h = $("lien");
  if (lien.n > 2) {
    h.hidden = true;
    h.getBoundingClientRect(); // để trình duyệt chạy lại chuyển động từ đầu
    h.innerHTML = `Liền tay <b>x${lien.n}</b>`;
    h.hidden = false;
  }
  if (r) {
    Nhac.phat("len");
    rac(e, ["#ffd23f", "#ff8fa8", "#7fd0ff", "#8edb5a"], 16);
    bay(e, "+" + r.vang, V.vang, "vang-ra cham-hon");
    mung(r);
  }
}
// Người làm vườn làm một động tác: tuoi, gieo, hai hay bo.
function dongTac(viec) {
  const n = $("nguoi-vuon");
  n.classList.remove("tuoi", "gieo", "hai", "bo");
  n.getBoundingClientRect(); // để trình duyệt chạy lại chuyển động từ đầu
  n.classList.add(viec);
}
// Rắc n mảnh nhỏ từ giữa phần tử e: cánh hoa, đất hay giọt nước.
function rac(e, mau, n, l = "") {
  const r = e.getBoundingClientRect();
  n = Math.ceil(n * MucHinh.hat);
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"),
      a = (i / n) * 6.28 + Math.random();
    s.className = "manh " + l;
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * (l ? 0.72 : 0.4)}px;background:${mau[i % mau.length]};--dx:${Math.cos(a) * (18 + Math.random() * 26)}px;--dy:${Math.sin(a) * 20 - 22}px`;
    document.body.append(s);
    s.onanimationend = () => s.remove();
  }
}
// Chép phần tử e ra ngoài khung rồi cho nó diễn màn rời đi (lớp l), vì sân sắp được vẽ lại.
function tachBay(e, l, chu = "") {
  const r = e.getBoundingClientRect(),
    s = document.createElement("div");
  s.className = "roi-di " + l;
  s.setAttribute("aria-hidden", "true");
  s.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  s.innerHTML = e.querySelector("svg.nguoi, svg").outerHTML + (chu ? `<q>${chu}</q>` : "");
  document.body.append(s);
  s.onanimationend = (x) => x.target === s && s.remove();
}
// Tiếng và hình của một việc vừa làm trên phần tử e, r là kết quả từ luật
function hieuUng(e, r, toc = 1) {
  if (r.viec === "bo") {
    Nhac.phat("co");
    bay(e, "+" + r.n, V.svg(`<g transform="translate(32 34) scale(2)">${V.bo(r.b)}</g>`));
  } else if (r.viec === "hai") {
    Nhac.phat("tien", toc);
    rac(e, [D.CAY[r.k][4], D.CAY[r.k][5], "#8edb5a"], 9);
    bay(e, "+" + r.n, V.mon(r.k));
    if (r.vang) bay(e, "+" + r.vang, V.vang, "vang-ra");
    if (r.lai) {
      Nhac.phat("tang");
      bay(e, "", V.mon(r.lai), "hoa-lai");
      bao(v.st[r.lai] === 1 ? `Hoa lai mới: ${VM.ten(r.lai)}!` : `Được ${VM.ten(r.lai)}`, "vui");
    }
  } else if (r.viec === "tuoi") {
    Nhac.phat("nuoc");
    rac(e, ["#7fd0ff", "#cdeeff"], 6, "giot");
    bay(e, "", V.tuoi());
  } else {
    rac(e, ["#8a5636", "#b98a5a"], 5, "dat");
    Nhac.phat("dat");
  }
}
// Bạn nhỏ chạy tới chỗ có việc rồi làm giúp.
function thuLam() {
  const r = VM.thuGiup(v, hat, gio());
  if (!r) return;
  const s = $("vuon").children[r.i],
    n = $("vuon").querySelector(".thu"),
    e = r.viec === "lay" ? s.querySelector(".xuong") : s.querySelectorAll(".o-chau")[r.j],
    x =
      r.viec === "vang"
        ? 50
        : ((e.offsetLeft + (r.viec === "lay" ? 0 : e.parentElement.offsetLeft) + e.offsetWidth / 2) / s.offsetWidth) * 100;
  if (n.parentElement !== s) s.append(n);
  n.style.setProperty("--x", x + "%");
  n.classList.remove("lam");
  n.getBoundingClientRect(); // để trình duyệt chạy lại chuyển động từ đầu
  n.classList.add("lam");
  if (r.viec === "am") {
    rac(e, ["#ffb13a", "#ff7a2f", "#ffe98a"], 8);
    bay(e, "Ấm quá!");
  } else if (r.viec === "vang") {
    rac(n, ["#ffd23f", "#b98a5a"], 7, "dat");
    bay(n, "+" + r.vang, V.vang, "vang-ra");
  } else if (r.viec === "lay") r.ds.forEach((k, i) => setTimeout(() => bay(e, "+1", V.mon(k)), i * 160));
  else hieuUng(e, r);
  mung(r);
  doi();
  veHet();
}
function chamO(e, lan = true) {
  const s = e.closest(".tang"),
    i = +s.dataset.i,
    j = [...e.parentElement.children].indexOf(e),
    t = gio(),
    ng = $("nguoi-vuon");
  if (ng.parentElement !== s) s.append(ng);
  ng.style.setProperty("--x", ((e.offsetLeft + e.parentElement.offsetLeft + e.offsetWidth / 2) / s.offsetWidth) * 100 + "%");
  if (xem) {
    const o = xem.v.tang[i].o[j],
      viec = VM.coBo(o, t) ? "bo" : o.k && !o.w && !VM.chin(o, t) ? "tuoi" : "";
    if (!viec) {
      if (lan) bao(o.k ? "Cây này không cần giúp gì." : "Chậu này đang trống.");
      return;
    }
    if (xem.id === "xom") {
      giupXom(e, viec, i, j);
      veVuon();
      return;
    }
    VM.giupHo(xem.v, viec, i, j, t);
    xem.giup.push({ viec, i, j, t });
    phong.gui(xem.id, { k: "g", viec, i, j });
    const r = VM.congGiup(v);
    Nhac.phat(viec === "bo" ? "co" : "nuoc");
    dongTac(viec);
    bay(e, "+" + r.vang, V.vang, "vang-ra");
    mung(r);
    doi();
    veVuon();
    return;
  }
  const r = VM.cham(v, i, j, hat, t);
  if (!r) {
    if (lan) bongGio(e, i, j);
    return;
  }
  if (r.viec === "hai") dau.hai++;
  if (r.viec === "gieo") dau.gieo++;
  dongTac(r.viec);
  if (r.viec === "hai") demLien(e);
  hieuUng(e, r, r.viec === "hai" ? 1 + Math.min(lien.n - 1, 24) * 0.03 : 1);
  mung(r);
  doi();
  veVuon();
  veSan();
}
function bongGio(e, i, j) {
  const o = v.tang[i].o[j],
    t = gio(),
    b = $("bong-gio");
  if (!o.k || VM.chin(o, t)) return;
  const r = e.getBoundingClientRect(),
    g = VM.giaBot(o.xong - t);
  b.hidden = false;
  b.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + "px";
  b.style.top = Math.max(110, r.top + 22) + "px";
  b.innerHTML = `<span>${D.CAY[o.k][0]}: còn ${lauChu(o.xong - t)}</span><button type="button">Chín ngay ${V.vang}${g}</button>`;
  b.lastChild.onclick = () => {
    b.hidden = true;
    if (VM.bot(v, i, j, gio())) {
      Nhac.phat("tang");
      doi();
      veVuon();
    } else bao("Chưa đủ vàng.");
  };
}
// Vuốt ngang qua nhiều chậu là làm hết cả hàng; vuốt dọc thì cuộn trang.
$("vuon").addEventListener("pointerdown", (e) => {
  const o = e.target.closest(".o-chau");
  if (!o) return;
  o.releasePointerCapture?.(e.pointerId);
  quet = { id: e.pointerId, x: e.clientX, da: new Set(), o };
});
addEventListener("pointermove", (e) => {
  if (!quet || e.pointerId !== quet.id) return;
  if (!quet.da.size && Math.abs(e.clientX - quet.x) < 10) return;
  for (const o of [quet.o, document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".o-chau")])
    if (o && !quet.da.has(o)) {
      quet.da.add(o);
      chamO(o, false);
    }
});
addEventListener("pointerup", () => setTimeout(() => (quet = null)));
addEventListener("pointercancel", () => (quet = null));
addEventListener(
  "pointerdown",
  (e) => {
    if (!e.target.closest("#bong-gio")) $("bong-gio").hidden = true;
  },
  true,
);
$("vuon").onclick = (e) => {
  Nhac.mo();
  const o = e.target.closest(".o-chau"),
    s = e.target.closest(".tang");
  if (!s) return;
  const i = +s.dataset.i;
  if (o) {
    if (!quet?.da.size) chamO(o);
    return;
  }
  if (xem) return;
  if (e.target.closest(".thu")) {
    const r = VM.vuotThu(v, gio());
    if (r) nhanQua(e.target.closest(".thu"), r);
    else {
      Nhac.phat("bam");
      bay(e.target.closest(".thu"), "❤");
      bao(`${D.CANH.thu.ds[v.canh.thu][0]} đang chơi, ${lauChu(v.thuT - gio())} nữa lại tìm được quà.`);
    }
    return;
  }
  if (e.target.closest(".xuong")) {
    const m = s.querySelector(".xuong"),
      r = VM.lay(v, i, gio());
    if (r) {
      Nhac.phat("hoi");
      r.ds.forEach((k, x) => setTimeout(() => bay(m, "+1", V.mon(k)), x * 160));
      mung(r);
      doi();
      veVuon();
      veSan();
    } else moMay(i);
  } else if (e.target.closest(".bien")) moTang(i);
};
function nhanQua(e, r) {
  Nhac.phat("tien");
  bay(e, "+" + (r.k ? r.n : r.vang), r.k ? V.mon(r.k) : V.vang, r.k ? "" : "vang-ra");
  bao(r.k ? `Nhận ${r.n} ${VM.ten(r.k)}` : `Nhận ${r.vang} vàng`, "vui");
  mung(r);
  doi();
  veHet();
}
$("qua-bay").innerHTML = V.hopQua();
$("qua-bay").onclick = () => {
  const r = VM.nhatQua(v, gio());
  if (r) nhanQua($("qua-bay"), r);
  $("qua-bay").hidden = true;
};
$("khay").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (!VM.coMo(v, "cay", b.dataset.k)) return moHat(b.dataset.k);
  hat = b.dataset.k;
  Nhac.phat("bam");
  for (const x of $("khay").children) x.setAttribute("aria-pressed", x === b);
  bay(b, `${D.CAY[hat][0]}: ${lauChu(D.CAY[hat][1])}`);
};
// Máy tính: lăn chuột trên khay để xem thêm hạt, phím Q và E để đổi hạt
$("khay").addEventListener(
  "wheel",
  (e) => {
    $("khay").scrollLeft += e.deltaY || e.deltaX;
    e.preventDefault();
  },
  { passive: false },
);
addEventListener("keydown", (e) => {
  if (!["KeyQ", "KeyE"].includes(e.code) || e.ctrlKey || e.metaKey || xem || vanDem) return;
  if (e.target.matches?.("input,textarea,select") || document.querySelector("dialog[open]")) return;
  const ds = [...$("khay").querySelectorAll("button:not(.khoa-hat)")],
    b = ds[(ds.findIndex((x) => x.dataset.k === hat) + (e.code === "KeyE" ? 1 : -1) + ds.length) % ds.length];
  b.click();
  b.scrollIntoView({ inline: "center", block: "nearest" });
});
$("them-tang").onclick = () => {
  if (VM.themTang(v)) {
    Nhac.phat("len");
    doi();
    veHet();
    $("cuon").scrollTo({ top: 0, behavior: "smooth" });
  } else bao(`Cần ${soVang(D.GIA_TANG[v.tang.length - 3])} vàng, bạn có ${soVang(v.vang)}.`);
};
$("san").onclick = (e) => {
  const b = e.target.closest("[data-d]");
  if (e.target.closest("#khi")) return moKhi();
  if (!b) return;
  const i = +b.dataset.d;
  if (b.classList.contains("cho")) return bao("Khách mới đang tới.");
  giao(i, b) || moDon(i);
};
function giao(i, e) {
  const ai = v.don[i].ai,
    r = VM.giao(v, i, gio());
  if (!r) return false;
  dau.don++;
  Nhac.phat("tien");
  e ||= $("san").querySelector(`[data-d="${i}"]`);
  bay(e, "+" + soVang(r.vang), V.vang, "vang-ra");
  tachBay(e, "khach-di", D.CAM_ON[ai]);
  mung(r);
  doi();
  veSan();
  return true;
}
