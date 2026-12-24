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
      ten: "Điểm Võ Đài",
      so: () => G.vd.d,
      dat: (n) => {
        G.vd = KH.chuanVoDai({ ...G.vd, d: n });
        luu();
      },
    },
    {
      ten: "Mở hết Vạn Yêu Lục",
      lam: () => {
        for (const q in D.QUAI) G.yeu[q] = Math.max(G.yeu[q] || 0, 1);
        luu();
        return "Mở sổ trong Thử thách để xem. Không cộng KNB.";
      },
    },
    {
      ten: "Nhận lại thưởng Ngũ Hành Trận hôm nay",
      lam: () => {
        G.nh.d = 0;
        luu();
        return "Phá trận lần nữa là có thưởng.";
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
