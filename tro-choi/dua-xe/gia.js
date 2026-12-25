// Đua xe: xe càng khoẻ càng đắt, tính theo mô-men xoắn. Bốn xe phổ thông cho sẵn. Màn sự nghiệp bắt đi xe khác thì cho mượn.
// Đồ chỉ để đẹp một giá. Còn lại món sau trong nhóm mạnh hơn món trước nên đắt hơn; máy đắt nhất, lòng xe có nhiều nấc nên tăng chậm.
function giaDo(n, m, i) {
  if (["mam", "phuoc", "canh", "vien", "heo", "tem", "yen", "gu", "non", "ao", "kinh", "guong", "dongHo", "gam"].includes(n)) return 300;
  return n === "may" ? 300 + i * 300 : n === "long" ? 300 + i * 40 : n === "po" ? 300 + i * 20 : 300 + (i - 1) * 100;
}
KhoDo.khai("dua-xe", {
  xe: Object.fromEntries(Object.entries(XE).filter(([k]) => !["wave", "sirius", "future", "vision"].includes(k)).map(([k, x]) => [k, Math.max(300, Math.round((x.mo * 45) / 50) * 50)])),
  // Đồ độ, đồ chơi: mua một lần, lắp được cho mọi xe. Mã là "nhóm-số thứ tự". Đồ zin, tháo gương và bài sử dụng (chỉ là chế độ lái) cho sẵn.
  do: Object.fromEntries(
    Object.entries(DO).flatMap(([n, d]) =>
      n === "baiMay" ? [] : d.chon.flatMap((m, i) => (!i || m.ten === "Tháo" ? [] : [[`${n}-${i}`, giaDo(n, m, i)]])),
    ),
  ),
});
