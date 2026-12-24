// Di Tích Rồng: thẻ Trang bị trong bảng rồng. Bố cục giống thẻ Khảm Ngọc: rồng ở giữa, ba chỗ mặc, tủ đồ bên phải.

let oMac = 0; // chỗ mặc đang chọn
const TEN_CS = { mau: "Máu", danh: "Sát thương", hut: "Hút máu", ne: "Né tránh", chi: "Chí mạng" },
  csMac = (k, cap) =>
    Object.entries(D.BO[k].cs)
      .map(([s, n]) => `${TEN_CS[s]} +${+(n * (1 + cap / 10)).toFixed(1)}%`)
      .join(", ");
function veMac(h, r, cs, xong) {
  const bo = DR.boCua(r),
    [dang, cap] = r.mac[oMac];
  h.innerHTML = `<div class="co-ngoc"><div class="kham"><div class="ban-kham"><svg viewBox="0 0 300 200" aria-hidden="true"><path d="M150 34L52 160H248Z"/><circle cx="150" cy="118" r="50"/></svg><img src="${R.anh(r.loai, r.doan, r.mac)}" alt="">${r.mac
    .map(
      ([k, c], i) =>
        `<button type="button" class="o-ngoc o${i}" data-o="${i}" aria-pressed="${i === oMac}" aria-label="${D.CHO_MAC[i]}">${k ? `<img src="${DRMac.anh(i, k, c)}" alt="">` : `<small>${D.CHO_MAC[i]}</small>`}${c ? `<b>+${c}</b>` : ""}</button>`,
    )
    .join("")}</div>
    <p class="ghi-chu giua"><b>${dang ? `${D.CHO_MAC[oMac]} ${D.BO[dang].ten}${cap ? " +" + cap : ""}` : D.CHO_MAC[oMac] + ": đang trống"}</b><br>${dang ? csMac(dang, cap) : "Chọn một món trong tủ để mặc."}<br>${bo ? `<b class="du-bo">Đủ bộ ${D.BO[bo].ten}:</b> ${D.BO[bo].bo}` : "Mặc đủ ba món cùng bộ thì có thêm sức mạnh riêng."}<br>Lực chiến ${soDep(DR.lucChien(r))} · Máu ${soDep(cs.mau)} · Sát thương ${soDep(cs.danh)}</p>
    ${dang ? `<div class="hang giua"><button type="button" class="chinh nho" data-cuong ${cap >= D.CUONG_MAX ? "disabled" : ""}>${cap >= D.CUONG_MAX ? "Đã +" + cap : `Cường hoá +${cap + 1}: ${soDep(DR.giaCuong(r, oMac))} vàng`}</button><button type="button" class="phu nho" data-coi>Cởi ra</button></div>` : ""}</div>
    <div class="tu-mac">${Object.entries(D.BO)
      .map(
        ([k, b]) =>
          `<div><button type="button" class="mon-mac" data-k="${k}" aria-pressed="${k === dang}"><img src="${DRMac.anh(oMac, k)}" alt=""><span><b>${b.ten}</b>${giaMon("bo", k)}<small>${csMac(k, cap)}</small></span></button><button type="button" class="ca-bo" data-bo="${k}" ${bo === k ? "disabled" : ""}>${bo === k ? "Đang mặc" : "Mặc cả bộ"}</button><small>Đủ bộ: ${b.bo}</small></div>`,
      )
      .join("")}</div></div>`;
  h.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.o) {
      oMac = +b.dataset.o;
      Nhac.phat("bam");
    } else if (b.dataset.k) {
      if (!moKhoa(b, "bo", b.dataset.k, "bộ " + D.BO[b.dataset.k].ten)) return;
      DR.mac(r, oMac, b.dataset.k);
      Nhac.phat("bang");
    } else if (b.dataset.bo) {
      if (!moKhoa(b, "bo", b.dataset.bo, "bộ " + D.BO[b.dataset.bo].ten)) return;
      D.CHO_MAC.forEach((_, i) => DR.mac(r, i, b.dataset.bo));
      Nhac.phat("batDuoc");
      bao(`Mặc đủ bộ ${D.BO[b.dataset.bo].ten}!`, "vui");
    } else if ("cuong" in b.dataset) {
      const q = DR.cuongHoa(v, r, oMac);
      if (q) return loi(q);
      Nhac.phat("len");
    } else if ("coi" in b.dataset) DR.mac(r, oMac, null);
    else return;
    xong();
  };
}
