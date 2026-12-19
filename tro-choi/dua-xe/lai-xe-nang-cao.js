// Thông số cân bằng game, không phải dữ liệu thử nghiệm của sản phẩm thật.
function taoLaiXeNangCao({abs=false,cornering=false,lop="zin",boThang="zin"}={}){
  const tires={
    zin:{k:.98,mua:.71,lanh:.92,am:34},
    sport:{k:1.15,mua:.72,lanh:.84,am:48},
    touring:{k:1.063,mua:.89,lanh:.96,am:34},
    slick:{k:1.28,mua:.53,lanh:.67,am:60}
  };
  const pads={zin:[.87,.98,.72],zinpad:[1.04,1.09,.86],sport:[.91,1.14,.91],racing:[.76,1.24,.98]};
  const l=tires[lop]||tires.zin, bd=pads[boThang]||pads.zin;
  const kep=(v,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:0));
  let nong, nongPhanh, lac, matBam, daNga, gio;
  function datLai(){nong=22;nongPhanh=0;lac=matBam=gio=0;daNga=false;}
  datLai();
  function buoc({dt=0,toc=0,ga=0,phanh=0,phanhTruoc,phanhSau,lai=0,nghieng=0,mua=0,doDoc=0,heSoPhanh=1,chongKhoa=false}={}){
    dt=kep(dt,0,.1);toc=Math.max(0,Number.isFinite(toc)?toc:0);
    ga=kep(ga);mua=kep(Number(mua));lai=kep(lai,-1,1);nghieng=kep(nghieng,-1.35,1.35);gio+=dt;
    const f=kep(phanhTruoc??phanh),r=kep(phanhSau??phanh*.74);
    const ta=.08+Math.min(1,toc/21)*.16;
    const mucNhiet=22-5*mua+Math.min(45,toc*1.1)*(1-.43*mua)+Math.min(16,ga*5+(f+r)*10+Math.abs(lai)*5);
    nong+=(mucNhiet-nong)*(1-Math.exp(-ta*dt));
    const nongDu=kep((nong-20)/(l.am-20));
    const doBam=l.k*(l.lanh+(1-l.lanh)*nongDu)*(1-(1-l.mua)*mua);
    const nghiengTai=Math.min(1.2,Math.abs(Math.tan(nghieng))/Math.max(.3,doBam));
    const taiNgang=Math.sqrt(Math.max(.01,1-nghiengTai*nghiengTai));
    const docG=Math.cos(kep(doDoc,-.75,.75));
    const taiTruoc=kep(.47+.25*f+.09*r-.085*ga,.31,.8);
    const maxF=9.81*docG*doBam*taiTruoc*taiNgang,maxR=9.81*docG*doBam*(1-taiTruoc)*taiNgang;
    nongPhanh=kep(nongPhanh+dt*((f+r)*Math.min(1,toc/12)*.26-.09*(1-f*.4-r*.3)),0,1.7);
    const pad=(bd[0]+(bd[1]-bd[0])*kep(nongPhanh/.65))*(1-(1-bd[2])*kep((nongPhanh-.85)/.65));
    const tang=kep(heSoPhanh,.75,1.75);
    const lenhF=6.8*f*pad*tang, // phanh zin chưa chạm giới hạn bám nên heo, đĩa độ thấy rõ quãng dừng ngắn lại
         lenhR=5.5*r*pad*tang;
    // chongKhoa: phanh S và thắng trước (J) tự nhấp nhả, không bó cứng bánh; chỉ thắng sau (B) còn khóa được.
    const absF=(!!abs||chongKhoa)&&toc>2.3, absR=absF&&(chongKhoa||abs!=="front"), nghiengABS=absF&&cornering;
    const gioiHan=(m)=>m*(nghiengABS?1-.08*Math.min(1,nghiengTai):1);
    const quaF=lenhF>gioiHan(maxF)+.06, quaR=lenhR>gioiHan(maxR)+.06;
    const khaNangKhoa=toc>1.7;
    const khoaTruoc=khaNangKhoa&&!absF&&quaF,khoaSau=khaNangKhoa&&!absR&&quaR;
    const heSoXau=1-.21*mua;
    const hamF=khoaTruoc?maxF*.68*heSoXau:Math.min(lenhF,gioiHan(maxF));
    const hamR=khoaSau?maxR*.62*heSoXau:Math.min(lenhR,gioiHan(maxR));
    const hoTro=nghiengABS?.71:1;
    const tayLai=Math.max(-1,Math.min(1,lai*.65+Math.sin(nghieng)*.6));
    const cham=.18*Math.sin(gio*8.3)+.16;
    const nguyCo=(khoaTruoc?.68+Math.abs(tayLai)*.74:0)+(khoaSau?.33+Math.abs(tayLai)*.54:0)
      +Math.max(0,nghiengTai-.9)*2.1*hoTro;
    const heSoToc=kep((toc-2)/12);
    const mucLac=kep((khoaSau?1:khoaTruoc?.68:0)*heSoToc*(tayLai+cham),-1,1);
    lac+=(mucLac-lac)*(1-Math.exp(-dt*7));
    matBam=kep(matBam+(nguyCo*heSoToc-.45)*dt,0,1.5);
    const nga=!daNga&&matBam>1;
    if(nga)daNga=true;
    return {ham:Math.min(hamF+hamR,dt>0&&toc>.25?toc/dt:Infinity),doBam,lac,nga,khoaTruoc,khoaSau,abs:!!abs&&(absF&&quaF||absR&&quaR),nhietLop:nong};
  }
  return {buoc,datLai};
}
if(typeof module!=="undefined"&&module.exports)module.exports={taoLaiXeNangCao};
