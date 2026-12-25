// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["rong", "trang-bi", "dao", "vien-chinh", "vuon-hoa", "lenh-bay", "ham", "che-do", "thanh-tuu", "../gia"])
  require("./" + f + ".js");
module.exports = globalThis.DRD;
