// Tiếng máy tổng hợp theo vòng tua, không dùng file âm thanh.
function taoAmThanh() {
  const ac = new (window.AudioContext || window.webkitAudioContext)(), tong = ac.createGain(); tong.gain.value = .5; tong.connect(ac.destination);
  const no = ac.createOscillator(), no2 = ac.createOscillator(), loc = ac.createBiquadFilter(), g = ac.createGain(), meo = ac.createWaveShaper();
  meo.curve = Float32Array.from({ length: 256 }, (_, i) => Math.tanh((i / 128 - 1) * 3));
  // Chuỗi xung với các họa âm giảm dần để tiếng máy trầm hơn khi nhả ga.
  const song = ds=>ac.createPeriodicWave(new Float32Array(ds.length),Float32Array.from(ds));
  no.setPeriodicWave(song([0,1,.61,.33,.3,.21,.09,.14,.1,.06,.04,.025]));
  no2.setPeriodicWave(song([0,1,.26,.56,.15,.31,.1,.15])); loc.type = "lowpass"; loc.Q.value = 2; g.gain.value = 0;
  const g2 = ac.createGain(); g2.gain.value = .68; no.connect(meo); no2.connect(g2).connect(meo); meo.connect(loc).connect(g).connect(tong); no.start(); no2.start();
  const dem = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = dem.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const on = ac.createBufferSource(); on.buffer = dem; on.loop = true; const lg = ac.createBiquadFilter(), gg = ac.createGain(); lg.type = "bandpass"; lg.frequency.value = 700; gg.gain.value = 0; on.connect(lg).connect(gg).connect(tong); on.start();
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
  return {
    ac, tiengPho, tat(v) { tong.gain.value = v ? 0 : .5; },
    // Máy bốn thì: mỗi xi-lanh hai vòng tua nổ một lần.
    cap(s, xe, dangChoi) { const t = ac.currentTime, f = s.tua / 120 * Math.min(4, xe.xl), p = xe.mon.po; no.frequency.setTargetAtTime(f * 2 + .55*Math.sin(24*t)*(1-s.ga), t, .015); no2.frequency.setTargetAtTime(f, t, .015); lg.frequency.setTargetAtTime(280+Math.min(950,s.v*14),t,.11); loc.frequency.setTargetAtTime((p.loc || 380) * (xe.xl > 1 ? 1.6 : 1) + s.ga * (p.loc ? 900 + p.loc * 1.6 : 900), t, .03); g.gain.setTargetAtTime(dangChoi ? Math.min(.24, .13 * (p.to || 1)) * (.45 + s.ga * .55) : 0, t, .04); gg.gain.setTargetAtTime(dangChoi ? Math.min(.12, s.v * s.v / 9000) : 0, t, .1); },
    so() { cu(1800, .06, .5); setTimeout(() => cu(500, .08, .6), 40); }, nga() { cu(260, .7, 1.4); cu(2600, .5, .5); }, bip(cao) { const o = ac.createOscillator(), k = ac.createGain(); o.frequency.value = cao ? 1050 : 620; k.gain.setValueAtTime(.16, ac.currentTime); k.gain.exponentialRampToValueAtTime(.001, ac.currentTime + (cao ? .5 : .18)); o.connect(k).connect(tong); o.start(); o.stop(ac.currentTime + .5); },
  };
}
