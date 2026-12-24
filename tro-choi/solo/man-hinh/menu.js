// Menu đầu và màn chọn võ sĩ.
let cheChon = "may",
  oChon = "toi";
const TEN_CHE = { may: "Đấu với máy", leo: "Leo lôi đài", hai: "Hai người một máy", tap: "Tập đánh" };
function moChon(che) {
  cheChon = che;
  oChon = "toi";
  man("chon");
  veChon();
}
function veChon() {
  const o = [
    ["toi", cheChon === "hai" ? "Người 1" : "Bạn"],
    ["tro", "Trợ chiến"],
  ];
  if (cheChon !== "leo") o.push(["dich", cheChon === "hai" ? "Người 2" : "Đối thủ"]);
  const v = D.VO_SI[luu[oChon]],
    hang = (ten, ds, k) =>
      `<div class="hang" role="group" aria-label="${ten}"><b>${ten}</b>${ds.map(([m, t]) => `<button type="button" data-${k}="${m}" aria-pressed="${luu[k] === m}">${t}</button>`).join("")}</div>`;
  $("chon").innerHTML =
    `<header><button type="button" class="ve">Quay lại</button><h2>${TEN_CHE[cheChon]}</h2><button type="button" class="chinh vao">Vào trận</button></header>
    <div class="o-chon">${o.map(([k, t]) => `<button type="button" data-o="${k}" aria-pressed="${k === oChon}"><canvas data-mat="${luu[k]}"></canvas><span>${t}<b>${D.VO_SI[luu[k]].ten}</b></span></button>`).join("")}</div>
    <div class="luoi">${D.DS.map((id) => `<button type="button" data-id="${id}" aria-pressed="${luu[oChon] === id}"><canvas data-mat="${id}"></canvas><span>${D.VO_SI[id].ten}</span></button>`).join("")}</div>
    <div class="ta"><p><b>${v.ten}</b>, ${v.nghe.toLowerCase()}. ${v.ta}</p><p>${oChon === "tro" ? `Gọi ra thì đánh <b>${v.c1.ten}</b> một lần, mười giây sau gọi lại được.` : `Chiêu: <b>${v.c1.ten}</b>, <b>${v.c2.ten}</b>. Tuyệt kỹ: <b>${v.tuyet.ten}</b>.`}</p></div>
    ${
      cheChon === "leo"
        ? `<p class="leo">Trận ${luu.leo + 1}/8: gặp <b>${D.VO_SI[THU_TU_LEO[luu.leo]].ten}</b>. Máy khó dần.</p>`
        : hang(
            "Sàn",
            Object.entries(VeSan.SAN).map(([k, s]) => [k, s.ten]),
            "san",
          )
    }
    ${cheChon === "may" ? hang("Máy", KHO, "kho") : ""}`;
  for (const c of $("chon").querySelectorAll("canvas")) {
    c.width = c.height = 128;
    c.getContext("2d").drawImage(VeNguoi.chanDung(c.dataset.mat, 128), 0, 0);
  }
}
$("chon").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  Nhac.phat("bam");
  if (b.matches(".ve")) return man("menu");
  if (b.matches(".vao")) {
    if (cheChon === "leo") return vaoLeo();
    return vaoTran(cheChon, { dich: luu.dich, san: luu.san, kho: KHO.find((k) => k[0] === luu.kho)[2] });
  }
  const { o, id, san, kho } = b.dataset;
  if (o) oChon = o;
  if (id) luu[oChon] = id;
  if (san) luu.san = san;
  if (kho) luu.kho = kho;
  ghi();
  const cuon = $("chon").scrollTop;
  veChon();
  $("chon").scrollTop = cuon;
  $("chon")
    .querySelector(o ? `[data-o="${o}"]` : id ? `[data-id="${id}"]` : san ? `[data-san="${san}"]` : `[data-kho="${kho}"]`)
    .focus({ preventScroll: true });
};
$("menu").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  Nhac.phat("bam");
  if (b.dataset.che) moChon(b.dataset.che);
  else (b.dataset.lam === "cach" ? cachChoi : caiDat)(() => ($("bang").hidden = true));
};
if (cam) document.querySelector('[data-che="hai"]').hidden = true; // hai người phải có bàn phím
doCo();
Nhac.nen("lang");
man("menu");
requestAnimationFrame(vongKhung);
