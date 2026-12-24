// Bắc Nam Truyền Kỳ: mở đầu.

for (const n of D.NV) {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `<img src="${anhNv(n, G.doi[0].p, G.do)}" alt="Kiểu ${D.NV.indexOf(n) + 1}">`;
  b.setAttribute("aria-pressed", n === G.doi[0].nv);
  b.onclick = () => {
    G.doi[0].nv = n;
    for (const x of $("nhan-vat").children) x.setAttribute("aria-pressed", x === b);
    if (tg.ta) taoTa();
  };
  $("nhan-vat").append(b);
}
async function batDau() {
  if (!document.body.classList.contains("o-dau")) return;
  Nhac.mo();
  if (tg.ta.mo !== G.doi[0].nv) await taoTa();
  document.body.classList.remove("o-dau");
  $("dau").hidden = true;
  $("hud").hidden = $("goc-duoi").hidden = false;
  $("touch").hidden = !matchMedia("(pointer: coarse)").matches;
  Nhac.nen(V[G.vung].nhac);
  veHud();
  luu();
  if (matchMedia("(pointer: coarse)").matches) document.documentElement.requestFullscreen?.().catch(() => {});
  if (G.moi) thoai("Quản Gia Trầm", "Hiệp khách ơi, lại đây một chút! Đi theo mũi tên vàng nhé.", { anh: anhNv("mini_male_a") });
}
$("choi").onclick = batDau;
if (!G.moi) $("choi").textContent = "Chơi tiếp";
addEventListener("pagehide", luu);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !document.body.classList.contains("o-dau")) luu();
});
addEventListener(
  "touchstart",
  () => {
    if ($("touch").hidden && !document.body.classList.contains("o-dau")) $("touch").hidden = false;
  },
  { passive: true },
);
Phong.sanSang();
requestAnimationFrame(khung);
window.kyHiep = {
  tg,
  get G() {
    return G;
  },
  DAU,
  vaoVung,
  phong,
  gapQuai,
  danh,
  phuBan,
  leoThap,
  hamMo,
  tyThi,
  sanTrum,
  doiTran,
  congThanh,
  moBang,
  macBo,
  macTa,
  taoTa,
  moDo,
  moDoi,
  moThuThach,
  veHud,
  get ban() {
    return ban;
  },
  get tran() {
    return tran;
  },
}; // cho script thử
(async () => {
  try {
    await vaoVung(G.vung, G.x, G.z);
    $("nv-man").classList.remove("toi");
    $("choi").disabled = false;
  } catch (e) {
    $("nv-man").textContent = "Không tải được game. Kiểm tra mạng rồi tải lại trang.";
    throw e;
  }
  thach = Thach.tao({
    game: "ky-hiep",
    ten: "Săn trùm Bắc Nam Truyền Kỳ",
    chu: (k) => `${soVn(k.h * 10)} điểm`,
    cach: {
      doc: () => (vuaSan === null ? null : { ng: vuaSan }),
      hop: (d) => Number.isInteger(d.ng) && d.ng >= 0 && d.ng < 1e6,
      moTa: (d) => D.QUAI[KH.trumNgay(d.ng).q].ten,
      dat: async (d) => {
        await batDau();
        if (NhapVai.dangThoai()) NhapVai.huyThoai();
        sanTrum(d.ng);
      },
    },
  });
})();
