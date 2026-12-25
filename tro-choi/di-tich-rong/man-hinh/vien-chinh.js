// Di Tích Rồng: bản đồ viễn chinh, đội hình, tháp, đấu trường.

const bd = document.querySelector("#man-ban-do canvas"),
  gb = bd.getContext("2d");
const banDoNen = [];
let banDoSo = 0; // 0 là đất liền, 1 là Quần Đảo Trời
const MOC_DO = [
  ...Object.entries(D.VUNG).map(([k, V]) => ({ k, ...V })),
  { k: "to", ...D.TO, hinh: "to" },
  { k: "ngoc", ...D.NGOC_DAU, hinh: "ngoc" },
  { k: "thap", ...D.THAP, hinh: "vo" },
  { k: "dau", ...D.DAU, hinh: "dautruong" },
  { k: "ham", ...D.HAM, hinh: "ham" },
];
const mocDay = () => MOC_DO.filter((m) => !!m.sau === !!banDoSo);
function moBanDo() {
  banDoNen[banDoSo] ||= DRTran.banDo(banDoSo);
  dongBang();
  $("man-ban-do").hidden = false;
  document.body.classList.add("trong-tran");
  veNutBanDo();
  Nhac.phat("mo");
}
function dongBanDo() {
  $("man-ban-do").hidden = true;
  document.body.classList.remove("trong-tran");
  doi();
}
document.querySelector("#man-ban-do .nut-dong").onclick = dongBanDo;
document.querySelector("#man-ban-do .nut-dong").innerHTML = BI("thoat");
function veBanDo(t) {
  gb.drawImage(banDoNen[banDoSo], 0, 0);
  for (const m of mocDay()) {
    gb.save();
    gb.translate(m.x, m.y);
    DRTran.MOC[m.hinh](gb, t);
    gb.restore();
  }
}
const MO_MOC = { thap: () => moThap(), dau: () => moDau(), ham: () => moHam(), to: () => moTo(), ngoc: () => moNgoc() };
function veNutBanDo() {
  const to = document.querySelector("#man-ban-do .to");
  for (const b of to.querySelectorAll("button")) b.remove();
  for (const m of mocDay()) {
    const n = v.ai[m.k] || 0,
      phu =
        m.k === "thap"
          ? "Tầng " + (v.thap + 1)
          : m.k === "dau"
            ? v.cup + " cúp"
            : m.k === "ham"
              ? v.ham
                ? `Đang ở tầng ${v.ham.tang}`
                : v.hamCap
                  ? "Đã phá độ khó " + v.hamCap
                  : "Mười tầng"
              : m.k === "to"
                ? v.to >= D.TO.man
                  ? "Đã qua hết ✓"
                  : "Màn " + (v.to + 1)
                : m.k === "ngoc"
                  ? "Tầng " + (v.dn + 1)
                  : (m.manh || m.sau) && DR.moAi(v, m.k, 0)
                    ? m.sau
                      ? "Chưa mở"
                      : "Còn phong ấn"
                    : n >= D.SO_AI
                      ? "Đã qua ✓"
                      : `Ải ${n + 1}/${D.SO_AI}`,
      b = el(
        `<button type="button" class="moc" style="left:${m.x / 16}%;top:${m.y / 9}%"><span>${m.ten}<small>${phu}</small></span></button>`,
      );
    b.onclick = () => (MO_MOC[m.k] || moVung)(m.k);
    to.append(b);
  }
  $("ban-do-kia").innerHTML = BI(banDoSo ? "trai" : "phai") + (banDoSo ? "Đất liền" : "Quần Đảo Trời");
  $("manh").innerHTML = banDoSo
    ? DR.moAi(v, "aochep", 0) || "Đất nổi trên mây"
    : `Mảnh phong ấn ${"◆".repeat(DR.soManh(v))}<i>${"◇".repeat(6 - DR.soManh(v))}</i>`;
}
$("ban-do-kia").onclick = () => {
  banDoSo ^= 1;
  Nhac.phat("mo");
  moBanDo();
};
const hangDoi = (ds, lon = "") =>
  `<div class="hang-doi ${lon}">${ds.map((r) => `<span style="--m:${D.TOC[D.LOAI[r.loai].toc].mau}"><img src="${R.anh(r.loai, r.doan, r.mac)}" alt="${an(r.ten || D.LOAI[r.loai].ten)}"><small>${r.cap}</small></span>`).join("")}</div>`;
const sanSang = () => {
  if (DR.doiCua(v).length) return true;
  moDoi();
  loi("Chọn ít nhất một rồng vào đội.");
  return false;
};
function moVung(k) {
  const V = D.VUNG[k];
  bang(V.ten, (h) => {
    h.innerHTML = `<div class="vs">${hangDoi(DR.doiCua(v))}<button type="button" class="phu nho" data-doi>Đổi đội hình</button></div>${V.gio ? `<p class="ghi-chu"><b>${V.gio.ten}</b>: ${V.gio.ta}, cả hai bên.</p>` : ""}<ul class="ai">${Array.from(
      { length: D.SO_AI },
      (_, i) => {
        const q = DR.moAi(v, k, i),
          s = v.saoAi[k + i] || 0,
          trum = i === D.SO_AI - 1;
        return `<li class="${trum ? "trum" : ""}"><b>${trum ? "Trùm" : "Ải " + (i + 1)}</b>${hangDoi(DR.doiQuai(k, i))}<span class="sao-chu">${"★".repeat(s)}<i>${"★".repeat(3 - s)}</i></span><button type="button" class="${q ? "phu" : "chinh"} nho" data-ai="${i}" ${q ? "disabled" : ""}>${q ? "Chưa mở" : "Đánh"}</button></li>`;
      },
    ).join("")}</ul>${(V.manh || V.sau) && DR.moAi(v, k, 0) ? `<p class="ghi-chu">${DR.moAi(v, k, 0)}</p>` : ""}`;
    h.onclick = (e) => {
      if ("doi" in e.target.dataset) return moDoi(() => moVung(k));
      if (e.target.dataset.ai) danhAi(k, +e.target.dataset.ai);
    };
  });
}
function danhAi(k, i) {
  if (!sanSang()) return;
  const V = D.VUNG[k];
  dauTran({
    ten: `${V.ten} · ${i === D.SO_AI - 1 ? "Trùm" : "Ải " + (i + 1)}`,
    nen: V.nen,
    ta: DR.doiCua(v).map((r) => ({ ...DR.gonRong(r), phuc: V.gio?.phuc })),
    dich: DR.doiQuai(k, i),
    he: V.he || 1,
    xong(kq, thang) {
      const q = DR.xongAi(v, k, i, kq);
      doi();
      const tiep = !thang ? () => danhAi(k, i) : i + 1 < D.SO_AI ? () => danhAi(k, i + 1) : null;
      baoKq(thang, q.sao, q.qua, {
        tiep,
        chuTiep: thang ? "Ải kế tiếp" : "Đánh lại",
        ve: () => {
          veVeBanDo();
          if (q.manh)
            NhapVai.thoai("Trưởng Lão Đảo", [
              `Con đã lấy được mảnh phong ấn thứ ${DR.soManh(v)}!`,
              DR.soManh(v) < 6
                ? "Tìm đủ sáu mảnh thì phong ấn ở Vực mới mở được."
                : "Đủ sáu mảnh rồi. Vào Vực Phong Ấn đi, Hắc Long đang đợi.",
            ]);
          if (q.haHac)
            NhapVai.thoai("Trưởng Lão Đảo", [
              "Hắc Long bại trận rồi! Quần đảo lại yên bình.",
              "Nó để lại một quả trứng. Biết đâu lớn lên trên đảo của con, nó sẽ hiền hơn.",
              "Từ Vực có luồng sáng dựng lên tận mây. Quần Đảo Trời mở rồi, con bấm nút ở góc bản đồ mà lên.",
            ]);
          if (q.haTamDau)
            NhapVai.thoai("Trưởng Lão Đảo", [
              "Tam Đầu Hoả Long đã chịu thua! Chính nó xúi Hắc Long phá phong ấn đấy.",
              "Trứng của nó nóng lắm, con ấp cẩn thận nhé.",
            ]);
        },
      });
    },
  });
}
// Sau trận thì về lại bản đồ, trừ khi đang ở đảo.
function veVeBanDo() {
  if (!$("man-ban-do").hidden) {
    document.body.classList.add("trong-tran");
    veNutBanDo();
  }
}
function moThap() {
  const n = v.thap + 1;
  bang(D.THAP.ten, (h) => {
    h.innerHTML = `<p class="ghi-chu">Mỗi tầng một mạnh hơn. Năm tầng có kim cương, mười tầng có trứng hiếm.</p><h3>Tầng ${n}</h3><div class="vs">${hangDoi(DR.doiCua(v))}<b>VS</b>${hangDoi(DR.doiThap(n))}</div><div class="hang giua"><button type="button" class="chinh">Leo tầng ${n}</button><button type="button" class="phu">Đổi đội hình</button></div>`;
    h.querySelector(".chinh").onclick = danhThap;
    h.querySelector(".phu").onclick = () => moDoi(moThap);
  });
}
function danhThap() {
  if (!sanSang()) return;
  dauTran({
    ten: `Tháp Vô Tận · Tầng ${v.thap + 1}`,
    nen: Object.values(D.VUNG)[v.thap % 7].nen,
    ta: DR.doiCua(v).map(DR.gonRong),
    dich: DR.doiThap(v.thap + 1),
    xong(kq, thang) {
      const q = DR.xongThap(v, kq);
      doi();
      baoKq(thang, 0, q.qua, { tiep: danhThap, chuTiep: thang ? "Tầng kế tiếp" : "Đánh lại", ve: veVeBanDo });
    },
  });
}
function moDau() {
  bang(D.DAU.ten, (h) => {
    h.innerHTML = `<p class="ghi-chu">Bạn có <b>${v.cup} cúp</b>. Mỗi ngày năm đối thủ mới. Muốn đấu với bạn bè thật thì vào phòng chung, sang đảo bạn rồi bấm Đấu rồng.</p><ul class="ai">${[
      0, 1, 2, 3, 4,
    ]
      .map((i) => {
        const o = DR.doiDau(v, i, ngay()),
          roi = v.ngay.dau.includes(i);
        return `<li><b>${o.ten}</b>${hangDoi(o.doi)}<small>${roi ? "Đã thắng" : `+${20 + i * 5} cúp`}</small><button type="button" class="${roi ? "phu" : "chinh"} nho" data-i="${i}">Đấu</button></li>`;
      })
      .join("")}</ul><div class="hang"><button type="button" class="phu nho" data-doi>Đổi đội hình</button></div>`;
    h.onclick = (e) => {
      if ("doi" in e.target.dataset) return moDoi(moDau);
      if (!e.target.dataset.i || !sanSang()) return;
      const i = +e.target.dataset.i,
        o = DR.doiDau(v, i, ngay());
      dauTran({
        ten: "Đấu với " + o.ten,
        nen: "co",
        ta: DR.doiCua(v).map(DR.gonRong),
        dich: o.doi,
        xong(kq, thang) {
          const q = DR.xongDau(v, i, kq);
          doi();
          baoKq(thang, 0, q.qua, { tiep: moDau, chuTiep: "Đối thủ khác", ve: veVeBanDo });
        },
      });
    };
  });
}
// Cộng hưởng tộc của đội đang xếp.
const TEN_CS_NGAN = { mau: "máu", danh: "sát thương", hut: "hút máu", ne: "né", chi: "chí mạng" };
function huongChu(ds) {
  const { ds: h } = DR.congHuong(ds),
    cong = (o, he) =>
      Object.entries(o)
        .map(([k, n]) => `+${n * he}% ${TEN_CS_NGAN[k]}`)
        .join(", ");
  return `<p class="huong">${
    h
      .map(([k, n]) =>
        k === "ngu"
          ? `<span class="toc" style="--m:#ffd23d">Ngũ tộc: ${cong(D.NGU_TOC, 1)}</span>`
          : `<span class="toc" style="--m:${D.TOC[k].mau}">${BI(D.TOC[k].bt)}${n} ${D.TOC[k].ten}: ${cong(D.HUONG[k], n > 2 ? 2 : 1)}</span>`,
      )
      .join("") || "<small>Hai rồng cùng tộc, hoặc năm tộc khác nhau, thì cả đội được cộng hưởng.</small>"
  }</p>`;
}
// Đội hình: chạm rồng ở dưới để vào hay rời đội; chạm ô ở trên để đổi lên đầu hàng.
function moDoi(ve = null) {
  let quay = ve;
  bang("Đội hình", (h, _, lai) => {
    const doi2 = DR.doiCua(v);
    h.innerHTML = `<div class="xep">${[2, 3, 4, 0, 1].map((i) => `<button type="button" class="${i < 2 ? "truoc" : ""}" data-o="${i}" ${doi2[i] ? "" : "disabled"}>${doi2[i] ? `<img src="${R.anh(doi2[i].loai, doi2[i].doan, doi2[i].mac)}" alt="${an(DR.tenCua(doi2[i]))}">` : ""}<small>${i < 2 ? "Hàng trước" : "Hàng sau"}</small></button>`).join("")}</div>
      ${huongChu(doi2)}<p class="ghi-chu">Tổng lực chiến <b>${soDep(doi2.reduce((s, r) => s + DR.lucChien(r), 0))}</b>. Hàng trước chịu đòn trước, nên để rồng trâu máu ở đó. Chạm ô đang có rồng để đẩy nó lên đầu.</p>
      <div class="hang"><button type="button" class="chinh nho" data-manh>Xếp năm con mạnh nhất</button>${quay ? '<button type="button" class="phu nho" data-xong>Xong</button>' : ""}</div>
      <div class="luoi">${xepManh(v.rong)
        .map((r) =>
          theRong(r, `<small>Lực ${soDep(DR.lucChien(r))}</small>`).replace("<button", `<button aria-pressed="${v.doi.includes(r.id)}"`),
        )
        .join("")}</div>`;
    h.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.id) {
        const id = +b.dataset.id;
        if (v.doi.includes(id)) v.doi = v.doi.filter((x) => x !== id);
        else if (v.doi.length < 5) v.doi.push(id);
        else return loi("Đội chỉ có năm chỗ. Chạm một con trong đội để cho nó nghỉ.");
      } else if (b.dataset.o) {
        const id = v.doi[+b.dataset.o];
        v.doi = [id, ...v.doi.filter((x) => x !== id)];
      } else if ("manh" in b.dataset)
        v.doi = xepManh(v.rong)
          .slice(0, 5)
          .sort((a, c) => DR.chiSo(c).mau - DR.chiSo(a).mau)
          .map((r) => r.id);
      else if ("xong" in b.dataset) {
        const f = quay;
        quay = null;
        return f();
      } else return;
      Nhac.phat("bam");
      doi();
      lai(true);
    };
  });
}
