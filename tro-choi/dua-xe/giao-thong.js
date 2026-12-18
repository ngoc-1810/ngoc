// Hướng +x, mặt đất x/z. "mot" là đường một chiều theo thứ tự điểm bản đồ.
const NHIP_PHO = {
  ngay:  {xe:46, nguoi:46, den:false},
  chieu: {xe:29, nguoi:26, den:true},
  dem:   {xe:5,  nguoi:3,  den:true}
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
  const nut=new Map(),mau=[],he=[],cua=[];
  function duongMoi(){
    nut.clear();mau.length=he.length=cua.length=0;
    const them=(a,b,d,L)=>{
      const h=Math.atan2(b[1]-a[1],b[0]-a[0]),u=Math.cos(h),v=Math.sin(h);
      const r={a,b,d,L,h,u,v,cuoi:khoa(...b)},k=khoa(...a);
      if(!nut.has(k))nut.set(k,[]);
      nut.get(k).push(r);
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
    for(const o of khu.manh?.values()||[khu])for(const c of o.cua||[])cua.push(c);
  }
  duongMoi();
  // Ưu tiên đi tiếp trên cùng phố. Không đi ngược chiều hay quay đầu đột ngột.
  function tiep(r,oto){
    let tot=-Infinity,chon=null;
    for(const b of nut.get(r.cuoi)||[]){
      const dot=b.u*r.u+b.v*r.v;
      if(dot<-.52||(oto&&b.d.r<5.6))continue;
      const diem=dot+(b.d===r.d ? .55 : 0)+(b.d.ten&&b.d.ten===r.d.ten ? .23 : 0)+random()*.91;
      if(diem>tot){tot=diem;chon=b}
    }
    return chon;
  }
  function dich(r,s,t){
    const rong=r.d.r;
    const le=r.d.mot?(t.oto?-.19:.28)*rong:(t.oto?.19:.35)*rong;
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
  function lai(t,dt,doi){
    const {r,s,sau}=t,c=Math.cos(t.h),n=Math.sin(t.h);
    let toc=t.toc, can=Infinity;
    t.giuNe=Math.max(0,(t.giuNe||0)-dt);
    let ne=t.giuNe?t.dichNe:0;
    // Cùng chiều thì giữ khoảng trống, cắt ngang thì nhường xe đã vào giao lộ trước.
    function ham(kc,v=0){
      toc=Math.min(toc,Math.max(0,v+(kc-.87)*.72));
      can=Math.min(can,Math.max(0,kc-.18));
    }
    if(!sau)toc=Math.min(toc,Math.max(0,(r.L-s)*.65));
    else if(r.L-s<11&&Math.cos(sau.h-r.h)<.84)toc=Math.min(toc,3.3);
    function nhuong(b,dua){
      const x=b.x-t.x,z=b.z-t.z,truoc=x*c+z*n,ngang=Math.abs(x*n-z*c);
      if(truoc<=0||truoc>18||ngang>5)return;
      const g=(dua?b.huong:b.h)-t.h,doc=Math.cos(g);
      const dai=(t.oto?2.3:1)+(b.oto?2.3:1);
      const rong=(t.oto?.96:.39)+(b.oto?.96:.39);
      const vb=dua?b.s.v:b.v;
      if(dua&&truoc<16&&ngang<rong+.65&&(doc<-.6||vb<1)){
        const le=r.d.mot?(t.oto?-.19:.28)*r.d.r:(t.oto?.19:.35)*r.d.r;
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
        const le=r.d.mot?(t.oto?-.19:.28)*r.d.r:(t.oto?.19:.35)*r.d.r;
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
    for(const b of xe)if(b!==t)nhuong(b,false);
    nhuong(ban,true);for(const b of doi)nhuong(b,true);
    // Giữ chỗ cho toàn thân xe người chơi kể cả khi cắt ngang ở ngã tư.
    const bx=ban.x+.57*Math.cos(ban.huong),bz=ban.z+.57*Math.sin(ban.huong);
    const dau=(bx-t.x)*r.u+(bz-t.z)*r.v;
    if(dau>-4&&dau<16){
      const le=r.d.mot?(t.oto?-.19:.28)*r.d.r:(t.oto?.19:.35)*r.d.r;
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
    t.x+=ds*c+(x-n*t.ne-t.x-ds*c)*mix;
    t.z+=ds*n+(z+c*t.ne-t.z-ds*n)*mix;
    t.h+=goc(t.r.h-t.h)*mix;
    const dx=t.x-bx,dz=t.z-bz;
    if(dx*dx+dz*dz<19){
      const u=Math.cos(t.h),v=Math.sin(t.h),along=dx*u+dz*v,side=dz*u-dx*v;
      const bao=(t.oto?1.4:.85)+.65*Math.abs(Math.sin(ban.huong-t.h));
      const nhich=bao-Math.abs(side);
      if(nhich>0&&Math.abs(along)<(t.oto?3.3:2.1)){
        const a=nhich*Math.sign(side||ne||1);
        t.x-=v*a;t.z+=u*a;
      }
    }
  }
  function capNhat(dt,doi,doiO=false,guong=false){
    gio+=dt;
    if(doiO)duongMoi();
    if(gio>=lan||doiO){
      const dau=lan<0;
      lan=gio+.56;
      for(const ds of [xe,nguoi])for(let i=ds.length-1;i>=0;i--){
        const t=ds[i],d=cach(t,ban);
        if(d>(ds===xe?163:117)||(d>49&&phiaTruoc(t)<-.28)||((t.cuoi||t.cho>7)&&(d>58||phiaTruoc(t)<0)))ds.splice(i,1);
      }
      if(xe.length<muc.xe)themXe(dau);
      if(nguoi.length<muc.nguoi)themNguoi(dau);
    }
    ve.batDau();
    for(const t of xe){
      lai(t,dt,doi);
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
  function canDuong(x,z,h){
    const c=Math.cos(h),s=Math.sin(h);
    for(const b of xe){
      const dx=x-b.x,dz=z-b.z;
      if(Math.abs(dx)>4||Math.abs(dz)>4||dx*c+dz*s>1.25)continue;
      const u=Math.cos(b.h),v=Math.sin(b.h);
      if(Math.abs(dx*u+dz*v)<(b.oto?2.28:1.01)&&Math.abs(dx*v-dz*u)<(b.oto?1.15:.58))
        return Math.max(0,b.v*(u*c+v*s));
    }
    return Infinity;
  }
  return {xe,nguoi,capNhat,canDuong};
}
