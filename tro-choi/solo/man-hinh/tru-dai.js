// Trụ đài (tầng nối tầng, giữ máu, nhận phúc lộc) và Trận hôm nay (ai cũng gặp một trận giống nhau, có link thách bạn).
const { TRU } = D,
  rn = Math.random;
// Chuyến đang chơi nằm trong luu.truVan: { n: tầng, con: phần máu còn lại, phuc: [đã nhận], chon: [ba thứ đang chờ chọn], toi, tro, do, mau, san, t: đối thủ }.
function moTru() {
  const v = luu.truVan;
  if (!v) return moChon("tru");
  bang(`Trụ đài: tầng ${v.n}`, `${taChuyen(v)}<p>Kỷ lục: ${luu.truKy} tầng.</p>`, [
    ["Đi tiếp", () => (v.chon ? chonPhuc() : keTang())],
    [
      "Bỏ chuyến này, đi lại từ đầu",
      () => {
        luu.truVan = null;
        ghi();
        $("bang").hidden = true;
        moChon("tru");
      },
    ],
    ["Về menu", () => ($("bang").hidden = true)],
  ]);
}
const datTang = (v, n) => Object.assign(v, { n, t: TRU.tang(n, rn, v.t?.dich), san: batKy(Object.keys(VeSan.SAN)), chon: null });
function batDauTru() {
  luu.truVan = datTang({ con: 1, phuc: [], toi: luu.toi, tro: luu.tro, do: [...luu.do], mau: luu.mau }, 1);
  ghi();
  keTang();
}
function taChuyen(v) {
  const dem = Object.entries(v.phuc.reduce((o, m) => ((o[m] = (o[m] || 0) + 1), o), {}));
  return `<p>${D.VO_SI[v.toi].ten} còn <b>${Math.round(v.con * 100)}%</b> máu.${dem.length ? ` Phúc lộc: ${dem.map(([m, n]) => D.PHUC[m].ten + (n > 1 ? ` ×${n}` : "")).join(", ")}.` : ""}</p>`;
}
function keTang() {
  if (tr) raTran();
  const v = luu.truVan,
    { t } = v,
    d = D.VO_SI[t.dich];
  bang(
    `Tầng ${v.n}: ${d.ten}`,
    `${t.chu ? "<p><b>Chủ đài.</b> Máu dày hơn, có sẵn một vạch khí. Thắng thì được nhiều sao hơn.</p>" : ""}
    ${t.la ? `<p><b>${D.LA[t.la].ten}.</b> ${D.LA[t.la].ta}</p>` : ""}${taChuyen(v)}<p>Một hiệp phân thắng bại. Thua là hết chuyến.</p>`,
    [
      ["Vào trận", () => (($("bang").hidden = true), vaoTru())],
      ["Nghỉ, lúc khác đi tiếp", () => (($("bang").hidden = true), man("menu"))],
    ],
  );
}
function vaoTru() {
  const v = luu.truVan,
    { t } = v,
    phuc = TRU.gopPhuc(v.phuc);
  dungTran({
    che: "tru",
    san: v.san,
    them: { d: t },
    mau: [v.mau, v.mau || t.dich !== v.toi ? 0 : 1],
    may: LD.taoMay(1, t.kho, rn),
    st: LD.tao(
      { id: v.toi, tro: v.tro, do: v.do, kim: KhoDo.kim("vs", v.toi), phuc, con: v.con },
      { id: t.dich, tro: t.tro, do: t.do, phuc: t.phuc },
      0,
      { la: t.la, can: 1 },
    ),
  });
}
// Bỏ trận giữa chừng thì chuyến đi vẫn còn, nhưng máu đã mất là mất.
function boTru() {
  const f = tr.st.ng[0],
    v = luu.truVan;
  if (v) v.con = Math.max(0.05, Math.min(v.con, f.mau / f.max));
  ghi();
}
function hetTru(tySo) {
  const v = luu.truVan,
    f = tr.st.ng[0],
    n = v.n,
    thang = tr.st.thang === 0;
  KhoDo.tran(thang, thang ? Math.min(2, 0.4 + n * 0.08) * (v.t.chu ? 1.5 : 1) : 0.5);
  if (thang) {
    v.con = Math.min(1, f.mau / f.max + TRU.HOI + (TRU.gopPhuc(v.phuc).hoi || 0));
    const moi = TRU.moiPhuc(v.phuc, rn);
    luu.truKy = Math.max(luu.truKy, n);
    datTang(v, n + 1);
    v.chon = moi.length ? moi : null;
    ghi();
    return v.chon ? chonPhuc(tySo) : keTang();
  }
  const moi = n - 1 > (tr.kyCu ?? luu.truKy);
  luu.truVan = null;
  ghi();
  bang(`Dừng ở tầng ${n}`, `${tySo}<p>Đã qua ${n - 1} tầng. ${moi ? "Kỷ lục mới!" : `Kỷ lục: ${luu.truKy} tầng.`}</p>`, [
    ["Đi chuyến mới", () => (raTran(), batDauTru())],
    ["Chọn võ sĩ", () => (raTran(), moChon("tru"))],
    ["Về menu", () => (raTran(), man("menu"))],
  ]);
}
function chonPhuc(dau = "") {
  if (tr && tr.che !== "tru") raTran();
  const v = luu.truVan,
    lay = (m) => {
      v.phuc.push(m);
      v.chon = null;
      ghi();
      keTang();
    };
  bang(
    `Qua tầng ${v.n - 1}!`,
    (h) => {
      h.innerHTML = `${dau}<p>Hồi máu, còn <b>${Math.round(v.con * 100)}%</b>. Chọn một phúc lộc mang theo:</p><div class="phuc">${v.chon.map((m) => `<button type="button" data-phuc="${m}"><canvas width="96" height="96"></canvas><span><b>${D.PHUC[m].ten}</b>${D.PHUC[m].ta}</span></button>`).join("")}</div>`;
      for (const b of h.querySelectorAll("[data-phuc]")) {
        VeVat.veDo(b.firstChild.getContext("2d"), D.PHUC[b.dataset.phuc], 4, 4, 88);
        b.onclick = () => (Nhac.phat("len"), lay(b.dataset.phuc));
      }
    },
    [["Nghỉ, lúc khác chọn", () => (tr && raTran(), man("menu"))]],
  );
}
// Lệnh MIS: bỏ qua mấy tầng, mỗi tầng lấy đại một phúc lộc.
function nhayTang(k) {
  const v = luu.truVan;
  for (let i = 0; i < k; i++) {
    const m = TRU.moiPhuc(v.phuc, rn)[0];
    if (m) v.phuc.push(m);
  }
  v.con = 1;
  datTang(v, v.n + k);
  ghi();
  keTang();
}

// ---------- Trận hôm nay ----------
// Hai bên tay không, người chơi dùng võ sĩ của ngày (chưa mở cũng được dùng), nên ai cũng gặp đúng một trận.
const phutGiay = (g) => `${Math.floor(g / 60)}:${String(Math.floor(g % 60)).padStart(2, "0")}`,
  khoCua = (k) => KHO.find((x) => x[0] === k),
  CACH_NGAY = {
    doc: () => (tr?.che === "ngay" ? tr.them.d : null),
    hop: (d) =>
      D.DS.includes(d.toi) &&
      D.DS.includes(d.dich) &&
      Object.hasOwn(VeSan.SAN, d.san) &&
      !!khoCua(d.kho) &&
      (d.la === "" || Object.hasOwn(D.LA, d.la)),
    moTa: (d) => [`${D.VO_SI[d.toi].ten} gặp ${D.VO_SI[d.dich].ten}`, D.LA[d.la]?.ten].filter(Boolean).join(" · "),
    dat: (d) => vaoNgay({ toi: d.toi, dich: d.dich, san: d.san, la: d.la, kho: d.kho }),
  },
  thach = Thach.tao({
    game: "solo",
    ten: "Solo",
    cach: CACH_NGAY,
    chu: (k) => (k.w ? `thắng trong ${phutGiay(k.g)}` : `thắng ${k.h} hiệp`),
  });
function vaoNgay(d) {
  if (tr) raTran();
  $("bang").hidden = true;
  const tro = (id) => D.DS[(D.DS.indexOf(id) + 5) % D.DS.length];
  dungTran({
    che: "ngay",
    san: d.san,
    them: { d },
    mau: [0, d.toi === d.dich ? 1 : 0],
    may: LD.taoMay(1, khoCua(d.kho)[2], rn),
    st: LD.tao({ id: d.toi, tro: tro(d.toi) }, { id: d.dich, tro: tro(d.dich) }, 0, { la: d.la }),
  });
}
const nutNgay = thach.homNay(
  document.querySelector('[data-che="tap"]'),
  (r) => {
    const chon = (ds) => ds[Math.floor(r() * ds.length)],
      toi = chon(D.DS);
    return {
      toi,
      dich: chon(D.DS.filter((k) => k !== toi)),
      san: chon(Object.keys(VeSan.SAN)),
      la: chon(["", ...Object.keys(D.LA)]),
      kho: chon(["vua", "kho"]),
    };
  },
  () => {},
);
nutNgay.classList.remove("s-nut");
