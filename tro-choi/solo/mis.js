// Solo: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
{
  const ta = () => tr.st.ng[tr.toi ?? 0],
    dich = () => tr.st.ng[1 - (tr.toi ?? 0)];
  MIS.menu({
    ten: "solo",
    mang: () => tr && (tr.che === "mang" || tr.che === "hai") && "khach", // hai máy tính song song: sửa máu một bên là lệch trận nên chủ phòng cũng chỉ dùng được Tự đánh
    muc: [
      { k: "tuDanh", ten: "Tự đánh", khach: 1 },
      { k: "batTu", ten: "Không mất máu", moi: () => (ta().mau = ta().mau > 0 ? ta().max : 0) },
      { k: "khi", ten: "Khí luôn đầy", moi: () => (ta().khi = LD.KHI * 3) },
      { k: "hoi", ten: "Chiêu không phải chờ", moi: () => Object.assign(ta(), { cho: 0, cho2: 0, choTro: 0, choLuot: 0 }) },
      { k: "tron", ten: "Đỡ lúc nào cũng trọn", moi: () => ta().tt === "thu" && (ta().cuaSo = 7) },
      { k: "dung", ten: "Địch đứng yên" },
      { k: "loan", ten: "Địch loạn hướng", moi: () => (dich().loan = 30) },
      { ten: "Làm địch vướng lưới và cháy", lam: () => void Object.assign(dich(), { quan: 180, chay: 180 }) },
      {
        ten: "Trụ đài: nhảy lên năm tầng",
        lam: () => {
          if (tr.che !== "tru") return "Vào Trụ đài đã.";
          nhayTang(5);
        },
      },
      { ten: "Biến hình ngay", lam: () => void (ta().hien = 540) },
      {
        ten: "Thắng nhanh",
        lam: () => {
          if (tr.st.pha !== "danh") return "Chờ hiệp đấu bắt đầu đã.";
          dich().mau = 0;
        },
      },
    ],
  });
}
