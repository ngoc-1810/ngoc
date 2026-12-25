// Di Tích Rồng: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
{
  const ghi = (k) => (n) => {
      v[k] = n;
      doi();
    },
    toiDa = (r) => {
      Object.assign(r, { cap: 60, kn: 0, sao: 5, no: 100, noT: gio(), met: 0 });
      while (DR.tienHoa(r) === null);
      doi();
    },
    themNgoc = (k, n) => {
      v.ngoc[k] = Math.max(0, (v.ngoc[k] || 0) + n);
      if (!v.ngoc[k]) delete v.ngoc[k];
      doi();
    },
    doiNha = () => {
      const ds = DR.doiCua(v);
      if (!ds.length) throw Error("chưa có đội");
      return ds;
    };
  MIS.menu({
    ten: "di-tich-rong",
    muc: [
      { k: "yeu", ten: "Địch yếu đi mười lần" },
      { ten: "Vàng", so: () => v.vang, dat: ghi("vang") },
      { ten: "Kim cương", so: () => v.kim, dat: ghi("kim") },
      {
        ten: "Rồng đang có",
        chon: () => v.rong.map((r) => [r.id, `${DR.tenCua(r)}, cấp ${r.cap}, ${r.sao} sao`]),
        nut: [
          ["Tối đa", (id) => toiDa(DR.rongCua(v, +id))],
          [
            "Nhân đôi",
            (id) => {
              if (v.rong.length >= DR.TOI_DA) return `Đã đủ ${DR.TOI_DA} rồng.`;
              const r = DR.rongCua(v, +id);
              Object.assign(DR.taoRong(v, r.loai, gio()), { cap: r.cap, sao: r.sao, doan: r.doan, mac: structuredClone(r.mac) });
              doi();
            },
          ],
          [
            "Xoá",
            (id) => {
              if (v.rong.length < 2) return "Phải giữ lại ít nhất một con.";
              if (!confirm("Xoá con rồng này? Không lấy lại được.")) return "Đã giữ lại.";
              return DR.tha(v, DR.rongCua(v, +id)) || void doi();
            },
          ],
        ],
      },
      {
        ten: "Thêm rồng mới",
        chon: () => Object.entries(D.LOAI).map(([k, l]) => [k, l.ten]),
        nut: [
          [
            "Thêm",
            (k) => {
              if (v.rong.length >= DR.TOI_DA) return `Đã đủ ${DR.TOI_DA} rồng.`;
              DR.taoRong(v, k, gio());
              doi();
            },
          ],
        ],
      },
      {
        ten: "Ngọc",
        chon: () =>
          Object.entries(D.NGOC).flatMap(([k, n]) => [1, 2, 3, 4, 5].map((c) => [k + c, `${n.ten} cấp ${c} (có ${v.ngoc[k + c] || 0})`])),
        nut: [
          ["Thêm 10", (k) => themNgoc(k, 10)],
          ["Bỏ hết", (k) => themNgoc(k, -1e9)],
        ],
      },
      {
        ten: "Mọi rồng cấp 60, no, 5 sao",
        lam: () => {
          v.rong.forEach(toiDa);
          doi();
        },
      },
      {
        ten: "Cả đội lên 5 cấp",
        lam: () => {
          for (const r of doiNha()) for (let i = 0; i < 5; i++) DR.themKn(r, DR.canKn(r.cap) - r.kn);
          doi();
        },
      },
      {
        ten: "Cả đội thêm một sao",
        lam: () => {
          for (const r of doiNha()) r.sao = Math.min(5, r.sao + 1);
          doi();
        },
      },
      {
        ten: "Trứng nở, thuyền về ngay",
        lam: () => {
          for (const x of v.lo) x.xong = gio();
          if (v.thuyen) v.thuyen.xong = gio();
          doi();
        },
      },
      {
        ten: "Độ khó hầm đã phá",
        so: () => v.hamCap,
        dat: (n) => ((v.hamCap = Math.max(0, Math.min(D.HAM.khoMax, Math.floor(n)))), doi()),
      },
      { ten: "Màn Giữ Tổ đã qua", so: () => v.to, dat: (n) => ghi("to")(Math.max(0, Math.min(D.TO.man, Math.floor(n)))) },
      { ten: "Tầng Đấu Ngọc đã qua", so: () => v.dn, dat: (n) => ghi("dn")(Math.max(0, Math.floor(n))) },
      {
        ten: "Mở hết các vùng viễn chinh",
        lam: () => {
          for (const k in D.VUNG) v.ai[k] = D.SO_AI;
          doi();
        },
      },
      {
        ten: "Hồi đầy máu đội trong hầm",
        lam: () => {
          if (!v.ham) return "Chưa vào hầm.";
          for (const x of v.ham.doi) x.con = 1;
          doi();
        },
      },
      {
        ten: "Mở hết sách, trang bị, đồ trang trí",
        lam: () => {
          for (const l of ["sach", "bo", "tri"]) for (const k in D.GIA[l]) v.co[l + "/" + k] = 1;
          doi();
        },
      },
      {
        ten: "Rồng no bụng",
        lam: () => {
          for (const r of v.rong) Object.assign(r, { no: 100, noT: gio() });
          doi();
        },
      },
    ],
  });
}
