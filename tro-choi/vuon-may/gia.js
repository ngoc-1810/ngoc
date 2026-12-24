// Khu Vườn: giá mở món, tính bằng vàng trong vườn. Món không có ở đây là cho sẵn. Đã mở thì nằm trong v.mo của bản lưu.
// Không dùng KhoDo như các trò khác: trò này đã có vàng riêng (v.vang) từ đầu, thêm một ví nữa thì người chơi có hai thứ tiền trong một vườn.
((D) => {
  D.GIA = {
    cay: { carot: 600, catim: 1500, nam: 3000, xoai: 5000, dua: 7000, tuyet: 15000 },
    chau: { sen: 6000, vong: 4000, rong: 14000 },
    may: { kem: 8000, long: 12000 },
    do: { ong: 3500, trong: 5000, loc: 9000 },
    // Trang trí và tủ đồ: mã là số thứ tự trong D.CANH
    may_mau: { 7: 2500 },
    ao: { 12: 1200, 13: 2500 },
    toc: { 11: 900 },
    non: { 9: 900, 10: 1500 },
    lung: { 5: 4000 },
    tay: { 6: 1800 },
  };
  D.GIA_SAO = [300, 900, 2000, 4000, 8000]; // lên từng sao chậu của một tầng, kèm bọ
  D.GIA_XUONG = [600, 2400, 7000]; // nâng xưởng của một tầng
  D.GIA_SAP = [500, 1500, 4000]; // mở sạp thứ tư, năm, sáu ở gian hàng
})((globalThis.VMD ??= {}));
