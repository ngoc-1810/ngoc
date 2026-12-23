// Thiết bị chạy phố. Dùng chung phím và nút chạm; không điều khiển tín hiệu giao lộ.
const tinHieuPho = (() => {
  let ben=0, ma=0, nhiet=0, huong=0, daRe=false, batLuc=0, choCoi=0, sang=false, tro=true;
  const root=document.getElementById("tin-hieu"), tich=new Map();
  function giaoDien(){
    for(const b of root.querySelectorAll("button")){
      const n=b.dataset.th; if(n!=="coi")b.setAttribute("aria-pressed",String(n==="den"?sang:n==="tro"?tro:ben===Number(n)));
    }
  }
  function dat(n){
    if(n==="coi"){
      if(performance.now()<choCoi||!am)return;
      choCoi=performance.now()+330;am.ac.resume().catch(()=>{});am.coi?.();return;
    }
    if(n==="tro"){tro=!tro;giaoDien();return;}
    if(n==="den"){sang=!sang;giaoDien();return;}
    ben=ben===n?0:n;batLuc=performance.now();huong=toi?.huong??0;daRe=false;giaoDien();
  }
  function mao(t){
    if(ben!==0&&Math.abs(ben)===1&&t.s.v>1){
      const d=Math.abs(goc(t.huong-huong)); if(d>.34)daRe=true;
      if(daRe&&Math.abs(t.lai)<.12){ben=0;giaoDien();}
    }
    const n=performance.now(), giat=Math.floor((n-batLuc)/470)%2===0;
    ma=giat?ben:0;
    if(ben&&giat&&n-nhiet>880){nhiet=n;am?.tichTac?.();}
    for(const [b,i] of tich)b.classList.toggle("dang-nhay",giat&&(ben===i || ben===2));
  }
  function them(T,cha,xe){
    const g=new T.SphereGeometry(.075,7,5), to=xe.to||1, ds=[], re=cha.userData.re||cha.children.find(o=>o.userData.re)?.userData.re;
    for(const s of [-1,1])for(const x of [-.14,1.18]){
      const v=new T.MeshStandardMaterial({color:0x693b14,roughness:.28,emissive:0xffa018,emissiveIntensity:0});
      const m=new T.Mesh(g,v);m.scale.set(.74,.52,1.06);
      const cho=re?.[x<0?0:1];if(cho)m.scale.multiplyScalar(x<0?.42:.4); // xe có số đo thật: gắn sát mặt nhựa
      m.position.set(...(cho?[cho[0]*to,cho[1]*to,s*cho[2]*to]:[x*to,(x<0?.82:.87)*to,s*(x<0?.21:.29)*to]));cha.add(m);ds.push({v,s});
    }
    return ds;
  }
  function ve(t,chu){if(chu)mao(t);for(const {v,s} of t.denRe||[])v.emissiveIntensity=chu&&(ma===2||ma===s)?2.7:0;}
  function reset(){ben=ma=0;daRe=false;giaoDien();}
  for(const b of root.querySelectorAll("button")){
    const n=b.dataset.th; if(n==="1"||n==="-1")tich.set(b,Number(n));
    b.addEventListener("click",()=>{if(trangThai!=="gara")dat(["den","tro","coi"].includes(n)?n:Number(n));});
  }
  return {them,ve,dat,reset,batDen:()=>sang,batTro:()=>tro&&!!toi?.xe.mon.troSang.sang,doc:()=>({signal:ben===2?"ca":ben===-1?"trai":ben===1?"phai":null,blink:!!ma})};
})();
