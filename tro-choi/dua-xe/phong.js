/* Phòng đua bạn bè. Không có mật khẩu, chat hoặc bảng xếp hạng công khai. */
(() => {
  "use strict";
  const by = id => document.getElementById(id), clear = el => el.replaceChildren();
  const dialog=by("hop-phong"), form=by("phong-ket-noi"), san=by("phong-san"), hud=by("phong-hud");
  const MOT_MOC=4, buocGui=90;
  const tenDuong={"sai-gon":"Bến Thành","da-nang":"Cầu Rồng","ha-noi":"Hồ Gươm"};
  let ws=null, pa=null, id=null, guiCho=null, loadSeq=0, dangNap="", sanXong=false;
  let dangDua=false, duongDangDua=null, van=null, vaoLuc=0, lucGui=0, moc=0, daBaoDich=false, ping=0, guiPing=0, gioDong=0, hetGioKetNoi;
  // Rớt mạng: máy chủ giữ chỗ 60 giây, máy này tự nối lại bằng khoá riêng của mình.
  const GIU=55000;
  let key="", noiUrl="", matLuc=0, noiHen, vuaNoi=false, lanHoi=0, lucXep=0;
  const anhEm=new Map(), imLang=new Set();
  function nho(k, v) { try { if(v!==undefined)localStorage.setItem(k,v); return localStorage.getItem(k)||""; } catch {return "";} }
  function bao(chu,loi=false){const el=by("phong-bao");el.textContent=chu;el.dataset.loi=String(loi);}
  function gui(d){if(ws?.readyState===WebSocket.OPEN){ws.send(JSON.stringify(d));return true;}return false;}
  function diaChi(){
    const goc=by("phong-may-chu").value.trim()||String(window.WEBSHARE_ROOM_SERVER||"").trim();
    if(!goc)throw Error("Điền địa chỉ WSS của máy chủ phòng đua trước.");
    let url; try {url=new URL(goc);}catch{throw Error("Địa chỉ máy chủ không đúng.");}
    if(!["wss:","ws:"].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw Error("Chỉ nhập URL WebSocket, không kèm mật khẩu hoặc tham số.");
    if(url.protocol==="ws:"&&!(location.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname)))throw Error("Website HTTPS cần máy chủ wss://. Chỉ dùng ws:// khi thử trên localhost.");
    if(url.pathname==="/")url.pathname="/ws";
    return url.href;
  }
  function boXeBan(id_){
    const t=anhEm.get(id_); if(!t)return;
    t.bien?.material?.map?.dispose(); t.bien?.material?.dispose();t.bien?.removeFromParent();
    boTay(t);anhEm.delete(id_);
  }
  function boBan(){for(const k of anhEm.keys())boXeBan(k);}
  function datLai(huy){
    pa=null;van=null;dangNap="";sanXong=false;dangDua=false;duongDangDua=null;guiCho=null;
    daBaoDich=false;imLang.clear();clearTimeout(hetGioKetNoi);clearTimeout(noiHen);matLuc=0;vuaNoi=false;form.classList.remove("duoc-moi");loadSeq++;boBan();hud.hidden=true;
    document.body.classList.remove("online");
    if(huy&&trangThai!=="gara")veGaraLai();
    capGiaoDien();
  }
  function mat(s){ // đường truyền s vừa đứt
    if(ws!==s)return;
    ws=null;s.close();matLuc||=Date.now();
    if(Date.now()-matLuc>GIU){
      datLai(true);by("phong-tao").disabled=by("phong-vao").disabled=false;
      bao("Mất kết nối quá lâu nên đã rời phòng.",true);if(!dialog.open)dialog.showModal();
      return;
    }
    bao("Mất mạng, đang vào lại phòng…",true);veXep();
    clearTimeout(noiHen);noiHen=setTimeout(noiLai,1500);
  }
  function noiLai(){clearTimeout(noiHen);ketNoi(noiUrl,{type:"join",code:pa.code,key,lai:true});}
  // Hỏi máy chủ xem đường truyền còn sống không: đổi wifi sang 4G thì trình duyệt có khi không báo.
  function hoi(){
    const s=ws;if(!s||!pa||matLuc)return;
    const lan=++lanHoi;gui({type:"ping",at:Date.now()});
    setTimeout(()=>setTimeout(()=>{if(lan===lanHoi)mat(s);},1000),4000); // thêm một nhịp để đọc tin còn xếp hàng khi máy vừa đứng hình
  }
  function ketNoi(url,d){
    if(ws)ws.close();guiCho=d; const s=new WebSocket(url),lai=!!d.lai;ws=s;if(!lai)id=null;noiUrl=url;
    by("phong-tao").disabled=by("phong-vao").disabled=true;
    if(!lai)bao("Đang kết nối máy chủ…");
    setTimeout(()=>{if(ws===s&&!pa&&s.readyState===WebSocket.CONNECTING)bao("Máy chủ miễn phí đang thức dậy, chờ khoảng 1 phút…");},4000);
    clearTimeout(hetGioKetNoi);
    // Mở WebSocket chưa có nghĩa là đã vào phòng. Chờ tới khi nhận được room.
    hetGioKetNoi=setTimeout(()=>{
      if(ws!==s)return;
      if(lai)return mat(s);
      if(pa)return;
      ws=null;id=null;s.close();datLai(false);
      by("phong-tao").disabled=by("phong-vao").disabled=false;
      bao("Máy chủ chưa trả lời yêu cầu vào phòng. Kiểm tra mạng rồi thử lại.",true);
    },lai?8000:75000);
    s.addEventListener("open",()=>{if(ws!==s)return;gui(guiCho);guiCho=null;});
    s.addEventListener("message",ev=>{if(ws!==s)return;lanHoi++;let m;try{m=JSON.parse(ev.data);}catch{return;}if(!m||typeof m!=="object")return;
      if(m.type==="welcome"){if(matLuc&&m.id!==id)return;id=m.id;gui({type:"ping",at:Date.now()});}
      else if(m.type==="room")xuLyPhong(m);
      else if(m.type==="state")xuLyXe(m);
      else if(m.type==="pong"&&Number.isFinite(m.at))ping=Math.min(2200,Math.max(0,Date.now()-m.at));
      else if(m.type==="error"&&matLuc){ws=null;s.close();datLai(true);by("phong-tao").disabled=by("phong-vao").disabled=false;bao(m.message,true);if(!dialog.open)dialog.showModal();}
      else if(m.type==="error"){bao(m.message||"Máy chủ từ chối yêu cầu.",true);if(!pa){clearTimeout(hetGioKetNoi);by("phong-tao").disabled=by("phong-vao").disabled=false;}}
      else if(m.type==="left"){datLai(true);if(dialog.open)bao("Đã rời phòng.");}
    });
    s.addEventListener("error",()=>{if(ws===s&&!pa)bao("Không kết nối được máy chủ phòng đua.",true);});
    s.addEventListener("close",()=>{
      if(ws!==s)return;
      if(pa)return mat(s);
      ws=null;id=null;datLai(true);
      by("phong-tao").disabled=by("phong-vao").disabled=false;
      bao("Không vào được máy chủ phòng đua. Kiểm tra mạng rồi bấm lại nhé.",true);
    });
  }
  function chuVt(n){const f=Math.max(0,Math.floor(n/10));return Math.floor(f/6000)+":"+String(Math.floor(f/100)%60).padStart(2,"0")+"."+String(f%100).padStart(2,"0");}
  function capGiaoDien(){
    form.hidden=!!pa;san.hidden=!pa;
    if(!pa)return;
    by("phong-ma").textContent=pa.code;
    const ds=pa.players||[], toi_=ds.find(x=>x.id===id), host=pa.hostId===id, lobby=pa.phase==="lobby";
    by("phong-luat").textContent=`${tenDuong[pa.track]||"Đường đua"} · ${ds.length}/10 người · Lượt ${pa.round||1}/${pa.maxRounds||3}`;
    by("phong-san-sang").textContent=toi_?.ready?"Hủy sẵn sàng":"Sẵn sàng";
    by("phong-san-sang").disabled=!sanXong||!lobby;
    by("phong-bat-dau").hidden=!host||!lobby;
    by("phong-bat-dau").disabled=!sanXong||ds.length<2||!ds.every(p=>p.ready);
    by("phong-lai").hidden=!host||pa.phase!=="finished";
    by("phong-lai").textContent=pa.round>=pa.maxRounds?"Giải mới":"Lượt tiếp theo";
    const l=by("phong-nguoi");clear(l);
    const cuoi=pa.phase==="finished"&&pa.round>=pa.maxRounds;
    const xep=ds.slice().sort((a,b)=>cuoi?b.points-a.points||b.wins-a.wins||a.sumMs-b.sumMs:(a.finishedMs??Infinity)-(b.finishedMs??Infinity)||b.checkpoint-a.checkpoint);
    for(const p of xep){
      const li=document.createElement("li"), b=document.createElement("b"), t=document.createElement("span");
      b.textContent=p.name+(p.id===pa.hostId?" · Chủ phòng":"")+(p.id===id?" (bạn)":"");
      t.textContent=p.away?"Mất mạng, chờ vào lại":Number.isFinite(p.finishedMs)?chuVt(p.finishedMs):p.dnf?"Không về đích":lobby?(p.ready?"Sẵn sàng":"Đang chờ"): `${Math.max(0,p.checkpoint+1)}/${MOT_MOC} mốc`;
      if(pa.phase==="finished"||(p.points??0)>0)t.textContent+=` · ${p.points||0} điểm`;
      li.append(b,t);l.append(li);
    }
    veXep();
  }
  // Các tay đua khác, để tính hạng và chấm lên bản đồ nhỏ. Chưa nhận vị trí thì tạm tính theo mốc đã qua.
  function ban(){
    return pa.players.filter(p=>p.id!==id).map(p=>{const t=anhEm.get(p.id);return {ten:p.name,x:t?.x,z:t?.z,mat:p.away,qd:t?.tien?.qd??Math.max(0,p.checkpoint+1)*pho.dai/MOT_MOC,xong:Number.isFinite(p.finishedMs)?p.finishedMs/1000:0};});
  }
  // Bảng hạng trực tiếp: tối đa 4 dòng quanh mình, kèm khoảng cách so với mình.
  function veXep(){
    if(!dangDua||!pa||!toi)return;
    hud.hidden=false;hud.classList.toggle("mat",!!matLuc);
    if(matLuc){hud.textContent="Mất mạng, đang vào lại…";return;}
    const cua=pa.players.find(p=>p.id===id), minh={ten:"Bạn",minh:true,qd:toi.qd,xong:Number.isFinite(cua?.finishedMs)?cua.finishedMs/1000:daBaoDich?gioDong:0};
    const ds=[...ban(),minh].sort((a,b)=>(a.xong||1e9)-(b.xong||1e9)||b.qd-a.qd), dau=Math.max(0,Math.min(ds.indexOf(minh)-2,ds.length-4));
    clear(hud);
    ds.slice(dau,dau+4).forEach((k,i)=>{
      const d=document.createElement("span"), ten=document.createElement("b"), so=document.createElement("i"), xa=Math.round(k.qd-toi.qd);
      ten.textContent=`${dau+i+1}. ${k.ten}`;
      so.textContent=k.xong?chuVt(k.xong*1000):k.mat?"mất mạng":k.minh?"":minh.xong?"đang đua":`${xa>=0?"+":"−"}${Math.abs(xa)} m`;
      d.className=k.minh?"toi":"";d.append(ten,so);hud.append(d);
    });
  }
  async function napDuong(track){
    if(dangNap===track)return;
    if(!Object.hasOwn(tenDuong,track)){bao("Máy chủ báo bản đồ chưa được hỗ trợ.",true);return;}
    dangNap=track;sanXong=false;
    const luot=++loadSeq, noi=Object.values(NOI).flat().find(n=>n.khu===track);
    bao("Đang tải đường đua…");capGiaoDien();
    if(!noi){bao("Không có dữ liệu đường đua.",true);return;}
    if(pho?.noi!==noi){chonLua.noi=noi;await doiKhu();}
    if(luot!==loadSeq||!pa)return;
    if(pho?.noi!==noi||!pho.lo.length){bao("Không tải được đường đua. Rời phòng rồi thử lại.",true);return;}
    sanXong=true;
    if(pa.phase==="lobby")bao("Chọn Sẵn sàng. Khi có ít nhất 2 người, chủ phòng có thể bắt đầu.");
    capGiaoDien();
    if(pa.phase==="countdown"||pa.phase==="race")chuanBi();
  }
  function xuLyPhong(m){
    if(!/^[A-Z0-9]{7}$/.test(m.code)||!Array.isArray(m.players)||!Object.hasOwn(tenDuong,m.track))return;
    clearTimeout(hetGioKetNoi); pa=m;
    if(matLuc){matLuc=0;vuaNoi=true;bao("Đã vào lại phòng.");}
    if(Number.isFinite(m.startsAt)&&m.startsAt!==van){
      van=m.startsAt;
      const tuLuc=(Number.isFinite(m.serverNow)?m.serverNow:Date.now())+ping/2;
      vaoLuc=Date.now()+m.startsAt-tuLuc;
    }
    if(m.phase==="lobby"){
      if(m.startsAt===null)van=null;
      if(dangDua){dangDua=false;boBan();veGaraLai();hud.hidden=true;}
      if(!dialog.open)dialog.showModal();
    }
    if((m.phase==="countdown"||m.phase==="race")&&sanXong){chuanBi();}
    if(m.phase==="finished"&&dangDua){
      gioDong=typeof gio==="number"?gio:0;
      if(trangThai!=="gara")trangThai="xong";
      for(const k in phim)phim[k]=0;
      if(!dialog.open)dialog.showModal();
      bao(pa.round>=pa.maxRounds?"Tổng kết giải · Chủ phòng có thể mở giải mới.":"Kết quả lượt đua · Chủ phòng có thể mở lượt tiếp theo.");
    }
    for(const k of anhEm.keys())if(!m.players.some(p=>p.id===k))boXeBan(k);
    if(dangNap!==m.track)void napDuong(m.track);
    if(vuaNoi){ // tin gửi lúc đường truyền đứt có thể đã mất: làm lại từ mốc cuối máy chủ ghi nhận
      vuaNoi=false;const cua=m.players.find(p=>p.id===id);
      if(dangDua&&m.phase==="race"&&cua){
        moc=cua.checkpoint+1;
        if(daBaoDich&&!Number.isFinite(cua.finishedMs)){while(moc<MOT_MOC)gui({type:"checkpoint",index:moc++});gui({type:"finish"});}
      }
    }
    capGiaoDien();
  }
  function chuanBi(){
    if(dangDua||!pa||!sanXong||!toi||!pho?.lo.length||pho.noi.khu!==pa.track)return;
    dangDua=true;duongDangDua=pho;moc=0;daBaoDich=false;gioDong=0;lucGui=0;
    const viTri=Math.max(0,pa.players.findIndex(p=>p.id===id));
    dialog.close();
    vaoDua({phong:true,viTri});
    if(am?.ac?.state==="suspended")bao("Âm thanh bắt đầu khi bấm nút điều khiển lần đầu.");
    document.body.classList.add("online");capGiaoDien();
  }
  function xuLyXe(p){
    if(!dangDua||duongDangDua!==pho||p.id===id||!pa?.players.some(k=>k.id===p.id))return;
    if(![p.x,p.y,p.z,p.h,p.v].every(Number.isFinite)) return;
    let t=anhEm.get(p.id); if(!t){
      if(imLang.has(p.id))return;
      try {
        const ten=Object.hasOwn(XE,p.model)?p.model:"wave", xe=rapXe(ten), so=pa.players.findIndex(k=>k.id===p.id), ban=pa.players[so];
        t=Object.assign(taoTay(xe,xe.mau[so%xe.mau.length],["#287d70","#6b2d2d","#5a4a86","#8a5a1e","#2f4f7a"][so%5]),{nghieng:0,nga:0,lai:0});t.x=p.x;t.z=p.z;t.huong=p.h;
        const c=document.createElement("canvas");c.width=384;c.height=96;const g=c.getContext("2d");
        g.fillStyle="#082639df";g.fillRect(0,9,384,78);g.fillStyle="#b5fff1";g.font="bold 39px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(ban.name,192,49,360);
        const texture=new THREE.CanvasTexture(c);t.bien=new THREE.Sprite(new THREE.SpriteMaterial({ map:texture, depthTest:false, depthWrite:false }));
        t.bien.scale.set(2.4,.6,1);t.bien.position.y=2.0;t.ngoai.add(t.bien);anhEm.set(p.id,t);
      } catch {imLang.add(p.id);return;}
    }
    t.tien={x:p.x,z:p.z,h:p.h,v:p.v,qd:Number.isFinite(p.qd)?p.qd:undefined};t.thay=performance.now();
  }
  function khungPhong(dt,t){
    if(!dangDua||duongDangDua!==pho||!pa)return;
    for(const [k,b] of anhEm){
      if(t-b.thay>6000){boXeBan(k);continue;}
      const u=b.tien;if(!u)continue;
      const m=Math.min(1,dt*12);b.x+=(u.x-b.x)*m;b.z+=(u.z-b.z)*m;const xoay=goc(u.h-b.huong)*m;b.huong+=xoay;b.s.v+=(u.v-b.s.v)*m;
      if(dt)b.nghieng+=(Math.max(-.7,Math.min(.7,Math.atan(b.s.v*xoay/dt/9.8)))-b.nghieng)*Math.min(1,dt*6); // xe tự nghiêng theo cua
      b.ngoai.visible=t-b.thay<2400;
      datXe(b,dt);
    }
    if(t-guiPing>4300){guiPing=t;gui({type:"ping",at:Date.now()});}
    if(t-lucGui>=buocGui && (pa.phase==="race"||pa.phase==="countdown") && toi){
      lucGui=t;gui({type:"state",x:toi.x,y:yXe(toi),z:toi.z,h:goc(toi.huong),v:toi.s.v,model:toi.xe.loai,qd:Math.round(toi.qd)});
    }
    if(t-lucXep>400){lucXep=t;veXep();}
    if(trangThai!=="dua"||pa.phase!=="race"||daBaoDich||!toi||toi.lac>16||!pho.dai)return;
    while(moc<MOT_MOC&&toi.qd>=pho.dai*(moc+1)/MOT_MOC){
      if(!gui({type:"checkpoint",index:moc}))return;
      moc++;
    }
    if(moc===MOT_MOC&&toi.qd>=pho.dai&&gui({type:"finish"})){
      daBaoDich=true;gioDong=gio;toi.xong=gio;globalThis.HoSo?.ghi({game:"dua-xe"},500);
      trangThai="xong";
      for(const k in phim)phim[k]=0;
      if(!dialog.open)dialog.showModal();
      bao("Đã qua vạch đích. Đang chờ các tay đua còn lại…");capGiaoDien();
    }
  }
  function thoat(){gui({type:"leave"});const s=ws;ws=null;id=null;if(s){try{s.close(1000,"leave");}catch{}}datLai(true);by("phong-tao").disabled=by("phong-vao").disabled=false;bao("Đã rời phòng.");}
  form.addEventListener("submit",e=>{
    e.preventDefault();const type=e.submitter?.value||"create";const ten=by("phong-ten").value.trim(),code=by("phong-ma-vao").value.trim().toUpperCase();
    if(ten.length<2||ten.length>22){bao("Nhập biệt danh từ 2 đến 22 ký tự.",true);return;}
    if(type==="join"&&!/^[A-Z0-9]{7}$/.test(code)){bao("Mã phòng cần đúng 7 ký tự.",true);return;}
    let url;try{url=diaChi();}catch(e){by("phong-may-chu-muc").open=true;bao(e.message,true);return;}
    nho("webshare-phong-ten",ten);nho("webshare-phong-server",url);
    key=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
    ketNoi(url,type==="join"?{type,name:ten,code,key}:{type,name:ten,key,track:by("phong-duong").value,checkpointCount:MOT_MOC});
  });
  by("mo-phong").onclick=()=>{if(!dialog.open)dialog.showModal();};
  by("dong-phong").onclick=()=>dialog.close();
  by("phong-roi").onclick=thoat;
  by("phong-san-sang").onclick=()=>{if(sanXong&&pa?.phase==="lobby")gui({type:"ready",ready:!pa.players.find(p=>p.id===id)?.ready});};
  by("phong-bat-dau").onclick=()=>gui({type:"start"});
  by("phong-lai").onclick=()=>gui({type:"reset"});
  by("phong-chep").onclick=async()=>{const url=location.origin+location.pathname+"?phong="+pa.code;
    if(navigator.share){try{await navigator.share({title:"Phòng đua xe",text:"Vào đua với mình, mã phòng "+pa.code,url});return;}catch(e){if(e.name==="AbortError")return;}}
    try{await navigator.clipboard.writeText(url);bao("Đã sao chép link mời. Bạn bè mở link là có sẵn mã phòng.");}catch{bao("Không sao chép tự động được. Chọn mã "+pa.code+" và sao chép thủ công.");}};
  const p=new URLSearchParams(location.search), ma=p.get("phong")||"";
  by("phong-ten").value=(nho("webshare-phong-ten")||nho("name")).slice(0,22);
  by("phong-may-chu").value=window.WEBSHARE_ROOM_SERVER||nho("webshare-phong-server")||"";
  if(/^[A-Z0-9]{7}$/.test(ma)){by("phong-ma-vao").value=ma;form.classList.add("duoc-moi");by("phong-vao").after(by("phong-tao"));dialog.showModal();}
  setInterval(hoi,10000);
  const day=()=>{if(document.hidden||!pa)return;if(matLuc&&!ws)noiLai();else hoi();};
  document.addEventListener("visibilitychange",day);addEventListener("online",day);
  addEventListener("pagehide",e=>{if(e.persisted)return;gui({type:"leave"});const s=ws;ws=null;s?.close();});
  globalThis.phongDua={
    dangChoi:()=>dangDua,
    trongPhong:()=>!!pa,
    tinhGio:()=>dangDua?Math.max(0,(Date.now()-vaoLuc)/1000):null,
    choDua:()=>dangDua?Math.max(0,(vaoLuc-Date.now())/1000):null,
    ban,
    mo:()=>{if(!dialog.open)dialog.showModal();},
    roi:thoat,
    cap:khungPhong
  };
})();
