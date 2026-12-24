// Linh Thú: mở đầu.

for (const n of NV) {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `<img src="${anhNV(n)}" alt="Kiểu ${NV.indexOf(n) + 1}">`;
  b.setAttribute("aria-pressed", n === G.nv);
  b.onclick = () => {
    G.nv = n;
    for (const x of $("nhan-vat").children) x.setAttribute("aria-pressed", x === b);
    if (tg.ta) taoTa();
  };
  $("nhan-vat").append(b);
}
async function batDau() {
  if (!document.body.classList.contains("o-dau")) return;
  Nhac.mo();
  if (tg.ta.mo !== G.nv) await taoTa();
  document.body.classList.remove("o-dau");
  $("dau").hidden = true;
  $("hud").hidden = $("goc-duoi").hidden = false;
  $("touch").hidden = !matchMedia("(pointer: coarse)").matches;
  Nhac.nen(V[G.vung].nhac);
  veHud();
  luu();
  if (G.doi.length) {
    bao(chuDan());
    if (G.kl !== NhapVai.homNay()) bao(`${tenKL(trumNay())} đang chờ, hạ nó để nhận màu hiếm`);
  }
  if (matchMedia("(pointer: coarse)").matches) document.documentElement.requestFullscreen?.().catch(() => {});
  if (!G.doi.length)
    thoai("Giáo sư Trầm", "Này bạn ơi, lại đây một chút! Đi theo mũi tên vàng nhé.", { anh: NhanVat.anh("mini_male_a", "giaoSu") });
}
$("choi").onclick = batDau;
if (G.doi.length) $("choi").textContent = "Chơi tiếp";
addEventListener("pagehide", luu);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !document.body.classList.contains("o-dau")) luu();
});
addEventListener(
  "touchstart",
  (e) => {
    if (e.pointerType !== "mouse" && $("touch").hidden && !document.body.classList.contains("o-dau")) $("touch").hidden = false;
  },
  { passive: true },
);
Phong.sanSang();
requestAnimationFrame(khung);
window.linhThu = {
  tg,
  get G() {
    return G;
  },
  DAU,
  vaoVung,
  phong,
  gapThu,
  danh,
  xong,
  thaCau,
  get cau() {
    return cau;
  },
  get ban() {
    return ban;
  },
};
(async () => {
  try {
    await vaoVung(G.vung, G.x, G.z);
    $("nv-man").classList.remove("toi");
    $("choi").disabled = false;
  } catch (e) {
    $("nv-man").textContent = "Không tải được game. Kiểm tra mạng rồi tải lại trang.";
    throw e;
  }
})();
