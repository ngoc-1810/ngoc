// Bắc Nam Truyền Kỳ: nói chuyện, vào nhà.

const CHU = {
  phuban: "Phụ bản",
  thap: "Vào tháp",
  doi: "Tổ đội",
  ren: "Rèn đồ",
  hoi: "Nghỉ chân",
  pvp: "Tỷ thí",
  ham: "Xuống mộ",
  trum: "Thách đấu",
  ban: "Tương tác",
  kyngo: "Kỳ ngộ",
};
async function lam() {
  if (NhapVai.dangThoai()) return NhapVai.tiep();
  const n = tg.gan;
  if (!n || ban || $("nv-bang").open) return;
  dk.tha();
  const a = n.mo?.startsWith("mini") ? anhNv(n.mo, n.ao || (co(D.PHAI, n.p) && n.p) || "lao") : "";
  if (n.noi === "trum") return danhTrum();
  if (n.noi === "ban") return voiBan(n.id);
  if (n.noi === "kyngo") return gapKyNgo(n);
  if (n.noi === "doi") return moDoi();
  if (n.noi === "ren") return moDo();
  if (n.noi === "phuban") return moThuThach("pb");
  if (["thap", "ham", "pvp"].includes(n.noi)) return moThuThach(n.noi);
  if (n.noi === "quangia") return quanGia(a);
  if (n.noi === "hoi") {
    Nhac.phat("hoi");
    return thoai(n.ten, "Cứ nghỉ chân thoải mái. Đội của bạn luôn đầy máu trước mỗi trận, hết đan dược thì có đan dược.");
  }
  if (n.noi === "chuyen") {
    const b = BUOC[G.b];
    await thoai(n.ten, n.loi, { anh: a });
    if (b?.k === "noi" && b.v === G.vung) {
      if (G.moi) G.moi = false;
      await buocXong("noi", (x) => x.v === G.vung);
      await thoai(n.ten, `Hạ giúp 3 nhóm quái trong cỏ, rồi tới ${D.QUAI[V[G.vung].trum.q].ten}. Mũi tên vàng dưới chân sẽ chỉ đường.`, {
        anh: a,
      });
    }
    return;
  }
  if (n.loi) return thoai(n.ten, n.loi, { anh: a });
}
async function quanGia(a) {
  if (!G.moi) {
    const c = await thoai("Quản Gia Trầm", "Hôm nay làm gì đây? Muốn đổi phái, mặc đồ hay lên cấp thì cứ nói, tất cả đều miễn phí.", {
      chon: ["Tổ đội", "Trang bị", "Phụ bản", "Thôi"],
      anh: a,
    });
    return [moDoi, moDo, () => moThuThach("pb")][c]?.();
  }
  await thoai(
    "Quản Gia Trầm",
    [
      "Chào mừng tới Thiên Phong Thành, nơi hiệp khách đất Bắc và cao thủ đất Nam ngồi chung một bàn.",
      "Bạn cầm một nhân vật và một thú cưng, bốn đồng đội trong tổ đội mặc đồ riêng và tự biết đánh. Đổi phái hay học chiêu của phái khác lúc nào cũng được.",
      "Trong thành không có tiền. Trang bị, thú cưng, đan thăng cấp: lấy bao nhiêu tuỳ ý.",
    ],
    { anh: a },
  );
  const c = await thoai("Quản Gia Trầm", "Bạn muốn đi từ đầu cho vui, hay lấy luôn đồ xịn?", {
    chon: ["Từ từ mạnh lên", "Cho tôi đồ xịn nhất"],
    anh: a,
  });
  G.moi = false;
  if (c === 1) {
    macBo("huyetlong", 5, D.CUONG);
    G.c = 100;
    G.xp = KH.canXp(100);
    await macTa();
    bao("Cả đội cấp 100, đủ 18 món Vô Song +16", "vui");
    Nhac.phat("len");
  }
  veHud();
  luu();
  await thoai(
    "Quản Gia Trầm",
    "Việc đầu tiên: bác Hans ở Bình Nguyên Lạc Nhạn, ra cổng phía tây, đang khổ vì nhớt. Đi theo mũi tên vàng nhé.",
    { anh: a },
  );
}
