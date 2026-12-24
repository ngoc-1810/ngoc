// Di Tích Rồng: Hầm Di Tích. Chọn độ khó, chọn cửa, nhặt cổ vật. Luật ở luat.js, số liệu ở du-lieu/ham.js.

let khoHam = 0; // độ khó đang chọn, 0 là lấy mức cao nhất vào được
const ngocVat = (k) =>
    `<span class="co-vat" style="--m:${D.COVAT[k].mau}" title="${D.COVAT[k].ten}: ${D.COVAT[k].ta}">${BI(D.COVAT[k].bt)}</span>`,
  theHam = (mau, bt, ten, ta, them = "") =>
    `<button type="button" class="the-ham" style="--m:${mau}" ${them}><span class="co-vat">${BI(bt)}</span><b>${ten}</b><small>${ta}</small></button>`;
function moHam() {
  bang(D.HAM.ten, (h, _, lai) => (v.ham ? veHamDi : veHamCho)(h, lai));
}
function veHamCho(h, lai) {
  const max = Math.min(D.HAM.khoMax, v.hamCap + 1),
    con = Math.max(0, D.HAM.luot - v.ngay.luotHam);
  khoHam = Math.min(khoHam || max, max);
  h.innerHTML = `<p class="ghi-chu">Mười tầng ngầm, mỗi tầng chọn một cửa. Máu rồng <b>không tự hồi</b> giữa các trận. Mỗi trận thắng được chọn một cổ vật, dùng tới hết chuyến. Tầng ${D.HAM.giua} và tầng ${D.HAM.tang} có hộ vệ.</p>
    <div class="vs">${hangDoi(DR.doiCua(v))}<button type="button" class="phu nho" data-doi>Đổi đội hình</button></div>
    <h3>Độ khó</h3><div class="hang kho-ham">${Array.from({ length: D.HAM.khoMax }, (_, i) => i + 1)
      .map(
        (i) =>
          `<button type="button" class="phu nho" data-kho="${i}" aria-pressed="${i === khoHam}" ${i > max ? "disabled" : ""}>${i}</button>`,
      )
      .join("")}</div>
    <div class="hang"><button type="button" class="chinh" data-vao>Vào hầm, độ khó ${khoHam}</button></div>
    <p class="ghi-chu">${con ? `Hôm nay còn <b>${con} chuyến đủ quà</b>.` : "Hôm nay hết chuyến đủ quà: vẫn vào được, nhận nửa vàng và kinh nghiệm."} Phá xong thì mở độ khó kế tiếp. Lần đầu phá độ khó 1 được trứng Cổ Thạch Long.</p>`;
  h.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if ("doi" in b.dataset) return moDoi(moHam);
    if (b.dataset.kho) {
      khoHam = +b.dataset.kho;
      Nhac.phat("bam");
      return lai(true);
    }
    if (!("vao" in b.dataset) || !sanSang()) return;
    const q = DR.vaoHam(v, khoHam);
    if (q) return loi(q);
    Nhac.phat("dat");
    doi();
    lai();
  };
}
function veHamDi(h, lai) {
  const H = v.ham,
    p = DR.phucHam(H),
    ten = { mau: "Máu", danh: "Sát thương", hut: "Hút máu", ne: "Né", chi: "Chí mạng" },
    cong = Object.keys(ten)
      .filter((k) => p[k])
      .map((k) => `${ten[k]} ${p[k] > 0 ? "+" : ""}${p[k]}%`)
      .join(" · ");
  h.innerHTML = `<div class="ham"><div class="ham-ta"><p class="tang-ham" aria-label="Tầng ${H.tang} trên ${D.HAM.tang}">${Array.from(
    { length: D.HAM.tang },
    (_, i) =>
      `<i class="${i + 1 < H.tang ? "qua" : i + 1 === H.tang ? "nay" : ""} ${i + 1 === D.HAM.giua || i + 1 === D.HAM.tang ? "trum" : ""}">${i + 1}</i>`,
  ).join("")}</p>
    <div class="doi-ham">${H.doi
      .map((x) => [DR.rongCua(v, x.id), x.con])
      .filter(([r]) => r)
      .map(
        ([r, c]) =>
          `<span class="${c > 0 ? "" : "guc"}"><img src="${R.anh(r.loai, r.doan, r.mac)}" alt="${an(DR.tenCua(r))}, còn ${Math.round(c * 100)}% máu"><span class="thanh ${c < 0.35 ? "yeu" : ""}"><i style="width:${c * 100}%"></i></span></span>`,
      )
      .join("")}</div>
    <div class="vat-ham">${H.vat.map(ngocVat).join("") || "<small>Chưa có cổ vật</small>"}</div>${cong ? `<p class="ghi-chu">${cong}</p>` : ""}
    <button type="button" class="phu nho" data-roi>Rời hầm</button></div>
    <div><h3>${H.chon ? "Chọn một cổ vật" : `Tầng ${H.tang}: chọn cửa`}</h3><div class="ds-ham">${
      H.chon
        ? H.chon.map((k) => theHam(D.COVAT[k].mau, D.COVAT[k].bt, D.COVAT[k].ten, D.COVAT[k].ta, `data-vat="${k}"`)).join("")
        : DR.cuaHam(H)
            .map((k) => {
              const C = D.CUA[k],
                danh = ["danh", "tinh", "trum"].includes(k);
              return theHam(C.mau, C.bt, C.ten, C.ta, `data-cua="${k}"`).replace(
                "</button>",
                `${danh ? hangDoi(DR.quaiHam(H, k)) : ""}</button>`,
              );
            })
            .join("")
    }</div></div></div>`;
  h.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.vat) {
      if (DR.nhatVat(v, b.dataset.vat)) return;
      Nhac.phat("batDuoc");
      doi();
      return lai();
    }
    if (b.dataset.cua) {
      const k = b.dataset.cua;
      if (["danh", "tinh", "trum"].includes(k)) return danhHam(k);
      const q = DR.phongHam(v, k);
      if (q.loi) return loi(q.loi);
      Nhac.phat({ suoi: "hoi", kho: "tien", te: "ma" }[k]);
      if (k === "suoi") bao("Cả đội hồi 35% máu", "vui");
      khoeQua(q.qua);
      doi();
      return lai();
    }
    if (!("roi" in b.dataset)) return;
    if (!b.dataset.chac) {
      b.dataset.chac = 1;
      b.textContent = "Bấm lần nữa để rời hẳn";
      return;
    }
    DR.roiHam(v);
    Nhac.phat("thoat");
    doi();
    lai();
  };
}
function danhHam(cua) {
  const H = v.ham;
  dauTran({
    ten: `Hầm Di Tích ${H.kho} · Tầng ${H.tang}`,
    nen: "ham",
    ta: DR.doiHam(v),
    dich: DR.quaiHam(H, cua),
    hat: (H.hat + H.tang) | 0, // cùng tầng thì cùng trận: thoát ra vào lại không đổi vận
    he: DR.heHam(H),
    xong(kq, thang) {
      const q = DR.xongTranHam(v, cua, kq);
      doi();
      baoKq(thang, q.sao, q.qua, {
        ten: q.xong ? `Phá xong độ khó ${q.het.kho}!` : thang ? "" : `Dừng ở tầng ${q.het.tang}`,
        tiep: moHam,
        chuTiep: q.xong ? "Chuyến mới" : thang ? "Chọn cổ vật" : "Chuyến khác",
        ve: () => {
          veVeBanDo();
          if (q.lanDau && q.het.kho === 1)
            NhapVai.thoai("Trưởng Lão Đảo", [
              "Cổ Thạch Long đã ngủ dưới di tích từ thời lập đảo. Nay nó chịu theo con rồi.",
              "Hầm còn chín tầng khó nữa. Đi càng sâu, quà càng quý.",
            ]);
        },
      });
    },
  });
}
