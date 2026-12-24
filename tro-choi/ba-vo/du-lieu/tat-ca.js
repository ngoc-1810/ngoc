// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["chien-xa", "trang-bi", "tran", "chien-dich"]) require("./" + f + ".js");
module.exports = globalThis.BVD;
