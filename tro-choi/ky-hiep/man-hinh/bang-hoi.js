// Bắc Nam Truyền Kỳ: bang hội.

const coBang = (mau_, hinh, lop = "") => `<span class="co-bang ${lop}" style="--c:${mau_}">${BT(hinh)}</span>`,
  coTa = (lop) => coBang(D.CO_BANG.mau[G.bang.mau], D.CO_BANG.hinh[G.bang.hinh], lop),
  hieuBang = () => D.CO_BANG.hieu.filter(([n]) => G.bang.cong >= n).at(-1)[1];
function ngayBang() {
  const d = homNay();
  if (G.bang.ngay.d !== d) G.bang.ngay = KH.chuanBang({ ngay: { d } }).ngay;
  return G.bang.ngay;
}
function congHien(n, vi) {
  const cu = hieuBang();
  G.bang.cong += n;
  bao(`${vi}: +${n} cống hiến`, "vui");
  if (hieuBang() !== cu) {
    bao(`${G.bang.ten} nay là ${hieuBang()}!`, "vui");
    Nhac.phat("len");
  }
}
function viecXong(k) {
  const n = ngayBang(),
    can = D.VIEC_BANG[k][1];
  if (++n.v[k] === can && KH.viecBang(n.d).includes(k)) congHien(20, `Xong việc bang "${D.VIEC_BANG[k][0]}"`);
  luu();
}
// Dựng đội mình cho trận cấp 100, đồ Vô Song +16; tin: lời mời gửi cả phòng, null là đi một mình. Trả về null nếu huỷ lời mời.
async function doiChung(tin, tieu, them, mau_ = 1) {
  const theo_ = tin ? await ru(tin, tieu) : [];
  if (!theo_) return null;
  const d0 = doTy(G.do),
    minh = doiTy(G.doi, d0, toiId(), G.tp, them),
    khachU = theo_.flatMap((x) => capDoi({ ...x.n, ten: x.ten }, 100, KH.congDo(doTy(x.d), them, G.tp), x.d.pet.b, x.id));
  for (const u of minh) u.hp = Math.max(1, Math.round(u.max * mau_));
  return { theo_, d0, phe0: [...minh.slice(0, 2), ...khachU, ...minh.slice(2, Math.max(2, 6 - theo_.length))] };
}
const nguoiO = (doi) => doi.phe0.filter((u) => u.p).length;
async function danhChung({ theo_, d0, phe0 }, { ds, mac: macDich }, nen, tua, them = {}) {
  const s = Object.assign(KH.vanMoi({ phe0, phe1: ds, kieu: "pvp", nen }), them),
    mac = Object.fromEntries(s.u.map((u) => [u.id, macU(u, u.phe ? macDich : d0)]));
  theo_.forEach((x, j) => {
    mac[2 + j * 2] = mac[3 + j * 2] = doTy(x.d);
  });
  if (theo_.length) s.u[0].ten = tenToi();
  const thang = await danh(s, { mac, ten: tua, nhac: "trum", ban_: theo_.map((x) => x.id), gioi: 1 });
  return { s, thang };
}
// Công thành, giữ thành. Hai bên cùng chịu luật của thành. ruPhong: cả phòng cùng đánh.
async function congThanh(ma, vay, ruPhong) {
  const [bangDich, chu, , , , , luat] = D.THANH[ma],
    viec = vay ? "Giữ" : "Công",
    doi = await doiChung(ruPhong && { k: "ru", loai: "thanh", ma, vay }, `Rủ cả phòng ${vay ? "giữ" : "đánh"} thành ${V[ma].ten}`, [
      luat,
      ...tamPhap(),
    ]);
  if (!doi) return;
  const dich = KH.doThanh(ma, nguoiO(doi), vay),
    { s, thang } = await danhChung(doi, dich, V[ma].nen, `${viec} thành ${V[ma].ten} · ${bangDich}`, { thanh: [ma, vay ? 1 : 0] });
  await xongThanh(s, thang, true);
  await thoai(
    chu,
    thang
      ? vay
        ? "Tường thành này ta gõ mãi không đổ. Hẹn hôm khác!"
        : `Giỏi lắm. Từ nay cờ ${G.bang.ten} treo ở ${V[ma].ten}. Giữ cho chắc nhé.`
      : vay
        ? "Thành này về tay ta rồi. Muốn lấy lại thì cứ tới!"
        : "Về luyện thêm rồi quay lại. Cổng thành lúc nào cũng mở cho người dám đánh.",
    { anh: anhNv(dich.ds[0].nv, dich.ds[0].p, dich.mac) },
  );
}
async function xongThanh(s, thang, chuTran) {
  // khách chỉ được thêm thành, không bao giờ mất thành vì trận của người khác
  const [ma, vay] = s.thanh,
    b = G.bang,
    n = ngayBang();
  if (chuTran && vay) {
    n.giu = true;
    if (!thang) b.giu = b.giu.filter((k) => k !== ma);
  }
  if (thang) {
    if (!vay && !b.giu.includes(ma)) {
      b.giu.push(ma);
      congHien(30, `Lấy được thành ${V[ma].ten}`);
      if (b.giu.length === 10) bao(`${b.ten} đã giữ đủ mười thành!`, "vui");
    } else if (vay) congHien(20, `Giữ được thành ${V[ma].ten}`);
    viecXong("thanh");
  } else bao(vay ? `Không giữ được ${V[ma].ten}.` : `Chưa phá được ${V[ma].ten}.`);
  await veBanDo();
}
function moBang(dang = "thanh") {
  bang(
    "Bang hội",
    (h, the) => {
      const b = G.bang,
        n = ngayBang(),
        vay = !n.giu && KH.vayThanh(n.d, b.giu),
        lai = () => NhapVai.veLai(),
        vao = (ma, giu) => async () => {
          dongBang();
          let r_ = false;
          if (phong.nguoi.size) {
            const c = await thoai("Quản Gia Trầm", `${giu ? "Giữ" : "Đánh"} thành ${V[ma].ten} với ai?`, {
              chon: ["Rủ cả phòng", "Đội của mình", "Thôi"],
            });
            if (c === 2) return;
            r_ = c === 0;
          }
          congThanh(ma, giu, r_);
        };
      h.innerHTML = `<div class="tt-lon bang-dau">${coTa("to")}<div><b>${an(b.ten)}</b><p class="ghi-chu">${hieuBang()} · ${soVn(b.cong)} cống hiến · giữ <b>${b.giu.length}/10</b> thành</p></div></div><div class="s"></div>`;
      const s = h.querySelector(".s");
      if (the === "thanh") {
        s.innerHTML = `<p class="ghi-chu">Mỗi vùng có một thành. Hai bên đều cấp 100, đồ Vô Song +16 và cùng chịu luật của thành, nên chọn phái, bộ đồ, trận pháp hợp luật là thắng. Có thành rồi thì mỗi ngày một thành bị vây, giữ không được là mất.</p><div class="pb thanh-ds"></div>`;
        for (const ma of Object.keys(D.THANH).sort((a, c) => (c === vay) - (a === vay))) {
          const [bd, chu, phai, , tp, ta] = D.THANH[ma],
            cua = b.giu.includes(ma),
            e = document.createElement("div");
          if (ma === vay) e.className = "vay";
          e.innerHTML = `${cua ? coTa() : coBang("#6b6470", "ngoc")}<div><b>${V[ma].ten}</b><small>${ma === vay ? `<b>Đang bị ${bd} vây!</b>` : cua ? "Cờ của bạn đang treo" : `${bd} giữ · chủ tướng ${chu}`}</small><small>${phai.map((p) => D.PHAI[p].ten).join(", ")} · trận ${D.TRAN[tp][0]}</small><small>${ta}</small></div><button type="button" class="${ma === vay ? "chinh" : cua ? "phu" : "chinh"}">${ma === vay ? "Giữ thành" : cua ? "Đánh lại" : "Công thành"}</button>`;
          e.querySelector("button").onclick = vao(ma, ma === vay);
          s.lastChild.append(e);
        }
      } else if (the === "viec") {
        s.innerHTML = `<p class="ghi-chu">Mỗi ngày ba việc, xong một việc được 20 cống hiến. Cống hiến chỉ để lên danh hiệu cho bang, không khoá món gì.</p><div class="diem"></div><h3>Danh hiệu</h3><div class="diem"></div>`;
        const [a, c] = s.querySelectorAll(".diem");
        for (const k of KH.viecBang(n.d)) {
          const [ta, can] = D.VIEC_BANG[k],
            co_ = Math.min(can, n.v[k]),
            e = document.createElement("div");
          e.innerHTML = `<div><b>${ta}</b><small>${co_ >= can ? "Đã xong" : "Chưa xong"}</small></div><em>${co_}<i>/${can}</i></em>`;
          if (co_ >= can) e.className = "xong";
          a.append(e);
        }
        for (const [moc, ten] of D.CO_BANG.hieu) {
          const e = document.createElement("div");
          if (b.cong >= moc) e.className = "xong";
          e.innerHTML = `<div><b>${ten}</b></div><em>${soVn(moc)}</em>`;
          c.append(e);
        }
      } else if (the === "tam") {
        s.innerHTML = `<p class="ghi-chu">Chọn ba tâm pháp, cả đội được cộng khi đánh quái, trùm, phụ bản, tháp, hầm mộ và công thành. Đổi lúc nào cũng được. Đang chọn ${b.tp.length}/3.</p><div class="luoi" style="--o:200px"></div>`;
        for (const [k, [ten, ta, bt]] of Object.entries(D.TAM_PHAP)) {
          const e = document.createElement("button");
          e.type = "button";
          e.className = "o mon-chieu";
          e.setAttribute("aria-pressed", b.tp.includes(k));
          e.innerHTML = `${BT(bt)}<span>${ten}</span><small>${ta}</small>`;
          e.onclick = () => {
            b.tp = b.tp.includes(k) ? b.tp.filter((x) => x !== k) : [...b.tp.slice(-2), k];
            Nhac.phat("bam");
            doiXong();
            lai();
          };
          s.lastChild.append(e);
        }
      } else {
        s.innerHTML = `<label class="ten-bang">Tên bang<input maxlength="18" value="${an(b.ten)}" autocomplete="off"></label><h3>Màu cờ</h3><div class="hang mau-co"></div><h3>Hình trên cờ</h3><div class="hang hinh-co"></div>`;
        s.querySelector("input").onchange = (e) => {
          b.ten = KH.chuanBang({ ten: e.target.value }).ten;
          luu();
          lai();
        };
        D.CO_BANG.mau.forEach((m, i) => {
          const e = document.createElement("button");
          e.type = "button";
          e.style.setProperty("--c", m);
          e.setAttribute("aria-label", `Màu ${i + 1}`);
          e.setAttribute("aria-pressed", i === b.mau);
          e.onclick = () => {
            b.mau = i;
            Nhac.phat("bam");
            doiXong();
            lai();
          };
          s.querySelector(".mau-co").append(e);
        });
        D.CO_BANG.hinh.forEach((k, i) => {
          const e = document.createElement("button");
          e.type = "button";
          e.innerHTML = coBang(D.CO_BANG.mau[b.mau], k);
          e.setAttribute("aria-label", `Hình ${i + 1}`);
          e.setAttribute("aria-pressed", i === b.hinh);
          e.onclick = () => {
            b.hinh = i;
            Nhac.phat("bam");
            doiXong();
            lai();
          };
          s.querySelector(".hinh-co").append(e);
        });
      }
    },
    {
      the: [
        ["thanh", "Công thành"],
        ["viec", "Việc hôm nay"],
        ["tam", "Tâm pháp"],
        ["co", "Cờ bang"],
      ],
      dang,
    },
  );
}
