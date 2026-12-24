// Bắc Nam Truyền Kỳ: quốc chiến. Luật ở luat.js, tên nước và cứ điểm ở du-lieu/quoc-chien.js.

let cuChon = null,
  tinQc = []; // chiến sự lượt vừa rồi
const hamQc = () => D.QUAN_HAM.filter(([n]) => G.qc.cong >= n).at(-1)[1],
  coNuoc = (n, lop = "") => (n < 0 ? coBang("#6b6470", "ma", lop) : coBang(D.NUOC[n][1], D.NUOC[n][2], lop));
function quanCong(n) {
  const cu = hamQc();
  G.qc.cong += n;
  bao(`+${n} quân công`, "vui");
  if (hamQc() !== cu) {
    bao(`Bạn được phong ${hamQc()}!`, "vui");
    Nhac.phat("len");
  }
  luu();
}
// Tranh nền bản đồ: tuyết ở bắc, sông chia đôi, đồng lúa ở nam.
const NEN_QC = (() => {
  const nui = (x, y, k, m, d) =>
      `<path d="M${x - 7 * k} ${y}L${x - k} ${y - 9 * k}L${x + 2 * k} ${y - 6 * k}L${x + 4 * k} ${y - 8 * k}L${x + 9 * k} ${y}Z" fill="${m}"/><path d="M${x - k} ${y - 9 * k}L${x + 2 * k} ${y - 6 * k}L${x + k} ${y}H${x - 2 * k}Z" fill="${d}"/>`,
    cay = (x, y, m) => `<path d="M${x} ${y - 4}l2 4h-4z" fill="${m}"/><path d="M${x} ${y}v1" stroke="#5b3d22" stroke-width=".6"/>`,
    duong = Object.entries(D.CU_DIEM)
      .flatMap(([k, c]) => c[6].filter((x) => x > k).map((x) => `M${c[1]} ${c[2]}L${D.CU_DIEM[x][1]} ${D.CU_DIEM[x][2]}`))
      .join("");
  return `<svg viewBox="0 0 100 74" aria-hidden="true"><defs><linearGradient id="qc-dat" x2="0" y2="1"><stop stop-color="#e6eff6"/><stop offset=".3" stop-color="#b9cfb0"/><stop offset=".55" stop-color="#9dbd68"/><stop offset="1" stop-color="#d4b45c"/></linearGradient></defs><rect width="100" height="74" fill="url(#qc-dat)"/>${[
    [8, 12, 1],
    [33, 9, 0.8],
    [66, 10, 0.8],
    [93, 13, 1],
    [38, 24, 0.6],
    [62, 25, 0.6],
  ]
    .map(([x, y, k]) => nui(x, y, k, "#8fa3b8", "#f4f9fd"))
    .join(
      "",
    )}<path d="M-2 43C14 47 20 33 36 41S60 47 70 40S90 45 102 40" fill="none" stroke="#e9dfae" stroke-width="8"/><path d="M-2 43C14 47 20 33 36 41S60 47 70 40S90 45 102 40" fill="none" stroke="#4fa3cf" stroke-width="6"/><path d="M4 43C16 45 21 35 34 40M58 43C68 42 74 39 82 41" fill="none" stroke="#a9dcf0" stroke-width=".6"/>${[
    [6, 57],
    [10, 62],
    [35, 52],
    [39, 56],
    [62, 54],
    [66, 50],
    [92, 58],
    [95, 64],
    [30, 68],
    [70, 69],
    [36, 32],
    [64, 32],
  ]
    .map(([x, y], i) => cay(x, y, i > 9 ? "#4f8456" : "#4c8a3c"))
    .join(
      "",
    )}<path d="M10 70l9-3 3 4-9 3zM80 66l8-2 3 4-8 2z" fill="#e8cf6a" stroke="#b7952f" stroke-width=".4"/><path d="${duong}" fill="none" stroke="#7a5a35" stroke-width="1.7" opacity=".5"/><path d="${duong}" fill="none" stroke="#f6e7bd" stroke-width="1" stroke-dasharray="2 1.2"/></svg>`;
})();
function veQc(h) {
  const q = G.qc,
    t = q.t;
  if (!t || q.nuoc === null) {
    h.innerHTML = `<p class="ghi-chu">Bắc Quốc và Nam Quốc giành nhau chín cứ điểm trong ${KH.QC_LUOT} lượt. Chiếm kinh thành địch là thắng ngay, hết lượt thì bên giữ nhiều cứ điểm hơn thắng. Chọn nước để ra trận, chiến dịch sau đổi nước cũng được.</p><div class="qc-nuoc">${D.NUOC.map(([ten, m, , ta], i) => `<button type="button" class="o" style="--c:${m}" aria-pressed="${i === q.nuoc}">${coNuoc(i, "to")}<b>${ten}</b><small>${ta}</small></button>`).join("")}</div><p class="ghi-chu">${hamQc()} · ${soVn(q.cong)} quân công · thắng ${q.thang} chiến dịch. Thắng càng nhiều, địch càng mạnh.</p>`;
    h.querySelectorAll(".qc-nuoc button").forEach((b, i) => {
      b.onclick = () => {
        q.nuoc = i;
        q.t = KH.qcMoi(i, Math.random, q.thang);
        tinQc = [];
        cuChon = null;
        Nhac.phat("mo");
        luu();
        NhapVai.veLai();
      };
    });
    return;
  }
  const dich = 1 - q.nuoc,
    toiDuoc = KH.qcTuoi(t, q.nuoc),
    canGiu = t.nham && t.cu[t.nham][0] === q.nuoc;
  if (!cuChon || !co(D.CU_DIEM, cuChon)) cuChon = canGiu ? t.nham : toiDuoc[0];
  h.innerHTML = `<div class="qc"><div class="qc-dem">${coNuoc(q.nuoc)}<b>${KH.qcDem(t, q.nuoc)}</b><span>Lượt ${t.luot}/${KH.QC_LUOT}</span><b>${KH.qcDem(t, dich)}</b>${coNuoc(dich)}</div><div class="qc-ban">${NEN_QC}${Object.entries(
    D.CU_DIEM,
  )
    .map(([k, [ten, x, y]]) => {
      const [chu, quan] = t.cu[k];
      return `<button type="button" data-cu="${k}" class="${k === t.nham ? "nham " : ""}${toiDuoc.includes(k) ? "toi" : ""}" style="left:${x}%;top:${(y / 74) * 100}%" aria-pressed="${k === cuChon}" aria-label="${ten}, ${chu < 0 ? "quân cướp" : D.NUOC[chu][0]} giữ, ${quan} quân">${coNuoc(chu)}<i><u style="width:${quan}%"></u></i><small>${ten}</small></button>`;
    })
    .join("")}</div><div class="qc-tin"></div></div>`;
  const p = h.querySelector(".qc-tin"),
    k = cuChon,
    [chu, quan] = t.cu[k],
    giu = k === t.nham && chu === q.nuoc,
    danhDuoc = toiDuoc.includes(k),
    loi = giu
      ? "Địch sắp đánh vào đây. Giữ mà thắng thì chặn được địch, thua là mất cứ điểm."
      : danhDuoc
        ? "Quân giữ càng đông thì trận càng khó. Đánh thua cũng làm họ hao 30 quân."
        : chu === q.nuoc
          ? "Đang trong tay nước mình, chưa bị nhắm tới."
          : "Chưa có đường tới. Chiếm cứ điểm nối liền trước đã.";
  p.innerHTML = `<h3>${D.CU_DIEM[k][0]}</h3><p class="ghi-chu">${chu < 0 ? "Quân cướp" : D.NUOC[chu][0]} giữ · ${quan}/100 quân. ${loi}</p><div class="qc-mau"><span>Máu đội</span><i><u style="width:${Math.round(t.mau * 100)}%"></u></i><b>${Math.round(t.mau * 100)}%</b></div><div class="hang">${giu || danhDuoc ? `<button type="button" class="chinh" data-danh>${giu ? "Giữ" : "Đánh"}</button>` : ""}<button type="button" class="phu" data-nghi>Dưỡng quân</button></div><ul>${tinQc.map(([phe, chu_]) => `<li class="${phe > 0 ? "ta" : phe < 0 ? "dich" : ""}">${chu_}</li>`).join("") || "<li>Chọn một cứ điểm có vòng sáng để đánh. Dấu ! đỏ là nơi địch sắp tới.</li>"}</ul><p class="ghi-chu">Dưỡng quân: bỏ một lượt, máu đội đầy lại, mỗi cứ điểm thêm 12 quân.</p><p class="ghi-chu">${hamQc()} · ${soVn(q.cong)} quân công</p>`;
  h.querySelectorAll("[data-cu]").forEach((b) => {
    b.onclick = () => {
      cuChon = b.dataset.cu;
      Nhac.phat("bam");
      NhapVai.veLai();
    };
  });
  p.querySelector("[data-nghi]").onclick = () => quaLuot(null);
  const nut = p.querySelector("[data-danh]");
  if (nut)
    nut.onclick = async () => {
      dongBang();
      let r = false;
      if (phong.nguoi.size) {
        const c = await thoai("Quản Gia Trầm", `${giu ? "Giữ" : "Đánh"} ${D.CU_DIEM[k][0]} với ai?`, {
          chon: ["Rủ cả phòng", "Đội của mình", "Thôi"],
        });
        if (c === 2) return moThuThach("qc");
        r = c === 0;
      }
      tranQc(k, giu, r);
    };
}
async function tranQc(k, giu, ruPhong) {
  const q = G.qc,
    ten = D.CU_DIEM[k][0],
    doi = await doiChung(
      ruPhong && { k: "ru", loai: "qc", ma: k, vay: giu, nuoc: q.nuoc },
      `Rủ cả phòng ${giu ? "giữ" : "đánh"} ${ten}`,
      tamPhap(),
      q.t.mau,
    );
  if (!doi) return moThuThach("qc");
  const dich = KH.qcDich(q.t, k, q.nuoc, nguoiO(doi)),
    { s, thang } = await danhChung(doi, dich, D.CU_DIEM[k][5], `Quốc chiến · ${giu ? "Giữ" : "Đánh"} ${ten} · ${dich.tuong}`, { qc: 1 }),
    minh = s.u.filter((u) => u.phe === 0 && (u.chu == null || u.chu === toiId()));
  await veBanDo();
  quaLuot({ k, thang, mau: minh.reduce((a, u) => a + u.hp / u.max, 0) / minh.length });
}
function quaLuot(viec) {
  const q = G.qc,
    { tin, cong } = KH.qcQua(q.t, q.nuoc, viec),
    { xong } = q.t;
  tinQc = tin;
  cuChon = null;
  if (cong) quanCong(cong);
  if (xong === null) {
    luu();
    return moThuThach("qc");
  }
  const dem = [KH.qcDem(q.t, q.nuoc), KH.qcDem(q.t, 1 - q.nuoc)];
  q.t = null;
  if (xong > 0) q.thang++;
  quanCong(xong > 0 ? 100 : xong ? 20 : 50);
  Nhac.phat(xong > 0 ? "thang" : "thua");
  bang("Quốc chiến", (h) => {
    h.innerHTML = `<div class="tt-lon">${coNuoc(q.nuoc, "to")}<div><b>${xong > 0 ? `${D.NUOC[q.nuoc][0]} toàn thắng!` : xong ? `${D.NUOC[1 - q.nuoc][0]} thắng chiến dịch này.` : "Hai nước giảng hoà."}</b><p class="ghi-chu">Cứ điểm ${dem[0]} : ${dem[1]}. ${hamQc()} · ${soVn(q.cong)} quân công.</p></div></div><ul class="qc-ket">${tinQc.map(([, chu_]) => `<li>${chu_}</li>`).join("")}</ul><div class="hang"><button class="chinh" type="button">Chiến dịch mới</button><button class="phu" type="button" data-dong>Đóng</button></div>`;
    h.querySelector(".chinh").onclick = () => {
      dongBang();
      moThuThach("qc");
    };
  });
}
