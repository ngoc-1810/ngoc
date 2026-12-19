// Mỗi kiểu thân xe, bánh và chi người đi bộ chỉ cần một lượt vẽ cho cả phố.
function taoDanPho(T,canh,bongMo,quangDen) {
  const lop=[],m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),ti=new T.Vector3(),e=new T.Euler(),mauThe=new T.Color();
  const son=new T.MeshPhongMaterial({vertexColors:true,shininess:85,specular:0x454951,side:T.DoubleSide,envMap:kho.phanChieu,reflectivity:.12,combine:T.MixOperation});
  const vai=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const den=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  function lo(hinh,vl,lon=128) {
    const im=new T.InstancedMesh(hinh,vl,lon);
    im.castShadow=vl===son||vl===vai;
    im.count=0;im.frustumCulled=false;
    im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    lop.push(im);canh.add(im);
    return (x,y,z,a,s=1,mau=null,xoay=0,lac=0)=>{
      if(im.count>=lon)return;
      q.setFromEuler(e.set(lac,-a,xoay,"YXZ"));
      im.setMatrixAt(im.count,m.compose(v.set(x,y,z),q,ti.setScalar(s)));
      if(mau!==null)im.setColorAt(im.count,mauThe.set(mau));
      im.count++;
    };
  }
  const bong=lo(new T.PlaneGeometry(1.45,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:bongMo,transparent:true,depthWrite:false,opacity:.92}),200);
  const sang=lo(new T.PlaneGeometry(7,3.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:quangDen,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.45}));
  let pos=[],nor=[],mau=[];
  function them(g,c,x,y,z,rz=0,ry=0){
    g.rotateZ(rz).rotateY(ry).translate(x,y,z);
    const a=(g.index?g.toNonIndexed():g).attributes, rgb=new T.Color(c);
    pos.push(...a.position.array);nor.push(...a.normal.array);
    for(let i=0;i<a.position.count;i++)mau.push(rgb.r,rgb.g,rgb.b);
  }
  const hop=(x,y,z,w,h,d,c,rz,ry)=>them(new T.BoxGeometry(w,h,d),c,x,y,z,rz,ry);
  const bau=(x,y,z,w,h,d,c,rz)=>them(new T.SphereGeometry(1,10,7).scale(w,h,d),c,x,y,z,rz);
  const ong=(x,y,z,r1,r2,h,c,rz=0)=>them(new T.CylinderGeometry(r1,r2,h,10),c,x,y,z,rz);
  function goi(vl=vai,n) {
    const g=new T.BufferGeometry();
    for(const [k,a] of [["position",pos],["normal",nor],["color",mau]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
    pos=[];nor=[];mau=[];
    return lo(g,vl,n);
  }
  // Các tiết diện thân sedan, kính, nóc và cốp, tính bằng mét.
  const trang=0xffffff,denNham=0x15181d,kinh=0x23323c,bac=0xbfc3c7,da=0xc3845e;
  function than(ds,c) {
    const p=[],idx=[];
    for(const [x,y,h,d,r] of ds) {
      const i=p.length/3;
      for(const [u,w] of [[0,-.92],[.12,-1],[.82,-.99],[1,-r],[1,r],[.82,.99],[.12,1],[0,.92]])p.push(x,y+(h-y)*u,d*w);
      if(i)for(let j=0;j<8;j++){
        const a=i+j,b=i+(j+1)%8; idx.push(a-8,a,b,b,b-8,a-8);
      }
    }
    const n=p.length/3-8;
    for(let i=1;i<7;i++)idx.push(0,i,i+1,n,n+i+1,n+i);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();them(g,c,0,0,0);
  }
  than([[-2.18,.32,.89,.78,.9],[-2.04,.21,1.01,.91,.91],[-1.36,.2,1.04,.934,.91],[.81,.19,.955,.923,.93],[1.82,.21,.87,.906,.9],[2.18,.28,.75,.79,.84]],trang);
  than([[-1.08,1.418,1.444,.61,.89],[-.82,1.422,1.49,.727,.9],[.24,1.416,1.48,.707,.9],[.53,1.4,1.429,.642,.89]],trang);
  for(const s of [-1,1]){
    bau(.81,1.065,s*.977,.152,.077,.103,trang);
    hop(-.34,1.205,s*.805,.099,.511,.046,trang);
    for(const x of [-1.33,1.33])bau(x,.39,s*.89,.418,.39,.062,denNham);
  }
  const oto=goi(son);
  than([[-1.67,.974,1.036,.76,.97],[-.974,.97,1.43,.819,.827],[.387,.933,1.441,.81,.82],[1.14,.925,.969,.781,.87]],kinh);
  for(const s of [-1,1]){
    hop(.757,1.183,s*.75,.884,.05,.052,denNham,-.59);
    hop(-1.297,1.215,s*.742,.79,.07,.11,denNham,.54);
    hop(-.29,1.2,s*.818,.078,.49,.029,denNham);
    hop(0,.254,s*.927,2.21,.095,.033,denNham);
    for(const x of [-1.04,.08]){
      hop(x,.832,s*.929,.204,.037,.024,bac);
      hop(x-.09,.829,s*.939,.022,.025,.006,denNham);
    }
    // Khe cửa, chân gương và nẹp kính vẫn đi chung một lô vẽ.
    for(const x of [-.55,.68])hop(x,.543,s*.923,.013,.487,.011,0x52606b,.075);
    hop(-.31,.997,s*.873,1.84,.022,.025,bac,.004);
    hop(.746,1.057,s*.898,.105,.039,.085,denNham,.09);
    hop(.805,1.075,s*.1+s*.965,.073,.023,.042,0xffebd0);
    hop(-1.881,.328,s*.819,.302,.061,.05,0xd32a1a);
    hop(-2.195,.75,.56*s,.06,.18,.49,0x610c0e);
    hop(2.171,.642,.551*s,.064,.15,.467,kinh);
  }
  hop(2.188,.48,0,.055,.305,1.02,denNham);
  for(let i=0;i<4;i++)hop(2.218,.40+i*.056,0,.013,.018,.9,0x505862);
  hop(2.232,.697,0,.015,.061,.093,bac);
  for(const s of [-1,1]){
    hop(s*2.215,.542,0,.034,.144,.5,0xe9e9d5);
    hop(s*2.238,.542,0,.01,.06,.32,0x41423f);
    hop(s*2.154,.271,0,.101,.069,1.49,denNham);
  }
  const cua=goi(son);
  for(const s of [-1,1]){
    hop(-2.231,.78,s*.555,.019,.068,.414,0xff2210);
    hop(-2.218,.699,s*.648,.02,.022,.157,0xff461a);
  }
  hop(-1.019,1.351,0,.023,.032,.277,0xf93e24,.44);
  const hauOto=goi(den);
  for(const s of [-1,1]){
    hop(2.21,.668,s*.557,.019,.064,.421,0xfff3df);
    hop(2.208,.714,s*.61,.019,.015,.32,0xf2fbff);
  }
  const pha=goi(den);
  them(new T.CylinderGeometry(.327,.327,.204,20).rotateX(Math.PI/2),denNham,0,0,0);
  them(new T.CylinderGeometry(.215,.215,.212,18).rotateX(Math.PI/2),0x34393d,0,0,0);
  for(let i=0;i<5;i++)hop(0,0,0,.39,.022,.222,bac,i*Math.PI/5);
  them(new T.CylinderGeometry(.076,.076,.226,12).rotateX(Math.PI/2),0x8b949a,0,0,0);
  for(const k of [-1,1]){
    them(new T.TorusGeometry(.208,.012,6,20),0x99a0a5,0,0,k*.114);
    them(new T.TorusGeometry(.277,.006,5,24),0x272b31,0,0,k*.104);
  }
  const banh=goi(son,224);
  // Áo có eo, ngực, vai và cổ. Cùng tiết diện, tư thế ngồi thì hơi đổ về tay lái.
  function thanAo(lai){
    const p=[],idx=[],n=14;
    for(const [y,x,r,w] of [[0,0,.128,.152],[.04,-.002,.135,.153],[.091,0,.13,.151],[.225,0,.127,.148],[.367,.009,.14,.175],[.459,0,.129,.201],[.511,-.005,.107,.19],[.544,0,.084,.113],[.558,0,.074,.076]]){
      const i=p.length/3;
      for(let j=0;j<n;j++){
        const a=j*Math.PI*2/n;
        p.push(x+r*Math.cos(a)+(lai?y*.254:0),y,w*Math.sin(a));
        const b=i+j,c=i+(j+1)%n;
        if(i)idx.push(b-n,b,c,c,c-n,b-n);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
    them(g,trang,lai?-.198:0,lai?.87:.905,0);
  }
  // Xe tay ga và người điều khiển.
  bau(-.339,.596,0,.523,.204,.199,trang,-.21);
  bau(.421,.65,0,.105,.369,.199,trang,-.32);
  bau(.562,.466,0,.235,.053,.102,trang,.15);
  hop(.058,.31,0,.747,.092,.33,trang);
  bau(.484,1.016,0,.133,.105,.18,trang);
  bau(-.037,1.575,0,.137,.149,.133,trang);
  const tayGa=goi(son);
  bau(-.398,.784,0,.441,.091,.19,denNham,-.112);
  hop(-.38,.314,0,.677,.137,.206,0x434752);
  hop(-.44,.371,.119,.353,.045,.027,0x889199,-.13);
  hop(-.836,.627,0,.021,.121,.142,0xdcdcd3,.26);
  hop(-.852,.631,0,.014,.037,.089,0x3a3a38,.26);
  ong(.491,.606,0,.029,.034,.667,bac,.29);
  hop(.443,1.031,0,.037,.037,.68,denNham);
  for(const s of [-1,1]){
    ong(.452,1.106,.253*s,.012,.012,.2,denNham);
    bau(.448,1.201,.262*s,.027,.045,.063,denNham);
    bau(-.051,.815,.107*s,.273,.091,.087,kinh,-.29);
    ong(.198,.57,.168*s,.071,.055,.39,kinh,-.18);
    bau(.214,.378,.168*s,.141,.042,.059,denNham);
    ong(.348,1.042,.255*s,.036,.048,.235,da,-1.49);
    bau(.445,1.038,.26*s,.052,.04,.045,da);
    bau(.198,.719,.161*s,.077,.073,.069,kinh);
    bau(.204,.414,.177*s,.127,.017,.061,0x48474a);
    bau(-.033,1.543,.127*s,.024,.022,.014,denNham);
    ong(-.015,1.48,.089*s,.009,.009,.147,denNham,.29);
  }
  bau(-.052,1.489,0,.104,.128,.104,da);
  bau(-.016,1.543,0,.147,.074,.136,kinh);
  ong(-.046,1.433,0,.066,.063,.142,da);
  ong(-.054,1.413,0,.082,.085,.037,denNham);
  hop(-.78,.54,0,.038,.153,.182,trang,.22);
  ong(-.41,.236,.148,.048,.048,.643,0x393e44,1.39);
  const xeMay=goi(son);
  bau(.59,1.033,0,.041,.053,.119,0xfff0cc);
  bau(-.834,.705,0,.057,.041,.137,0xff2310);
  const phaMay=goi(den);
  thanAo(true);
  for(const s of [-1,1]){
    bau(-.041,1.321,.177*s,.092,.088,.087,trang);
    ong(.098,1.189,.216*s,.083,.058,.415,trang,.845);
    bau(.246,1.054,.246*s,.065,.061,.062,trang);
  }
  const aoMay=goi();
  // Người đi bộ. Tay, đùi và ống chân quay quanh từng khớp.
  thanAo(false);
  for(const s of [-1,1]){
    bau(0,1.329,.148*s,.074,.081,.073,trang);
    hop(.025,.929,s*.15,.093,.021,.009,0x92949a);
  }
  hop(.128,1.239,.086,.013,.085,.068,0xc0c2c4,-.02);
  const aoNguoi=goi();
  bau(0,.89,0,.117,.131,.151,kinh);
  ong(0,1.461,0,.059,.068,.169,da);
  bau(.014,1.588,0,.108,.138,.096,da);
  bau(-.016,1.653,0,.123,.091,.106,denNham);
  bau(-.076,1.587,0,.057,.099,.099,denNham);
  bau(.114,1.579,0,.018,.021,.019,da);
  for(const s of [-1,1]){
    bau(.105,1.61,.037*s,.008,.009,.01,denNham);
    bau(-.018,1.578,s*.092,.029,.044,.016,da);
    bau(.089,1.628,s*.044,.021,.006,.014,denNham);
  }
  bau(.101,1.544,0,.01,.006,.026,0x723d32);
  const nguoi=goi();
  bau(-.109,1.494,0,.069,.195,.076,denNham,-.25);
  bau(-.152,1.16,0,.084,.18,.143,0x514b51);
  bau(-.224,1.113,0,.042,.107,.119,0x726b73);
  hop(-.252,1.142,0,.012,.01,.152,0xaaa5a1);
  for(const a of [-1,1])hop(-.021,1.207,a*.123,.025,.262,.027,0x6a6268,.22);
  const balo=goi();
  ong(0,-.129,0,.063,.046,.257,trang);
  const tayAo=goi();
  ong(.047,-.354,0,.045,.03,.325,da,.32);
  bau(.103,-.53,0,.038,.064,.032,da);
  const tay=goi();
  ong(0,-.218,0,.088,.058,.455,kinh);bau(0,-.416,0,.058,.065,.058,kinh);
  const dui=goi();
  ong(0,-.184,0,.06,.041,.397,kinh);
  bau(.047,-.399,0,.119,.049,.057,0xe2dcd6);
  const chan=goi();
  const batDau=()=>{for(const a of lop)a.count=0};
  const ketThuc=()=>{for(const a of lop){a.instanceMatrix.needsUpdate=true;if(a.instanceColor)a.instanceColor.needsUpdate=true}};
  function veXe(t,toiTroi){
    const {x,z,h,oto:lon,son,ao,di,phanh}=t,c=Math.cos(h),s=Math.sin(h);
    const y=t.y??0, doc=t.doc??0, cd=Math.cos(doc), sd=Math.sin(doc);
    const ban=(a,b,r,k)=>banh(x+a*cd*c-b*s,y+a*sd+r*cd,z+a*cd*s+b*c,h,k,null,doc-di/r);
    if(lon){
      oto(x,y,z,h,1,son,doc);cua(x,y,z,h,1,null,doc);
      pha(x,y,z,h,1,toiTroi?0xffffff:0x767878,doc);
      hauOto(x,y,z,h,1,phanh?0xffffff:toiTroi?0xb0b0b0:0x646464,doc);
      for(const a of [-1.33,1.33])for(const b of [-.855,.855])ban(a,b,.32,1);
    }else{
      tayGa(x,y,z,h,1,son,doc);xeMay(x,y,z,h,1,null,doc);aoMay(x,y,z,h,1,ao,doc);phaMay(x,y,z,h,1,null,doc);
      for(const a of [-.59,.59])ban(a,0,.268,.82);
    }
    bong(x,y+.023,z,h,lon?3.92:1.91,null,doc);
    if(toiTroi)sang(x+c*4.3*cd,y+.026+4.3*sd,z+s*4.3*cd,h,lon?1.2:.84,null,doc);
  }
  function veNguoi(t){
    const {x,z,h,k,ao,buoc,dung}=t,c=Math.cos(h),s=Math.sin(h),p=Math.sin(buoc),f=dung?0:1;
    // Độ nhún nhỏ, xoay vai ngược đùi và giảm biên độ khi dừng.
    const nhip=t.nhipVe=(t.nhipVe??f)+.24*(f-(t.nhipVe??f));
    const y=(.014*Math.cos(2*buoc)+.014)*k*nhip, xoayVai=p*.045*nhip, xoayDau=.031*Math.sin(buoc*.23);
    const sacDa=[0xffffff,0xead6ca,0xd5b9aa,0xb69c90][Math.min(3,Math.max(0,Math.floor((k-.91)*30)))];
    nguoi(x,y,z,h+xoayDau,k,sacDa);aoNguoi(x,y,z,h+xoayVai,k,ao,0,-xoayVai*.41);
    if(t.tui)balo(x,y,z,h+xoayVai,k);
    for(const a of [-1,1]){
      const g=p*a*nhip*.38,dx=x-s*a*.191*k,dz=z+c*a*.191*k;
      tayAo(dx,y+1.34*k,dz,h,k,ao,-g*.81);tay(dx,y+1.34*k,dz,h,k,null,-g*.81);
      const u=x-s*a*.085*k,v=z+c*a*.085*k;
      dui(u,y+.857*k,v,h,k,null,g);
      const b=.416*k*Math.sin(g);
      chan(u+c*b,y+(.857-.416*Math.cos(g))*k,v+s*b,h,k,null,g-nhip*Math.max(0,Math.cos(buoc)*a)*.59);
    }
    bong(x,.017,z,h,.93);
  }
  return {batDau,ketThuc,veXe,veNguoi};
}
