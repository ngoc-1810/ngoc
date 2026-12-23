// Phối tiếng chu kỳ đánh lửa, tiếng cơ khí, tiếng gió và lớp bản thu có giấy phép.
// Mẫu thu là đại diện theo nhóm động cơ, không giả làm bản thu của mọi xe/pô. Xem am-thanh/NGUON.md.
const TEP_TIENG_MAY = {
  so: ["monkey-idle.wav", null, 2350, 3200],
  ga: ["activa-idle.wav", "activa-ga.wav", 1700, 3670],
  hai: ["rx100-idle.wav", "rx100-ga.wav", 2450, 7250],
  yaz: ["dtr125-idle.wav", "rx100-ga.wav", 2800, 7250],
  xipo: ["rx100-idle.wav", "rx100-ga.wav", 1650, 7250],
  doi: ["er5-idle.wav", "er5-ga.wav", 1350, 3350],
  bon: ["cb400-idle.wav", null, 2050, 3300]
};
const DIA_CHI_AM_MAY = typeof document !== "undefined" && document.currentScript?.src
  ? new URL("./am-thanh/",document.currentScript.src) : null;
// Độ trầm, độ sáng, tiếng thoát hơi, tiếng nổ khi nhả ga và trọng lượng của bản thu. Mang tính mô phỏng.
const MAU_PO = {
  zin:[0,1,.08,0,1],
  titan:[-2,1.43,.32,.12,.78],
  carbon:[3,.84,.24,.10,.82],
  inox:[-.9,1.27,.35,.10,.75],
  "inox móc":[-1,1.31,.38,.14,.73],
  "ống thẳng":[-6,1.92,.72,.46,.36],
  "lon dài 2 vách":[8,.52,.09,0,.93],
  megaphone:[-1,1.48,.51,.25,.59],
  "canh bầu 2t":[1,1.38,.50,.35,.67],
  "lon ngắn tiêu âm":[2,1.12,.29,.10,.71],
  "ngắn gp":[-3,1.68,.60,.42,.44],
  "hai ống":[3,1.15,.32,.17,.71],
  orbr:[-1,1.53,.48,.25,.62],
  "4 road":[5,.86,.16,.05,.88],
  "tour êm":[5,.60,.08,0,.82],
  "buồng cộng hưởng 2t":[2,1.46,.46,.34,.68],
  "cổ dài mô-men":[6,.70,.24,.07,.82],
  "slip-on thể thao":[1,1.35,.40,.20,.64],
  "full system đường đua":[-4,1.82,.67,.43,.44],
  "ống tiêu giảm thanh":[7,.56,.10,0,.88]
};
// Màu âm mô phỏng: thân xung, tiếng ngân bầu pô và độ gằn khi nhả ga.
// Đây không phải tần số đo trên các mẫu xe thật, cũng không phải clip riêng từng xe.
const TIENG_HAI_THI = Object.freeze({
  yaz:  { than:485, ngan:2470, ngam:1120, lanh:.83, go:.095, loi:.041, doi:.12, bo:.56, nhip:1.73 },
  xipo: { than:385, ngan:1850, ngam:745, lanh:.61, go:.100, loi:.052, doi:.24, bo:.69, nhip:2.29 },
  rx:   { than:320, ngan:1050, ngam:540, lanh:.36, go:.070, loi:.080, doi:.21 },
  nsr:  { than:565, ngan:2460, ngam:1150,lanh:.88, go:.086, loi:.045, doi:.12 },
});
const kepAm=(x,a,b)=>Math.max(a,Math.min(b,x));
const maAm=s=>[...String(s)].reduce((h,k)=>((Math.imul(h,31)+k.charCodeAt(0))>>>0),7);
function mauPoMay(p={}){
  const ten=String(p.ten||"Zin").trim().toLocaleLowerCase("vi");
  const m=MAU_PO[ten]||p.am;
  if(m)return m;
  const k=maAm(ten);
  return [(k%75)/12-3,(k%13)/32+.93,(k%9)/26+.12,(k%4)/20,.72];
}
function gocLuaMay(xe){
  if(xe.thi===2)return xe.xl===2?[0,.5]:[0];
  if(xe.xl>=4){
    if(xe.loai==="r1")return [0,.357,.610,.753]; // crossplane, xấp xỉ theo chu kỳ
    if(xe.loai==="v4")return [0,.125,.403,.531]; // bài V4 big-bang mô phỏng
    return [0,.25,.50,.75];
  }
  if(xe.xl===3)return [0,1/3,2/3];
  if(xe.xl===2)return xe.loai==="mt07"?[0,.375]:[0,.25]; // 270° hoặc 180°, xấp xỉ
  return [0];
}
function lopThuMay(xe){
  if(xe.thi===2)return xe.xl===1? (["yaz","xipo"].includes(xe.kieuHaiThi)?xe.kieuHaiThi:"hai") : null;
  if(xe.cvt)return "ga";
  if(xe.nhom==="Xe số")return "so";
  if(xe.xl===2 && xe.loai!=="mt07")return "doi";
  if(xe.xl===4 && xe.loai!=="v4" && xe.loai!=="r1")return "bon";
  return null;
}
let mucAm=.8;
try{const a=Number(localStorage.getItem("phoviet.am")??80);if(a>=0&&a<=100)mucAm=a/100}catch{}
function taoAmThanh() {
  const ac = new (window.AudioContext || window.webkitAudioContext)(), tong = ac.createGain();
  tong.gain.value=.65*mucAm;
  const dongAm=ac.createDynamicsCompressor();
  dongAm.threshold.value=-14;dongAm.knee.value=14;dongAm.ratio.value=3.2;
  dongAm.attack.value=.009;dongAm.release.value=.17;
  dongAm.connect(tong).connect(ac.destination);
  const noi=()=>{const g=ac.createGain();g.gain.value=0;return g;};
  const loc=(type,frequency,Q=.707)=>{const g=ac.createBiquadFilter();g.type=type;g.frequency.value=frequency;g.Q.value=Q;return g;};
  const no=ac.createOscillator(), com=ac.createOscillator(), dot=ac.createWaveShaper(),
    cum=ac.createGain(), than=noi(), coPo=loc("peaking",370,1.1),
    amTram=loc("lowshelf",325), nao=loc("lowpass",970), tho=loc("bandpass",1000,.76),
    gTho=noi(), lg=loc("bandpass",650), gg=noi(), dem=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  dot.curve=Float32Array.from({length:384},(_,i)=>Math.tanh((i / 191.5 - 1)*1.85));
  const d=dem.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const song=ds=>ac.createPeriodicWave(new Float32Array(ds.length),Float32Array.from(ds));
  const gCom=noi();
  com.setPeriodicWave(song([0,.72,.35,.66,.10,.25,.16,.12]));
  com.connect(gCom).connect(cum);no.connect(cum);
  dot.oversample="2x";
  cum.connect(dot).connect(loc("highpass",38)).connect(coPo).connect(amTram).connect(nao).connect(than).connect(dongAm);
  no.start();com.start();
  const on=ac.createBufferSource();on.buffer=dem;on.loop=true;
  on.connect(lg).connect(gg).connect(dongAm);on.connect(tho).connect(gTho).connect(dongAm);
  const ritLoc=loc("bandpass",1450,7),gRit=noi();gRit.gain.value=0;on.connect(ritLoc).connect(gRit).connect(dongAm);on.start();

  // Một xung cho mỗi vòng trên từng máy 2T, thêm xung phản hồi ngắn của bầu pô.
  // Mạch riêng để khi đổi về 4T chỉ còn đường âm 4T cũ.
  const co2=ac.createOscillator(), g2=noi(), go2=noi(), ngan2=noi();
  const body2=loc("bandpass",420,1.18), kim2=loc("bandpass",1750,2.25);
  const khuyet2=ac.createOscillator(), gap2=noi(), chay2=ac.createGain();
  const ro2=ac.createOscillator(), gapRo2=noi();
  ro2.frequency.value=3.2; ro2.connect(gapRo2).connect(co2.detune); ro2.start();
  khuyet2.setPeriodicWave(song([0,.78,.40,.13,.07]));
  khuyet2.connect(gap2).connect(chay2.gain);
  chay2.gain.value=.80;
  co2.connect(chay2);
  chay2.connect(body2).connect(go2).connect(g2);
  chay2.connect(kim2).connect(ngan2).connect(g2);
  g2.connect(dongAm);
  co2.start();khuyet2.start();
  const kho2=new Map();
  const chuyen = (x,a,b) => {const z=kepAm((x-a)/(b-a),0,1);return z*z*(3-2*z);};
  function songHai(xe, mau) {
    const k=xe.loai||xe.ten;
    if(kho2.has(k))return kho2.get(k);
    const a=new Float32Array(33), b=new Float32Array(33), dot=gocLuaMay(xe);
    for(let j=1;j<a.length;j++){
      const tan=j*2*Math.PI, day=tan*mau.loi, rieng=.96+.10*Math.cos(j*.55),
        phanXa=mau.doi*j*2*Math.PI, luc=rieng/(1+(day*.31)**1.35);
      for(const off of dot){
        const pha=tan*off + Math.atan(day);
        a[j]+=(Math.cos(pha)-.39*Math.cos(pha+phanXa))*luc/dot.length;
        b[j]+=(Math.sin(pha)-.39*Math.sin(pha+phanXa))*luc/dot.length;
      }
    }
    const w=ac.createPeriodicWave(a,b);kho2.set(k,w);return w;
  }

  // Harmonics shift with cylinder spacing, without synthesizing a single even whine for every engine.
  const theoXe=new Map();
  function songNo(xe) {
    const k=xe.loai||xe.ten;
    if(theoXe.has(k))return theoXe.get(k);
    const ph= gocLuaMay(xe), a=new Float32Array(33), b=new Float32Array(33);
    const seed=maAm(k), tam=.065+(seed%11)*.003+(xe.cvt?.055:0), dai=xe.thi===2?1.16:.88;
    for(let i=1;i<a.length;i++){
      const tai=i*2*Math.PI*tam;
      const cuong=(1+(xe.thi===2?.22:.09)*Math.sin(i*1.36))/(1+(i*tam)**1.5)*Math.sin(i*.64+Math.PI*.19)*dai;
      for(let j=0;j<ph.length;j++){
        const goc=ph[j]*i*2*Math.PI+Math.atan(tai), m=cuong*(1-.095*(j%2))/ph.length;
        a[i]+=Math.sin(goc)*m;b[i]+=Math.cos(goc)*m;
      }
    }
    const w=ac.createPeriodicWave(a,b);theoXe.set(k,w);return w;
  }

  // Lấy tài nguyên cùng thư mục game, tải một lần mỗi nhóm, không phụ thuộc trang bên ngoài.
  const duLieu=new Map(), loaiThu=[0,1].map(()=>({
    to:noi(),loc:loc("bandpass",920,.55),nguon:null,k:null
  }));
  for(const t of loaiThu)t.loc.connect(t.to).connect(dongAm);
  let lopCu=null, dotThu=0;
  function docMau(file){
    if(!DIA_CHI_AM_MAY||!file)return Promise.resolve(null);
    if(!duLieu.has(file)){
      const u=new URL(file,DIA_CHI_AM_MAY);
      duLieu.set(file,fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();})
        .then(b=>ac.decodeAudioData(b)).catch(()=>null));
    }
    return duLieu.get(file);
  }
  function thayMau(mau){
    const dot=++dotThu, ds=mau&&TEP_TIENG_MAY[mau];
    loaiThu.forEach((l,i)=>{
      l.to.gain.setTargetAtTime(0,ac.currentTime,.035);
      if(l.nguon){try{l.nguon.stop(ac.currentTime+.13);}catch{}l.nguon=null;}
      if(!ds)return;
      docMau(ds[i]).then(data=>{
        if(!data||dot!==dotThu)return;
        const src=ac.createBufferSource();src.buffer=data;src.loop=true;l.nguon=src;src.connect(l.loc);src.start();
      });
    });
  }

  // Tiếng lốp và máy của xe gần nhất mỗi phía, âm lượng giảm theo khoảng cách.
  const pho=[-1,1].map(ben=>{
    const am=ac.createOscillator(),may=ac.createGain(),lop=ac.createGain(),gio=ac.createBiquadFilter();
    am.setPeriodicWave(song([0,1,.4,.21,.1,.17,.11,.09,.035]));
    const kenh=ac.createStereoPanner?.()||ac.createGain();
    if(kenh.pan)kenh.pan.value=ben*.72;
    kenh.connect(tong);
    may.gain.value=lop.gain.value=0;
    am.connect(may).connect(kenh);am.start();
    gio.type="bandpass";gio.frequency.value=470;gio.Q.value=.43;
    on.connect(gio).connect(lop).connect(kenh);
    return {am,may,lop,ben};
  });
  function tiengPho(ds=[],nguoi){
    for(const {am,may,lop,ben} of pho){
      let vol=0,f=80;
      for(const t of ds){
        const x=t.x-nguoi.x,z=t.z-nguoi.z;
        if((z*Math.cos(nguoi.huong)-x*Math.sin(nguoi.huong))*ben<0)continue;
        const d=Math.hypot(x,z), a=Math.max(0,1-d/28)**2*(.22+.78*Math.min(1,t.v/8));
        if(a<=vol)continue;
        vol=a;
        const v=(x*Math.cos(t.h)+z*Math.sin(t.h))*t.v/Math.max(1,d);
        f=((t.oto?47:69)+t.v*4)*(1-v/230);
      }
      am.frequency.setTargetAtTime(f,ac.currentTime,.1);
      may.gain.setTargetAtTime(vol*.038,ac.currentTime,.115);
      lop.gain.setTargetAtTime(vol*.069,ac.currentTime,.14);
    }
  }
  const cu = (tan, dai, to) => { const b = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); b.buffer = dem; f.type = "bandpass"; f.frequency.value = tan; k.gain.setValueAtTime(to, ac.currentTime); k.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dai); b.connect(f).connect(k).connect(tong); b.start(0, Math.random() * .5, dai); };
  let xeCu=null, gaCu=0, vuaNet=-10, vuaNo=-10, vuaSangSo=-10;
  let xeCanMau=null;
  return {
    ac, tiengPho, tat(v) { tong.gain.setTargetAtTime(v?0:.65*mucAm,ac.currentTime,.025); },
    net() {
      const t=ac.currentTime;
      if(t-vuaNet<.12)return;
      vuaNet=t;
      if(xeCanMau)cu(xeCanMau.thi===2?1480:840,.12,.09);
    },
    cap(s,xe,dangChoi){
      const t=ac.currentTime, co=!!dangChoi, ga=kepAm(s.ga||0,0,1), v=Math.abs(s.v||0), id=xe.loai||xe.ten;
      const tua=kepAm(s.tua||1300,650,23000), gioiHan=Math.max(3000,xe.cat||10500), tai=kepAm(tua/gioiHan,0,1);
      const p=xe.mon?.po||{}, [tram,sac,hoi,pop,mau]=mauPoMay(p);
      const hai=xe.thi===2, mau2=TIENG_HAI_THI[xe.kieuHaiThi]||TIENG_HAI_THI.rx;
      if(id!==xeCu){xeCu=id;no.setPeriodicWave(songNo(xe));if(hai)co2.setPeriodicWave(songHai(xe,mau2));}
      xeCanMau=xe;
      const canLop= co?lopThuMay(xe):lopCu;
      if(canLop!==lopCu){lopCu=canLop;thayMau(canLop);}
      const xl=Math.max(1,xe.xl||1), f=tua/(hai?60:120);
      const ma=(maAm(id)%15-7)/7, bon=xl>=4;
      const rung=(.24+(xl===1?.57:.08))*Math.sin(30*t)*(1-ga)*(xe.cvt?.61:1);
      const net=co?Math.exp(-Math.max(0,t-vuaNet)*9):0;
      const doi=co?Math.exp(-Math.max(0,t-vuaSangSo)*24):0;
      no.frequency.setTargetAtTime(Math.max(8,f+rung),t,.018);
      com.frequency.setTargetAtTime(Math.max(24,f*(hai?3.04:xe.cvt?3.74:bon?6.02:xl===3?4.03:2.02+ma*.3)),t,.021);
      gCom.gain.setTargetAtTime((hai?.12:xe.cvt?.10:.13)+.065*ga+ma*.023,t,.045);
      cum.gain.setTargetAtTime(.39+ga*.40+tai*.14,t,.027);
      const nen=p.loc||(hai?1040:xe.cvt?570:bon?1060:650);
      const mauXe=xe.amHaiThi||1;
      nao.frequency.setTargetAtTime(kepAm((nen+ga*(920+hoi*1470)+tai*870+ma*105)*sac*mauXe,200,7700),t,.035);
      coPo.frequency.setTargetAtTime(kepAm((p.formant||(hai?620:xe.cvt?277:365))+ma*120+ga*115+tai*77,124,1550),t,.057);
      coPo.Q.setTargetAtTime(kepAm((p.congAm||.78)+hoi*.62+ga*.33,.5,3),t,.06);
      coPo.gain.setTargetAtTime(2+hoi*5.5,t,.06);
      amTram.gain.setTargetAtTime(tram+(xe.cvt?1:0)+(xl===2?1.85:0)-ma*.85,t,.047);
      tho.frequency.setTargetAtTime(520+ga*1400+tai*700+hoi*610,t,.04);
      lg.frequency.setTargetAtTime(270+Math.min(1150,v*15),t,.11);
      const limit=tua>gioiHan*.997&&ga>.86 ? .83+.17*Math.sin(t*64):1;
      g2.gain.setTargetAtTime(co&&hai ? kepAm((p.to||1)*(.78+hoi*.42),.48,1.50)*(1-.27*doi)*limit : 0,t,.027);
      if(hai){
        const mo=kepAm(ga+net*.14,0,1), hep=kepAm((p.formant||650)/650,.58,1.6);
        const that=!!mau2.bo, moBau=that?chuyen(tua,(mau2.nhip<2?5300:4800),(mau2.nhip<2?7600:7050))*chuyen(mo,.08,.65):kepAm((tai-.33)*2.05,0,1);
        if(that) {
          ro2.frequency.setTargetAtTime(mau2.nhip*(1+.31*tai),t,.06);
          gapRo2.gain.setTargetAtTime((8+54*(1-mo))*(1-.68*moBau),t,.04);
        } else gapRo2.gain.setTargetAtTime(0,t,.04);
        co2.frequency.setTargetAtTime(f+rung*(1-mo)*1.8,t,.018);
        khuyet2.frequency.setTargetAtTime(f*(tai<.35?.5:.25),t,.043);
        // Khi ga nhỏ/ngắt ga, nhịp gằn thưa; tải lớn làm chuỗi xung đều và đanh hơn.
        gap2.gain.setTargetAtTime((mau2.bo||.31)*(.73+.28*(1-moBau))*(1-mo)**2,t,.043);
        body2.frequency.setTargetAtTime((mau2.than+mo*160+moBau*120)*hep**.48,t,.041);
        kim2.frequency.setTargetAtTime(kepAm((mau2.ngam+(mau2.ngan-mau2.ngam)*(.20+mo*.46+moBau*.34))*sac**.55,560,3440),t,.046);
        kim2.Q.setTargetAtTime(1.7+mo*1.4+moBau*.85,t,.056);
        go2.gain.setTargetAtTime(mau2.go*(1.22+mo*.65+moBau*.34),t,.039);
        ngan2.gain.setTargetAtTime(mau2.lanh*(.044+.155*mo+.109*moBau)*(.83+.54*hoi)+net*.018,t,.039);
      }
      than.gain.setTargetAtTime(co ? Math.min(.4,.135*(p.to||1)*(.7+hoi*1.1))*(.43+.57*ga+.13*tai+.10*net)*(1-.33*doi)*limit*(hai?(mau2.bo?.35:.74):1) : 0,t,.032);
      gTho.gain.setTargetAtTime(co ? (.009+hoi*.027)*(.13+ga*.80+tai*.25+net*.26) : 0,t,.058);
      gg.gain.setTargetAtTime(co ? Math.min(.105,v*v/8600) : 0,t,.099);
      const ds=TEP_TIENG_MAY[lopCu];
      loaiThu.forEach((l,i)=>{
        const coMauRieng=hai&&!!mau2.bo;
        const tronGa=coMauRieng?chuyen(tua,2700,7200):0;
        const lopThat=i?(.030+ga*(lopCu==="xipo"?.255:.21))*tronGa : (lopCu==="xipo"?.21:.30)*(1-.67*tronGa)*(1-ga*.30);
        const lopCuong=i?(.014+.051*ga)*kepAm((tai-.24)*2.2,0,1):.105*(1-kepAm((tai-.18)*2.3,0,.93));
        const g=co&&l.nguon ? (coMauRieng?lopThat:lopCuong*(hai?.72:1))*mau : 0;
        l.to.gain.setTargetAtTime(g,t,.075);
        if(l.nguon && ds){
          l.nguon.playbackRate.setTargetAtTime(kepAm(tua/ds[2+i],coMauRieng?.46:.76,coMauRieng?2.45:1.94),t,.044);
          const hz=coMauRieng?(i?(lopCu==="yaz"?1660:1300)+sac*320:(lopCu==="yaz"?1080:765)+Math.max(0,tram)*58):i?860+sac*270:660+Math.max(0,tram)*66;
          l.loc.Q.setTargetAtTime(coMauRieng?.40:.55,t,.062);
          l.loc.frequency.setTargetAtTime(hz,t,.062);
        }
      });
      if(co&&pop>.07&&gaCu-ga>.32&&tai>.46&&t-vuaNo>.32){
        vuaNo=t;
        // Pô hở nổ lụp bụp nhiều phát khi nhả ga; pô càng thoáng nổ càng nhiều.
        const phat=1+Math.round(pop*9*tai);
        for(let k=0;k<phat;k++)setTimeout(()=>cu(200+130*hoi+100*Number(hai)+Math.random()*90,.06+Math.random()*.05,(.10+pop*.3)*(1-k/(phat+1))),k*(45+Math.random()*70));
      }
      gaCu=co?ga:0;
    },
    // Tiếng lốp rít khi phanh gắt: muc từ 0 tới 1.
    rit(muc){gRit.gain.setTargetAtTime(muc*.5,ac.currentTime,.05);ritLoc.frequency.setTargetAtTime(1150+muc*500,ac.currentTime,.08);},
    tichTac(){cu(1050,.045,.11);},
    vut(manh){ // xe nhanh vượt sát: tiếng gió + máy lướt qua, cao rồi trầm xuống (Doppler)
      const b=ac.createBufferSource(),f=ac.createBiquadFilter(),k=ac.createGain(),t=ac.currentTime,to=Math.min(.9,.25+manh*.6);
      b.buffer=dem;f.type="bandpass";f.Q.value=1.4;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(380,t+.75);
      k.gain.setValueAtTime(.001,t);k.gain.exponentialRampToValueAtTime(to,t+.18);k.gain.exponentialRampToValueAtTime(.001,t+.8);
      b.connect(f).connect(k).connect(tong);b.start(0,Math.random()*.5,.85);
    },
    coi(){
      const t=ac.currentTime,k=ac.createGain();k.gain.setValueAtTime(.001,t);
      k.gain.exponentialRampToValueAtTime(.13,t+.025);k.gain.exponentialRampToValueAtTime(.001,t+.21);k.connect(tong);
      for(const [f,loai] of [[410,"triangle"],[526,"sine"]]){const o=ac.createOscillator();o.type=loai;o.frequency.value=f;o.connect(k);o.start(t);o.stop(t+.24);}
    },
    so() { vuaSangSo=ac.currentTime; cu(1800, .06, .34); setTimeout(() => cu(500, .08, .29), 40); }, nga() { cu(260, .7, 1.4); cu(2600, .5, .5); }, bip(cao) { const o = ac.createOscillator(), k = ac.createGain(); o.frequency.value = cao ? 1050 : 620; k.gain.setValueAtTime(.16, ac.currentTime); k.gain.exponentialRampToValueAtTime(.001, ac.currentTime + (cao ? .5 : .18)); o.connect(k).connect(tong); o.start(); o.stop(ac.currentTime + .5); },
  };
}
