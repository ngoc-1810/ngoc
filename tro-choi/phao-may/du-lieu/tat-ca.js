// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["sung", "ky-nang", "nhan-vat", "trang-phuc", "hang", "ban-do", "quai", "thu-tai"]) require("./" + f + ".js");
module.exports = globalThis.PMD;
