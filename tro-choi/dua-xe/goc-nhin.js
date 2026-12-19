// Ngôi thứ nhất dùng chung xe, tay lái, đồng hồ và chuyển động khung sườn với ngôi thứ ba.
let gocLai=false, gocMay="gan", chieuHau, gocXem={ngang:0,doc:0,giu:false,id:null};
try{
  const cu=localStorage.getItem("phoviet.goc");
  gocMay=cu==="1"?"mat":cu==="xa"?"xa":"gan";
}catch{}
const GOC_MAY={gan:"Bám xe",mat:"Mắt lái",xa:"Bao quát"};
function hienGocLai(){
  gocLai=gocMay==="mat";
  document.getElementById("che-do").textContent=GOC_MAY[gocMay];
  const nut=document.getElementById("camera");
  nut.setAttribute("aria-label",`Góc ${GOC_MAY[gocMay]}. Bấm để đổi góc nhìn (C)`);
  nut.title="Đổi góc: Bám xe → Mắt lái → Bao quát (C)";
}
function doiGocLai(){
  gocMay={gan:"mat",mat:"xa",xa:"gan"}[gocMay];
  gocXem.ngang=gocXem.doc=0;hienGocLai();
  try{localStorage.setItem("phoviet.goc",gocLai?"1":gocMay==="xa"?"xa":"3")}catch{}
}
function truyenGocXem(dt){
  if(!gocXem.giu){const k=Math.max(0,1-dt*3.7);gocXem.ngang*=k;gocXem.doc*=k;}
}
document.getElementById("camera").onclick=doiGocLai;
hienGocLai();
const khungNhin=document.getElementById("man");
khungNhin.addEventListener("pointerdown",e=>{
  if(document.body.classList.contains("gara")||e.pointerType==="mouse"&&e.button!==0)return;
  gocXem.giu=true;gocXem.id=e.pointerId;
  khungNhin.setPointerCapture(e.pointerId);
});
khungNhin.addEventListener("pointermove",e=>{
  if(!gocXem.giu||e.pointerId!==gocXem.id)return;
  gocXem.ngang=Math.max(-.95,Math.min(.95,gocXem.ngang-e.movementX*.0035));
  gocXem.doc=Math.max(-.38,Math.min(.32,gocXem.doc-e.movementY*.0028));
});
for(const n of ["pointerup","pointercancel","lostpointercapture"])khungNhin.addEventListener(n,e=>{if(e.pointerId===gocXem.id){gocXem.giu=false;gocXem.id=null;}});
addEventListener("blur",()=>{gocXem.giu=false;gocXem.id=null;});

function duLieuDongHo(t,d={}){
  const {s,xe}=t, co=(v)=>typeof v==="number"&&Number.isFinite(v);
  return {
    speed:Math.round(s.v*3.6),gear:xe.cvt?"D":s.so||"N",rpm:Math.max(0,Math.round(s.tua/50)*50), rpmMax:xe.cat,
    trip:co(d.tripM??t.di)?((d.tripM??t.di)/1000).toFixed(1):"—",
    temp:co(d.temp)?Math.round(d.temp)+"°C":"—",
    fuel:co(d.fuel)?Math.max(0,Math.min(100,Math.round(d.fuel)))+"%":"—",
    pin:co(d.pin)?Math.round(d.pin*100):100,
    trai:d.blink!==false&&["trai","ca"].includes(d.signal),phai:d.blink!==false&&["phai","ca"].includes(d.signal),
    den:d.highBeam?"Pha":d.light?"Cốt":"Tắt", canhBao:d.engine===false||s.lup>0, mute:!!d.muted
  };
}
function taoDongHo(T,xe){
  const nhom=new T.Group(),c=document.createElement("canvas");
  c.width=768;c.height=356;
  const map=new T.CanvasTexture(c),b=c.getContext("2d");
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  function vo(w,h,d,r,c,pz){
    const x=w/2,y=h/2,q=new T.Shape();
    q.moveTo(-x+r,-y);q.lineTo(x-r,-y);q.quadraticCurveTo(x,-y,x,-y+r);q.lineTo(x,y-r);q.quadraticCurveTo(x,y,x-r,y);
    q.lineTo(-x+r,y);q.quadraticCurveTo(-x,y,-x,y-r);q.lineTo(-x,-y+r);q.quadraticCurveTo(-x,-y,-x+r,-y);
    const geo=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:false,curveSegments:6});
    const m=new T.Mesh(geo,new T.MeshPhongMaterial({color:c,shininess:58}));m.position.z=pz;return m;
  }
  const hop=vo(.326,.177,.025,.028,0x151923,-.014),
    vien=vo(.304,.156,.005,.021,0x333c45,.011),
    man=new T.Mesh(new T.PlaneGeometry(.278,.130),new T.MeshBasicMaterial({map}));
  nhom.position.set(.849,1.132,0);
  nhom.rotation.y=-Math.PI/2;
  nhom.rotateX(-.72);
  man.position.z=.0166;
  nhom.add(hop,vien,man);
  let cu="";
  const kieu="system-ui, sans-serif";
  const text=(s,x,y,p,c,a="left")=>{b.fillStyle=c;b.textAlign=a;b.font=p+" "+kieu;b.fillText(String(s),x,y);};
  function ve(k){
    const ma=JSON.stringify(k);
    if(ma===cu)return;
    cu=ma;
    b.fillStyle="#07111a";b.fillRect(0,0,768,356);
    b.strokeStyle="#4d6b81";b.lineWidth=2;b.strokeRect(7,7,754,342);
    text(k.trai?"◀":"◁",25,45,"700 29px",k.trai?"#6efe9d":"#637b89");
    text(k.phai?"▶":"▷",742,45,"700 29px",k.phai?"#6efe9d":"#637b89","right");
    text("RPM   "+k.rpm.toLocaleString("vi-VN"),76,46,"700 23px","#b1cddb");
    text(k.canhBao?"CẢNH BÁO":("ĐÈN "+k.den.toUpperCase()),690,46,"700 21px",k.canhBao?"#ff9154":k.den==="Pha"?"#6baaff":"#a8c3d2","right");
    const n=k.rpm/Math.max(1,k.rpmMax)*30;
    for(let i=0;i<30;i++){
      b.fillStyle=i<n?(i>=25?"#ff6548":i>=20?"#ffc167":"#48cfd3"):"#243948";
      b.fillRect(26+i*24,72,19,21);
    }
    text(k.speed,210,217,"italic 800 122px","#f6fbff","center");
    text("km/h",210,247,"700 25px","#a7c6d6","center");
    b.strokeStyle="#354d61";b.beginPath();b.moveTo(397,112);b.lineTo(397,247);b.stroke();
    text("SỐ",499,132,"700 23px","#a7c6d6");
    text(k.gear,654,223,"800 89px","#80f4cd","center");
    b.fillStyle="#122331";b.fillRect(12,265,744,80);
    for(const [i,[l,v]] of [["CHẶNG",k.trip+" km"],["NHIỆT",k.temp],["XĂNG",k.fuel]].entries()){
      const x=35+i*246;text(l,x,292,"700 18px","#a7c6d6");text(v,x,331,"700 30px","#edf8ff");
    }
    map.needsUpdate=true;
  }
  nhom.visible=false;
  return {nhom,ve};
}

let dongHoNoi;
function updateDongHo(t,d,visible=true){
  if(!visible||!t){if(dongHoNoi)dongHoNoi.hop.hidden=true;return;}
  if(!dongHoNoi){
    const style=document.createElement("style");
    style.textContent=`
      .pv-dh[hidden]{display:none}
      .pv-dh{position:fixed;z-index:4;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(320px,56vw);font:600 11px system-ui;color:#edf7fc;padding:7px 11px;background:#0c151eeb;border:1px solid #486477;border-radius:10px;box-shadow:0 4px 17px #0009;box-sizing:border-box;pointer-events:none}
      .pv-dh-top,.pv-dh-thongso{display:flex;justify-content:space-between;align-items:center;gap:5px;white-space:nowrap}
      .pv-dh strong{font-size:25px;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
      .pv-dh small{color:#a6c5d6;font-size:10px}.pv-dh progress{display:block;height:5px;margin:4px 0;width:100%;accent-color:#60d9d4}
      .pv-dh i{font-style:normal;color:#a3b4bd}.pv-dh i.on{color:#7dff9f}.pv-dh .loi{color:#ffc071}
      @media (pointer:coarse){.pv-dh{bottom:auto;top:max(64px,calc(env(safe-area-inset-top) + 50px));width:min(290px,68vw);padding:4px 8px}.pv-dh strong{font-size:17px}.pv-dh small{font-size:9px}.pv-dh progress{height:3px}}
      @media (pointer:coarse) and (orientation:portrait){
        .pv-dh{left:12px;transform:none;width:min(258px,calc(100vw - 132px));top:max(55px,calc(env(safe-area-inset-top) + 46px))}
      }
      @media(pointer:coarse) and (orientation:landscape) and (max-width:740px){.pv-dh{width:204px}}
      @media(pointer:fine) and (max-width:1060px){.pv-dh{bottom:7.4rem;width:min(310px,76vw)}body:not(.tren-xe) #nhac{bottom:13rem}}
      `;
    const hop=document.createElement("section");
    hop.className="pv-dh";hop.setAttribute("aria-label","Đồng hồ xe mô phỏng");
    hop.innerHTML='<div class="pv-dh-top"><i>◀</i><span><strong>0</strong> <small>km/h</small></span><span><small>Số</small> <strong>N</strong></span><i>▶</i></div><progress aria-label="Vòng tua máy"></progress><div class="pv-dh-thongso"><small></small><small></small><small></small></div><div class="pv-dh-thongso"><small></small><small></small><small></small></div>';
    document.head.append(style);document.body.append(hop);
    dongHoNoi={hop,cu:"",top:[...hop.querySelectorAll("i,strong")],nho:[...hop.querySelectorAll(".pv-dh-thongso small")],bar:hop.querySelector("progress")};
  }
  const a=dongHoNoi,k=duLieuDongHo(t,d);
  a.hop.hidden=false;
  if(t.mh.dongHo?.nhom.visible)t.mh.dongHo.ve(k);
  const ma=JSON.stringify(k);if(ma===a.cu)return;a.cu=ma;
  a.top[0].classList.toggle("on",k.trai);a.top[1].textContent=k.speed;a.top[2].textContent=k.gear;a.top[3].classList.toggle("on",k.phai);
  a.bar.max=k.rpmMax;a.bar.value=Math.min(k.rpm,k.rpmMax);
  const ds=[k.rpm.toLocaleString("vi-VN")+" rpm","Nhiệt "+k.temp,"Xăng "+k.fuel,"Chặng "+k.trip+" km","Đèn "+k.den,k.canhBao?"Cảnh báo máy":k.mute?"Tắt tiếng":"Ắc quy "+k.pin+"%"];
  a.nho.forEach((el,i)=>el.textContent=ds[i]);a.nho[5].classList.toggle("loi",k.canhBao||k.pin<20);
}
function datMat(t,cam,doc,dt,thoiGian){
  const s=t.s,ti=t.xe.to||1;
  const rung=giamDong?0:.002*Math.sin(thoiGian*.044)+Math.min(.004,s.v*.0001)*Math.sin(thoiGian*.02);
  const g=t.huong+goc(cam.userData.huong-t.huong)*.17+gocXem.ngang;
  const nghieng=t.nghieng,nga=kep(s.goc,0,1.3);
  const y=(1.53+rung-.032*s.ga)*ti,x=(.31-kep(s.a*.009,-.09,.1))*ti;
  const toiTruoc=x*Math.cos(nga)-y*Math.sin(nga),cao=x*Math.sin(nga)+y*Math.cos(nga);
  const le=cao*Math.sin(nghieng)*.76;
  cam.position.set(t.x+Math.cos(t.huong)*toiTruoc-Math.sin(t.huong)*le,cao*Math.cos(nghieng*.76),t.z+Math.sin(t.huong)*toiTruoc+Math.cos(t.huong)*le);
  const docMat=.105-nga*.61+kep(-s.a*.005,-.05,.11)+gocXem.doc;
  cam.lookAt(cam.position.x+Math.cos(g),cam.position.y-Math.tan(docMat),cam.position.z+Math.sin(g));
  cam.rotateZ(nghieng*(giamDong?.09:.38));
  cam.fov=(doc?80:69)+(giamDong?0:Math.min(9,s.v*.22));
  t.mh.dongHo.nhom.scale.setScalar(doc?.81:1);

}

// Hai gương cùng lấy mẫu từ một camera nhìn về sau. Không vẽ xe mình lần thứ hai.
function guongChieuHau(T,t){
  const nhom=new T.Group(),gu=t.xe.mon.guong.ten;
  if(gu==="Tháo")return nhom;
  const thuong=gu==="Zin";
  if(!chieuHau){
    const dich=new T.WebGLRenderTarget(384,160);
    dich.texture.userData.chung=true;
    chieuHau={dich,may:new T.PerspectiveCamera(46,2.4,.2,110),luc:0};
  }
  const vl=new T.MeshBasicMaterial({map:chieuHau.dich.texture,color:0xe1eaff});
  for(const s of [-1,1]){
    const g=new T.CircleGeometry(1,32),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,.5-s*.182+(.5-uv.getX(i))*.425,.5+(uv.getY(i)-.5)*.64);
    }
    const o=new T.Mesh(g,vl);
    o.scale.set(thuong?.047:.043,thuong?.032:.043,1);
    o.rotation.y=-Math.PI/2;
    o.position.set(thuong?.904:.952,thuong?1.27:1.15,s*(thuong?.29:.38));
    nhom.add(o);
  }
  nhom.visible=false;
  return nhom;
}
function soiGuong(t,ms){
  if(!t.mh.guong.visible || !t.mh.guong.children.length||ms<chieuHau.luc)return;
  const {may:cam,dich}=chieuHau;
  chieuHau.luc=ms+(net<.75?250:100);
  const x=Math.cos(t.huong),z=Math.sin(t.huong);
  const y=yXe(t);
  cam.position.set(t.x+x*.81,y+1.32,t.z+z*.81);
  cam.lookAt(t.x-x*10,y+1.15,t.z-z*10);
  cam.rotateZ(-t.nghieng*.66);
  const tuDong=ve.shadowMap.autoUpdate;
  const xa=troi.scale.x;
  t.ngoai.visible=false;
  muiTen.visible=false;
  troi.scale.setScalar(.18);
  ve.shadowMap.autoUpdate=false;
  ve.setRenderTarget(dich);
  ve.render(canh,cam);
  ve.setRenderTarget(null);
  ve.shadowMap.autoUpdate=tuDong;
  troi.scale.setScalar(xa);
  muiTen.visible=pho.lo.length>0;
  t.ngoai.visible=true;
}
