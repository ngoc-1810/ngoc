// Bắc Nam Truyền Kỳ: kỳ ngộ dọc đường, sổ kỳ ngộ, danh hiệu.

let theoKn = null; // số thứ tự kỳ ngộ đang đi tìm
const knCuaVung = (ma) => D.KY_NGO.findIndex((k, i) => k[0] === ma && !G.kn[i]), // chuyện đang chờ ở vùng đó, -1 là hết
  tenHieu = (k) => (k !== "khach" && co(D.DANH_HIEU, k) ? D.DANH_HIEU[k][0] : ""),
  hieuTa = () => (KH.coHieu(G.hieu, G.kn) ? G.hieu : "khach");
function veHieu() {
  const e = tg.ta;
  if (!e) return;
  const k = hieuTa();
  e.el?.remove();
  e.el = null;
  if (k === "khach") return;
  tg.nhan(e, tenHieu(k), "hieu");
  e.el.style.color = D.DANH_HIEU[k][2];
}
async function thaKyNgo() {
  const ma = G.vung,
    i = knCuaVung(ma);
  if (i < 0) return;
  const [, ten, mo, ao] = D.KY_NGO[i],
    p = KHV.choKyNgo(ma, tg.L, i);
  if (p) await tg.them({ mo, ao, ten, x: p[0], z: p[1], cao: 1.25, chan: true, noi: "kyngo", lop: "kyngo", kn: i, h: 0.3 });
}
async function gapKyNgo(e) {
  const i = e.kn,
    [ma, ten, mo, ao, loi, chon] = D.KY_NGO[i],
    anh = anhNv(mo, ao),
    c = await thoai(ten, loi, { chon: [...chon.map((x) => (x[3] ? `${x[0]} (vào trận)` : x[0])), "Để sau"], anh });
  if (!chon[c]) return;
  const [, duc, ket, quai] = chon[c],
    v = V[ma];
  if (quai) {
    const s = KH.vanMoi({ phe0: doiTran(), phe1: quai5(v.cap[1], quai, 2 + v.cap[1] / 40, 6 / quai.length), nen: v.nen }),
      thang = await danh(s, { ten: `Kỳ ngộ · ${ten}` });
    if (thang) thuong(s);
    await veBanDo();
    if (!thang) return loiKhuyen();
  }
  const cu = Object.keys(D.DANH_HIEU).filter((k) => KH.coHieu(k, G.kn));
  G.kn[i] = c + 1;
  if (theoKn === i) theoKn = null;
  tg.bo(e);
  if (!quai) cong(100 + v.cap[1] * 20);
  bao(`${D.DUC[duc][0]} +1`, "vui");
  await thoai(ten, ket, { anh });
  for (const k in D.DANH_HIEU)
    if (KH.coHieu(k, G.kn) && !cu.includes(k)) {
      G.hieu = k;
      Nhac.phat("len");
      bao(`Danh hiệu mới: ${tenHieu(k)}`, "vui");
    }
  veHieu();
  veHud();
  luu();
  if (G.vung === ma && !ban) await thaKyNgo();
}
function timKyNgo(i) {
  dongBang();
  theoKn = theoKn === i ? null : i;
  if (theoKn === null) return veHud();
  const ma = D.KY_NGO[i][0],
    di = () => {
      veHud();
      if (!tg.tuDi) nho.tuDi();
    };
  if (ma === G.vung) return di();
  Nhac.phat("cong");
  sang(ma).then(di);
}
function veSoKyNgo(h, lai) {
  const n = KH.demDuc(G.kn),
    can = (d) =>
      Object.entries(d)
        .map(([k, x]) => (k === "tong" ? `Xong ${x} kỳ ngộ` : `${D.DUC[k][0]} ${x}`))
        .join(", ");
  h.innerHTML = `<p class="ghi-chu">Mỗi vùng có người lạ đứng đợi, tên có dấu <b>?</b> màu xanh. Cách bạn chọn cộng vào Nghĩa, Trí hoặc Dũng, đủ thì có danh hiệu. Không có lựa chọn nào sai.</p><p class="kn-duc">${Object.entries(
    D.DUC,
  )
    .map(([k, [t, m]]) => `<b style="--m:${m}">${t} ${n[k]}</b>`)
    .join("")}<span>${n.tong}/${D.KY_NGO.length} chuyện</span></p><div class="luoi kn-hieu"></div><div class="kn-ds"></div>`;
  const [o, ds] = [h.querySelector(".kn-hieu"), h.querySelector(".kn-ds")];
  for (const [k, [ten, d, m]] of Object.entries(D.DANH_HIEU)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "o";
    b.disabled = !KH.coHieu(k, G.kn);
    b.setAttribute("aria-pressed", k === hieuTa());
    b.innerHTML = `<b style="color:${m}">${ten}</b><small>${k === "khach" ? "Không hiện tên hiệu" : can(d)}</small>`;
    b.onclick = () => {
      G.hieu = k;
      Nhac.phat("mo");
      veHieu();
      veHud();
      luu();
      lai(true);
    };
    o.append(b);
  }
  D.KY_NGO.forEach(([ma, ten, mo, ao, , chon], i) => {
    const e = document.createElement("div"),
      c = chon[G.kn[i] - 1],
      cho_ = knCuaVung(ma) === i;
    e.innerHTML = `<img src="${anhNv(mo, ao)}" alt=""><div><b>${c || cho_ ? ten : "Chưa gặp"}</b><small>${V[ma].ten}${c ? ` · ${D.DUC[c[1]][0]}` : ""}</small>${c ? `<p>${c[2]}</p>` : ""}</div>${c || cho_ ? `<button class="${c ? "phu" : "chinh"} nho" type="button">${c ? "Chọn lại" : theoKn === i ? "Thôi tìm" : "Đi tìm"}</button>` : ""}`;
    if (!c && !cho_) e.className = "kin";
    const b = e.querySelector("button");
    if (b)
      b.onclick = c
        ? async () => {
            G.kn[i] = 0;
            for (const x of [...tg.vat]) if (x.noi === "kyngo") tg.bo(x);
            veHieu();
            veHud();
            luu();
            lai(true);
            await thaKyNgo();
          }
        : () => timKyNgo(i);
    ds.append(e);
  });
}
