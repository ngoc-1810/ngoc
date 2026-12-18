// Thông số xe, đồ độ và vật lý. Không đụng tới màn hình nên chạy thử riêng được: node xe.js
// so: tỉ số từng số (răng bị dẫn / răng dẫn), soCap: sơ cấp, sen: [nhông, dĩa].
// Wave 110: tỉ số theo bảng kỹ thuật Wave 110. Các xe khác: công suất, mô-men, cân nặng và
// tỉ số truyền là số gần đúng.
// Xe ga: cvt là [tỉ số lớn nhất, nhỏ nhất] tính cả truyền cuối. xl: số xi-lanh. dang: kiểu dáng để dựng mô hình.
const MAU = { do: "#c3161c", xanh: "#1346a8", trang: "#f2f2f0", den: "#15181c", xam: "#7d858c", xi: "#2f5a55", nau: "#5a3626", la: "#2fa32f", vang: "#e8b21a" };
const xe = (nhom, ten, dang, mau, so) => ({ nhom, ten, dang, mau: mau.split(" ").map(m => MAU[m]), xl: 1, ...so });
const soTron = (ten, mau, so) => xe("Xe số", ten, "so", mau, { banh: .288, bam: 2900, cao: .64, sau: .6, gio: .47, ghiChu: "4 số tròn", ...so });
const conTay = (ten, mau, so) => xe("Côn tay", ten, "con", mau, { con: true, banh: .3, bam: 4300, cao: .66, sau: .61, gio: .43, ghiChu: "6 số côn tay", ...so });
const xeGa = (ten, dang, mau, so) => xe("Xe ga", ten, dang, mau, { banh: .28, bam: 3200, cao: .62, sau: .56, gio: .45, ghiChu: "Tay ga", ...so });
const lon = (ten, dang, mau, so) => xe("Cao cấp", ten, dang, mau, { con: true, banh: .315, bam: 4200, cao: .6, sau: .71, gio: .4, xl: 4, to: 1.1, ...so });
const XE = {
  wave: soTron("Wave Alpha 110", "do xanh trang den", { so: [34/13, 28/18, 25/22, 22/24], soCap: 69/17, sen: [14, 37], nang: 97, mo: 8.44, moTua: 6000, cs: 6120, csTua: 7500, cat: 7750 }),
  sirius: soTron("Sirius 110", "den do xanh trang", { so: [2.83, 1.88, 1.43, 1.14], soCap: 2.9, sen: [13, 36], nang: 96, mo: 9.5, moTua: 5500, cs: 6600, csTua: 7000, cat: 7900 }),
  future: soTron("Future 125", "xanh do den trang", { so: [2.5, 1.55, 1.15, .923], soCap: 3.35, sen: [14, 36], nang: 104, mo: 10.2, moTua: 5500, cs: 6830, csTua: 7500, cat: 8200 }),
  vision: xeGa("Vision 110", "ga", "do trang den xanh", { cvt: [27, 8.2], nang: 97, mo: 9.29, moTua: 6000, cs: 6590, csTua: 7500, cat: 8300 }),
  va125: xeGa("VA 125 (Vario)", "ga", "den do trang xanh", { cvt: [28, 8.1], nang: 111, mo: 10.8, moTua: 5000, cs: 8200, csTua: 8500, cat: 9200, gio: .42 }),
  va160: xeGa("VA 160 (Vario)", "ga", "den do trang xam", { cvt: [26, 7.3], nang: 117, mo: 13.8, moTua: 7000, cs: 11300, csTua: 8500, cat: 9400, gio: .42 }),
  ab125: xeGa("AB 125 (Air Blade)", "ga", "do den xanh trang", { cvt: [27, 8], nang: 113, mo: 11.3, moTua: 6500, cs: 8750, csTua: 8500, cat: 9200, gio: .42 }),
  ab160: xeGa("AB 160 (Air Blade)", "ga", "xam do den xanh", { cvt: [26, 7.2], nang: 114, mo: 14.6, moTua: 6500, cs: 11200, csTua: 8000, cat: 9300, gio: .42 }),
  nvx: xeGa("NVX 155", "ga", "xanh den do xam", { cvt: [26, 7.4], nang: 125, mo: 13.9, moTua: 6500, cs: 11300, csTua: 8000, cat: 9300, gio: .42 }),
  sh125: xeGa("SH 125i", "sh", "trang den do xam", { cvt: [28, 8.6], banh: .3, nang: 134, mo: 12, moTua: 6500, cs: 9600, csTua: 8250, cat: 9200 }),
  sh160: xeGa("SH 160i", "sh", "den trang do xam", { cvt: [26, 7.8], banh: .3, nang: 134, mo: 14.8, moTua: 6500, cs: 12400, csTua: 8500, cat: 9400 }),
  sh350: xeGa("SH 350i", "sh", "xam den trang do", { cvt: [19, 5.9], banh: .305, nang: 172, mo: 31.8, moTua: 5250, cs: 21500, csTua: 7500, cat: 8600, gio: .5, to: 1.05 }),
  winner: conTay("Winner X 150", "do den xanh trang", { so: [37/12, 33/17, 30/20, 27/22, 25/24, 24/26], soCap: 73/24, sen: [15, 44], nang: 123, mo: 14.2, moTua: 6500, cs: 11800, csTua: 9000, cat: 10000 }),
  exciter: conTay("Exciter 155", "xanh den trang do", { so: [34/12, 30/16, 30/22, 24/21, 22/23, 21/25], soCap: 73/24, sen: [14, 46], nang: 119, mo: 14.4, moTua: 8000, cs: 13200, csTua: 9500, cat: 10600, bam: 4600, sau: .62 }),
  raider: conTay("Raider R150", "xanh do den trang", { so: [2.75, 1.81, 1.35, 1.14, 1, .91], soCap: 3.3, sen: [14, 41], nang: 109, mo: 13.8, moTua: 8500, cs: 13600, csTua: 10000, cat: 11200, bam: 4600 }),
  cbr150: lon("CBR150R", "pkl", "do den trang xam", { so: [3.08, 1.94, 1.5, 1.23, 1.04, .92], soCap: 3.04, sen: [15, 45], banh: .305, nang: 139, mo: 14.4, moTua: 7000, cs: 12600, csTua: 9000, cat: 10800, sau: .64, gio: .37, xl: 1, to: 1.03, ghiChu: "150 cc, 6 số" }),
  r15: lon("YZF-R15", "pkl", "xanh den xam trang", { so: [2.83, 1.88, 1.36, 1.14, .96, .84], soCap: 3.04, sen: [14, 48], banh: .305, nang: 141, mo: 14.2, moTua: 8500, cs: 13500, csTua: 10000, cat: 11200, sau: .64, gio: .36, xl: 1, to: 1.03, ghiChu: "155 cc, 6 số" }),
  ninja400: lon("Ninja 400", "pkl", "la den xam trang", { so: [2.929, 2.056, 1.619, 1.333, 1.154, 1.037], soCap: 2.219, sen: [14, 41], nang: 168, mo: 38, moTua: 8000, cs: 33400, csTua: 10000, cat: 12000, sau: .68, xl: 2, to: 1.06, ghiChu: "399 cc, 2 máy" }),
  cbr650: lon("CBR650R", "pkl", "do den xam trang", { so: [3.071, 2.352, 1.888, 1.56, 1.37, 1.214], soCap: 1.69, sen: [15, 42], nang: 208, mo: 63, moTua: 9500, cs: 70000, csTua: 12000, cat: 12800, ghiChu: "649 cc, 4 máy" }),
  z1000: lon("Z1000", "tran", "la den xam do", { so: [2.6, 1.95, 1.6, 1.389, 1.238, 1.107], soCap: 1.627, sen: [15, 43], nang: 221, mo: 111, moTua: 7300, cs: 104500, csTua: 10000, cat: 11000, gio: .5, ghiChu: "1.043 cc, 4 máy" }),
  s1000rr: lon("S1000RR", "pkl", "trang xanh do den", { so: [2.647, 2.091, 1.727, 1.5, 1.36, 1.261], soCap: 1.652, sen: [17, 45], nang: 197, mo: 113, moTua: 11000, cs: 154000, csTua: 13750, cat: 14600, gio: .34, ghiChu: "999 cc, 4 máy" }),
  v4: lon("Panigale V4", "pkl", "do den trang vang", { so: [38/14, 36/17, 33/19, 32/21, 30/22, 30/24], soCap: 1.8, sen: [16, 41], nang: 198, mo: 123.6, moTua: 10000, cs: 158500, csTua: 13000, cat: 14500, gio: .35, ghiChu: "1.103 cc, V4" }),
  h2: lon("Ninja H2", "pkl", "den xam la do", { so: [3.188, 2.526, 2.045, 1.727, 1.524, 1.348], soCap: 1.551, sen: [18, 44], nang: 238, mo: 141.7, moTua: 11000, cs: 170000, csTua: 11500, cat: 12800, gio: .35, sau: .74, ghiChu: "998 cc, siêu nạp" }),
};

// Các phiên bản dùng chung khung gầm. Thông số quy đổi phục vụ mô phỏng trong game.
function bienThe(id, nen, ten, mau, nang, mo, moTua, kw, csTua, cat, them = {}) {
  const x = XE[nen];
  XE[id] = { ...x, ten, mau: mau.split(" ").map(m => MAU[m]), nang, mo, moTua, cs: kw * 1000, csTua, cat, ...them };
}
bienThe("blade","wave","Blade 110","xanh do den",98,8.7,5500,6.2,7500,8050,{sen:[14,36]});
bienThe("rsx","wave","Wave RSX FI","den do xanh",98,8.7,6000,6.5,7500,8200);
bienThe("jupiter","future","Jupiter FI","do den trang",104,9.9,6500,7.4,7750,8500,{sen:[14,38]});
bienThe("lead","vision","Lead 125","xi do trang",113,11.7,5250,8.2,8500,9100,{cvt:[27,7.6]});
bienThe("grande","vision","Grande 125","trang xi nau",101,10.4,5000,6.1,6500,7900,{dang:"co",cvt:[24,7.9]});
bienThe("vespa","sh125","Primavera 150","xi trang do",130,12.8,5500,9.5,7750,8600,{dang:"co",banh:.265,cvt:[23,7]});
bienThe("pcx","sh160","PCX 160","xam den trang",132,14.7,6500,11.8,8500,9300,{dang:"ga",to:1.06});
bienThe("satria","raider","Satria F150","do xanh den",109,13.8,8500,13.6,10000,11400,{sen:[14,42]});
bienThe("ex150","exciter","Exciter 150","vang xanh do",115,13.8,7000,11.3,8500,9750,{so:[2.83,1.88,1.43,1.14,.96],sen:[14,42],ghiChu:"5 số côn tay"});
bienThe("mt03","ninja400","MT-03","xam xanh den",168,29.6,9000,30.9,10750,12300,{dang:"tran",ghiChu:"321 cc, 2 máy",sen:[14,44],gio:.46});
bienThe("r3","mt03","YZF-R3","xanh den trang",169,29.6,9000,30.9,10750,12500,{dang:"pkl",gio:.37});
bienThe("zx25","cbr650","ZX-25R","la den xanh",182,22.9,14500,34.5,15500,17300,{soCap:2.9,sen:[14,48],ghiChu:"249 cc, 4 máy",to:1.05});
bienThe("mt09","z1000","MT-09","xanh xam den",193,93,7000,87,10000,11000,{xl:3,ghiChu:"890 cc, 3 máy",sen:[15,46]});
bienThe("cb","cbr650","CB650R","nau do den",202,63,9500,70,12000,12800,{dang:"tran",tron:true,gio:.46});
bienThe("r1","s1000rr","YZF-R1","xanh den trang",201,113,11500,147,13500,14500,{sen:[16,42],soCap:1.634});
bienThe("zx10","s1000rr","ZX-10R","la den trang",207,115,11400,149,13200,14200,{sen:[17,43]});
for (const x of Object.values(XE)) x.mau = [...new Set([...x.mau,"#ff5b13","#22cecb","#8e60ff","#ed184f",MAU.trang,MAU.den])];

// Đồ độ. mo: nhân mô-men; tua: cộng vòng tua cắt; nhong, dia: cộng răng; ti: nhân tỉ số (xe ga);
// phanh, bamDuong: nhân lực phanh, độ bám; loc, to: độ sáng và độ lớn tiếng pô. tenGa: tên món khi lắp trên xe ga.
const DO = {
  may: { ten: "Máy", chon: [
    { ten: "Zin" }, { ten: "Lòng nhẹ", mo: 1.22, tua: 600 }, { ten: "Full đồ chơi", mo: 1.6, tua: 1600 }, { ten: "Máy đua", mo: 1.95, tua: 2400 }] },
  ic: { ten: "IC", chon: [{ ten: "Zin" }, { ten: "Mở tua", tua: 900 }, { ten: "IC đua", tua: 1500, mo: 1.03 }] },
  gio: { ten: "Lọc gió", chon: [{ ten: "Zin" }, { ten: "Lọc độ", mo: 1.03 }, { ten: "Họng ga lớn", mo: 1.09 }] },
  sen: { ten: "Nhông dĩa", tenGa: "Nồi, bi", chon: [{ ten: "Zin" }, { ten: "Bốc", dia: 5, ti: 1.12 }, { ten: "Bốc mạnh", dia: 9, ti: 1.22 }, { ten: "Chạy dài", nhong: 1, dia: -3, ti: .88 }] },
  po: { ten: "Pô", chon: [
    { ten: "Zin" }, { ten: "Titan", mo: 1.04, loc: 900, to: 1.5 }, { ten: "Carbon", mo: 1.04, loc: 650, to: 1.35 }, { ten: "Inox móc", mo: 1.03, loc: 1100, to: 1.6 },
    { ten: "Ngắn GP", mo: 1.05, loc: 1500, to: 1.8 }, { ten: "Hai ống", mo: 1.05, loc: 800, to: 1.55 }, { ten: "Ống thẳng", mo: 1.06, loc: 2200, to: 2 }] },
  vo: { ten: "Vỏ", chon: [{ ten: "Zin" }, { ten: "Bám đường", bamDuong: 1.12 }, { ten: "Vỏ đua", bamDuong: 1.25 }] },
  phanh: { ten: "Phanh", chon: [{ ten: "Zin" }, { ten: "Đĩa lớn", phanh: 1.15 }, { ten: "Heo 4 pít-tông", phanh: 1.3 }] },
  camMay: { ten:"Trục cam", chon:[{ten:"Zin"},{ten:"Đề pa",mo:1.08,dich:-400},{ten:"Tua cao",mo:1.1,dich:550,tua:700}] },
  xang: { ten:"Phun xăng", chon:[{ten:"Zin"},{ten:"Phản hồi nhanh",ga:1.6},{ten:"Bản đua",ga:2,mo:1.06}] },
  con: { ten:"Ly hợp", tenGa:"Lò xo nồi", chon:[{ten:"Zin"},{ten:"Thể thao",bam:450,doi:.72},{ten:"Đường đua",bam:950,doi:.45}] },
  nhe: { ten:"Giảm trọng lượng", chon:[{ten:"Zin"},{ten:"Hợp kim",kg:.95},{ten:"Carbon",kg:.90}] },
  gioCan: { ten:"Khí động học", chon:[{ten:"Zin"},{ten:"Ôm gió",can:.94},{ten:"Kính đua",can:.89}] },
  mam: { ten: "Mâm", chon: [{ ten: "Zin" }, { ten: "Vàng", mau: "#d9a531" }, { ten: "Đỏ", mau: "#d3202a" }, { ten: "Trắng", mau: "#f0f0ee" }, { ten: "Xanh", mau: "#2a7de0" }] },
  phuoc: { ten: "Phuộc", chon: [{ ten: "Zin" }, { ten: "Bình dầu vàng", mau: "#f0c419" }, { ten: "Đỏ", mau: "#d3202a" }, { ten: "Xanh", mau: "#2a7de0" }] },
  canh: { ten:"Kiểu vành", chon:[{ten:"Zin"},{ten:"3 chấu",so:3},{ten:"6 chấu",so:6},{ten:"10 chấu",so:10}] },
  vien: { ten:"Viền mâm", chon:[{ten:"Trơn"},{ten:"Đỏ",mau:"#ff2424"},{ten:"Vàng",mau:"#ffc000"},{ten:"Băng",mau:"#70eaff"}] },
  heo: { ten:"Heo dầu", chon:[{ten:"Zin"},{ten:"Đỏ",mau:"#ef1c10"},{ten:"Vàng",mau:"#fabe2a"},{ten:"Xanh",mau:"#1154ef"}] },
  tem: { ten:"Tem thân xe", chon:[{ten:"Trơn"},{ten:"Bạc",mau:"#ececec"},{ten:"Đen",mau:"#121316"},{ten:"Cam",mau:"#ff5b07"},{ten:"Lục",mau:"#90ff24"}] },
  yen: { ten:"Da yên", chon:[{ten:"Đen"},{ten:"Da bò",mau:"#924924"},{ten:"Đỏ đô",mau:"#76111c"},{ten:"Kem",mau:"#e0c59e"}] },
  gu: { ten:"Gù tay lái", chon:[{ten:"Zin"},{ten:"Titan",mau:"#536dff"},{ten:"Đồng",mau:"#d79745"},{ten:"Đỏ",mau:"#e51111"}] },
  non: { ten:"Mũ bảo hiểm", chon:[{ten:"Theo xe"},{ten:"Trắng",mau:"#efefef"},{ten:"Đen",mau:"#16181c"},{ten:"Vàng",mau:"#ffbe00"}] },
  ao: { ten:"Áo giáp", chon:[{ten:"Đen"},{ten:"Trắng",mau:"#dedfdf"},{ten:"Đỏ",mau:"#cb1818"},{ten:"Xanh",mau:"#224daa"}] },
  kinh: { ten:"Kính mũ", chon:[{ten:"Khói"},{ten:"Vàng",mau:"#d99a35"},{ten:"Xanh",mau:"#237daa"}] },
  guong: { ten: "Gương", chon: [{ ten: "Zin" }, { ten: "Gù" }, { ten: "Tháo" }] },
  den: { ten: "Đèn pha", chon: [{ ten: "Vàng", mau: "#ffe7b5" }, { ten: "LED trắng", mau: "#ffffff" }, { ten: "Xanh", mau: "#9fd0ff" }, { ten: "Tím", mau: "#d6a6ff" }] },
  gam: { ten: "Đèn gầm", chon: [{ ten: "Không" }, { ten: "Xanh", mau: "#1c7dff" }, { ten: "Đỏ", mau: "#ff2030" }, { ten: "Tím", mau: "#b02cff" }, { ten: "Lục", mau: "#22ff70" }, { ten: "Đổi màu", mau: "#ffffff", doi: true }] },
};

const G = 9.81, NGUOI = 60;
// Ráp xe với đồ độ. do_: { may: 0, ic: 0, sen: 0, po: 0 } là số thứ tự món đã chọn.
function rapXe(loai, do_ = {}) {
  const goc = XE[loai], mon = Object.entries(DO).map(([k, v]) => v.chon[do_[k] || 0]);
  const cong = k => mon.reduce((t, m) => t + (m[k] || 0), 0);
  const xe = { ...goc, loai, mo: goc.mo * mon.reduce((t, m) => t * (m.mo || 1), 1), cat: goc.cat + cong("tua"), po: do_.po || 0 };
  const nhan = k => mon.reduce((t, m) => t * (m[k] || 1), 1);
  xe.phanh = nhan("phanh"); xe.bamDuong = nhan("bamDuong");
  xe.mon = Object.fromEntries(Object.entries(DO).map(([k, v]) => [k, v.chon[do_[k] || 0]]));
  const day = cong("tua") * .6;
  xe.moTua = goc.moTua + day + cong("dich");
  xe.csTua += day + cong("dich");
  xe.nang *= nhan("kg");
  xe.gio *= nhan("can");
  xe.bam += cong("bam");
  xe.doi = nhan("doi");
  xe.ga = nhan("ga");
  // Độ cong đường mô-men, suy từ công suất cực đại.
  xe.cong = (1 - goc.cs / (goc.csTua * Math.PI / 30) / goc.mo) / ((goc.csTua - goc.moTua) / goc.moTua) ** 2;
  xe.khoi = xe.nang + NGUOI;
  if (goc.cvt) { // xe ga không có số: bố tự đổi tỉ số, chỉ giới hạn hai đầu
    xe.cvt = goc.cvt.map(t => t * nhan("ti"));
    xe.ti = [xe.cvt[1]]; xe.hop = [1];
    return xe;
  }
  const cuoi = goc.soCap * (goc.sen[1] + cong("dia")) / (goc.sen[0] + cong("nhong"));
  xe.ti = goc.so.map(s => s * cuoi);
  // Thứ tự đạp số thật: xe số N-1-2-3-4, xe côn tay 1-N-2-3-4-5-6.
  xe.hop = goc.con ? [1, 0, 2, 3, 4, 5, 6].slice(0,xe.ti.length+1) : [0, 1, 2, 3, 4];
  return xe;
}
const vTheoTua = (xe, so, tua) => tua / xe.ti[so - 1] * Math.PI / 30 * xe.banh; // m/s
const tocToiDa = xe => xe.ti.map((_, i) => vTheoTua(xe, i + 1, xe.cat) * 3.6);   // km/h từng số
const moMen = (xe, tua) => Math.max(.25, 1 - (tua < xe.moTua ? Math.min(xe.cong, .9) : xe.cong) * ((tua - xe.moTua) / xe.moTua) ** 2) * xe.mo;

const taoTrangThai = xe => ({ v: 0, vt: xe.cvt ? 0 : xe.hop.indexOf(0), so: xe.cvt ? 1 : 0, tua: 1500, doi: 0, ga: 0, goc: 0, vGoc: 0, keoLuc: 0, a: 0 });

// Đạp số: huong 1 lên, -1 về. Xe đang chạy thì bỏ qua N như khi đạp dứt khoát.
function dapSo(s, xe, huong) {
  let vt = s.vt + huong;
  if (xe.hop[vt] === 0 && s.v > 1) vt += huong;
  if (s.doi > 0 || vt < 0 || vt >= xe.hop.length) return false;
  s.vt = vt; s.so = xe.hop[vt]; s.doi = (xe.con ? .14 : .2) * xe.doi;
  return true;
}

// Một bước vật lý. vao: { ga 0-1, phanh 0-1, keo bool, can: lực cản thêm khi chạy lên lề }.
function tienXe(s, xe, vao, dt) {
  s.doi = Math.max(0, s.doi - dt);
  s.ga += ((vao.ga || 0) - s.ga) * Math.min(1, dt * 14 * xe.ga);
  const r = xe.banh, m = xe.khoi;
  // Bố xe ga giữ máy quanh tua mạnh nhất cho tới khi hết tầm đổi tỉ số.
  const ti = !s.so || s.doi ? 0 : xe.cvt ? Math.min(xe.cvt[0], Math.max(xe.cvt[1], (1500 + s.ga * (xe.csTua - 1500)) / Math.max(.1, s.v / r * 30 / Math.PI))) : xe.ti[s.so - 1];
  const tuaBanh = s.v / r * 30 / Math.PI * ti;
  let luc = 0;
  if (ti) {
    // Dưới tua bám thì côn còn trượt: máy quay nhanh hơn bánh. Côn tay nhả ở tua cao hơn.
    const dich = Math.max(tuaBanh, 1500 + s.ga * (xe.bam - 1500));
    s.tua += (dich - s.tua) * Math.min(1, dt * 22);
    const cat = tuaBanh >= xe.cat;
    luc = (cat ? 0 : s.ga * moMen(xe, dich)) * ti * .88 / r;
    // Nhả ga thì máy ghì. Về số sớm quá, máy bị kéo quá tua thì ghì rất gắt.
    luc -= (1 - s.ga) * .16 * xe.mo * Math.min(1, tuaBanh / xe.cat) * ti / r;
    luc -= Math.max(0, tuaBanh / xe.cat - 1.01) * 9 * xe.mo * ti / r;
  } else s.tua += (1500 + s.ga * (xe.cat + 150 - 1500) - s.tua) * Math.min(1, dt * 7);
  if (s.tua > xe.cat) s.tua = xe.cat - Math.random() * 350; // IC cắt lửa

  const boc = s.goc > .02;
  luc = Math.max(-.55 * m * G, Math.min(luc, .95 * m * G));
  const can = .6 * xe.gio * s.v * s.v + .018 * m * G + (vao.can || 0) * m;
  const phanh = (vao.phanh || 0) * (boc ? 4.5 : 7.4) * xe.phanh * m;
  const aMay = (luc - phanh) / m;
  s.a = (luc - (s.v > .05 ? can + phanh : Math.max(0, Math.min(luc, can + phanh)))) / (m * (1 + .0016 * ti * ti / 8));
  s.v = Math.max(0, s.v + s.a * dt);

  // Bốc đầu: mô-men quanh chỗ bánh sau chạm đất. Kéo tay lái và dồn người ra sau thì trọng tâm lùi lại.
  s.keoLuc = vao.keo ? Math.min(1, s.keoLuc + dt * 5) : Math.max(-1, s.keoLuc - dt * 7);
  const b = xe.sau - (s.keoLuc > 0 ? .19 : s.goc ? .36 : 0) * s.keoLuc, L2 = b * b + xe.cao * xe.cao, phi = Math.atan2(xe.cao, b) + s.goc;
  const giat = vao.keo && s.goc < .35 && s.ga > .5 && s.v > 1 ? 5 * s.keoLuc : 0;
  const gia = (Math.sqrt(L2) * ((aMay + giat) * Math.sin(phi) - G * Math.cos(phi)) - 3.5 * s.vGoc) / (L2 + .2);
  s.vGoc = s.goc <= 0 && gia < 0 ? 0 : s.vGoc + gia * dt;
  s.goc += s.vGoc * dt;
  if (s.goc <= 0) { s.goc = 0; s.vGoc = Math.max(0, s.vGoc); }
  return s.goc > 1.35 ? "lat" : "";
}

// Đo xe bằng chính vật lý của game: tốc độ hết ga (km/h), 0-60 và 0-100 (giây, 0 là không tới).
function doXe(xe) {
  const s = taoTrangThai(xe), dt = 1 / 60, r = { max: 0, t60: 0, t100: 0 };
  for (let t = 0; t < 70; t += dt) { tuSo(s, xe); tienXe(s, xe, { ga: 1 }, dt); s.goc = s.vGoc = 0; const v = s.v * 3.6; if (!r.t60 && v >= 60) r.t60 = t; if (!r.t100 && v >= 100) r.t100 = t; r.max = Math.max(r.max, v); }
  return r;
}

// Máy chạy: tự đạp số cho đối thủ.
function tuSo(s, xe) {
  if (s.doi) return;
  if (!s.so) return void dapSo(s, xe, xe.con ? -1 : 1);
  const tua = s.v / xe.banh * 30 / Math.PI * xe.ti[s.so - 1];
  if (tua > xe.cat * .965 && s.so < xe.ti.length) dapSo(s, xe, 1);
  else if (s.so > 1 && tua * xe.ti[s.so - 2] / xe.ti[s.so - 1] < xe.cat * .72) dapSo(s, xe, -1);
}

// Tự kiểm tra: node xe.js
if (typeof process !== "undefined" && typeof document === "undefined") {
  const assert = require("node:assert"), dt = 1 / 120;
  const chay = (xe, so, giay, vao = { ga: 1 }) => {
    const s = taoTrangThai(xe); s.vt = xe.hop.indexOf(so); s.so = so;
    let max = 0, goc = 0; for (let t = 0; t < giay; t += dt) { tienXe(s, xe, vao, dt); max = Math.max(max, s.v * 3.6); goc = Math.max(goc, s.goc * 57.3); }
    return { v: s.v * 3.6, max, goc };
  };
  const wave = rapXe("wave");
  for (const k in XE) {
    const xe = rapXe(k), r = doXe(xe), f = doXe(rapXe(k, { may: 3, ic: 2, gio: 2, po: 6 }));
    console.log(xe.ten.padEnd(20), "từng số:", tocToiDa(xe).map(v => v.toFixed(0)).join(" "), "| 0-60:", r.t60.toFixed(1), "0-100:", r.t100.toFixed(1), "| hết ga:", r.max.toFixed(0), "độ full:", f.max.toFixed(0),
      "| bốc không kéo:", chay(xe, 1, 1.5).goc.toFixed(0), "kéo:", chay(xe, 1, 1.5, { ga: 1, keo: true }).goc.toFixed(0));
    assert(r.max > 80 && r.max < 340 && f.max > r.max, xe.ten);
  }
  assert(chay(wave, 1, 12).max < 30.6, "Wave zin số 1 phải dừng ở 30 km/h");
  assert(tocToiDa(rapXe("wave", { may: 2 }))[0] > 33, "độ máy thì số 1 chạy được hơn 30");
  assert(chay(wave, 1, 2).goc < 1 && chay(wave, 1, 1.5, { ga: 1, keo: true }).goc > 15, "Wave zin phải kéo tay lái mới bốc");
  assert(chay(wave, 4, 4).v < chay(wave, 1, 4).v * .7, "đề pa số 4 phải ì hơn số 1");
  const s = taoTrangThai(wave); s.v = 60 / 3.6; s.vt = 3; s.so = 3; dapSo(s, wave, -1); dapSo(s, wave, -1);
  for (let t = 0; t < 1.5; t += dt) { if (s.so > 1) dapSo(s, wave, -1); tienXe(s, wave, { ga: 1 }, dt); }
  assert(s.v * 3.6 < 45, "về số 1 lúc 60 km/h thì máy ghì mạnh"); assert.equal(s.so, 1);
  const h = taoTrangThai(wave); h.vt = h.so = 1; h.v = 5; h.goc = .7; for (let t = 0; t < 1.2; t += dt) tienXe(h, wave, {}, dt); assert.equal(h.goc, 0, "thả ga thả tay thì hạ đầu trong 1,2 giây");
  const n = taoTrangThai(wave); for (let t = 0; t < 2; t += dt) tienXe(n, wave, { ga: 1 }, dt); assert.equal(n.v, 0, "số 0 thì xe không chạy");
  const e = taoTrangThai(rapXe("exciter")); dapSo(e, rapXe("exciter"), -1); assert.equal(e.so, 1, "côn tay: từ N đạp xuống là số 1");
  const ex = rapXe("ex150");
  assert.equal(ex.hop.at(-1), 5);
  assert.equal(dapSo({...taoTrangThai(ex),vt:5,so:5},ex,1),false);
  const doNhe=rapXe("wave",{nhe:2,con:2,xang:2,gioCan:2});
  assert(doNhe.khoi<wave.khoi && doNhe.bam>wave.bam && doNhe.doi<wave.doi && doNhe.gio<wave.gio);
  assert(doXe(doNhe).t60<doXe(wave).t60);
  const full=Object.fromEntries(Object.entries(DO).map(([k,v])=>[k,v.chon.length-1]));
  for(const k in XE){
    const x=rapXe(k,full);
    assert(x.hop.every(n=>n===0||x.ti[n-1]>0),k);
    const r=doXe(x);
    assert(Number.isFinite(r.max)&&r.t60>0,k);
  }
  console.log("xe.js ổn");
}
