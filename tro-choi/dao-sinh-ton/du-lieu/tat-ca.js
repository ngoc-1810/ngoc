// Chỉ dùng khi chạy test bằng Node: nạp hết dữ liệu, đúng thứ tự như trong index.html.
for (const f of ["loai", "doi-song"]) Object.assign(module.exports, require("./" + f + ".js"));
