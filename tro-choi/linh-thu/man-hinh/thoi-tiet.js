// Linh Thú: thời tiết ngoài đồng, và trang Thời tiết trong Sách.

const troiNgoai = LTTroi.tao(tg.canh, 26, 11),
  troiNay = (v = G.vung) => LTV.troi(v, Date.now());
let troiCu = null;
// Gọi mỗi lần đồng hồ nhảy và lúc vào vùng mới.
function xetTroi() {
  const k = troiNay(),
    doi = troiCu?.v === G.vung && troiCu.k !== k;
  troiNgoai.dat(k);
  if (doi)
    bao(
      k ? `${LT.TROI[k].ten}! Linh thú hệ ${LT.TROI[k].keo.map((h) => LT.HE[h]).join(", ")} kéo ra cỏ` : `Trời quang rồi`,
      k ? "vui" : "",
    );
  troiCu = { v: G.vung, k };
}
function taTroi(k) {
  const t = LT.TROI[k],
    he = (h) => chip(h);
  return [
    t.manh && `Chiêu ${he(t.manh)} đau thêm 40%, chiêu ${he(t.yeu)} chỉ còn 60%.`,
    `Chiêu ${he(t.chac)} không bao giờ trượt.`,
    t.thu && `Linh thú ${he(t.thu)} được thêm 30% Thủ. Cuối mỗi lượt, con không thuộc hệ này mất 1/16 máu.`,
    `Ngoài đồng dễ gặp linh thú ${t.keo.map(he).join(" ")}.`,
  ]
    .filter(Boolean)
    .join(" ");
}
function veTroi(h) {
  h.innerHTML = `<p class="ghi-chu">Mỗi vùng có thời tiết riêng, cứ 8 phút lại đổi, ai chơi cũng thấy giống nhau. Vào trận ngoài đồng là đánh dưới thời tiết đó. Chiêu Gọi Nắng, Gọi Mưa, Tung Cát, Rắc Tuyết đổi thời tiết trong ${LT.LUOT_TROI} lượt.</p><ul class="ds-troi">${Object.keys(
    LT.TROI,
  )
    .map((k) => {
      const noi = THU_TU.filter((v) => troiNay(v) === k).map((v) => V[v].ten);
      return `<li><b class="troi" style="--h:${LT.TROI[k].mau}">${LT.TROI[k].ten}</b><p>${taTroi(k)}</p><small>${noi.length ? `Đang có ở: ${noi.join(", ")}` : "Lúc này chưa vùng nào có"}</small></li>`;
    })
    .join("")}</ul>`;
}
