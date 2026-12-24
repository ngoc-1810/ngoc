// Bắc Nam Truyền Kỳ: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
MIS.menu({
  ten: "ky-hiep",
  mang: () => !!tran && (!tran.chu || tran.ban_.length > 0),
  muc: [
    { k: "khoe", ten: "Đội tôi khoẻ gấp mười", lam: (bat) => (bat ? "Có hiệu lực từ trận sau." : "") },
    { k: "nl", ten: "Nội lực, nộ luôn đầy", moi: () => tran.s.u.forEach((u) => u.phe === 0 && Object.assign(u, { nl: u.nlMax, no: 100 })) },
    { k: "nghi", ten: "Chiêu không phải chờ", moi: () => tran.s.u.forEach((u) => u.phe === 0 && (u.nghi = {})) },
    {
      ten: "Thắng nhanh trận này",
      lam: () => {
        for (const u of tran.s.u) if (u.phe === 1 && u.hp > 0) Object.assign(u, { hp: 1, van: 0 });
        tran.s.cacDot.length = 0;
        return "Địch chỉ còn 1 máu, đánh một hiệp là xong.";
      },
    },
    {
      ten: "Hồi đầy máu cả đội",
      lam: () => {
        for (const u of tran.s.u) if (u.phe === 0) u.hp = u.max;
        return "Có hiệu lực từ hiệp sau.";
      },
    },
    {
      ten: "Cấp nhân vật",
      so: () => G.c,
      dat: (n) => {
        G.c = Math.max(1, Math.min(100, n));
        G.xp = 0;
        veHud();
        luu();
      },
    },
    {
      ten: "Đồ thần: mọi món cao nhất",
      lam: () => {
        for (const m of Object.values(G.do)) Object.assign(m, { p: 5, c: D.CUONG });
        veHud();
        luu();
      },
    },
  ],
});
