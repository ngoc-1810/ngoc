// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["cay", "xuong", "canh", "lai", "hoi"]) require("./" + f + ".js");
require("../gia.js");
module.exports = globalThis.VMD;
