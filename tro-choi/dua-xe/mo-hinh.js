// Mô hình xe và người lái. Đầu xe hướng +x, gốc toạ độ ở chỗ bánh sau chạm đất để khi bốc đầu xe xoay quanh đó.
function taoMoHinh(THREE, xe, mauSon, mauAo) {
  const P = (c, bong = 60) => new THREE.MeshPhongMaterial({ color: c, shininess: bong, envMap:bong>80?kho.phanChieu:null,reflectivity:bong>=170?.56:bong>=140?.23:.15,combine:THREE.MixOperation, specular: bong > 80 ? 0x99a4b0 : 0x333a42, side: THREE.DoubleSide });
  const mon = xe.mon;
  // Giữ vật liệu nhẹ trên máy cấu hình thấp.
  const beMat = (mau, bong, metalness, roughness, clearcoat = 0) => {
    if (hinhThap || !kho.phanChieu) return P(mau, bong);
    const vatLieu = { color:mau, metalness, roughness, side:THREE.DoubleSide,
      envMap:kho.phanChieu, envMapIntensity:1.35 };
    return clearcoat
      ? new THREE.MeshPhysicalMaterial({...vatLieu, clearcoat, clearcoatRoughness:.14})
      : new THREE.MeshStandardMaterial(vatLieu);
  };
  const son = beMat(mauSon, 140, .27, .31, .8), den = P("#15181c", 30), xam = beMat("#8b949c", 90, .67, .42), bac = beMat("#d5dade", 160, .86, .23), da = P(mon.yen.mau||"#0f1113", 12), lop = P("#17181a", 8), do_ = new THREE.MeshBasicMaterial({ color: "#ff3a2e" }), sang = new THREE.MeshBasicMaterial({ color: mon.den.mau }), cam = new THREE.MeshBasicMaterial({ color: "#ff9d2e" });
  const mamM = mon.mam.mau ? beMat(mon.mam.mau, 140, .52, .3) : null, phuocM = mon.phuoc.mau ? beMat(mon.phuoc.mau, 120, .72, .24) : null;
  const g = new THREE.Group(), V = (x, y, z = 0) => new THREE.Vector3(x, y, z), R = xe.banh / (xe.to || 1), TRUC = 1.22, ct = xe.con, ga = !!xe.cvt, pkl = xe.dang === "pkl", tran = xe.dang === "tran", to = xe.nhom === "Cao cấp" && xe.nang > 160;
  const them = (geo, m, cha = g) => { const o = new THREE.Mesh(geo, m); cha.add(o); return o; };
  const canTay = []; let canChan = null, banChan = null, canSo = null, chanSo = null;
  const hinh = (diem, day, m, bo = .02, cha = g, tron = false) => {
    const v = diem.map(([x, y]) => new THREE.Vector2(x, y)), s = new THREE.Shape();
    if (tron) { s.moveTo(v[0].x, v[0].y); s.splineThru([...v.slice(1), v[0]]); } else s.setFromPoints(v); // tron: viền cong mềm như nhựa đúc
    return them(new THREE.ExtrudeGeometry(s, { depth: day, bevelSize: bo, bevelThickness: bo * 1.6, bevelSegments: tron ? 6 : 3, curveSegments: tron ? 24 : 4 }).translate(0, 0, -day / 2), m, cha);
  };
  const ong = (a, b, r, m, cha = g, r2 = r) => { const d = b.clone().sub(a), o = them(new THREE.CylinderGeometry(r2, r, d.length(), 12), m, cha); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const khop = (a, b, r, m, cha, r2 = r) => { ong(a, b, r, m, cha, r2); for (const [p, q] of [[a, r], [b, r2]]) them(new THREE.SphereGeometry(q, 12, 10), m, cha).position.copy(p); };
  const uon = (ds, r, m) => them(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ds.map(p => V(...p))), 28, r, 10), m);

  // Tạo bề mặt cong theo các tiết diện [x, đáy, đỉnh, nửa bề rộng].
  const vo = (hang,m,cha=g,mu=.78) => {
    const pos=[], idx=[], n=24;
    const duong=[1,2,3].map(k=>new THREE.CatmullRomCurve3(hang.map(p=>V(p[0],p[k],0)),false,"catmullrom",.34));
    const so=(hang.length-1)*4;
    for(let i=0;i<=so;i++){
      const [a,b,c]=duong.map(q=>q.getPoint(i/so));
      const luy=v=>Math.sign(v)*Math.abs(v)**mu;
      for(let j=0;j<n;j++){
        const h=j*Math.PI*2/n, k=i*n+j, l=i*n+(j+1)%n;
        pos.push(a.x,(a.y+b.y+(b.y-a.y)*luy(Math.cos(h)))/2,c.y*luy(Math.sin(h)));
        if(i)idx.push(k-n,l-n,k,l-n,l,k);
      }
    }
    for(let j=1;j<n-1;j++)idx.push(0,j+1,j,so*n,so*n+j,so*n+j+1);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    return them(geo,m,cha);
  };
  const vang=P("#cca158",135), thep=P("#414852",110), kinhDen=P("#18212b",180);
  const bau=(x,y,z,w,h,d,m,cha=g)=>{
    const o=them(new THREE.SphereGeometry(1,24,16).scale(w,h,d),m,cha);
    o.position.set(x,y,z);return o;
  };
  const loXo=(x,y,z,h,r,m)=>{
    const p=Array.from({length:100},(_,i)=>V(x+r*Math.sin(i*.62),y+h*i/99,z+r*Math.cos(i*.62)));
    them(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),120,.006,6),m);
  };
  // Vân lốp là một lưới dẹt ôm theo mặt cao su, không thêm từng khối rời.
  const ranh=P("#0b0c0d",4);
  function themVanLop(b,day){
    const k=mon.vo?.lop??"zin";if(k==="slick")return;
    const pos=[],idx=[],n=k==="touring"?22:k==="sport"?14:18;
    function net(a,z1,z2,nghieng,d){
      for(let j=0;j<=5;j++){
        const t=j/5,z=day*(z1+(z2-z1)*t);
        const r=R-day+Math.sqrt(Math.max(0,day*day-(z/1.13)**2))+.0009;
        const v=a+(t+.47*t*t)*nghieng;
        for(const u of [-1,1]){const w=v+u*d/(2*r);pos.push(r*Math.cos(w),r*Math.sin(w),z);}
        const m=pos.length/3-2;if(j)idx.push(m-2,m-1,m,m,m-1,m+1);
      }
    }
    for(let i=0;i<n;i++)for(const side of [-1,1]){
      const a=2*Math.PI*(i+(side<0?.31:0))/n;
      net(a,side*(k==="sport"?.32:k==="touring"?.04:.14),side*.87,k==="sport"?.095:k==="touring"?.128:.073,k==="touring"?.0054:.0039);
      if(k==="touring")net(a+.105,side*.54,side*.96,.038,.0034);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();them(geo,ranh,b);
  }
  // Bánh
  const banh = [];
  for (const [x, day] of [[0, to ? .085 : ct ? .052 : ga ? .05 : .038], [TRUC, to ? .058 : ct ? .042 : ga ? .045 : .034]]) {
    const b = new THREE.Group(); b.position.set(x, R, 0); g.add(b); banh.push(b);
    const rim=R-day*1.62, n=mon.canh.so||(ct||ga?5:0), metal=mamM||thep;
    them(new THREE.TorusGeometry(R-day,day,18,64).scale(1,1,1.13),lop,b);
    themVanLop(b,day);
    for(const side of [-1,1]){
      ong(V(0,0,side*.055),V(0,0,side*.083),.018,bac,b,.012);
      const vach=them(new THREE.TorusGeometry(R-day*.77,.0023,5,56),den,b);
      vach.position.z=side*day*1.095;
    }
    them(new THREE.CylinderGeometry(rim,rim,day*1.61,56,1,true).rotateX(Math.PI/2),metal,b);
    them(new THREE.CylinderGeometry(.045,.045,.12,20).rotateX(Math.PI/2),xam,b);
    for(const s of [-1,1]){
      them(new THREE.TorusGeometry(rim,.009,8,56),metal,b).position.z=s*day*.81;
      if(mon.vien.mau)them(new THREE.TorusGeometry(rim,.004,6,56),P(mon.vien.mau),b).position.z=s*(day*.81+.009);
    }
    // Mâm đúc: chấu bản dẹt, ít chấu thì bản to và chẻ chữ Y sát vành; mâm căm giữ nan mảnh.
    if(n)for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n, w=.1/n+.012, L=rim-.04;
      const chau=them(new THREE.BoxGeometry(L,w,.016).translate(.04+L/2,0,0),metal,b);chau.rotation.z=a;
      if(n<=5)for(const k of [-1,1]){const nhanh=them(new THREE.BoxGeometry(rim*.42,w*.45,.014).translate(rim*.21,0,0),metal,b);nhanh.position.set(rim*.55*Math.cos(a),rim*.55*Math.sin(a),0);nhanh.rotation.z=a+k*.42;}
    }
    for(let i=0;i<(n?0:24);i++){
      const a=i*2*Math.PI/(n||24);
      for(const s of [-1,1])ong(V(.031*Math.cos(a+.3),.031*Math.sin(a+.3),s*.028),V(rim*Math.cos(a+s*.128),rim*Math.sin(a+s*.128),s*.012),n?.013:.002,n?metal:bac,b,n?.008:.002);
    }
    const phanh = mon.phanh.phanh || 1;
    if(ct || x || phanh > 1){
      const r = (to && x ? .137 : .095) + (phanh > 1 ? .012 : 0);
      const z = x ? .065 : .077;
      const heo = P(mon.heo.mau || (phanh >= 1.45 ? "#c9302c" : "#b49a65"),90);
      for(const side of (x && (to || phanh >= 1.7) ? [1,-1] : [1])){
        // Hai hàng lỗ thoát nhiệt so le xuyên qua mặt đĩa.
        const dia = new THREE.Shape();
        dia.absarc(0,0,r,0,2*Math.PI,false);
        const khoan = (u,v,d) => {
          const lo = new THREE.Path();
          lo.absarc(u,v,d,0,2*Math.PI,true);
          dia.holes.push(lo);
        };
        khoan(0,0,r-.032);
        for(let j=0;j<32;j++){
          const a=j*Math.PI/16, d=r-(j%2 ? .009 : .019);
          if(!hinhThap) khoan(d*Math.cos(a),d*Math.sin(a),.0034);
          if(j%4) continue;
          const u=(r-.027)*Math.cos(a), v=(r-.027)*Math.sin(a);
          ong(V(.03*Math.cos(a-.24),.03*Math.sin(a-.24),side*z),V(u,v,side*z),.008,thep,b);
          ong(V(u,v,side*z),V(u,v,side*(z+.009)),.005,bac,b);
        }
        them(hinhThap ? new THREE.RingGeometry(r-.032,r,48) : new THREE.ShapeGeometry(dia,16),xam,b).position.z=side*z;

        // Heo đứng yên trên càng, chỉ đĩa và tán quay theo bánh.
        const soCap = phanh >= 1.7 ? 3 : phanh >= 1.45 ? 2 : 1;
        const h = .034 + soCap*.012;
        const than = hinh([[-.025,-h],[.014,-h],[.027,-h*.56],[.027,h*.56],[.014,h],[-.025,h]],.034,heo,.005);
        than.position.set(x-r*.8,R+r*.4,side*(z+.012));
        than.rotation.z=-.46;
        const diem = (u,v,d) => V(u,v,side*d).applyQuaternion(than.quaternion).add(than.position);
        for(let k=0;k<soCap;k++){
          const v=(k-(soCap-1)/2)*.034;
          ong(diem(0,v,.023),diem(0,v,.031),.016,heo,g,.014);
        }
        for(const v of [h-.009,-h+.009])
          ong(diem(-.012,v,.024),diem(-.012,v,.029),.005,bac);
      }
    }
  }

  // Máy, gắp, sên, phuộc
  if (ga) {
    hinh([[.02, .2], [.4, .24], [.46, .34], [.36, .42], [.05, .36], [-.08, .28]], .1, xam, .02).position.z = -.1;
    ong(V(.05, .36, -.11), V(.02, .66, -.11), .03, phuocM || den); ong(V(.05, .34, -.11), V(.02, .68, -.11), .014, bac);
  } else {
  them(new THREE.CylinderGeometry(.115, .115, .2, 20).rotateX(Math.PI / 2), xam).position.set(.47, .34, .01);
  them(new THREE.CylinderGeometry(.085, .085, .24, 20).rotateX(Math.PI / 2), den).position.set(.47, .34, .01);
  them(new THREE.BoxGeometry(.2, .13, .15), xam).position.set(.36, .36, 0);
  for (let i = 0; i < 5; i++) them(new THREE.BoxGeometry(.012, ct ? .19 : .16, .17), ct ? den : bac).position.set(.6 + i * .028, .4 + i * .012, 0);
  ong(V(.72, .46), V(.82, .48), .06, xam);
  for (const z of [-.085, .085]) ong(V(.36, .36, z), V(0, R, z), .02, ct ? xam : den);
  hinh([[0, .25], [.4, .27], [.42, .39], [0, .33], [-.05, .29]], .02, den, .008).position.z = -.11;
  if (ct) { ong(V(.3, .42), V(.42, .62), .035, phuocM || P("#c9a21a", 80)); } else for (const z of [-.13, .13]) { ong(V(.0, R + .02, z), V(.1, .68, z), .016, bac); ong(V(.03, .42, z), V(.09, .62, z), .028, phuocM || den); }
  }
  for (const z of [-.075, .075]) { ong(V(1.0, .9, z), V(1.15, .5, z), to ? .027 : .019, phuocM || bac); ong(V(1.14, .52, z), V(TRUC, R, z), to ? .032 : .026, ct || ga ? den : xam); }

  // Chi tiết cơ khí thấp và sát thân; gộp cùng lưới xe hiện có.
  for(const side of [-1,1]){
    const z=side*(ga?.146:.124);
    for(const [ax,ay] of [[.427,.34],[.471,.383],[.514,.342],[.475,.298]])
      ong(V(ax,ay,z-.006*side),V(ax,ay,z+.005*side),.009,bac,g,.007);
    uon([[.953,1.05,side*.201],[.983,.972,side*.164],[1.028,.799,side*.122],[1.103,.622,side*.103]],.0043,den);
  }
  if(ga){
    // Dây đai nằm trong hộp CVT; chỉ vẽ chi tiết vỏ, bu-lông và khe thông.
    for(const x of [.065,.126,.206,.286,.356])
      ong(V(x,.278,-.16),V(x,.278,-.173),.009,bac,g,.006);
    for(let i=0;i<5;i++)them(new THREE.BoxGeometry(.022,.006,.005),den).position.set(.29+i*.018,.318+i*.004,-.168);
  }else{
    const z=-.136,r=.065;
    const dia=them(new THREE.RingGeometry(.044,r,24),thep,banh[0]);dia.position.z=z;
    for(let i=0;i<24;i++){const a=i*Math.PI/12;const mat=them(new THREE.BoxGeometry(.008,.009,.014),xam,banh[0]);mat.position.set(r*Math.cos(a),r*Math.sin(a),z);mat.rotation.z=a;}
    for(const side of [1,-1]){
      const y=R+side*.064;
      ong(V(.012,y,z),V(.332,y+.045*side,z),.011,thep);
      for(let i=0;i<13;i++){const u=i/12;const mat=them(new THREE.BoxGeometry(.014,.009,.003),i%2?xam:thep);mat.position.set(.031+.287*u,y+.043*side*u,z-.011);}
    }
  }
  if(tran){
    const khung=them(new THREE.BoxGeometry(.035,.194,.224),thep);khung.position.set(.793,.565,0);khung.rotation.z=-.24;
    for(let i=0;i<10;i++){const mat=them(new THREE.BoxGeometry(.008,.004,.195),xam);mat.position.set(.815+i*.004,.49+i*.016,0);mat.rotation.z=-.24;}
  }

  // Pô: mỗi kiểu một dáng ống và một màu.
  const ongXa = xe.po ? P("#c9a98a", 170) : bac;
  if(xe.thi===2){
    const bauXa=P(xe.loai==="rx135"?"#78858a":"#36383a",120), z=xe.loai==="nsr150"?.129:.121;
    const diem=[V(.67,.328,.063),V(.61,.233,.075),V(.47,.172,z),V(.26,.175,z),V(.14,.227,z+.017),V(.07,.264,z+.027)];
    const kinh=xe.loai==="rx135"?[.022,.021,.035,.041,.029,.022]:[.021,.022,.044,.057,.035,.022];
    for(let i=0;i<diem.length-1;i++)ong(diem[i],diem[i+1],kinh[i],bauXa,g,kinh[i+1]);
  }else uon(ga ? [[.4, .3, .04], [.36, .2, .1], [.22, .2, .14], [.1, .25, .15]] : [[.72, .36, .04], [.66, .22, .07], [.45, .17, .1], [.2, .22, .13], [.08, .27, .15]], to ? .024 : .016, ongXa);
  const lonPo = to ? 1.25 : 1, mauPo = [ct || ga ? den : bac, P("#7c8794", 190), P("#1b1d20", 150), bac, P("#39414a", 170), P("#8b949c", 170), P("#caa36a", 190), P("#181b22", 170), P("#a5a9ab", 155), P("#303339", 135)][xe.po] ?? [P("#5b6cd8", 200), P("#1b1d20", 150), P("#1b1d20", 150), P("#c9ced3", 170), den][xe.po - 14] ?? bac; // 14-18: titan cháy, tam giác, carbon, full inox, xe ga
  const ongPo = (x0,y0,x1,y1,z,r) => {
    const dau=V(x0,y0,z), truc=V(x1,y1,z+.04).sub(dau);
    const l=truc.length(), a=r*lonPo;
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1),truc.normalize());
    // Tiết diện dọc của lon, đai inox và miệng pô cuộn mép.
    const tien=(m,ds)=>{
      const geo=new THREE.LatheGeometry(ds.map(([y,k])=>new THREE.Vector2(k*a,y)),hinhThap?12:32);
      if(xe.po===15){
        const pos=geo.attributes.position;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i), z=pos.getZ(i), f=1+.115*Math.cos(3*Math.atan2(z,x));
          pos.setXYZ(i,x*f,pos.getY(i),z*f);
        }
        geo.computeVertexNormals();
      }
      const o=them(geo,m);
      o.position.copy(dau);
      o.quaternion.copy(q);
      return geo;
    };
    const carbon = !hinhThap && (xe.po===2 || xe.po===16);
    const voPo = carbon ? beMat("#ffffff",150,.18,.36,.65) : mauPo;
    const thanPo = tien(voPo,xe.po===11 ? [[0,0],[0,.42],[l-.015,1.12],[l,1.1]] : [[0,0],[0,.69],[.025,.98],[l-.014,1.12],[l,1.1]]);
    if(carbon){
      // Vân sợi đan chéo 2/2, giữ kích thước mắt dệt theo chiều dài thực.
      voPo.map=veTranh(THREE,64,64,c=>{
        for(let i=0;i<4;i++) for(let j=0;j<4;j++){
          const ngang=(i+j)%4<2, x=i*16, y=j*16;
          const mau=c.createLinearGradient(x,y,x+(ngang?0:16),y+(ngang?16:0));
          mau.addColorStop(0,"#111317");
          mau.addColorStop(.4,ngang?"#52565c":"#303439");
          mau.addColorStop(1,"#181a1e");
          c.fillStyle=mau;
          c.fillRect(x,y,16,16);
        }
      });
      voPo.map.repeat.set(Math.round(2*Math.PI*a/.019),l/.019);
      const {uv,position}=thanPo.attributes;
      for(let i=0;i<uv.count;i++) uv.setY(i,position.getY(i)/l);
    }
    for(const y of [.036,l-.03]){
      const k=xe.po===11 ? .42+.7*y/(l-.015) : .98+.14*(y-.025)/(l-.039);
      tien(bac,[[y,k],[y+.002,k+.035],[y+.013,k+.04],[y+.015,k]]);
    }
    const nap=[1,4].includes(xe.po)?P("#456aab",170):xe.po===6?P("#8056ac",170):[3,8,16,17].includes(xe.po)?bac:thep;
    tien(nap,[[l,1.1],[l+.009,1.095],[l+.033,.74],[l+.035,.56]]);
    tien(bac,[[l+.035,.56],[l+.05,.56],[l+.052,.53],[l+.052,.47]]);
    tien(ranh,[[l+.052,.47],[l-.04,.47],[l-.04,0]]);
  };
  if (xe.po === 4) ongPo(.14, .24, -.08, .31, .15, .05);
  else if (xe.po === 5) { ongPo(.1, .26, -.32, .42, .15, .04); ongPo(.1, .36, -.32, .54, .15, .04); }
  else if (xe.po === 6) ongPo(.12, .25, -.4, .3, .15, .026);
  else if (xe.po === 7) ongPo(.03, .25, -.27, .44, .17, .049);
  else if (xe.po === 8) ongPo(.18, .26, -.33, .38, .16, .065);
  else if (xe.po === 9) ongPo(.2, .25, -.37, .32, .14, .055);
  else if (xe.po === 10) ongPo(.19,.24,-.41,.36,.15,.049);
  else if (xe.po === 11) ongPo(.12,.24,-.26,.43,.16,.06);
  else if (xe.po === 12) ongPo(.04,.28,-.34,.39,.15,.031);
  else if (xe.po === 13) ongPo(.11,.27,-.15,.37,.15,.046);
  else if (xe.po === 14) ongPo(.06, .27, -.34, .5, .16, .057);
  else if (xe.po === 16) ongPo(.1, .26, -.22, .4, .16, .068);
  else if (xe.po === 18) ongPo(.16, .22, -.12, .3, .17, .075); // lon xe ga ngắn mập, đặt thấp
  else if (xe.po === 15) ongPo(.1, .3, -.25, .52, .17, .052); // lon tam giác ngắn hếch cao
  else if (xe.po === 17) { uon([[.15, .27, .1], [0, .22, .15], [-.15, .3, .17]], .026, bac); ongPo(-.12, .3, -.4, .45, .17, .055); }
  else if (xe.po === 3) { uon([[.1, .26, .15], [-.05, .24, .17], [-.16, .34, .18], [-.2, .42, .18]], .022, bac); ongPo(-.18, .4, -.4, .58, .16, .045); }
  else if (xe.po) ongPo(.12, .27, -.32, .46, .15, .05);
  else if (xe.thi===2) ongPo(.10,.27,-.39,xe.kieuHaiThi==="nsr"?.48:.33,.15,xe.kieuHaiThi==="rx"?.036:.031);
  else ongPo(.14, .25, -.36, ct || ga ? .4 : .33, .14, .044);

  // Dàn nhựa
  if (ga) { // xe ga: sàn để chân phẳng, yếm trước, cốp dưới yên
    const sh = xe.dang === "sh";
    // SH: viền lấy theo ảnh chụp ngang của Honda VN, quy về chiều dài cơ sở của mô hình.
    const anh = anhXe(xe.loai), vi = xe.loai === "vision";
    if (anh) { hinh(anh.yem, .2, son, .05, g, true); hinh(anh.san, .24, den, .01); } // Vision cũng lấy viền theo ảnh ngang Honda VN
    if (vi) { hinh([[0.792, 1.030], [1.008, 1.056], [1.104, 0.871], [1.176, 0.713], [1.056, 0.647], [1.008, 0.528], [0.960, 0.317], [0.912, 0.304], [0.864, 0.528], [0.804, 0.739], [0.756, 0.924]], .18, son, .05, g, true); hinh([[0.384, 0.330], [0.936, 0.330], [0.924, 0.198], [0.432, 0.211]], .24, den, .01); }
    if (sh) { hinh([[0.800, 0.939], [1.020, 0.899], [1.191, 0.778], [1.081, 0.644], [1.044, 0.429], [0.959, 0.255], [0.874, 0.228], [0.837, 0.429], [0.837, 0.752]], .2, son, .05, g, true); hinh([[0.386, 0.268], [0.947, 0.268], [0.959, 0.188], [0.386, 0.188]], .26, den, .01); }
    hinh(anh ? anh.than : vi ? [[-0.240, 0.845], [-0.024, 0.797], [0.264, 0.734], [0.408, 0.660], [0.432, 0.528], [0.492, 0.383], [0.456, 0.317], [0.360, 0.396], [0.264, 0.528], [0.144, 0.620], [0.024, 0.673], [-0.168, 0.700], [-0.264, 0.752]] : sh ? [[-0.273, 0.891], [-0.054, 0.845], [0.312, 0.792], [0.581, 0.757], [0.654, 0.671], [0.630, 0.564], [0.410, 0.564], [0.190, 0.644], [-0.054, 0.730], [-0.224, 0.746]] : [[-.42, .84], [-.3, .88], [.08, .79], [.36, .74], [.43, .58], [.38, .38], [.18, .4], [-.04, .54], [-.26, .7]], vi ? .13 : .15, son, .075, g, true);
    hinh([[-.2, .64], [.05, .52], [.24, .4], [.4, .36], [.42, .46], [.22, .52], [.04, .62], [-.14, .7]], .33, den, .012);
    hinh(anh ? anh.yen : vi ? [[-0.192, 0.871], [0.264, 0.832], [0.528, 0.818], [0.624, 0.752], [0.612, 0.647], [0.456, 0.686], [0.144, 0.766], [-0.192, 0.818]] : sh ? [[-0.029, 0.926], [0.386, 0.899], [0.605, 0.832], [0.666, 0.757], [0.581, 0.746], [0.312, 0.778], [-0.029, 0.837]] : [[-.36, .89], [-.3, .96], [-.02, .93], [.06, .87], [.34, .86], [.44, .8], [.42, .75], [.08, .8]], .22, da, .03);
    hinh([[.34, .27], [.86, .27], [.92, .34], [.84, .37], [.4, .37]], .28, den, .02);
    hinh([[.32, .24], [.84, .24], [.95, .36], [.9, .37], [.8, .3], [.34, .32]], .34, son, .02);
    if (!sh && !vi && !anh) hinh([[.84, .28], [.94, .32], [1.06, .56], [1.1, .78], [1.03, .98], [.95, 1.0], [.99, .78], [.94, .56], [.82, .38]], .21, son, .06, g, true);
    hinh([[.8, .36], [.9, .54], [.95, .78], [.91, .98], [.87, .96], [.9, .78], [.85, .56], [.76, .38]], .34, den, .02);
    if (sh) {
      hinh([[.86, 1.02], [1.02, .98], [1.08, 1.06], [1.02, 1.16], [.9, 1.18]], .2, son, .04);
      const l = them(new THREE.SphereGeometry(.06, 18, 12).scale(.5, .75, 1.7), sang); l.position.set(1.085, 1.075, 0);
      for (const z of [-.12, .12]) { const c = them(new THREE.SphereGeometry(.03, 10, 8).scale(.6, 1.6, .8), cam); c.position.set(1.1, .82, z); }
      them(new THREE.BoxGeometry(.02, .035, .2), bac).position.set(1.14, .74, 0);
    } else {
      hinh([[.86, 1.02], [.98, .99], [1.03, 1.05], [.96, 1.13], [.88, 1.13]], .18, den, .035);
      hinh([[1.0, .99], [1.12, .8], [1.17, .72], [1.1, .64], [1.04, .7]], .12, den, .03);
      for (const z of [-1, 1]) { const l = them(new THREE.SphereGeometry(.05, 14, 10).scale(.6, .45, 1.6), sang); l.position.set(1.135, .79, z * .085); l.rotation.set(z * .35, 0, .5); them(new THREE.SphereGeometry(.026, 10, 8).scale(.6, .7, 1.7), cam).position.set(1.07, .92, z * .12); }
    }
    const lui = sh || vi || anh ? .16 : 0; // SH đuôi ngắn hơn theo ảnh thật
    uon([[-.12 + lui, .88, -.14], [-.34 + lui, .95, -.12], [-.44 + lui, .96, 0], [-.34 + lui, .95, .12], [-.12 + lui, .88, .14]], .014, den);
    ong(V(-.43 + lui * 1.1, lui ? .86 : .78, -.09), V(-.43 + lui * 1.1, lui ? .86 : .78, .09), .028, do_);
  } else if (pkl || tran) { // mô tô: bình xăng cao, đuôi vểnh, dàn áo ôm máy
    const dai=to?.205:.168;
    vo([[.12,.816,.83,.04],[.25,.75,.92,.133],[.4,.72,1.01,dai*.97],[.58,.70,1.032,dai],[.72,.73,.996,dai*.87],[.83,.79,.905,.085],[.85,.83,.85,.02]],son);
    ong(V(.59,1.025),V(.59,1.035),.06,thep);
    ong(V(.59,1.035),V(.59,1.038),.042,bac);
    vo([[-.45,.963,.98,.04],[-.34,.9,.996,.125],[-.1,.778,.91,.124],[.12,.717,.836,.102],[.31,.69,.81,.1]],son);
    vo([[-.385,.97,1.01,.094],[-.22,.92,1.01,.116],[-.105,.861,.934,.104],[-.04,.83,.859,.131],[.14,.796,.84,.129],[.29,.809,.871,.098]],da);
    vo([[.06,.71,.77,.06],[.28,.47,.81,.135],[.51,.29,.76,.165],[.77,.32,.74,.168],[.91,.44,.7,.124]],den);
    for (const s of [-1,1]){
      const z=s*.143;
      ong(V(.34,.38,z),V(.13,.75,z),.027,thep);
      ong(V(.13,.75,z),V(.84,.87,z),.032,thep);
      ong(V(.34,.38,z),V(.84,.87,z),.034,thep);
      ong(V(.42,.455,z),V(.42,.455,s*.192),.131,thep);
      ong(V(.42,.455,s*.192),V(.42,.455,s*.2),.097,den);
      ong(V(.42,.455,s*.2),V(.42,.455,s*.205),.071,xe.loai==="v4"?P("#937554",130):thep);
      for(let i=0;i<9;i++){
        const x=.42+.112*Math.cos(i*.698), y=.455+.112*Math.sin(i*.698);
        ong(V(x,y,s*.19),V(x,y,s*.198),.008,bac);
      }
      hinh([[.28,.32],[.387,.48],[.364,.55],[.25,.38],[.18,.33]],.013,xam,.004).position.z=s*.218;
      ong(V(.26,.345,z),V(.26,.345,s*.263),.014,xam);
      ong(V(0,R,s*.095),V(.365,.405,z),.045,thep,g,.064);
      ong(V(0,R,s*.092),V(0,R,s*.152),.019,bac);
      for(let k=0;k<3;k++)uongPo(s,k);
    }
    function uongPo(s,k){
      const z=s*(.045+k*.026);
      uon([[.86,.61,z],[.91,.44,z],[.8,.225,z],[.54,.195,z],[.22,.21,z]],.019,ongXa);
    }
    loXo(.19,.425,0,.255,.047,phuocM||vang);
    if(phuocM)ong(V(.25,.62,.06),V(.33,.62,.06),.024,phuocM); // phuộc độ có bình dầu phụ
    for(let i=0;i<12;i++) ong(V(.89,.475+i*.02,-.141),V(.89,.475+i*.02,.141),.006,thep);
    if (pkl) {
      vo([[.24,.234,.237,.1],[.47,.195,.30,dai],[.77,.17,.39,dai*1.02],[.91,.25,.47,.165],[.967,.389,.41,.12]],son,g,.55);
      vo([[.47,.707,.709,.158],[.72,.47,.795,dai],[.89,.406,.889,dai*1.14],[1.04,.68,.904,.202],[1.209,.782,.859,.143],[1.31,.83,.851,.046]],son,g,.6);
      vo([[.768,.874,.88,.105],[.91,.838,1.028,.19],[1.098,.813,1.013,.18],[1.268,.82,.925,.129],[1.318,.85,.868,.04]],son);
      vo([[.843,1.08,1.091,.106],[.947,1,1.1,.134],[1.082,.986,1.048,.11],[1.219,.91,.938,.05]],kinhDen);
      for(const s of [-1,1]){
        const z=dai*1.11*s;
        hinh([[.6,.646],[.823,.684],[.926,.729],[.821,.524],[.694,.412],[.736,.547]],.005,den,.004).position.z=z;
        hinh([[.512,.72],[.807,.77],[1.014,.834],[.838,.733],[.684,.698]],.009,son,.003).position.z=z*1.025;
        hinh([[.5,.31],[.785,.391],[.938,.552],[.865,.365],[.718,.277]],.01,son,.005).position.z=z*.933;
        for(let j=0;j<3;j++)ong(V(.71+j*.014,.59-j*.03,z),V(.86-j*.01,.652-j*.03,z),.005,thep);
        uon([[1.306,.853,s*.043],[1.278,.878,s*.109],[1.19,.914,s*.16],[1.117,.925,s*.179]],.031,den);
        uon([[1.318,.86,s*.045],[1.298,.882,s*.11],[1.215,.923,s*.169],[1.111,.942,s*.187]],.009,sang);
        uon([[1.285,.86,s*.113],[1.235,.853,s*.146],[1.196,.875,s*.174]],.01,sang);
        ong(V(1.025,.89,s*.076),V(1.159,.504,s*.076),.032,phuocM||vang);
      }
    } else {
      vo([[.6,.635,.697,.16],[.81,.593,.85,.204],[.967,.702,.774,.153]],son);
      vo([[.96,.823,1.01,.062],[1.088,.797,.995,.127],[1.175,.84,.878,.065]],den);
      if(xe.tron){
        ong(V(1.09,.89),V(1.18,.89),.108,bac);ong(V(1.18,.89),V(1.19,.89),.094,sang);
      }else for(const z of [-.055,.055])bau(1.143,.903,z,.046,.038,.052,sang);
    }
    for(const s of [-1,1]) uon([[-.455,.975,s*.012],[-.431,.97,s*.078],[-.302,.944,s*.13]],.013,do_);
  } else if (ct) {
    const anh = anhXe(xe.loai);
    if (anh) { hinh(anh.than, .09, son, .045, g, true); hinh(anh.yen, .2, da, .03, g, true); hinh(anh.yem, .22, son, .025); hinh(anh.mui, .16, son, .02); } // ốp côn tay góc cạnh, không bo spline
    else hinh([[-.38, .93], [-.12, .9], [.28, .8], [.56, .74], [.66, .58], [.5, .44], [.34, .5], [.1, .66], [-.2, .82]], .15, son, .03);
    hinh([[-.2, .8], [.1, .64], [.34, .48], [.5, .43], [.6, .5], [.36, .58], [.14, .72], [-.14, .85]], .22, den, .012);
    if (!anh) { hinh([[-.35, .95], [-.06, .96], [.02, .88], [.3, .85], [.5, .82], [.56, .75], [.3, .79], [-.08, .88]], .2, da, .025);
    hinh([[1.06, .96], [.94, .97], [.6, .72], [.5, .56], [.56, .4], [.72, .34], [.9, .5], [1.02, .7]], .17, son, .03); }
    if (!anh) hinh([[1.09, .9], [1.0, .94], [.9, .62], [.7, .32], [.82, .27], [.99, .46], [1.1, .7]], .3, den, .02);
    if (!anh) hinh([[1.1, .88], [.99, .86], [.86, .6], [.8, .42], [.95, .52], [1.08, .72]], .34, son, .02);
    if (!anh) hinh([[.9, 1.1], [.89, .99], [1.04, .83], [1.25, .84], [1.2, .95], [1.06, 1.1], [.97, 1.15]], .16, son, .035);
    if (xe.kieuHaiThi==="xipo") {
      hinh([[1.204,.89],[1.269,.904],[1.246,.961],[1.173,.979]],.20,den,.005);
      hinh([[1.247,.904],[1.270,.913],[1.255,.954],[1.225,.967]],.172,sang,.003);
      for(let i=-3;i<=3;i++)them(new THREE.BoxGeometry(.007,.032,.0015),bac).position.set(1.271,.931,i*.023);
    } else if(xe.kieuHaiThi==="yaz"){
      for(const s of [-1,1]){
        const z=s*.083;
        bau(1.229,.924,z,.044,.042,.066,den);
        const l=bau(1.255,.921,z,.025,.026,.054,sang);l.rotation.x=s*.17;l.rotation.z=-.28;
        bau(1.121,.859,s*.167,.026,.017,.035,cam);
      }
    } else {
      for (const z of [-.075, .075]) { const l = them(new THREE.SphereGeometry(.035, 12, 8).scale(1.3, .6, 1.5), sang); l.position.set(1.235, .895, z); l.rotation.z = -.5; }
      hinh([[.93, 1.12], [.99, 1.17], [1.13, 1.04], [1.09, 1.02]], .12, P("#24303c", 160), .006);
    }
    const duoi = anh ? anh.than[0][0] + .02 : -.38;
    ong(V(duoi, .92, -.06), V(duoi, .92, .06), .016, do_);
  } else {
    vo([[-.346,.784,.79,.063],[-.243,.706,.873,.131],[.158,.568,.847,.157],[.41,.485,.762,.134],[.544,.607,.672,.083]],son);
    vo([[-.311,.845,.858,.076],[-.202,.846,.927,.133],[.101,.798,.897,.14],[.425,.755,.844,.121],[.57,.755,.786,.089]],da);
    vo([[.86,1.015,1.06,.067],[.949,.923,1.118,.153],[1.092,.891,1.087,.139],[1.182,.941,1.035,.076]],son);
    bau(1.163,.989,0,.047,.069,.104,bac);
    bau(1.182,.989,0,.039,.059,.092,sang);
    for(const z of [-.135,.135])bau(1.097,.971,z,.044,.027,.035,cam);
    hinh([[-.02, .62], [.28, .49], [.46, .45], [.55, .52], [.34, .57], [.08, .68]], .24, den, .01);
    hinh([[1.02, .94], [.92, .95], [.6, .67], [.5, .54], [.6, .46], [.78, .56], [.98, .8]], .1, son, .03);
    hinh([[1.06, .95], [.97, .97], [.87, .74], [.72, .46], [.6, .32], [.69, .28], [.85, .42], [.99, .64]], .36, son, .02);
    hinh([[.98, .96], [.95, .97], [.85, .74], [.7, .46], [.58, .32], [.62, .3], [.75, .46], [.89, .72]], .3, P("#c9ced3", 60), .012);
    uon([[-.1, .84, -.12], [-.3, .9, -.11], [-.4, .92, 0], [-.3, .9, .11], [-.1, .84, .12]], .012, bac);
    ong(V(-.35, .8, -.07), V(-.35, .8, .07), .026, do_);
  }
  const veTruoc = them(new THREE.TorusGeometry(R + .028, .045, 8, 20, 1.75).scale(1, 1, to ? 1.5 : 1.15), ct && !pkl ? den : son); veTruoc.position.set(TRUC, R, 0); veTruoc.rotation.z = .75;
  hinh([[-.3, .72], [-.16, .78], [-.3, .5], [-.4, .42], [-.42, .44]], .13, den, .01);
  const bien = them(new THREE.PlaneGeometry(.2, .15), new THREE.MeshBasicMaterial({ map: veTranh(THREE, 256, 192, c => { c.fillStyle = "#f5f5f2"; c.fillRect(0, 0, 256, 192); c.strokeStyle = "#222"; c.lineWidth = 5; c.strokeRect(6, 6, 244, 180); c.fillStyle = "#181818"; c.font = "700 74px 'Saira Condensed', sans-serif"; c.textAlign = "center"; c.fillText("29-NT", 128, 82); c.fillText(({"#6b2d2d":"435.82","#2f5a3a":"729.15","#5a4a86":"385.46"})[mauAo]||"868.83", 128, 162); }, false) }));
  bien.position.set(-.43, .58, 0); bien.rotation.set(0, -Math.PI / 2, 0); bien.rotateX(-.25);

  // Tay lái
  ong(V(.93, 1.06, -.3), V(.97, 1.05, 0), .012, den); ong(V(.97, 1.05, 0), V(.93, 1.06, .3), .012, den);
  for (const z of [-1, 1]) { ong(V(.935, 1.06, z * .2), V(.925, 1.062, z * .33), .019, da); if (xe.mon.guong.ten === "Zin") { ong(V(.95, 1.06, z * .2), V(.93, 1.25, z * .27), .006, den); them(new THREE.SphereGeometry(.05, 12, 8).scale(.25, .7, 1), den).position.set(.925, 1.27, z * .29); }
    else if (xe.mon.guong.ten === "Gù") { ong(V(.925, 1.06, z * .33), V(.97, 1.13, z * .37), .006, den); them(new THREE.CylinderGeometry(.045, .045, .012, 18).rotateZ(Math.PI / 2), den).position.set(.97, 1.15, z * .38); } }
  for(const s of [-1,1]){
    if(mon.guong.ten==="Zin")bau(.914,1.27,s*.29,.008,.031,.046,P("#7e93aa",175));
    if(mon.guong.ten==="Gù")bau(.963,1.15,s*.38,.006,.04,.04,P("#7e93aa",175));
  }
  if (!ga) for (const z of [-.16, .16]) ong(V(.5, .3, 0), V(.48, .3, z * 1.35), .012, den);
  if (!ga) { canChan=new THREE.Group();g.add(canChan);ong(V(-.06,.02,0),V(.13,0,.01),.008,bac,canChan);them(new THREE.BoxGeometry(.035,.012,.04),den,canChan).position.set(.13,0,.02); } // cần thắng chân bên phải, dời xuống dưới mũi giày người lái // cần thắng chân bên phải

  // Chi tiết và phụ kiện
  for(const s of [-1,1]){
    ong(V(.925,1.062,s*.324),V(.925,1.062,s*.355),.019,mon.gu.mau?P(mon.gu.mau,130):thep);
    // Tay côn/tay thắng quay quanh chốt; game xoay theo lúc bóp.
    const chot=new THREE.Group();chot.position.set(.964,1.06,s*.165);g.add(chot);
    ong(V(0,0,0),V(.018,-.013,s*.155),.006,bac,chot);them(new THREE.CylinderGeometry(.012,.012,.02,10),den,chot);
    canTay[s<0?0:1]=chot;
    if(!ct)loXo(.04,.384,s*.132,.206,.028,phuocM||thep);
    if(!ct&&phuocM)ong(V(.07,.56,s*.16),V(.07,.46,s*.16),.019,phuocM); // bình dầu phụ
    if(mon.tem.mau){
      const z=(ga?.204:ct&&!pkl&&!tran?.15:pkl||tran?.208:.22)*s;
      const diem=ga?[[-.25,.797],[.33,.652],[.16,.62]]:pkl||tran?[[.31,.874],[.738,.928],[.59,.87]]:ct?[[.834,.48],[1.066,.836],[.969,.766]]:[[.675,.363],[1.022,.886],[.963,.84]];
      hinh(diem,.004,P(mon.tem.mau,120),.001).position.z=z;
    }
  }
  if(xe.dang==="co"){
    bau(.056,.628,0,.395,.199,.226,son);
    ong(V(1,1.073),V(1.125,1.073),.092,bac);
    ong(V(1.125,1.073),V(1.131,1.073),.081,sang);
  }
  // Chóa và thấu kính lấy dáng theo đầu xe. Hai đèn trợ sáng nằm thấp hơn chóa chính.
  if(mon.den.kieu||mon.troSang.sang){
    const loai=mon.den.kieu, xuong=new THREE.Group();
    xuong.name="Cum den nang cap";
    g.add(xuong);
    const guongBi=P("#9aafc4",150), kinhBi=new THREE.MeshPhongMaterial({
      color:mon.den.mau,emissive:mon.den.mau,emissiveIntensity:.24,shininess:175,specular:0xeffaff
    });
    const [x,y]=pkl?[1.305,.858]:tran?[1.177,.895]:ct?[1.256,.897]:ga&&xe.dang!=="sh"&&xe.dang!=="co"?[1.157,.79]:ga?[1.135,1.068]:[1.211,.989];
    const kinhTro=kinhBi.clone();kinhTro.color.set(mon.troSang.mau||"#fff");kinhTro.emissive.copy(kinhTro.color);
    const bi=(a,b,z,r,rong=1,kinh=kinhBi)=>{
      ong(V(a-.044,b,z),V(a+.008,b,z),r*1.14,den,xuong,r*1.08);
      ong(V(a+.008,b,z),V(a+.016,b,z),r*1.04,guongBi,xuong,r);
      bau(a+.018,b,z,r*.38,r*.87,r*.88*rong,kinh,xuong);
      bau(a+.021+r*.37,b+r*.18,z+r*.14,r*.09,r*.22,r*.21,sang,xuong);
    };
    if(loai==="bi")bi(x,y,0,.045);
    if(loai==="doi")for(const s of [-1,1])bi(x,y,s*.058,.035);
    if(loai==="led"){
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const a=x-.025-i*.012, b=y+.01+i*.009, z=s*(.053+i*.029);
        bau(a,b,z,.019,.015,.022,den,xuong);
        bau(a+.012,b,z,.01,.007,.017,sang,xuong);
      }
    }
    const coc=["suong","tour"].includes(loai);
    if(coc||mon.troSang.sang)for(const tro of [false,true]){
      if(tro?!mon.troSang.sang:!coc)continue;
      const a=pkl?1.263:1.153,b=(ga?.632:.689)-(tro&&coc?.095:0),r=tro?.026+mon.troSang.w*.0003:loai==="suong"?.032:.041;
      for(const s of [-1,1]){
        ong(V(a-.065,b-.022,s*.117),V(a-.028,b,s*.175),.009,den,xuong);
        bi(a,b,s*.175,r,tro?1:loai==="suong"?1.34:1,tro?kinhTro:kinhBi);
      }
    }
  }
  if(mon.gioCan.can)vo([[.907,1.1,1.12,.09],[.975,1.09,mon.gioCan.can<.9?1.29:1.21,.155],[1.133,.991,1.029,.09]],kinhDen);
  // Chữ tên phiên bản và đường chỉ trên hông xe.
  const nhan=veTranh(THREE,512,96,c=>{
    c.transform(1,0,-.24,1,23,0);
    c.fillStyle=["#f2f2f0","#e8b21a","#22cecb"].includes(mauSon)?"#171a22":"#fafaf8";
    c.font="700 69px 'Saira Condensed', sans-serif";
    c.fillText(xe.ten.split(" (")[0].toUpperCase(),10,70,464);
    c.fillRect(12,78,315,4);
    c.fillStyle=mon.tem.mau||"#b2bbc4";c.fillRect(332,78,130,4);
  },false);
  const chu=new THREE.MeshBasicMaterial({map:nhan,transparent:true,depthWrite:false});
  const [px,py,pz,nghieng]=pkl||tran?[.5,.926,to?.211:.178,.04]:ga?[.045,.704,xe.dang==="co"?.232:.204,-.17]:ct?[.072,.794,.128,-.24]:[.074,.722,.162,-.165];
  for(const s of [-1,1]){
    const o=them(new THREE.PlaneGeometry(.255,.048),chu);
    o.position.set(px,py,s*pz);o.rotation.set(0,s<0?Math.PI:0,s*nghieng);
  }
  // Bộ đồ bảo hộ, mũ trùm kín đầu. Các khớp tay, chân đặt theo vị trí gác chân và ghi đông.
  const ng=new THREE.Group(), racing=pkl||tran;
  ng.position.set(.14,racing?.846:.863,0); g.add(ng);
  const ao=P(mauAo||mon.ao.mau||"#232933",11), quan=P("#1c2029",10), giay=P("#17191e",24), non=P(mon.non.mau||mauSon,135);
  const vien=P(mauAo?mauSon:mon.ao.mau?"#21262c":mauSon,40);
  const vx=pkl?.41:ct?.33:.256,vy=pkl?.357:ct?.436:.485;
  const thanTren=new THREE.Group();ng.add(thanTren);
  const lung=vo([[-.05,-.088,.089,.121],[.055,-.116,.108,.153],[.134,-.103,.123,.149],[.263,-.113,.141,.164],[.404,-.132,.151,.202],[.48,-.123,.145,.218],[.527,-.104,.116,.19],[.566,-.06,.066,.087]],ao,thanTren,.86);
  lung.rotation.z=Math.atan2(vy,vx);
  // Trải da áo theo chiều ngang lưng, bám các tiết diện cong của thân.
  const gL=lung.geometry, dinh=gL.attributes.position, pAo=[], uv=[], mat=[];
  for(let j=0;j<dinh.count/24;j++){
    for(let i=0;i<=10;i++){
      const k=j*24+(29-i)%24;
      pAo.push(dinh.getX(k),dinh.getY(k)+.002,dinh.getZ(k));
      uv.push(1-i/10,kep((dinh.getX(k)-.073)/.46,0,1));
      const u=j*11+i;
      if(i&&j)mat.push(u-12,u-11,u,u-12,u,u-1);
    }
  }
  const gAo=new THREE.BufferGeometry();
  gAo.setAttribute("position",new THREE.Float32BufferAttribute(pAo,3));
  gAo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  gAo.setIndex(mat);gAo.computeVertexNormals();
  const daAo=kho.daAo??=veTranh(THREE,768,768,c=>c.drawImage(anhPho[4],0,0,768,768),false);
  daAo.userData.chung=true;
  const vlAo=new THREE.MeshPhongMaterial({map:daAo,bumpMap:daAo,bumpScale:.002,color:mauAo||mon.ao.mau||0xffffff,side:THREE.DoubleSide,shininess:17,specular:0x282828});
  them(gAo,vlAo,thanTren).rotation.z=lung.rotation.z;
  const chi=(ds,r,m,cha)=>them(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ds),18,r,5),m,cha);
  const diemAo=(l,d,z=0)=>V(vx*l-vy*d,vy*l+vx*d,z);
  const daiAo=(l,d,z,w,h,r,m)=>{
    const o=bau(0,0,0,w,h,r,m,thanTren);o.position.copy(diemAo(l,d,z));o.rotation.z=lung.rotation.z;return o;
  };
  daiAo(.021,0,0,.133,.127,.166,quan);
  daiAo(.145,0,0,.036,.125,.158,giay);
  for(const s of [-1,1]){
    chi([[.18,.049,.151],[.5,.044,.164],[.774,.026,.201],[.93,.058,.202]].map(([a,b,z])=>diemAo(a,b,z*s)),.007,vien,thanTren);
    for(let j=0;j<5;j++)daiAo(.31+.045*j,.068,.144*s,.009,.04,.016,quan);
  }
  ong(V(vx,vy),V(vx+.082,vy+.144),.074,giay,thanTren);
  daiAo(1,.009,0,.038,.097,.104,giay);
  // Cổ áo, đường may phản quang và miếng đệm riêng trên áo người lái.
  chi([[.41,-.067,0],[.56,-.084,0],[.76,-.08,0],[.94,-.055,0]].map(([a,b,z])=>diemAo(a,b,z)),.005,quan,thanTren);
  for(const s of [-1,1]){
    chi([[.24,.079,.106],[.43,.088,.123],[.58,.069,.151],[.74,.056,.167]].map(([a,b,z])=>diemAo(a,b,z*s)),.0035,vien,thanTren);
    daiAo(.22,.037,s*.128,.069,.013,.019,giay);
  }
  const mu=new THREE.Group(); thanTren.add(mu);mu.position.set(vx+.098,vy+.157,0);mu.scale.set(.96,.96,.94);
  // Vỏ mũ, khe thoát khí và kính ôm mặt.
  vo([[-.163,-.018,.057,.061],[-.124,-.084,.118,.111],[-.05,-.114,.154,.133],[.025,-.117,.151,.141],[.093,-.123,.119,.123],[.147,-.124,.032,.084],[.17,-.109,-.047,.056]],non,mu,.9);
  vo([[-.022,-.041,.053,.143],[.075,-.05,.071,.136],[.144,-.057,.061,.099],[.17,-.057,.036,.059],[.18,-.038,.018,.015]],P(mon.kinh.mau||"#101923",185),mu,.8);
  vo([[-.176,.042,.062,.081],[-.131,.049,.083,.113],[-.107,.05,.084,.104]],giay,mu);
  vo([[-.13,-.088,-.062,.079],[-.075,-.116,-.083,.126],[.071,-.135,-.106,.128],[.16,-.132,-.107,.078]],giay,mu);
  bau(.165,-.09,0,.014,.021,.052,giay,mu);
  const ray=P("#ebeff0",70);
  // Viền kính nhiều lớp và khe thoát khí trên cằm.
  const vienKinh=P("#3d505e",110);
  for(const s of [-1,1]){
    chi([V(.017,.045,.139*s),V(.079,.055,.129*s),V(.141,.042,.099*s),V(.173,.02,.064*s)],.0035,vienKinh,mu);
    for(let j=0;j<3;j++)bau(.152-j*.014,-.081-j*.008,s*(.061+j*.012),.016,.004,.011,den,mu);
  }
  for(const s of [-1,1]){
    chi([V(-.158,-.026,.047*s),V(-.167,.035,.054*s),V(-.115,.111,.052*s),V(-.04,.152,.045*s),V(.039,.147,.042*s),V(.113,.09,.047*s)],.009,ray,mu);
    chi([V(-.149,-.039,.079*s),V(-.129,-.03,.108*s),V(-.058,-.04,.136*s),V(.004,-.066,.138*s),V(.115,-.089,.113*s)],.008,giay,mu);
    bau(-.154,.002,.056*s,.013,.016,.032,giay,mu);
    bau(-.144,.079,.072*s,.028,.011,.028,den,mu);
    ong(V(.005,.006,s*.133),V(.005,.006,s*.146),.023,thep,mu);
    ong(V(.005,.006,s*.146),V(.005,.006,s*.149),.013,giay,mu);
  }
  // Mỗi cánh tay gồm bắp tay, cẳng tay và bàn tay. Bàn tay gắn cứng vào ghi đông; datTay gập khuỷu theo thân.
  const canh=[];
  for(const s of [-1,1]){
    const vai=V(vx-.049,vy-.009,s*.181),khuyu=V(.486,.997-ng.position.y,s*.293),tay=V(.789,1.065-ng.position.y,s*.273);
    const bap=new THREE.Group(),cang=new THREE.Group(),ban=new THREE.Group();ng.add(bap,cang,ban);
    canh.push({bap,cang,ban,vai,khuyu,tay});
    khop(vai,khuyu,.081,ao,bap,.052);khop(khuyu,tay,.057,ao,cang,.037);
    const diem=(a,b,f)=>a.clone().lerp(b,f);
    const boc=(a,b,f,w,r,m)=>ong(diem(a,b,f),diem(a,b,f+w),r,m,a===vai?bap:cang);
    boc(vai,khuyu,.14,.25,.081,vien);
    boc(vai,khuyu,.39,.036,.074,ray);
    boc(vai,khuyu,.47,.032,.069,giay);
    for(let j=0;j<5;j++)boc(vai,khuyu,.68+j*.05,.023,.064-j*.0015,quan);
    const giap=bau(vai.x,vai.y+.012,s*.211,.093,.078,.061,quan,bap);
    giap.rotation.z=-.49;
    bau(khuyu.x,khuyu.y-.014,s*.305,.068,.055,.051,giay,cang);
    boc(khuyu,tay,.17,.36,.058,quan);
    boc(khuyu,tay,.49,.061,.057,vien);
    boc(khuyu,tay,.61,.31,.054,giay);
    boc(khuyu,tay,.73,.081,.057,ao);
    bau(tay.x-.015,tay.y+.013,tay.z,.068,.039,.052,giay,ban);
    // Ngón trỏ và ngón giữa gác trên tay côn/tay thắng, đi theo cần khi bóp; hai ngón còn lại nắm tay nắm.
    const can=canTay[s<0?0:1];
    if(can)for(const zc of [.073,.095]){
      const f=zc/.155,lx=.018*f,ly=-.013*f,z=zc*s;
      chi([V(lx-.03,ly+.03,z),V(lx+.004,ly+.022,z),V(lx+.016,ly,z),V(lx+.004,ly-.022,z)],.011,giay,can);
      bau(lx-.03,ly+.036,z,.014,.009,.01,thep,can);
    }
    for(let i=can?2:0;i<4;i++){
      const z=(.238+i*.022)*s;
      chi([V(.783,tay.y+.039,z),V(.817,tay.y+.028,z),V(.828,tay.y-.002,z),V(.809,tay.y-.032,z)],.012,giay,ban);
      bau(.785,tay.y+.046,z,.015,.009,.01,thep,ban);
    }
    bau(.774,tay.y-.023,s*.235,.043,.021,.022,giay,ban);
    const goi=V(ga?.49:.396,-.154,s*(racing?.211:.18)), chan=V(ga?.44:racing?.12:.289,(ga?.439:racing?.423:.385)-ng.position.y,s*(racing?.219:.186));
    khop(V(.01,0,s*.087),goi,.102,quan,ng,.072);
    khop(goi,chan,.076,quan,ng,.048);
    bau(goi.x,goi.y,goi.z+s*.04,.074,.086,.044,giay,ng);
    ong(chan,chan.clone().lerp(goi,.53),.058,giay,ng,.071);
    ong(chan.clone().lerp(goi,.38),chan.clone().lerp(goi,.46),.072,vien,ng);
    // Bàn chân phải xoay quanh cổ chân để đạp cần thắng sau.
    const coChan=new THREE.Group();coChan.position.copy(chan);ng.add(coChan);
    bau(.045,-.024,0,.126,.055,.058,giay,coChan);
    bau(.05,-.067,0,.124,.014,.058,thep,coChan);
    if(s>0&&!ga){banChan=coChan;if(canChan)canChan.position.set(ng.position.x+chan.x+.02,ng.position.y+chan.y-.075,chan.z);}
    if(s<0&&!ga){ // cần số bên trái dưới mũi giày: lên số móc lên, về số đạp xuống
      chanSo=coChan;canSo=new THREE.Group();canSo.position.set(ng.position.x+chan.x-.02,ng.position.y+chan.y-.06,chan.z);g.add(canSo);
      ong(V(0,0,0),V(.16,.01,0),.007,bac,canSo);them(new THREE.CylinderGeometry(.009,.009,.05,8).rotateX(Math.PI/2),den,canSo).position.set(.16,.01,0);
    }
  }
  for(const n of [g,ng,thanTren,...canh.flatMap(c=>[c.bap,c.cang,c.ban]),mu,...banh]) gomLuoi(THREE, n);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  g.scale.setScalar(xe.to || 1);
  const huong=V(0,0),S=V(0,0),K=V(0,0),q=new THREE.Quaternion(), dua=(n,a,b,a2,b2)=>{ // đưa đoạn a-b về a2-b2
    n.quaternion.setFromUnitVectors(b.clone().sub(a).normalize(),huong.copy(b2).sub(a2).normalize());
    n.position.copy(a2).sub(K.copy(a).applyQuaternion(n.quaternion));
  };
  const datTay=()=>{ for(const {bap,cang,vai,khuyu,tay} of canh){
    q.setFromEuler(thanTren.rotation);S.copy(vai).applyQuaternion(q);
    const a=vai.distanceTo(khuyu),b=khuyu.distanceTo(tay),truc=tay.clone().sub(S),d=Math.min(truc.length(),a+b-.002);truc.normalize();
    const doc=(a*a-b*b+d*d)/(2*d),cao=Math.sqrt(Math.max(0,a*a-doc*doc));
    const ra=khuyu.clone().sub(S);ra.addScaledVector(truc,-ra.dot(truc)).normalize();
    const e=S.clone().addScaledVector(truc,doc).addScaledVector(ra,cao);
    dua(bap,vai,khuyu,S,e);dua(cang,khuyu,tay,tay.clone().addScaledVector(huong.copy(tay).sub(e).normalize(),-b),tay);
  } };
  return { canTay, canChan, banChan, canSo, chanSo, g, banh, nguoi: ng, thanTren,mu,canh,datTay, ban: xe.banh, hau:do_ };
}
// Gộp các mảnh cùng chất liệu thành một để điện thoại vẽ nhẹ hơn.
function gomLuoi(THREE, nhom) {
  const theo = new Map();
  for (const o of nhom.children) if (o.isMesh && !o.material.map) (theo.get(o.material) || theo.set(o.material, []).get(o.material)).push(o);
  for (const [m, ds] of theo) {
    const pos = [], nor = [];
    for (const o of ds) {
      o.updateMatrix();
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).applyMatrix4(o.matrix);
      for (const v of g.attributes.position.array) pos.push(v);
      for (const v of g.attributes.normal.array) nor.push(v);
      nhom.remove(o);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    nhom.add(new THREE.Mesh(g, m));
  }
}

// Viền thân xe đo trên ảnh chụp ngang của hãng (pixel). truc: [x trục sau, x trục trước, y mặt đất];
// quy về mô hình theo chiều dài cơ sở 1,22 và nâng 10% chiều cao cho khớp ghi đông, người lái.
const ANH_XE = {
  lead: { truc: [145, 705, 550], than: [[30,228],[120,215],[230,240],[330,270],[410,300],[430,340],[420,395],[400,400],[330,385],[250,365],[180,335],[100,300],[60,280],[35,255]],
    yem: [[500,170],[600,150],[690,250],[700,290],[680,320],[600,400],[570,450],[545,440],[540,300],[520,200]], san: [[420,395],[560,415],[560,465],[420,455]],
    yen: [[120,205],[230,200],[400,225],[430,250],[435,300],[380,280],[250,245],[120,225]] },
  ab160: { truc: [145, 690, 505], than: [[30,150],[60,150],[150,165],[260,195],[380,230],[450,270],[470,300],[400,320],[330,310],[250,290],[170,255],[100,240],[55,225]],
    yem: [[510,90],[560,100],[600,135],[660,180],[700,230],[710,260],[650,300],[620,330],[580,360],[560,330],[545,290],[520,190],[500,110]], san: [[440,300],[560,300],[560,335],[440,335]],
    yen: [[100,160],[210,170],[320,175],[400,190],[435,215],[430,255],[360,235],[250,205],[120,185]] },
  winner: { truc: [165, 660, 470], than: [[78,142],[150,150],[230,160],[330,195],[400,215],[420,235],[380,255],[300,250],[240,215],[170,185],[110,170]],
    yen: [[130,135],[220,150],[300,175],[370,172],[400,190],[395,215],[330,205],[240,185],[150,160]],
    yem: [[410,215],[470,175],[560,120],[620,140],[680,195],[670,225],[600,240],[560,300],[540,360],[500,400],[440,395],[410,330],[420,260]],
    mui: [[500,95],[560,90],[640,150],[680,190],[640,215],[560,180],[520,140]] },
  // Exciter 155: ảnh Yamaha VN chụp mặt trái, đã lật x = 800 - x cho đầu xe quay sang phải.
  exciter: { truc: [175, 675, 515], than: [[80,172],[160,190],[240,205],[330,230],[400,245],[410,280],[350,285],[280,265],[200,240],[120,210],[75,190]],
    yen: [[100,160],[200,175],[300,190],[380,205],[400,225],[380,240],[300,220],[200,200],[110,185]],
    yem: [[700,215],[630,160],[540,150],[500,180],[400,235],[360,280],[450,300],[500,350],[530,420],[560,440],[550,330],[600,280],[690,240]],
    mui: [[620,140],[540,60],[525,70],[530,120],[560,170],[600,180]] },
  // Vario 160 (Click): ảnh Honda VN chụp mặt trái, lật x = 486 - x.
  va160: { truc: [106, 426, 305], than: [[41,150],[66,110],[136,125],[206,150],[276,165],[281,200],[246,215],[186,200],[126,180],[66,165]],
    yen: [[56,100],[156,110],[246,120],[281,135],[276,160],[226,150],[146,135],[66,120]],
    yem: [[446,140],[416,95],[376,60],[336,55],[326,100],[346,160],[366,230],[386,240],[406,180],[441,165]],
    san: [[366,225],[276,225],[276,245],[366,245]] },
  // Grande: ảnh Yamaha VN chụp mặt trái, lật x = 800 - x.
  grande: { truc: [150, 680, 560], than: [[400,300],[380,260],[250,265],[100,255],[40,270],[20,320],[40,360],[120,365],[240,370],[350,400],[390,410]],
    yen: [[405,240],[350,220],[200,215],[80,215],[70,250],[200,265],[350,280],[400,300]],
    yem: [[600,160],[540,150],[500,180],[510,280],[540,380],[550,440],[560,480],[600,470],[660,320],[630,210]],
    san: [[550,420],[270,420],[270,470],[550,470]] },
};
ANH_XE.ab125 = ANH_XE.ab160; ANH_XE.va125 = ANH_XE.va160;
function anhXe(loai) {
  const a = ANH_XE[loai]; if (!a) return null;
  const [sx, tx, gy] = a.truc, k = 1.22 / (tx - sx), doi = p => p.map(([x, y]) => [(x - sx) * k, (gy - y) * k * 1.1]);
  return Object.fromEntries(Object.entries(a).filter(([t]) => t !== "truc").map(([t, p]) => [t, doi(p)]));
}
