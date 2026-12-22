// Chấm một ván cờ đã xong từ điểm của từng thế: đồ thị thế trận, nước sai và độ chính xác mỗi bên.
const NGUONG = [[0.3, "Sai lầm nặng"], [0.2, "Sai lầm"], [0.1, "Chưa hay"]];
// Điểm cờ (100 = một tốt) đổi ra cơ hội thắng 0..1, để hơn 9 tốt hay 12 tốt cũng như nhau.
const coHoi = (v) => 1 / (1 + Math.exp(-Math.max(-3000, Math.min(3000, v)) / 280));
// ds: mỗi thế { ply, turn: bên sắp đi, win, v: điểm nhìn từ bên sắp đi, trung: đi tới đây bằng đúng nước máy chọn }. Chưa tính tới thì v bỏ trống.
export function cham(ds) {
  const p = ds.map((d) => (d.win === 0 || d.win === 1 ? 1 - d.win : d.win !== null ? 0.5 : d.v === undefined ? null : d.turn ? 1 - coHoi(d.v) : coHoi(d.v)));
  const loi = {}, mat = [[], []];
  for (let i = 1; i < ds.length; i++) {
    const a = ds[i - 1], b = ds[i];
    if (p[i - 1] === null || p[i] === null || b.ply !== a.ply + 1) continue;
    const tut = b.trung || b.win === 0 || b.win === 1 ? 0 : Math.max(0, (p[i - 1] - p[i]) * (a.turn ? -1 : 1)); // thua vì đầu hàng, hết giờ thì không tính là nước sai
    mat[a.turn].push(tut);
    const muc = NGUONG.findIndex(([n]) => tut >= n);
    if (muc >= 0) loi[i] = { muc, ten: NGUONG[muc][1] };
  }
  // công thức độ chính xác quen dùng ở các trang cờ: sụt 10% cơ hội thắng thì nước đó còn khoảng 64 điểm
  const dung = mat.map((l) => (l.length ? Math.round(l.reduce((n, t) => n + Math.max(0, Math.min(100, 103.1668 * Math.exp(-4.354 * t) - 3.1669)), 0) / l.length) : null));
  return { p, loi, dung };
}
