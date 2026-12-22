// Xe ma: ghi lại lượt chạy nhanh nhất trên từng đường, lần sau chạy lại bên cạnh bạn. Không va chạm, chỉ có khi đua với máy.
const XE_MA = { nhip: .1, ghi: [], ma: null, xe: null, bat: true };
try { XE_MA.bat = localStorage.getItem("phoviet.hien-ma") !== "tat"; } catch {}
const khoaMa = () => "phoviet.ma." + [chonLua.noi.khu || chonLua.noi.ten, chonLua.canh, Math.round(pho.dai)].join("|");
function docMa() {
  try { const m = JSON.parse(localStorage.getItem(khoaMa())); return m && m.gio > 0 && Array.isArray(m.d) && m.d.length > 1 && m.d.every(q => Array.isArray(q) && q.length === 5 && q.every(Number.isFinite)) ? m : null; } catch { return null; }
}
function boMa() { if (XE_MA.xe) boTay(XE_MA.xe); XE_MA.xe = null; }
function dungMa(online) { // gọi lúc xếp hàng xuất phát
  boMa(); XE_MA.ghi = []; XE_MA.ma = online || !pho.lo.length ? null : docMa();
  if (!XE_MA.ma || !XE_MA.bat) return;
  const t = taoTay(rapXe(Object.hasOwn(XE, XE_MA.ma.xe) ? XE_MA.ma.xe : "wave"), "#8fdcff", "#5ab4e0");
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
