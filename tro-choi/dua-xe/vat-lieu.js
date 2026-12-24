const anhPho = ["mat-pho","nhua","khan-gia","nha-dan","ao-da","co"].map(t=>Object.assign(new Image(),{src:`anh/${t}.webp`}));
const taiPho = Promise.all(anhPho.map(a=>a.decode()));
// Đồ họa thấp: thay ảnh bằng một màu trung bình của ảnh, chỉ còn khối trơn.
let hinhThap = globalThis.MucHinh?.muc === "thap";
// Đổi đồ họa giữa cuộc đua: mặt đường, cỏ, vỉa hè đang có đổi ảnh tại chỗ. Xe, mái nhà, cây khối thì theo mức mới từ lần dựng sau.
const theoHinh = [];
function doiHinhThap(thap){ if(thap===hinhThap)return; hinhThap=thap; for(const f of theoHinh)f(); }
function anhTheoMuc(T,map,anh,that){
  const dat=()=>{map.image=hinhThap?mauTrungBinh(T,anh).image:that();map.dispose();map.needsUpdate=true;};
  dat();theoHinh.push(dat);return map;
}
const vetTheoMuc=(m,ten)=>{m.customProgramCacheKey=()=>ten+hinhThap;theoHinh.push(()=>{m.needsUpdate=true;});return m;};
const mauTrungBinh = (T,anh) => veTranh(T,1,1,g=>{
  const c=Object.assign(document.createElement("canvas"),{width:32,height:32}).getContext("2d");
  c.drawImage(anh,0,0,32,32);
  const d=c.getImageData(0,0,32,32).data, m=[0,0,0];
  for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)m[k]+=d[i+k]/1024;
  g.fillStyle=`rgb(${m.map(Math.round)})`;g.fillRect(0,0,1,1);
});
function nhuaDuong(T){
  const map = new T.Texture();
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  map.anisotropy=8;
  return anhTheoMuc(T,map,anhPho[1],()=>anhPho[1]);
}
// Nhựa vá không lặp đúng theo tấm ảnh 5.8 m; dùng tọa độ mặt đường chung
// cho các ô bản đồ. Không thêm texture, lớp vẽ hay đối tượng trên đường.
function vetNhua(m){
  if(!m||m.userData.vet)return m;
  m.userData.vet=true;
  m.onBeforeCompile=s=>{
    if(hinhThap)return;
    s.vertexShader="varying vec3 vNhua;\n"+s.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nvNhua=(modelMatrix*vec4(transformed,1.0)).xyz;");
    s.uniforms.matUot=kho.matUot??={value:0};
    s.uniforms.anhTroi=kho.anhTroi??={value:new Pho3D.Color(0xabbdd0)};
    s.fragmentShader="varying vec3 vNhua;uniform float matUot;uniform vec3 anhTroi;\n"+s.fragmentShader.replace("#include <map_fragment>",
      `#include <map_fragment>
        vec2 duong=(vNhua.xz+vec2(vNhua.z,-vNhua.x)*.29)*.071;
        float cu=sin(duong.x*.85)*sin(duong.y*.77);
        float lo=sin(duong.x*2.6+duong.y*1.7)*sin(duong.y*3.2-duong.x*.8);
        float va=smoothstep(.49,.64,cu+lo*.45);
        diffuseColor.rgb*=mix(vec3(.79,.83,.87),vec3(1.09,1.045,1.0),va*.8+.14*(1.+lo));
        // Chỉ phản màu bầu trời ở góc nhìn sát mặt đường, không mô phỏng gương/phản chiếu vật thể.
        if(matUot>.5){
          vec3 Huong=normalize(cameraPosition-vNhua);
          float goc=1.0-clamp(abs(Huong.y),0.0,1.0);
          float longNuoc=smoothstep(.13,.59,cu+lo*.31);
          diffuseColor.rgb=mix(diffuseColor.rgb*.66,anhTroi*.34,goc*goc*goc*(.16+.35*longNuoc));
        }
      `);
  };
  return vetTheoMuc(m,"nhua");
}
// Sơn đường đã mòn: giữ nguyên hình dạng, chỉ làm màu đứt hạt theo mặt vật liệu.
function sonDuong(T){
  if(hinhThap)return null;
  return veTranh(T,256,256,g=>{
    g.fillStyle="#eeeae0"; g.fillRect(0,0,256,256);
    let hat=127;
    const r=()=>((hat=Math.imul(hat,1664525)+1013904223|0)>>>0)/4294967296;
    for(let i=0;i<6000;i++){
      g.fillStyle=i%5?"rgba(65,59,52,.25)":"rgba(48,44,40,.40)";
      g.fillRect(r()*256,r()*256,1+r()*2,1+r()*2);
    }
    g.globalAlpha=.12; g.drawImage(anhPho[1],0,0,256,256);
  });
}
// Cỏ ảnh chụp thật (ghép liền 4 phía).
function coThat(T){
  const map = new T.Texture();
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=8;
  return anhTheoMuc(T,map,anhPho[5],()=>anhPho[5]);
}
// Vệt đậm nhạt cỡ chục mét để cỏ nhìn xa không thành mảng phẳng do ảnh lặp,
// thêm mù riêng cho cỏ để chân trời mềm mà xe, cây vẫn rõ.
function vetLon(m){
  if(!m||m.userData.vet)return m;
  m.userData.vet=true;
  m.onBeforeCompile=s=>{
    if(hinhThap)return;
    s.vertexShader="varying vec2 vXZ;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvXZ=transformed.xz;");
    s.fragmentShader="varying vec2 vXZ;\n"
      +s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\nvec2 q=vXZ;float vn=.5+.3*sin(q.x/37.+2.*sin(q.y/29.))*sin(q.y/23.+2.*sin(q.x/53.))+.2*sin(q.x/11.+q.y/13.+3.*sin(q.y/7.));diffuseColor.rgb*=mix(vec3(.72,.76,.66),vec3(1.16,1.1,.88),vn);")
      .replace("#include <fog_fragment>","#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-pow(vFogDepth*.0045,2.)));\n#endif\n#include <fog_fragment>");
  };
  return vetTheoMuc(m,"lon");
}
function gachHe(T){
  let that;
  const map=mauTrungBinh(T,anhPho[1]), gach=()=>that??=veTranh(T,512,512,g=>{
    let hat=0x51ca2;
    const r=()=>((hat=Math.imul(hat,1664525)+1013904223|0)>>>0)/4294967296;
    const gach=["#b8b1a5","#bdb2a2","#aeada5","#b7afa4","#bab4a8"];
    g.fillStyle="#746d62";g.fillRect(0,0,512,512);
    for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){
      const cu=r()<.13, sua=r()<.045;
      g.fillStyle=sua?"#a6a7a2":gach[Math.floor(r()*gach.length)];
      g.fillRect(x,y,62,62);
      const bong=g.createLinearGradient(x,y,x+58,y+63);
      bong.addColorStop(0,"rgba(255,249,229,.20)");
      bong.addColorStop(.55,"rgba(90,69,47,0)");
      bong.addColorStop(1,cu?"rgba(76,62,44,.28)":"rgba(76,62,44,.11)");
      g.fillStyle=bong;g.fillRect(x+1,y+1,60,60);
      g.fillStyle="#d0c8b8";g.fillRect(x+1,y+1,59,1);
      g.fillStyle="#918778";g.fillRect(x+61,y+1,1,61);g.fillRect(x+1,y+61,60,1);
      // Hạt đá, vết sứt và mảng xi măng được vá ngay trong texture; không thêm hình 3D.
      for(let i=0;i<30;i++){
        g.fillStyle=i%3?"rgba(83,72,59,.19)":"rgba(247,237,213,.28)";
        g.fillRect(x+3+r()*53,y+3+r()*53,1+r()*2,1+r()*2);
      }
      if(cu){
        g.fillStyle="#827768";g.beginPath();g.moveTo(x+62,y+62);g.lineTo(x+48,y+62);
        g.lineTo(x+58,y+56);g.lineTo(x+62,y+50);g.fill();
      }
    }
    g.globalAlpha=.12;g.drawImage(anhPho[1],0,0,512,512);
  }).image;
  return anhTheoMuc(T,map,anhPho[1],gach);
}
function phoViet(T){
  const tang=(tren,nha=false)=>{
    const w=tren?2048:4096,h=tren?2048:256;
    const ngay=veTranh(T,w,h,g=>{
      const a=anhPho[nha?3:0],r=a.width/4, moc=a.height*(nha?.53:.516);
      for(let j=0;j<h/256;j++) for(let i=0;i<w/256;i++){
        const x=i*256,y=j*256,so=tren?(i+j*3+Math.floor(i/2))%4:i%4;
        g.drawImage(a,so*r,tren?0:moc,r,tren?moc:a.height-moc,x,y,256,256);
        if(!tren&&!nha&&i>3){
          g.fillStyle=["#771b15","#12495d","#d98716","#173730","#222737"][i%5];
          g.fillRect(x+2,6,252,73);
          g.fillStyle="#fff5d5";g.font="700 41px 'Saira Condensed'";g.textAlign="center";
          g.fillText(CHU_HIEU[i],x+128,57,230);
        }
      }
    });
    const den=veTranh(T,w,h,g=>{
      g.fillStyle="#000";g.fillRect(0,0,w,h);
      if(nha&&!tren){
        g.globalAlpha=.46;g.drawImage(ngay.image,0,0);
      }else if(!tren){
        g.globalAlpha=.7;g.drawImage(ngay.image,0,0);
        g.globalAlpha=.85;g.drawImage(ngay.image,0,0,w,78,0,0,w,78);
      }else for(let j=0;j<8;j++)for(let i=0;i<8;i++)if((i+2*j)%5===0){
        const x=i*256+128,y=j*256+111;
        const sang=g.createRadialGradient(x,y,6,x,y,86);
        sang.addColorStop(0,"#bd8348");sang.addColorStop(1,"#000");
        g.fillStyle=sang;g.fillRect(x-57,y-44,114,87);
        g.globalAlpha=.42;g.drawImage(ngay.image,x-57,y-44,114,87,x-57,y-44,114,87);g.globalAlpha=1;
      }
    });
    const m=new T.MeshLambertMaterial({map:ngay,emissiveMap:den,emissive:0xffffff,vertexColors:true});
    kho.phatSang.push(m);return m;
  };
  const tang1=tang(false),cuaNha=tang(false,true);
  // Đóng cửa cuốn ở phần lớn các cửa hàng ban đêm.
  const dong=veTranh(T,4096,256,g=>{
    g.drawImage(tang1.map.image,0,0);
    for(let i=0;i<16;i++)if(i%5!==0){
      const x=i*256+7;
      g.fillStyle=["#495354","#646366","#56524c"][i%3];g.fillRect(x,79,242,177);
      for(let y=79;y<256;y+=6){g.fillStyle="#24282e";g.fillRect(x,y,242,2);g.fillStyle="#818482";g.fillRect(x,y+2,242,1)}
    }
  });
  kho.cuaTiem={tang1,mo:tang1.map,sang:tang1.emissiveMap,dong};
  return {nhaViet:tang(true),tang1,cuaNha,lauNha:tang(true,true)};
}
function khanGia(T,rai,lo,tim,chamNha,chamNuoc){
  const nhom=[[],[],[],[]],bong=[];
  for(let i=2;i<lo.length;i+=Math.floor(ngau(36,64))){
    const [x,z,r,h]=lo[i], ben=nn()>.5?1:-1;
    for(let j=0;j<3;j++){
      const le=ben*(r*.5+ngau(.8,1.65)), u=Math.cos(h),v=Math.sin(h);
      const a=x-v*le+u*j*.99,b=z+u*le+v*j*.99, kc=tim(a,b).kc;
      if(kc<.5||kc>2.3||chamNha(a,b)||chamNuoc(a,b))continue;
      nhom[(i+j)%4].push([a,b,ngau(.94,1.05),-h+(ben>0?Math.PI:0)+ben*.48]);

    }
  }
  const bien=[0,384,725,1180,1536];
  nhom.forEach((ds,k)=>{
    const w=bien[k+1]-bien[k],ten="nguoi"+k;
    const m=kho[ten]??=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.45,
      map:veTranh(T,256,512,g=>g.drawImage(anhPho[2],bien[k],0,w,1003,0,0,256,512),false),
      emissive:0x242122});
    const nhomNguoi=rai(dungChung(kho.hinh,ten,()=>new T.PlaneGeometry(w/1003*1.75,1.75).translate(0,.875,0)),m,ds);
    if(nhomNguoi.isMesh) nhomNguoi.userData.khanGia=true;
  });
  return bong;
}
