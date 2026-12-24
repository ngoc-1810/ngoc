// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["cay", "xuong", "canh", "lai"]) require("./" + f + ".js");
module.exports = globalThis.VMD;
