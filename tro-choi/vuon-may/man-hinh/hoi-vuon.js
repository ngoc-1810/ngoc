// Khu Vườn: bảng Hội vườn (hội tuần, hàng xóm, bắt bọ đêm, huy hiệu), gian hàng, và nút mở khoá món bằng vàng.

// Nút b chọn món k. Món chưa mở thì hiện giá: bấm lần một hỏi lại, bấm lần hai mới trừ vàng rồi làm luôn việc của nút.
function nutMo(b, loai, k, ten, lam) {
  if (VM.coMo(v, loai, k)) {
    b.onclick = lam;
    return;
  }
  const g = VM.giaMo(loai, k),
    the = document.createElement("span");
  the.className = "gia-mo";
  the.innerHTML = V.vang + soVang(g);
  b.classList.add("khoa");
  b.append(the);
  b.onclick = () => {
    if (v.vang < g) return bao(`${ten} cần ${soVang(g)} vàng, bạn có ${soVang(v.vang)}.`);
    if (!b.classList.contains("hoi-mua")) {
      for (const x of document.querySelectorAll(".hoi-mua")) x.classList.remove("hoi-mua");
      b.classList.add("hoi-mua");
      Nhac.phat("bam");
      return;
    }
    if (!VM.moKhoa(v, loai, k)) return;
    Nhac.phat("batDuoc");
    bao(`Đã mở ${ten}`, "vui");
    doi();
    veKhay();
    lam();
  };
}
// Hạt chưa mở trên khay: xem trước rồi mới mua
function moHat(k) {
  const [ten, lau, g] = D.CAY[k],
    c = VM.giaMo("cay", k);
  bang(`Hạt ${ten}`, (h) => {
    const mon = Object.keys(D.MON).filter((m) => co(D.MON[m][1], k)),
      lai = Object.keys(D.LAI).filter((m) => D.LAI[m].slice(1, 3).includes(k));
    h.innerHTML = `<div class="xem-hat"><svg viewBox="-34 -72 68 100">${`<g transform="translate(0 -6)">${V.cay(k, 4)}</g>${V.chau("dat")}`}</svg><div><p>Lớn trong ${lauChu(lau)}, mỗi quả bán ${g} vàng.</p><p>Dùng làm: ${mon.map((m) => D.MON[m][0]).join(", ") || "chưa có món nào"}.</p><p>Lai ra: ${lai.map((m) => D.LAI[m][0]).join(", ")}.</p></div></div>`;
    dong(
      h,
      V.vang.replace("vang", "vang to"),
      `<b>${soVang(c)} vàng</b><small>Mở một lần, gieo mãi mãi. Bạn có ${soVang(v.vang)}.</small>`,
      "Mở hạt",
      () => {
        if (!VM.moKhoa(v, "cay", k)) return;
        Nhac.phat("batDuoc");
        bao(`Đã mở hạt ${ten}`, "vui");
        hat = k;
        doi();
        veKhay();
        dongBang();
      },
      v.vang < c,
    );
  });
}

// ---------- Hội vườn ----------
const phanTuan = () => {
  const n = new Date();
  return (((NhapVai.homNay() + 3) % 7) + (n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds()) / 86400) / 7;
};
const coQuaHoi = () =>
  VM.mocHoi(v).some((m, i) => v.hoi.d >= m && !(v.hoi.qua & (1 << i))) ||
  Object.keys(D.HUY).some((k) => (v.huy[k] || 0) < 3 && VM.demHuy(v, k) >= D.HUY[k][2][v.huy[k] || 0]);
const nhanThuong = (r, lai) => {
  if (!r) return;
  Nhac.phat("thang");
  bao(`+${soVang(r.vang)} vàng${r.hoa?.length ? " và " + r.hoa.map(VM.ten).join(", ") : ""}`, "vui");
  mung(r);
  doi();
  lai(true);
};
function veHoiTuan(h, lai) {
  const p = phanTuan(),
    moc = VM.mocHoi(v),
    cao = moc[moc.length - 1];
  h.innerHTML = `<p class="ghi-chu">Hái quả, làm món, giao đơn đều được điểm. Ba cây dưới đây được <b>gấp đôi</b>. ${p > 6 / 7 ? `Còn ${lauChu((1 - p) * 604800)}` : `Còn ${Math.ceil((1 - p) * 7)} ngày`} là chốt hạng.</p>
<div class="chu-de">${VM.chuDe(v.hoi.tuan)
    .map((k) => `<button type="button" data-k="${k}">${V.mon(k)}<span>${VM.ten(k)}</span><small>x2</small></button>`)
    .join("")}</div>
<div class="duong-moc"><i style="width:${Math.min(100, (v.hoi.d / cao) * 100)}%"></i></div><div class="moc-hang"></div><div class="bang-hang"></div>`;
  for (const b of h.querySelectorAll(".chu-de button"))
    b.onclick = () => {
      hat = b.dataset.k;
      Nhac.phat("bam");
      veKhay();
      dongBang();
      bao(`Đang cầm hạt ${VM.ten(hat)}`);
    };
  moc.forEach((m, i) => {
    const b = document.createElement("button"),
      da = v.hoi.qua & (1 << i),
      du = v.hoi.d >= m;
    b.type = "button";
    b.className = da ? "da" : du ? "du" : "";
    b.disabled = !!da || !du;
    b.innerHTML = `${V.hopQua()}<b>${soVang(m)}</b><small>${da ? "Đã nhận" : `${soVang(VM.vangMoc(v, i))} vàng${i > 2 ? " + hoa" : ""}`}</small>`;
    b.onclick = () => nhanThuong(VM.nhanMoc(v, i), lai);
    h.querySelector(".moc-hang").append(b);
  });
  h.querySelector(".bang-hang").innerHTML = VM.bangHoi(v, p)
    .map(
      (x, i) =>
        `<div class="${x.toi ? "toi" : ""}"><b class="hang-${i + 1}">${i + 1}</b>${V.nguoiVuon(x.toi ? v.canh : { ...canhXom(x.i) })}<span>${x.toi ? "Bạn" : D.HANG_XOM[x.i][0]}</span><strong>${soVang(x.d)}</strong><small>${soVang(D.HOI_HANG[Math.min(i, 3)][0] + 40 * v.hoi.cap)} vàng</small></div>`,
    )
    .join("");
}
const canhXom = (i) => ({ ao: 0, toc: 0, non: 0, lung: 0, tay: 0, ...D.HANG_XOM[i][2] });
function veXom(h) {
  VM.kyHx(v, gio());
  h.innerHTML = `<p class="ghi-chu">Sáu nhà quanh đây do máy trồng, vườn thay cây mỗi bốn giờ (còn ${lauChu(14400 - (gio() % 14400))}). Sang tưới cây, bắt bọ hộ: mỗi việc được vàng, bắt bọ thì được giữ một con. Giúp đủ ${D.GIUP} việc là có quà.</p>`;
  D.HANG_XOM.forEach(([ten], i) => {
    const n = v.hx.d[i].length;
    dong(
      h,
      V.nguoiVuon(canhXom(i)),
      `<b>${ten}</b><small>${n >= D.GIUP ? "Đã giúp đủ, cảm ơn bạn" : `Đã giúp ${n}/${D.GIUP} việc`}</small>`,
      "Sang chơi",
      () => thamXom(i),
    );
  });
}
function thamXom(i) {
  xem = { id: "xom", i, v: VM.vuonHx(v, i, gio()), giup: [] };
  $("xem").firstChild.textContent = `Vườn ${D.HANG_XOM[i][0]}`;
  dongBang();
  Nhac.phat("mo");
  doiMan();
}
// Giúp hàng xóm một việc, trả về false nếu nhà này không cần thêm
function giupXom(e, viec, i, j) {
  const ten = D.HANG_XOM[xem.i][0],
    r = VM.giupHx(v, xem.i, viec, i, j, gio());
  if (!r) {
    bao(v.hx.d[xem.i].length >= D.GIUP ? `${ten} bảo đủ rồi, bạn nghỉ tay đi.` : "Vườn vừa thay cây mới.");
    xem.v = VM.vuonHx(v, xem.i, gio());
    return;
  }
  VM.giupHo(xem.v, viec, i, j, gio());
  Nhac.phat(viec === "bo" ? "co" : "nuoc");
  dongTac(viec);
  bay(e, "+" + r.vang, V.vang, "vang-ra");
  if (viec === "bo") bay(e, "+1", V.svg(`<g transform="translate(32 34) scale(2)">${V.bo(r.bo)}</g>`), "cham-hon");
  mung(r);
  if (r.qua) {
    Nhac.phat("thang");
    bao(`${ten}: ${D.HANG_XOM[xem.i][4]}`, "vui");
    bao(r.qua.k ? `Nhận ${r.qua.n} ${VM.ten(r.qua.k)}` : `Nhận ${r.qua.vang} vàng`, "vui");
    mung(r.qua);
  }
  doi();
}
function veHuy(h, lai) {
  const TEN = ["Đồng", "Bạc", "Vàng"];
  h.innerHTML = `<p class="ghi-chu">Đã có ${Object.values(v.huy).reduce((a, b) => a + b, 0)}/${Object.keys(D.HUY).length * 3} huy hiệu. Những gì bạn làm từ trước cũng được tính.</p>`;
  for (const [k, [ten, viec, moc]] of Object.entries(D.HUY)) {
    const m = v.huy[k] || 0,
      n = VM.demHuy(v, k),
      toi = moc[Math.min(m, 2)];
    dong(
      h,
      `<span class="huy muc-${m}">${BT(m ? "huy" : "cup")}</span>`,
      `<b>${ten}</b><small>${viec}: ${soVang(Math.min(n, 1e6))}/${soVang(toi)}${m ? ` · đang có hạng ${TEN[m - 1]}` : ""}</small><div class="thanh"><i style="width:${Math.min(100, (n / toi) * 100)}%"></i></div>`,
      m > 2 ? "✓" : `Nhận ${soVang(D.HUY_VANG[m])}`,
      () => nhanThuong(VM.nhanHuy(v, k), lai),
      m > 2 || n < toi,
    );
  }
}
function moHoi(dang = "hoi") {
  bang(
    "Hội vườn",
    (h, the, lai) => {
      if (the === "xom") veXom(h);
      else if (the === "huy") veHuy(h, lai);
      else if (the === "dem") veBatBo(h);
      else veHoiTuan(h, lai);
    },
    {
      dang,
      the: [
        ["hoi", "Hội tuần"],
        ["xom", "Hàng xóm"],
        ["dem", "Bắt bọ đêm"],
        ["huy", "Huy hiệu"],
      ],
    },
  );
}
// Kết quả tuần trước, hiện một lần khi mở vườn sang tuần mới
function moKetHoi(r) {
  bang("Hội vườn tuần trước", (h) => {
    h.innerHTML = `<div class="ket-hoi"><b class="hang-${r.hang}">${r.hang}</b><p>${r.hang === 1 ? "Bạn đứng nhất cả xóm!" : r.hang <= 3 ? "Bạn vào nhóm ba người đầu!" : "Tuần này cố thêm chút nữa nhé."}</p><p>Nhận ${soVang(r.vang)} vàng${r.hoa.length ? " và " + r.hoa.map(VM.ten).join(", ") : ""}.</p><button type="button" class="phu">Xem hội tuần này</button></div>`;
    h.querySelector("button").onclick = () => moHoi();
  });
}

// ---------- Gian hàng ----------
const coTienSap = () => v.sap.some((s) => s && gio() >= s.xong);
function veSap(h, lai) {
  h.innerHTML =
    '<p class="ghi-chu">Bày hàng ở đây rồi đi làm việc khác, khách qua đường sẽ mua, được hơn bán thẳng 30%. Tắt máy vẫn bán.</p>';
  v.sap.forEach((s, i) => {
    if (!s) return dong(h, V.sap(), "<b>Sạp trống</b><small>Bày tối đa 10 món một loại</small>", "Bày hàng", () => chonBan(i));
    const xong = gio() >= s.xong;
    dong(
      h,
      V.mon(s.k),
      `<b>${s.n} ${VM.ten(s.k)}</b><small>${xong ? `Đã bán, được ${soVang(s.v)} vàng` : `${soVang(s.v)} vàng · còn ${lauChu(s.xong - gio())}`}</small>`,
      xong ? "Thu tiền" : "Rút về",
      () => {
        const r = xong ? VM.thuSap(v, i, gio()) : VM.rutSap(v, i, gio());
        if (r?.vang) {
          Nhac.phat("tien");
          bao(`+${soVang(r.vang)} vàng`, "vui");
          mung(r);
        }
        doi();
        veSan();
        lai(true);
      },
    ).classList.toggle("xong", xong);
  });
  const c = D.GIA_SAP[v.sap.length - D.SAP];
  if (c)
    dong(
      h,
      V.vang.replace("vang", "vang to"),
      `<b>Mở thêm một sạp</b><small>${soVang(c)} vàng</small>`,
      "Mở",
      () => {
        if (!VM.themSap(v)) return;
        Nhac.phat("batDuoc");
        doi();
        lai(true);
      },
      v.vang < c,
    );
}
function chonBan(i) {
  bang("Bày hàng", (h) => {
    const ds = [...Object.keys(D.CAY), ...Object.keys(D.MON), ...Object.keys(D.LAI)].filter((k) => v.kho[k]);
    h.innerHTML = `<p class="ghi-chu">${ds.length ? "Chọn món để bày. Có khung xanh là khách đang đặt món đó, cân nhắc giữ lại." : "Kho đang trống. Hái quả rồi quay lại."}</p><div class="luoi" style="--o:112px"></div>`;
    const dat = new Set([...v.don, v.khi].flatMap((d) => d.c.filter((c) => !c[2]).map((c) => c[0])));
    for (const k of ds) {
      const n = Math.min(10, v.kho[k]),
        b = document.createElement("button");
      b.type = "button";
      b.className = "o" + (dat.has(k) ? " dang-dat" : "");
      b.innerHTML = `${V.mon(k)}<b>${n} ${VM.ten(k)}</b><small>${soVang(VM.tienSap(k, n))} vàng<br>${lauChu(VM.lauSap(k, n))}</small>`;
      b.onclick = () => {
        if (!VM.bayBan(v, i, k, n, gio())) return;
        Nhac.phat("mo");
        doi();
        veSan();
        moKho("sap");
      };
      h.lastChild.append(b);
    }
  });
}
