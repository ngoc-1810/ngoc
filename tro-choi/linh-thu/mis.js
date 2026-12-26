// Linh Thú: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
{
  // Trận đấu nằm trong tran-ve.js, nên bọc LT.luot: sửa máu ngay trước khi tính mỗi lượt. Đấu với người thật thì không đụng tới.
  const goc = LT.luot;
  LT.luot = (st, a, b, rn) => {
    if (!LTTran.mang) {
      const [ta, dich] = [0, 1].map((i) => LT.dang(st, i));
      if (MIS.bat("day") && ta.hp > 0) ta.hp = LT.toiDa(ta);
      if (MIS.bat("mot")) dich.hp = Math.min(1, dich.hp);
    }
    return goc(st, a, b, rn);
  };
  const toiDa = (c) => {
      Object.assign(c, { c: 100, xp: LT.canXp(100), iv: [31, 31, 31, 31], tt: null });
      c.hp = LT.toiDa(c);
    },
    // Đội hình chỉ sửa được khi đang đi ngoài bản đồ.
    ngoai = (f) => (k) => {
      if (ban) return "Ra khỏi trận đấu rồi bấm lại.";
      if (!G.doi.length) return "Chọn linh thú đầu tiên của bạn đã.";
      const r = f(k);
      veHud();
      luu();
      return r;
    };
  MIS.menu({
    ten: "linh-thu",
    mang: () => LTTran.mang && "khach", // đấu 1–1 thì hai máy cùng tính: sửa máu một bên là lệch trận
    muc: [
      {
        k: "tuDanh",
        ten: "Tự đánh",
        khach: 1,
        moi: () => $("d-auto").classList.contains("bat") || $("d-auto").click(),
        lam: (bat) => void (!bat && $("d-auto").classList.contains("bat") && $("d-auto").click()),
      },
      { k: "day", ten: "Đầy máu mỗi lượt" },
      { k: "mot", ten: "Một đòn là hạ" },
      { k: "bat", ten: "Ném là bắt được" },
      {
        ten: "Hồi máu cả đội",
        lam: () => {
          for (const c of G.doi) Object.assign(c, { hp: LT.toiDa(c), tt: null });
          veHud();
          luu();
        },
      },
      {
        khach: 1,
        ten: "Linh thú trong đội",
        chon: () => G.doi.map((c, i) => [i, `${ten(c)}, cấp ${c.c}`]),
        nut: [
          ["Cấp 100, tố chất đầy", ngoai((i) => toiDa(G.doi[i]))],
          [
            "Xoá",
            ngoai((i) => {
              if (G.doi.length < 2) return "Phải giữ lại ít nhất một con.";
              if (!confirm("Xoá linh thú này? Không lấy lại được.")) return "Đã giữ lại.";
              G.doi.splice(i, 1);
            }),
          ],
        ],
      },
      {
        khach: 1,
        ten: "Thêm linh thú",
        chon: () => LT.DS.map((l) => [l, LT.L(l).ten]),
        nut: [
          [
            "Thêm cấp 50",
            ngoai((l) => {
              const c = LT.moi(l, 50);
              (G.doi.length < TOI_DA ? G.doi : G.kho).push(c);
              for (const ds of [G.thay, G.bat]) if (!ds.includes(l)) ds.push(l);
              return `${ten(c)} đã vào ${G.doi.includes(c) ? "đội" : "kho"}.`;
            }),
          ],
        ],
      },
      ...Object.keys(GIA_TUI).map((k) => ({
        khach: 1,
        ten: TEN_TUI(k),
        so: () => G.tui[k],
        dat: (n) => ((G.tui[k] = Math.min(1e6, n)), luu()),
      })),
      { khach: 1, ten: "Cả đội cấp 100, tố chất đầy", lam: ngoai(() => G.doi.forEach(toiDa)) },
    ],
  });
}
