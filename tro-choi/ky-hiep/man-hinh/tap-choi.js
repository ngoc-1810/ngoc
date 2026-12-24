// Bắc Nam Truyền Kỳ: tập chơi trận đầu. Khung chỉ dẫn dùng chung ở ../tap-choi.js.

{
  const ds = () => [...document.querySelectorAll("#k-nut:not([hidden]) .k-chieu")],
    dangChon = () => ds().findIndex((b) => b.getAttribute("aria-pressed") === "true"),
    hiepNay = () => tran?.s?.lan ?? 0,
    // Bước chỉ để đọc: chỉ đếm giờ lúc đang chọn chiêu, vì lúc diễn đòn thì mấy thứ được chỉ đang ẩn. Bật Auto thì khỏi chờ.
    doc = (giay) => ({
      moc: () => ({ truoc: performance.now(), da: 0 }),
      xong: (m) => {
        const nay = performance.now();
        if (!$("k-nut").hidden) m.da += nay - m.truoc;
        m.truoc = nay;
        return m.da > giay * 1000 || DAU.tuDong;
      },
    }),
    choThu = () => !$("k-nut").hidden && $("k-ai").textContent.includes("Thú cưng");
  // Người đã chơi từ trước thì khỏi tập, muốn tập lại thì vào Cài đặt.
  if (!G.moi && NhapVai.doc("ngoc.tap.ky-hiep") === null) NhapVai.ghi("ngoc.tap.ky-hiep", 1);
  window.tapLai = TapChoi.tao({
    ten: "ky-hiep",
    dang: () => tran?.chu && !tran.ban_.length && DAU.dang && $("k-ket").hidden && !$("nv-bang").open,
    buoc: [
      {
        cham: "Chạm một chiêu để xem nó làm gì. Số ở góc là nội lực phải tốn.",
        chuot: "Bấm một chiêu, hoặc phím 1–9, để xem nó làm gì. Số ở góc là nội lực phải tốn.",
        moc: hiepNay,
        xong: (m) => dangChon() > 0 || choThu() || hiepNay() > m,
        chi: () => ds()[1],
      },
      {
        cham: "Giờ chạm vào địch có vòng vàng để ra đòn.",
        chuot: "Giờ bấm vào địch có vòng vàng để ra đòn.",
        moc: hiepNay,
        xong: (m) => choThu() || $("k-nut").hidden || hiepNay() > m,
        chi: () => document.querySelector(".k-nguoi.goi-y") || ds()[dangChon()],
      },
      {
        cham: "Tới lượt thú cưng: chọn chiêu rồi chạm vào địch. Xong là hai bên cùng ra đòn.",
        chuot: "Tới lượt thú cưng: chọn chiêu rồi bấm vào địch. Xong là hai bên cùng ra đòn.",
        moc: hiepNay,
        xong: (m) => hiepNay() > m,
        chi: () => (choThu() ? document.querySelector(".k-nguoi.goi-y") || ds()[dangChon()] : null),
      },
      { cham: "Số dưới thanh máu địch là sát thương dự kiến. ▲ là khắc được nó, ▼ là bị nó khắc.", ...doc(7) },
      {
        cham: "Nút Lệnh bảo đồng đội dồn đòn vào địch bạn nhắm, hoặc giữ đội.",
        chuot: "Nút Lệnh (phím X) bảo đồng đội dồn đòn vào địch bạn nhắm, hoặc giữ đội.",
        chi: () => $("k-lenh"),
        ...doc(7),
      },
      {
        cham: "Muốn rảnh tay thì bật Auto. Nộ đầy 100% là ra được tuyệt chiêu ở ô cuối.",
        chuot: "Muốn rảnh tay thì bật Auto (phím A). Nộ đầy 100% là ra được tuyệt chiêu ở ô cuối.",
        chi: () => $("k-auto"),
        ...doc(6),
      },
    ],
  });
}
