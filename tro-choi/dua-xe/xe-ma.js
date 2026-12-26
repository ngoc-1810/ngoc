// Xe ma: ghi lại lượt chạy nhanh nhất trên từng đường, lần sau chạy lại bên cạnh bạn. Không va chạm, chỉ có khi đua với máy.
const XE_MA = { nhip: .1, ghi: [], ma: null, xe: null, bat: true };
try { XE_MA.bat = localStorage.getItem("phoviet.hien-ma") !== "tat"; } catch {}
const khoaMa = () => "phoviet.ma." + [chonLua.noi.khu || chonLua.noi.ten, chonLua.canh, Math.round(pho.dai)].join("|");
// Đường đua đổi lộ trình thì xe ma cũ chạy lạc: phải xuất phát và về đích cùng chỗ với đường đang chọn mới dùng.
const dungDuong = m => { const lo = pho.lo, gan = (q, p) => !p || Math.hypot(q[0] - p[0], q[1] - p[1]) < 60; return gan(m.d[0], lo[pho.dau]) && gan(m.d.at(-1), pho.vong ? lo[pho.dau] : lo[pho.dau + Math.round(pho.dai / 4)]); };
function docMa() {
  try { const m = JSON.parse(localStorage.getItem(khoaMa())); return m && m.gio > 0 && Array.isArray(m.d) && m.d.length > 1 && m.d.every(q => Array.isArray(q) && q.length === 5 && q.every(Number.isFinite)) && dungDuong(m) ? m : null; } catch { return null; }
}
function boMa() { if (XE_MA.xe) boTay(XE_MA.xe); XE_MA.xe = null; }
function dungMa(online) { // gọi lúc xếp hàng xuất phát
  const thach = !online && pho.lo.length && THACH.dangLam() ? moMa(THACH.loi) : null, hop = thach && dungDuong(thach); // đang nhận lời thách thì chạy cùng xe ma của bạn mình
  boMa(); XE_MA.ghi = []; XE_MA.ma = online || !pho.lo.length ? null : hop ? thach : docMa();
  if (!XE_MA.ma || !XE_MA.bat) return;
  const t = taoTay(rapXe(Object.hasOwn(XE, XE_MA.ma.xe) ? XE_MA.ma.xe : "wave"), ...(hop ? ["#ffd35a", "#e0a43a"] : ["#8fdcff", "#5ab4e0"]));
  if (hop) toi.canhBao = { chu: `Xe vàng mờ là lượt chạy của ${THACH.loi.t || "người thách"}`, den: performance.now() + 6000 };
  t.ngoai.traverse(o => { // vật liệu dùng chung với xe khác nên phải chép ra rồi mới làm trong
    if (!o.material) return;
    const mo = m => Object.assign(m.clone(), { transparent: true, opacity: m.opacity * .32, depthWrite: false });
    o.material = Array.isArray(o.material) ? o.material.map(mo) : mo(o.material); o.castShadow = false;
  });
  t.den.visible = false; XE_MA.xe = t; chayMa(0, 0);
}
function chayMa(gio, dt) {
  const t = XE_MA.xe; if (!t) return;
  const d = XE_MA.ma.d, k = Math.min(d.length - 1.001, gio / XE_MA.nhip), i = Math.floor(k), f = k - i, a = d[i], b = d[i + 1];
  t.x = a[0] + (b[0] - a[0]) * f; t.z = a[1] + (b[1] - a[1]) * f; t.huong = a[2] + goc(b[2] - a[2]) * f; t.nghieng = a[3] + (b[3] - a[3]) * f; t.s.v = a[4] + (b[4] - a[4]) * f; t.y = undefined;
  t.ngoai.visible = gio < XE_MA.ma.gio && Math.hypot(t.x - toi.x, t.z - toi.z) > 2.2; // chồng lên xe mình thì ẩn cho khỏi vướng mắt
  datXe(t, dt);
}
function ghiMa(gio) { while (XE_MA.ghi.length * XE_MA.nhip <= gio && XE_MA.ghi.length < 6000) XE_MA.ghi.push([toi.x, toi.z, toi.huong, toi.nghieng, toi.s.v].map(n => Math.round(n * 100) / 100)); }
// Xe ma gửi theo link thách: tối đa khoảng 160 điểm, mỗi điểm 7 byte: x, z (0,1 m, tính từ điểm trước), hướng, nghiêng, tốc độ. Mở ra thì nối các điểm bằng đường cong.
function goiMa(ghi) {
  const L = ghi.length; if (L < 2) return "";
  const cach = Math.max(4, Math.ceil(L / 160)), n = Math.ceil((L - 1) / cach) + 1, b = new DataView(new ArrayBuffer(3 + n * 7));
  b.setUint8(0, cach); b.setUint16(1, L);
  for (let i = 0, x = 0, z = 0; i < n; i++) {
    const [gx, gz, h, ng, v] = ghi[Math.min(i * cach, L - 1)], dx = Math.round(gx * 10) - x, dz = Math.round(gz * 10) - z, o = 3 + i * 7;
    if (Math.max(Math.abs(dx), Math.abs(dz)) > 32767) return "";
    x += dx; z += dz;
    b.setInt16(o, dx); b.setInt16(o + 2, dz); b.setUint8(o + 4, Math.round(h * 128 / Math.PI) & 255); b.setInt8(o + 5, Math.max(-127, Math.min(127, Math.round(ng * 100)))); b.setUint8(o + 6, Math.min(255, Math.round(v * 2)));
  }
  return Thach.sang64(new Uint8Array(b.buffer));
}
function moMa({ duoi, k }) { // link bị cắt cụt hoặc bị sửa thì trả về null
  try {
    const u = Thach.tu64(duoi), b = new DataView(u.buffer), cach = b.getUint8(0), L = b.getUint16(1), n = Math.ceil((L - 1) / cach) + 1, p = [];
    if (!cach || L < 2 || L > 6000 || u.length !== 3 + n * 7) return null;
    for (let i = 0, x = 0, z = 0; i < n; i++) { const o = 3 + i * 7; p.push([x += b.getInt16(o), z += b.getInt16(o + 2), b.getUint8(o + 4) * Math.PI / 128, b.getInt8(o + 5) / 100, b.getUint8(o + 6) / 2, Math.min(i * cach, L - 1)]); }
    const doc = (i, c) => { const a = p[Math.max(0, i - 1)], e = p[Math.min(n - 1, i + 1)]; return (e[c] - a[c]) / (e[5] - a[5]); }; // độ dốc tại điểm i
    const d = Array.from({ length: L }, (_, t) => {
      const i = Math.min(n - 2, Math.floor(t / cach)), a = p[i], e = p[i + 1], T = e[5] - a[5], f = (t - a[5]) / T, g = f * f, q = g * f, thang = c => a[c] + (e[c] - a[c]) * f;
      const cong = c => ((2 * q - 3 * g + 1) * a[c] + (q - 2 * g + f) * T * doc(i, c) + (3 * g - 2 * q) * e[c] + (q - g) * T * doc(i + 1, c)) / 10;
      return [cong(0), cong(1), a[2] + Math.atan2(Math.sin(e[2] - a[2]), Math.cos(e[2] - a[2])) * f, thang(3), thang(4)];
    });
    return { gio: k.g, xe: k.x, d };
  } catch { return null; }
}
// Về đích: nhanh hơn thì lưu đè. Trả về { cu, moi }: kỷ lục cũ (giây) và có phá được không.
function luuMa(gio) {
  const cu = docMa()?.gio || 0, moi = !cu || gio < cu;
  if (moi && XE_MA.ghi.length > 1) {
    const chu = JSON.stringify({ gio: Math.round(gio * 1000) / 1000, xe: chonLua.xe, d: XE_MA.ghi });
    try { localStorage.setItem(khoaMa(), chu); } catch { // hết chỗ: bỏ xe ma của đường khác rồi thử lại
      try { Object.keys(localStorage).filter(k => k.startsWith("phoviet.ma.")).forEach(k => localStorage.removeItem(k)); localStorage.setItem(khoaMa(), chu); } catch {}
    }
  }
  return { cu, moi };
}
