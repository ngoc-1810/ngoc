// Kiosk tương tác trong game. Vị trí được chọn để dễ ghé, không phải chi nhánh Nón Sơn thật.
function timChoDatKiosk(pho) {
  const [sx,sz]=pho.cho??[0,0], hopLe=[];
  const cach=(x,z)=>Math.hypot(x-sx,z-sz);
  for(const d of pho.duong) {
    if(d.caoTai || d.cau || d.ham || d.r<4 || d.r>25) continue;
    for(let i=1;i<d.p.length;i++){
      const [x0,z0]=d.p[i-1], [x1,z1]=d.p[i], L=Math.hypot(x1-x0,z1-z0);
      if(L<9 || Math.min(cach(x0,z0),cach(x1,z1))>255+L)continue;
      const c=(x1-x0)/L,s=(z1-z0)/L;
      for(const u of [.24,.5,.76])for(const side of [-1,1]){
        const ax=x0+L*u*c,az=z0+L*u*s, le=d.r/2+Math.max(2,d.he??2)+3;
        const x=ax-s*le*side,z=az+c*le*side;
        const kc=cach(x,z);
        if(kc<16||kc>250)continue;
        hopLe.push({x,z,h:Math.atan2(s,c)+(side===1?Math.PI:0),a:kc+(d.r>12?20:0),c,s,side});
      }
    }
  }
  for(const t of hopLe.sort((a,b)=>a.a-b.a)){
    const {x,z,c,s,side}=t;
    let trong=true;
    for(const a of [-2.65,0,2.65])for(const b of [-1.65,0,1.7,3.25]){
      const u=x+c*a+s*b*side,v=z+s*a-c*b*side;
      const k=pho.tim(u,v).kc;
      if(k<.8 || pho.ngoai(u,v) || pho.chamNha(u,v) || pho.chamNuoc(u,v))trong=false;
    }
    if(trong)return t;
  }
  return null;
}

function taoCuaHangNon(T, pho, doiNon) {
  const toa=pho?.noi?.toa;
  if(!toa || pho.lo?.length || pho.noi.xuatPhatHam || Math.hypot(toa[0]-10.90396,toa[1]-106.84979)>.002) return null;
  const d=timChoDatKiosk(pho);
  if(!d)return null;
  const {x,z,h}=d, c=Math.cos(h), s=Math.sin(h), ds=DO.non.chon;
  const g=new T.Group(), viTri=()=>[x,z];
  g.name="Nón Sơn · cửa hàng mô phỏng";
  g.position.set(x,0,z);g.rotation.y=-h;
  const vatLieu=(color,o)=>new T.MeshPhongMaterial({color,...o});
  const tuong=vatLieu(0x252830), mauDo=vatLieu(0xb22127), bac=vatLieu(0x9ca5a9), go=vatLieu(0x7a4f3a),
    beTong=vatLieu(0xb0aaa2), bong=vatLieu(0xeee8d8,{emissive:0xffc17f,emissiveIntensity:.65});
  const them=(hinh,m,px,py,pz)=>{
    const o=new T.Mesh(hinh,m);o.position.set(px,py,pz);o.receiveShadow=true;g.add(o);return o;
  };
  const hop=(m,px,py,pz,w,h,d)=>them(new T.BoxGeometry(w,h,d),m,px,py,pz);
  hop(beTong,0,.045,.54,5.6,.09,4.25);
  hop(tuong,0,1.49,-1.58,5.2,2.89,.18);
  for(const side of [-1,1]) {
    hop(tuong,2.51*side,1.49,0,.18,2.89,3.18);
    hop(bac,2.23*side,1.38,1.57,.105,2.68,.105);
    hop(bong,1.87*side,2.53,1.37,.68,.035,.075);
  }
  hop(tuong,0,2.91,.15,5.48,.22,3.66);
  hop(mauDo,0,2.64,1.83,5.28,.23,.77).rotation.x=.14;
  hop(mauDo,0,3.12,1.61,5.32,.62,.16);
  hop(go,-1.16,.79,.59,2.43,.09,.84);
  hop(tuong,-1.16,.42,.43,2.32,.78,.61);
  for(const y of [.46,1.1,1.69])hop(go,0,y,-1.18,4.77,.085,.63);
  // Nón trên kệ: vỏ tròn, kính tối, đáy phẳng.
  const matKinh=vatLieu(0x18262d,{shininess:95});
  for(let row=0;row<3;row++)for(let col=0;col<7;col++){
    const px=(col-3)*.62,py=.71+row*.61,pz=-1.13;
    const m=vatLieu(ds[(row*3+col)%ds.length].mau??0xcac4b9,{shininess:70});
    them(new T.SphereGeometry(.19,10,7,0,Math.PI*2,0,Math.PI*.72).scale(1,.91,1),m,px,py,pz);
    them(new T.SphereGeometry(.148,9,5).scale(1,.38,.33),matKinh,px,py-.002,pz+.161);
  }
  const cv=document.createElement("canvas");cv.width=768;cv.height=110;
  const ctx=cv.getContext("2d");
  ctx.fillStyle="#b22127";ctx.fillRect(0,0,768,110);
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff4de";
  ctx.font="900 61px system-ui";ctx.fillText("NÓN SƠN",384,37);
  ctx.font="700 20px system-ui";ctx.fillText("CỬA HÀNG MÔ PHỎNG TRONG GAME",384,88);
  const nhan=new T.CanvasTexture(cv);nhan.colorSpace=T.SRGBColorSpace;
  them(new T.PlaneGeometry(4.95,.72),new T.MeshBasicMaterial({map:nhan}),0,3.12,1.706);
  pho.nhom.add(g);

  const tao=(tag,cl,chu)=>Object.assign(document.createElement(tag),{className:cl,textContent:chu??""});
  const css=tao("style","",""), mo=tao("button","pv-non-nut","Nón Sơn · mô phỏng");
  const dialog=tao("dialog","pv-non-hop"), trangThai=tao("p","pv-non-thongbao");
  css.textContent=`
    .pv-non-nut{position:fixed;z-index:8;right:max(13px,env(safe-area-inset-right));top:11.25rem;border:1px solid #ffd69d;padding:9px 12px;border-radius:10px;color:#fff3db;background:#6c2128;font:700 13px system-ui;max-width:220px;text-align:left;box-shadow:0 6px 20px #0008}
    .pv-non-nut:disabled{background:#342b29;opacity:1}
    .pv-non-hop{margin:auto;max-width:min(94vw,32rem);width:32rem;max-height:84dvh;overflow:auto;box-sizing:border-box;background:#231b1e;color:#fff4e5;border:1px solid #946455;border-radius:16px;padding:24px;box-shadow:0 18px 76px #000a;font:500 15px system-ui;}
    .pv-non-hop::backdrop{background:#150c12b8}.pv-non-hop h2{font-size:24px;margin:0 0 8px}.pv-non-hop p{margin:0 0 16px}.pv-non-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;margin:0 0 18px}
    .pv-non-hop button{padding:10px;border-radius:8px;border:1px solid #92695c;color:inherit;background:#423139;text-align:left;font:inherit}.pv-non-hop button:hover,.pv-non-nut:hover:not(:disabled){background:#77464b}.pv-non-hop button:focus-visible,.pv-non-nut:focus-visible{outline:2px solid #ffd59c;outline-offset:2px}
    .pv-non-nut[hidden]{display:none}.pv-non-mau{display:inline-block;vertical-align:middle;width:14px;height:14px;border:1px solid #fff7;border-radius:50%;margin-right:7px}.pv-non-thongbao{color:#ffd69d}`;
  document.head.append(css);
  mo.hidden=true;mo.type="button";mo.setAttribute("aria-haspopup","dialog");
  dialog.setAttribute("aria-label","Nón Sơn · cửa hàng mô phỏng");
  trangThai.setAttribute("role","status");
  const chon=tao("div","pv-non-choices"), dong=tao("button","pv-non-dong","Quay lại");
  dong.type="button";dong.onclick=()=>dialog.close();
  let tayDua, hoatDong=false;
  const duocMo=()=>hoatDong && tayDua && !tayDua.nga && tayDua.s?.v<.32 &&
    Math.abs(tayDua.y??0)<1.7 && Math.hypot(tayDua.x-x,tayDua.z-z)<10;
  for(let i=0;i<ds.length;i++){
    const d=ds[i], b=tao("button","",""), mau=tao("span","pv-non-mau");
    mau.style.backgroundColor=d.mau??"#888";mau.setAttribute("aria-hidden","true");
    b.type="button";b.append(mau,document.createTextNode(d.ten));KhoDo.gan(b,"do","non-"+i,"nón "+d.ten);
    b.onclick=()=>{
      if(!duocMo()){trangThai.textContent="Hãy dừng xe cạnh quầy.";return;}
      try{
        if(doiNon(i)===false){trangThai.textContent="Chưa đổi được nón.";return;}
        dialog.close();
      }catch(e){console.error(e);trangThai.textContent="Chưa đổi được nón.";}
    };
    chon.append(b);
  }
  const moHop=()=>{if(duocMo()&&!dialog.open){trangThai.textContent="";dialog.showModal();}};
  mo.onclick=moHop;
  dialog.append(tao("h2","","Nón Sơn"),tao("p","","Cửa hàng mô phỏng. Mua một lần, đội lúc nào cũng được."),chon,trangThai,dong);
  document.body.append(mo,dialog);
  return {
    x,z,viTri,mo:moHop,get dangMo(){return dialog.open;},
    cham(px,pz){const u=(px-x)*c+(pz-z)*s,v=-(px-x)*s+(pz-z)*c;return Math.abs(u)<2.58&&Math.abs(v)<1.54;},
    cap(t,cho=true) {
      tayDua=t;hoatDong=cho;
      const k=t?Math.hypot(t.x-x,t.z-z):Infinity;
      const cungTang=cho&&t&&!t.nga&&Math.abs(t.y??0)<1.7;
      const gan=cungTang&&k<10;
      g.visible=k<180;
      mo.hidden=!cungTang||k>110;mo.disabled=!duocMo();
      const buoc=t?Math.round((Math.atan2(z-t.z,x-t.x)-(t.huong??0))*4/Math.PI):0;
      const mui=["↑","↗","→","↘","↓","↙","←","↖"][(buoc%8+8)%8];
      const nhac=!gan?`Quầy nón mô phỏng ${mui} ${Math.round(k)} m`:mo.disabled?"Dừng xe để xem nón":"Nón Sơn · xem nón";
      if(mo.textContent!==nhac)mo.textContent=nhac;
      if(!gan&&dialog.open)dialog.close();
    },
    bo() {
      hoatDong=false;if(dialog.open)dialog.close();
      dialog.remove();mo.remove();css.remove();g.removeFromParent();
      const mats=new Set();g.traverse(o=>{o.geometry?.dispose();if(o.material)mats.add(o.material);});
      mats.forEach(m=>m.dispose());nhan.dispose();
    }
  };
}
