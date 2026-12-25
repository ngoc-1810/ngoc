// Khu Vườn: vẽ vườn: chỉ dựng lại chỗ nào đổi.

const saoChu = (n) => "★".repeat(n);
const khoaO = (o, t, l) => [o.c, o.k, VM.giaiDoan(o, t), VM.coBo(o, t) ? o.b : -1, o.w, l].join();
// ke: chậu bên phải. Hai cây hợp nhau thì hiện đốm phấn ở giữa, sáng lên khi cả hai đã có nụ.
function veO(e, o, t, ke) {
  const g = VM.giaiDoan(o, t),
    l = VM.hop(o, ke) ? (g >= 3 && VM.giaiDoan(ke, t) >= 3 ? 2 : 1) : 0,
    k = khoaO(o, t, l);
  if (e.dataset.k !== k) {
    e.dataset.k = k;
    const bo = VM.coBo(o, t);
    e.className = "o-chau" + (g === 4 ? " chin" : "");
    e.innerHTML = `<svg viewBox="-28 -76 56 102">${o.k ? `<g transform="translate(0 -6)"><g class="than-cay">${V.cay(o.k, g)}</g></g>` : ""}${V.chau(o.c)}${bo ? `<g transform="translate(12 -50)"><g class="bo">${V.bo(o.b)}</g></g>` : ""}</svg>${o.k && g < 4 ? `<i></i>${o.w || bo ? "" : "<u></u>"}` : ""}${l ? `<em class="${l > 1 ? "san" : ""}">✿</em>` : ""}`;
    e.setAttribute(
      "aria-label",
      o.k ? `${D.CAY[o.k][0]}, ${g === 4 ? "đã chín" : bo ? "có " + D.BO[o.b][0] : o.w ? "đang lớn" : "cần tưới"}` : "Chậu trống",
    );
  }
  if (o.k && g < 4) e.querySelector("i")?.style.setProperty("--p", Math.min(100, ((t - o.t) / Math.max(1, o.xong - o.t)) * 100) + "%");
}
function veMay(e, g, t) {
  const xong = g.h.filter((h) => t >= h.xong),
    dang = g.h.find((h) => t < h.xong),
    k = [g.m, xong.map((h) => h.k), !!dang].join();
  if (e.dataset.k !== k) {
    e.dataset.k = k;
    e.innerHTML =
      V.may(g.m, !!dang) +
      (xong.length
        ? `<span class="xong">${xong
            .slice(0, 3)
            .map((h) => V.mon(h.k))
            .join("")}</span>`
        : "") +
      "<small></small>";
    e.setAttribute("aria-label", D.MAY[g.m][0] + (xong.length ? ", có món xong" : ""));
  }
  e.lastChild.textContent = dang ? lauChu(dang.xong - t) : D.MAY[g.m][0];
}
let dangVe = "";
function veVuon() {
  const w = vuon(),
    h = $("vuon"),
    k = [
      xem?.id,
      w.tang.length,
      w.canh.may,
      w.canh.rao,
      w.canh.thu,
      [w.canh.ao, w.canh.toc, w.canh.non, w.canh.lung, w.canh.tay],
      w.tang.map((g) => [g.d, g.s]),
    ].join(),
    t = gio();
  if (k !== dangVe) {
    dangVe = k;
    h.innerHTML = w.tang
      .map(
        (_, i) =>
          `<section class="tang" data-i="${i}" data-s="${w.tang[i].s}">${V.tang(w.canh, i)}<div class="do-hang">${w.tang[i].d.map(V.doBay).join("")}</div><div class="chau-hang">${`<button type="button" class="o-chau"></button>`.repeat(D.O)}</div><button type="button" class="xuong"></button><button type="button" class="bien">Tầng ${i + 1}${w.tang[i].s ? `<small>${saoChu(w.tang[i].s)}</small>` : ""}</button></section>`,
      )
      .join("");
    const ng = document.createElement("div"),
      th = document.createElement("button");
    th.type = "button";
    th.setAttribute("aria-label", D.CANH.thu.ds[w.canh.thu][0]);
    ng.className = "nguoi-vuon";
    ng.id = "nguoi-vuon";
    ng.innerHTML = V.nguoiVuon(w.canh);
    th.className = "nguoi-vuon thu";
    th.innerHTML = V.thu(w.canh.thu);
    th.style.setProperty("--x", "27%");
    h.children[0].append(ng);
    h.children[Math.min(1, h.children.length - 1)].append(th);
  }
  w.tang.forEach((g, i) => {
    const s = h.children[i],
      os = s.querySelectorAll(".o-chau");
    g.o.forEach((o, j) => veO(os[j], o, t, g.o[j + 1]));
    veMay(s.querySelector(".xuong"), g, t);
  });
  h.querySelector(".thu").classList.toggle("co", !xem && t >= v.thuT);
  $("them-tang").hidden = !!xem || w.tang.length >= D.TANG;
  $("them-tang").textContent = `+ Mở tầng mây thứ ${w.tang.length + 1}: ${soVang(D.GIA_TANG[w.tang.length - 3] || 0)} vàng`;
}
let khiVe = 0; // khinh khí cầu vừa bay đi, tới giờ này mới có chiếc mới
let dangCho = []; // chỗ nào lần vẽ trước còn trống: khách mới bước vào chỗ đó
function veSan() {
  const h = $("san"),
    t = gio(),
    day = (d) => t >= d.t && d.c.every(([k, n]) => (v.kho[k] || 0) >= n),
    k = xem ? "ban" : JSON.stringify([v.don.map((d) => [d.ai, d.c, t >= d.t, day(d)]), v.khi?.c, v.canh.may, t < khiVe]);
  if (h.dataset.k === k) return;
  h.dataset.k = k;
  h.hidden = !!xem;
  if (xem) return;
  h.innerHTML = `${V.lang()}${V.tang({ ...v.canh, rao: 0 }, 9)}<div class="khach">${v.don
    .map((d, i) => {
      const co_ = t >= d.t;
      return `<button type="button" data-d="${i}" class="${co_ ? (day(d) ? "du" : "") + (dangCho[i] ? " toi" : "") : "cho"}" aria-label="Đơn của ${D.KHACH[d.ai]}">${V.khach(d.ai)}${co_ ? `<span class="don">${d.c.map(([m, n]) => `<span>${V.mon(m)}${n}</span>`).join("")}</span>` : ""}</button>`;
    })
    .join(
      "",
    )}</div><button type="button" id="khi" class="${t < khiVe ? "moi" : ""}" aria-label="Khinh khí cầu">${V.khi()}<b>${v.khi.c.filter((c) => c[2]).length}/6</b></button>`;
  dangCho = v.don.map((d) => t < d.t);
}
let veCu = "";
function veDau() {
  const cap = VM.capCua(v.diem),
    d0 = 40 * (cap - 1) ** 2,
    d1 = 40 * cap ** 2,
    viec = Object.keys(D.VIEC).some((k, i) => !(v.viec.qua & (1 << i)) && (v.viec.dem[k] || 0) >= D.VIEC[k][1]),
    hoi = coQuaHoi(),
    sap = coTienSap(),
    k = [v.vang, v.diem, viec, hoi, sap].join();
  if (k === veCu) return;
  veCu = k;
  $("toi").innerHTML = `<b style="--p:${((v.diem - d0) / (d1 - d0)) * 100}%"><span>${cap}</span></b><small>${VM.danh(cap)}</small>`;
  $("vang").innerHTML = V.vang + soVang(v.vang);
  $("m-viec").classList.toggle("co", viec);
  $("m-hoi").classList.toggle("co", hoi);
  $("m-kho").classList.toggle("co", sap);
}
// Hạt đã mở xếp theo thời gian lớn, hạt chưa mở nằm cuối, rẻ trước
const dayHat = () => {
  const ks = Object.keys(D.CAY),
    mo = (k) => VM.coMo(v, "cay", k);
  return [
    ...ks.filter(mo).sort((a, b) => D.CAY[a][1] - D.CAY[b][1]),
    ...ks.filter((k) => !mo(k)).sort((a, b) => VM.giaMo("cay", a) - VM.giaMo("cay", b)),
  ];
};
function veKhay() {
  const h = $("khay"),
    x = h.scrollLeft;
  h.innerHTML = dayHat()
    .map((k) =>
      VM.coMo(v, "cay", k)
        ? `<button type="button" data-k="${k}" aria-pressed="${k === hat}" aria-label="Hạt ${D.CAY[k][0]}, ${lauChu(D.CAY[k][1])}">${V.mon(k)}<span>${ngan(D.CAY[k][1])}</span></button>`
        : `<button type="button" class="khoa-hat" data-k="${k}" aria-label="Hạt ${D.CAY[k][0]}, chưa mở, giá ${soVang(VM.giaMo("cay", k))} vàng">${V.mon(k)}<span>${V.vang}${soVang(VM.giaMo("cay", k))}</span></button>`,
    )
    .join("");
  h.scrollLeft = x;
  canCu = "";
  veCan();
}
// Chấm ở hạt mà khách đang cần, tính cả nguyên liệu của món xưởng còn thiếu
let canCu = "";
function veCan() {
  const can = new Set(
      v.don
        .flatMap((d) => d.c)
        .filter(([k, n]) => (v.kho[k] || 0) < n)
        .flatMap(([k]) => (co(D.CAY, k) ? [k] : Object.keys(D.MON[k][1]).filter((x) => (v.kho[x] || 0) < D.MON[k][1][x]))),
    ),
    ma = [...can].sort().join();
  if (ma === canCu) return;
  canCu = ma;
  for (const b of $("khay").children) b.classList.toggle("can-hat", can.has(b.dataset.k));
}
let troiCu = "";
function veTroi() {
  const { k } = VM.troi(gio());
  if (k === troiCu) return;
  if (troiCu) bao(`${D.TROI[k][0]}: ${D.TROI[k][1].toLowerCase()}`, "vui");
  document.body.classList.remove("tt-" + troiCu);
  document.body.classList.add("tt-" + k);
  $("troi-nay").innerHTML = `${V.troi(k)}<span>${D.TROI[k][0]}</span>`;
  $("troi-nay").setAttribute("aria-label", `Thời tiết: ${D.TROI[k][0]}. ${D.TROI[k][1]}`);
  troiCu = k;
}
$("troi-nay").onclick = () => {
  const { k, het } = VM.troi(gio());
  bao(`${D.TROI[k][0]}: ${D.TROI[k][1].toLowerCase()}. Còn ${lauChu(het - gio())}.`);
};
const veHet = () => {
  veTroi();
  veVuon();
  veSan();
  veDau();
  veCan();
};
function bay(e, chu, hinh = "", l = "") {
  const r = e.getBoundingClientRect(),
    s = document.createElement("div");
  s.className = "bay-len " + l;
  s.style.left = r.left + r.width / 2 + "px";
  s.style.top = r.top + r.height * 0.25 + "px";
  s.innerHTML = hinh + chu;
  document.body.append(s);
  s.onanimationend = () => s.remove();
}
function mung(r) {
  if (r?.len) {
    Nhac.phat("len");
    rac($("toi"), ["#ffd23f", "#ff8fa8", "#7fd0ff", "#8edb5a"], 26);
    bao(`Lên cấp ${r.len}: ${VM.danh(r.len)}!`, "vui");
  }
  if (r?.than) {
    Nhac.phat("hoi");
    bao(`${D.KHACH[r.ai]} thân với bạn mức ${r.than}, tặng ${VM.ten(r.hoa)} và kể một chuyện. Xem ở Nhà kho, mục Khách quen.`, "vui");
  }
}
