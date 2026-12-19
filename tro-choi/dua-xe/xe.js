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
bienThe("dream","wave","Dream 100","nau den trang",94,7.7,5000,5.2,7500,7900,{dang:"so",sen:[14,39]});
bienThe("scoopy","vision","Scoopy 110","nau xi trang",96,9.2,5500,6.6,7500,8200,{dang:"co",banh:.26,cvt:[26,8.2]});
bienThe("lexi","nvx","Lexi 155","xam xanh den",121,14.2,6500,11.2,8000,9200,{cvt:[25,7.5],to:1.04});
bienThe("xmax","sh350","XMAX 300","xam xanh den",183,29,5750,20.6,7250,8600,{dang:"ga",cvt:[20,6.1],to:1.12,ghiChu:"Tay ga · 300 cc"});
bienThe("cb500f","ninja400","CB500F","do den xam",189,43,6500,35,8600,9650,{dang:"tran",sen:[15,41],gio:.48,ghiChu:"471 cc, 2 máy"});
bienThe("mt07","mt03","MT-07","xanh xam den",184,67,6500,54,8750,10200,{sen:[16,43],soCap:1.925,ghiChu:"689 cc, 2 máy",amPha:.78});
bienThe("street765","mt09","Street Triple 765","xi den do",188,80,9500,88,11700,12600,{sen:[16,46],ghiChu:"765 cc, 3 máy"});
bienThe("gsxr750","s1000rr","GSX-R750","xanh trang den",190,86,11200,109,13000,14500,{sen:[17,45],ghiChu:"750 cc, 4 máy"});
// Dòng hai thì cổ điển. Tỉ số, tua và dải lực chỉ là thông số mô phỏng.
XE.yaz = conTay("Yamaha 125ZR (YaZ)","xanh vang do trang",{
  thi:2, nhom:"Xe 2 thì", kieuHaiThi:"yaz", amHaiThi:1.14, ghiChu:"124 cc · 2 thì · 6 số",
  so:[2.83,1.87,1.38,1.12,.96,.85],soCap:3.41,sen:[15,43],nang:101,mo:16.1,moTua:7500,cs:12700,csTua:8000,cat:10000,bam:4200,sau:.56
});
XE.xipo = conTay("Suzuki RGV120 (Xì-po)","do xanh den trang",{
  thi:2, nhom:"Xe 2 thì", kieuHaiThi:"xipo", amHaiThi:1.02, ghiChu:"120 cc · 2 thì · 6 số",
  so:[2.73,1.8,1.34,1.11,.95,.85],soCap:3.2,sen:[14,43],nang:98,mo:14.9,moTua:7700,cs:12100,csTua:8600,cat:10600,bam:4520,sau:.58
});
XE.rx135 = conTay("Yamaha RX135","nau den do xanh",{
  thi:2, nhom:"Xe 2 thì", dang:"tran", tron:true, kieuHaiThi:"rx", amHaiThi:.84, ghiChu:"132 cc · 2 thì · 5 số",
  so:[2.5,1.72,1.33,1.05,.91],soCap:3.3,sen:[15,40],nang:103,mo:12.2,moTua:6500,cs:9200,csTua:7500,cat:9250,bam:3820,sau:.62,gio:.51
});
XE.nsr150 = conTay("Honda NSR150","do trang xanh den",{
  thi:2, nhom:"Xe 2 thì", dang:"pkl", kieuHaiThi:"nsr", amHaiThi:1.24, ghiChu:"149 cc · 2 thì · 6 số",
  so:[2.91,1.88,1.35,1.08,.92,.82],soCap:3.23,sen:[15,41],nang:128,mo:19.6,moTua:9000,cs:21400,csTua:10500,cat:12100,bam:4950,sau:.63,gio:.38
});
// Chọn đúng biến thể cho thiết bị không mặc định trên mọi đời.
XE.cbE = {...XE.cb, ten:"CB650R E-Clutch", ghiChu:"E-Clutch · 6 số", eClutch:true, abs:"both"};
XE.cbr650e = {...XE.cbr650, ten:"CBR650R E-Clutch", ghiChu:"E-Clutch · 6 số", eClutch:true, abs:"both"};
XE.raiderBlade = {...XE.raider, ten:"Raider R150 Blade", ghiChu:"Đời mới · nồi chống trượt SCAS · 6 số"};
XE.r15m = {...XE.r15, ten:"YZF-R15M", ghiChu:"Quick Shift lên số · ABS", quick:"up", abs:"both"};
Object.assign(XE.s1000rr,{quick:"both",abs:"both",cornering:true,ghiChu:"Bản mô phỏng · Shift Assist / ABS Pro"});
Object.assign(XE.v4,{quick:"both",abs:"both",cornering:true,ghiChu:"Bản mô phỏng · DQS / ABS theo góc nghiêng"});
Object.assign(XE.mt09,{quick:"both",abs:"both",cornering:true,ghiChu:"Bản mô phỏng · QSS / kiểm soát phanh"});
for(const k of ["ab160","va160","sh125","sh160","nvx","pcx","winner","exciter","cbr150","r15","ninja400","mt03","r3","cb500f","cbr650","cb","zx25","z1000","zx10","h2","r1","xmax","sh350","mt07","street765","gsxr750"]){
  XE[k].abs=["ab160","va160","winner","exciter","nvx"].includes(k)?"front":"both";
}
// Chọn bài theo nhóm mô phỏng, không phải thông số lắp ráp thực tế.
// Xe có nồi A&S/slipper zin theo đời bán ở VN (Exciter 155 VVA, Winner X, CBR150R 2021, R15 V4, PKL đời mới).
const XE_CHONG_TRUOT = new Set(["exciter","winner","raiderBlade","cbr150","r15","r15m","ninja400","mt03","r3","zx25","cbr650","cbr650e","cb","cbE","cb500f","z1000","s1000rr","v4","h2","mt09","r1","zx10","street765","gsxr750"]);
const XE_MAY_LON = new Set(["sh350","xmax","ninja400","mt03","r3","zx25","cbr650","cbr650e","cb","cbE","cb500f","mt07","mt09","street765","z1000","s1000rr","v4","h2","r1","zx10","gsxr750"]);
for (const x of Object.values(XE)) x.mau = [...new Set([...x.mau,"#ff5b13","#22cecb","#8e60ff","#ed184f",MAU.trang,MAU.den])];

// Đồ độ. mo: nhân mô-men; tua: cộng vòng tua cắt; nhong, dia: cộng răng; ti: nhân tỉ số (xe ga);
// nhip: nhân tỉ số truyền (lớn: bốc ga đầu, sớm hết tua; nhỏ: ga đuôi dài); duoi: cộng lực ở tua cao;
// phanh, bamDuong: nhân lực phanh, độ bám; loc, to: độ sáng và độ lớn tiếng pô. tenGa: tên món khi lắp trên xe ga.
const DO = {
  may: { ten: "Máy", chon: [
    {ten:"Zin"},
    {ten:"Dặm, láng mặt máy",mo:1.1,tua:250,moTa:"Mạnh hơn zin một chút, vẫn bền và êm."},
    {ten:"Tour mô-men sớm",mo:1.13,tua:400,dich:-370,bam:-200,nhip:.93,duoi:.3,moTa:"Đề pa hiền, ga đuôi dài nhất."},
    {ten:"Circuit tua cao",mo:1.42,tua:900,dich:640,nhip:1.05,duoi:-.2,moTa:"Khỏe ở tua cao để thoát cua."},
    {ten:"Drag 402 m",mo:1.78,tua:700,bam:700,ga:1.5,nhip:1.02,duoi:-.3,moTa:"Dồn hết cho nước đầu, hụt hơi nếu chạy dài."},
    {ten:"Máy đua full",mo:1.95,tua:1600,nhip:1.1,duoi:-.35,moTa:"Mạnh nhất nhưng nóng máy, phải giữ tua cao."}] },
  // Lòng xe: trái là đường kính pít-tông (mm), "+10" là cốt (hành trình) dài thêm 10 mm. Phân khối tăng theo trái² × hành trình.
  long: { ten: "Lòng xe", chon: [
    {ten:"Zin"},
    {ten:"62 TD", nho:true, mo:1.07, tua:170},
    {ten:"Cốt +4", cong:4, tua:100},
    {ten:"Cốt +8", cong:8, tua:210},
    {ten:"Cốt +12", cong:12, tua:320},
    {ten:"Trái 60",trai:60,tua:260,dich:60},
    {ten:"60 +10",trai:60,cong:10,tua:320,dich:0},
    {ten:"60 +12",trai:60,cong:12,tua:320,dich:0},
    {ten:"Trái 62",trai:62,tua:300,dich:20},
    {ten:"62 +10",trai:62,cong:10,tua:360,dich:-40},
    {ten:"62 +12",trai:62,cong:12,tua:360,dich:-40},
    {ten:"Trái 65",trai:65,tua:340,dich:-40},
    {ten:"65 +10",trai:65,cong:10,tua:400,dich:-100},
    {ten:"65 +12",trai:65,cong:12,tua:400,dich:-100},
    {ten:"Trái 67",trai:67,tua:380,dich:-90},
    {ten:"67 +10",trai:67,cong:10,tua:440,dich:-150},
    {ten:"67 +12",trai:67,cong:12,tua:440,dich:-150},
    {ten:"Trái 72",trai:72,tua:320,dich:-190},
    {ten:"72 +10",trai:72,cong:10,tua:380,dich:-250},
    {ten:"72 +12",trai:72,cong:12,tua:380,dich:-250},
    {ten:"Trái 76",trai:76,tua:260,dich:-280},
    {ten:"76 +10",trai:76,cong:10,tua:320,dich:-340},
    {ten:"76 +12",trai:76,cong:12,tua:320,dich:-340},
    {ten:"62 +16", trai:62, cong:16, nho:true, tua:440, dich:-100},
    {ten:"62 +20", trai:62, cong:20, nho:true, tua:540, dich:-140},
    {ten:"Trái 77 · riêng dòng SH",trai:77,sh:true,tua:420,dich:-240},
    {ten:"Trái 98 · riêng dòng SH",trai:98,sh:true,tua:120,dich:-600}] },
  baiMay: { ten: "Bài sử dụng", chon: [
    {ten:"Đi phố", baiMay:"pho"}, {ten:"Đi tour", baiMay:"tour", nhip:.95, duoi:.1},
    {ten:"Đường đua", baiMay:"dua", mo:1.12, dich:-160, bam:240, ga:1.18, nhip:1.02, duoi:-.12}] },
  ic: { ten: "IC", chon: [{ten:"Zin"},
    {ten:"Mở tua",tua:900,moTa:"Thêm 900 vòng trước khi cắt lửa."},
    {ten:"IC đua",tua:1500,mo:1.03,ga:1.15,moTa:"Mở tua tối đa, ga nhạy hơn."},
    {ten:"IC tiết kiệm",tua:-300,dich:-250,moTa:"Cắt lửa sớm, đỡ hao xăng."}] },
  gio: { ten: "Lọc gió", chon: [{ten:"Zin"},
    {ten:"Lọc thoáng",mo:1.03,ga:1.1,moTa:"Hút gió nhiều hơn, ga nhạy hơn chút."},
    {ten:"Họng ga lớn, bầu carbon",mo:1.09,dich:180,moTa:"Khỏe ở tua cao, ga đầu hơi lụt."}] },
  sen: { ten: "Nhông dĩa", tenGa: "Nồi, bi", chon: [{ten:"Zin"},
    {ten:"Bốc",dia:5,ti:1.12,moTa:"Đề pa nhanh, tốc tối đa giảm nhẹ."},
    {ten:"Bốc mạnh",dia:9,ti:1.22,moTa:"Vọt nhất, tốc tối đa thấp."},
    {ten:"Leo đèo",nhong:-1,dia:4,ti:1.3,moTa:"Số rất ngắn, leo dốc khỏe."},
    {ten:"Chạy dài",nhong:1,dia:-3,ti:.88,moTa:"Tốc tối đa cao, đề pa chậm."}] },
  po: { ten: "Pô", chon: [
    { ten: "Zin" }, { ten: "Titan", mo: 1.04, loc: 900, to: 1.5 }, { ten: "Carbon", mo: 1.04, loc: 650, to: 1.35 }, { ten: "Inox móc", mo: 1.03, loc: 1100, to: 1.6 },
    { ten: "Ngắn GP", mo: 1.05, loc: 1500, to: 1.8, formant:940 }, { ten: "Hai ống", mo: 1.05, loc: 800, to: 1.55 }, { ten: "Ống thẳng", mo: 1.06, loc: 2200, to: 2, formant:1050 },
    { ten: "ORBR", mo: 1.05, loc: 1740, to: 1.7, formant:875, congAm:1.1, xung:1.9, amPhu:.44 },
    { ten: "4 Road", mo: 1.035, loc: 500, to: 1.42, formant:290, congAm:.95, xung:2.03, amPhu:.9 },
    { ten: "Tour êm", mo: 1.025, loc: 410, to: .86, formant:220, congAm:.68, amPhu:.8 },
    {ten:"Lon dài 2 vách",mo:1.018,loc:-50,to:.74,formant:205,congAm:.6,xung:2.5,amPhu:.96,moTa:"Tiếng trầm, nặng ở tua thấp."},
    {ten:"Megaphone",mo:1.04,loc:1820,to:1.54,formant:945,congAm:1.35,xung:1.6,amPhu:.31,moTa:"Âm mở, cạnh rõ ở dải giữa."},
    {ten:"Canh bầu 2T",mo:1.04,loc:1270,to:1.52,formant:690,congAm:1.46,xung:1.36,amPhu:.24,haiThi:true,moTa:"Chỉ dành cho xe 2 thì; âm mỏng và bén."},
    {ten:"Lon ngắn tiêu âm",mo:1.028,loc:940,to:1.11,formant:510,congAm:.87,xung:2.22,amPhu:.62,moTa:"Tua giữa rõ nhưng giảm phần gắt."},
    {ten:"Slip-on titan · mô phỏng kiểu Akrapovič",cho:"to",mo:1.045,loc:1180,to:1.38,formant:640,congAm:1.02,xung:1.95,amPhu:.55,moTa:"Âm khàn đầy, gắt dần khi lên tua."},
    {ten:"Lon tam giác · mô phỏng kiểu SC Project",cho:"to",mo:1.05,loc:1650,to:1.72,formant:820,congAm:1.22,xung:1.7,amPhu:.4,moTa:"Rất to, âm đanh kiểu xe đua."},
    {ten:"Lon tròn carbon · mô phỏng kiểu Yoshimura",mo:1.04,loc:1000,to:1.45,formant:560,congAm:1.0,xung:2.1,amPhu:.6,moTa:"Âm tròn, ổn định ở dải giữa."},
    {ten:"Full system cổ inox",cho:"lon",mo:1.07,loc:1400,to:1.65,formant:720,congAm:1.15,xung:1.85,amPhu:.5,moTa:"Thay cả cổ pô: lên công suất rõ nhất, tiếng lớn."},
    {ten:"Pô xe ga lon ngắn",cho:"ga",mo:1.03,loc:760,to:1.25,formant:430,congAm:.9,xung:2.3,amPhu:.7,moTa:"Tiếng bùm bụp tua thấp kiểu xe ga độ phố."}] },
  vo: { ten: "Lốp", chon: [
    {ten:"Zin",lop:"zin",moTa:"Cân bằng, nóng nhanh vừa phải."},
    {ten:"Bám đường · Sport",lop:"sport",bamDuong:1.06,moTa:"Bám tốt trên khô; cần ấm lốp, kém lốp tour trên ướt."},
    {ten:"Lốp đua · Slick",lop:"slick",bamDuong:1.10,moTa:"Khô và nóng mới phát huy; rất dễ mất bám khi lạnh hoặc ướt."},
    {ten:"Tour ướt",lop:"touring",moTa:"Bám sớm, ưu tiên đường ướt; không mạnh bằng slick đã nóng trên đường khô."}
  ] },
  boThang:{ten:"Bố thắng",chon:[
    {ten:"Zin",boThang:"zin"},
    {ten:"Zinpad mô phỏng",boThang:"zinpad",moTa:"Ăn ngay khi nguội; khác về lực ban đầu và nhiệt, không tự thêm ABS."},
    {ten:"Bố thể thao",boThang:"sport",moTa:"Lực phanh lên đều khi đã ấm."},
    {ten:"Bố đua chịu nhiệt",boThang:"racing",moTa:"Ăn ít lúc nguội nhưng giữ lực tốt khi phanh liên tiếp."}
  ]},
  phanh: { ten: "Phanh", chon: [{ten:"Zin"},
    {ten:"Đĩa lớn",phanh:1.2,moTa:"Phanh ăn hơn 20%."},
    {ten:"Heo 4 pít-tông, dây dầu bện",phanh:1.45,moTa:"Phanh ăn hơn 45%."},
    {ten:"Đĩa đôi, heo 6 pít-tông",phanh:1.7,moTa:"Phanh ăn hơn 70%, bóp gắt dễ bó bánh."}] },
  camMay: { ten:"Trục cam", chon:[{ten:"Zin"},
    {ten:"Cam đề pa",mo:1.08,dich:-400,moTa:"Khỏe tua thấp, ra đèn xanh nhanh."},
    {ten:"Cam tua cao",mo:1.1,dich:550,tua:700,moTa:"Hụt ở tua thấp, mạnh ở tua cao."},
    {ten:"Cam đua",mo:1.15,dich:800,tua:1000,moTa:"Chỉ mạnh khi giữ tua rất cao."}] },
  xang: { ten:"Phun xăng", chon:[{ten:"Zin"},
    {ten:"Phản hồi nhanh",ga:1.6,moTa:"Vặn ga là máy lên ngay."},
    {ten:"Bản đua",ga:2,mo:1.06,moTa:"Ga nhạy nhất, mạnh thêm chút."}] },
  con: { ten:"Ly hợp", tenGa:"Lò xo nồi", chon:[{ten:"Zin"},{ten:"Thể thao",tay:true,bam:450,doi:.72,moTa:"Vào số nhanh, nhả côn ở tua cao hơn."},{ten:"Đường đua",tay:true,bam:950,doi:.45,moTa:"Đề pa gắt, sang số chớp nhoáng."},
    {ten:"Nồi trượt (slipper)",tay:true,doi:.7,ghi:.35,moTa:"Về số gấp không ghì giật bánh sau, trôi xe êm khi vào cua."},
    {ten:"Nồi 6 lá bố",tay:true,bam:300,vot:1.1,moTa:"Bám chắc, đề pa khỏe, chịu máy độ."},
    {ten:"Bố ba càng bám",ho:true,bam:500,vot:1.04,moTa:"Nồi bắt dứt khoát, vọt hơn."},
    {ten:"Bi nồi nhẹ",ho:true,bam:800,vot:1.12,nhip:1.05,moTa:"Bốc ga đầu, hụt ga đuôi."},
    {ten:"Bi nồi nặng",ho:true,bam:-300,nhip:.94,ghi:.8,moTa:"Đi êm, máy thấp tua, ga đuôi dài hơn."},
    {ten:"Lò xo nồi 1500 vòng",ho:true,bam:600,vot:1.06,moTa:"Nồi bắt muộn hơn ở tua cao, ra đèn xanh bốc."},
    {ten:"Chuông nồi nhẹ có rãnh",ho:true,bam:200,vot:1.05,nhip:1.02,moTa:"Nồi nhả nhanh, tản nhiệt tốt, ít trượt khi chở nặng."},
    {ten:"Lò xo puly cứng",ho:true,nhip:1.04,ghi:.9,moTa:"Giữ tua cao lâu hơn khi vặn hết ga, đi êm hơi hao xăng."}] },
  nhe: { ten:"Giảm trọng lượng", chon:[{ten:"Zin"},
    {ten:"Hợp kim",kg:.95,moTa:"Nhẹ hơn 5%."},{ten:"Carbon",kg:.90,moTa:"Nhẹ hơn 10%."},{ten:"Titan và carbon",kg:.85,moTa:"Nhẹ hơn 15%."}] },
  gioCan: { ten:"Khí động học", chon:[{ten:"Zin"},
    {ten:"Kính đua",can:.89,moTa:"Cản gió ít hơn khi núp."},{ten:"Dàn áo kín",can:.84,moTa:"Cản gió ít nhất, tốc tối đa cao nhất."}] },
  mam: { ten: "Mâm", chon: [{ ten: "Zin" }, { ten: "Vàng", mau: "#d9a531" }, { ten: "Đỏ", mau: "#d3202a" }, { ten: "Trắng", mau: "#f0f0ee" }, { ten: "Xanh", mau: "#2a7de0" },
    {ten:"Đồng",mau:"#b3743c"},{ten:"Tím",mau:"#7a3fe0"},{ten:"Xanh lá",mau:"#2fbf4a"},{ten:"Đen bóng",mau:"#121417"}] },
  phuoc: { ten: "Phuộc", chon: [{ ten: "Zin" }, { ten: "Bình dầu vàng", mau: "#f0c419" }, { ten: "Đỏ", mau: "#d3202a" }, { ten: "Xanh", mau: "#2a7de0" }, {ten:"Đen mờ",mau:"#282b2e"}, {ten:"Đồng",mau:"#c78449"},
    {ten:"Bạc",mau:"#cfd4d8"},{ten:"Tím",mau:"#7a3fe0"}] },
  canh: { ten:"Kiểu vành", chon:[{ten:"Zin"},{ten:"3 chấu",so:3},{ten:"6 chấu",so:6},{ten:"10 chấu",so:10},
    {ten:"5 chấu",so:5},{ten:"8 chấu",so:8}] },
  vien: { ten:"Viền mâm", chon:[{ten:"Trơn"},{ten:"Đỏ",mau:"#ff2424"},{ten:"Vàng",mau:"#ffc000"},{ten:"Băng",mau:"#70eaff"},
    {ten:"Xanh lá",mau:"#46ff5a"},{ten:"Hồng",mau:"#ff5fb0"}] },
  heo: { ten:"Heo dầu", chon:[{ten:"Zin"},{ten:"Đỏ",mau:"#ef1c10"},{ten:"Vàng",mau:"#fabe2a"},{ten:"Xanh",mau:"#1154ef"},
    {ten:"Đen",mau:"#1a1c1f"},{ten:"Tím",mau:"#7a3fe0"}] },
  tem: { ten:"Tem thân xe", chon:[{ten:"Trơn"},{ten:"Bạc",mau:"#ececec"},{ten:"Đen",mau:"#121316"},{ten:"Cam",mau:"#ff5b07"},{ten:"Lục",mau:"#90ff24"},
    {ten:"Đỏ",mau:"#e01822"},{ten:"Xanh dương",mau:"#1e6bff"},{ten:"Vàng",mau:"#ffc81e"}] },
  yen: { ten:"Da yên", chon:[{ten:"Đen"},{ten:"Da bò",mau:"#924924"},{ten:"Đỏ đô",mau:"#76111c"},{ten:"Kem",mau:"#e0c59e"},
    {ten:"Xám",mau:"#6b7076"},{ten:"Xanh navy",mau:"#1d2c52"}] },
  gu: { ten:"Gù tay lái", chon:[{ten:"Zin"},{ten:"Titan",mau:"#536dff"},{ten:"Đồng",mau:"#d79745"},{ten:"Đỏ",mau:"#e51111"},
    {ten:"Vàng",mau:"#e6b422"},{ten:"Đen",mau:"#17191c"}] },
  non: { ten:"Mũ bảo hiểm · Nón Sơn (gara mô phỏng)", chon:[{ten:"Theo xe"},{ten:"Trắng",mau:"#efefef"},{ten:"Đen",mau:"#16181c"},{ten:"Vàng",mau:"#ffbe00"},{ten:"Đỏ rượu",mau:"#871c3d"},{ten:"Xanh rêu",mau:"#527664"},{ten:"Cam đua",mau:"#fb5a20"}] },
  ao: { ten:"Áo giáp", chon:[{ten:"Đen"},{ten:"Trắng",mau:"#dedfdf"},{ten:"Đỏ",mau:"#cb1818"},{ten:"Xanh",mau:"#224daa"},
    {ten:"Cam",mau:"#f0641e"},{ten:"Xanh rêu",mau:"#4d6b4a"}] },
  kinh: { ten:"Kính mũ", chon:[{ten:"Khói"},{ten:"Vàng",mau:"#d99a35"},{ten:"Xanh",mau:"#237daa"},
    {ten:"Đỏ",mau:"#b3282d"},{ten:"Tím",mau:"#6b3fb0"}] },
  guong: { ten: "Gương", chon: [{ ten: "Zin" }, { ten: "Gù" }, { ten: "Tháo" }] },
  // xa, rong, sang: tầm, độ tỏa, độ sáng; w: công suất, đèn càng mạnh càng hao ắc quy.
  den: { ten: "Chóa đèn zin", chon: [
    {ten:"Vàng zin",mau:"#ffe7b5",xa:1,rong:1,sang:1,w:25},
    {ten:"LED trắng",mau:"#ffffff",xa:1.1,rong:1.04,sang:1.25,w:18,kieu:"led"},
    {ten:"Xanh",mau:"#9fd0ff",xa:.96,rong:1,sang:1.05,w:27},
    {ten:"Tím",mau:"#d6a6ff",xa:.92,rong:1,sang:.94,w:26},
    {ten:"Sương mù vàng",mau:"#ffdc78",xa:.85,rong:1.48,sang:1.2,w:30,kieu:"suong"},
    {ten:"Tour tỏa rộng",mau:"#fff0c8",xa:1.19,rong:1.35,sang:1.35,w:32,kieu:"tour"}
  ] },
  bi: { ten: "Đèn bi cầu (thay chóa zin)", chon: [
    {ten:"Không lắp"},
    {ten:"Bi cầu trắng",mau:"#f2f7ff",xa:1.4,rong:.95,sang:1.6,w:35,kieu:"bi",moTa:"35 W · sáng trắng, gom vừa."},
    {ten:"Bi cầu vàng",mau:"#ffda93",xa:1.3,rong:1.05,sang:1.5,w:35,kieu:"bi",moTa:"35 W · vàng, dễ nhìn khi mưa."},
    {ten:"Bi cầu đôi",mau:"#f9fbff",xa:1.45,rong:1.2,sang:1.85,w:45,kieu:"doi",moTa:"45 W · hai bi, tỏa đều."},
    {ten:"Kenzo S400 · mô phỏng",mau:"#fff4dc",xa:1.6,rong:1.4,sang:2.2,w:45,kieu:"bi",moTa:"45 W · siêu sáng, tỏa rộng cả hai lề."},
    {ten:"Kenzo S500 Pro V2 · mô phỏng",mau:"#f3f8ff",xa:2,rong:1.18,sang:2.7,w:55,kieu:"bi",moTa:"55 W · siêu sáng, cân bằng gần và xa."},
    {ten:"Kenzo S600 Pro V3 · mô phỏng",mau:"#eaf4ff",xa:2.6,rong:1,sang:3.3,w:65,kieu:"doi",moTa:"65 W · sáng nhất, chiếu xa nhất."}
  ] },
  troSang: { ten: "Đèn trợ sáng (bật riêng, phím T)", chon: [
    {ten:"Không lắp"},
    {ten:"Trợ sáng gom",mau:"#e6f1ff",xa:1.7,rong:.7,sang:1.2,w:20,moTa:"20 W · một luồng hẹp, chiếu xa."},
    {ten:"Trợ sáng tỏa",mau:"#ffffff",xa:1,rong:1.7,sang:1.2,w:25,moTa:"25 W · soi rộng hai bên lề."},
    {ten:"Trợ sáng vàng",mau:"#ffcf5e",xa:1.1,rong:1.4,sang:1.1,w:25,moTa:"25 W · vàng, hợp sương và mưa."},
    {ten:"Trợ sáng bi mini",mau:"#f4f8ff",xa:1.8,rong:1.05,sang:1.8,w:40,moTa:"40 W · hai bi nhỏ, vừa xa vừa rộng."},
    {ten:"Kenzo trợ sáng · mô phỏng",mau:"#eef6ff",xa:2.5,rong:1.15,sang:2.8,w:60,moTa:"60 W · siêu sáng, nên lắp ắc quy lớn."}
  ] },
  dongHo: { ten: "Đồng hồ", chon: [
    {ten:"Theo xe",moTa:"Mặt đồng hồ zin của đời xe."},
    {ten:"Đồng hồ kim độ",kieu:"kim",moTa:"Kim cơ kiểu xe số đời cũ, nhìn nhanh tốc độ."},
    {ten:"LCD độ · mô phỏng kiểu Koso",kieu:"lcd",moTa:"Vạch tua, số to, báo xăng 6 nấc."},
    {ten:"Đồng hồ xe ga tròn",kieu:"tron",moTa:"Vòng kim tốc độ cộng màn LCD."},
    {ten:"TFT màu",kieu:"tft",moTa:"Màn màu đủ thông số."},
    {ten:"TFT đua",kieu:"dua",moTa:"Vạch tua cong, đèn chớp báo sang số."},
  ] },
  binh: { ten: "Bình xăng", chon: [
    {ten:"Zin"},
    {ten:"Bình độ +1,5 L",binh:1.5,moTa:"Đi xa hơn, xe nặng thêm chút khi đầy."},
    {ten:"Bình đua +3 L",binh:3,moTa:"Đủ cho chặng dài không ghé cây xăng."},
  ] },
  acQuy: { ten: "Ắc quy", chon: [
    {ten:"Zin"},
    {ten:"5 Ah",ah:5,moTa:"Đèn mạnh được lâu hơn zin một chút."},
    {ten:"7 Ah",ah:7,moTa:"Đủ cho bi cầu đi phố."},
    {ten:"9 Ah",ah:9,moTa:"Đủ cho bi cầu kèm trợ sáng nhỏ."},
    {ten:"12 Ah",ah:12,moTa:"Chịu đèn mạnh rất lâu."},
    {ten:"Lithium 20 Ah",ah:20,moTa:"Siêu lâu, hợp Kenzo kèm trợ sáng 60 W."}
  ] },
  gam: { ten: "Đèn gầm", chon: [{ ten: "Không" }, { ten: "Xanh", mau: "#1c7dff" }, { ten: "Đỏ", mau: "#ff2030" }, { ten: "Tím", mau: "#b02cff" }, { ten: "Lục", mau: "#22ff70" }, { ten: "Đổi màu", mau: "#ffffff", doi: true },
    {ten:"Vàng",mau:"#ffc21c"},{ten:"Trắng",mau:"#f4f8ff"},{ten:"Hồng",mau:"#ff4fa3"}] },
};

const G = 9.81, NGUOI = 60;
// Đường kính trái (pít-tông) zin, mm. Số gần đúng; xe không có ở đây thì không thay trái được.
const TRAI_ZIN = { wave:50, blade:50, rsx:50, dream:50, sirius:51, future:52.4, jupiter:52.4, vision:50, scoopy:50, lead:52.4, grande:52.4, va125:52.4, ab125:52.4, va160:60, ab160:60, pcx:60, nvx:58, lexi:58, vespa:58,
  sh125:53.5, sh160:60, sh350:77, winner:57.3, cbr150:57.3, exciter:58, r15:58, r15m:58, ex150:57, raider:62, raiderBlade:62, satria:62, yaz:54, xipo:54, rx135:58, nsr150:59 };
function hopLeDo(loai, k, i) {
  const m = DO[k]?.chon[i], lon = XE_MAY_LON.has(loai);
  if (m?.trai) return m.trai > (TRAI_ZIN[loai] ?? Infinity) && (m.sh ? XE[loai].dang === "sh" : !lon);
  if (m?.tay && XE[loai].cvt || m?.ho && !XE[loai].cvt) return false; // nồi xe số và nồi xe ga khác nhau
  // Pô theo loại xe: full system chỉ PKL; slip-on lớn cho côn tay/PKL; lon xe ga chỉ xe ga.
  if (m?.cho === "lon" && !lon || m?.cho === "to" && !lon && !XE[loai].con || m?.cho === "ga" && !XE[loai].cvt) return false;
  if (m?.ah && lon && m.ah < 9) return false; // xe lớn zin đã 8 Ah
  return !!m && (!m.haiThi || XE[loai]?.thi===2) && (k !== "long" || ((!m.nho || !lon) && (m.cong || 0) <= (lon ? 12 : 20)));
}
// Ráp xe với đồ độ. do_: { may: 0, ic: 0, sen: 0, po: 0 } là số thứ tự món đã chọn.
function rapXe(loai, do_ = {}) {
  const goc = XE[loai], daChon = Object.fromEntries(Object.entries(DO).map(([k,v]) => [k, v.chon[hopLeDo(loai,k,do_[k]) ? do_[k] : 0]])), mon = Object.values(daChon);
  const cong = k => mon.reduce((t, m) => t + (m[k] || 0), 0);
  const xe = { ...goc, loai, mo: goc.mo * mon.reduce((t, m) => t * (m.mo || 1), 1) * ((daChon.long.trai / TRAI_ZIN[loai]) ** 2 || 1) * (1 + (daChon.long.cong || 0) / ((TRAI_ZIN[loai] || 55) * 1.1)), cat: goc.cat + cong("tua"), po: do_.po || 0 };
  const nhan = k => mon.reduce((t, m) => t * (m[k] || 1), 1);
  xe.phanh = nhan("phanh"); xe.bamDuong = nhan("bamDuong");
  if (daChon.bi.sang) daChon.den = daChon.bi; // bi cầu thay chóa zin
  xe.mon = daChon;
  xe.lonMay = XE_MAY_LON.has(loai); xe.binh = (xe.lonMay ? 14 : xe.cvt ? 5.5 : 4.2) + (daChon.binh.binh || 0); xe.kieuDongHo = daChon.dongHo.kieu; xe.ah = daChon.acQuy.ah || (xe.lonMay ? 8 : 3.5); xe.maxLong = xe.lonMay ? 12 : 20;
  xe.baiMay = daChon.baiMay.baiMay;
  const day = cong("tua") * .6;
  xe.moTua = goc.moTua + day + cong("dich");
  xe.csTua += day + cong("dich");
  xe.nang *= nhan("kg");
  xe.gio *= nhan("can");
  xe.bam += cong("bam");
  xe.duoi = cong("duoi");
  xe.doi = nhan("doi"); xe.ghi = nhan("ghi"); xe.slipper = XE_CHONG_TRUOT.has(loai) || !!xe.eClutch || xe.ghi < .5; xe.vot = nhan("vot");
  xe.ga = nhan("ga");
  // Độ cong đường mô-men, suy từ công suất cực đại.
  xe.cong = (1 - goc.cs / (goc.csTua * Math.PI / 30) / goc.mo) / ((goc.csTua - goc.moTua) / goc.moTua) ** 2;
  xe.khoi = xe.nang + NGUOI;
  if (goc.cvt) { // xe ga không có số: bố tự đổi tỉ số, chỉ giới hạn hai đầu
    xe.cvt = goc.cvt.map(t => t * nhan("ti") * nhan("nhip"));
    xe.ti = [xe.cvt[1]]; xe.hop = [1];
    return xe;
  }
  const cuoi = goc.soCap * (goc.sen[1] + cong("dia")) / (goc.sen[0] + cong("nhong")) * nhan("nhip");
  xe.ti = goc.so.map(s => s * cuoi);
  // Thứ tự đạp số thật: xe số N-1-2-3-4, xe côn tay 1-N-2-3-4-5-6.
  xe.hop = goc.con ? [1, 0, 2, 3, 4, 5, 6].slice(0,xe.ti.length+1) : [0, 1, 2, 3, 4];
  return xe;
}
const vTheoTua = (xe, so, tua) => tua / xe.ti[so - 1] * Math.PI / 30 * xe.banh; // m/s
const tocToiDa = xe => xe.ti.map((_, i) => vTheoTua(xe, i + 1, xe.cat) * 3.6);   // km/h từng số
const moMen = (xe, tua) => {
  const lech = (tua - xe.moTua) / xe.moTua;
  const dayHaiThi = xe.thi === 2 ? .66 + .34 / (1 + Math.exp(-15 * (tua / xe.moTua - .69))) : 1;
  return Math.max(.25, 1 - (lech < 0 ? Math.min(xe.cong,.9) : xe.cong)*lech*lech)*xe.mo*dayHaiThi*(1 + (xe.duoi||0)*Math.max(0, Math.min(1, (tua/xe.cat - .6)/.3)));
};

const taoTrangThai = xe => ({ v: 0, vt: xe.cvt ? 0 : xe.hop.indexOf(0), so: xe.cvt ? 1 : 0, tua: 1500, doi: 0, ga: 0, goc: 0, vGoc: 0, keoLuc: 0, a: 0, dePa: 0, tuaDePa: 0, nhiet: 0, lup: 0, clutch:0, tat:false, tre:0 });

// Đạp số: huong 1 lên, -1 về. Xe đang chạy thì bỏ qua N như khi đạp dứt khoát.
function dapSo(s, xe, huong, kieu) {
  let vt = s.vt + huong;
  if (xe.hop[vt] === 0 && s.v > 1) vt += huong;
  if (s.doi > 0 || vt < 0 || vt >= xe.hop.length) return false;
  const tuN = s.so === 0 && xe.hop[vt] === 1 && s.v < 3;
  if (tuN && s.tua > xe.bam) {
    s.tuaDePa = s.tua;
    s.dePa = Math.min(.98, .46 + .42 * s.tua / xe.cat);
  }
  s.vt = vt; s.so = xe.hop[vt]; s.doi = (tuN ? .055 : kieu==="quick" ? .047 : kieu==="eclutch" ? .066 : xe.con ? .14 : .2) * xe.doi;
  return true;
}

// Một bước vật lý. vao: { ga 0-1, phanh 0-1, keo bool, can: lực cản thêm khi chạy lên lề }.
function tienXe(s, xe, vao, dt) {
  s.doi = Math.max(0, s.doi - dt);
  s.ga += ((vao.ga || 0) - s.ga) * Math.min(1, dt * 14 * xe.ga);
  const r = xe.banh, m = xe.khoi, dapGa = s.ga;
  const lyHop=Math.max(0,Math.min(1,vao.lyHop??0)), noiLuc=1-lyHop;
  const tuaTuDo=vao.tuaTuDo??s.ga;
  const dua = xe.baiMay === "dua", tour = xe.baiMay === "tour";
  // Tải máy tích lũy theo thời gian; cấu hình đua máy lớn có giới hạn nhiệt ẩn.
  const taiNang = s.so > 0 && s.v > 22 && s.tua > xe.cat * .7 ? dapGa ** 2 : 0;
  s.nhiet = Math.max(0, Math.min(1.6, s.nhiet + dt * (taiNang * (dua && xe.lonMay ? .044 : tour ? .013 : .022) - (1 - taiNang) * (tour ? .045 : .024))));
  if (dua && xe.lonMay && s.nhiet > 1.12 && !vao.doThu) s.lup = Math.max(s.lup, .9);
  else s.lup = Math.max(0, s.lup - dt);
  // Bố xe ga giữ máy quanh tua mạnh nhất cho tới khi hết tầm đổi tỉ số.
  const ti = !s.so || s.doi || noiLuc<.02 || s.tat ? 0 : xe.cvt ? Math.min(xe.cvt[0], Math.max(xe.cvt[1], (1500 + s.ga * (xe.csTua - 1500)) / Math.max(.1, s.v / r * 30 / Math.PI))) : xe.ti[s.so - 1];
  const tuaBanh = s.v / r * 30 / Math.PI * ti;
  let luc = 0;
  if (ti) {
    // Dưới tua bám thì côn còn trượt: máy quay nhanh hơn bánh. Côn tay nhả ở tua cao hơn.
    const cvtDe = xe.cvt && s.v < 9 ? s.ga * (1 - s.v / 9) : 0;
    const conDe = s.so === 1 ? s.dePa * Math.max(.55, Math.min(1, s.ga * 2.7)) : 0, day = Math.max(s.ga, conDe);
    const dich = Math.max(tuaBanh, 1500 + s.ga * (xe.bam - 1500), conDe * s.tuaDePa, xe.bam + cvtDe * (xe.moTua - xe.bam) * .55);
    const mayQuay=dich*noiLuc+(1500+tuaTuDo*(xe.cat-1500))*lyHop;
    s.tua += (mayQuay - s.tua) * Math.min(1, dt * (conDe > .05 ? 5 : 22)); // vừa thả côn: tua tụt từ từ theo đà, không rơi ngay
    const cat = tuaBanh >= xe.cat;
    luc = (cat ? 0 : day * moMen(xe, dich)) * ti * .88 / r;
    luc *= (1 + .23 * conDe + .13 * cvtDe + (dua ? .15 : tour ? -.065 : 0) * Math.max(0, 1 - s.v / 12)) * (s.lup > 0 ? .42 : 1);
    luc *= 1 + (xe.vot - 1) * Math.max(0, 1 - s.v / 14);
    s.dePa = Math.max(0, s.dePa - dt * 1.32);
    // Nhả ga thì máy ghì. Về số sớm quá, máy bị kéo quá tua thì ghì rất gắt.
    luc -= (1 - day) * (xe.cvt ? .17 : .28) * xe.ghi * xe.mo * Math.min(1, tuaBanh / xe.cat) * ti / r;
    luc -= Math.max(0, tuaBanh / xe.cat - 1.01) * 9 * xe.ghi * xe.mo * ti / r;
    luc*=noiLuc;
  } else s.tua += ((s.tat ? 0 : 1500 + tuaTuDo * (xe.cat + 150 - 1500)) - s.tua) * Math.min(1, dt * (s.tat?13:7));
  if (s.tua > xe.cat) s.tua = xe.cat - Math.random() * 350; // IC cắt lửa

  const boc = s.goc > .02;
  luc = Math.max(-.55 * m * G, Math.min(luc, .95 * m * G));
  const can = .6 * xe.gio * (vao.nup ? .8 : 1) * s.v * s.v + // núp gió: cản gió giảm 20%
    .018 * m * G + (vao.can || 0) * m;
  const phanh = Number.isFinite(vao.ham) ? vao.ham*m*(boc?.59:1) : (vao.phanh || 0) * (boc ? 4.5 : 7.4) * xe.phanh * m;
  const doc = Math.max(-.28, Math.min(.28, vao.doc || 0));
  const lucDoc = m * G * doc;
  const aMay = (luc - phanh) / m;
  s.a = (luc - lucDoc - (s.v > .05 ? can + phanh : Math.max(0, Math.min(luc - lucDoc, can + phanh)))) / (m * (1 + .0016 * ti * ti / 8));
  s.v = Math.max(0, s.v + s.a * dt);

  // Bốc đầu: mô-men quanh chỗ bánh sau chạm đất. Kéo tay lái và dồn người ra sau thì trọng tâm lùi lại.
  s.keoLuc = vao.keo ? Math.min(1, s.keoLuc + dt * 5) : Math.max(-1, s.keoLuc - dt * 7);
  const mayDo = Math.max(0, Math.min(1, (xe.mo / XE[xe.loai].mo - 1.16) * 1.25));
  const bung = s.so === 1 && !s.tat && noiLuc>.25 ? Math.max(s.dePa, (xe.cvt ? .65 : .75) * s.ga * Math.max(0, 1 - s.v / 13)) : 0;
  // Số cao lực yếu: kéo tay lái cũng không nhấc nổi bánh trước.
  const keoNoi = xe.cvt || s.so < 4 ? Math.max(0, Math.min(1, (luc / m / G - .2) / .12)) : 0;
  const b = xe.sau + (vao.ghi ? .32 : 0) - (s.keoLuc > 0 ? .19 * keoNoi : s.goc ? .36 : 0) * s.keoLuc - mayDo * bung * .21, L2 = b * b + xe.cao * xe.cao, phi = Math.atan2(xe.cao, b) + s.goc;
  const giat = vao.keo && s.goc < .35 && s.ga > .5 && s.v > 1 ? 5 * s.keoLuc * keoNoi : 0;
  const gia = (Math.sqrt(L2) * ((aMay + giat + mayDo * bung * (dua ? 7.6 : 5.4)) * Math.sin(phi) - G * Math.cos(phi)) - 3.5 * s.vGoc) / (L2 + .2);
  s.vGoc = s.goc <= 0 && gia < 0 ? 0 : s.vGoc + gia * dt;
  s.goc += s.vGoc * dt;
  if (s.goc <= 0) { s.goc = 0; s.vGoc = Math.max(0, s.vGoc); }
  return s.goc > 1.35 ? "lat" : "";
}

// Ắc quy, pin từ 0 tới 1. Đèn hao hơn máy sạc thì cạn dần; ắc quy yếu thì đèn tự mờ, hao ít lại.
const doSangDien = pin => Math.min(1, .3 + pin * 2.8);
function buocDien(pin, xe, { pha, tro, no, tua }, dt) {
  const tai = 8 + (xe.mon.den.w * (pha ? 1.35 : 1) + (tro ? xe.mon.troSang.w || 0 : 0)) * doSangDien(pin);
  const sac = no ? (xe.lonMay ? 90 : 48) * Math.min(1, .75 + tua / xe.csTua * .4) : 0;
  return Math.max(0, Math.min(1, pin + (sac - tai) * 8 * dt / (xe.ah * 12 * 3600))); // nhanh gấp 8 lần ngoài đời
}

// Đo xe bằng chính vật lý của game: tốc độ hết ga (km/h), 0-60 và 0-100 (giây, 0 là không tới).
function doXe(xe) {
  const s = taoTrangThai(xe), dt = 1 / 60, r = { max: 0, t60: 0, t100: 0 };
  for (let t = 0; t < 70; t += dt) { tuSo(s, xe); tienXe(s, xe, { ga: 1, doThu: true }, dt); s.goc = s.vGoc = 0; const v = s.v * 3.6; if (!r.t60 && v >= 60) r.t60 = t; if (!r.t100 && v >= 100) r.t100 = t; r.max = Math.max(r.max, v); }
  return r;
}

// Máy chạy: tự đạp số cho đối thủ.
function tuSo(s, xe) {
  if (s.doi || xe.cvt) return;
  if (!s.so) return void dapSo(s, xe, xe.con ? -1 : 1);
  const tua = s.v / xe.banh * 30 / Math.PI * xe.ti[s.so - 1];
  const moc = xe.thi===2?Math.min(xe.cat*.965,xe.csTua*1.07):xe.cat*.965;
  if (tua > moc && s.so < xe.ti.length) dapSo(s, xe, 1);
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
    const xe = rapXe(k), r = doXe(xe), f = doXe(rapXe(k, { may: 5, ic: 2, gio: 2, po: 6 }));
    console.log(xe.ten.padEnd(20), "từng số:", tocToiDa(xe).map(v => v.toFixed(0)).join(" "), "| 0-60:", r.t60.toFixed(1), "0-100:", r.t100.toFixed(1), "| hết ga:", r.max.toFixed(0), "độ full:", f.max.toFixed(0),
      "| bốc không kéo:", chay(xe, 1, 1.5).goc.toFixed(0), "kéo:", chay(xe, 1, 1.5, { ga: 1, keo: true }).goc.toFixed(0));
    assert(r.max > 80 && r.max < 340 && f.max > r.max, xe.ten);
  }
  assert(chay(wave, 1, 12).max < 30.6, "Wave zin số 1 phải dừng ở 30 km/h");
  assert(tocToiDa(rapXe("wave", { may: 5, ic: 2 }))[0] > 33, "độ máy thì số 1 chạy được hơn 30");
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
  // Máy đua ăn ga đầu, máy tour ăn ga đuôi.
  for (const k of ["wave", "exciter", "sh160", "cbr150"]) for (const [tour, dua] of [[{ baiMay: 1 }, { baiMay: 2 }], ...[3, 4, 5].map(m => [{ may: 2, baiMay: 1 }, { may: m, baiMay: 2 }])]) {
    const t = doXe(rapXe(k, tour)), d = doXe(rapXe(k, dua));
    assert(d.t60 < t.t60 && t.max > d.max, `${k} ${JSON.stringify(dua)}: đua ${d.t60.toFixed(1)} s ${d.max.toFixed(0)}, tour ${t.t60.toFixed(1)} s ${t.max.toFixed(0)}`);
  }
  // Kéo tay lái ở số cao, từ tốc độ thấp tới gần hết tua, đều không bốc được.
  for (const k in XE) { const x = rapXe(k); if (x.cvt || x.ti.length < 4) continue;
    for (const so of x.ti.map((_, i) => i + 1).slice(x.ti.length > 4 ? 4 : 3)) for (const phan of [.3, .6, .85]) {
      const q = taoTrangThai(x); q.so = so; q.vt = x.hop.indexOf(so); q.v = vTheoTua(x, so, x.cat) * phan; let cao = 0;
      for (let t = 0; t < 2; t += dt) { tienXe(q, x, { ga: 1, keo: true }, dt); cao = Math.max(cao, q.goc * 57.3); }
      assert(cao < 4, `${x.ten} số ${so} vẫn bốc ${cao.toFixed(0)} độ`);
    } }
  const long = t => DO.long.chon.findIndex(m => m.trai === t), coTrai = (k, t) => hopLeDo(k, "long", long(t));
  assert([60, 62, 65, 67, 72, 76].every((t, i, ds) => coTrai("wave", t) && (!i || rapXe("wave", { long: long(t) }).mo > rapXe("wave", { long: long(ds[i-1]) }).mo)), "trái càng lớn máy càng khỏe");
  assert(!coTrai("wave", 77) && !coTrai("wave", 98) && !coTrai("va160", 60) && !coTrai("v4", 76) && coTrai("sh125", 77) && coTrai("sh160", 98) && coTrai("sh350", 98) && !coTrai("sh350", 77), "77 và 98 chỉ cho SH");
  for (const k of ["wave", "sh125", "exciter"]) for (const t of [76, 98]) if (coTrai(k, t)) assert(doXe(rapXe(k, { long: long(t) })).t60 < doXe(rapXe(k)).t60, k + t);
  for (const [k, d] of Object.entries(DO)) if (k !== "guong") assert.equal(new Set(d.chon.map(({ ten, tenNho, moTa, ...m }) => JSON.stringify(m))).size, d.chon.length, "món trùng tác dụng: " + k);
  const can = (do_, loai = "wave") => { const x = rapXe(loai, do_); let p = 1, t = 0; while (p > .2 && t < 7200) { p = buocDien(p, x, { pha: true, tro: true, no: true, tua: 5000 }, 1); t++; } return t; };
  assert.equal(can({}), 7200, "đèn zin không làm cạn ắc quy");
  const lau = [0, 1, 2, 3, 4, 5].map(i => can({ bi: 6, troSang: 5, acQuy: i }));
  assert(lau.every((t, i) => !i || t > lau[i-1]) && lau[0] > 40 && lau[5] > 5 * lau[0]);
  console.log("đèn mạnh nhất tới lúc ắc quy yếu (giây):", lau.join(" "));
  console.log("xe.js ổn");
}
