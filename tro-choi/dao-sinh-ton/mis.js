// Hòn Đảo Sinh Tồn: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
{
  const co = () => {
    if (tg.che !== "choi") throw new Error("chưa vào đảo");
    return tg.toi;
  };
  MIS.menu({
    ten: "dao-sinh-ton",
    mang: () => Mang.co && (Mang.khach ? "khach" : "chu"), // con của mình do máy mình tính, khách cũng sửa được
    muc: [
      { k: "tuDanh", ten: "Tự đánh", khach: 1 },
      { k: "batTu", khach: 1, ten: "Không mất máu" },
      { k: "no", khach: 1, ten: "Luôn no và đủ nước" },
      { k: "suc", khach: 1, ten: "Không mệt" },
      { k: "hoi", khach: 1, ten: "Kỹ năng không phải chờ" },
      { k: "motDon", ten: "Một đòn là hạ" },
      { k: "lonNhanh", khach: 1, ten: "Lớn nhanh gấp 20" },
      {
        khach: 1,
        ten: "Độ lớn (0 tới 100)",
        so: () => co().lon * 100,
        dat: (n) => {
          const c = co(),
            g = Luat.giaiDoan(c.lon);
          c.lon = Math.min(100, n) / 100;
          c.cs = Luat.chiSo(c);
          c.mau = c.cs.mau;
          c.cho = (c.cho || 0) + Math.max(0, Luat.giaiDoan(c.lon) - g);
        },
      },
      { ten: "Giờ trên đảo (0 tới 23)", so: () => tg.gio, dat: (n) => void (tg.gio = n % 24) },
      {
        ten: "Đổi mưa, nắng",
        lam: () => {
          if (tg.mua > 0) {
            tg.mua = 0;
            tg.muaSau = 300;
            return "Tạnh mưa.";
          }
          tg.mua = 90;
          return "Trời mưa.";
        },
      },
      {
        khach: 1,
        ten: "Tuổi già (0 tới 100, từ Đầu đàn tới Lão làng)",
        so: () => co().gia * 100,
        dat: (n) => {
          const c = co(),
            cu = c.gia;
          if (c.lon < 1) throw new Error("phải là Đầu đàn đã");
          c.gia = Math.max(0, Math.min(100, n)) / 100;
          c.cs = Luat.chiSo(c);
          c.mau = c.cs.mau;
          if (c.gia >= 1 && cu < 1) c.cho = (c.cho || 0) + 1;
        },
      },
      {
        khach: 1,
        ten: "Bản năng",
        chon: () => Object.entries(BAN_NANG).map(([k, b]) => [k, b.ten]),
        nut: [["Đặt", (k) => void (co().bn = { k, n: 0 })]],
      },
      {
        ten: "Gọi thú chúa tới",
        lam: () => {
          const c = co();
          boChua();
          return thaChua(c) ? "Thú chúa đã tới." : "Chưa tìm được chỗ thả.";
        },
      },
      { khach: 1, ten: "Phủ bùn", lam: () => void (co().bun = 180) },
      { ten: "Đổi vùng di cư", lam: () => ((tg.diCu.con = 0), "Vùng di cư vừa đổi.") },
      {
        khach: 1,
        ten: "Đột biến",
        chon: () => (tg.toi ? Object.entries(DOT_BIEN).map(([k, d]) => [k, d.ten + (tg.toi.dot.includes(k) ? " (đang có)" : "")]) : []),
        nut: [
          [
            "Thêm",
            (k) => {
              const c = co();
              if (!c.dot.includes(k)) c.dot = [...c.dot, k];
            },
          ],
          [
            "Bỏ",
            (k) => {
              const c = co();
              c.dot = c.dot.filter((d) => d !== k);
            },
          ],
        ],
      },
      {
        ten: "Thả một con vật bên cạnh",
        chon: () => Object.entries(LOAI).map(([k, L]) => [k, L.ten]),
        nut: [
          [
            "Thả",
            (k) => {
              const c = co();
              themCon(k, 1, c.x + Math.sin(c.goc) * 14, c.z + Math.cos(c.goc) * 14, {
                dan: ++soDan,
                may: { viec: null, nghi: 1, cha: null },
              });
            },
          ],
        ],
      },
      {
        khach: 1,
        ten: "Hồi đầy máu",
        lam: () => {
          const c = co();
          c.mau = c.cs.mau;
          c.chay = c.doc = c.gay = 0;
        },
      },
    ],
  });
}
