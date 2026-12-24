// Di Tích Rồng: lò ấp trứng và lai tạo.

let lamMoiLo = null;
function moLo() {
  let nut = 0;
  bang(
    "Ấp trứng",
    (h, _, lai) => {
      const trung = Object.entries(v.trung);
      h.innerHTML = `<div class="lo">${Array.from({ length: DR.SO_LO }, (_, i) => {
        const o = v.lo[i];
        return o
          ? `<div class="o-lo ${gio() >= o.xong ? "chin" : ""}"><button type="button" data-go="${i}" aria-label="Gõ vỏ trứng ${an(D.LOAI[o.loai].ten)}"><img src="${R.anhTrung(o.loai, o.go)}" alt=""></button><b>${D.LOAI[o.loai].ten}</b><small data-xong="${o.xong}">${gio() >= o.xong ? `Gõ vỏ: ${o.go}/5` : lauChu(o.xong - gio())}</small>${gio() < o.xong ? `<button type="button" class="phu nho" data-nhanh="${i}">Nở ngay: ${Math.ceil((o.xong - gio()) / 30)} 💎</button>` : ""}</div>`
          : '<div class="o-lo trong"><span>Lò trống</span></div>';
      }).join("")}</div>
      <h3>Trứng trong balo</h3><div class="luoi">${trung.map(([k, n]) => `<button type="button" class="o" data-dat="${k}"><img src="${R.anhTrung(k)}" alt="">${D.LOAI[k].ten}<small>Còn ${n} · bấm để ấp</small></button>`).join("") || '<p class="ghi-chu">Hết trứng rồi. Mua ở Shop, nhận quà ngày, hoặc lai hai rồng.</p>'}</div>`;
      lamMoiLo = () => {
        if (v.lo.some((o) => gio() >= o.xong !== !!h.querySelectorAll(".o-lo")[v.lo.indexOf(o)]?.classList.contains("chin")))
          return lai(true);
        for (const s of h.querySelectorAll("[data-xong]")) if (gio() < +s.dataset.xong) s.textContent = lauChu(+s.dataset.xong - gio());
      };
      h.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.dat) {
          const k = b.dataset.dat,
            q = DR.datTrung(v, k, gio());
          if (q) return loi(q);
          if (!--v.trung[k]) delete v.trung[k];
          Nhac.phat("mo");
        } else if (b.dataset.nhanh) {
          const q = DR.apNhanh(v, +b.dataset.nhanh, gio());
          if (q) return loi(q);
          Nhac.phat("tang");
        } else if (b.dataset.go) {
          const q = DR.go(v, +b.dataset.go, gio());
          if (q.loi) return loi(q.loi);
          nut++;
          Nhac.phat("dat", 1 + nut * 0.1);
          if (q.rong) {
            doi();
            return chaoRong(q.rong);
          }
        } else return;
        doi();
        lai(true);
      };
    },
    { dong: () => (lamMoiLo = null) },
  );
}
function chaoRong(r) {
  Nhac.phat("thang");
  bang(
    "Trứng nở rồi!",
    (h) => {
      const L = D.LOAI[r.loai];
      h.innerHTML = `<div class="no-trung"><img src="${R.anh(r.loai, 0)}" alt=""><h3>${L.ten}</h3><p>${tocChu(r.loai)} ${saoChu(r.sao)}</p><p class="ghi-chu">${r.dao ? "Rồng con đang ở " + D.DAO[r.dao].ten + "." : "Các đảo đã đầy, rồng con nằm trong hang. Chuyển bớt rồng rồi đưa nó ra."}</p><div class="hang"><button type="button" class="chinh">Vào đội hình</button><button type="button" class="phu">Ấp tiếp</button></div></div>`;
      const [a, b] = h.querySelectorAll("button");
      a.disabled = v.doi.length >= 5;
      if (a.disabled) a.textContent = "Đội đã đủ năm";
      a.onclick = () => {
        v.doi.push(r.id);
        doi();
        dongBang();
        bao(`${L.ten} vào đội hình`, "vui");
      };
      b.onclick = moLo;
    },
    {
      dong: () => {
        if (r.dao && !xem) {
          v.dao = r.dao;
          hienTenDao();
          doi();
        }
      },
    },
  );
}
function moLai() {
  let chon = [];
  bang("Lai tạo", (h, _, lai) => {
    const [a, b] = chon.map((id) => DR.rongCua(v, id)),
      q = a && b ? DR.loiLai(v, a, b) : "Chọn hai rồng từ cấp 4 trở lên.",
      o = (r) =>
        `<div class="o-lai">${r ? `<img src="${R.anh(r.loai, r.doan, r.mac)}" alt=""><b>${an(DR.tenCua(r))}</b>${saoChu(r.sao)}` : "<span>?</span>"}</div>`;
    h.innerHTML = `<div class="lai-tren">${o(a)}<i>♥</i>${o(b)}</div>
      <div class="hang giua"><button type="button" class="chinh" data-lai ${q ? "disabled" : ""}>Lai tạo</button></div>
      ${
        q
          ? `<p class="ghi-chu giua">${q}</p>`
          : `<div class="ti-le">${DR.tiLeLai(a, b, ngay())
              .map(
                ([k, p]) =>
                  `<span title="${D.LOAI[k].ten}"><img src="${R.anhTrung(k)}" alt=""><b>${p < 1 ? "<1" : Math.round(p)}%</b><small>${v.bst[k] ? D.LOAI[k].ten : "???"}</small></span>`,
              )
              .join(
                "",
              )}</div><p class="ghi-chu">Bố mẹ nhiều sao thì dễ ra loài hiếm. Lai nhiều lần trong ngày thì rồng mệt, khó ra loài hiếm hơn.</p>`
      }
      <div class="luoi">${xepManh(v.rong)
        .map((r) =>
          theRong(r, r.metNgay === ngay() && r.met ? `<small>Mệt ×${r.met}</small>` : "").replace(
            "<button",
            `<button aria-pressed="${chon.includes(r.id)}" ${r.cap < 4 ? "disabled" : ""}`,
          ),
        )
        .join("")}</div>`;
    h.onclick = (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.id) {
        const id = +t.dataset.id;
        chon = chon.includes(id) ? chon.filter((x) => x !== id) : [...chon, id].slice(-2);
        Nhac.phat("bam");
        return lai(true);
      }
      if ("lai" in t.dataset) {
        const kq = DR.lai(v, a, b, gio(), ngay());
        if (kq.loi) return loi(kq.loi);
        Nhac.phat("batDuoc");
        doi();
        bao(`Có trứng ${D.LOAI[kq.loai].ten} ${"★".repeat(kq.sao)}`, "vui");
        moLo();
      }
    };
  });
}
