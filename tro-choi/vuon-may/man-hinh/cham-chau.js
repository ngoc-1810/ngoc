// Khu Vườn: chạm chậu.

let quet = null;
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
    VM.giupHo(xem.v, viec, i, j, t);
    xem.giup.push({ viec, i, j, t });
    phong.gui(xem.id, { k: "g", viec, i, j });
    const r = VM.congGiup(v);
    Nhac.phat(viec === "bo" ? "co" : "nuoc");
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
  if (r.viec === "bo") {
    Nhac.phat("co");
    bay(e, "+" + r.n, V.svg(`<g transform="translate(32 34) scale(2)">${V.bo(r.b)}</g>`));
  } else if (r.viec === "hai") {
    dau.hai++;
    Nhac.phat("tien");
    bay(e, "+" + r.n, V.mon(r.k));
    if (r.vang) bay(e, "+" + r.vang, V.vang, "vang-ra");
    if (r.lai) {
      Nhac.phat("tang");
      bay(e, "", V.mon(r.lai), "hoa-lai");
      bao(v.st[r.lai] === 1 ? `Hoa lai mới: ${VM.ten(r.lai)}!` : `Được ${VM.ten(r.lai)}`, "vui");
    }
  } else if (r.viec === "tuoi") {
    Nhac.phat("nuoc");
    bay(e, "", V.tuoi());
  } else {
    dau.gieo++;
    Nhac.phat("dat");
  }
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
  hat = b.dataset.k;
  Nhac.phat("bam");
  for (const x of $("khay").children) x.setAttribute("aria-pressed", x === b);
  bay(b, `${D.CAY[hat][0]}: ${lauChu(D.CAY[hat][1])}`);
};
$("them-tang").onclick = () => {
  if (VM.themTang(v)) {
    Nhac.phat("len");
    doi();
    veHet();
    $("cuon").scrollTo({ top: 0, behavior: "smooth" });
  }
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
  const r = VM.giao(v, i, gio());
  if (!r) return false;
  dau.don++;
  Nhac.phat("tien");
  if (e) bay(e, "+" + soVang(r.vang), V.vang, "vang-ra");
  mung(r);
  doi();
  veSan();
  return true;
}
