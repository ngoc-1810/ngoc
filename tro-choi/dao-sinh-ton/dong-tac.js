// Động tác thú, tính bằng mã lúc chạy: không có đoạn phim nào ghi sẵn.
// Chân: giải khớp ngược để bàn chân đứng yên trên đất khi trụ. Nhịp chân lấy theo tốc độ và chiều cao hông như thú thật (công thức Alexander).
// Đuôi, cổ, đầu: trễ theo thân. Rắn: mỗi đốt bò đúng vệt đầu đã đi qua.
// DongTac.tao(khuon, than, { kieu: "2" | "4" | "bay" | "bo" | "ran", nang }).buoc(dt, s)
window.DongTac = (() => {
  const T = window.Pho3D,
    V = T.Vector3,
    Q = T.Quaternion,
    PI2 = Math.PI * 2,
    X = new V(1, 0, 0);
  const kep = (x, a, b) => Math.max(a, Math.min(b, x)),
    tron = (a, b, t) => a + (b - a) * t,
    muot = (a, b, x) => ((x = kep((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
    toi = (a, b, nhanh, dt) => a + (b - a) * (1 - Math.exp(-nhanh * dt)),
    nhip = (t, a, b, c) => muot(a, b, t) * (1 - muot(b, c, t)); // lên từ a tới b rồi xuống tới c
  const q1 = new Q(),
    q2 = new Q(),
    q3 = new Q(),
    qa = new Q(),
    qb = new Q(),
    v1 = new V(),
    v2 = new V(),
    v3 = new V(),
    v4 = new V(),
    v5 = new V();

  // Một chân: hông a1, gối a2, cổ chân a3, ngón a4.
  class Chan {
    constructor(khuon, than, ten, cha) {
      const p = (i) => khuon.vt[ten + i];
      this.x = [1, 2, 3, 4].map((i) => than.xuong[ten + i]);
      this.cha = [];
      for (let b = khuon.cha[ten + "1"]; b; b = khuon.cha[b])
        this.cha.unshift([than.xuong[b], khuon.vt[b], khuon.cha[b] ? khuon.vt[khuon.cha[b]] : null]);
      this.hong = p(1).clone();
      this.u1 = p(2).clone().sub(p(1));
      this.u2 = p(3).clone().sub(p(2));
      this.u3 = p(4).clone().sub(p(3));
      this.a = this.u1.length();
      this.b = this.u2.length();
      const h = p(3).clone().sub(p(1));
      this.dai = h.length();
      this.e0 = h.clone().normalize();
      this.cuc0 = this.u1.clone().addScaledVector(this.e0, -this.u1.dot(this.e0));
      if (this.cuc0.lengthSq() < 1e-8) this.cuc0.set(0, 0, 1);
      this.cuc0.normalize();
      this.nghi = p(4).clone(); // chỗ đặt ngón khi đứng
      this.nang = p(4).y; // ngón cách đất bao nhiêu
      this.trai = p(1).x > 0;
      this.dich = this.nghi.clone();
      this.cong = 0; // độ gập bàn chân
      this.dat = 0;
    }
    // Đặt ngón vào this.dich (hệ của con vật), bàn chân xoay this.cong quanh trục ngang. w: 1 là khoá chân, 0 là buông thõng.
    giai(w) {
      // chỗ và hướng của xương cha
      const P = v1.set(0, 0, 0),
        R = qa.identity();
      for (const [b] of this.cha) {
        P.add(v2.copy(b.position).applyQuaternion(R));
        R.multiply(b.quaternion);
      }
      const nguoc = qb.copy(R).invert();
      const H = v2.copy(this.x[0].position).applyQuaternion(R).add(P);
      q3.setFromAxisAngle(X, this.cong);
      const A = v3.copy(this.u3).applyQuaternion(q3).negate().add(this.dich).sub(H).applyQuaternion(nguoc); // hông tới cổ chân, trong hệ xương cha
      let d = A.length();
      const max = (this.a + this.b) * 0.998,
        min = Math.abs(this.a - this.b) * 1.02 + 1e-4;
      if (d > max || d < min) {
        A.multiplyScalar(kep(d, min, max) / d);
        d = kep(d, min, max);
      }
      const e = v4.copy(A).divideScalar(d);
      q1.setFromUnitVectors(this.e0, e);
      const cuc = v5.copy(this.cuc0).applyQuaternion(q1),
        k = (this.a * this.a - this.b * this.b + d * d) / (2 * d),
        h = Math.sqrt(Math.max(0, this.a * this.a - k * k));
      const goi = e.multiplyScalar(k).addScaledVector(cuc, h); // đầu gối
      q2.setFromUnitVectors(cuc.copy(this.u1).applyQuaternion(q1).normalize(), H.copy(goi).normalize());
      const g1 = R.copy(q2).multiply(q1); // R không cần nữa, dùng lại chỗ
      q2.setFromUnitVectors(cuc.copy(this.u2).applyQuaternion(q1).normalize(), A.sub(goi).normalize());
      q1.premultiply(q2); // hướng ống chân
      const [x1, x2, x3, x4] = this.x;
      if (w > 0.999) {
        x1.quaternion.copy(g1);
        x2.quaternion.copy(g1).invert().multiply(q1);
      } else {
        x1.quaternion.slerp(g1, w);
        x2.quaternion.slerp(q2.copy(g1).invert().multiply(q1), w);
      }
      // bàn chân và ngón theo hướng của con vật, không theo xương cha
      q2.copy(q1).invert().multiply(nguoc).multiply(q3);
      x3.quaternion.slerp(q2, w > 0.999 ? 1 : w);
      q2.copy(q3)
        .invert()
        .multiply(q1.setFromAxisAngle(X, this.ngon || 0));
      x4.quaternion.slerp(q2, w > 0.999 ? 1 : w);
    }
  }

  function tao(khuon, than, loai) {
    return loai.kieu === "ran" ? taoRan(khuon, than, loai) : taoChan(khuon, than, loai);
  }

  function taoChan(khuon, than, loai) {
    const x = than.xuong,
      vt = khuon.vt,
      hai = loai.kieu === "2",
      bay = loai.kieu === "bay",
      bo = loai.kieu === "bo";
    const day = (chu) =>
      Object.keys(x)
        .filter((k) => new RegExp("^" + chu + "\\d$").test(k))
        .sort()
        .map((k) => x[k]);
    const duoi = day("d"),
      lung = day("s"),
      co = day("n"),
      voi = day("v"),
      dau = x.dau,
      ham = x.ham,
      goc = x.goc,
      tai = [x.eL1, x.eR1];
    const sau = [new Chan(khuon, than, "cL"), new Chan(khuon, than, "cR")],
      truoc = ["tL", "tR"].map((k) => (hai ? { x: [1, 2, 3].map((i) => x[k + i]), trai: k === "tL" } : new Chan(khuon, than, k)));
    const chan = hai ? sau : [...sau, ...truoc],
      cao = vt.cL1.y,
      ngang = Math.abs(vt.cL1.x),
      goc0 = goc.position.clone(),
      than_ = Math.abs(vt.tL1.z - vt.cL1.z);
    const ngonCanh = bay && vt.tL5.clone().sub(vt.tL4).normalize();
    const n = {
      pha: Math.random(),
      v: 0,
      xoay: 0,
      an: 0,
      nghi: 0,
      chet: 0,
      boi: 0,
      bay: 0,
      doc: 0,
      nghieng: 0,
      gam: 0,
      nhinN: 0,
      nhinD: 0,
      duoiN: 0,
      duoiD: 0,
      vDuoi: 0,
      tho: Math.random() * 9,
      ha: 0,
      lac: 0,
      vo: 0,
      canh: 0,
      ngo: 0,
      ngoT: 0,
      chop: 0,
    };
    // Cúi bao nhiêu thì mõm chạm đất: dò một lần lúc tạo.
    const g0 = khuon.hinh[0];
    if (!g0.boundingBox) g0.computeBoundingBox();
    const momZ = loai.voi ? 0.4 : (g0.boundingBox.max.z - vt.ham.z) * (loai.sung || 0.92);
    const CUI = hai || bay ? [0.3, 0.62, 1.25] : bo ? [0.1, 0.05, 0.5] : [0.16, 0.16, 1.45]; // hạ hông, chúi thân, gập cổ
    const cui = (() => {
      let tot = 0,
        thap = 1e9;
      for (let p = 0; p <= 1.15; p += 0.025) {
        let y = goc0.y - p * cao * CUI[0],
          a = p * CUI[1],
          truocDo = vt.goc;
        const di = (b, them) => {
          y += (b.y - truocDo.y) * Math.cos(a) - (b.z - truocDo.z) * Math.sin(a);
          a += them;
          truocDo = b;
        };
        lung.forEach((b) => di(vt[b.name], 0));
        co.forEach((b) => di(vt[b.name], (p * CUI[2]) / co.length));
        di(vt.dau, p * 0.3);
        di({ y: vt.ham.y, z: vt.ham.z + momZ }, 0);
        if (y < thap) ((thap = y), (tot = p));
        if (y < cao * 0.04) break;
      }
      return tot;
    })();
    const dc = loai.voi ? 0.12 : cui;

    function buoc(dt, s) {
      const co_ = s.co || 1,
        v = s.v / co_,
        vx = s.xoay || 0,
        don = s.don,
        t = don ? don.t : 0,
        ten = don?.ten;
      dt = Math.min(dt, 0.1);
      n.v = toi(n.v, v, 9, dt);
      n.xoay = toi(n.xoay, vx, 6, dt);
      n.an = toi(n.an, s.an || 0, 3.2, dt);
      n.nghi = toi(n.nghi, s.nghi ? 1 : 0, 2.2, dt);
      n.boi = toi(n.boi, s.boi ? 1 : 0, 4, dt);
      n.bay = toi(n.bay, s.bay ? 1 : 0, 3.5, dt);
      n.gam = toi(n.gam, s.gam ? 1 : 0, s.gam ? 7 : 4, dt);
      n.vo = toi(n.vo, s.vo ? 1 : 0, 9, dt);
      n.chet = s.chet ? Math.min(1, n.chet + dt / (0.7 + cao * co_ * 0.18)) : 0;
      n.tho += dt * (0.9 + Math.min(2, Math.abs(n.v) / (cao * 3)) + (s.met || 0) * 1.6) * (1.8 / Math.cbrt(cao * co_ + 0.3));
      const song = 1 - muot(0, 0.25, n.chet),
        chet = n.chet,
        ngat = chet >= 1;

      // ---- nhịp chân ----
      const V_ = Math.abs(n.v) + Math.abs(n.xoay) * (hai ? ngang : than_ * 0.35),
        l = cao * 0.95;
      const di = muot(0.02, 0.25, V_ / Math.sqrt(9.8 * l)),
        fr = (V_ * V_ * co_) / (9.8 * l); // tốc độ so với chiều cao chân
      const buocDai = Math.max(0.55, Math.min(bo ? 1.5 : 5.2, 2.3 * Math.pow(fr, 0.3))) * l,
        tan = V_ / buocDai;
      n.pha = (n.pha + dt * tan * Math.sign(n.v || 1) + 1) % 1;
      const chay = muot(0.35, 1.6, fr),
        phi = hai || bo || loai.nang ? 0 : muot(1.6, 3.4, fr),
        tru = tron(tron(0.66, loai.nang ? 0.55 : 0.42, chay), 0.3, phi);
      // lệch pha: bước (chân nọ rồi chân kia) -> nước kiệu (hai chân chéo) -> phi
      const lech = hai
        ? [0, 0.5]
        : [
            0,
            tron(0.5, 0.12, phi),
            tron(tron(0.25, 0.5, bo ? 1 : loai.nang ? chay * 0.35 : chay), 0.52, phi),
            tron(tron(0.75, 0, bo ? 1 : 0) + (bo ? 0 : loai.nang ? chay * 0.35 : chay) * 0.25, 0.66, phi),
          ];
      const bien = Math.min((buocDai * tru) / 2, cao * (loai.nang ? 0.42 : 0.72)),
        nhac = cao * tron(0.1, bo ? 0.12 : 0.24, chay) * di;
      const nhun = Math.cos(n.pha * 2 * PI2 + 0.6),
        lac = Math.sin(n.pha * PI2),
        ho = Math.sin(n.tho * PI2 * 0.35);

      // ---- thân ----
      const doc = s.gan && s.dat && !s.boi && n.bay < 0.5 ? docDat(s, co_) : 0;
      n.doc = toi(n.doc, doc, 6, dt);
      let gx = n.doc * 0.8,
        gy = 0,
        gz = 0,
        y = 0,
        z = 0,
        coX = 0,
        coY = 0,
        dauX = 0,
        dauY = 0,
        dauZ = 0,
        mieng = 0,
        dN = 0,
        dD = 0,
        lungX = 0;
      y += -nhun * cao * tron(0.012, 0.045, chay) * di * (1 - phi) - di * chay * cao * (hai ? 0.07 : 0.04);
      gz += lac * (hai ? 0.045 : 0.025) * di * (1 - phi * 0.8);
      gy += lac * (bo ? 0.16 : hai ? 0.05 : 0.035) * di * (1 - phi);
      gx += (hai ? 0.07 * chay * di : 0) - nhun * 0.012 * di;
      if (s.que) {
        // gãy chân: mỗi lần tới chân đau thì sụp xuống
        const p = Math.max(0, lac) * di;
        y -= p * cao * 0.1;
        gz += p * 0.12;
        coX += p * 0.1;
      }
      if (phi) {
        const p = n.pha * PI2;
        gx += Math.sin(p + 0.5) * 0.12 * phi;
        y += Math.sin(p - 0.9) * cao * 0.08 * phi;
        lungX = Math.sin(p + 2.0) * 0.16 * phi;
      }
      gz += kep(-n.xoay * Math.min(1, Math.abs(n.v) / (cao * 4 + 0.1)) * 0.16, -0.22, 0.22);
      // ngó nghiêng lúc rảnh
      if ((n.ngoT -= dt) < 0) {
        n.ngoT = 1.5 + Math.random() * 4;
        n.ngo = Math.random() < 0.45 ? 0 : (Math.random() - 0.5) * 1.5;
      }
      const ranh = 1 - Math.min(1, di * 0.8 + n.an + n.gam + (don ? 1 : 0) + n.vo);
      const nN = s.nhin ? kep(s.nhin.ngang, -1.3, 1.3) : n.ngo * ranh * (1 - n.nghi * 0.6),
        nD = s.nhin ? kep(s.nhin.doc || 0, -0.7, 0.7) : 0;
      n.nhinN = toi(n.nhinN, nN * (1 - n.an), s.nhin ? 5 : 2, dt);
      n.nhinD = toi(n.nhinD, nD * (1 - n.an), 4, dt);
      coY += n.nhinN * 0.62 + kep(n.xoay * 0.18, -0.4, 0.4);
      dauY += n.nhinN * 0.38;
      coX += n.nhinD * 0.6 + ho * 0.012;
      dauX += n.nhinD * 0.4 - gx * 0.75 + nhun * 0.02 * di;
      if (hai || loai.nang || bo) coX -= gx * 0.2;
      else coX += chay * di * 0.18; // chạy thì vươn cổ ra trước
      // ăn, uống
      if (n.an > 0.01) {
        const nhai = Math.max(0, Math.sin(n.tho * PI2 * 1.7)),
          p = dc * n.an;
        y -= p * cao * CUI[0];
        gx += p * CUI[1];
        coX += p * CUI[2];
        dauX = tron(dauX, 0, n.an) + p * 0.3 + nhai * 0.06 * n.an;
        mieng += nhai * 0.3 * n.an;
        dauY += Math.sin(n.tho * 1.9) * 0.12 * n.an;
      }
      if (n.nghi > 0.01) {
        y -= n.nghi * cao * (bo ? 0.5 : 0.6);
        coX += n.nghi * 0.16;
      }
      if (s.cui) {
        y -= cao * 0.2;
        coX += 0.22;
        dauX -= 0.2;
      }
      if (n.gam > 0.01) {
        const rung = Math.sin(n.tho * 60) * 0.02;
        coX -= n.gam * 0.28;
        dauX -= n.gam * 0.16 - rung;
        dauZ += rung;
        mieng += n.gam * (hai || !loai.an_co ? 0.62 : 0.34);
        gx -= n.gam * (hai ? 0.12 : 0.04);
        coY += Math.sin(n.tho * 4) * 0.12 * n.gam;
      }
      const giuTruoc = [0, 0, 0, 0]; // nhấc chân trước khi vồ, dậm
      let vuon = 0;
      if (don) {
        if (ten === "can") {
          const lui = nhip(t, 0, 0.28, 0.45),
            lao = nhip(t, 0.28, 0.5, 1);
          coX += -lui * 0.42 + lao * 0.38;
          dauX += -lui * 0.12 + lao * 0.1;
          gx += (hai ? 0.2 : 0.05) * lao;
          z += (lao - lui * 0.5) * cao * 0.12;
          mieng += nhip(t, 0.05, 0.38, 0.52) * 0.72;
          dauZ += muot(0.5, 0.6, t) * (1 - muot(0.85, 1, t)) * Math.sin(t * 46) * 0.24;
          if (bo) {
            dauZ *= 2.4;
            coY += muot(0.5, 0.6, t) * (1 - muot(0.85, 1, t)) * Math.sin(t * 34) * 0.4;
          }
        } else if (ten === "huc") {
          const lui = nhip(t, 0, 0.3, 0.5),
            lao = nhip(t, 0.32, 0.55, 1);
          coX += lui * 0.45 - lao * 0.42;
          dauX += lui * 0.42 - lao * 0.3;
          gx += lui * 0.06 - lao * 0.1;
          z += (lao * 1.1 - lui * 0.5) * cao * 0.16;
        } else if (ten === "quat") {
          const lay = nhip(t, 0, 0.3, 0.5),
            vut = nhip(t, 0.3, 0.55, 1),
            p = don.trai ? 1 : -1;
          gy += p * (lay * 0.3 - vut * 0.75);
          dN = p * (-lay * 0.35 + vut * 0.5);
          dD = -0.05 * vut;
          coY += p * vut * 0.5;
        } else if (ten === "dam") {
          const len = nhip(t, 0, 0.42, 0.62),
            xuong = nhip(t, 0.55, 0.64, 1);
          if (hai) {
            giuTruoc[0] = len;
            gz -= len * 0.12;
            y -= xuong * cao * 0.08;
          } else {
            gx -= len * 0.42 - xuong * 0.06;
            y += len * cao * 0.06;
            giuTruoc[2] = giuTruoc[3] = len;
            coX -= len * 0.25;
          }
          mieng += len * 0.3;
        } else if (ten === "cao") {
          const p = don.trai ? 2 : 3,
            len = nhip(t, 0, 0.35, 0.8);
          giuTruoc[p] = len;
          vuon = nhip(t, 0.25, 0.5, 0.9);
          gy += (p === 2 ? -1 : 1) * vuon * 0.3;
          mieng += 0.35 * len;
          gx -= len * 0.12;
        } else if (ten === "voi") {
          coX -= nhip(t, 0, 0.35, 0.8) * 0.2;
          coY += Math.sin(t * PI2) * 0.35;
          mieng += 0.2;
        } else if (ten === "phun") {
          const lui = nhip(t, 0, 0.35, 0.5),
            lao = nhip(t, 0.35, 0.5, 1);
          coX += -lui * 0.5 + lao * 0.25;
          dauX -= lui * 0.15;
          mieng += nhip(t, 0.2, 0.5, 0.95) * 0.7;
        } else if (ten === "xoay") goc.rotation.z = 0; // cá sấu lăn mình: xử lý ở dưới
      }
      if (s.trung > 0) {
        gx -= s.trung * 0.1;
        gz += s.trung * 0.08;
        coY += s.trung * 0.3;
        mieng += s.trung * 0.25;
      }
      if (n.vo > 0.01) {
        gx += n.vo * kep(-(s.vy || 0) / 14, -0.4, 0.4);
        if (don) mieng += n.vo * 0.45;
        coX -= n.vo * 0.1;
      }
      if (n.boi > 0.01) {
        gx = tron(gx, bo ? 0 : -0.08, n.boi);
        y -= n.boi * cao * 0.02 * Math.sin(n.tho * 2);
        coX -= n.boi * (bo ? 0.02 : 0.24);
      }
      if (n.bay > 0.01) {
        gx = tron(gx, kep(-(s.vy || 0) / 16, -0.5, 0.6) + 0.12, n.bay);
        gz = tron(gz, kep(-n.xoay * 0.55, -0.8, 0.8), n.bay);
        coX += n.bay * 0.5;
        dauX -= n.bay * 0.42;
      }
      if (chet) {
        const nga = Math.min(1, chet * 1.35),
          roi = nga * nga * (1 + 0.08 * Math.sin(Math.min(1, chet) * Math.PI));
        gz += (bay ? 0.2 : 1.45) * roi * (s.ngaTrai ? 1 : -1);
        gx *= 1 - roi;
        gy *= 1 - roi;
        y = -(cao - Math.max(ngang * 1.5, cao * (bay ? 0.12 : 0.16))) * roi;
        coX = tron(coX, 0.12, roi);
        coY = tron(coY, 0.15, roi);
        dauX *= 1 - roi;
        dauY *= 1 - roi;
        dauZ = 0;
        mieng = tron(mieng, 0.28, roi);
      }
      const lan = ten === "xoay" ? t * PI2 * 2 : 0;
      goc.position.set(goc0.x, goc0.y + y, goc0.z + z);
      goc.rotation.set(gx, gy, gz + lan, "YXZ");
      if (lan) goc.position.y += cao * 0.25 * Math.sin(Math.min(1, t * 4) * Math.PI * 0.5);
      // thở: phồng ngực
      const b = 1 + (0.012 + (s.met || 0) * 0.012) * ho * song;
      lung.forEach((g, i) => {
        g.rotation.set(lungX * (i ? 1 : 0.6) + (i ? 0 : 0), (bo ? -lac * 0.1 * di : -gy * 0.35) * (1 - chet), 0);
        g.scale.set(i ? 1 / b : b, i ? 1 / b : b, 1);
      });
      if (co.length) co.forEach((g, i) => g.rotation.set(coX / co.length, coY / co.length, (dauZ / co.length) * 0.5));
      dau.rotation.set(kep(dauX, -0.9, 0.9), kep(dauY, -0.8, 0.8), kep(dauZ, -0.7, 0.7));
      ham.rotation.x = toi(ham.rotation.x, kep(mieng, 0, 0.85), 30, dt);
      const non = 1 + 0.32 * (1 - (s.lon ?? 1));
      dau.scale.setScalar(non);

      // ---- đuôi: con lắc lò xo, đốt sau trễ hơn đốt trước ----
      n.vDuoi += (-(n.duoiN - kep(-n.xoay * 0.32, -0.55, 0.55)) * 26 - n.vDuoi * 6) * dt;
      n.duoiN += n.vDuoi * dt;
      n.duoiD = toi(n.duoiD, gx * 0.9 + (chet ? 0 : nhun * 0.05 * di), 5, dt);
      const m = duoi.length,
        lon_ = loai.meo ? 0.55 : 1;
      duoi.forEach((g, i) => {
        const k = i + 1,
          lan2 = Math.sin((bo || n.boi > 0.3 ? n.pha : n.pha) * PI2 - k * 0.75),
          cham = Math.sin(n.tho * (loai.meo ? 1.3 : 0.7) - k * 0.8);
        const boi = (bo ? Math.sin(n.tho * (2 + Math.abs(n.v) * 1.2) - k * 0.9) * 0.3 : 0) * n.boi;
        g.rotation.set(
          (n.duoiD / m) * (i ? 0.7 : 1.6) +
            (i > 1 ? 0.012 : 0) +
            (i ? -0.03 : 0.3) * n.nghi * (loai.meo ? 1 : 0.35) +
            dD -
            chet * 0.02 +
            (loai.meo ? cham * 0.05 : 0),
          (n.duoiN / m) * 1.3 +
            (lan2 * (bo ? 0.17 : 0.07) * di * lon_ + cham * (loai.meo ? 0.13 : 0.035) * (1 - chet)) * (0.6 + (0.6 * k) / m) +
            boi +
            dN * (0.5 + (0.9 * k) / m),
          0,
        );
      });
      // vòi voi
      if (voi.length) {
        const cuon = n.an,
          hut = Math.sin(n.tho * 0.8) * 0.5 + 0.5,
          danh = ten === "voi" ? nhip(t, 0.15, 0.45, 1) : 0;
        voi.forEach((g, i) => {
          const uong = tron(0.05, -0.55, hut) * (i > 1 ? 1 : 0.3);
          g.rotation.set(
            (-gx * 0.3 + Math.sin(n.tho * 1.1 - i * 0.6) * 0.05) * (1 - cuon) + cuon * uong - n.gam * 0.42 - danh * 0.4,
            Math.sin(n.tho * 0.7 - i * 0.5) * 0.06 + danh * Math.sin(t * PI2) * 0.35,
            0,
          );
        });
        [x.eL1, x.eR1].forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * (0.12 + 0.18 * Math.sin(n.tho * 1.6) - n.gam * 0.5) * song));
      } else if (tai[0]) {
        if ((n.chop -= dt) < 0) n.chop = 2 + Math.random() * 4;
        const vay = n.chop < 0.25 ? Math.sin(n.chop * 50) * 0.25 : 0,
          cup = n.gam * 0.5 + (don ? 0.4 : 0) + chay * di * 0.25;
        tai.forEach((g, i) => g.rotation.set(-cup, (i ? 1 : -1) * n.nhinN * 0.2, (i ? 1 : -1) * (vay + cup * 0.3)));
      }

      // ---- chân ----
      const giu = song * (1 - n.bay) * (lan ? 0.2 : 1);
      if (giu < 0.999) for (const c of chan) for (const g of c.x) g.quaternion.identity();
      if (giu > 0.001)
        chan.forEach((c, i) => {
          let p = (((n.pha + lech[i]) % 1) + 1) % 1;
          const truocMat = i > 1,
            nghi = c.nghi;
          let fz,
            fy = 0;
          c.cong = 0;
          c.ngon = 0;
          if (p < tru) {
            const u = p / tru;
            fz = bien * (1 - 2 * u);
            c.cong = di * (muot(0.6, 1, u) * tron(0.3, 0.6, chay) * (bo ? 0.3 : 1) - (1 - muot(0, 0.25, u)) * 0.14);
            c.ngon = 0;
          } else {
            const u = (p - tru) / (1 - tru);
            fz = bien * (-1 + 2 * (u * u * (3 - 2 * u)));
            fy = Math.sin(Math.PI * Math.pow(u, 0.85)) * nhac;
            c.cong =
              di *
              (tron(tron(0.3, 0.6, chay), -0.14, muot(0.1, 0.95, u)) + Math.sin(Math.PI * u) * tron(0.35, 0.8, chay)) *
              (bo ? 0.3 : truocMat ? 0.8 : 1);
            c.ngon = Math.sin(Math.PI * u) * 0.5 * di;
          }
          const d = c.dich.set(nghi.x * (1 - 0.35 * chay * di * (bo ? 0 : 1)), nghi.y + fy, nghi.z + fz * di);
          if (bay && truocMat) {
            d.set(c.u3.x + (c.trai ? 0.34 : -0.34), c.u3.y + 0.05 + fy, c.u3.z + 0.72 + fz * di);
            c.cong = c.ngon = 0;
          }
          if (truocMat && giuTruoc[i]) {
            const g = giuTruoc[i];
            d.y += g * cao * (ten === "cao" ? 0.55 : 0.42) - vuon * cao * 0.18;
            d.z += g * cao * 0.16 + vuon * cao * 0.4;
            d.x *= 1 - vuon * 0.8;
            c.cong += g * 0.5 - vuon * 0.7;
          } else if (hai && giuTruoc[i]) {
            d.y += giuTruoc[i] * cao * 0.42;
            d.z += giuTruoc[i] * cao * 0.15;
            c.cong += giuTruoc[i] * 0.5;
          }
          if (n.vo > 0.01) {
            const w = n.vo;
            d.y += w * cao * 0.24;
            d.z += w * cao * (truocMat ? 0.42 : -0.38 + muot(-4, -9, s.vy || 0) * 0.7);
            c.cong += w * (truocMat ? -0.5 : 0.8);
          }
          if (n.boi > 0.01) {
            const w = n.boi,
              a = (n.tho * 1.2 + lech[i]) * PI2;
            d.y += w * (cao * 0.14 + Math.sin(a) * cao * 0.1);
            d.z += w * Math.cos(a) * cao * 0.24 - w * (bo ? cao * 0.7 : 0.06);
            c.cong += w * 0.5;
          }
          if (n.nghi > 0.01) d.z += n.nghi * cao * (truocMat ? 0.16 : 0.1);
          if (s.gan && s.dat && !s.boi && n.bay < 0.3) {
            const sn = Math.sin(s.goc),
              cs = Math.cos(s.goc),
              wx = s.x + (d.x * cs + d.z * sn) * co_,
              wz = s.z + (-d.x * sn + d.z * cs) * co_;
            c.dat = toi(c.dat, kep((s.dat(wx, wz) - s.y) / co_, -cao * 0.45, cao * 0.45), 14, dt);
            d.y += c.dat;
          }
          c.giai(giu);
        });
      // chân sau khi bay: duỗi ra sau
      if (bay && n.bay > 0.01)
        for (const c of sau) {
          c.x[0].rotation.x += 1.15 * n.bay;
          c.x[1].rotation.x += 0.35 * n.bay;
          c.x[2].rotation.x += 0.4 * n.bay;
        }
      if (hai) tayNho(dt, t, ten, di, chay, chet);
      if (bay) canh(dt, s, don);
      if (lan)
        for (const c of chan) {
          c.x[0].rotation.y = c.trai ? -0.9 : 0.9;
        }
      n.ngat = ngat;
    }

    // Tay của con đi hai chân: co trước ngực, vồ thì vươn ra.
    function tayNho(dt, t, ten, di, chay, chet) {
      const vuon = (ten === "cao" ? nhip(t, 0.1, 0.45, 0.9) : 0) + n.vo;
      for (const c of truoc) {
        const g = c.trai ? 1 : -1,
          a = Math.sin(n.tho * 1.3 + (c.trai ? 0 : 1)) * 0.05 + Math.cos(n.pha * 2 * PI2) * 0.06 * di;
        c.x[0].rotation.set(0.12 + a - vuon * 1.1 + chay * di * 0.3 - chet * 0.2, 0, g * (vuon * 0.25));
        c.x[1].rotation.set(-0.1 - a * 0.7 + vuon * 0.7 - chay * di * 0.35, 0, 0);
        c.x[2].rotation.set(0.15 + vuon * (Math.sin(t * 20) * 0.3 - 0.4), 0, 0);
      }
    }

    // Cánh: tư thế gốc là xoè hết. Đi trên đất thì chống cổ tay, ngón cánh gập ngược ra sau.
    function canh(dt, s, don) {
      const w = n.bay,
        vo = kep(0.35 + (s.vy || 0) * 0.14 + (s.dap || 0), 0, 1); // bay lên thì đập mạnh, liệng xuống thì giang yên
      n.canh += dt * PI2 * tron(0.35, 1.9, vo);
      const p = n.canh,
        bien = tron(0.05, 0.62, vo);
      for (const c of truoc) {
        const g = c.trai ? 1 : -1,
          x_ = c.x,
          x5 = x[c.trai ? "tL5" : "tR5"];
        // hướng ngón cánh khi gập: ngược lên và ra sau
        if (w < 0.999) {
          v1.set(ngonCanh.x * g, ngonCanh.y, ngonCanh.z);
          v2.set(0.1 * g, 0.62, -0.78).normalize();
          qa.setFromUnitVectors(v1, v2);
          qb.copy(goc.quaternion);
          for (const b of lung) qb.multiply(b.quaternion);
          q1.copy(qb).multiply(x_[0].quaternion).multiply(x_[1].quaternion).multiply(x_[2].quaternion).invert().multiply(qa);
          x_[3].quaternion.slerp(q1, 1 - w);
          x5.quaternion.identity();
          x5.rotation.set(0, g * 0.5 * (1 - w), 0);
        }
        if (w > 0.001) {
          const dap = Math.sin(p) * bien + 0.1,
            tre = Math.sin(p - 0.9) * bien;
          q1.setFromEuler(E.set(Math.cos(p) * 0.18 * vo, 0, g * dap));
          x_[0].quaternion.slerp(q1, w);
          q1.setFromEuler(E.set(0, 0, g * tre * 0.35));
          x_[1].quaternion.slerp(q1, w);
          q1.setFromEuler(E.set(0, 0, g * tre * 0.45));
          x_[2].quaternion.slerp(q1, w);
          q1.setFromEuler(E.set(0, g * 0.12 * vo * Math.max(0, Math.cos(p)), g * Math.sin(p - 1.4) * bien * 0.5));
          x_[3].quaternion.slerp(q1, w);
          x5.rotation.set(0, 0, g * Math.sin(p - 1.9) * bien * 0.5 * w);
        }
      }
      if (don) return;
    }

    function docDat(s, k) {
      const r = than_ * 0.6 * k,
        sn = Math.sin(s.goc),
        cs = Math.cos(s.goc);
      return -Math.atan2(s.dat(s.x + sn * r, s.z + cs * r) - s.dat(s.x - sn * r, s.z - cs * r), 2 * r) * (hai ? 0.5 : 1);
    }
    // chỗ mõm trong hệ thế giới
    const mom = vt.ham.clone().sub(vt.dau);
    mom.z += momZ * 0.7;
    return { buoc, mom: (ra) => ra.copy(mom).applyMatrix4(dau.matrixWorld), cao, dai: than_, n };
  }
  const E = new T.Euler();

  // ---------- Rắn ----------
  function taoRan(khuon, than, loai) {
    const x = than.xuong,
      xs = Object.keys(x)
        .filter((k) => /^r\d+$/.test(k))
        .sort((a, b) => a.slice(1) - b.slice(1))
        .map((k) => x[k]);
    const N = xs.length,
      dai = -khuon.vt[xs[N - 1].name].z * (N / (N - 0.5)),
      day = khuon.vt.dau.y,
      nac = dai / N,
      vet = []; // vệt đầu đi qua, mới nhất ở cuối
    const n = { quang: Math.random() * 9, ngoc: 0, tho: Math.random() * 9, chet: 0, an: 0, luoi: 0, nhinN: 0, cuon: 0, lan: 0 };
    const p = Array.from({ length: N + 1 }, () => new V()),
      H = new V(),
      F = new V(),
      U = new V(0, 1, 0),
      R = new V(),
      M = new T.Matrix4();
    let dau0 = null;
    const lay = (s, xa, ra) => {
      // điểm cách đầu xa mét dọc theo vệt
      for (let i = vet.length - 1; i > 0; i--) {
        const a = vet[i],
          b = vet[i - 1],
          d = a.d;
        if (xa <= d) return ra.set(a.x + ((b.x - a.x) * xa) / d, 0, a.z + ((b.z - a.z) * xa) / d);
        xa -= d;
      }
      const c = vet[0];
      return ra.set(c.x - Math.sin(c.g) * xa, 0, c.z - Math.cos(c.g) * xa);
    };
    function buoc(dt, s) {
      const k = s.co || 1,
        v = s.v,
        d_ = s.don,
        t = d_ ? d_.t : 0;
      dt = Math.min(dt, 0.1);
      n.tho += dt;
      n.an = toi(n.an, s.an || 0, 3, dt);
      n.chet = s.chet ? Math.min(1, n.chet + dt * 1.4) : 0;
      n.ngoc = toi(n.ngoc, s.chet ? 0 : s.gam || s.ngoc ? 1 : d_ ? 0.55 : s.nghi ? 0 : Math.abs(v) > 0.4 ? 0.06 : 0.22, 4, dt);
      n.nhinN = toi(n.nhinN, s.nhin ? kep(s.nhin.ngang, -1, 1) : Math.sin(n.tho * 0.5) * 0.4, 3, dt);
      n.cuon = toi(n.cuon, s.quan ? 1 : 0, 3, dt);
      // đầu lượn sang hai bên quanh đường đi, thân theo đúng vệt đó
      n.quang += Math.abs(v) * dt;
      const buocSong = dai * k * 0.3,
        lech = Math.sin((n.quang / buocSong) * PI2) * buocSong * 0.17 * muot(0, 0.5, Math.abs(v)),
        sn = Math.sin(s.goc),
        cs = Math.cos(s.goc);
      H.set(s.x + cs * lech, 0, s.z - sn * lech);
      const c = vet.at(-1),
        kc = c ? Math.hypot(H.x - c.x, H.z - c.z) : 9;
      if (!c || kc > 6 * k) {
        vet.length = 0; // mới xuất hiện: nằm sẵn thành hình chữ S
        for (let i = 60; i >= 0; i--) {
          const q = (i / 60) * dai * k,
            l = Math.sin((q / (dai * k)) * PI2 * 2.6) * dai * k * 0.07 * Math.min(1, i / 8);
          vet.push({ x: H.x - sn * q * 0.8 + cs * l, z: H.z - cs * q * 0.8 - sn * l, g: s.goc, d: 0 });
        }
        for (let i = 1; i < vet.length; i++) vet[i].d = Math.hypot(vet[i].x - vet[i - 1].x, vet[i].z - vet[i - 1].z);
      } else if (kc > nac * k * 0.3) {
        vet.push({ x: H.x, z: H.z, g: s.goc, d: kc });
        if (vet.length > 420) vet.splice(0, 80);
      }
      const thua = Math.min(kc < 6 * k ? kc : 0, nac * k * 0.3);
      // chỗ từng đốt trong thế giới
      const lui = d_ && d_.ten !== "quan" ? nhip(t, 0, 0.3, 0.42) : 0,
        lao = d_ && d_.ten !== "quan" ? nhip(t, 0.32, 0.46, 1) : 0,
        ngoc = n.ngoc * (loai.banh ? 0.3 : 0.16) * dai;
      for (let i = 0; i <= N; i++) {
        const xa = (i + (i ? -0.5 : 0)) * nac,
          q = p[i];
        i ? lay(s, Math.max(0, xa * k - thua), q) : q.copy(H);
        if (n.cuon > 0.01 && s.quan) {
          // quấn quanh con mồi
          const a = i * 0.62 + s.goc,
            r = s.quan.r * (1 + 0.05 * Math.sin(n.tho * 3)) + day * k;
          q.x = tron(q.x, s.quan.x + Math.sin(a) * r, n.cuon);
          q.z = tron(q.z, s.quan.z + Math.cos(a) * r, n.cuon);
          q.y = n.cuon * (s.quan.cao * (0.15 + 0.75 * (1 - i / N)));
        }
        q.y += (s.boi ? s.y : s.dat ? s.dat(q.x, q.z) : s.y) + (s.boi ? -day * k * 0.4 : 0);
        // ngóc đầu: phần đầu dựng lên, gập chữ S
        const cao = ngoc * k * muot(ngoc * 1.25 + 1e-4, 0, xa) * (1 - n.an);
        q.y += cao * (1 - lao * 0.45);
        const rut = (muot(ngoc * 1.3 + 1e-4, 0, xa) * ngoc * 0.42 * n.ngoc + lui * dai * 0.06 * muot(dai * 0.25, 0, xa)) * k,
          vuon = lao * dai * 0.16 * k * muot(dai * 0.3, 0, xa);
        q.x += sn * (vuon - rut);
        q.z += cs * (vuon - rut);
      }
      // đưa về hệ của nhóm (nhóm chỉ dời chỗ và phóng to, không xoay)
      than.nhom.rotation.y = 0;
      for (const q of p) q.sub(than.nhom.position).divideScalar(k);
      const huong = (g, a, b, nghieng) => {
        // a: trước, b: sau
        F.copy(a).sub(b);
        if (F.lengthSq() < 1e-10) F.set(sn, 0, cs);
        F.normalize();
        R.crossVectors(U, F).normalize();
        if (R.lengthSq() < 0.5) R.set(cs, 0, -sn);
        M.makeBasis(R, v1.crossVectors(F, R), F);
        g.quaternion.setFromRotationMatrix(M);
        if (nghieng) g.rotateZ(nghieng);
      };
      for (let i = 0; i < N; i++) {
        const g = xs[i],
          q = p[i + 1];
        g.position.set(q.x, q.y + day, q.z);
        huong(g, p[i], p[Math.min(N, i + 2)], n.chet * Math.min(3, 0.6 * i) * 0.9);
        const banh = loai.banh ? Math.exp(-(((i - 2.2) / 1.5) ** 2)) * n.ngoc : 0,
          tho = i > 4 && i < 16 ? 0.02 * Math.sin(n.tho * 2) : 0;
        g.scale.set(
          (loai.banh ? 0.62 + 0.38 * n.ngoc * (i < 6 ? 1 : 1) + (i > 5 ? 0.38 * (1 - n.ngoc) : 0) : 1) + banh * 0.7 + tho,
          1 + tho,
          1,
        );
      }
      const dau = x.dau;
      dau.position.set(p[0].x, p[0].y + day, p[0].z);
      // đầu giữ ngang dù cổ dựng đứng
      const cuiDau = lao * 0.1 - lui * 0.2 + n.an * 0.3,
        g_ = s.goc + n.nhinN * 0.5 * (1 - lao);
      dau.rotation.set(
        cuiDau + Math.sin(n.tho * 1.3) * 0.03,
        g_ + Math.cos((n.quang / buocSong) * PI2) * 0.5 * muot(0, 0.5, Math.abs(v)),
        n.chet * 2.4,
        "YXZ",
      );
      if (!dau0) dau0 = dau.scale.clone();
      dau.scale.setScalar(1 + 0.25 * (1 - (s.lon ?? 1)));
      x.ham.rotation.x = toi(
        x.ham.rotation.x,
        d_ ? nhip(t, 0.15, 0.4, 0.6) * 1.1 : s.gam ? 0.35 : n.an * Math.max(0, Math.sin(n.tho * 6)) * 0.5,
        30,
        dt,
      );
      n.ngat = n.chet >= 1;
    }
    return { buoc, mom: (ra) => ra.setFromMatrixPosition(x.dau.matrixWorld), cao: day * 2, dai, n };
  }
  return { tao, tron, muot, kep };
})();
