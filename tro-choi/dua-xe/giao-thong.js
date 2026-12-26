// Hướng +x, mặt đất x/z. "mot" là đường một chiều theo thứ tự điểm bản đồ.
const NHIP_PHO = {
  ngay:  {xe:46, nguoi:46, den:false},
  chieu: {xe:0,  nguoi:26, den:true},
  dem:   {xe:0,  nguoi:3,  den:true}
};
function taoGiaoThong(khu,ve,buoi,ban){
  const muc=NHIP_PHO[buoi], xe=[], nguoi=[];
  let hat=1234567, gio=0, lan=-1, ma=0;
  const random=()=>((hat=(Math.imul(hat,1664525)+1013904223)>>>0)/4294967296);
  const lay=a=>a[Math.floor(random()*a.length)];
  const son=[0xf5f5f0,0xc7cbcb,0x243144,0xb91e1a,0x166478,0x262931,0xeeeeef,0x873f28];
  const vai=[0xc96237,0xf8e6c8,0x108465,0x2860ae,0xdee4f0,0x344349,0x822b2b,0xe8ae41];
  const khoa=(x,z)=>Math.round(x*2)+"|"+Math.round(z*2);
  const cach=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const nut=new Map(),vaoNut=new Map(),mau=[],he=[],cua=[],den=[];
  const cachGoc=(a,b)=>Math.abs(goc(a-b));
  const cuaSo=16, chuKy=32; // 12 s xanh, 3 s vàng, 1 s đỏ toàn giao lộ
  const cayDen=new Map(),idDen=new Set();
  const caoXe=t=>t.r?.d.caoTai?.(t.x,t.z)??0;
  const caoBan=()=>khu.caoTai?.(ban.x,ban.z,ban.huong)??0;
  let nhomDen=null, taiDen=null, xDen=Infinity,zDen=Infinity;
  function phaDen(t){
    const n=((gio+t.lech+t.nhom*cuaSo)%chuKy+chuKy)%chuKy;
    return n<12?2:n<15?1:0; // đỏ / vàng / xanh
  }
  function capNhatDen(){
    if(typeof THREE==="undefined"||!khu.nhom)return;
    if(!nhomDen){
      nhomDen=new THREE.Group();khu.nhom.add(nhomDen);
      const hop=(...a)=>new THREE.BoxGeometry(...a);
      const mat=c=>new THREE.MeshBasicMaterial({color:c});
      taiDen={
        cot:new THREE.CylinderGeometry(.065,.09,3.7,8),dau:hop(.28,1.1,.34),
        bong:new THREE.CircleGeometry(.112,16).rotateY(-Math.PI/2),vach:hop(.27,.018,1),
        kim:mat(0x43505a),nhua:mat(0x182027),son:mat(0xf1f2e7),
        bat:[mat(0xff433c),mat(0xffca38),mat(0x45fa83)],
        tat:[mat(0x4a1517),mat(0x483913),mat(0x123d22)]
      };
    }
    if(Math.hypot(ban.x-xDen,ban.z-zDen)>35){
      xDen=ban.x;zDen=ban.z;
      const ds=den.filter(d=>cach(d,ban)<135).sort((a,b)=>cach(a,ban)-cach(b,ban)).slice(0,32);
      const can=new Set(ds.map(d=>d.id));
      for(const [id,g] of cayDen)if(!can.has(id)){nhomDen.remove(g);cayDen.delete(id)}
      for(const d of ds){
        const c=taiDen;
        let g=cayDen.get(d.id);
        if(!g){
          const rap=(h,m,x,y,z)=>{const a=new THREE.Mesh(h,m);a.position.set(x,y,z);g.add(a);return a};
          g=new THREE.Group();nhomDen.add(g);cayDen.set(d.id,g);
          const le=khu.tay?-1:1;
          const w=d.rong, ben=le*(w/2+.9);
          rap(c.cot,c.kim,0,1.85,ben);
          rap(c.dau,c.nhua,-.02,3.64,ben);
          g.userData.bong=[0,1,2].map(i=>rap(c.bong,c.tat[i],-.167,4.0-i*.35,ben));
          const vach=rap(c.vach,c.son,0,.06,d.mot?0:le*w/4);
          vach.scale.z=w*(d.mot?.9:.44);
          g.position.set(d.x,0,d.z);g.rotation.y=-d.h;
        }
        g.userData.den=d;
      }
    }
    for(const g of cayDen.values()){
      const n=phaDen(g.userData.den);
      for(let i=0;i<3;i++)g.userData.bong[i].material=i===n?taiDen.bat[i]:taiDen.tat[i];
    }
  }
  function bo(){
    if(!nhomDen)return;
    khu.nhom.remove(nhomDen);cayDen.clear();
    for(const o of Object.values(taiDen))for(const a of Array.isArray(o)?o:[o])a.dispose();
    nhomDen=taiDen=null;xDen=zDen=Infinity;
  }
  function duongMoi(){
    nut.clear();vaoNut.clear();idDen.clear();mau.length=he.length=cua.length=den.length=0;
    xDen=zDen=Infinity;
    const them=(a,b,d,L)=>{
      const h=Math.atan2(b[1]-a[1],b[0]-a[0]),u=Math.cos(h),v=Math.sin(h);
      const r={a,b,d,L,h,u,v,cuoi:khoa(...b),dau:khoa(...a)},k=r.dau;
      if(!nut.has(k))nut.set(k,[]);
      nut.get(k).push(r);
      if(!vaoNut.has(r.cuoi))vaoNut.set(r.cuoi,[]);
      vaoNut.get(r.cuoi).push(r);
      for(let i=0,n=Math.ceil(L/12);i<n;i++){
        const s=(i+.5)*L/n;
        mau.push({r,s,x:a[0]+u*s,z:a[1]+v*s});
      }
    };
    for(const d of khu.duong){
      if(d.r<3.7)continue;
      for(let j=1;j<d.p.length;j++){
        const a=d.p[j-1],b=d.p[j], L=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(L<.3)continue;
        them(a,b,d,L);
        if(!d.mot)them(b,a,d,L);
        if(L<6||d.cau||(d.he??2.6)<1.1)continue;
        const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
        for(const ben of [-1,1]){
          const le=ben*(d.r*.5+Math.min(1.77,(d.he??2.6)*.7));
          for(let i=0;i<L-5;i+=25){
            const l=Math.min(26,L-i);
            he.push({x:a[0]+u*(i+l*.5)-v*le,z:a[1]+v*(i+l*.5)+u*le,u,v,l});
          }
        }
      }
    }
    // Đây là đèn mô phỏng: chỉ đặt ở giao lộ có từ ba nhánh, hai luồng
    // cắt nhau và đường đủ rộng. Không dừng xe trên cầu/đường chui.
    const matDat=r=>!r.d.cau&&!r.d.ham&&r.d.r>=5.6;
    for(const [k,di] of nut){
      const a=(vaoNut.get(k)||[]).filter(matDat),b=di.filter(matDat),canh=[];
      for(const h of [...a.map(r=>r.h+Math.PI),...b.map(r=>r.h)])
        if(!canh.some(g=>cachGoc(g,h)<.48))canh.push(h);
      if(canh.length<3||a.length<2)continue;
      const gocChinh=a.reduce((m,r)=>r.d.r>m.d.r?r:m).h;
      const nhom=r=>Math.abs(Math.cos(r.h-gocChinh))>.707?0:1;
      if(!a.some(r=>nhom(r)===1))continue;
      const lech=(Math.abs(Math.round(a[0].b[0]*1.9+a[0].b[1]*2.7))%cuaSo);
      for(const r of a){
        if(!b.some(t=>cachGoc(t.h,r.h)<2.2))continue;
        const ngang=Math.max(0,...[...a,...b].filter(t=>nhom(t)!==nhom(r)).map(t=>t.d.r/2));
        const l=Math.min(13,Math.max(4,ngang+1.75));
        const d={id:k+"|"+Math.round(r.h*15),x:r.b[0]-r.u*l,z:r.b[1]-r.v*l,h:r.h,nhom:nhom(r),lech,rong:r.d.r,mot:r.d.mot};
        if(!idDen.has(d.id)){idDen.add(d.id);den.push(d)}
        // Vạch có thể nằm trên đoạn trước nếu dữ liệu chia đường thành nhiều đốt ngắn.
        let p=r,s=r.L-l,ds=0;
        while(p&&ds<12){
          if(!p.den||s<p.den.s)p.den={d,s};
          if(s>=-22) {
            const h=(vaoNut.get(p.dau)||[]).find(q=>matDat(q)&&cachGoc(q.h,p.h)<.25&&(q.d===p.d||q.d.ten&&q.d.ten===p.d.ten));
            if(!h||h===r)break;
            s+=h.L;p=h;ds++;
          }else break;
          if(s-p.L>24)break;
        }
      }
    }
    for(const o of khu.manh?.values()||[khu])for(const c of o.cua||[])cua.push(c);
  }
  duongMoi();
  // Ưu tiên đi tiếp trên cùng phố. Không đi ngược chiều hay quay đầu đột ngột.
  function tiep(r,oto){
    let tot=-Infinity,chon=null;
    for(const b of nut.get(r.cuoi)||[]){
      const dot=b.u*r.u+b.v*r.v;
      if(Math.abs((r.d.caoTai?.(...r.b)??0)-(b.d.caoTai?.(...b.a)??0))>2.5)continue;
      if(dot<-.52||(oto&&b.d.r<5.6))continue;
      const diem=dot+(b.d===r.d ? .55 : 0)+(b.d.ten&&b.d.ten===r.d.ten ? .23 : 0)+random()*.91;
      if(diem>tot){tot=diem;chon=b}
    }
    return chon;
  }
  function leLan(r,t){
    const {matCat:m,r:rong,mot}=r.d;
    if(!m||!mot)return mot?(t.oto?-.19:.28)*rong:(t.oto?.19:.35)*rong;
    const k=t.oto?Math.max(0,m.lan-2):m.lan-1;
    return ((k+.5)/m.lan-.5)*(rong-2*m.le);
  }
  function dich(r,s,t){
    const le=leLan(r,t);
    return [r.a[0]+r.u*s-r.v*le,r.a[1]+r.v*s+r.u*le];
  }
  function phiaTruoc(p){
    const x=p.x-ban.x,z=p.z-ban.z,d=Math.hypot(x,z);
    return (x*Math.cos(ban.huong)+z*Math.sin(ban.huong))/Math.max(1,d);
  }
  function coTheThem(p,xa,dau){
    const d=cach(p,ban);
    return d<xa && d>(dau?8:phiaTruoc(p)>.25?59:16);
  }
  function uuTien(p){
    const d=cach(p,ban);
    return (muc===NHIP_PHO.dem?Math.abs(d-58)+25:d+15)*(1.45-.87*phiaTruoc(p))*(.68+random()*.82);
  }
  function themXe(dau){
    const ds=mau.filter(p=>coTheThem(p,151,dau)).map(p=>[uuTien(p),p]).sort((a,b)=>a[0]-b[0]);
    for(const [,p] of ds){
      if(xe.length>=muc.xe)break;
      const {r,s}=p,oto=r.d.r>=5.6 && (xe.filter(t=>t.oto).length<Math.ceil(muc.xe*.27) && (xe.length===0||random()<.37));
      const sau=tiep(r,oto);
      if(!sau&&r.L-s<40)continue;
      const h=r.h,[x,z]=dich(r,s,{oto});
      const t={r,s,h,x,z,oto,sau,so:ma++,son:lay(son),ao:lay(vai),di:random()*4,v:4+random()*2,toc:(oto?7:5)+random()*4};
      if(cach(t,ban)<10||xe.some(b=>cach(t,b)<(oto||b.oto?6.5:4.5))||khu.chamNha(x,z))continue;
      xe.push(t);
    }
  }
  // Kiểm tra cả quãng đi để không cắt ngang lòng đường, vách nhà hay mặt nước.
  function loDi(p){
    if(p.lo!==undefined)return p.lo;
    let a=null,tot=0;
    for(let i=-p.l*.5+.35;i<p.l*.5;i+=.85){
      const x=p.x+i*p.u,z=p.z+i*p.v,kc=khu.tim(x,z).kc;
      if(kc<.48||kc>(p.nha?10:2.8)||khu.chamNha(x,z)||khu.chamNuoc(x,z)||khu.ngoai(x,z)){a=null;continue}
      a??=i;
      if(i-a>tot){
        tot=i-a;
        p.lo={x:p.x+a*p.u,z:p.z+a*p.v,u:p.u,v:p.v,dai:tot};
      }
    }
    if(tot<2.15)p.lo=null;
    return p.lo;
  }
  function themNguoi(dau){
    const ds=[];
    for(const nhom of [he,cua])for(const p of nhom)if(coTheThem(p,108,dau))ds.push([uuTien(p)*(p.nha?.93:1),p]);
    ds.sort((a,b)=>a[0]-b[0]);
    for(const [,p] of ds){
      if(nguoi.length>=muc.nguoi)break;
      const l=loDi(p);
      if(!l||nguoi.some(t=>t.l===l))continue;
      const s=l.dai*(.15+.7*random()),ben=random()<.5?1:-1;
      const t={l,s,ben,nha:p.nha,x:l.x+s*l.u,z:l.z+s*l.v,h:Math.atan2(ben*l.v,ben*l.u),k:.91+random()*.14,ao:lay(vai),buoc:random()*6,toc:.8+.63*random(),tui:random()<.38,dung:0};
      if(!nguoi.some(b=>cach(t,b)<2.2))nguoi.push(t);
    }
  }
  function diBo(t,dt){
    const {l}=t;
    const g=Math.atan2(l.v*t.ben,l.u*t.ben);
    t.h+=goc(g-t.h)*Math.min(1,dt*5);
    if(t.dung>0){t.dung=Math.max(0,t.dung-dt);return}
    const ds=t.toc*dt;
    t.s+=ds*t.ben;
    t.buoc+=ds*5.15;
    if(t.s<0||t.s>l.dai){
      t.s=kep(t.s,0,l.dai); t.ben*=-1;
      t.dung=t.nha?1.6+random()*4:.7+random()*.95;
    }
    t.x=l.x+t.s*l.u; t.z=l.z+t.s*l.v;
  }
  const daiThan=t=>t.oto?2.2:1.02, rongThan=t=>t.oto?.91:.42;
  function dungThan(a,b){
    if(Math.abs(a.x-b.x)>5||Math.abs(a.z-b.z)>5||
      Math.abs(caoXe(a)-caoXe(b))>2.5)return false;
    const c=Math.cos(a.h),s=Math.sin(a.h),u=Math.cos(b.h),v=Math.sin(b.h),x=b.x-a.x,z=b.z-a.z;
    const m=Math.abs(c*u+s*v),n=Math.abs(c*v-s*u);
    const da=daiThan(a),db=daiThan(b),ra=rongThan(a),rb=rongThan(b);
    return Math.abs(x*c+z*s)<da+db*m+rb*n+.08&&Math.abs(z*c-x*s)<ra+db*n+rb*m+.08&&
      Math.abs(x*u+z*v)<db+da*m+ra*n+.08&&Math.abs(z*u-x*v)<rb+da*n+ra*m+.08;
  }
  function lai(t,dt,doi){
    const {r,s,sau}=t,c=Math.cos(t.h),n=Math.sin(t.h);
    const y=caoXe(t),yBan=caoBan();
    let toc=t.toc, can=Infinity;
    t.giuNe=Math.max(0,(t.giuNe||0)-dt);
    // Mấy xe ở ngã tư nhường nhau vòng tròn thì đứng mãi: chờ 8 giây không vì đèn đỏ là được lách qua xe khác hướng trong 3 giây.
    t.lach=t.cho>8&&!t.denDo?3:Math.max(0,(t.lach||0)-dt);
    const lachQua=b=>t.lach>0&&Math.cos(b.h-t.h)<.64;
    let ne=t.giuNe?t.dichNe:0;
    // Cùng chiều thì giữ khoảng trống, cắt ngang thì nhường xe đã vào giao lộ trước.
    function ham(kc,v=0){
      toc=Math.min(toc,Math.max(0,v+(kc-.87)*.72));
      can=Math.min(can,Math.max(0,kc-.18));
    }
    const tin=r.den;
    t.denDo=false;
    if(tin){
      const kc=tin.s-s-(t.oto?2.28:1.02);
      const pha=phaDen(tin.d);
      if(kc>=-.15&&(pha===0||pha===1&&kc>Math.max(.5,t.v*t.v/8))){
        t.denDo=true;
        toc=Math.min(toc,Math.sqrt(2*3.1*Math.max(0,kc-.24)));
        can=Math.min(can,Math.max(0,kc-.22));
      }
    }
    if(!sau)toc=Math.min(toc,Math.max(0,(r.L-s)*.65));
    else if(r.L-s<11&&Math.cos(sau.h-r.h)<.84)toc=Math.min(toc,3.3);
    function nhuong(b,dua){
      if(Math.abs(y-(dua?(khu.caoTai?.(b.x,b.z,b.huong)??0):caoXe(b)))>2.5)return;
      const x=b.x-t.x,z=b.z-t.z,truoc=x*c+z*n,ngang=Math.abs(x*n-z*c);
      if(truoc<=0||truoc>18||ngang>5)return;
      const g=(dua?b.huong:b.h)-t.h,doc=Math.cos(g);
      const dai=(t.oto?2.3:1)+(b.oto?2.3:1);
      const rong=(t.oto?.96:.39)+(b.oto?.96:.39);
      const vb=dua?b.s.v:b.v;
      if(dua&&truoc<16&&ngang<rong+.65&&(doc<-.6||vb<1)){
        const le=leLan(r,t);
        const bien=r.d.r/2-(t.oto?1.03:.48);
        const khoang=(b.x-r.a[0])*(-r.v)+(b.z-r.a[1])*r.u;
        const trai=khoang-rong-.45,phai=khoang+rong+.45;
        const dich=phai>bien||trai>=-bien&&Math.abs(trai-le)<Math.abs(phai-le)?trai:phai;
        ne=t.dichNe=kep(dich,-bien,bien)-le;
        t.giuNe=1.2;
        if(ngang<rong&&truoc<dai+3.6)toc=Math.min(toc,2);
        return;
      }
      if(doc>.64&&ngang<rong+.23)ham(truoc-dai,vb*doc*.88);
      else if(doc<-.64&&ngang<rong+.25){
        // Lách sang mép làn nếu gặp xe ngược hướng hoặc xe đứng tại vạch.
        const ben=x*n-z*c;
        const mucNe=(ben>0?1:-1)*(rong+.35-ngang);
        const le=leLan(r,t);
        const bien=r.d.r/2-(t.oto?1.09:.53);
        ne=kep(mucNe,-bien-le,bien-le);

      }else if(Math.abs(doc)<=.64 && (dua || b.v>.6 || b.so<t.so&&t.cho<1.8)){
        const denTruoc=truoc/Math.max(1,t.v),catNgang=(x*n-z*c)*Math.sign(Math.sin(g));
        const denBen=catNgang/Math.max(1,vb);
        if(catNgang>-rong-.7&&truoc<dai+8&&(dua||denBen<denTruoc-.35||Math.abs(denBen-denTruoc)<=.35&&b.so<t.so)){
          if(vb<.6&&ngang<rong+.35||vb>=.6&&ngang<rong+.75||vb>1&&Math.abs(denBen-denTruoc)<1.3)ham(truoc-dai*.77);
        }
      }
    }
    for(const b of xe)if(b!==t&&!lachQua(b))nhuong(b,false);
    nhuong(ban,true);for(const b of doi)nhuong(b,true);
    // Giữ chỗ cho toàn thân xe người chơi kể cả khi cắt ngang ở ngã tư.
    const bx=ban.x+.57*Math.cos(ban.huong),bz=ban.z+.57*Math.sin(ban.huong);
    const dau=(bx-t.x)*r.u+(bz-t.z)*r.v;
    if(Math.abs(yBan-y)<2.5&&dau>-4&&dau<16){
      const le=leLan(r,t);
      const khoang=(bz-r.a[1])*r.u-(bx-r.a[0])*r.v;
      const trong=(t.oto?1.57:1.02)+.75*Math.abs(Math.sin(ban.huong-r.h));
      const bien=r.d.r/2-(t.oto?1:.44);
      if(Math.abs(khoang-le-ne)<trong){
        const ben=khoang-le>0?-1:1;
        let diem=khoang+ben*trong;
        if(Math.abs(diem)>bien)diem=khoang-ben*trong;
        t.giuNe=.65;
        ne=t.dichNe=kep(diem,-bien,bien)-le;
      }
    }
    const truoc={r:t.r,s:t.s,sau:t.sau,h:t.h,x:t.x,z:t.z,ne:t.ne,di:t.di,cuoi:t.cuoi};
    t.phanh=toc<t.v-.3;
    t.v+=kep(toc-t.v,-7*dt,2.1*dt);
    t.ne=(t.ne||0)+(ne-(t.ne||0))*Math.min(1,dt*3);
    if(dt>0)t.v=Math.min(t.v,can/dt);
    const ds=t.v*dt;
    t.cho=t.v<.45?(t.cho||0)+dt:0;
    t.di+=ds;
    t.s+=ds;
    while(t.s>=t.r.L&&t.sau){
      t.s-=t.r.L;t.r=t.sau;t.sau=tiep(t.r,t.oto);
    }
    if(!t.sau&&t.r.L-t.s<1)t.cuoi=true;
    // Nội suy tâm làn và góc lái khi qua giao lộ.
    const [x,z]=dich(t.r,t.s,t), mix=Math.min(1,dt*4.5);
    // Xe chỉ lệch ngang được khi bánh có lăn: đứng yên ở góc cua mà vẫn trượt về giữa làn là lao vào xe bên cạnh.
    const ex=x-n*t.ne-t.x-ds*c,ez=z+c*t.ne-t.z-ds*n,keo=Math.min(mix,(t.v*1.2+.15)*dt/(Math.hypot(ex,ez)||1));
    t.x+=ds*c+ex*keo;
    t.z+=ds*n+ez*keo;
    t.h+=goc(t.r.h-t.h)*mix*Math.min(1,.05+t.v/1.5);
    const dx=t.x-bx,dz=t.z-bz;
    if(Math.abs(yBan-caoXe(t))<2.5&&dx*dx+dz*dz<19){
      const u=Math.cos(t.h),v=Math.sin(t.h),along=dx*u+dz*v,side=dz*u-dx*v;
      const bao=(t.oto?1.4:.85)+.65*Math.abs(Math.sin(ban.huong-t.h));
      const nhich=bao-Math.abs(side);
      if(nhich>0&&Math.abs(along)<(t.oto?3.3:2.1)){
        const a=nhich*Math.sign(side||ne||1);
        t.x-=v*a;t.z+=u*a;
      }
    }
    // Kiểm tra thân xoay với SAT trước khi chốt bước, kể cả hai xe cắt ngang.
    // Xe đã cập nhật và xe chưa cập nhật đều chiếm chỗ: không nhập chung vị trí.
    const vuong=()=>xe.some(b=>b!==t&&!lachQua(b)&&dungThan(t,b));
    let ket=vuong();
    // Chỉ cọ vì đang lệch ngang thì thôi lệch, chạy thẳng tiếp. Đang nhanh mà đứng khựng lại là xe sau tông vào đuôi.
    if(ket&&ds>0){t.x=truoc.x+ds*c;t.z=truoc.z+ds*n;t.h=truoc.h;t.ne=truoc.ne;ket=vuong();}
    if(ket){
      const denDo=t.denDo;Object.assign(t,truoc);
      t.v=Math.max(0,t.v-9*dt);t.phanh=true;t.denDo=denDo;t.cho=Math.max(.1,t.cho||0)+dt;
    }
  }
  function capNhat(dt,doi=[],doiO=false,guong=false){
    gio+=dt;
    if(doiO)duongMoi();
    if(gio>=lan||doiO){
      const dau=lan<0;
      lan=gio+.56;
      for(const ds of [xe,nguoi])for(let i=ds.length-1;i>=0;i--){
        const t=ds[i],d=cach(t,ban);
        if(d>(ds===xe?163:117)||(d>49&&phiaTruoc(t)<-.28)||((t.cuoi||t.cho>35&&!t.denDo)&&(d>58||phiaTruoc(t)<0||t.cho>(t.cuoi?6:60))))ds.splice(i,1); // đứng chắn đường quá lâu thì dọn cả khi ở gần
      }
      if(xe.length<muc.xe)themXe(dau);
      if(nguoi.length<muc.nguoi)themNguoi(dau);
    }
    const n=Math.max(1,Math.ceil(dt/.055));
    for(let i=0;i<n;i++)for(const t of xe)lai(t,dt/n,doi);
    capNhatDen();
    ve.batDau();
    for(const t of xe){
      const cao=t.r.d.caoTai,c=Math.cos(t.h),s=Math.sin(t.h);
      t.y=caoXe(t);
      t.doc=cao?Math.atan2(cao(t.x+c*1.1,t.z+s*1.1)-cao(t.x-c*1.1,t.z-s*1.1),2.2):0;
      const kc=cach(t,ban),dot=phiaTruoc(t);
      // Vật thể nằm giữa máy bám đuôi và người lái không được che cả khung hình.
      const che=!guong&&t.oto&&kc<6.6&&dot<-.48&&kc*Math.sqrt(Math.max(0,1-dot*dot))<1.83;
      if(!che&&(kc<(guong?45:10)||dot>.28))ve.veXe(t,muc.den);
    }
    for(const t of nguoi){
      diBo(t,dt);
      if(cach(t,ban)<(guong?27:9)||phiaTruoc(t)>.28)ve.veNguoi(t);
    }
    ve.ketThuc();
  }
  // Mũi xe chạm xe khác: trừ tốc độ theo vận tốc tương đối, cho phép dắt lùi.
  function canDuong(x,z,h,y=caoBan()){
    const c=Math.cos(h),s=Math.sin(h);
    for(const b of xe){
      const dx=x-b.x,dz=z-b.z;
      if(Math.abs(dx)>4||Math.abs(dz)>4||Math.abs(y-caoXe(b))>2.5||dx*c+dz*s>1.25)continue;
      const u=Math.cos(b.h),v=Math.sin(b.h);
      if(Math.abs(dx*u+dz*v)<(b.oto?2.28:1.01)&&Math.abs(dx*v-dz*u)<(b.oto?1.15:.58))
        return Math.max(0,b.v*(u*c+v*s));
    }
    return Infinity;
  }
  return {xe,nguoi,den,capNhat,canDuong,bo};
}
