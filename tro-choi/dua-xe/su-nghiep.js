// Sự nghiệp: 12 chặng đặt sẵn đường, trời, nhóm xe và ba đối thủ. Bảng chặng và cách chấm sao ở ../chien-dich.js, sao nằm trong hồ sơ.
const SN = { man: null, uotCu: false };
const CHANG = ChienDich.MAN["dua-xe"], saoSN = () => HoSo.doc().sao;
const xeDuoc = m => Object.keys(XE).filter(k => m.chi.includes(k) || m.chi.includes(XE[k].nhom));
const loaiXe = m => m.chi.every(c => XE[c]) ? m.chi.length > 2 ? XE[m.chi[0]].cs > 9e4 ? "Siêu mô tô" : "Phân khối vừa" : m.chi.map(k => XE[k].ten).join(", ") : m.chi.join(", ");
const datOChon = (ten, giaTri) => document.querySelectorAll(`[name=${ten}]`).forEach(o => o.checked = o.value === String(giaTri));
function veSuNghiep() {
  const s = saoSN();
  $("p-su-nghiep").replaceChildren(taoThe("p", { textContent: `${ChienDich.tong("dua-xe", s)}/${CHANG.length * 3} sao · Qua một chặng thì mở chặng kế` }), ...CHANG.map((m, i) => {
    const co = ChienDich.mo("dua-xe", s, i), b = taoThe("button", { type: "button", disabled: !co }), bit = s[m.id] || 0;
    b.setAttribute("aria-pressed", String(SN.man === m));
    b.append(taoThe("b", { textContent: `${m.so}. ${m.ten}` }), taoThe("i", { textContent: co ? ChienDich.hinhSao(bit) : "🔒" }), taoThe("small", { textContent: `${loaiXe(m)}${m.dat.uot ? " · Đường ướt" : ""}` }));
    if (SN.man === m) b.append(taoThe("small", { textContent: m.mo }), ...dsSao(m, bit));
    b.onclick = () => chonChang(m);
    return b;
  }));
}
const dsSao = (m, bit) => m.dk.map(([chu], i) => taoThe("span", { className: bit >> i & 1 ? "co" : "", textContent: `${bit >> i & 1 ? "★" : "☆"} ${chu}` }));
async function chonChang(m) {
  if (globalThis.phongDua?.trongPhong()) return phongDua.mo();
  const d = m.dat, noi = Object.values(NOI).flat();
  if (!SN.man) SN.uotCu = !!chonLua.uot;
  SN.man = m;
  chonLua.noi = noi.find(n => n.khu === d.noi || n.thu === d.noi); chonLua.troi = d.troi; if (d.canh) chonLua.canh = d.canh;
  chonLua.uot = $("mat-duong-uot").checked = !!d.uot;
  datOChon("noi", noi.indexOf(chonLua.noi)); datOChon("troi", d.troi); datOChon("canh", chonLua.canh);
  hopXe(); veSuNghiep();
  await doiKhu();
}
function hopXe() { // xe đang chọn không đúng nhóm thì đổi sang chiếc mạnh ngang đối thủ giỏi nhất
  const ds = xeDuoc(SN.man);
  if (ds.includes(chonLua.xe)) return false;
  const cs = XE[SN.man.dat.doi[2]].cs;
  doiXe(ds.sort((a, b) => Math.abs(XE[a].cs - cs) - Math.abs(XE[b].cs - cs))[0]); return true;
}
function boChang() { if (!SN.man) return; SN.man = null; chonLua.uot = $("mat-duong-uot").checked = SN.uotCu; veSuNghiep(); }
// Về đích một chặng: chấm sao, ghi hồ sơ. Trả về [các dòng sao, số sao mới].
function ketChang() {
  const m = SN.man, cu = saoSN()[m.id] || 0;
  const bit = ChienDich.cham(m, { thang: toi.hang <= 2, hang: toi.hang, tg: gio, nga: toi.soNga, boc: toi.bocNhat, toc: toi.tocNhat });
  const moi = ChienDich.dem(bit | cu) - ChienDich.dem(cu);
  if (moi) HoSo.sua(h => { h.sao[m.id] = bit | cu; });
  veSuNghiep();
  return [dsSao(m, bit), moi];
}
const changKe = () => { const m = CHANG[CHANG.indexOf(SN.man) + 1]; return m && ChienDich.mo("dua-xe", saoSN(), m.so - 1) ? m : null; };
$("kq-ke").onclick = async () => { const m = changKe(); veGaraLai(); await chonChang(m); vaoDua(); };
// Thách bạn bằng link: cùng đường, cùng trời, bạn chạy bên cạnh xe ma của mình. So bằng thời gian về đích.
const DUA = Object.values(NOI).flat().filter(n => !n.toa), tenNoi = n => n.khu || n.ten, noiThach = d => DUA.find(n => tenNoi(n) === d.noi);
const oCo = (ten, v) => [...document.querySelectorAll(`[name=${ten}]`)].some(o => o.value === String(v));
const THACH = Thach.tao({
  game: "dua-xe", ten: "Đua xe phố Việt", chu: k => `về đích sau ${chuGio(k.g)}${Object.hasOwn(XE, k.x) ? " bằng " + XE[k.x].ten : ""}`,
  cach: {
    doc: () => { const n = chonLua.noi; return pho?.lo.length && pho.noi === n ? { noi: tenNoi(n), canh: n.thu ? chonLua.canh : undefined, cuLy: n.thang ? chonLua.cuLy : undefined, troi: chonLua.troi, uot: +!!chonLua.uot } : null; },
    hop: d => { const n = noiThach(d); return !!n && oCo("troi", d.troi) && (!n.thu || oCo("canh", d.canh)) && (!n.thang || oCo("cuLy", d.cuLy)); },
    moTa: d => { const n = noiThach(d); return [n.ten, n.thu && { "cao-toc": "cao tốc", bien: "ven biển", "sa-mac": "sa mạc" }[d.canh], n.thang && `${d.cuLy} m`, { ngay: "sáng", chieu: "chiều tối", dem: "đêm" }[d.troi], d.uot && "đường ướt"].filter(Boolean).join(" · "); },
    dat: d => {
      boChang();
      const n = chonLua.noi = noiThach(d); chonLua.troi = d.troi; if (n.thu) chonLua.canh = d.canh; if (n.thang) chonLua.cuLy = +d.cuLy;
      chonLua.uot = $("mat-duong-uot").checked = !!d.uot;
      datOChon("noi", Object.values(NOI).flat().indexOf(n)); datOChon("troi", d.troi); datOChon("canh", chonLua.canh); datOChon("cuLy", chonLua.cuLy);
      if (luot) return doiKhu(); // chưa dựng cảnh 3D xong thì lúc xong game tự dựng đường đang chọn
    },
  },
});
const nutNgay = THACH.homNay($("vao-dua"), r => {
  const n = DUA[Math.floor(r() * DUA.length)], troi = ["ngay", "chieu", "dem"][Math.floor(r() * 3)], uot = +(r() < .3), canh = ["cao-toc", "bien", "sa-mac"][Math.floor(r() * 3)];
  return { noi: tenNoi(n), canh: n.thu ? canh : undefined, cuLy: n.thang ? 1000 : undefined, troi, uot };
}, () => { if (!$("vao-dua").disabled) $("vao-dua").click(); });
addEventListener("hs-son", veSuNghiep); // nhập mã hồ sơ từ máy khác
veSuNghiep();
