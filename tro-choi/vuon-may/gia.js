// Khu Vườn: giá mở món, tính bằng vàng trong vườn. Món không có ở đây là cho sẵn. Đã mở thì nằm trong v.mo của bản lưu.
// Không dùng KhoDo như các trò khác: trò này đã có vàng riêng (v.vang) từ đầu, thêm một ví nữa thì người chơi có hai thứ tiền trong một vườn.
((D) => {
  D.GIA = {
    cay: { carot: 600, catim: 3000, nam: 6000, xoai: 10000, dua: 14000, tuyet: 30000 },
    chau: { sen: 12000, vong: 8000, rong: 28000 },
    may: { kem: 16000, long: 24000 },
    do: { ong: 7000, trong: 10000, loc: 18000 },
    // Trang trí và tủ đồ: mã là số thứ tự trong D.CANH
    may_mau: { 7: 5000 },
    ao: { 12: 1200, 13: 5000 },
    toc: { 11: 900 },
    non: { 9: 900, 10: 3000 },
    lung: { 5: 8000 },
    tay: { 6: 3600 },
  };
  D.GIA_SAO = [300, 900, 4000, 8000, 16000]; // lên từng sao chậu của một tầng, kèm bọ
  D.GIA_XUONG = [600, 4800, 14000]; // nâng xưởng của một tầng
  D.GIA_TANG = [1000, 2500, 5000, 9000, 15000, 22000]; // mở tầng mây thứ tư tới thứ chín, ba tầng đầu cho sẵn
  D.GIA_SAP = [500, 3000, 8000]; // mở sạp thứ tư, năm, sáu ở gian hàng
})((globalThis.VMD ??= {}));
