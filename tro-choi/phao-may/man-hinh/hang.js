// Pháo Mây: Đấu hạng một người với máy. Lên bậc thì máy giỏi hơn.

const saoHang = (b) =>
  b.i === D.HANG.length - 1
    ? `<i class="co">★</i> ${b.sao}`
    : Array.from({ length: D.SAO_BAC }, (_, i) => `<i class="${i < b.sao ? "co" : ""}">★</i>`).join("");
const theHang = (d) => {
  const b = D.bacCua(d);
  return `<div class="hang-the" style="--h:${b.mau}">${BT("cup")}<span><b>${b.ten}</b><span class="sao">${saoHang(b)}</span></span></div>`;
};
function moHang() {
  bang("Đấu hạng", (h) => {
    const b = D.bacCua(hs.hang.d);
    h.innerHTML = `${theHang(hs.hang.d)}<p class="ghi-chu">Thắng được một sao, thắng liền từ trận thứ ba được hai. Thua mất một sao, riêng bậc Đồng thì không mất. Thoát giữa trận tính là thua. Đang thắng liền <b>${hs.hang.chuoi}</b>, cao nhất từng tới <b>${D.bacCua(hs.hang.cao).ten}</b>.</p><ol class="hang-bac">${D.HANG.map(([t, m], i) => `<li style="--h:${m}" class="${i === b.i ? "dang" : i < b.i ? "qua" : ""}">${t}</li>`).join("")}</ol>`;
    h.append(
      nhomNut(
        "Số người mỗi đội",
        [1, 2, 3].map((n) => [n, `${n} đấu ${n}`]),
        hs.hang.so,
        (v) => {
          hs.hang.so = v;
          luu();
          veLai();
        },
      ),
    );
    const n = document.createElement("button");
    n.type = "button";
    n.className = "chinh to";
    n.textContent = "Tìm trận";
    n.onclick = dauHang;
    h.append(n);
  });
}
const dauHang = () => {
  const m = D.bacCua(hs.hang.d).may,
    n = hs.hang.so;
  batDau({
    che: "dau",
    hang: 1,
    map: "",
    ds: [toiMoi(), ...Array.from({ length: n - 1 }, (_, i) => mayMoi(0, i, m)), ...Array.from({ length: n }, (_, i) => mayMoi(1, i, m))],
  });
};
// Ghi kết quả một trận hạng, trả về dòng báo cho bảng kết thúc.
function ghiHang(thang) {
  const cu_ = D.bacCua(hs.hang.d),
    d = hs.hang.d;
  Object.assign(hs.hang, D.xongHang(hs.hang, thang));
  luu();
  const b = D.bacCua(hs.hang.d),
    them = hs.hang.d - d;
  return `${theHang(hs.hang.d)}<p class="hang-chu">${b.i > cu_.i ? `Lên bậc ${b.ten}!` : b.i < cu_.i ? `Xuống bậc ${b.ten}` : them > 0 ? `+${them} sao` : them ? "Mất 1 sao" : "Không mất sao"}</p>`;
}
$("nut-hang").onclick = moHang;
