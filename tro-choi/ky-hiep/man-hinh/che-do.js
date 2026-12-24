// Bắc Nam Truyền Kỳ: Ngũ Hành Trận, Võ Đài, Vạn Yêu Lục.

// ---------- Vạn Yêu Lục ----------
function soYeu(s) {
  if (s.kieu === "ngay") return; // trùm ngày đứng dậy nhiều lần, không tính
  for (const [q, n, k] of KH.ghiYeu(G.yeu, s)) {
    KhoDo.cong(k);
    bao(`Vạn Yêu Lục: hạ ${n} ${D.QUAI[q].ten}, thưởng ${k} KNB`, "vui");
  }
}
const khacDuoc = (h) => Object.keys(D.KHAC).find((k) => D.KHAC[k] === h); // hành khắc được h
function veYeuLuc(h, lai) {
  const ds = Object.keys(D.QUAI),
    gap = ds.filter((q) => G.yeu[q]).length;
  h.innerHTML = `<p class="ghi-chu">Hạ con nào thì con đó hiện hình ở đây. Đạt mốc là được thưởng KNB. Đã gặp <b>${gap}/${ds.length}</b>.</p><div class="yl-chi" hidden></div><div class="luoi yl" style="--o:104px"></div>`;
  const chi = h.querySelector(".yl-chi");
  for (const q of ds) {
    const o = D.QUAI[q],
      n = G.yeu[q] || 0,
      moc = KH.mocYeu(q),
      ke = moc.find(([m]) => n < m),
      b = document.createElement("button");
    b.type = "button";
    b.className = `o${o.mau > 5 ? " trum" : ""}${n ? "" : " kin"}`;
    b.innerHTML = `<img src="anh/${q}.webp" alt=""><b>${n ? o.ten : "Chưa gặp"}</b><small>${ke ? `${n}/${ke[0]}` : `${soVn(n)} · đủ mốc`}</small>`;
    b.onclick = () => {
      Nhac.phat("bam");
      for (const x of h.querySelectorAll(".yl .o")) x.setAttribute("aria-pressed", x === b);
      const noi = THU_TU.filter((m) => V[m].quai?.[q] || V[m].trum?.q === q).map((m) => V[m].ten),
        pb = D.PHUBAN.filter((p) => p.dot.flat().includes(q)).map((p) => p.ten);
      chi.hidden = false;
      chi.innerHTML = `<img src="anh/${q}.webp" alt="" class="${n ? "" : "kin"}"><div><b>${n ? o.ten : "Chưa gặp"} ${hanh(o.hanh)}</b><p class="ghi-chu">Sợ hành ${D.HANH[khacDuoc(o.hanh)]}. ${n ? `Chiêu: ${o.ch.map((c) => D.CHIEU[c].ten).join(", ")}.${o.mau > 5 ? ` Vận công: <b>${D.CHIEU[KH.theVan({ q })].ten}</b>. ${KHTran.moTa(KH.theVan({ q }))}` : ""}` : "Hạ một lần để biết chiêu của nó."}</p><p class="ghi-chu">Gặp ở: ${[...noi, ...pb].join(", ") || "Tháp và Hầm Mộ"}. Mốc: ${moc.map(([m, k]) => `${n >= m ? "✓ " : ""}${m} con ${k} KNB`).join(" · ")}</p></div>`;
      chi.scrollIntoView({ block: "nearest" });
    };
    b.setAttribute("aria-pressed", false);
    h.querySelector(".yl").append(b);
  }
}

// ---------- Võ Đài ----------
function veVoDai(h, vao) {
  const i = KH.bacVoDai(G.vd.d),
    ke = D.VO_DAI[i + 1];
  h.innerHTML = `<div class="tt-lon">${BT("cup")}<div><b>${D.VO_DAI[i][0]} · ${soVn(G.vd.d)} điểm</b><p class="ghi-chu">Đấu 5 với 5, ai cũng cấp 100, đồ Vô Song +16. Bậc càng cao đối thủ càng mạnh. Thắng được 25 điểm, thắng liền thì thêm tới 20. Thua mất 15, nhưng không rớt khỏi bậc đang đứng.${G.vd.chuoi > 1 ? ` Đang thắng liền <b>${G.vd.chuoi}</b> trận.` : ""}${ke ? ` Còn <b>${ke[1] - G.vd.d}</b> điểm nữa lên ${ke[0]}.` : ""}</p></div></div><div class="hang"><button class="chinh" type="button">Lên đài</button></div><ol class="vd-bac">${D.VO_DAI.map(([t, d, , k], j) => `<li class="${j === i ? "nay" : j <= G.vd.cao ? "qua" : ""}"><b>${t}</b><small>${d} điểm${k ? ` · ${j <= G.vd.cao ? "đã nhận" : "thưởng"} ${soVn(k)} KNB` : ""}</small></li>`).join("")}</ol>`;
  h.querySelector(".chinh").onclick = vao(voDai);
}
async function voDai() {
  const d0 = doTy(G.do),
    { chu, ds, mac } = KH.doVoDai(G.vd.d, G.doi.length),
    bac = KH.bacVoDai(G.vd.d),
    s = KH.vanMoi({ phe0: doiTy(G.doi, d0, toiId(), G.tp), phe1: ds, kieu: "pvp", nen: "co" }),
    thang = await danh(s, {
      mac: Object.fromEntries(s.u.map((u) => [u.id, u.phe ? mac : macU(u, d0)])),
      ten: `Võ Đài · ${chu}`,
      nhac: "trum",
      gioi: 1,
    }),
    { diem, thuong: qua } = KH.quaVoDai(G.vd, thang),
    moi = KH.bacVoDai(G.vd.d);
  if (thang) {
    G.thang++;
    KhoDo.cong(THUONG_VD + bac * 15 + qua);
    viecXong("ty");
  }
  if (moi > bac) Nhac.phat("len");
  luu();
  await veBanDo();
  const c = await thoai(
    "Chủ Võ Đài",
    [
      thang ? `Bạn hạ được ${chu}, ${diem} điểm.` : `${chu} thắng trận này. ${diem ? `Bạn mất ${-diem} điểm.` : "Bạn không mất điểm."}`,
      moi > bac
        ? `Lên bậc ${D.VO_DAI[moi][0]}!${qua ? ` Thưởng ${soVn(qua)} KNB.` : ""} Đánh tiếp chứ?`
        : `Đang ở bậc ${D.VO_DAI[moi][0]}, ${soVn(G.vd.d)} điểm. Đánh tiếp chứ?`,
    ],
    { chon: ["Đánh tiếp", "Nghỉ"], anh: anhNv("mini_male_e", "thuLinh") },
  );
  if (c === 0) voDai();
}

// ---------- Ngũ Hành Trận ----------
const vongKhac = "Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thuỷ, Thuỷ khắc Hoả, Hoả khắc Kim",
  nenHanh = { kim: "nui", moc: "rung", thuy: "bien", hoa: "lua", tho: "cat" };
function veNguHanh(h, vao) {
  const nay = G.nh.d === homNay();
  h.innerHTML = `<div class="tt-lon">${BT("amduong")}<div><b>${G.nh.qua ? `Đã phá ${G.nh.qua} lần · nhanh nhất ${G.nh.kl} hiệp` : "Chưa phá lần nào"}</b><p class="ghi-chu">Năm cửa Kim, Mộc, Thuỷ, Hoả, Thổ, tự chọn thứ tự. Qua cửa nào được ấn hành đó. Ấn khắc được cửa đang đánh thì cả đội công, thủ +${KH.AN * 100}%, và Ngũ Hành Ma Tôn ở cuối cũng yếu đi. ${vongKhac}.</p><p class="ghi-chu">Hôm nay cửa ${hanh(KH.cuaThinh(homNay()))} đang Thịnh, địch ở đó mạnh hơn hẳn: nên có ấn khắc rồi hãy vào. Máu chỉ hồi 40% giữa các cửa. ${nay ? "Hôm nay đã nhận thưởng." : `Phá trận lần đầu hôm nay được <b>${THUONG_NH} KNB</b> và năm viên đá nâng đồ.`}</p></div></div><div class="hang"><button class="chinh" type="button">Vào trận</button></div>`;
  h.querySelector(".chinh").onclick = vao(nguHanh);
}
// Hỏi đi cửa nào. Trả về hành đã chọn, null là bỏ về.
function chonCua(qua, thinh, dung_) {
  let c = null;
  return new Promise((r) =>
    bang(
      `Ngũ Hành Trận · cửa ${qua.length + 1}/5`,
      (h) => {
        h.innerHTML = `<p class="ghi-chu">${vongKhac}. ${qua.length ? `Đúng thế khắc ${dung_} lần.` : "Cửa đầu chưa có ấn nào, chọn cửa không Thịnh."}</p><div class="nh-cua"></div><div class="hang"><button class="phu" type="button" data-dong>Bỏ trận, về thành</button></div>`;
        for (const k of Object.keys(D.HANH)) {
          const xong = qua.includes(k),
            an_ = KH.anKhac(qua, k),
            b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.disabled = xong;
          b.style.setProperty("--h", MAUHE[k]);
          b.innerHTML = `<b>${D.HANH[k]}</b><small>${xong ? "Đã có ấn" : an_ ? `Có ấn khắc, đội +${KH.AN * 100}%` : `Cần ấn ${D.HANH[khacDuoc(k)]}`}</small>${k === thinh && !xong ? "<em>Thịnh</em>" : ""}`;
          b.onclick = () => {
            c = k;
            dongBang();
          };
          h.querySelector(".nh-cua").append(b);
        }
      },
      { dong: () => r(c) },
    ),
  );
}
async function nguHanh() {
  const qua = [],
    ngay = homNay(),
    thinh = KH.cuaThinh(ngay);
  let mau_ = null,
    dung_ = 0,
    hiep = 0;
  ban = true;
  for (let b = 0; b < 6; b++) {
    const cuoi = b === 5,
      k = cuoi ? null : await chonCua(qua, thinh, dung_);
    if (!cuoi && !k) return veBanDo();
    const an_ = !cuoi && KH.anKhac(qua, k);
    if (an_) dung_++;
    let phe0 = doiTran();
    if (an_) phe0 = KH.themAn(phe0);
    if (mau_) phe0.forEach((u, i) => (u.hp = Math.max(1, Math.round(Math.min(1, mau_[i] + 0.4) * u.max))));
    const dong = G.doi.length,
      s = KH.vanMoi({
        phe0,
        phe1: cuoi ? KH.doMaTon(dung_, G.c, sucDo(), dong) : KH.doCua(k, b, k === thinh, G.c, sucDo(), dong),
        nen: cuoi ? "tinh" : nenHanh[k],
      }),
      thang = await danh(s, {
        ten: cuoi ? "Ngũ Hành Ma Tôn" : `Cửa ${D.HANH[k]}${an_ ? " · có ấn khắc" : ""}`,
        nhac: cuoi || k === thinh ? "trum" : "dau",
        gioi: 0.8,
      });
    hiep += s.lan - 1;
    if (!thang) {
      await veBanDo();
      return void (await thoai(
        "Người Giữ Trận",
        cuoi
          ? `Bạn dừng trước Ma Tôn, đúng thế khắc ${dung_}/4 lần. Đi đúng vòng khắc thì hắn yếu hẳn.`
          : `Bạn dừng ở cửa ${D.HANH[k]}. ${an_ ? "Nâng đồ hoặc lên cấp rồi quay lại nhé." : `Lần sau lấy ấn ${D.HANH[khacDuoc(k)]} trước, nó khắc được cửa này.`}`,
      ));
    }
    thuong(s, cuoi);
    mau_ = s.u.filter((u) => u.phe === 0).map((u) => u.hp / u.max);
    if (!cuoi) {
      qua.push(k);
      bao(`Được Ấn ${D.HANH[k]}, khắc được cửa ${D.HANH[D.KHAC[k]]}`, "vui");
      ban = true;
    }
  }
  G.nh.qua++;
  G.nh.kl = G.nh.kl ? Math.min(G.nh.kl, hiep) : hiep;
  const lanDau = G.nh.d !== ngay;
  if (lanDau) {
    G.nh.d = ngay;
    KhoDo.cong(THUONG_NH);
    for (let i = 0; i < 5; i++) nhatDo();
  }
  viecXong("pb");
  luu();
  await veBanDo();
  await thoai(
    "Người Giữ Trận",
    `Ngũ Hành Trận đã phá trong ${hiep} hiệp, đúng thế khắc ${dung_}/4 lần. Nhanh nhất: ${G.nh.kl} hiệp.${lanDau ? ` Đây là ${THUONG_NH} KNB và đá nâng đồ của bạn.` : ""}`,
  );
}
