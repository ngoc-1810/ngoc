// Cảnh xa cho game nhập vai: vòm trời có mây và nắng, ba lớp núi mờ dần, hạt bay trong gió; và phép làm cây, nhà che khuất nhân vật thành lỗ hổng.
window.CanhXa = (() => {
  const T = window.Pho3D, gio = { value: 0 };
  // Núi: bao nhiêu ngọn, cao, độ dốc, màu. Hạt: màu, cỡ, rơi nhanh, bay ngang (rơi âm là bay lên).
  const VUNG = {
    co: { nui: [22, 15, 1.1, 0x5f9f7a], hat: [0xfff6c8, 5, 0.25, 0.7] }, rung: { nui: [30, 22, 2.2, 0x3f7a62], hat: [0xbfe27a, 7, 0.5, 0.6] }, cat: { nui: [16, 11, 0.8, 0xd9a868], hat: [0xf6dca0, 4, 0.1, 2.6] }, tuyet: { nui: [20, 26, 1.3, 0x9fbcd6], hat: [0xffffff, 6, 1.1, 0.7] },
    nui: { nui: [24, 27, 1.8, 0x8296a4], hat: [0xe8e2d0, 4, 0.2, 1.4] }, ma: { nui: [28, 24, 2.6, 0x322e55], hat: [0x9f8bff, 8, -0.35, 0.4] }, lua: { nui: [18, 23, 1.4, 0x7a3f34], hat: [0xffa040, 6, -1, 0.7] }, dao: { nui: [30, 24, 2.3, 0xb87a9c], hat: [0xff9cc0, 9, 0.75, 0.9] },
    thu: { nui: [24, 18, 1.4, 0xb8764a], hat: [0xe8792a, 9, 0.8, 0.9] }, bien: { nui: [12, 9, 1.4, 0x4fa89a], hat: [0xffffff, 4, 0.1, 1.2] }, may: { nui: [22, 15, 3.2, 0x7d8a92], hat: [0xd8d2b8, 4, 0.2, 1] }, keo: { nui: [18, 16, 0.9, 0xf08fbd], hat: [0xffd23f, 7, 0.5, 0.6] }, tinh: { nui: [26, 26, 2.8, 0x3d3a80], hat: [0xa8ecff, 8, -0.2, 0.3] },
  };
  const ngau = (h) => () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // n: bảng màu vùng (TheGioi.NEN[ma]), ma: tên vùng. Trả về { g, dem(k), theo(cam) }.
  function tao(n, ma, { nhe = false, day = 0 } = {}) {
    const o = VUNG[ma] || VUNG.co, g = new T.Group(), troi = new T.Color(n.troi), tren = troi.clone(), h = {}; troi.getHSL(h); tren.setHSL(h.h + (h.s < 0.12 ? 0 : 0.02), Math.min(1, h.s * 1.15 + 0.12), Math.max(0.05, h.l * (n.toi ? 0.4 : 0.66)));
    const u = { duoi: { value: troi.clone() }, tren: { value: tren.clone() }, dem: { value: 0 }, may: { value: n.toi ? 0.22 : 0.85 }, sao: { value: n.toi ? 0.75 : 0 }, gio, nang: { value: new T.Color(n.nang) } };
    const vom = new T.Mesh(new T.SphereGeometry(200, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: "varying vec3 h; void main(){h=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform vec3 duoi,tren,nang; uniform float dem,may,sao,gio; varying vec3 h;
        float r(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
        void main(){vec3 d=normalize(h);float y=max(d.y,0.);vec3 c=mix(duoi,tren,pow(smoothstep(0.,.75,y),.7));
          vec3 s=normalize(vec3(-.55,.42,.6));float a=max(dot(d,s),0.);c+=nang*(pow(a,420.)*1.1+pow(a,9.)*.2)*(1.-dem);
          vec2 p=d.xz/(y+.16)*1.25+gio*.012;float m=n(p)*.55+n(p*2.1+3.)*.28${nhe ? "" : "+n(p*4.3)*.17"};m=smoothstep(.5,.74,m)*smoothstep(.02,.2,y);c=mix(c,mix(vec3(1.),duoi,.18)*(1.-dem*.72),m*may);
          vec2 q=d.xz/(y+.35)*42.;float z=step(.975,r(floor(q)))*smoothstep(.42,.1,length(fract(q)-.5));c+=z*(sao+dem*.9)*(.6+.4*sin(gio*2.+r(floor(q))*40.))*(1.-m)*smoothstep(.05,.3,y);
          gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` }));
    vom.renderOrder = -3; vom.frustumCulled = false; g.add(vom);
    // ba lớp núi, lớp xa nhạt dần vào màu trời, chân núi chìm trong sương
    const rn = ngau(ma.length * 97 + ma.charCodeAt(0)), [so, cao, doc, mau] = o.nui, vlNui = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }), nui = new T.Group(), N = 220;
    [[150, 1.5, 0.74], [122, 1.1, 0.5], [96, 0.72, 0.24]].forEach(([R, k, nhat], lop) => {
      const dinh = Array.from({ length: so }, () => [rn() * N, (0.35 + rn() * 0.65) * cao * k, (3 + rn() * 7) / doc]), p = [], c = [], ix = [], m1 = new T.Color(mau).lerp(troi, nhat), m2 = m1.clone().lerp(new T.Color(0xffffff), n.toi ? 0.05 : 0.14), chan = troi;
      for (let i = 0; i <= N; i++) {
        const j = i % N; let y = 1.5 + Math.sin(j * 0.31 + lop) * 0.8 + Math.sin(j * 0.13 * (lop + 1)) * 1.2; for (const [x, cc, r] of dinh) { let d = Math.abs(j - x); d = Math.min(d, N - d) / r; if (d < 1) y = Math.max(y, cc * (doc > 1.7 ? (1 - d ** 2.4) ** 0.8 : (1 - d) ** 0.9) + Math.sin(j * 2.7) * 0.5); }
        const a = (i / N) * Math.PI * 2, X = Math.cos(a) * R, Z = Math.sin(a) * R, sang = Math.sin(j * 1.9) > 0 ? m1 : m2; p.push(X, -6, Z, X, y * 0.36, Z, X, y, Z); c.push(chan.r, chan.g, chan.b, ...m1.clone().lerp(chan, 0.62).toArray(), ...sang.toArray()); if (i < N) for (const q of [0, 1]) { const s = i * 3 + q; ix.push(s, s + 3, s + 1, s + 1, s + 3, s + 4); }
      }
      const hinh = new T.BufferGeometry(); hinh.setAttribute("position", new T.Float32BufferAttribute(p, 3)); hinh.setAttribute("color", new T.Float32BufferAttribute(c, 3)); hinh.setIndex(ix); const m = new T.Mesh(hinh, vlNui); m.renderOrder = -2 + lop * 0.1; m.frustumCulled = false; nui.add(m);
    });
    nui.position.y = day; g.add(nui);
    // hạt bay quanh máy quay
    const [mh, coHat, roi, ngang] = o.hat, sl = nhe ? 60 : 170, ps = [], hh = new T.BufferGeometry(); for (let i = 0; i < sl; i++) ps.push(rn() * 26, rn() * 11, rn() * 26); hh.setAttribute("position", new T.Float32BufferAttribute(ps, 3));
    const uh = { gio, tam: { value: new T.Vector3() }, mau: { value: new T.Color(mh) }, co: { value: coHat * Math.min(2, window.devicePixelRatio || 1) } }, hat = new T.Points(hh, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uh,
      vertexShader: `uniform float gio,co; uniform vec3 tam; varying float q; void main(){vec3 b=vec3(26.,11.,26.),p=position;q=position.x*3.1+gio*(1.2+fract(position.z)*2.);p+=vec3(gio*${ngang.toFixed(2)}+sin(gio*.9+position.z)*.8,-gio*${roi.toFixed(2)}*(.7+fract(position.x)*.6),sin(gio*.7+position.x)*.9);vec3 g=tam-vec3(13.,2.,13.);p=mod(p-g,b)+g;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=co*11./max(2.,-v.z);}`,
      fragmentShader: "uniform vec3 mau; varying float q; void main(){vec2 p=gl_PointCoord-.5;float c=cos(q),s=sin(q);p=mat2(c,-s,s,c)*p;p.y*=1.3+abs(sin(q*.7))*1.6;float a=smoothstep(.5,.34,length(p));if(a<.05)discard;gl_FragColor=vec4(mau,a*.9);\n#include <colorspace_fragment>\n}" }));
    hat.frustumCulled = false; hat.renderOrder = 4; g.add(hat);
    const toi = new T.Color(0x0b1430);
    return {
      g,
      dem(k) { u.dem.value = k; u.duoi.value.copy(troi).lerp(new T.Color(0x24408c), k * 0.88); u.tren.value.copy(tren).lerp(toi, k * 0.88); vlNui.color.setRGB(1 - k * 0.68, 1 - k * 0.6, 1 - k * 0.4); },
      theo(cam, tam) { vom.position.copy(cam.position); nui.position.x = cam.position.x * 0.6; nui.position.z = cam.position.z * 0.6; uh.tam.value.copy(tam); },
      bo() { g.removeFromParent(); g.traverse((x) => { x.geometry?.dispose(); x.material?.dispose(); }); },
    };
  }

  // Vật nào đứng giữa máy quay và nhân vật thì khoét một lỗ mờ quanh nhân vật. che.value = (x, y điểm ảnh, nhân vật cách máy bao xa theo mặt đất, bán kính); bán kính 0 là tắt.
  // So khoảng cách theo mặt đất: mái nhà cao đứng sau lưng nhân vật thì gần máy hơn thật, nhưng không che ai cả.
  const che = { value: new T.Vector4() };
  function xuyen(m) {
    m.onBeforeCompile = (s) => { s.uniforms.che = che; s.fragmentShader = "uniform vec4 che;\n" + s.fragmentShader.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n float hatMo = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (che.w > 0. && hatMo > (vViewPosition.z - 1.8) / 2.6) discard;\n vec3 truc = mat3(viewMatrix) * vec3(0., 1., 0.), nhin = normalize(vec3(0., 0., -1.) + truc * truc.z); if (che.w > 0. && dot(-vViewPosition, nhin) < che.z - .35) { float xa = distance(gl_FragCoord.xy, che.xy) / che.w; if (xa < 1. && hatMo > smoothstep(.5, 1., xa) - .02) discard; }"); };
    return m;
  }
  return { tao, xuyen, che, gio, VUNG };
})();
