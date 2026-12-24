// Linh Thú: Giải Thuê Thú. Mỗi ngày sáu con cho thuê, chọn ba, thắng liền bảy trận. Ai cũng gặp cùng một giải.

const TRAN_GIAI = 7;
const giaiNay = () => (G.giai = docGiai(G.giai)); // sang ngày mới thì giải mới
let chonThue = [], // đang chọn thuê những con thứ mấy
  doiThue = -1; // con của mình định đem đổi
const oThue = (o, i, dang, nhom) =>
  `<button type="button" class="o" data-${nhom}="${i}" aria-pressed="${dang}"><img src="${anh(o.l)}" alt=""><span>${an(ten(o))}</span><span class="cac-he">${LT.L(o.l).he.map(chip).join("")}</span><small>${LT.DAC[o.dt][0]}</small></button>`;
const keChieu = (o) => `<li><b>${an(ten(o))}</b> ${o.ch.map((c) => LT.C(c).ten).join(", ")}</li>`;
const topGiai = () =>
  [{ ten: "Mình", n: giaiNay().kl, ta: true }, ...[...phong.nguoi.values()].map((o) => ({ ten: o.ten || "Bạn", n: klGiaiBan(o.gt) }))].sort(
    (a, b) => b.n - a.n,
  );
// Kết quả giải hôm nay bạn cùng phòng gửi sang, không tin dữ liệu lạ.
const klGiaiBan = (gt) =>
  Array.isArray(gt) && gt[0] === NhapVai.homNay() && Number.isInteger(gt[1]) ? Math.max(0, Math.min(TRAN_GIAI, gt[1])) : 0;
function veGiai(h, lai) {
  const g = giaiNay(),
    ngay = g.so,
    cuoi = `<p class="ghi-chu">Hôm nay thắng liền nhiều nhất <b>${g.kl}/${TRAN_GIAI}</b>.</p>${
      phong.nguoi.size
        ? `<ol class="top-giai">${topGiai()
            .map((x) => `<li class="${x.ta ? "ta" : ""}"><span>${an(x.ten)}</span><b>${x.n}/${TRAN_GIAI}</b></li>`)
            .join("")}</ol>`
        : ""
    }`;
  if (g.xong) {
    h.innerHTML = `<p><b>Vô địch giải hôm nay!</b> ${g.nhan ? "Bạn đã nhận quà rồi. Mai có giải mới, sáu con khác." : "Chọn một con trong đội thuê để giữ luôn, tố chất 31 cả bốn chỉ số."}</p>${g.nhan ? "" : `<div class="luoi" style="--o:118px">${g.doi.map((o, i) => oThue(o, i, false, "giu")).join("")}</div>`}${cuoi}<div class="hang"><button type="button" class="phu" data-lai>Thi lại cho vui</button></div>`;
  } else if (!g.doi.length) {
    const ds = LT.deThue(TheGioi.ngau(ngay * 6113));
    chonThue = chonThue.filter((i) => i < ds.length);
    h.innerHTML = `<p class="ghi-chu">Không cần linh thú của mình. Thuê <b>ba trong sáu con</b> dưới đây, đều cấp 50, rồi thắng liền ${TRAN_GIAI} trận. Thắng một trận thì được đổi một con lấy con của người vừa thua. Thua là thi lại từ đầu, thi bao nhiêu lần cũng được. Con chọn đầu tiên ra sân trước.</p><div class="luoi" style="--o:118px">${ds.map((o, i) => oThue(o, i, chonThue.includes(i), "thue")).join("")}</div>${chonThue.length ? `<ul class="ghi-chu chieu-thue">${chonThue.map((i) => keChieu(ds[i])).join("")}</ul>` : ""}<div class="hang"><button type="button" class="chinh" data-vao ${chonThue.length === 3 ? "" : "disabled"}>${chonThue.length === 3 ? "Vào giải" : `Chọn thêm ${3 - chonThue.length} con`}</button></div>${cuoi}`;
  } else {
    const t = g.tran + 1,
      d = LT.doiThue(TheGioi.ngau(ngay * 6113 + t), t),
      cu = g.doiDuoc ? LT.doiThue(TheGioi.ngau(ngay * 6113 + g.tran), g.tran).doi : null;
    h.innerHTML = `${cu ? `<h3>Đổi một con?</h3><p class="ghi-chu">${doiThue < 0 ? "Chọn con của bạn muốn đem đổi, hoặc bỏ qua mà đấu tiếp." : `Đổi ${an(ten(g.doi[doiThue]))} lấy con nào?`}</p>${doiThue < 0 ? "" : `<div class="luoi" style="--o:118px">${cu.map((o, i) => oThue(o, i, false, "lay")).join("")}</div><ul class="ghi-chu chieu-thue">${cu.map(keChieu).join("")}</ul>`}` : ""}<h3>Đội thuê của bạn</h3><div class="luoi" style="--o:118px">${g.doi.map((o, i) => oThue(o, i, cu && doiThue === i, "ta")).join("")}</div><ul class="ghi-chu chieu-thue">${g.doi.map(keChieu).join("")}</ul>
      <h3>Trận ${t}/${TRAN_GIAI}: ${an(d.ten)}</h3><p class="doi-thu">${d.doi.map((o) => `<img src="${anh(o.l)}" alt="${an(ten(o))}" title="${an(ten(o))}">`).join("")}${d.troi ? `<b class="troi" style="--h:${LT.TROI[d.troi].mau}">${LT.TROI[d.troi].ten}</b>` : ""}</p><div class="hang"><button type="button" class="chinh" data-dau>Đấu trận ${t}</button><button type="button" class="phu" data-lai>Bỏ, thuê lại</button></div>${cuoi}`;
  }
  h.onclick = (e) => {
    const b = e.target.closest("button")?.dataset;
    if (!b) return;
    if (b.thue) {
      const i = +b.thue;
      chonThue = chonThue.includes(i) ? chonThue.filter((x) => x !== i) : [...chonThue, i].slice(-3);
      Nhac.phat("mo");
    } else if ("vao" in b) {
      const ds = LT.deThue(TheGioi.ngau(ngay * 6113));
      Object.assign(g, { tran: 0, doi: chonThue.map((i) => ds[i]), doiDuoc: 0 });
      chonThue = [];
      Nhac.phat("tang");
    } else if (b.ta && g.doiDuoc) {
      doiThue = doiThue === +b.ta ? -1 : +b.ta;
      Nhac.phat("mo");
    } else if (b.lay && doiThue >= 0) {
      g.doi[doiThue] = LT.doiThue(TheGioi.ngau(ngay * 6113 + g.tran), g.tran).doi[+b.lay];
      g.doi[doiThue].c = 50;
      g.doi[doiThue].hp = LT.toiDa(g.doi[doiThue]);
      g.doiDuoc = 0;
      doiThue = -1;
      Nhac.phat("batDuoc");
    } else if ("lai" in b) Object.assign(g, { tran: 0, doi: [], doiDuoc: 0, xong: 0 });
    else if (b.giu && !g.nhan) {
      g.nhan = 1;
      const c = { ...g.doi[+b.giu], iv: LT.IV31.slice() },
        dau = !G.doi.length;
      delete c.g;
      c.hp = LT.toiDa(c);
      bao(`${ten(c)} đã vào ${them(c)}`, "vui");
      Nhac.phat("batDuoc");
      if (dau) taoTheo();
      veHud();
    } else if ("dau" in b) return dauGiai();
    else return;
    luu();
    lai();
  };
}
async function dauGiai() {
  const g = giaiNay(),
    t = g.tran + 1,
    d = LT.doiThue(TheGioi.ngau(g.so * 6113 + t), t);
  if (ban || !g.doi.length) return;
  dongBang();
  doiThue = -1;
  g.doiDuoc = 0;
  const r = await danh({
    a: g.doi,
    b: d.doi,
    kieu: "nguoi",
    ten: d.ten,
    kho: d.kho,
    troi: d.troi,
    nhac: "trum",
    nen: ["co", "rung", "cat", "tuyet", "lua", "ma", "thu"][t - 1],
  });
  if (r.thang) {
    g.tran = t;
    g.kl = Math.max(g.kl, t);
    if (t >= TRAN_GIAI) g.xong = 1;
    else g.doiDuoc = 1;
  } else Object.assign(g, { tran: 0, doi: [], doiDuoc: 0 });
  await xong(r);
  if (r.thang) demViec("dau");
  else bao(`Dừng ở trận ${t}. Thuê đội khác thi lại nhé.`);
  if (g.xong) {
    Nhac.phat("thang");
    bao("Vô địch Giải Thuê Thú!", "vui");
  }
  moViecNgay("giai");
}
