// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["chieu", "mon-phai", "trang-bi", "thu-cung", "quai", "phu-ban", "bang-hoi", "quoc-chien", "ky-ngo", "che-do"])
  require("./" + f + ".js");
module.exports = globalThis.KHD;
