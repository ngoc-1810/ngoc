// Di Tích Rồng: bảng của một rồng. Năm thẻ: Chăm sóc, Khảm Ngọc, Trang bị (tệp trang-bi.js), Sách, Tiến hoá.

let theCuoi = "cham";
const chanDung = (r) =>
  `<div class="chan-dung" style="--m:${D.TOC[D.LOAI[r.loai].toc].mau}"><img src="${R.anh(r.loai, r.doan, r.mac)}" alt=""><div>${saoChu(r.sao)}</div><div>${tocChu(r.loai)}</div><small>${D.DOAN[r.doan].ten}${r.ts ? ` · Trùng sinh ${r.ts}` : ""}</small><b class="luc">Lực chiến ${soDep(DR.lucChien(r))}</b></div>`;
function moRong(id, the = theCuoi) {
  const r = DR.rongCua(v, id);
  if (!r) return;
  let oNgoc = Math.max(
    0,
    r.ngoc.findIndex((n) => !n),
  );
  oMac = 0;
  bang(
    DR.tenCua(r),
    (h, k, lai) => {
      theCuoi = k;
      const cs = DR.chiSo(r);
      ({ cham: veCham, ngoc: veNgoc, mac: veMac, sach: veSach, hoa: veHoa })[k](h, r, cs, () => {
        $("nv-bang-ten").textContent = DR.tenCua(r);
        doi();
        lai(true);
      });
    },
    {
      the: [
        ["cham", "Chăm sóc"],
        ["ngoc", "Khảm Ngọc"],
        ["mac", "Trang bị"],
        ["sach", "Sách"],
        ["hoa", "Tiến hoá"],
      ],
      dang: the,
    },
  );
  function veCham(h, r, cs, xong) {
    const no = DR.doNo(r, gio()),
      T = D.TOC[D.LOAI[r.loai].toc];
    h.innerHTML = `<div class="hai-cot">${chanDung(r)}<div>
      <p class="dong"><span>Cấp ${r.cap}</span><span class="thanh"><i style="width:${(r.kn / DR.canKn(r.cap)) * 100}%"></i></span></p>
      <p class="dong"><span>No bụng</span><span class="thanh no"><i style="width:${no}%"></i></span></p>
      <p class="ghi-chu">Máu ${soDep(cs.mau)} · Sát thương ${soDep(cs.danh)} · Nhanh ${cs.nhanh}<br><b>${T.chieu}:</b> ${T.ta}<br>Đánh tộc ${D.TOC[T.khac].ten} đau hơn một nửa.</p>
      <div class="mon-an">${Object.entries(D.AN)
        .map(
          ([k, a]) =>
            `<button type="button" data-an="${k}" ${a.thich === D.LOAI[r.loai].toc ? 'class="thich"' : ""}><i style="--m:${a.mau}"></i>${a.ten}</button>`,
        )
        .join("")}</div>
      <div class="hang"><button type="button" class="chinh" data-v="dao">Đào tạo: ${soDep(DR.giaDaoTao(r))} vàng</button><button type="button" class="phu" data-v="tuong">${r.tuong ? "Thôi làm Chiến Tướng" : "Phong Chiến Tướng"}</button></div>
      <div class="hang"><button type="button" class="phu nho" data-v="ten">Đổi tên</button><button type="button" class="phu nho" data-v="chuyen">Chuyển đảo</button><button type="button" class="phu nho" data-v="tha">Thả về rừng</button></div></div></div>`;
    h.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.an) {
        const q = DR.choAn(v, r, b.dataset.an, gio());
        if (q.loi) return loi(q.loi);
        Nhac.phat(q.len ? "len" : "hoi");
        if (q.len) bao(`${DR.tenCua(r)} lên cấp ${r.cap}!`, "vui");
        else if (q.thich) bao("Đúng món rồng thích!");
        return xong();
      }
      const w = b.dataset.v;
      if (w === "dao") {
        const q = DR.daoTao(v, r);
        if (q.loi) return loi(q.loi);
        Nhac.phat("len");
      } else if (w === "tuong") {
        DR.phongTuong(v, r);
        Nhac.phat("tang");
        if (r.tuong) bao(`${DR.tenCua(r)} là Chiến Tướng: mạnh hơn 15%`, "vui");
      } else if (w === "ten") {
        const o = el(
          `<div class="hang"><input class="o-nhap" maxlength="16" aria-label="Tên mới" value="${an(r.ten)}" placeholder="${an(D.LOAI[r.loai].ten)}"><button type="button" class="chinh nho">Lưu tên</button></div>`,
        );
        b.parentElement.replaceWith(o);
        o.querySelector("input").focus();
        o.querySelector("button").onclick = (e2) => {
          e2.stopPropagation();
          r.ten = o.querySelector("input").value.trim().slice(0, 16);
          xong();
        };
        return;
      } else if (w === "chuyen") {
        const o = el(
          `<div class="hang">${Object.entries(D.DAO)
            .map(
              ([k, d]) =>
                `<button type="button" class="phu nho" ${r.dao === k ? "disabled" : ""}>${d.ten} (${DR.demDao(v, k)}/${DR.MOI_DAO})</button>`,
            )
            .join("")}</div>`,
        );
        b.parentElement.replaceWith(o);
        [...o.children].forEach((x, i) => {
          x.onclick = (e2) => {
            e2.stopPropagation();
            const k = Object.keys(D.DAO)[i];
            if (DR.demDao(v, k) >= DR.MOI_DAO) return loi("Đảo ấy đã đủ rồng.");
            r.dao = k;
            Nhac.phat("bay");
            xong();
          };
        });
        return;
      } else if (w === "tha") {
        if (b.dataset.chac) {
          const q = DR.tha(v, r);
          if (q) return loi(q);
          dongBang();
          bao("Rồng đã về với rừng. Ngọc trả lại túi.");
          return doi();
        }
        b.dataset.chac = 1;
        b.textContent = "Bấm lần nữa để thả hẳn";
        return;
      } else return;
      xong();
    };
  }
  // Bố cục như bản gốc: rồng ở giữa, ba ổ ngọc thành tam giác, năm chỉ số ở dưới, kho ngọc bên phải.
  function veNgoc(h, r, cs, xong) {
    const tui = Object.entries(v.ngoc)
        .map(([m, n]) => [m.slice(0, -1), +m.slice(-1), n])
        .sort((a, b) => b[1] - a[1]),
      cong = (k) => r.ngoc.reduce((s, n) => s + (n && n[0] === k ? D.NGOC[k].v * n[1] : 0), 0);
    h.innerHTML = `<div class="co-ngoc"><div class="kham"><div class="ban-kham"><svg viewBox="0 0 300 200" aria-hidden="true"><path d="M150 34L52 160H248Z"/><circle cx="150" cy="118" r="50"/></svg><img src="${R.anh(r.loai, r.doan, r.mac)}" alt="">${r.ngoc.map((n, i) => `<button type="button" class="o-ngoc o${i}" data-o="${i}" aria-pressed="${i === oNgoc}" aria-label="Ổ ngọc ${i + 1}">${n ? ngocHinh(...n) : ""}</button>`).join("")}</div>
      <ul class="cs">${Object.entries(D.NGOC)
        .map(
          ([k, n]) =>
            `<li><span>${n.cs}</span><span class="vach-cs">${Array.from({ length: 10 }, (_, i) => `<i ${i < Math.min(10, Math.ceil(cong(k) / (n.v * 1.5))) ? 'class="sang"' : ""}></i>`).join("")}</span><b>+${cong(k)}%</b></li>`,
        )
        .join("")}</ul>
      ${r.ngoc[oNgoc] ? '<button type="button" class="phu nho" data-thao>Tháo ngọc ở ổ đang chọn</button>' : '<p class="ghi-chu">Chọn một ổ rồi bấm viên ngọc trong kho để khảm.</p>'}</div>
      <div class="kho-ngoc">${tui.map(([k, c, n]) => `<div><button type="button" data-n="${k}" data-c="${c}" aria-label="${D.NGOC[k].ten} cấp ${c}, có ${n} viên">${ngocHinh(k, c)}<b>${n}</b></button>${c < 5 && n >= 3 ? `<button type="button" class="ghep" data-g="${k}" data-c="${c}">Ghép 3</button>` : ""}</div>`).join("") || '<p class="ghi-chu">Kho chưa có ngọc. Mua ở Shop hoặc đi viễn chinh.</p>'}</div></div>`;
    h.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.o) {
        oNgoc = +b.dataset.o;
        Nhac.phat("bam");
      } else if (b.dataset.n) {
        const q = DR.kham(v, r, oNgoc, b.dataset.n, +b.dataset.c);
        if (q) return loi(q);
        Nhac.phat("bang");
        const trong = r.ngoc.findIndex((n) => !n);
        if (trong >= 0) oNgoc = trong;
      } else if (b.dataset.g) {
        const q = DR.ghepNgoc(v, b.dataset.g, +b.dataset.c);
        if (q) return loi(q);
        Nhac.phat("batDuoc");
      } else if ("thao" in b.dataset) DR.thaoNgoc(v, r, oNgoc);
      else return;
      xong();
    };
  }
  function veSach(h, r, cs, xong) {
    h.innerHTML = `<p class="ghi-chu">Mỗi rồng học một quyển. Sách mua một lần, cả đàn học chung và đổi lúc nào cũng được.</p>${viChu()}<div class="luoi" style="--o:200px">${Object.entries(
      D.SACH,
    )
      .map(
        ([k, s]) =>
          `<button type="button" class="o sach" data-k="${k}" aria-pressed="${r.sach === k}">${BI(s.bt)}<span><b>${s.ten}</b><small>${s.ta}</small>${giaMon("sach", k)}</span></button>`,
      )
      .join("")}</div>`;
    h.onclick = (e) => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      if (!moKhoa(b, "sach", b.dataset.k, "sách " + D.SACH[b.dataset.k].ten)) return;
      r.sach = r.sach === b.dataset.k ? null : b.dataset.k;
      Nhac.phat("tang");
      xong();
    };
  }
  function veHoa(h, r, cs, xong) {
    h.innerHTML = `<div class="day-hoa">${D.DOAN.map((d, i) => `<div class="${i === r.doan ? "nay" : i > r.doan ? "chua" : ""}"><img src="${R.anh(r.loai, i, r.mac)}" alt=""><b>${d.ten}</b><small>${i ? "Từ cấp " + d.cap : "Mới nở"}</small></div>`).join("<i>➜</i>")}</div>
      <div class="viec-hoa"><button type="button" class="chinh" data-v="hoa" ${D.DOAN[r.doan + 1] ? "" : "disabled"}>${D.DOAN[r.doan + 1] ? "Tiến hoá thành " + D.DOAN[r.doan + 1].ten : "Đã ở dạng cuối"}</button>
      <button type="button" class="chinh" data-v="sao" ${r.sao >= DR.SAO_MAX ? "disabled" : ""}>${r.sao >= DR.SAO_MAX ? "Đã đủ năm sao" : `Nâng ${r.sao + 1} sao: ${soDep(DR.giaSao(r))} vàng`}</button>
      <button type="button" class="phu" data-v="ts">Trùng sinh</button></div><p class="ghi-chu">Trùng sinh cần cấp 40: rồng về lại cấp 1 nhưng mạnh thêm 20% mãi mãi, tối đa năm lần. Đang có ${r.ts} lần.</p>`;
    h.onclick = (e) => {
      const w = e.target.closest("[data-v]")?.dataset.v;
      if (!w) return;
      if (w === "ts" && r.cap >= 40 && !e.target.dataset.chac) {
        e.target.dataset.chac = 1;
        e.target.textContent = "Bấm lần nữa: về cấp 1";
        return;
      }
      const q = w === "hoa" ? DR.tienHoa(r) : w === "sao" ? DR.nangSao(v, r) : DR.trungSinh(r);
      if (q) return loi(q);
      Nhac.phat(w === "sao" ? "batDuoc" : "hoa");
      bao(w === "hoa" ? `Tiến hoá thành ${D.DOAN[r.doan].ten}!` : w === "sao" ? `Lên ${r.sao} sao!` : "Trùng sinh thành công!", "vui");
      xong();
    };
  }
}
// Danh sách rồng: chọn một con để mở bảng.
function moDsRong(the, ten = "Rồng của tôi") {
  bang(ten, (h) => {
    h.innerHTML = `<div class="luoi">${xepManh(v.rong)
      .map((r) => theRong(r, `<small>${r.dao ? D.DAO[r.dao].ten : "Trong hang"}</small>`))
      .join("")}</div>`;
    h.onclick = (e) => {
      const b = e.target.closest("[data-id]");
      if (b) moRong(+b.dataset.id, the);
    };
  });
}
