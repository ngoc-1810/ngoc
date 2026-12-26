const $ = id => document.getElementById(id);
const giamDong = matchMedia("(prefers-reduced-motion: reduce)").matches;
const chonLua = { noi: Object.values(NOI).flat().find(n=>n.khu==="sai-gon"), xe: "wave", mau: 0, cuLy: 402, canh: "cao-toc", troi: "ngay", do: Object.fromEntries(Object.keys(DO).map(k => [k, 0])) };
const DO_ZIN = Object.fromEntries(Object.keys(DO).map(k => [k, 0]));
const DO_CHOI = ["canh","vien","heo","tem","yen","gu","ao","non","kinh","mam", "phuoc", "guong", "den", "gam", "vo", "phanh", "boThang", "bi", "troSang", "acQuy", "dongHo", "binh"]; // món chỉ để đẹp, còn lại là đồ máy
const phim = {}, kep = (v, a, b) => Math.max(a, Math.min(b, v)), goc = a => Math.atan2(Math.sin(a), Math.cos(a));
const taoThe = (the, thuocTinh) => Object.assign(document.createElement(the), thuocTinh);
let danPho, giaoThong, bongNang, chimPho, denHam, cuaNon;
const caoPho = (x,z,h,truoc) => pho?.caoTai?.(x,z,h,truoc) ?? 0;
const yXe = t => t.y ?? caoPho(t.x,t.z,t.huong);
let may2, nang, nangG, THREE, ve, canh, may, pho, troi, muiTen, bongMo, quangDen, chumDen, am;
let trangThai = "gara", toi, doiThu = [], gio = 0, demNguoc = 0;
// thap: khối trơn, auto: mức trung, tự hạ nét khi máy đuối, dep: mức cao. Chỉnh ở bảng cài đặt chung (../muc-hinh.js).
let doHoa, sieu;
const docMuc=()=>{doHoa={thap:"thap",trung:"auto",cao:"dep",cuc:"dep",sieu:"dep"}[MucHinh.muc];sieu=MucHinh.cuc;};
docMuc();
let coMau=true, tamMay="tb";
try{
  tamMay=localStorage.getItem("phoviet.tam-may")||"tb";
  coMau=localStorage.getItem("phoviet.mau-va")!=="tat";
}catch{}
MucHinh.hang($("hang-hinh"),{dangChoi:()=>trangThai!=="gara"||!!globalThis.phongDua?.dangChoi()});
$("hieu-ung-mau").checked=coMau;
$("tam-may").value=tamMay;
const moDung=()=>{if($("dung").open)return;nhanLaiPhim();$("dung").dataset.o=trangThai==="gara"?"gara":"dua";$("tua-dung").textContent=trangThai==="gara"||globalThis.phongDua?.dangChoi()?"Cài đặt":"Tạm dừng";$("tiep-tuc").textContent=trangThai==="gara"?"Xong":"Tiếp tục";$("dung").showModal();$("dung").scrollTop=0;};
$("cai-dat").onclick=$("tam-dung").onclick=moDung;
$("tiep-tuc").onclick=()=>$("dung").close();
$("dung").onclick=e=>{const k=e.target.dataset.goi;if(k){$("dung").close();$(k).click();}else if(e.target===$("dung"))$("dung").close();};
$("am-luong").value=Math.round(mucAm*100);
$("am-luong").oninput=e=>{mucAm=e.target.value/100;if(am)am.im=false;am?.tat(false);try{localStorage.setItem("phoviet.am",e.target.value);}catch{}};
$("tam-may").onchange=e=>{tamMay=e.target.value;try{localStorage.setItem("phoviet.tam-may",tamMay);}catch{}};
// Cỡ nút và bộ nút gọn: màn điện thoại nhỏ, nút che mất đường.
for (const [id, khoa, mac, ten] of [["co-nut", "phoviet.conut", "vua", "coNut"], ["bo-nut", "phoviet.bonut", "gon", "boNut"]]) {
  const o = $(id), dat = () => { document.body.dataset[ten] = o.value; try { localStorage.setItem(khoa, o.value); } catch {} };
  o.value = mac; try { o.value = localStorage.getItem(khoa) ?? mac; } catch {}
  o.onchange = dat; dat();
}
function capNhatLop() { // đổi cách lái giữa đường cũng phải hiện đúng nút
  document.body.dataset.lai = cheDoLai();
  document.body.classList.toggle("co-con", !!toi?.xe.con && cheDoLai() !== "auto");
}
$("hien-ma").checked=XE_MA.bat;
$("hien-ma").onchange=e=>{XE_MA.bat=e.target.checked;if(!XE_MA.bat)boMa();try{localStorage.setItem("phoviet.hien-ma",XE_MA.bat?"bat":"tat");}catch{}};
$("hieu-ung-mau").onchange=e=>{coMau=e.target.checked;try{localStorage.setItem("phoviet.mau-va",coMau?"bat":"tat");}catch{}}; // gara, dem (đếm ngược), dua, xong

// ---------- Gara ----------
function oChon(cha, ten, ds, dang, doi) {
  ds.forEach(([giaTri, chu, phu, mau], i) => {
    const l = taoThe("label"), o = taoThe("input", { type: "radio", name: ten, value: giaTri, checked: giaTri === dang });
    l.append(o, chu || "");
    if (phu) l.append(taoThe("small", { textContent: phu }));
    if (mau) { l.style.setProperty("--m", mau); o.ariaLabel = `Màu ${i + 1}`; }
    const mon = DO[ten] && ten + "-" + giaTri;
    if (ten === "xe" || (mon && KhoDo.gia("do", mon))) {
      const [loai, ma] = mon ? ["do", mon] : ["xe", giaTri];
      const g = taoThe("small", { className: "gia-xe" }), ve = () => { const co = KhoDo.co(loai, ma); g.hidden = co; g.textContent = co ? "" : "Khoá · " + KhoDo.chu(KhoDo.gia(loai, ma)); };
      l.append(g); ve();
      o.onchange = () => {
        if (KhoDo.co(loai, ma)) { ve(); return doi(giaTri); }
        const cu = document.querySelector(`[name="${ten}"][value="${mon ? chonLua.do[ten] : chonLua.xe}"]`); if (cu) cu.checked = true; // chưa mở thì về lại món đang chọn
        KhoDo.mua(loai, ma, mon ? DO[ten].ten.split(" · ")[0] + ": " + chu : chu, () => { ve(); o.checked = true; doi(giaTri); });
      };
    } else o.onchange = () => doi(giaTri);
    cha.append(l);
  });
}
function veMau() {
  $("chon-mau").querySelectorAll("label").forEach(l => l.remove());
  oChon($("chon-mau"), "mau", XE[chonLua.xe].mau.map((m, i) => [i, "", "", m]), chonLua.mau, i => { chonLua.mau = i; rap(); });
}
function nhomO(cha, ten, chu, ds, dang, doi) {
  const f = taoThe("fieldset");
  f.append(taoThe("legend", { textContent: chu }));
  cha.append(f);
  oChon(f, ten, ds, dang, doi);
  return f;
}
function veGara() {
  dieuKhienSan();
  oChon($("phan"), "phan", [["gara","Gara"],["su-nghiep","Sự nghiệp"],["xe","Kho xe"],["may","Độ máy"],["choi","Đồ chơi"],["ban-do","Đường đua"]], "gara", k => {
    $("gara").dataset.phan=k;
    $("cot").scrollTop=0;
    if(k==="xe") document.querySelector("[name=xe]:checked").scrollIntoView({block:"nearest"});
  });
  const noi = Object.values(NOI).flat();
  for (const [chu, ds] of Object.entries(NOI).reverse()) {
    const f = nhomO($("p-noi"), "noi", chu, ds.map(n => [noi.indexOf(n), n.ten, n.phu]), noi.indexOf(chonLua.noi), i => { if(globalThis.phongDua?.trongPhong()){document.querySelectorAll("[name=noi]").forEach(o=>o.checked=noi[+o.value]===chonLua.noi);phongDua.mo();return;} boChang(); chonLua.noi = noi[i]; doiKhu(); });
    if (ds[0].thang) nhomO(f, "cuLy", "Cự ly", [[402, "402 m"], [1000, "1.000 m"], [2000, "2.000 m"]], chonLua.cuLy, v => { chonLua.cuLy = v; if (chonLua.noi.thang) doiKhu(); });
    if (ds[0].thu) nhomO(f, "canh", "Cảnh hai bên", [["cao-toc", "Cao tốc"], ["bien", "Ven biển"], ["sa-mac", "Sa mạc"]], chonLua.canh, v => { boChang(); chonLua.canh = v; if (chonLua.noi.thu) doiKhu(); });
  }
  nhomO($("p-troi"), "troi", "Trời", [["ngay", "Buổi sáng", "Đông đúc"], ["chieu", "Chiều tối", "Không xe cộ"], ["dem", "Đêm khuya", "Không xe cộ"]], chonLua.troi, k => { boChang(); chonLua.troi = k; datTroi(); });
  const nhom = {};
  for (const [k, x] of Object.entries(XE)) (nhom[x.nhom] ??= []).push([k, x.ten, x.ghiChu]);
  for (const [chu, ds] of Object.entries(nhom)) nhomO($("p-xe"), "xe", chu, ds, chonLua.xe, doiXe);
  for (const [k, d] of Object.entries(DO)) nhomO($(DO_CHOI.includes(k) ? "p-choi" : "p-may"), k, d.ten, d.chon.map((m, i) => [i, m.ten]), chonLua.do[k], i => { chonLua.do[k] = i; if(["non","ao","kinh"].includes(k))hienNguoi(true); rap(); }).dataset.mon = k;
  veMau();
  veCaiDatLai();
  tangCuongGara();
  const matDuong=taoThe("label");matDuong.className="mo-phong-mat-duong";
  const uot=taoThe("input",{type:"checkbox",id:"mat-duong-uot",checked:chonLua.uot||false});
  try{uot.checked=chonLua.uot=localStorage.getItem("phoviet.duonguot")==="co"}catch{}
  uot.onchange=()=>{const v=uot.checked;boChang();uot.checked=chonLua.uot=v;try{localStorage.setItem("phoviet.duonguot",uot.checked?"co":"khong")}catch{}};
  matDuong.append(uot," Trời mưa, đường ướt (trơn hơn)");$("tuy-chon-hinh").append(matDuong);
  if (typeof locKhoXe === "function") locKhoXe();
  if (typeof capNhatDoMay === "function") capNhatDoMay();
}
function rap() {
  if (typeof capNhatDoMay === "function") capNhatDoMay();
  capNhatCaiDatLai();
  const xe = rapXe(chonLua.xe, chonLua.do), toc = tocToiDa(xe), r = doXe(xe);
  $("bang-so").replaceChildren(...toc.map((_, i) => taoThe("td", { textContent: `Số ${i + 1}` })));
  $("bang-toc").replaceChildren(...toc.map(v => taoThe("td", { textContent: Math.round(v) })));
  $("bang").hidden = !!xe.cvt;
  bangXe(xe,r);
  document.querySelector('[data-mon="con"] legend').textContent = xe.cvt ? DO.con.tenGa : DO.con.ten;
  document.querySelector('[data-mon="sen"] legend').textContent = xe.cvt ? DO.sen.tenGa : DO.sen.ten;
  for(const o of document.querySelectorAll('[data-mon] input')) {
    o.disabled=!hopLeDo(chonLua.xe,o.name,+o.value);
    o.closest("label").hidden=o.disabled;
  }
  if (!pho) return;
  const cu = toi;
  toi = taoTay(xe, xe.mau[chonLua.mau]);
  if (cu) boTay(cu);
  xepHang(toi, 0);
}

// ---------- Xe trong cảnh ----------
// Chùm đèn nhìn từ trên xuống: xe ở mép trái, đậm ở gần, loe dần và nhạt dần ra xa.
function taoChumDen() {
  const c = taoThe("canvas", { width: 256, height: 64 }), g = c.getContext("2d"), o = g.createImageData(256, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) {
    const u = x / 255, ngang = Math.abs(y - 31.5) / 32 / (.3 + .7 * Math.min(1, u * 2.5));
    o.data.fill(255 * Math.min(1, u * 16) * (1 - u) ** 1.7 * Math.max(0, 1 - ngang * ngang) ** 1.5, (y * 256 + x) * 4, (y * 256 + x) * 4 + 3);
    o.data[(y * 256 + x) * 4 + 3] = 255;
  }
  g.putImageData(o, 0, 0);
  return Object.assign(new THREE.CanvasTexture(c), { userData: { chung: true } });
}
function taoTay(xe, mau, ao) {
  const mh = taoMoHinh(THREE, xe, mau, ao), ngoai = new THREE.Group(), nghiengG = new THREE.Group();
  if(!ao){mh.dongHo=taoDongHo(THREE,xe);mh.guong=guongChieuHau(THREE,{xe,cho:mh.g.userData.guong});mh.g.add(mh.dongHo.nhom,mh.guong)}
  const tam = (map, w, h, x, y, opacity, them) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity, ...them }));
    m.position.set(x, y, 0);
    return m;
  };
  const den = tam(chumDen, 13, 6, 8, .03, 1, { blending: THREE.AdditiveBlending, fog: false });
  const vetTro = !ao && xe.mon.troSang.sang && tam(chumDen, 13, 6, 8, .03, 1, { blending: THREE.AdditiveBlending, fog: false });
  if (vetTro) ngoai.add(vetTro);
  const gam = xe.mon.gam.mau && tam(quangDen, 3.4, 2.2, .6, .025, 1, { blending: THREE.AdditiveBlending });
  if (gam) { gam.material.color.set(xe.mon.gam.mau); ngoai.add(gam); }
  nghiengG.add(mh.g);
  let roDen, roTro;
  if(!ao){
    // Đặt cao hơn chóa thật để luồng sáng trải được xa trên mặt đường.
    const ro=m=>{const d=new THREE.SpotLight(m.mau,0,0,.3,.7,1);d.position.set(1.05,2.6,0);ngoai.add(d,d.target);return d;};
    roDen=ro(xe.mon.den);
    if(xe.mon.troSang.sang)roTro=ro(xe.mon.troSang);
  }
  ngoai.add(nghiengG, tam(bongMo, 3.3, 1.45, .6, .015, 1), tam(bongMo, 1, .52, 0, .019, 1), tam(bongMo, 1, .52, 1.22*(xe.to||1), .019, 1), den);
  canh.add(ngoai);
  const denRe=tinHieuPho.them(THREE,mh.g,xe);
  return { xe, mh, ngoai, nghiengG, den, gam, denRe, roDen, roTro, vetTro, s: taoTrangThai(xe), laiPhanh:ao?null:taoLaiXeNangCao({
    abs:xe.abs,cornering:xe.cornering,lop:xe.mon.vo.lop,boThang:xe.mon.boThang.boThang
  }) };
}
function boTay(t) {
  t.ngoai.removeFromParent();
  giaiPhong(t.ngoai);
}
function giaiPhong(nhom){
  // Một texture hoặc vật liệu có thể dùng chung cho nhiều bộ phận của cùng xe.
  const geo=new Set(), vatLieu=new Set(), anh=new Set();
  nhom.traverse(o=>{
    if(o.geometry)geo.add(o.geometry);
    for(const m of Array.isArray(o.material)?o.material:[o.material])
      if(m&&!m.userData?.chung)vatLieu.add(m);
  });
  for(const m of vatLieu){
    for(const t of [m.map,m.bumpMap,m.normalMap,m.emissiveMap])
      if(t&&!t.userData?.chung&&t!==bongMo&&t!==quangDen)anh.add(t);
    m.dispose();
  }
  for(const t of anh)t.dispose();
  for(const g of geo)g.dispose();
}
// Xếp xe ở vạch xuất phát: 0 là bạn, 1 đến 3 là đối thủ. Bạn ở hàng sau để không ai che máy quay.
function xepHang(t, i) {
  // Đo từ vạch đầu thay vì dùng điểm cuối của vòng (có thể cách vạch chỉ vài cm).
  const dua=pho.lo.length>0,lui=dua&&i<2?1:0,p=dua?diem(pho.dau):pho.cho;
  const le=(dua&&i%2===0?-1:1)*Math.min(dua?1.5:pho.noi?.xuatPhatHam?1.1:3,p[2]/4);
  const x=p[0]-Math.sin(p[3])*le-4*lui*Math.cos(p[3]),z=p[1]+Math.cos(p[3])*le-4*lui*Math.sin(p[3]);
  Object.assign(t, { x,z, y:p[4]?.caoTai?.(x,z)??caoPho(x,z,p[3]), huong: p[3], lai: 0, nghieng: 0, nga: 0, nup: false, tre: .2 + Math.random() * .35, le, qd: -lui * 4, i: dua ? (pho.dau-lui+pho.lo.length)%pho.lo.length : 0, lac: 0, xong: 0, di: 0, s: taoTrangThai(t.xe) });
  t.laiPhanh?.datLai();t.thang=null;t.canhBao="";t.netCon=0;t.fuel=100;t.pin=1;t.nhietDongHo=37;
  datXe(t, 0);
}
// Điểm thứ i trên đường đua: vòng kín thì quay lại đầu, đường một chiều thì dừng ở hai đầu.
const diem = (i, lo = pho.lo) => { const n = lo.length; return lo[pho.vong ? ((i % n) + n) % n : kep(i, 0, n - 1)]; };
function datXe(t, dt) {
  const { s, mh } = t;
  t.ngoai.position.set(t.x, yXe(t), t.z);
  t.ngoai.rotation.y = -t.huong;
  t.nghiengG.rotation.x = t.nghieng;
  t.nghiengG.rotation.y=(t.thang?.lac||0)*.30;
  const c = Math.cos(t.huong), n = Math.sin(t.huong);
  const doc = (caoPho(t.x+c*1.35,t.z+n*1.35,t.huong,yXe(t))-yXe(t))/1.35;
  // Phanh thì chúi đầu, dồn ga thì nhổm đầu; bánh trước vẫn chạm đường.
  t.chui=(t.chui||0)+((dt&&!t.nga?kep(s.a*.0026,-.062,.02)*Math.max(0,1-s.goc*8):0)-(t.chui||0))*(dt?Math.min(1,dt*11):1);
  mh.yBanh??=mh.banh[1].position.y;mh.banh[1].position.y=mh.yBanh-Math.sin(t.chui)*mh.banh[1].position.x;
  mh.g.rotation.z = s.goc + Math.atan(doc) + t.chui;
  if(mh.canTay?.length){ // tay côn, tay thắng, cần thắng chân nhúc nhích theo tay/chân người lái
    const ta=t===toi, tr=ta?Math.max(phim.phanh?.9:0,phim.phanhTruoc||0):s.a<-2?.8:0, sa=ta?Math.max(phim.phanh?.7:0,phim.phanhSau||0):s.a<-3?.6:0;
    const trai=t.xe.cvt?sa:kep(s.clutch||0,0,1), k=Math.min(1,dt*18);
    mh.canTay[0].rotation.y+=(trai*.38-mh.canTay[0].rotation.y)*k;
    mh.canTay[1].rotation.y+=(-tr*.38-mh.canTay[1].rotation.y)*k;
    if(mh.canChan)mh.canChan.rotation.z+=(-sa*.35-mh.canChan.rotation.z)*k;
    if(mh.banChan)mh.banChan.rotation.z=mh.canChan.rotation.z*.8; // mũi giày ấn theo cần
    if(mh.canSo){const k2=Math.max(0,1-(performance.now()-(t.daSoLuc||0))/260),g2=k2*(t.daSoHuong||0)*.3;mh.canSo.rotation.z=g2;mh.chanSo.rotation.z=g2*.9;}
  }
  mh.hau.color.set((t===toi?(phim.phanh||phim.phanhTruoc||phim.phanhSau):s.a < -2)?"#ff8c73":"#ff2419");
  if (t.gam && t.xe.mon.gam.doi) t.gam.material.color.setHSL(performance.now() / 4000 % 1, 1, .55);
  const pha=t===toi&&tinHieuPho.batDen(), loai=t.xe.mon.den, ham=yXe(t)<-.5, dien=t===toi?doSangDien(t.pin??1):1;
  // Vệt sáng trên mặt đường: xa theo tầm đèn, ngang theo độ tỏa, nghiêng theo dốc.
  const sangDuong=(vet,m,dai,ngang,manh)=>{
    const L=dai*m.xa;
    vet.scale.set(L/13,1,ngang*m.rong/6);
    vet.position.x=L/2+1.2;vet.position.y=.04+doc*vet.position.x;
    vet.rotation.z=Math.atan(doc);
    vet.material.color.set(m.mau).multiplyScalar(manh*m.sang**.9*dien*(ham?1.25:kho.sangDen??1)*Math.max(0,1-s.goc*2.5));
  };
  sangDuong(t.den,loai,pha?125:45,pha?14:18,pha?.08:.066); // cos ~40 m cắt ngang gọn, pha rọi xa hơn trăm mét
  if(t.roDen){
    const chieuDen=(d,m,sang,xa,rong,cao)=>{
      d.intensity=sang*m.sang*dien*(ham||chonLua.troi!=="ngay"?1:.34);
      d.visible=trangThai!=="gara"&&!t.nga;
      d.distance=xa*m.xa;d.angle=rong*m.rong;
      d.target.position.set(d.distance*.6,cao,0);
    };
    chieuDen(t.roDen,loai,pha?220:110,pha?200:60,pha?.2:.4,pha?1.5:-.45);
    if(t.roTro){
      chieuDen(t.roTro,t.xe.mon.troSang,140,75,.55,-.2);sangDuong(t.vetTro,t.xe.mon.troSang,55,28,.03); // trợ sáng: chùm rộng, rọi lề hai bên
      t.vetTro.visible=t.roTro.visible&&=tinHieuPho.batTro();
    }
  }
  mh.banh[0].rotation.z -= s.v * dt / mh.ban[0];
  mh.banh[1].rotation.z -= s.v * dt / mh.ban[1] * (s.goc > .05 ? .4 : 1);
  const nghiengNguoi = t.nup ? -.52 : kep(-s.v/730 - s.a*.021 - s.goc*.08 - (t===toi&&phim.ghi?.2:0),-.29,.16);
  mh.thanTren.rotation.z += (nghiengNguoi - mh.thanTren.rotation.z) * Math.min(1,dt*8);
  mh.thanTren.rotation.x += (t.nghieng*.235-mh.thanTren.rotation.x) * Math.min(1,dt*6);
  mh.mu.rotation.y=-t.lai*.23;
  mh.mu.rotation.x=-t.nghieng*.32;
  mh.mu.rotation.z= -.16*s.goc + kep(s.a*.011,-.14,.115);
  if(t===toi&&trangThai!=="gara"&&dt)tinHieuPho.ve(t,true);
  if(!dt)mh.thanTren.rotation.set(0,0,0);
  mh.datTay();
  if(!dt){mh.thanTren.visible=true;if(mh.dongHo)mh.guong.visible=mh.dongHo.nhom.visible=false;}
}

// ---------- Khu phố ----------
let luot = 0; // lần chọn mới nhất; lần cũ tải xong muộn thì bỏ
// Cảnh báo dung lượng khi đang dùng dữ liệu di động (Wi-Fi thì không hỏi).
// Chỉ Chrome Android cho biết loại mạng; iPhone không có thông tin này nên không cảnh báo được.
const diDong = () => { const c = navigator.connection; return !!c && (c.type === "cellular" || c.saveData); };
function mbCanTai(noi) {
  const ds = noi.moc || [noi.toa], o = new Set(), Z = 2 ** 14;
  const ox = lo => Math.floor((lo + 180) / 360 * Z), oy = la => Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * Z);
  const xs = ds.map(p => ox(p[1])), ys = ds.map(p => oy(p[0]));
  for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1; x++) for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 1; y++) {
    const k = x + "|" + y; if (!(typeof O_CO_SAN !== "undefined" && O_CO_SAN.has(k)) && !O_DONG_NAI.has(k) && !O_THU_THIEM.has(k)) o.add(k);
  }
  return o.size * .045; // trung bình 45 KB một ô
}
function hoiDiDong(mb, them = "") {
  if (!diDong() || mb < .05) return true;
  return confirm(`Bạn đang dùng dữ liệu di động. Cần tải khoảng ${mb < 1 ? mb.toFixed(1) : Math.round(mb)} MB${them}. Tải tiếp không?`);
}
async function doiKhu() {
  const noi = chonLua.noi, so = ++luot, cu = pho;
  $("vao-dua").disabled = true;
  $("tai").textContent = noi.khu || noi.thu ? "Đang dựng phố…" : "Đang tải bản đồ thật…";
  let moi;
  try {
    if (noi.thu) { gieo(7); moi = taoDuongThang(THREE, noi.thu, chonLua.canh); moi.capNhat(0); }
    else if (noi.khu) {
      if (!BAN_DO[noi.khu]) await new Promise(xong => document.head.append(taoThe("script", { src: `ban-do/${noi.khu}.js`, onload: xong, onerror: xong })));
      await new Promise(r => setTimeout(r, 30)); // cho dòng chữ kịp hiện
      if (so !== luot) return;
      gieo(7);
      moi = dungPho(THREE, BAN_DO[noi.khu]);
    } else {
      if (!hoiDiDong(mbCanTai(noi), noi.toa ? ", chạy xa thêm mỗi km khoảng 0,1 MB" : "")) throw Object.assign(new Error("không tải"), { boQua: true });
      moi = await moNoi(noi);
    }
  } catch (e) {
    console.error(e);
    if (so === luot) { setTimeout(()=>{if(so===luot && pho)$("tai").textContent=""},4500); if(pho){chonLua.noi=pho.noi;boChang();document.querySelectorAll("[name=noi]").forEach(o=>o.checked=Object.values(NOI).flat()[o.value]===pho.noi)} $("tai").textContent = e.boQua ? "Đã hủy tải để tiết kiệm dữ liệu di động." : e.khongDuong ? "Chỗ này không có đường cho xe chạy. Chọn chỗ khác nhé." : "Không tải được bản đồ. Kiểm tra mạng rồi chọn lại, hoặc chọn Hồ Gươm, Cầu Rồng, Bến Thành."; $("vao-dua").disabled = !pho; }
    return;
  }
  if (so !== luot) { moi.bo ? moi.bo() : boPho(moi.nhom); return; }
  if (cu) { canh.remove(cu.nhom); cu.bo ? cu.bo() : boPho(cu.nhom); }
  pho = moi;
  pho.noi=noi;
  canh.add(pho.nhom);
  if (pho.lo.length) pho.toc = tocCua(pho.lo, pho.vong);
  veBanDo();
  datTroi();
  rap();
  $("vao-dua").textContent = pho.lo.length ? "Vào đua" : "Chạy";
  $("tai").textContent = "";
  $("vao-dua").disabled = false;
}
// Mở một chỗ bất kỳ trên thế giới, kèm đường đua nếu chỗ đó có mốc.
async function moNoi(noi) {
  const tg = taoTheGioi(THREE, ...(noi.toa || noi.moc[0]), !!noi.moc);
  if (noi.moc) {
    tg.vong = !!noi.vong;
    tg.lo = chiaDeu(await tg.timDuong(noi.moc, tg.vong), tg.vong);
    if (!tg.vong) { // chừa chỗ lấy đà và chỗ phanh sau vạch đích
      tg.dau = 6;
      if (noi.thang) tg.lo.length = Math.min(tg.lo.length, 6 + Math.round((chonLua.cuLy + 600) / 4));
    }
    tg.dai = tg.vong ? tg.lo.length * 4 : noi.thang ? chonLua.cuLy : (tg.lo.length - 6 - 30) * 4;
    const p = tg.lo[tg.dau];
    await tg.moO(p[0], p[1], p[3]);
    return tg;
  }
  await tg.moO(0, 0);
  tg.cho = noi.xuatPhatHam ? duongGanNhat(tg, 0,0,0,d=>d.ham===1) : duongGanNhat(tg, 0, 0);
  if (!tg.cho) { tg.bo(); throw Object.assign(new Error("không có đường"), { khongDuong: true }); }
  return tg;
}
// Chỗ đặt xe trên con đường gần (x, z) nhất: [x, z, bề rộng, hướng].
function duongGanNhat(p, x, z, huong = 0, loc=()=>true) {
  let tot = [1e9];
  for (const d of p.duong) if(loc(d)) for (let i = 1; i < d.p.length; i++) {
    const [ax, az] = d.p[i - 1], dx = d.p[i][0] - ax, dz = d.p[i][1] - az, t = kep(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), kc = Math.hypot(x - ax - dx * t, z - az - dz * t) + (d.ham ? 0 : d.r < 5 ? 120 : d.r < 8 ? 30 : 0);
    if (kc < tot[0]) { let h = Math.atan2(dz, dx); if (!d.mot && Math.cos(h - huong) < 0) h += Math.PI; tot = [kc, [ax + dx * t, az + dz * t, d.r, goc(h),d]]; }
  }
  return tot[1];
}
let nenBanDo;
const TL = .8; // điểm ảnh trên mỗi mét của bản đồ nhỏ
function veBanDo() {
  luaMuiTen=-1; nhatBanDo=-Infinity;
  const [x0, z0, x1, z1] = pho.khung;
  nenBanDo = Object.assign(taoThe("canvas", { width: (x1 - x0) * TL, height: (z1 - z0) * TL }), { x0, z0 });
  const g = nenBanDo.getContext("2d"), net = (ds, mau, day) => { g.strokeStyle = mau; g.lineWidth = day; g.beginPath(); ds.forEach(q => g.lineTo(q[0], q[1])); g.stroke(); };
  g.scale(TL, TL); g.translate(-x0, -z0); g.lineJoin = g.lineCap = "round";
  g.fillStyle = "#1d5f8c";
  for (const [p] of pho.nuocPoly) { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.fill(); }
  for (const d of pho.duong) if(!d.ham) net(d.p, "#5d7589", d.r);
  for(const d of pho.duong)if(d.ham){g.setLineDash([7,6]);net(d.p, "#e1ad67", Math.min(d.r,4));g.setLineDash([]);}
  if (pho.sang) {
    const [x,z]=pho.sang(...GO_DONG_NAI);
    if(x>=x0&&x<=x1&&z>=z0&&z<=z1){
      g.fillStyle="#55f6cd";g.fillRect(x-5,z-5,10,10);
      g.font="bold 11px sans-serif";g.fillStyle="#dafdec";g.fillText("GO!",x+8,z+4);
    }
  }
  if(cuaNon){g.fillStyle="#ffd68a";g.beginPath();g.arc(cuaNon.x,cuaNon.z,5,0,Math.PI*2);g.fill();}
  if (pho.lo.length) net(pho.vong ? [...pho.lo, pho.lo[0]] : pho.lo, "#7cc7f7", 11);
}

// ---------- Vào đua ----------
function vaoDua(opts={}) {
  const online=opts.phong===true;
  if(!online&&globalThis.phongDua?.trongPhong()){phongDua.mo();return;}
  if(online)boChang();
  const man=SN.man, doiChieu=man&&hopXe(); // chặng sự nghiệp: chỉ cho nhóm xe của chặng
  giaoThong?.bo?.();ketThucVa(toi);cuaNon?.bo();cuaNon=null;tinHieuPho.reset();
  canh.add(toi.ngoai);
  toi.mh.nguoi.visible=toi.den.visible=true;
  am ??= taoAmThanh();
  am.ac.resume().catch(()=>{});
  $("ket-qua").close();
  $("tai").textContent="";
  document.body.className = "";
  $("pho").textContent = $("lon").textContent = "";
  doiThu.forEach(boTay);
  xepHang(toi, 0);
  if(online){
    const i=opts.viTri;const lui=Math.floor(i/2)*4.6+1.1, p=diem(pho.dau);
    const c=Math.cos(p[3]),n=Math.sin(p[3]),le=Math.min(p[2]*.24,1.75)*(i%2?1:-1);
    Object.assign(toi,{x:p[0]-c*lui-n*le,z:p[1]-n*lui+c*le,y:undefined,qd:-lui,i:(pho.dau-Math.round(lui/4)+pho.lo.length)%pho.lo.length});
    datXe(toi,0);
  }
  const mau = XE[chonLua.xe].mau;
  doiThu = online || !pho.lo.length ? [] : (man?.dat.gioi ?? [.9, .95, .99]).map((gioi, i) => {
    const k = man?.dat.doi[i], ms = k ? XE[k].mau : mau; // đối thủ sự nghiệp đi xe riêng, để zin
    return Object.assign(taoTay(rapXe(k ?? chonLua.xe, k ? DO_ZIN : chonLua.do), ms[((k ? 0 : chonLua.mau) + i + 1) % ms.length], ["#6b2d2d", "#2f5a3a", "#5a4a86"][i]), { gioi });
  });
  doiThu.forEach((t, i) => xepHang(t, i + 1));
  dungMa(online); batGiao(false);
  $("giao-hang").hidden = online || !!pho.lo.length || !pho.timDuong; $("dua-lai").textContent = "Đua lại";
  document.body.classList.toggle("tu-do", !pho.lo.length);
  document.body.classList.toggle("tay-ga", !!toi.xe.cvt);
  capNhatLop();
  document.body.classList.toggle("co-tro", !!toi.xe.mon.troSang.sang);
  document.body.classList.toggle("duong-uot",!!chonLua.uot);
  (kho.matUot??={value:0}).value=+!!chonLua.uot;
  trangThai = pho.lo.length ? "dem" : "dua"; demNguoc = 3.6; gio = 0;
  pho.nhom.visible = true; ve.compile(canh, may); // dịch sẵn mọi shader lúc đếm ngược, khỏi khựng giữa đường
  Object.assign(toi, { boc: 0, bocDai: 0, bocNhat: 0, tocNhat: 0, soNga: 0 });
  if (doiChieu) toi.canhBao = { chu: `Chặng này chỉ cho ${loaiXe(man)}, đã đổi sang ${XE[chonLua.xe].ten}`, den: performance.now() + 5000 };
  may.userData.huong = toi.huong;
  danPho??=taoDanPho(THREE,canh,bongMo,quangDen);
  giaoThong=online||pho.noi.thu?null:taoGiaoThong(pho,danPho,chonLua.troi,toi);
  giaoThong?.capNhat(0,doiThu);
  let daXem = true;
  try { daXem = !!localStorage.getItem("phoviet.huongdan"); } catch {}
  if (!online && !daXem) moHuongDan();
  if(!online){cuaNon=taoCuaHangNon(THREE,pho,doiNonTaiCho);if(cuaNon)veBanDo();}
}
function doiNonTaiCho(i){
  if(!DO.non.chon[i]||toi.s.v>=.32||toi.nga)return false;
  chonLua.do.non=i;
  const o=document.querySelector(`[name=non][value="${i}"]`);if(o)o.checked=true;
  const cu=toi,mau=cu.xe.mau[chonLua.mau],xeMoi=rapXe(chonLua.xe,chonLua.do);if(!globalThis.phongDua?.trongPhong())xeMoi.mo*=KhoDo.kim("xe",chonLua.xe);
  const mo=taoTay(xeMoi,mau);
  boTay(cu);
  Object.assign(cu,{xe:mo.xe,mh:mo.mh,ngoai:mo.ngoai,nghiengG:mo.nghiengG,den:mo.den,gam:mo.gam,denRe:mo.denRe,roDen:mo.roDen,roTro:mo.roTro,vetTro:mo.vetTro});
  datXe(cu,0);luuXe();return true;
}
function veGaraLai() {
  $("ket-qua").close();
  doiThu.forEach(boTay);
  doiThu = []; boMa(); batGiao(false);
  am?.tiengPho();
  cuaNon?.bo();cuaNon=null;tinHieuPho.reset();
  ketThucVa(toi);
  giaoThong?.bo?.();
  giaoThong=null;
  trangThai = "gara";
  updateDongHo(null,{},false);
  document.body.className = "gara";
  thaDieuKhien();
  xepHang(toi, 0);
  xem.daVe=null;
}
function baoLai(chu){if(toi)toi.canhBao={chu,den:performance.now()+1450};}
function dap(huong) {
  if (!toi||trangThai==="gara"||toi.nga||toi.xe.cvt||cheDoLai()==="auto")return;
  const {s,xe}=toi, tay=cheDoLai()==="con", next=xe.hop[s.vt+huong];
  if(next===undefined||s.doi>0)return;
  const coCon=!!phim.clutch||s.clutch>.73;
  const qs=xe.quick&&s.so>0&&(next>0||s.v>2)&&s.v>4.5&&s.tua>xe.cat*.31
    && (huong>0 ? s.ga>.40 : xe.quick==="both"&&s.ga<.23);
  if(tay&&!coCon&&!xe.eClutch&&!qs&&!(s.so===0&&next===0)){
    baoLai("Bóp côn để sang số");return;
  }
  if(dapSo(s,xe,huong,qs?"quick":xe.eClutch&&!coCon?"eclutch":"")){
    if(qs&&huong<0)s.tua=Math.max(s.tua,Math.min(xe.cat*.85,s.v/xe.banh*30/Math.PI*xe.ti[s.so-1]));
    if(qs)baoLai("QUICK SHIFT");
    am?.so(qs);toi.daSoLuc=performance.now();toi.daSoHuong=huong;
    // Trả số gấp: bánh sau bị máy ghì quá tua thì lết, nặng thì té. Nồi chống trượt (slipper) cứu được.
    // Có nồi chống trượt (zin theo đời xe, E-Clutch hoặc lắp thêm): nồi tự nhả, không lết không té.
    // Chỉ có ABS: ABS không cứu được phanh động cơ nhưng xe đời mới bánh to bám hơn, phải trả rất gấp mới té.
    const quaTua=s.so>0?s.v/xe.banh*30/Math.PI*xe.ti[s.so-1]/xe.cat:0, nguong=xe.abs?1.3:1.15;
    if(huong<0&&!xe.slipper&&s.v>8&&quaTua>(xe.abs?1.08:1)){
      if(quaTua>nguong)return nga("Trả số gấp, trượt bánh sau!");
      s.v*=.96;toi.huong+=(Math.random()-.5)*.08;baoLai("Lết bánh sau · trả số từ từ");
    }
  }
}
function khoiHinhVa() {
  const T = THREE, g = new T.Group();
  const ao = new T.MeshStandardMaterial({color:0x263846,roughness:.83}), quan = new T.MeshStandardMaterial({color:0x17202a,roughness:.88});
  const non = new T.MeshStandardMaterial({color:0xb8c6ce,roughness:.33}), mauVa = new T.MeshStandardMaterial({color:0x901d24,roughness:.7});
  const da = new T.MeshStandardMaterial({color:0x9c745a,roughness:.9});
  const them = (c,b,x,y,z) => { const m = new T.Mesh(c,b); m.position.set(x,y,z); return m; };
  const than = them(new T.CapsuleGeometry(.155,.36,4,7),ao,0,1.17,0), dau = them(new T.SphereGeometry(.125,12,8),da,0,1.58,0);
  const mu = them(new T.SphereGeometry(.157,12,8,0,Math.PI*2,0,1.85),non,0,1.63,0);
  const kinh = them(new T.SphereGeometry(.136,10,6,0,Math.PI, .85,.55),quan,.044,1.64,0); kinh.rotation.y = -Math.PI/2;
  g.add(than,dau,mu,kinh);
  const tay=[], chan=[];
  for (const k of [-1,1]) {
    const a=new T.Group(), b=new T.Group(); a.position.set(0,1.38,k*.19); b.position.set(0,.89,k*.091);
    a.add(them(new T.CapsuleGeometry(.051,.39,3,5),ao,0,-.212,0),them(new T.SphereGeometry(.052,7,5),da,0,-.438,0));
    b.add(them(new T.CapsuleGeometry(.066,.66,3,6),quan,0,-.36,0),them(new T.BoxGeometry(.24,.1,.135),quan,.045,-.782,0));
    g.add(a,b); tay.push(a); chan.push(b);
  }
  const manh=new T.Group(), canhVa=new T.Group(); canhVa.add(g,manh);
  const hat=[];
  for(let i=0;i<(coMau?(giamDong?8:25):6);i++){
    const vo = i<6;
    const m=them(vo?new T.TetrahedronGeometry(.055):new T.SphereGeometry(.023+(i%4)*.006,5,4),vo?non:mauVa,0,0,0);
    manh.add(m); hat.push({m,x:Math.random()*3+1,y:Math.random()*3+1,z:(Math.random()-.5)*5,vo});
  }
  return {nhom:canhVa,g,mu,kinh,tay,chan,hat};
}
function ketThucVa(t) {
  if (!t?.va) return;
  t.va.mh.nhom.removeFromParent(); giaiPhong(t.va.mh.nhom);
  t.mh.nguoi.visible=true; t.va=null; t.nga=0;
}
function nga(chu) {
  if (toi.nga) return;
  if (MIS.bat("vung")) { toi.s.v *= .3; return; }
  const t=toi, doManh=t.s.v>9 || t.s.goc>1;
  const mh=khoiHinhVa(), h=t.huong, c=Math.cos(h), n=Math.sin(h), v=Math.min(24,t.s.v);
  t.va={mh,h,banDau:[t.x,t.z],y:yXe(t),x:t.x+c*1.2,z:t.z+n*1.2,doc:0,t:0,manh:doManh,
    dx:c*Math.max(3,v*.48)-n*1.5,dz:n*Math.max(3,v*.48)+c*1.5};
  t.nga = 4.4; t.soNga = (t.soNga || 0) + 1; t.mh.nguoi.visible=false; mh.mu.visible=mh.kinh.visible=!doManh;
  canh.add(mh.nhom);
  am.nga();
  $("lon").textContent = chu;
}
function buocVa(t,dt){
  const q=t.va,s=t.s,k=q.t+=dt,c=Math.cos(q.h),n=Math.sin(q.h), b=q.mh;
  t.nga-=dt;
  s.v=Math.max(0,s.v-17*dt); s.ga=0; s.tua+=(1300-s.tua)*dt*4; s.goc=Math.max(0,s.goc-dt*4);
  if(k<1.2){
    const x=t.x+c*s.v*dt,z=t.z+n*s.v*dt;
    if((yXe(t)<-.4&&!chamVachHam(x,z,t.huong,yXe(t))||yXe(t)>=-.4&&!pho.chamNha(x+c*1.3,z+n*1.3))){t.x=x;t.z=z;t.y=caoPho(x,z,t.huong,t.y);}
    t.nghieng+=(1.32-t.nghieng)*Math.min(1,dt*8);
  } else if(k>3.45) t.nghieng*=Math.max(0,1-dt*6);
  if(k<.8){
    const x=q.x+q.dx*dt,z=q.z+q.dz*dt;
    if(q.y<-.4?!chamVachHam(x,z,q.h,q.y):!pho.chamNha(x,z)&&!pho.chamNuoc(x,z)){q.x=x;q.z=z;}
    q.dx*=Math.max(0,1-dt*2.2); q.dz*=Math.max(0,1-dt*2.2);
  }
  const run=k>1.64&&k<3.54, dx=t.x-q.x,dz=t.z-q.z,d=Math.hypot(dx,dz);
  if(run && d>.52){
    const buoc=Math.min(d-.52,dt*Math.max(4,d/Math.max(.15,3.45-k)));
    q.x+=dx/d*buoc;q.z+=dz/d*buoc;
  }
  const h=run&&d>.55?Math.atan2(dz,dx):q.h;
  const nap=k<.78?Math.sin(Math.min(1,k/.78)*Math.PI)*.92:k<1.62?0:run?Math.abs(Math.sin(k*14))*.09:0;
  b.g.position.set(q.x,caoPho(q.x,q.z,h,q.y)+nap+(k<.85?Math.min(.32,k):k<1.6?.15:0),q.z);
  b.g.rotation.y=-h;
  b.g.rotation.z=k<.8?-Math.min(1.36,k*2):k<1.64?-1.36*(1-kep((k-1.14)/.5,0,1)):k>3.5?.33:0;
  b.tay.forEach((a,i)=>a.rotation.z = run ? Math.sin(k*14+i*Math.PI)*.56 : k>3.5?1.08:-.22);
  b.chan.forEach((a,i)=>a.rotation.z = run ? -Math.sin(k*14+i*Math.PI)*.61 : .1);
  const y = q.y;
  b.hat.forEach(({m,x,z,vo,y:vy},i)=>{
    m.visible=k<(vo?3.3:1.16) && (!vo||q.manh);
    const u=Math.min(k,vo?.79:.61);
    m.position.set(q.banDau[0]+(c*x-n*z)*u,y+Math.max(.024,.74+vy*u-7*u*u),q.banDau[1]+(n*x+c*z)*u);
    m.rotation.set(k*7+i,k*8,k*4);
  });
  if(k>1.65&&k<3.5) $("lon").textContent = "Đang chạy lại xe…";
  if(k>=3.5) $("lon").textContent = "Đang dựng xe…";
  if(t.nga<=0){
    ketThucVa(t); t.laiPhanh?.datLai();t.thang=null;t.nghieng=0; t.lai=0; s.goc=s.vGoc=s.v=s.a=0;
    // Dựng tại chỗ nếu xe vẫn ở đường; chỉ đưa về đường khi mắc địa hình.
    if((yXe(t)>-.45&&(pho.tim(t.x,t.z).kc>2.6||pho.chamNuoc(t.x,t.z)||pho.chamNha(t.x,t.z)))||pho.ngoai(t.x,t.z)) veDuong();
    else $("lon").textContent="";
  }
}
function veDuong() { // dựng xe lại ở vòng đua, vào sẵn số 1
  ketThucVa(toi);
  const p = pho.lo.length ? pho.lo[toi.i] : (yXe(toi)<-.4 ? duongGanNhat(pho,toi.x,toi.z,toi.huong,d=>d.ham) : duongGanNhat(pho,toi.x,toi.z,toi.huong)), s = taoTrangThai(toi.xe);
  if (!p) return veGaraLai();
  s.so = 1; s.vt = toi.xe.hop.indexOf(1);
  if(cheDoLai()==="con"&&!toi.xe.eClutch){s.so=0;s.vt=toi.xe.hop.indexOf(0);}
  toi.laiPhanh?.datLai();toi.netCon=0;toi.thang=null;
  Object.assign(toi, { x: p[0], z: p[1], y:p[4]?.caoTai?.(p[0],p[1])??caoPho(p[0],p[1],p[3]), huong: p[3], nghieng: 0, nga: 0, lai: 0, boc: 0, bocDai: 0, s });
  may.userData.huong = p[3];
  $("lon").textContent = "";
}

function chamVachHam(x,z,h,y){
  const p=pho.tim(x,z,h,y);
  if(p.d?.ham)return p.kc>-.22;
  // Chỉ cho lên mặt đường nếu đã đến gần miệng hầm.
  return y<-.95;
}
// Menu MIS "Tự đánh": tự lái theo đường đua hoặc theo lộ trình giao hàng. Chỉ thay cần lái và tay ga nên đua phòng cũng dùng được.
let tuLai = false, lechLai = 0;
const doLai = { t: 0, can: 99, le: 0, v: 0, dung: 0, ket: 0, lui: 0, lan: 0, x: 0, z: 0 };
const tocLo = new WeakMap(), layToc = lo => { if (!tocLo.has(lo)) tocLo.set(lo, tocCua(lo, false)); return tocLo.get(lo); };
function tuDanh(dt) {
  const t = toi, giao = GIAO.bat && GIAO.don && GIAO.lo, lo = giao || (pho.lo.length ? pho.lo : null);
  if (!MIS.bat("tuDanh") || trangThai !== "dua" || t.nga || !lo) { if (tuLai) { tuLai = false; thaDieuKhien(); } return; }
  tuLai = true;
  const n = lo.length, toc = giao ? layToc(lo) : pho.toc, i = giao ? GIAO.i : t.i, vong = !giao && pho.vong, o = k => vong ? (k + n) % n : Math.min(n - 1, k), v = t.s.v;
  const c = Math.cos(t.huong), s = Math.sin(t.huong);
  // Có xe chắn trước mặt: thử lách sang bên trống, không được thì phanh theo. Dò 20 lần mỗi giây, mỗi bước 2 m để không lọt xe máy.
  const rong = Math.max(0, lo[i][2] / 2 - 1.2), ben = -(t.x - lo[i][0]) * Math.sin(lo[i][3]) + (t.z - lo[i][1]) * Math.cos(lo[i][3]);
  doLai.dung = v < 1 ? doLai.dung + dt : v > 3 ? 0 : doLai.dung;
  if ((doLai.t -= dt) <= 0) {
    doLai.t = .05;
    const gan = [...(giaoThong?.xe || []).filter(b => Math.hypot(b.x - t.x, b.z - t.z) < 45).map(b => [b.x, b.z, b.h, b.v, b.oto ? 2.3 : 1.1, b.oto ? 1.25 : .65]), ...doiThu.filter(b => Math.hypot(b.x - t.x, b.z - t.z) < 45).map(b => [b.x, b.z, b.huong, b.s.v, 1.1, .5, true])];
    // Đi theo lộ trình ở độ lệch le thì mấy mét nữa chạm xe đầu tiên, và xe đó đang chạy cùng chiều nhanh bao nhiêu.
    const vuong = le => {
      for (let k = 1; k < 10 + v * 1.8; k += 1.5) {
        const p = lo[o(i + Math.round(k / 4))], n = ben + (le - ben) * Math.min(1, k / Math.max(12, v * 1.6)), g = k < 6 ? t.huong : p[3], gio = Math.min(2.5, k / Math.max(v, 3));
        const x = k < 6 ? t.x + c * k : p[0] - Math.sin(p[3]) * n + Math.cos(p[3]) * (k % 4 - 2), z = k < 6 ? t.z + s * k : p[1] + Math.cos(p[3]) * n + Math.sin(p[3]) * (k % 4 - 2);
        for (const [bx, bz, h, bv, dai, ngang, dua] of gan) {
          // Xe cắt ngang hay phanh nhường rồi đứng ngay giữa làn: tính cả quãng từ chỗ nó đang ở tới chỗ sắp tới.
          const u = Math.cos(h), w = Math.sin(h), dx = x - bx, dz = z - bz, di = bv * gio, doc = dx * u + dz * w, xa = doc - (Math.abs(Math.cos(h - g)) < .7 ? kep(doc, 0, di) : di);
          if ((bx - t.x) * c + (bz - t.z) * s > -.5 && Math.abs(xa) < dai + .5 + (Math.abs(Math.cos(h - g)) < .7 ? v * .03 : 0) && Math.abs(dx * w - dz * u) < ngang + .5 && (dua || giaoThong.canDuong(bx, bz, h, yXe(t)) !== Infinity)) return [k, Math.max(0, bv * Math.cos(g - h))];
        }
      }
      return [99, 0];
    };
    [doLai.can, doLai.v] = vuong(lechLai); doLai.le = lechLai;
    if (doLai.can < 99 || lechLai) for (const l of [0, 1.8, -1.8, 3.4, -3.4]) if (Math.abs(l) < rong) { const [k, w] = vuong(l); if (k > doLai.can + 3 || k === 99 && !l) { [doLai.can, doLai.v, doLai.le] = [k, w, l]; if (k === 99) break; } }
  }
  const { can, le: muonLech } = doLai;
  lechLai += kep(muonLech - lechLai, -3 * dt, 3 * dt);
  const xa = kep(5 + v * .75, 6, 45), p = lo[o(i + Math.round(xa / 4))], le = kep(lechLai, -rong, rong), het = giao && i + xa / 4 > n - 3;
  // Lộ trình giao hàng chỉ nằm trên mặt đất: đang ở trong hầm thì cứ theo hầm chạy ra đã.
  const ham = giao && yXe(t) < -.4 && duongGanNhat(pho, t.x + c * 9, t.z + s * 9, t.huong, d => d.ham), q = ham || p, leQ = ham ? (ham[4].mot ? 0 : ham[2] / 4) : le;
  const px = het && !ham ? GIAO.don.x : q[0] - Math.sin(q[3]) * leQ, pz = het && !ham ? GIAO.don.z : q[1] + Math.cos(q[3]) * leQ, g = goc(Math.atan2(pz - t.z, px - t.x) - t.huong);
  const lai = kep(2.2 * Math.sin(kep(g, -1.5, 1.5)) / kep(Math.hypot(px - t.x, pz - t.z), 4, xa) * Math.max(3.2, v * v / 7.8), -1, 1);
  let muon = toc[o(i + 1 + Math.round(v * .25 / 4))] * (chonLua.uot ? .82 : 1) * (Math.abs(g) > .9 ? .3 : 1);
  if (can < 99) muon = Math.min(muon, Math.max(doLai.dung > 2 ? 2.5 : 0, doLai.v + Math.sqrt(Math.max(0, 10 * (can - 4))))); // đứng lâu quá thì nhích lên, chạm nhẹ không ngã
  if (giao) muon = Math.min(muon, Math.sqrt(Math.max(0, 2 * 4 * (Math.hypot(GIAO.don.x - t.x, GIAO.don.z - t.z) - 5))));
  if (ham) muon = 8;
  else if (giao && Math.hypot(lo[i][0] - t.x, lo[i][1] - t.z) > 7) muon = Math.min(muon, 6); // còn ở ngoài lộ trình: chậm để lỡ chạm nhà cũng không ngã
  if (giao && t.d?.kc > 2 && pho.chamNuoc(t.x + c * 6, t.z + s * 6)) return veDuong(); // ngoài đường mà trước mặt là nước
  if (t.lac > 20 && !giao) muon = Math.min(muon, 8);
  for (const k in phim) phim[k] = 0;
  phim.phai = Math.max(0, lai); phim.trai = Math.max(0, -lai);
  // Kẹt vào nhà, lề hay đuôi xe đứng yên: lùi lại quay đầu về hướng phải đi. Ba lần vẫn quanh chỗ cũ thì đặt xe ra đường, như bấm R. Kẹt ở ngoài lộ trình hay mũi xe tì vào nhà thì một lần là đủ.
  if (Math.hypot(t.x - doLai.x, t.z - doLai.z) > 12) Object.assign(doLai, { x: t.x, z: t.z, lan: 0 });
  doLai.ket = v < 1 && can > 8 && muon > 1 ? doLai.ket + dt : 0; // chỉ đếm lúc trước mặt trống mà vẫn không nhích
  if (doLai.lui <= 0 && (doLai.ket > 1.5 || can < 99 && doLai.dung > 8)) {
    Object.assign(doLai, { lui: 2.4, dung: 0, ket: 0, lan: doLai.lan + 1 });
    if (doLai.lan > (giao && (Math.hypot(lo[i][0] - t.x, lo[i][1] - t.z) > 12 || pho.chamNha(t.x + c * 1.45, t.z + s * 1.45)) ? 1 : 3) && !globalThis.phongDua?.dangChoi()) { doLai.lan = doLai.lui = 0; return veDuong(); }
  }
  if (doLai.lui > 0) { doLai.lui -= dt; doLai.dung = doLai.ket = 0; phim.phanh = 1; phim.phai = g < 0 ? 1 : 0; phim.trai = g < 0 ? 0 : 1; return; }
  if (v < muon) phim.ga = kep((muon - v) / 2, .15, 1) * (t.s.goc > .25 ? .3 : 1); else if (v > muon + .8) phim.phanh = kep((v - muon) / 6, .2, .85);
}
const tocCua = (lo, vong) => { // tốc độ vào từng mốc: cua gắt thì phải hãm từ xa
  const n = lo.length, o = i => lo[vong ? ((i % n) + n) % n : kep(i, 0, n - 1)], toc = lo.map((_, i) => Math.sqrt(5.6 * 20 / Math.max(.013, Math.abs(goc(o(i + 3)[3] - o(i - 2)[3])))));
  for (let k = (vong ? 2 : 1) * n; k--;) { const i = k % n; toc[i] = Math.min(toc[i], Math.sqrt(toc[vong ? (i + 1) % n : Math.min(n - 1, i + 1)] ** 2 + 2 * 5 * 4)); }
  return toc;
};
function buocToi(dt) {
  tuDanh(dt);
  const t = toi, s = t.s, di = trangThai !== "dem", c = Math.cos(t.huong), n = Math.sin(t.huong);
  if (t.nga) return buocVa(t,dt);
  const y=yXe(t), d = t.d = pho.tim(t.x,t.z,t.huong,y), mode=cheDoLai(), tay=mode==="con";
  const doDoc=(caoPho(t.x+2*c,t.z+2*n,t.huong,y)-y)/2;
  const ga=phim.phanh||phim.phanhTruoc?0:phim.ga||0, target=(phim.phai||0)-(phim.trai||0);
  const phanh=(phim.phanh||0);
  let f=Math.max(phanh*.88,phim.phanhTruoc||0), r=Math.max(phanh*.65,phim.phanhSau||0);
  if(t.xe.abs==="both"){const f0=f;f=Math.max(f,r*.5);r=Math.max(r,f0*.45);} // ABS 2 kênh có phanh liên hợp: bóp một thắng, thắng kia ăn theo
  t.lai+=(target-t.lai)*Math.min(1,dt*9);
  const bo=t.thang=t.laiPhanh.buoc({dt,toc:s.v,ga,phanhTruoc:f,phanhSau:r,lai:t.lai,nghieng:t.nghieng,
    mua:chonLua.uot?1:0,doDoc:Math.atan(doDoc),heSoPhanh:t.xe.phanh,chongKhoa:!!(phim.phanh||phim.phanhTruoc)});
  bo.ham*=2.3*t.xe.phanh*(1+s.v/70); // càng nhanh càng ăn; gắt hơn đời thật cho dễ chơi; nhân lại đồ phanh vì lốp đã chặn mất phần lực thêm
  if (bo.nga&&di&&!MIS.bat("vung")) return nga(bo.khoaSau?"Trượt bánh sau!":"Trượt bánh trước!");
  const cho=!!phim.clutch&&t.xe.con&&mode!=="auto", conDich=cho?1:0;
  const conCu=s.clutch;
  s.clutch+=(conDich-s.clutch)*Math.min(1,dt*(cho?19:5.6)*Math.min(1.45,1/t.xe.doi));
  if (s.tat&&t.fuel>0&&t.pin>.04&&(cho||!s.so)&&(ga||phim.net||t.netCon>0)){s.tat=false;s.tua=1050;baoLai("Máy đã nổ");}
  if(di&&mode==="auto"){const cu=s.so;tuSo(s,t.xe);if(cu!==s.so&&cu)am?.so(true);}
  if (di&&tay&&!t.xe.eClutch&&!s.tat&&s.so&&s.v<.72&&!cho&&s.clutch<.38&&ga<.13){
    s.tre=(s.tre||0)+dt;
    if(s.tre>.49){s.tat=true;baoLai("Tắt máy · bóp côn rồi nhấn ga");}
  }else s.tre=0;
  const netOK=!s.so||!di||cho||(s.v<.9&&!ga&&(t.xe.cvt||t.xe.eClutch||mode==="auto"));
  const blip=netOK&&(t.netCon>0||phim.net);
  t.netCon=Math.max(0,t.netCon-dt);
  if(tay&&di&&s.so===1&&conCu>.62&&s.clutch<=.62&&s.tua>t.xe.bam*1.15){ // thả côn khi máy đang gầm: đà bánh đà đẩy xe vọt, kể cả khi không giữ ga
    s.tuaDePa=s.tua;s.dePa=Math.min(.92,.38+s.tua/t.xe.cat*.55);
  }
  const giuSo=s.so;
  if (!di) s.so=0;
  const autoClutch=t.xe.eClutch&&s.v<2.2&&ga<.09?.94:0;
  const loi=tienXe(s,t.xe,{ga,phanh,ham:bo.ham,lyHop:blip?1:Math.max(s.clutch,autoClutch),
    tuaTuDo:blip?.94:undefined, keo:!!phim.keo&&di, ghi:!!phim.ghi, nup:!!t.nup,doc:doDoc,can:d.kc>0?Math.min(2.2,.5+d.kc*.3)*Math.min(1,s.v/8):0},dt);
  if(!di)s.so=giuSo;
  const dichNhiet=38+(s.tat?0:33+ga*17+12*(s.tua/t.xe.cat))+Math.min(15,s.nhiet*11);
  t.nhietDongHo+=(dichNhiet-t.nhietDongHo)*dt*.055;
  // Xăng tính theo công suất máy đang ra (~0,45 L mỗi kWh), bình xe số 4,2 L, PKL 14 L; nhanh gấp 8 lần ngoài đời như ắc quy.
  const binh=t.xe.binh||4.2, xangCu=t.fuel;
  if(!s.tat)t.fuel=Math.max(0,t.fuel-t.xe.cs*(.05+ga*Math.min(1.2,s.tua/t.xe.csTua))*.34/3.6e6*8/binh*100*dt);
  if(!s.tat&&t.fuel<=0){s.tat=true;baoLai("Hết xăng! Dắt xe tới cây xăng");}
  const cay=pho.cayXang?.(t.x,t.z);
  if(xangCu>=15&&t.fuel<15)baoLai(cay?`Sắp hết xăng · cây xăng gần nhất ${Math.round(cay.kc)} m`:"Sắp hết xăng");
  if(cay&&cay.kc<14&&s.v<.6&&t.fuel<99.5){t.fuel=Math.min(100,t.fuel+dt*14);baoLai(`Đang đổ xăng · ${cay.ten} · ${Math.round(t.fuel)}%`);}
  const pinCu=t.pin;
  t.pin=buocDien(pinCu,t.xe,{pha:tinHieuPho.batDen(),tro:tinHieuPho.batTro(),no:!s.tat,tua:s.tua},dt);
  if(pinCu>=.2&&t.pin<.2)baoLai("Ắc quy yếu · tắt pha hoặc trợ sáng");
  if (loi&&!MIS.bat("vung")) return nga("Lật xe!");
  if(MIS.bat("nhanh")&&di&&ga&&s.so) s.v+=ga*10*Math.max(0,1-s.v/90)*dt;
  // Xe khác vượt sát mà nhanh hơn nhiều: nghe vút qua, xe mình bị luồng gió đẩy lắc (nhẹ thì lắc, cận quá thì té).
  for(const b of doiThu){
    const dx=b.x-t.x,dz=b.z-t.z,kc=Math.hypot(dx,dz),hon=b.s.v-s.v;
    if(kc>4.5||hon<7){if(kc>9)b.vutQua=false;continue;}
    if(b.vutQua)continue;b.vutQua=true;
    am.vut?.(Math.min(1,hon/25));
    const ngang=Math.abs(-n*dx+c*dz);
    if(ngang<1.9&&hon>11){t.lacGio=Math.min(1,(hon-11)/18)*(1.9-ngang)/1.2*Math.sign(-n*dx+c*dz||1);baoLai("Bị xe vượt sát · xe lắc!");}
  }
  if(t.lacGio){t.huong=goc(t.huong-t.lacGio*Math.sin(performance.now()/70)*.9*dt);t.nghieng+=t.lacGio*.6*dt*(s.v<9?1:.4);t.lacGio*=Math.exp(-dt*2.2);if(Math.abs(t.lacGio)<.02)t.lacGio=0;else if(Math.abs(t.lacGio)>.75&&s.v<12)return nga("Bị gió xe vượt sát đẩy té!");}
  const lui=s.v<.1&&phanh&&!ga&&di&&!tay, v=lui?-1.2:s.v;
  const benCua = kep(1.12 - (t.xe.khoi - 150) / 530 + (t.xe.con ? .035 : 0), .78,1.17);
  const bam = bo.doBam*benCua*(d.kc>.45?.65:1);
  const muon = t.lai * Math.min(Math.abs(v) / (3.2/benCua), (s.goc > .05 ? 2.4 : 7.8 * bam) / Math.max(Math.abs(v), 1)) * (lui ? -1 : 1);
  // Xe nghiêng trước rồi mới ôm cua theo độ nghiêng; chạy chậm thì bẻ lái trực tiếp.
  t.vNghieng=(t.vNghieng||0)+((Math.atan(muon*v/G)-t.nghieng)*120-(t.vNghieng||0)*20)*dt;
  t.nghieng+=t.vNghieng*dt;
  const theo=kep((v-4)/6,0,1), quay=muon*(1-theo)+(theo?G*Math.tan(t.nghieng)/v*theo:0);
  t.huong = goc(t.huong + (quay + (bo.lac||0)*.20) * dt);
  let x = t.x + c * v * dt, z = t.z + n * v * dt;
  const mui = lui ? -.4 : 1.45;
  if(di&&!lui&&s.v>0&&giaoThong){
    let gioiHan=giaoThong.canDuong(x+c*mui,z+n*mui,t.huong,yXe(t));
    for (const b of doiThu) {
      if(Math.abs(yXe(t)-yXe(b))>1.35)continue;
      if(Math.hypot(x+c*mui-b.x,z+n*mui-b.z)<1.06) gioiHan=Math.min(gioiHan,Math.max(0,b.s.v*Math.cos(b.huong-t.huong)));
    }
    if(s.v-gioiHan>6.6) return nga("Va chạm!");
    if(s.v>gioiHan){
      s.v=Math.min(s.v,gioiHan+.85);
      x=t.x+c*s.v*dt;z=t.z+n*s.v*dt;
    }
  }
  if ((d.d?.ham||y<-.4) && chamVachHam(x+c*.6,z+n*.6,t.huong,y)){
    if(s.v>7)nga("Va tường hầm!");else s.v=0;
  }
  else if (y>-.4 && (cuaNon?.cham(x+c*mui,z+n*mui) || d.kc > -.4 && pho.chamNha(x + c * mui, z + n * mui))) { if (s.v > 7) nga(pho.tong || "Tông nhà!"); else s.v = 0; }
  else if (y>-.4 && d.kc > 2.6 && pho.chamNuoc(x, z)) nga("Rớt xuống nước!");
  else if (pho.ngoai(x, z)) { if (pho.capNhat) s.v = 0; else veDuong(); } // ô phía trước chưa tải xong thì dừng chờ
  else { t.x=x;t.z=z;t.y=caoPho(x,z,t.huong,y); }
  if (s.goc > .12) { t.boc += dt; t.bocDai += s.v * dt; t.bocNhat = Math.max(t.bocNhat, t.boc); } else if (!s.goc) t.boc = t.bocDai = 0;
  t.tocNhat = Math.max(t.tocNhat, s.v * 3.6);
  t.di += s.v * dt;
  if (pho.lo.length) tinhTien(t);
}
// Vị trí trên vòng đua: chỉ dò quanh chỗ cũ nên chạy tắt không được tính.
function tinhTien(t) {
  const n = pho.lo.length;
  let gan = 1e9, k = 0;
  for (let j = -6; j < 26; j++) { if (!pho.vong && (t.i + j < 0 || t.i + j >= n)) continue; const p = diem(t.i + j), kc = (p[0] - t.x) ** 2 + (p[1] - t.z) ** 2; if (kc < gan) { gan = kc; k = j; } }
  t.lac = Math.sqrt(gan);
  if (t.lac < 26) { t.i = (t.i + k + n) % n; t.qd += k * 4; }
}
// Núp gió: mặc định ngồi thẳng. Đang trên 180 km/h mà ngồi bật dậy thì gió quật ngã xe.
function nupGio() {
  if (!toi || toi.nga || trangThai === "gara") return;
  if (toi.nup && toi.s.v > 50) { toi.nup = false; return nga("Ngồi bật dậy ở tốc độ cao!"); }
  toi.nup = !toi.nup;
  baoLai(toi.nup ? "Núp gió" : "Ngồi thẳng");
  document.querySelector('#nut [data-phim="nup"]')?.classList.toggle("bat", toi.nup);
}
// Giữ để quay đầu nhìn các xe phía sau.
function nhinSau(bat) { gocXem.giu = bat; if (bat) { gocXem.ngang = Math.PI; gocXem.doc = 0; } }
// Đạp xe đối thủ đang chạy sát bên: đối thủ loạng choạng, mất ga khoảng 2,5 giây.
let hoiDap = 0;
function dapNgang() {
  if (!toi || trangThai !== "dua" || toi.nga || performance.now() < hoiDap) return;
  hoiDap = performance.now() + 1200;
  const c = Math.cos(toi.huong), n = Math.sin(toi.huong);
  const b = doiThu.find(d => { const dx = d.x - toi.x, dz = d.z - toi.z; return !d.xong && Math.abs(dx * c + dz * n) < 2 && Math.abs(-dx * n + dz * c) < 2.4; });
  if (!b) return baoLai("Hụt!");
  b.choang = 2.5; b.s.v *= .55; baoLai("Đạp trúng!");
}
function buocDoiThu(t, dt) {
  const n = pho.lo.length, o = Math.floor(t.qd / 4), i = o + pho.dau, u = t.qd / 4 - o, p = diem(i), q = diem(i + 1), s = t.s;
  if (trangThai === "dem" || gio < t.tre) return; // máy cũng cần thời gian phản xạ khi đèn xanh
  const muon = pho.toc[pho.vong ? (i + 1 + n) % n : kep(i + 1, 0, n - 1)] * t.gioi * (MIS.bat("cham") ? .5 : 1);
  tuSo(s, t.xe);
  const choang = (t.choang = Math.max(0, (t.choang || 0) - dt)) > 0;
  tienXe(s, t.xe, { nup: s.v > 20, ga: !choang && !t.xong && s.v < muon ? t.gioi : 0, phanh: choang ? .5 : t.xong || s.v > muon + 1 ? .75 : 0 }, dt);
  s.goc = Math.min(s.goc, .3);
  // Kẹt sau xe chậm hơn (kể cả xe mình): bên cạnh trống thì lách sang vượt, không thì nối đuôi.
  const bien = le => le * kep(p[2] / 7, .4, 1.2);
  const xe = [...doiThu.filter(b => b !== t && !b.xong).map(b => [b.qd - t.qd, b.le, b.s.v]), [toi.qd - t.qd, (-(toi.x - p[0]) * Math.sin(p[3]) + (toi.z - p[1]) * Math.cos(p[3])) / kep(p[2] / 7, .4, 1.2), toi.s.v]];
  t.leDich ??= t.le;
  for (const [gap, le, v] of xe) {
    if (gap <= 0 || gap > 4 + s.v * .8 || Math.abs(le - t.le) > 1.2) continue;
    const ben = t.leDich > 0 ? -1.5 : 1.5;
    if (Math.abs(t.le - t.leDich) < .2 && v < muon - 1 && !xe.some(([g, l]) => Math.abs(l - ben) < 1.2 && g > -4 && g < gap + 5)) t.leDich = ben;
    if (gap < 9) s.v = Math.min(s.v, Math.max(0, v + (gap - 3.15) * 2), Math.max(0, gap - 2.7) / dt);
  }
  t.le += kep(t.leDich - t.le, -2.2 * dt, 2.2 * dt);
  t.qd += s.v * dt;
  const h = p[3] + goc(q[3] - p[3]) * u, quay = goc(h - t.huong) / dt, le = bien(t.le);
  t.huong = h;
  t.x = p[0] + (q[0] - p[0]) * u - Math.sin(h) * le;
  t.z = p[1] + (q[1] - p[1]) * u + Math.cos(h) * le;
  t.nghieng += (kep(Math.atan(quay * s.v / G), -.8, .8) - t.nghieng) * Math.min(1, dt * 5);
  if (choang) t.nghieng = Math.sin(t.choang * 14) * .35;
  if (!t.xong && t.qd >= pho.dai) t.xong = gio;
}

// ---------- Màn hình ----------
const so1 = v => v.toFixed(1).replace(".", ","), chuGio = t => { t = Math.round(t * 10) / 10; return `${Math.floor(t / 60)}:${so1(t % 60).padStart(4, "0")}`; }; // làm tròn trước, khỏi ra 0:60,0
const dat = (id, chu) => { if ($(id).textContent !== chu) $(id).textContent = chu; };
const cham = matchMedia("(pointer: coarse)");
let nhacTu = 0, nhacCu = "";
function loiNhac(dt) {
  const s = toi.s, len = cham.matches ? "Lên số" : "E", ve_ = cham.matches ? "Về số" : "Q";
  let chu = "", ngay = true; // ngay: hiện liền, không chờ
  if (toi.nga || trangThai === "xong") chu = "";
  else if (pho.capNhat && pho.ngoai(toi.x + Math.cos(toi.huong) * 3, toi.z + Math.sin(toi.huong) * 3)) chu = "Đang tải đường phía trước…";
  else if (toi.canhBao?.den>performance.now()) chu=toi.canhBao.chu;
  else if (toi.thang?.abs) chu="ABS đang can thiệp";
  else if (toi.thang?.khoaSau) chu="Bánh sau đang trượt";
  else if (s.tat) chu="Tắt máy · bóp côn rồi nhấn ga";
  else if (!s.so && cheDoLai()!=="auto") chu = `Đang ở số N. Bấm ${toi.xe.con ? ve_ : len} để vào số 1`;
  else if (trangThai === "dem") chu = toi.xe.cvt ? "Chờ đèn" : "Vào số 1 rồi, chờ đèn";
  else if (toi.boc > .25) chu = `Bốc đầu ${so1(toi.boc)} giây, ${Math.round(toi.bocDai)} m`;
  else if (toi.lac > 26) chu = globalThis.phongDua?.dangChoi() ? "Lạc đường. Quay lại đường đua theo bản đồ nhỏ." : cham.matches ? "Lạc đường. Chạm vào đây để về vòng đua" : "Lạc đường. Bấm R để về vòng đua";
  else {
    ngay = false;
    if (toi.xe.cvt || cheDoLai()==="auto") chu = "";
    else if (s.tua > toi.xe.cat - 400 && s.ga > .8 && s.so < toi.xe.ti.length) chu = `Hết số ${s.so} rồi, lên số (${len})`;
    else if (s.so > 1 && s.ga > .8 && s.v < vTheoTua(toi.xe, s.so, toi.xe.bam)) chu = `Máy ì, về số (${ve_})`;
  }
  nhacTu = chu === nhacCu ? nhacTu + dt : 0;
  nhacCu = chu;
  dat("nhac", ngay || nhacTu > .45 ? chu : "");
  $("nhac").style.pointerEvents = toi.lac > 26 && !globalThis.phongDua?.dangChoi() ? "auto" : "";
}
let luc = 0;
function veHud(dt) {
  const truocToi = d => d.xong || toi.xong ? (d.xong || 1e9) < (toi.xong || 1e9) : d.qd > toi.qd;
  const doi = globalThis.phongDua?.dangChoi() ? phongDua.ban() : doiThu; // đua phòng thì tính với bạn bè
  toi.hang = 1 + doi.filter(truocToi).length;
  const hang = `${toi.hang}<small>/${doi.length + 1}</small>`;
  if ($("hang").innerHTML !== hang) $("hang").innerHTML = hang;
  const chu = GIAO.bat ? chuGiao() : !pho.lo.length ? `${so1(toi.di / 1000)} km` : `${chuGio(gio)} <i>còn ${so1(Math.max(0, pho.dai - toi.qd) / 1000)} km</i>`;
  if($("gio").innerHTML!==chu)$("gio").innerHTML=chu;
  if (pho.tenPho) { if ((luc += dt) > .3) { luc = 0; const ten = toi.d?.d?.ham && yXe(toi)<-.7 ? toi.d.d.ten : pho.tenPho(toi.x, toi.z); if (ten) dat("pho", ten); } }
  else if (toi.d?.kc < 6 && toi.d.d.ten) dat("pho", toi.d.d.ten);
  loiNhac(dt);
  // Bản đồ thu nhỏ chỉ cần 30 Hz; cảnh và vật lý vẫn ở nhịp riêng.
  const hieu=performance.now();
  if(dt && hieu-nhatBanDo<1000/30)return;
  nhatBanDo=hieu;
  const g = $("ban-do").getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 300, 300);
  g.translate(150, 150); g.rotate(-may.userData.huong - Math.PI / 2);
  g.drawImage(nenBanDo, -(toi.x - nenBanDo.x0) * TL, -(toi.z - nenBanDo.z0) * TL);
  g.fillStyle = "#ffd66b";
  for (const t of doi) { g.beginPath(); g.arc((t.x - toi.x) * TL, (t.z - toi.z) * TL, 7, 0, 7); g.fill(); }
  veGiao(g);
  if (XE_MA.xe) { g.fillStyle = "#8fdcff"; g.beginPath(); g.arc((XE_MA.xe.x - toi.x) * TL, (XE_MA.xe.z - toi.z) * TL, 6, 0, 7); g.fill(); }
  g.rotate(toi.huong); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(13, 0); g.lineTo(-9, 9); g.lineTo(-5, 0); g.lineTo(-9, -9); g.fill();
}
function datMay(dt, t) {
  const u = may.userData, doc = innerHeight > innerWidth;
  truyenGocXem(dt);
    u.huong = goc(u.huong + goc(toi.huong - u.huong) * Math.min(1, dt * 4.5));
  const nguoiLai=gocLai&&!toi.nga;
  toi.mh.thanTren.visible=!nguoiLai;
  toi.mh.guong.visible=toi.mh.dongHo.nhom.visible=nguoiLai;
  document.body.classList.toggle("tren-xe",nguoiLai);
  if(nguoiLai){datMat(toi,may,doc,dt,t); may.position.y+=yXe(toi);}
  else{
    const y=yXe(toi), ham=y<-.7, xa=gocMay==="xa"&&!ham, v=toi.s.v;
    const keo={gan:.72,tb:1,xa:1.4,ratXa:1.9}[tamMay]||1; // tầm máy quay người chọn
    let r=((xa?(doc?14:17):doc?5.4:4.5)+v*(xa?.062:.036))*keo;
    u.chui=(u.chui||0)+((giamDong?0:kep(toi.s.a*.075,-.75,.9))-(u.chui||0))*Math.min(1,dt*5); // ga mạnh: máy bị giật lùi như bị đẩy lưng
    r+=u.chui;
    const h=u.huong+gocXem.ngang*(xa?.85:1), c=Math.cos(h), n=Math.sin(h);
    const rung=giamDong||xa?0:Math.min(.025,v*.0007), hong=Math.min(1,toi.s.goc*1.6)*(xa?0:2.0);
    // Không chui qua mặt tiền khi chuyển sang góc xa; trong hầm tự hạ chiều cao.
    if(!ham)for(let i=1;i<=9;i++){
      const u0=r*i/9;
      if(pho.chamNha(toi.x-c*u0,toi.z-n*u0)){r=Math.max(2,u0-1.1);break;}
    }
    const x=toi.x+c*(.6-r)-n*hong,z=toi.z+n*(.6-r)+c*hong;
    const yDuong=ham?caoPho(x,z,u.huong,y):y, yCam=Math.abs(yDuong-y)<2?yDuong:y;
    const cao=(xa?(doc?7.1:8.4):ham?1.65:doc?2.25:1.9)*(ham?1:.7+keo*.3);
    may.position.set(x+(Math.random()-.5)*rung,yCam+cao+(Math.random()-.5)*rung,z);
    const tien=xa?12:5;
    const hn=gocXem.ngang>3?h:u.huong; // đang nhìn sau: nhìn qua người lái về phía sau
    may.lookAt(toi.x+Math.cos(hn)*tien,y+(xa?1.15:1.45)+toi.s.goc*.5-gocXem.doc*tien,toi.z+Math.sin(hn)*tien);
    if(!giamDong&&!xa)may.rotateZ(toi.nghieng*.075);
    may.fov=(xa?(doc?77:70):doc?66:56)+(giamDong?0:Math.min(xa?8:14,v*.38)+Math.max(0,u.chui)*6);
  }
  may.updateProjectionMatrix();
  troi.position.copy(may.position);
}
let tranMuiTen, luaMuiTen=-1, nhatBanDo=-Infinity;
function datMuiTen(t) { // mũi tên chỉ đường nằm trên mặt đường phía trước
  const lo = GIAO.lo || pho.lo;
  muiTen.visible = trangThai !== "gara" && lo.length > 0;
  if (!muiTen.visible) return;
  const dauMoi=Math.ceil((GIAO.lo?GIAO.i:toi.i)/3)*3;
  if(dauMoi!==luaMuiTen){
    const M=tranMuiTen??=new THREE.Matrix4();
    luaMuiTen=dauMoi; muiTen.material.color.setHex(GIAO.lo ? 0xffa62b : 0x7cc7f7);
    for(let k=0;k<9;k++){
      const p=diem(dauMoi+3+k*3,lo);
      muiTen.setMatrixAt(k,M.makeRotationY(-p[3]).setPosition(p[0],.04+caoPho(p[0],p[1],p[3]),p[1]));
    }
    muiTen.instanceMatrix.needsUpdate=true;
  }
  muiTen.material.opacity=.8+(giamDong?0:Math.sin(t/160)*.15);
}

function bayChim(t) {
  if(!chimPho){
    const T=THREE, vl=new T.MeshBasicMaterial({color:0x2a2d30,side:T.DoubleSide});
    const h=new T.BufferGeometry();
    h.setAttribute("position", new T.Float32BufferAttribute([0,0,0,-.18,0,.45,.32,0,.17],3));
    chimPho=Array.from({length:giamDong?4:8},()=>{
      const g=new T.Group(), a=new T.Mesh(h,vl), b=new T.Mesh(h,vl); b.scale.z=-1;g.add(a,b);canh.add(g);return {g,a,b};
    });
  }
  const s=t*.001, h=s*.14, cx=toi.x+Math.cos(h)*38, cz=toi.z+Math.sin(h)*38;
  chimPho.forEach(({g,a,b},i)=>{g.visible=true; g.position.set(cx+i*1.2,18+i*.42+Math.sin(s+i)*.5,cz+(i%3-1)*2.2+i*.45);g.rotation.y=-h-1.7;const r=Math.sin(s*10+i*.8)*.65; a.rotation.x=r;b.rotation.x=-r;});
}

// Bảng đang che game thì game đứng lại; đang đua phòng thì không được dừng.
const doc = matchMedia("(orientation: portrait) and (max-width: 650px) and (any-pointer: coarse)");
function nhanLaiPhim(){
  for(const k in phim)phim[k]=0;
  document.querySelectorAll('#nut .nhan').forEach(n=>n.classList.remove("nhan"));
}
if(doc.addEventListener)doc.addEventListener("change",nhanLaiPhim);else doc.addListener(nhanLaiPhim);

const dangMoHop = () => $("the-gioi").open ||
  ($("xoay")?.open || $("huong-dan").open || $("dung").open) && !globalThis.phongDua?.dangChoi();
let truoc = 0, net = 1; // net: hệ số độ nét, máy đuối thì MucHinh hạ dần
function khung(t) {
  requestAnimationFrame(khung);
  const that = (t - truoc) / 1000, dt = Math.min(.1, that);
  truoc = t;
  if (!pho) return;
  if(trangThai==="gara"){
    if(pho.nhom.visible)am?.cap(toi.s,toi.xe,false);
    pho.nhom.visible=false;
    chimPho?.forEach(({g})=>g.visible=false);
    veSan();
    return;
  }
  pho.nhom.visible=true;
  cuaNon?.cap(toi,!dangMoHop());
  if (!dangMoHop() && !cuaNon?.dangMo) {
    if (trangThai === "dem") {
      demNguoc = globalThis.phongDua?.dangChoi() ? (phongDua.choDua()+.6) : demNguoc-dt;
      const chu = demNguoc <= .6 ? "ĐI!" : String(Math.ceil(demNguoc - .6));
      if ($("lon").textContent !== chu) { $("lon").textContent = chu; am.bip(chu === "ĐI!"); }
      if (demNguoc <= .6) { trangThai = "dua"; setTimeout(() => { if ($("lon").textContent === "ĐI!") $("lon").textContent = ""; }, 900); }
    }
    // Chia đều mỗi khung thành bước ~1/120 s: bước cố định làm khung lúc 1 lúc 3 bước, xe nhích giật.
    for (let n = Math.max(1, Math.round(dt * 120)), b = dt / n, i = 0; i < n; i++) {
      if (trangThai === "dua") gio = globalThis.phongDua?.dangChoi() ? phongDua.tinhGio() : gio + b;
      buocToi(b);
      for (const d of doiThu) buocDoiThu(d, b);
    }
    datXe(toi, dt);
    doiThu.forEach(d => datXe(d, dt));
    if (trangThai === "dua" && pho.lo.length && !globalThis.phongDua?.dangChoi()) { ghiMa(gio); chayMa(gio, dt); }
    chayGiao(dt, t);
    veHud(dt);
    if (trangThai === "dua" && pho.lo.length && toi.qd >= pho.dai && !globalThis.phongDua?.dangChoi()) ketThuc();
    const doiO=pho.capNhat?.(toi.x, toi.z, toi.huong);
    if(doiO){veBanDo();datTroi()}
    giaoThong?.capNhat(dt,doiThu,doiO,gocLai);
    am?.rit(toi.nga||dangMoHop()?0:kep((-toi.s.a-11)/14,0,1)*kep(toi.s.v/9,0,1));
  }
  globalThis.phongDua?.cap(dt,t);
  am?.cap(toi.s, toi.xe, trangThai !== "gara" && !toi.nga && !document.hidden && !dangMoHop());
  am?.tiengPho(!document.hidden&&!dangMoHop()?giaoThong?.xe:[],toi);
  kho.nuoc?.map.offset.set(t / 60000, t / 90000);
  if (may2) may2.rotation.y = t / 600000;
  datMay(dt, t);
  updateDongHo(toi,{...tinHieuPho.doc(),tripM:toi.di,fuel:toi.fuel,pin:toi.pin,temp:toi.nhietDongHo,
    highBeam:tinHieuPho.batDen(),light:true,engine:!toi.s.tat,muted:am?.im},true);
  bayChim(t);
  if (mua) { DoHoa.G.uGio.value += dt; mua.bat = yXe(toi) > -.55; mua.step(dt); }
  datMuiTen(t);
  capNang();
  soiGuong(toi,t);
  // Máy yếu thì giảm độ nét cho đỡ giật. Làm trước khi vẽ: đổi cỡ sẽ xoá khung hình, vẽ sau mới không nháy đen.
  if (net !== MucHinh.giam) { net = MucHinh.giam; coMan(); }
  if (coHau()) { hau.bat({ ao: MucHinh.tuy.ao !== 0 && !cham.matches && net > .75, tia: false }); hau.ve(canh, may); }
  else { ve.toneMappingExposure = PHOI; ve.render(canh, may); }
}
// Hậu kỳ dùng chung với Loạn chiến (../do-hoa.js): quầng sáng đèn, bóng khe, đường ướt soi bóng. Máy đuối thì tự bỏ.
const PHOI = 1.12, stHau = { phoi: PHOI, sang: 1, dem: false, nang: null, guong: null };
let hau = null, mua = null;
const coHau = () => hau && net > .6 && (doHoa === "dep" || doHoa === "auto" && !cham.matches);
const rangCua = () => MucHinh.tuy.rang ?? (cham.matches ? 2 : 4);
let khoHau = null;
function taoHau() {
  const G = DoHoa.G, kho = khoHau = { T: THREE, renderer: ve, muc: { ten: cham.matches ? "vua" : "cao", hau: true, msaa: rangCua(), ao: true, tia: true }, khiDoi: new Set() };
  stHau.nang = new THREE.Vector3(); G.uTroi.value = new THREE.Color(); G.uHuong.value = new THREE.Vector2(2.2, 1.1);
  hau = DoHoa.hauKy(kho, stHau); mua = DoHoa.hatBay(kho, canh); datTroi();
}
// Chạy lúc mở trang và mỗi lần đổi đồ hoạ, kể cả đang đua.
let troiSoi = null;
function apMuc() {
  const dep = doHoa !== "thap";
  if (dep && !troiSoi) {
    const g = new THREE.SphereGeometry(50, 32, 16), mau = [], c = new THREE.Color();
    for (let i = 0; i < g.attributes.position.count; i++) {
      const y = g.attributes.position.getY(i) / 50;
      c.set(y > 0 ? 0x9cc4ef : 0x5a5348).lerp(new THREE.Color(0xeef3f8), Math.max(0, 1 - Math.abs(y) * 3)).toArray(mau, i * 3);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(mau, 3));
    const vom = new THREE.Scene(), pm = new THREE.PMREMGenerator(ve);
    vom.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })));
    troiSoi = pm.fromScene(vom, .04).texture;
    pm.dispose(); g.dispose();
  }
  canh.environment = dep ? troiSoi : null; canh.environmentIntensity = .7;
  ve.toneMapping = dep ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; ve.toneMappingExposure = PHOI;
  canh.fog.density = {dep:.0011,auto:cham.matches?.0019:.0015}[doHoa]||.0026; // ngoài đời trời trong nhìn xa cả cây số
  may.far = dep ? 2400 : 1000; may.updateProjectionMatrix();
  nang.shadow.mapSize.setScalar(MucHinh.tuy.bong||(cham.matches?(sieu?2048:doHoa==="dep"?1024:768):(doHoa==="dep"?4096:1536)));
  nang.shadow.map?.dispose(); nang.shadow.map = null;
  // Mây: một tấm trên đầu, vẽ sau trời trước mọi thứ khác, xoay chậm.
  if (dep && !may2) {
    const tex = veTranh(THREE, 512, 512, g => {
      for (let i = 0; i < 26; i++) {
        const cx = 40 + Math.random() * 432, cy = 40 + Math.random() * 432;
        for (let k = 0; k < 6; k++) {
          const x = cx + (Math.random() - .5) * 70, y = cy + (Math.random() - .5) * 26, r = 14 + Math.random() * 30, gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      // mờ dần ra mép để không thấy cạnh tấm
      g.globalCompositeOperation = "destination-in";
      const m = g.createRadialGradient(256, 256, 50, 256, 256, 220); m.addColorStop(0, "#fff"); m.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = m; g.fillRect(0, 0, 512, 512);
    }, false);
    may2 = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(Math.PI / 2).translate(0, 160, 0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); // vật trong suốt vẽ sau cùng nên phải xét chiều sâu, không thì mây đè lên tán cây
    may2.renderOrder = -99; may2.frustumCulled = false; troi.add(may2);
  }
  if (may2) may2.visible = dep;
  if (dep && !hau) return taoHau();
  if (hau && khoHau.muc.msaa !== rangCua()) { khoHau.muc.msaa = rangCua(); for (const f of khoHau.khiDoi) f(); }
  datTroi();
}
MucHinh.khiDoi = () => { if (!muiTen) return location.reload(); docMuc(); doiHinhThap(doHoa === "thap"); net = 1; apMuc(); coMan(); };
function ketThuc() {
  toi.xong = gio;
  veHud(0);
  thaDieuKhien();
  trangThai = "xong";
  $("nhac").textContent = "";
  $("ket-qua").querySelector("h2").textContent = toi.hang === 1 ? "Về nhất!" : `Về thứ ${toi.hang}`;
  const kl = luuMa(gio), lech = Math.abs(gio - kl.cu);
  const [sao, saoMoi] = SN.man ? ketChang() : [[], 0], ke = SN.man && changKe();
  $("kq-sao").hidden = !SN.man; $("kq-sao").replaceChildren(...sao);
  $("kq-ke").hidden = !ke; $("dua-lai").classList.toggle("chinh", !ke);
  globalThis.HoSo?.ghi({ game: "dua-xe", thang: toi.hang === 1, kl: kl.moi && kl.cu > 0, sao: saoMoi }, 500);
  $("ket-qua").querySelector("dl").innerHTML = [["Thời gian", chuGio(gio)], ["Kỷ lục của bạn", !kl.cu ? "Lượt đầu, đã lưu xe ma" : kl.moi ? `Mới! Nhanh hơn ${lech.toFixed(2)} giây` : `${chuGio(kl.cu)} (chậm hơn ${lech.toFixed(2)} giây)`], ["Tốc độ cao nhất", `${Math.round(toi.tocNhat)} km/h`], ["Bốc đầu lâu nhất", toi.bocNhat ? `${so1(toi.bocNhat)} giây` : "Chưa bốc"]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  THACH.ket($("dua-lai").parentNode, { w: 1, g: Math.round(gio * 1000) / 1000, h: 0, x: chonLua.xe }, goiMa(XE_MA.ghi));
  $("ket-qua").showModal(); $(ke ? "kq-ke" : "dua-lai").focus(); // đừng để ô nhập tên bật bàn phím điện thoại
}
function coMan() {
  xem.daVe=null;
  const ratio=doHoa==="thap"?MucHinh.net():doHoa==="dep"?sieu?MucHinh.net():Math.min(devicePixelRatio,2.5)*net*(MucHinh.tuy.net??100)/100:Math.min(devicePixelRatio,1.7)*net*(MucHinh.tuy.net??100)/100;
  ve.setPixelRatio(ratio);
  ve.setSize(innerWidth, innerHeight, false); hau?.co();
  may.aspect = innerWidth / innerHeight;
}

// Đổ bóng trên lớp nền phẳng, tập trung bóng ở 45 m đường ngay trước xe.
function capNang(){
  const y=yXe(toi), u=Math.cos(toi.huong), v=Math.sin(toi.huong), ham=y<-.55;
  if(!denHam){denHam=new THREE.PointLight(0xffe4ba,0,15,2);canh.add(denHam);}
  denHam.intensity=ham?12:0;denHam.position.set(toi.x+u*2.8,y+1.3,toi.z+v*2.8);
  const bat=!ham && doHoa!=="thap" && MucHinh.tuy.bong!==0 && chonLua.troi!=="dem" && net>.65;
  if(nang.castShadow!==bat){
    nang.castShadow=bat;
    bongNang.visible=bat;
  }
  const [,,x,yy,z]=TROI[chonLua.troi].nang;
  const a=Math.round(toi.x+Math.cos(toi.huong)*17), b=Math.round(toi.z+Math.sin(toi.huong)*17);
  nang.target.position.set(a,0,b);
  nang.position.set(a+x*75,yy*75,b+z*75);
  bongNang.position.set(a,.009,b);
  bongNang.material.opacity=chonLua.troi==="ngay"?.39:.21;
}
// ---------- Trời ----------
// chan: chân trời, cao: đỉnh trời, cam: ráng chiều; lop: độ sáng mặt đường, dem: độ sáng cửa sổ và biển hiệu.
const TROI = {
  ngay: { chan: "#ccdbe2", cao: "#416c9e", cam: "#fff3d6", may: "#edf1f0", nang: [0xfff1d8, 2.9, -.5, .9, .35], vom: [0xd4e6fa, 0x8d8371, 2.1], lop: 1.45, dem: .05, den: 0 },
  chieu: { chan: "#bb9b93", cao: "#324a75", cam: "#ffb27c", may: "#d4b7ae", nang: [0xffb27a, 2.1, -1, .55, .35], vom: [0xa9c6f0, 0x6a5240, 1.7], lop: .84, dem: 1, den: 1 },
  dem: { chan: "#1d2a3d", cao: "#060d1c", cam: "#5a4438", may: "#253244", nang: [0x8fb0e8, .45, -.6, .8, .3], vom: [0x6f8fc0, 0x4a4036, 1.15], lop: .62, dem: 1.25, den: 1 },
};
function datTroi() {
  if (!troi) return;
  const t = TROI[chonLua.troi], c = new THREE.Color();
  const [chan, cao, cam, mayTrang] = [t.chan, t.cao, t.cam, t.may].map(m => new THREE.Color(m));
  const p = troi.geometry.attributes.position, m = troi.geometry.attributes.color;
  const [,,sx,sy,sz] = t.nang, L = Math.hypot(sx,sy,sz);
  const mem = (a,b,x) => { const v=kep((x-a)/(b-a),0,1);return v*v*(3-2*v); };
  for (let i = 0; i < p.count; i++) {
    const x=p.getX(i)/400, y=kep(p.getY(i)/400,0,1), z=p.getZ(i)/400;
    const huongNang=kep((x*sx+y*sy+z*sz)/L,0,1);
    const tay = kep(-x, 0, 1) ** 2 * kep(1 - y * 3, 0, 1) * kep(y * 14, 0, 1);
    c.copy(chan).lerp(cao, mem(0, .82, y)).lerp(cam, tay*(chonLua.troi==="chieu"?.62:.28));
    if(doHoa!=="thap"){
      // Mây nhiều tầng vẽ cùng nền trời; nội suy màu, không có lớp phủ riêng.
      const a=x/(y+.47), b=z/(y+.47);
      const tang=.52*Math.sin(a*3.7+b*1.7)+.26*Math.sin(b*7.4-a*3.2)+.13*Math.cos(a*17+b*3.5);
      const may=mem(.13,.61,tang)*mem(.04,.18,y)*(1-.6*mem(.58,1,y));
      const rang=chonLua.troi==="dem"?0:mem(.91,1,huongNang)*(.12+.33*huongNang**32);
      c.lerp(mayTrang,may*(chonLua.troi==="dem"?.29:.76)).lerp(cam,rang);
    }
    m.setXYZ(i, c.r, c.g, c.b);
  }
  m.needsUpdate = true;
  canh.fog.color.copy(chan).lerp(cam, chonLua.troi==="chieu"?.13:.035);
  if (may2) { may2.material.color.copy(chan).lerp(new THREE.Color(chonLua.troi === "ngay" ? "#fff" : cam), .85); may2.material.opacity = chonLua.troi === "dem" ? .35 : 1; }
  (kho.matUot??={value:0}).value=+!!chonLua.uot;
  if(hau){ const khuya=chonLua.troi==="dem"; stHau.nang.set(sx,sy,sz).divideScalar(L); [stHau.nguong,stHau.quang,stHau.phoi]=khuya?[[.35,1],7,1.55]:chonLua.troi==="chieu"?[[.6,1.4],4,1.3]:[[1.1,2.4],1.5,PHOI]; stHau.guong=chonLua.uot?new THREE.Color().copy(chan).lerp(cao,.38):null; DoHoa.G.uTroi.value.copy(chan).multiplyScalar(khuya?1.6:.5); mua.dat(chonLua.uot&&doHoa!=="thap"?"mua":""); }
  (kho.anhTroi??={value:new THREE.Color()}).value.copy(chan).lerp(cao,.38);
  nang.color.set(t.nang[0]); nang.intensity = t.nang[1]; nang.position.set(...t.nang.slice(2));
  nangG.color.set(t.vom[0]); nangG.groundColor.set(t.vom[1]); nangG.intensity = t.vom[2];
  kho.sangLop = t.lop; kho.sangBien = t.dem < .5 ? 0xffffff : 0xd9d9d9;
  for (const [vl, mau] of kho.mauLop) vl.color.copy(mau).multiplyScalar(t.lop);
  for (const vl of kho.phatSang || []) vl.emissiveIntensity = t.dem;
  if(kho.cuaTiem){
    const {tang1,mo,sang,dong}=kho.cuaTiem;
    const khuya=chonLua.troi==="dem";
    tang1.map=khuya?dong:mo;
    tang1.emissiveMap=khuya?dong:sang;
    if(khuya)tang1.emissiveIntensity=.24;
    pho?.nhom.traverse(o=>{if(o.userData.khanGia)o.visible=!khuya});
  }
  kho.denPho = !!t.den;
  if (kho.quang) kho.quang.visible = kho.denPho; // ban ngày bỏ lượt vẽ quầng sáng
  kho.bong?.color.set(kho.denPho ? 0xffffff : 0x858a91);
  kho.hinh?.xeDau?.setDrawRange(0, t.den ? 0 : Infinity); // buổi tối không có xe đậu
  kho.sangDen = t.den ? 1 : .25; // đèn pha ban ngày mờ hẳn
}

// ---------- Bản đồ thế giới ----------
let bdTG, ghim;
async function moBanDo() {
  if(globalThis.phongDua?.trongPhong()){phongDua.mo();return;}
  if(!hoiDiDong(3, " để mở bản đồ thế giới, kéo xem thêm thì tốn thêm"))return;
  const hop = $("the-gioi"), bao = chu => { $("tg-bao").textContent = chu; };
  thaDieuKhien();
  hop.showModal();
  const day = pho?.nguoc && toi ? pho.nguoc(toi.x, toi.z) : chonLua.noi.toa || [10.90396, 106.84979];
  try {
    if (!window.maplibregl) {
      bao("Đang tải bản đồ…");
      document.head.append(taoThe("link", { rel: "stylesheet", href: "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css" }));
      await new Promise((r, loi) => document.head.append(taoThe("script", { src: "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js", onload: r, onerror: loi })));
    }
  } catch { return bao("Không tải được bản đồ. Kiểm tra mạng rồi mở lại."); }
  if (!bdTG) {
    bdTG = new maplibregl.Map({ container: "tg-ban-do", style: "https://tiles.openfreemap.org/styles/liberty", center: [day[1], day[0]], zoom: 14 });
    bdTG.addControl(new maplibregl.NavigationControl({ showCompass: false }));
    ghim = new maplibregl.Marker({ color: "#d3202a" }).setLngLat([day[1], day[0]]).addTo(bdTG);
    bdTG.on("click", e => { ghim.setLngLat(e.lngLat); chonLua.tenTim = ""; bao("Đã ghim. Bấm Chạy ở đây để tới."); });
  } else { bdTG.resize(); ghim.setLngLat([day[1], day[0]]); bdTG.jumpTo({ center: [day[1], day[0]], zoom: 14 }); }
  chonLua.tenTim = "";
  bao("Chạm vào chỗ muốn tới, hoặc gõ tên để tìm.");
}
$("tg-tim").onsubmit = async e => {
  e.preventDefault();
  const chu = $("tg-chu").value.trim();
  if (!chu || !bdTG) return;
  $("tg-bao").textContent = "Đang tìm…";
  $("tg-kq").replaceChildren();
  try {
    const c = bdTG.getCenter(), r = await (await fetch(`https://photon.komoot.io/api/?limit=5&lat=${c.lat.toFixed(2)}&lon=${c.lng.toFixed(2)}&q=${encodeURIComponent(chu)}`)).json();
    $("tg-bao").textContent = r.features.length ? "Chọn một kết quả:" : "Không thấy chỗ nào. Thử tên khác.";
    $("tg-kq").replaceChildren(...r.features.map(({ properties: p, geometry: { coordinates: [lo, la] } }) => {
      const n = taoThe("button", { type: "button", textContent: [...new Set([p.name, p.district, p.city, p.state, p.country].filter(Boolean))].join(", ") });
      n.onclick = () => { ghim.setLngLat([lo, la]); bdTG.jumpTo({ center: [lo, la], zoom: 15 }); chonLua.tenTim = p.name || ""; $("tg-kq").replaceChildren(); $("tg-bao").textContent = "Đã ghim. Bấm Chạy ở đây để tới."; };
      return n;
    }));
  } catch { $("tg-bao").textContent = "Không tìm được lúc này. Chạm thẳng vào bản đồ cũng được."; }
};
$("tg-chay").onclick = async () => {
  if (!ghim || globalThis.phongDua?.trongPhong()) return;
  const { lat, lng } = ghim.getLngLat().wrap();
  $("the-gioi").close();
  if (trangThai !== "gara") veGaraLai();
  document.querySelectorAll("[name=noi]").forEach(o => { o.checked = false; });
  const noi = chonLua.noi = { ten: chonLua.tenTim || "Chỗ đã ghim", toa: [lat, lng] };
  await doiKhu();
  if (chonLua.noi === noi && pho?.cho && !$("vao-dua").disabled && !$("tai").textContent) vaoDua();
};
$("tg-dong").onclick = () => $("the-gioi").close();
$("mo-ban-do").onclick = $("ban-do-hud").onclick = moBanDo;
function moHuongDan() {
  thaDieuKhien();
  $("huong-dan").showModal();
  try { localStorage.setItem("phoviet.huongdan", "1"); } catch {}
}
$("mo-huong-dan").onclick = moHuongDan;

// ---------- Điều khiển ----------
const BAN_PHIM = { KeyW: "ga", ArrowUp: "ga", KeyS: "phanh", ArrowDown: "phanh", KeyJ:"phanhTruoc", KeyB:"phanhSau", ShiftLeft:"clutch", ShiftRight:"clutch", KeyG: "ghi", KeyA: "trai", ArrowLeft: "trai", KeyD: "phai", ArrowRight: "phai", Space: "keo" };
// Một lệnh có thể được giữ bằng nhiều phím và ngón tay cùng lúc.
const nguonGiu = new Map();
const giuLenh = (k, id, bat) => {
  if (!nguonGiu.has(k)) nguonGiu.set(k, new Set());
  const ds = nguonGiu.get(k);
  if (bat) ds.add(id);
  else if (!ds.delete(id)) return;
  if (k === "sau") nhinSau(ds.size > 0);
  else phim[k] = Number(ds.size > 0);
};
const thaDieuKhien = () => {
  if (nguonGiu.get("sau")?.size) nhinSau(false);
  nguonGiu.clear();
  for (const k in phim) phim[k] = 0;
  for (const n of document.querySelectorAll("#nut button.nhan")) n.classList.remove("nhan");
};
addEventListener("keydown", e => {
  if (e.target?.matches?.("#tim-xe,#loc-nhom-xe")) return;
  if (trangThai === "gara" || trangThai === "xong" || $("the-gioi").open || $("huong-dan").open || $("dung").open || $("hop-phong").open || cuaNon?.dangMo) return;
  if (BAN_PHIM[e.code]) { if(am?.ac?.state==="suspended")am.ac.resume().catch(()=>{}); giuLenh(BAN_PHIM[e.code], e.code, true); e.preventDefault(); }
  else if (e.repeat) return;
  else if (e.code === "KeyP" || e.code === "Escape") moDung();
  else if (e.code === "KeyC") doiGocLai();
  else if (e.code === "KeyV") dapNgang();
  else if (e.code === "KeyN" && !e.repeat) nupGio();
  else if (e.code === "KeyU") giuLenh("sau", e.code, true);
  else if (e.code === "KeyE") dap(1);
  else if (e.code === "KeyQ") dap(-1);
  else if (e.code === "KeyR" && trangThai === "dua" && !globalThis.phongDua?.dangChoi()) veDuong();
  else if (e.code === "KeyM") { am.im = !am.im; am.tat(am.im); }
  else if (e.code === "KeyZ") tinHieuPho.dat(-1);
  else if (e.code === "KeyX") tinHieuPho.dat(1);
  else if (e.code === "KeyH") tinHieuPho.dat(2);
  else if (e.code === "KeyL") tinHieuPho.dat("den");
  else if (e.code === "KeyT") tinHieuPho.dat("tro");
  else if (e.code === "KeyK") tinHieuPho.dat("coi");
  else if (e.code === "KeyF") cuaNon?.mo();
  else if (e.code === "KeyO" && !$("giao-hang").hidden) $("giao-hang").click();
});
addEventListener("keyup", e => { if (BAN_PHIM[e.code]) giuLenh(BAN_PHIM[e.code], e.code, false); if (e.code === "KeyU") giuLenh("sau", e.code, false); });
addEventListener("blur", () => { am?.tiengPho(); if(toi)toi.netCon=0; thaDieuKhien(); });
for (const n of document.querySelectorAll("#nut button")) {
  const k = n.dataset.phim, bat = (v, id) => {
    if(v && am?.ac?.state==="suspended")am.ac.resume().catch(()=>{});

    if (k === "dap") { if (v) dapNgang(); } else if (k === "nup") { if (v) nupGio(); } else if (k === "len" || k === "ve") { if (v) dap(k === "len" ? 1 : -1); } else giuLenh(k, id, v);
    n.classList.toggle("nhan", v || !!nguonGiu.get(k)?.size);
  };
  n.onpointerdown = e => { e.preventDefault(); n.setPointerCapture(e.pointerId); bat(true, e.pointerId); };
  n.onpointerup = n.onpointercancel = n.onlostpointercapture = e => bat(false, e.pointerId);
  n.oncontextmenu = e => e.preventDefault();
}
$("nhac").onclick = () => { if (toi.lac > 26 && !globalThis.phongDua?.dangChoi()) veDuong(); };
$("vao-dua").onclick = () => { if (!SN.man && !KhoDo.co("xe", chonLua.xe)) return KhoDo.mua("xe", chonLua.xe, XE[chonLua.xe].ten, $("vao-dua").onclick); vaoDua(); }; // điện thoại cầm dọc: tự xoay ngang nếu trình duyệt cho
$("giao-hang").onclick = () => GIAO.bat ? hetCa() : batGiao(true);
$("dua-lai").onclick = () => { if (pho.lo.length) return vaoDua(); $("ket-qua").close(); trangThai = "dua"; batGiao(true); }; // hết ca giao hàng thì đứng tại chỗ nhận ca mới
$("ve-gara").onclick = $("kq-gara").onclick = () => globalThis.phongDua?.trongPhong() ? phongDua.mo() : veGaraLai();
$("ket-qua").addEventListener("cancel", veGaraLai);

(async () => {
  khoiPhuc();
  KhoDo.giuCu([["xe", chonLua.xe]]);
  KhoDo.giuCu(Object.values(hoSo).flatMap((h) => Object.entries(h?.mon || {}).map(([k, i]) => ["do", `${k}-${i}`])), "-do");
  veGara();
  rap();
  THREE = Pho3D;
  taoSan(THREE);
  try { ve = new THREE.WebGLRenderer({ canvas: $("man"), alpha:true, antialias: true, powerPreference: "high-performance" }); } catch { $("tai").textContent = "Trình duyệt này không chạy được 3D (WebGL)."; return; }
  await Promise.allSettled([taiPho,document.fonts.load("700 22px 'Be Vietnam Pro'", "Ở"), document.fonts.load("700 74px 'Saira Condensed'")]);
  canh = new THREE.Scene();
  // Ánh sáng kiểu phim (ACES) và bầu trời phản chiếu lên sơn xe, kính, kim loại cho giống thật hơn.
  canh.fog = new THREE.FogExp2(0x8d9bb5);
  may = new THREE.PerspectiveCamera(60, 1, .065, 2400);
  canh.add(nangG = new THREE.HemisphereLight(0xa9c6f0, 0x6a5240, 1.7), nang = new THREE.DirectionalLight(0xffb27a, 2.1));
  ve.shadowMap.enabled=true;
  ve.shadowMap.type=THREE.PCFSoftShadowMap;
  Object.assign(nang.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:.5,far:170});
  nang.shadow.camera.updateProjectionMatrix();
  nang.shadow.bias=-.00022;
  bongNang=new THREE.Mesh(new THREE.PlaneGeometry(140,140).rotateX(-Math.PI/2),new THREE.ShadowMaterial({color:0x131e31,transparent:true,depthWrite:false}));
  bongNang.receiveShadow=true;bongNang.visible=false;bongNang.renderOrder=-2;
  canh.add(nang.target,bongNang);
  const gT = new THREE.SphereGeometry(400, 64, 36);
  gT.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(gT.attributes.position.count * 3), 3));
  troi = new THREE.Mesh(gT, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
  troi.renderOrder = -100; troi.frustumCulled = false;
  const toa = (a, b) => veTranh(THREE, 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, false);
  bongMo = toa("rgba(0,0,0,.9)", "rgba(0,0,0,0)");
  quangDen = toa("rgba(255,240,205,.55)", "rgba(255,240,205,0)");
  chumDen = taoChumDen();
  const mt = new THREE.Shape([[-1.4, -1.3], [.3, 0], [-1.4, 1.3], [-.1, 1.3], [1.6, 0], [-.1, -1.3]].map(q => new THREE.Vector2(...q)));
  muiTen = new THREE.InstancedMesh(new THREE.ShapeGeometry(mt).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7cc7f7, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 9);
  muiTen.frustumCulled = false;
  canh.add(troi, muiTen);
  apMuc();
  addEventListener("resize", coMan);
  // Không dùng mép của viewport đã phóng to hoặc cuộn: chỉ bù thanh trình duyệt.
  const vu=window.visualViewport;
  if(vu&&matchMedia("(any-pointer: coarse)").matches){
    const canhNut=()=>{
      const bu=Math.abs(vu.scale-1)<.01?Math.max(0,innerHeight-vu.height-vu.offsetTop):0;
      document.documentElement.style.setProperty("--le-trinh-duyet",`${Math.round(bu)}px`);
    };
    vu.addEventListener("resize",canhNut,{passive:true});
    vu.addEventListener("scroll",canhNut,{passive:true});
    canhNut();
  }
  coMan();
  requestAnimationFrame(khung);
  doiKhu();
})();
