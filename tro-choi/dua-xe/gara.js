// Sàn trưng bày dùng chung mô hình với đường đua, có bộ đèn riêng.
const xem = { goc:1.08, cao:.16, zoom:1, nguoi:false, anh:new Map() };
function taoSan(T) {
  const san = xem.san = new T.Scene();
  san.add(new T.HemisphereLight(0xe2efff,0xd2aa98,1.45));
  for(const [x,y,z,c,i] of [[3,5,2,0xfff4dd,2.25],[-2,2,-3,0xaaceff,3.4],[-4,1,1,0xff6633,1.5]]){
    const den = new T.DirectionalLight(c,i);
    den.position.set(x,y,z);
    san.add(den);
  }
  // Ảnh phản chiếu của dải đèn trên vỏ sơn, kính và kim loại.
  kho.phanChieu = new T.CubeTexture(Array.from({length:6},(_,i)=>{
    const c=document.createElement("canvas"); c.width=c.height=256;
    const g=c.getContext("2d"), nen=g.createLinearGradient(0,0,0,256);
    nen.addColorStop(0,"#93a4b4"); nen.addColorStop(.55,"#272c38"); nen.addColorStop(.56,"#050709"); nen.addColorStop(1,"#363338");
    g.fillStyle=nen;g.fillRect(0,0,256,256);
    if(i!==3) for(const y of [24,42,110]){
      g.fillStyle=y===110?"#ed9060":"#fff";g.fillRect(4,y,248,y===24?14:5);
    }
    return c;
  }));
  kho.phanChieu.colorSpace=T.SRGBColorSpace;
  kho.phanChieu.needsUpdate=true;
  xem.ban=new T.Group(); san.add(xem.ban);
  xem.may=new T.PerspectiveCamera(30,1,.05,40);
  xem.nho=new T.PerspectiveCamera(25,2,.05,40);
  xem.nho.position.set(.85,1,3.8);xem.nho.lookAt(0,.63,0);
}
function veSan(){
  const {san,ban,may:cam,nho}=xem, t=toi.xe.to||1;
  const ma=[toi.ngoai.id,xem.goc,xem.cao,xem.zoom,xem.nguoi,innerWidth,innerHeight,devicePixelRatio].join("|");
  if(ma===xem.daVe && !toi.xe.mon.gam.doi)return;
  if(toi.ngoai.parent!==ban) ban.add(toi.ngoai);
  toi.ngoai.position.set(-.54*t,0,0); toi.ngoai.rotation.y=0;
  toi.den.visible=false;
  toi.mh.nguoi.visible=false;
  if(toi.gam && toi.xe.mon.gam.doi) toi.gam.material.color.setHSL(performance.now()/4000%1,1,.55);
  const v=$("san").getBoundingClientRect(), w=innerWidth,h=innerHeight;
  const o=[...$("day-xe").querySelectorAll("canvas")].find(o=>!xem.anh.has(o.dataset.xe)&&o.clientWidth);
  xem.daVe=o?null:ma;
  if(o){
    const k=o.dataset.xe, x=rapXe(k), m=taoMoHinh(THREE,x,x.mau[0]);
    m.nguoi.visible=false; m.g.scale.setScalar(1);m.g.position.x=-.54;
    ban.visible=false; san.add(m.g);
    ve.setViewport(0,0,240,120);ve.render(san,nho);
    const a=ve.domElement, b=ve.getPixelRatio();
    o.getContext("2d").drawImage(a,0,a.height-120*b,240*b,120*b,0,0,240,120);
    xem.anh.set(k,o);
    san.remove(m.g);giaiPhong(m.g);ban.visible=true;
    ve.setViewport(0,0,w,h);
  }
  toi.mh.nguoi.visible=xem.nguoi;
  const a=xem.goc, d=Math.max((xem.nguoi?2.12:1.65)*h/Math.max(1,v.height),2.58*h/Math.max(1,v.width))*t/(2*Math.tan(Math.PI/12))/xem.zoom;
  const y=(xem.nguoi?.87:.59)*t;
  cam.position.set(Math.cos(a)*d,y+xem.cao*d,Math.sin(a)*d);
  cam.lookAt(0,y,0);
  cam.setViewOffset(w,h,w/2-v.left-v.width*.5,h/2-v.top-v.height*.49,w,h);
  ve.render(san,cam);
}
// Lưu riêng từng xe. Vẫn sử dụng được trong phiên hiện tại nếu trình duyệt chặn lưu.
const hoSo={};
function luuXe(){
  const {xe,mau,do:mon}=chonLua;
  hoSo[xe]={mau,mon:{...mon}};
  try{localStorage.setItem("phoviet.xe.v1",JSON.stringify({xe,hoSo}))}catch{}
}
function docXe(k){
  const a=hoSo[k];
  chonLua.xe=k;
  chonLua.mau=Number.isInteger(a?.mau)&&XE[k].mau[a.mau]?a.mau:0;
  for(const id of Object.keys(DO)){
    let chiSo=a?.mon?.[id];
    // Bản cũ để bi cầu và trợ sáng chung với chóa đèn: chuyển sang mục mới.
    if(a?.mon&&a.mon.bi===undefined){
      const cu=a.mon.den, [den,bi,tro]={4:[0,1,0],5:[0,2,0],6:[0,3,0],7:[0,0,1],8:[4,0,0],9:[5,0,0],10:[0,4,0],11:[0,5,0],12:[0,6,0]}[cu]||[cu,0,0];
      chiSo={den,bi,troSang:tro}[id]??chiSo;
    }
    chonLua.do[id]=Number.isInteger(chiSo)&&hopLeDo(k,id,chiSo)?chiSo:0;
  }
}
function locKhoXe(){
  const tim=$("tim-xe"), nhom=$("loc-nhom-xe"), khoXe=$("p-xe");
  const chuan=s=>s.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d").trim();
  const daLoc=[...khoXe.querySelectorAll(":scope > fieldset")].map(f=>{
    const ten=f.querySelector("legend").textContent;
    nhom.add(taoThe("option",{value:ten,textContent:ten}));
    return {f,ten,the:[...f.querySelectorAll("label")].map(l=>{
      const i=l.querySelector("input"), x=XE[i.value];
      l.classList.add("the-xe"); l.title=x.ten;
      return {l,duLieu:chuan([x.ten,x.ghiChu,x.nhom,i.value].join(" "))};
    })};
  });
  function ve(){
    let tong=0;
    const tu=chuan(tim.value).split(/\s+/).filter(Boolean);
    for(const {f,ten,the} of daLoc){
      let hien=0;
      for(const {l,duLieu} of the){
        l.hidden=!!nhom.value&&nhom.value!==ten || !tu.every(t=>duLieu.includes(t));
        if(!l.hidden) hien++;
      }
      f.hidden=!hien;
      tong+=hien;
    }
    $("dem-xe").textContent=tong+" xe";
    $("kho-xe-trong").hidden=!!tong;
  }
  tim.addEventListener("input",ve); nhom.addEventListener("change",ve);
  tim.addEventListener("keydown",e=>{if(e.key==="Enter")e.preventDefault()});
  ve();
}
function capNhatDoMay(){
  const f=document.querySelector('[data-mon="long"]');
  if(!f) return;
  const lon=XE_MAY_LON.has(chonLua.xe), max=lon?12:20;
  f.querySelector("legend").textContent=`Trái, lòng xe · tối đa +${max}`;
  for(const o of f.querySelectorAll("input")){
    const i=Number(o.value), m=DO.long.chon[i], l=o.closest("label");
    l.hidden=!hopLeDo(chonLua.xe,"long",i); o.disabled=l.hidden;
    if(!l.hidden){
      const ten=!lon&&m.tenNho||m.ten;
      if(l.lastChild?.nodeValue!==ten) l.lastChild.nodeValue=ten;
    }
  }
}
const LAI_KEY="phoviet.lai.v1";
let luaLai=matchMedia("(pointer:coarse)").matches?"auto":"so"; // màn nhỏ: mặc định khỏi sang số cho đỡ nút
try { const c=localStorage.getItem(LAI_KEY); if(["auto","so","con"].includes(c))luaLai=c; } catch {}
function cheDoLai(){
  const xe=XE[chonLua.xe];
  return xe.cvt||MIS.bat("tuDanh")?"auto":luaLai==="con"&&!xe.con?"so":luaLai;
}
function capNhatCaiDatLai(){
  const f=$("cai-dat-lai"); if(!f)return;
  const xe=XE[chonLua.xe], cheDo=cheDoLai();
  for(const o of f.querySelectorAll("input")){
    o.checked=o.value===cheDo;
    o.disabled=(!!xe.cvt&&o.value!=="auto")||(o.value==="con"&&!xe.con);
  }
  const co=xe.abs==="front"?"ABS bánh trước":xe.abs?(xe.cornering?"ABS theo góc nghiêng":"ABS hai bánh"):"không ABS";
  const ly=xe.eClutch?"E-Clutch tự nhả côn, bạn vẫn đạp số":xe.quick?(xe.quick==="up"?"Quick Shift khi lên số":"Quick Shift lên/xuống số"):xe.con?"có chế độ côn tay":xe.cvt?"truyền động tự động":"côn tự động, sang số bằng chân";
  $("ghi-chu-lai").textContent=`Mô phỏng mẫu này: ${ly} · ${co}.`;
}
function veCaiDatLai(){
  if($("cai-dat-lai"))return;
  const f=nhomO($("tuy-chon-hinh"),"cach-lai","Cách lái",[
    ["auto","Tự động","Game sang số"],["so","Tự sang số","Không giữ côn"],["con","Côn tay","Tự bóp và nhả côn"]
  ],cheDoLai(),v=>{
    luaLai=v; try{localStorage.setItem(LAI_KEY,v)}catch{}
    capNhatCaiDatLai(); capNhatLop();
  });
  f.id="cai-dat-lai";
  f.append(taoThe("small",{id:"ghi-chu-lai"})); capNhatCaiDatLai();
}
function tangCuongGara(){
  for(const f of $("cot").querySelectorAll("[data-mon]")){
    const k=f.dataset.mon;
    for(const o of f.querySelectorAll("input")){
      const m=DO[k]?.chon[Number(o.value)], l=o.closest("label");
      if(!m||!l||l.querySelector(".mon-mo-ta"))continue;
      const g=[];
      if(k!=="long"){
        if(m.mo&&m.mo!==1)g.push(`${m.mo>1?"+":""}${Math.round(100*(m.mo-1))}% lực máy`);
        if(m.phanh&&m.phanh!==1)g.push(`+${Math.round(100*(m.phanh-1))}% lực phanh`);
        if(m.tua)g.push(`${m.tua>0?"+":""}${m.tua} vòng/phút`);
        if(m.dich)g.push(m.dich>0?"khỏe ở tua cao":"khỏe ở tua thấp");
        if(m.ga)g.push(`lên ga nhanh ×${m.ga}`);
        if(m.bam)g.push(m.bam>0?"nhả côn tua cao, vọt hơn":"nhả côn êm");
        if(m.doi&&m.doi>0&&m.doi<1)g.push(`sang số nhanh hơn ${Math.round(100*(1-m.doi))}%`);
        if(m.vot)g.push(`đề pa khỏe hơn ${Math.round(100*(m.vot-1))}%`);
        if(m.kg)g.push(`nhẹ hơn ${Math.round(100*(1-m.kg))}%`);
        if(m.can)g.push(`bớt cản gió ${Math.round(100*(1-m.can))}%`);
        if(m.ti)g.push(m.ti>1?`vọt hơn ${Math.round(100*(m.ti-1))}%`:`chạy nhanh, đề pa ì hơn`);
        if(m.duoi)g.push(m.duoi<0?"bốc ga đầu, hụt ga đuôi":"ga đuôi dài, đề pa hiền");
        if(k==="den")g.push(`${m.w} W`);
        if(k==="po"&&m.to)g.push(m.to>=1.6?"Tiếng sáng, rõ":m.to<1?"Âm êm":"Âm trầm vừa");
      }
      const chu=m.moTa||g.join(" · ");
      if(chu && k!=="long") l.append(taoThe("small",{className:"mon-mo-ta",textContent:chu}));
    }
  }
}
function khoiPhuc(){
  try{
    const a=JSON.parse(localStorage.getItem("phoviet.xe.v1"));
    if(a&&Object.hasOwn(XE,a.xe)){
      for(const k in XE)if(a.hoSo[k])hoSo[k]=a.hoSo[k];
      docXe(a.xe);
    }
  }catch{}
}
function doiXe(k){
  docXe(k);
  for(const [id,i] of Object.entries(chonLua.do))document.querySelector('[data-mon="'+id+'"] input[value="'+i+'"]').checked=true;
  document.querySelector('input[name=xe][value="'+k+'"]').checked=true;
  capNhatCaiDatLai();veMau();rap();
}
function xeBen(buoc){
  const ds=Object.keys(XE);
  return ds[(ds.indexOf(chonLua.xe)+buoc+ds.length)%ds.length];
}
function veDayXe(){
  $("day-xe").replaceChildren(...[-2,-1,0,1,2].map(i=>{
    const k=xeBen(i), x=XE[k], b=taoThe("button",{title:x.ten});
    const c=xem.anh.get(k)||taoThe("canvas",{width:240,height:120});
    c.dataset.xe=k;
    b.append(c,taoThe("span",{textContent:x.ten.split(" (")[0]}));
    b.setAttribute("aria-current",String(!i));
    b.onclick=()=>{if(!xem.vuot && i) doiXe(k)};
    return b;
  }));
}
function hienNguoi(v){
  xem.nguoi=v;
  $("tay-dua").setAttribute("aria-pressed",String(v));
}
function dieuKhienSan(){
  $("tay-dua").onclick=()=>hienNguoi(!xem.nguoi);
  $("rong").hidden=!document.fullscreenEnabled;
  $("rong").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  $("dia-diem").onclick=()=>document.querySelector('[name=phan][value=ban-do]').click();
  $("truoc").onclick=()=>doiXe(xeBen(-1));$("sau").onclick=()=>doiXe(xeBen(1));
  $("zin").onclick=()=>{
    for(const k in DO){
      chonLua.do[k]=0;
      document.querySelector('[data-mon="'+k+'"] input').checked=true;
    }
    chonLua.mau=0;veMau();rap();
  };
  const man=$("man"), ds=$("day-xe");
  man.addEventListener("webglcontextrestored",()=>xem.daVe=null);
  let x,y,dau,nut;
  man.onpointerdown=e=>{
    if(trangThai!=="gara")return;
    man.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;
  };
  man.onpointermove=e=>{
    if(!man.hasPointerCapture(e.pointerId))return;
    xem.goc+=(e.clientX-x)*.011;
    xem.cao=kep(xem.cao+(e.clientY-y)*.003,.035,.85);
    x=e.clientX;y=e.clientY;
  };
  man.onwheel=e=>{if(trangThai==="gara") xem.zoom=kep(xem.zoom-e.deltaY*.001,.75,1.6)};
  man.ondblclick=()=>Object.assign(xem,{goc:1.08,cao:.16,zoom:1});
  ds.onpointerdown=e=>{dau=e.clientX;nut=e.target.closest("button");xem.vuot=false;ds.setPointerCapture(e.pointerId)};
  ds.onpointerup=e=>{
    const dx=e.clientX-dau;
    if(Math.abs(dx)>32){xem.vuot=true;doiXe(xeBen(-Math.sign(dx)));setTimeout(()=>xem.vuot=false,0)}else if(nut) nut.click();
  };
  addEventListener("keydown",e=>{
    if(trangThai!=="gara"||$("the-gioi").open||e.target.matches("input"))return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight") doiXe(xeBen(e.key==="ArrowLeft"?-1:1));
  });
}
function bangXe(x,r){
  luuXe();
  $("dia-diem").innerHTML='<svg viewBox="0 0 24 24"><path d="M12 22S4 14 4 10A8 8 0 1 1 20 10Q20 14 12 22Z"/><circle cx="12" cy="10" r="3"/></svg>';
  $("dia-diem").append(chonLua.noi.ten);
  $("hieu-nang").textContent=x.ten+" · "+Math.round(r.max)+" km/h · 0–60 trong "+so1(r.t60)+" s";
  const dl=taoThe("dl");
  for(const [ten,so,dv] of [["Tốc độ tối đa",Math.round(r.max),"km/h"],["Tăng tốc 0–60",so1(r.t60),"giây"],["Mô-men xoắn",so1(x.mo),"Nm"],[r.t100?"Tăng tốc 0–100":"Giới hạn tua",r.t100?so1(r.t100):x.cat,r.t100?"giây":"vòng/phút"]]){
    const div=taoThe("div"),dd=taoThe("dd");
    dd.append(so+" ",taoThe("small",{textContent:dv}));
    div.append(taoThe("dt",{textContent:ten}),dd);dl.append(div);
  }
  $("thong-so").replaceChildren(taoThe("p",{textContent:x.nhom}),taoThe("h1",{textContent:x.ten}),taoThe("small",{textContent:x.ghiChu+" · "+Math.round(x.nang)+" kg"}),dl);
  $("bang").caption.textContent="Từng số (km/h) · Tối đa "+Math.round(r.max)+" km/h";
  if(xem.dang!==x.loai){veDayXe();xem.dang=x.loai}
}
