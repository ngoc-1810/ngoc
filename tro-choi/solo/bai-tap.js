// Mười một bài của màn Tập đánh: xem người chơi ra đòn gì, trúng chưa thì qua bài. Chạy được trong Node.
((root) => {
  const LD = typeof module === "object" ? require("./luat.js") : root.LD,
    { N } = LD;
  // buoc: đòn phải ra, đúng thứ tự, liền một chuỗi [đòn trong luật, phím, nút cảm ứng]. Bước sau phải ra khi địch còn đang khựng.
  // lien: đòn cuối phải là nhát trúng thứ mấy. Chiêu, tuyệt kỹ của vài võ sĩ tới chậm, địch kịp đứng vững, nên chỉ đòi trúng.
  // dem: đếm một sự kiện của người chơi, không xét chuỗi. dich: địch bước tới đánh.
  const DANH = (k) => [k, "J", "Đánh"],
    BA = ["a1", "a2", "a3"].map(DANH),
    BAI = [
      { ten: "Bốn nhát liền", ta: "Đứng sát địch, bấm đều tay.", buoc: [...BA, DANH("a4")], lien: 4 },
      { ten: "Đỡ đòn", ta: "Giữ đỡ khi địch đánh tới.", dem: "do", can: 3, nut: ["giữ S", "giữ Đỡ"], dich: 1 },
      { ten: "Đòn lướt", ta: "Đang lướt thì bấm đánh ngay.", buoc: [["lu", "L rồi J", "Lướt rồi Đánh"]], lien: 1 },
      { ten: "Nối chiêu", ta: "Nhát thứ ba vừa trúng là bấm chiêu.", buoc: [...BA, ["c1", "U", "Chiêu"]], lien: 1 },
      { ten: "Đòn bổ", ta: "Nhảy về phía địch, tới đỉnh thì bấm chiêu.", buoc: [["bo", "K rồi U", "Nhảy rồi Chiêu"]], lien: 1 },
      {
        ten: "Đánh trên không",
        ta: "Hất địch lên, nhảy theo rồi đánh.",
        buoc: [
          ["sj", "S + J", "kéo cần xuống + Đánh"],
          ["kh", "K rồi J", "Nhảy rồi Đánh"],
        ],
        lien: 2,
      },
      { ten: "Nối tuyệt kỹ", ta: "Cần một vạch khí.", buoc: [...BA, ["tuyet", "I", "Tuyệt"]], lien: 1 },
      { ten: "Thoát thân", ta: "Đang bị đánh mà có một vạch khí thì gọi.", dem: "thoat", can: 1, nut: ["O", "Gọi"], dich: 1 },
      { ten: "Biến hình", ta: "Cần đủ ba vạch khí.", dem: "hien", can: 1, nut: ["J + K", "Biến hình"] },
      {
        ten: "Đỡ trọn",
        ta: "Địch vung tay mới bấm đỡ: không mất máu, địch khựng lại.",
        dem: "tron",
        can: 1,
        nut: ["S đúng lúc", "kéo cần xuống đúng lúc"],
        dich: 1,
      },
      { ten: "Vật", ta: "Đứng sát. Vật được cả người đang đỡ, hụt thì hở lâu.", buoc: [["wl", "W + L", "đẩy cần lên + Lướt"]], lien: 1 },
    ];
  // tu: bắt đầu ở bài mấy. Bằng BAI.length là đã xong hết, chỉ còn tập tự do.
  function tao(tu = 0) {
    let bai = tu,
      vt = 0, // đã đúng mấy bước
      nghi = 0, // chuỗi đứt mấy khung rồi
      nhip = 0;
    const sang = (n) => ((bai = Math.max(0, Math.min(BAI.length, n))), (vt = nghi = 0));
    return {
      get bai() {
        return bai;
      },
      get vt() {
        return vt;
      },
      sang,
      // Gọi sau mỗi bước luật, sk: các sự kiện của bước đó. Trả về true lúc vừa xong một bài.
      xem(st, sk) {
        const B = BAI[bai],
          f = st.ng[0];
        if (!B) return false;
        let xong = false;
        for (const e of sk) {
          if (B.dem) {
            if (e.l === B.dem && e.i === 0 && ++vt >= B.can) xong = true;
          } else if ((e.l === "ra" || e.l === "tuyet") && e.i === 0) {
            const k = e.l === "ra" ? e.k : f.don;
            vt = vt < B.buoc.length && k === B.buoc[vt][0] && (!vt || st.ng[1].lien) ? vt + 1 : k === B.buoc[0][0] ? 1 : 0;
            nghi = 0;
          } else if (e.l === "trung" && e.i === 1 && vt === B.buoc.length && e.lien >= B.lien) xong = true;
        }
        // thôi đánh nửa giây mà địch đã đứng vững thì làm lại từ bước đầu
        if (!B.dem && vt && !st.dung && !st.dien) {
          nghi = f.tt === "don" || st.ng[1].lien || st.vat.length ? 0 : nghi + 1;
          if (nghi > 30) vt = 0;
        }
        if (xong) sang(bai + 1);
        return xong;
      },
      // Nút của địch: đứng yên, trừ bài đỡ và bài thoát thân thì bước tới đánh.
      dich(st) {
        const [a, b] = st.ng;
        nhip++;
        if (!BAI[bai]?.dich || st.pha !== "danh") return 0;
        if (Math.abs(a.x - b.x) > 84) return a.x > b.x ? N.phai : N.trai;
        return nhip % 44 < 3 || (b.cham && nhip % 8 < 3) ? N.danh : 0;
      },
    };
  }
  const api = { BAI, tao };
  if (typeof module === "object") module.exports = api;
  else root.BaiTap = api;
})(globalThis);
