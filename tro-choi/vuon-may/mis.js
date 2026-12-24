// Khu Vườn: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
{
  const kho = (k, n) => {
    v.kho[k] = Math.max(0, (v.kho[k] || 0) + n);
    if (!v.kho[k]) delete v.kho[k];
    doi();
  };
  const chin = () => {
    for (const g of v.tang) for (const o of g.o) if (o.k) o.xong = Math.min(o.xong, gio());
  };
  MIS.menu({
    ten: "vuon-may",
    muc: [
      { k: "chin", ten: "Cây trồng là chín ngay", moi: chin },
      {
        ten: "Cả vườn chín",
        lam: () => {
          chin();
          doi();
        },
      },
      {
        ten: "Xưởng làm xong ngay",
        lam: () => {
          for (const g of v.tang) for (const h of g.h) h.xong = gio();
          doi();
        },
      },
      {
        ten: "Đủ đồ cho mọi đơn",
        lam: () => {
          for (const d of [...v.don, ...(v.khi ? [v.khi] : [])]) for (const [k, n] of d.c) v.kho[k] = (v.kho[k] || 0) + n;
          doi();
        },
      },
      {
        ten: "Vàng",
        so: () => v.vang,
        dat: (n) => {
          v.vang = n;
          doi();
        },
      },
      {
        ten: "Kho đồ",
        chon: () => Object.keys({ ...D.CAY, ...D.LAI, ...D.MON }).map((k) => [k, `${VM.ten(k)} (có ${v.kho[k] || 0})`]),
        nut: [
          ["Thêm 50", (k) => kho(k, 50)],
          ["Bỏ hết", (k) => kho(k, -1e9)],
        ],
      },
      {
        ten: "Mở hết món phải mua",
        lam: () => {
          VM.moHet(v);
          doi();
          veKhay();
        },
      },
      {
        ten: "Thêm 20 bọ mỗi loài",
        lam: () => {
          D.BO.forEach((_, i) => {
            v.bo[i] += 20;
            v.boT[i] += 20;
          });
          doi();
        },
      },
      {
        ten: "Gian hàng bán hết ngay",
        lam: () => {
          for (const s of v.sap) if (s) s.xong = gio();
          doi();
        },
      },
      {
        ten: "Điểm Hội vườn",
        so: () => v.hoi.d,
        dat: (n) => {
          v.hoi.d = n;
          doi();
        },
      },
      {
        ten: "Hàng xóm và Bắt bọ đêm: tính lại lượt",
        lam: () => {
          v.hx.ky = 0;
          v.dem = 0;
          doi();
        },
      },
      {
        ten: "Lên một cấp",
        lam: () => {
          v.diem = 40 * VM.capCua(v.diem) ** 2;
          doi();
        },
      },
    ],
  });
}
