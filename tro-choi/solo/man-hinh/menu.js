// Menu đầu và màn chọn võ sĩ.
let cheChon = "may",
  oChon = "toi";
const TEN_CHE = {
  may: "Đấu với máy",
  doi: "Đồng đội",
  leo: "Leo lôi đài",
  hai: "Hai người một máy",
  mang: "Đổi võ sĩ",
  tap: "Tập đánh",
  tru: "Trụ đài",
};
// Số trận đã thắng cùng một võ sĩ thành danh hiệu.
const DANH_HIEU = [
    [40, "Bậc thầy"],
    [15, "Thạo nghề"],
    [5, "Quen tay"],
    [1, "Mới tập"],
  ],
  danhHieu = (n) => DANH_HIEU.find(([can]) => n >= can)?.[1];
const TEN_AO = ["gốc", "thứ hai", "thứ ba", "thứ tư", "Mực Tàu", "Dát Vàng"];
// đang chọn cho bạn hay cho đối thủ
const kDo = () => (oChon === "dich" ? "doDich" : "do"),
  kMau = () => (oChon === "dich" ? "mauDich" : "mau");
function moChon(che) {
  cheChon = che;
  oChon = "toi";
  if (phaiMua(che)) {
    for (const [k, md] of [
      ["toi", "thach"],
      ["toi2", "mai"],
      ["toi3", "teu"],
      ["tro", "mai"],
    ])
      if (!KhoDo.co("vs", luu[k])) luu[k] = md;
    luu.do = luu.do.filter((m) => KhoDo.co("do", m));
    if (!KhoDo.co("ao", luu.mau)) luu.mau = 0;
  }
  if ((che === "doi" || (che === "mang" && net.doi)) && new Set([luu.toi, luu.toi2, luu.toi3]).size < 3)
    [luu.toi2, luu.toi3] = D.DS.filter((k) => k !== luu.toi && KhoDo.co("vs", k));
  man("chon");
  veChon();
}
function veChon() {
  const doi = cheChon === "doi" || (cheChon === "mang" && net.doi), // đội ba người
    o = [
      ["toi", cheChon === "hai" ? "Người 1" : doi ? "Vào đầu" : "Bạn"],
      ...(doi
        ? [
            ["toi2", "Thứ hai"],
            ["toi3", "Thứ ba"],
          ]
        : []),
      ["tro", "Trợ chiến"],
    ];
  if (!["leo", "doi", "mang", "tru"].includes(cheChon)) o.push(["dich", cheChon === "hai" ? "Người 2" : "Đối thủ"]);
  const v = D.VO_SI[luu[oChon]],
    hang = (ten, ds, k) =>
      `<div class="hang" role="group" aria-label="${ten}"><b>${ten}</b>${ds.map(([m, t]) => `<button type="button" data-${k}="${m}" aria-pressed="${luu[k] === m}">${t}</button>`).join("")}</div>`;
  $("chon").innerHTML =
    `<header><button type="button" class="ve">Quay lại</button><h2>${TEN_CHE[cheChon]}</h2><button type="button" class="chinh vao">${cheChon === "mang" ? "Xong" : "Vào trận"}</button></header>
    <div class="o-chon">${o.map(([k, t]) => `<button type="button" data-o="${k}" aria-pressed="${k === oChon}"><canvas data-mat="${luu[k]}"></canvas><span>${t}<b>${D.VO_SI[luu[k]].ten}</b></span></button>`).join("")}</div>
    <div class="luoi">${D.DS.map((id) => `<button type="button" data-id="${id}" aria-pressed="${luu[oChon] === id}"><canvas data-mat="${id}"></canvas><span>${D.VO_SI[id].ten}</span></button>`).join("")}</div>
    <div class="ta"><p><b>${v.ten}</b>, ${v.nghe.toLowerCase()}. ${v.ta}${luu.thao[luu[oChon]] && oChon !== "dich" ? ` <i>${danhHieu(luu.thao[luu[oChon]])}, đã thắng ${luu.thao[luu[oChon]]} trận.</i>` : ""}</p><p>${oChon === "tro" ? `Gọi ra thì đánh <b>${v.c1.ten}</b> một lần, mười giây sau gọi lại được.` : ""}</p>${oChon === "tro" ? "" : bangChieu(luu[oChon])}</div>
    ${
      oChon === "tro"
        ? ""
        : `<div class="hang ao" role="group" aria-label="Màu áo"><b>Áo</b>${VeNguoi.AO.map((_, i) => `<button type="button" data-ao="${i}" aria-pressed="${luu[kMau()] === i}" aria-label="Màu áo ${TEN_AO[i]}"><canvas data-mat="${luu[oChon]}" data-so="${i}"></canvas></button>`).join("")}</div>
    <div class="mon" role="group" aria-label="Trang bị, chọn hai món"><p><b>Trang bị</b> ${luu[kDo()].length}/2${luu[kDo()].length === 2 ? ", bấm món khác thì thay món đeo trước" : ""}</p>${D.DSDO.map((m) => `<button type="button" data-do="${m}" aria-pressed="${luu[kDo()].includes(m)}"><canvas data-mon="${m}"></canvas><span><b>${D.DO[m].ten}</b>${D.DO[m].ta}</span></button>`).join("")}</div>`
    }
    ${
      cheChon === "leo"
        ? `<p class="leo">Trận ${luu.leo + 1}/${THU_TU_LEO.length}: gặp <b>${D.VO_SI[THU_TU_LEO[luu.leo]].ten}</b>. Máy khó dần.</p><p class="leo">Đã ghép ${Math.min(17, luu.leo)}/17 mảnh chuông.</p>`
        : cheChon === "tru"
          ? `<p class="leo">Mỗi tầng một hiệp, máu giữ sang tầng sau. Qua tầng thì chọn một phúc lộc. Kỷ lục: <b>${luu.truKy}</b> tầng.</p>`
          : cheChon === "mang" && !net.chu
            ? ""
            : hang(
                "Sàn",
                Object.entries(VeSan.SAN).map(([k, s]) => [k, s.ten]),
                "san",
              )
    }
    ${cheChon === "doi" ? `<p class="leo">Đối thủ là ba võ sĩ bất kỳ.</p>` : ""}${["may", "doi"].includes(cheChon) ? hang("Máy", KHO, "kho") : ""}${["may", "hai"].includes(cheChon) ? hang("Luật", [["", "Thường"], ...Object.entries(D.LA).map(([k, l]) => [k, l.ten])], "la") + (luu.la ? `<p class="leo">${D.LA[luu.la].ta}</p>` : "") : ""}`;
  if (phaiMua(cheChon, oChon)) {
    for (const b of $("chon").querySelectorAll("[data-id]")) KhoDo.gan(b, "vs", b.dataset.id, D.VO_SI[b.dataset.id].ten);
    for (const b of $("chon").querySelectorAll("[data-do]")) KhoDo.gan(b, "do", b.dataset.do, D.DO[b.dataset.do].ten);
    for (const b of $("chon").querySelectorAll("[data-ao]")) KhoDo.gan(b, "ao", b.dataset.ao, `màu áo ${TEN_AO[b.dataset.ao]}`);
    $("chon").querySelector("h2").append(" ", KhoDo.vi());
  }
  for (const c of $("chon").querySelectorAll("canvas")) {
    c.width = c.height = 128;
    const g = c.getContext("2d"),
      { mat, mon, so } = c.dataset;
    if (mon) VeVat.veDo(g, mon, 6, 6, 116);
    else {
      const o = c.closest("[data-o]")?.dataset.o;
      g.drawImage(VeNguoi.chanDung(mat, 128, false, so ? +so : o?.startsWith("toi") ? luu.mau : o === "dich" ? luu.mauDich : 0), 0, 0);
    }
  }
}
$("chon").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  Nhac.phat("bam");
  if (cheChon === "mang" && b.matches(".ve, .vao")) return veLaiPhong();
  if (b.matches(".ve")) return man("menu");
  if (b.matches(".vao")) {
    if (cheChon === "leo") return keLeo();
    if (cheChon === "tru") return batDauTru();
    return vaoTran(cheChon, { dich: luu.dich, san: luu.san, kho: KHO.find((k) => k[0] === luu.kho)[2] });
  }
  const { o, id, san, kho, la, ao: mauAo, do: mon } = b.dataset;
  if (o) oChon = o;
  if (id) {
    // đội ba người không trùng nhau: chọn người đã có thì đổi chỗ
    const trung =
      (cheChon === "doi" || (cheChon === "mang" && net.doi)) &&
      oChon !== "tro" &&
      ["toi", "toi2", "toi3"].find((k) => k !== oChon && luu[k] === id);
    if (trung) luu[trung] = luu[oChon];
    luu[oChon] = id;
  }
  if (mauAo) luu[kMau()] = +mauAo;
  if (mon) {
    const ds = luu[kDo()];
    luu[kDo()] = ds.includes(mon) ? ds.filter((m) => m !== mon) : [...ds, mon].slice(-2);
  }
  if (san) luu.san = san;
  if (kho) luu.kho = kho;
  if (la !== undefined) luu.la = la;
  ghi();
  const cuon = $("chon").scrollTop;
  veChon();
  $("chon").scrollTop = cuon;
  $("chon")
    .querySelector(
      o
        ? `[data-o="${o}"]`
        : id
          ? `[data-id="${id}"]`
          : mon
            ? `[data-do="${mon}"]`
            : mauAo
              ? `[data-ao="${mauAo}"]`
              : san
                ? `[data-san="${san}"]`
                : la !== undefined
                  ? `[data-la="${la}"]`
                  : `[data-kho="${kho}"]`,
    )
    .focus({ preventScroll: true });
};
$("menu").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  Nhac.phat("bam");
  if (b.dataset.che === "tru") moTru();
  else if (b.dataset.che) moChon(b.dataset.che);
  else if (b.dataset.lam) (b.dataset.lam === "cach" ? cachChoi : caiDat)(() => ($("bang").hidden = true));
};
if (cam) document.querySelector('[data-che="hai"]').hidden = true; // hai người phải có bàn phím
doCo();
Nhac.nen("lang");
man("menu");
requestAnimationFrame(vongKhung);
