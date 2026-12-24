// Linh Thú: việc mỗi ngày. Đủ bốn việc thì được một con màu hiếm tố chất tối đa.

const VIEC_NGAY = [
  ["bat", 3, "Bắt 3 linh thú"],
  ["ha", 5, "Hạ 5 linh thú hoang"],
  ["cau", 2, "Câu được cá 2 lần"],
  ["dau", 2, "Thắng 2 trận với đấu sĩ, thủ lĩnh hoặc Tháp"],
];
const viecNay = () => (G.viec = docViec(G.viec)); // sang ngày mới thì tự đếm lại
function demViec(k) {
  const o = viecNay(),
    [, can, chu] = VIEC_NGAY.find((x) => x[0] === k);
  if (++o.d[k] === can) bao(`Xong việc ngày: ${chu}`, "vui");
  luu();
}
function moViecNgay(dang = "viec") {
  bang("Mỗi ngày", (h, k, lai) => (k === "giai" ? veGiai(h, lai) : veViec(h, lai)), {
    the: [
      ["viec", "Bốn việc"],
      ["giai", "Giải Thuê Thú"],
    ],
    dang,
  });
}
function veViec(h, lai) {
  const o = viecNay(),
    xong = VIEC_NGAY.every(([k, can]) => o.d[k] >= can);
  h.innerHTML = `<p class="ghi-chu">Làm đủ bốn việc để nhận một linh thú ngẫu nhiên <b>✦ màu hiếm, tố chất 31 cả bốn chỉ số</b>. Mỗi ngày một lần.</p><ul class="viec-ngay">${VIEC_NGAY.map(
    ([k, can, chu]) =>
      `<li><span>${chu}</span>${vach(Math.min(can, o.d[k]), can)}<b>${o.d[k] >= can ? "Xong" : `${o.d[k]}/${can}`}</b></li>`,
  ).join(
    "",
  )}</ul><div class="hang"><button type="button" class="${xong && !o.nhan ? "chinh" : "phu"}" ${xong && !o.nhan ? "" : "disabled"}>${o.nhan ? "Hôm nay nhận rồi, mai có tiếp" : xong ? "Nhận linh thú" : "Chưa đủ việc"}</button></div>`;
  h.onclick = null;
  h.querySelector("button").onclick = () => {
    if (o.nhan || !xong) return;
    o.nhan = 1;
    const c = LT.sinh(LT.moi(LT.DS[ngauN(LT.DS.length)], Math.max(5, ...G.doi.map((x) => x.c)), undefined, ngauN(360)));
    c.iv.fill(LT.IV_MAX);
    c.hp = LT.toiDa(c);
    const dau = !G.doi.length,
      noi = them(c);
    Nhac.phat("batDuoc");
    bao(`${ten(c)} ✦ đã vào ${noi}`, "vui");
    if (dau) taoTheo();
    veHud();
    luu();
    lai();
  };
}
