// Ngôi thứ nhất dùng chung xe, tay lái, đồng hồ và chuyển động khung sườn với ngôi thứ ba.
let gocLai=false, chieuHau;
try{gocLai=localStorage.getItem("phoviet.goc")==="1"}catch{}
function hienGocLai(){
  document.getElementById("che-do").textContent=gocLai?"Góc 1":"Góc 3";
  document.getElementById("camera").setAttribute("aria-label","Chuyển sang góc nhìn thứ "+(gocLai?"ba":"nhất")+" (C)");
}
function doiGocLai(){
  gocLai=!gocLai;
  hienGocLai();
  try{localStorage.setItem("phoviet.goc",gocLai?"1":"3")}catch{}
}
document.getElementById("camera").onclick=doiGocLai;
hienGocLai();

function taoDongHo(T,xe){
  const nhom=new T.Group(),c=document.createElement("canvas");
  c.width=512;c.height=222;
  const map=new T.CanvasTexture(c),b=c.getContext("2d");
  map.colorSpace=T.SRGBColorSpace;
  const hop=new T.Mesh(new T.BoxGeometry(.292,.143,.035),new T.MeshPhongMaterial({color:0x151a22,shininess:47}));
  const man=new T.Mesh(new T.PlaneGeometry(.261,.113),new T.MeshBasicMaterial({map}));
  nhom.position.set(.849,1.121,0);
  nhom.rotation.y=-Math.PI/2;
  nhom.rotateX(-.72);
  man.position.z=.0185;
  nhom.add(hop,man);
  let cu="";
  function ve(s){
    const so=xe.cvt?"D":s.so||"N",v=Math.round(s.v*3.6),t=Math.round(s.tua/xe.cat*36),ma=[so,v,t].join("-");
    if(ma===cu)return;
    cu=ma;
    b.fillStyle="#0c131b";b.fillRect(0,0,512,222);
    for(let i=0;i<36;i++){
      b.fillStyle=i<t?(i>30?"#ff3f25":"#ffb554"):"#343e46";b.fillRect(18+13.2*i,19,10,28);
    }
    b.textAlign="center";b.fillStyle="#f4f8fc";b.font="italic 700 144px 'Saira Condensed'";b.fillText(v,190,181);
    b.font="700 30px 'Saira Condensed'";b.fillText("km/h",324,176);
    b.fillStyle="#99ecce";b.font="700 95px 'Saira Condensed'";b.fillText(so,432,161);
    map.needsUpdate=true;
  }
  nhom.visible=false;
  return {nhom,ve};
}
function datMat(t,cam,doc,dt,thoiGian){
  const s=t.s,ti=t.xe.to||1;
  const rung=giamDong?0:.002*Math.sin(thoiGian*.044)+Math.min(.004,s.v*.0001)*Math.sin(thoiGian*.02);
  const g=t.huong+goc(cam.userData.huong-t.huong)*.17;
  const nghieng=t.nghieng,nga=kep(s.goc,0,1.3);
  const y=(1.51+rung-.038*s.ga)*ti,x=.381*ti;
  const toiTruoc=x*Math.cos(nga)-y*Math.sin(nga),cao=x*Math.sin(nga)+y*Math.cos(nga);
  const le=cao*Math.sin(nghieng)*.76;
  cam.position.set(t.x+Math.cos(t.huong)*toiTruoc-Math.sin(t.huong)*le,cao*Math.cos(nghieng*.76),t.z+Math.sin(t.huong)*toiTruoc+Math.cos(t.huong)*le);
  const docMat=.238-nga*.72+kep(-s.a*.003,-.035,.044);
  cam.lookAt(cam.position.x+Math.cos(g),cam.position.y-Math.tan(docMat),cam.position.z+Math.sin(g));
  cam.rotateZ(nghieng*(giamDong?.12:.48));
  cam.fov=(doc?86:74)+(giamDong?0:Math.min(9,s.v*.22));
  t.mh.dongHo.nhom.scale.setScalar(doc?.81:1);
  t.mh.dongHo.ve(s);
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
  cam.position.set(t.x+x*.81,1.32,t.z+z*.81);
  cam.lookAt(t.x-x*10,1.15,t.z-z*10);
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
