// Loạn chiến: trận đánh 3D trên một hòn đảo. Quân Xanh (ta, căn cứ bên trái) đấu quân Đỏ (máy, bên phải).
// Người chơi lái 1 phương tiện, quân hai bên do máy điều khiển. Phá Sở chỉ huy địch để thắng.
(() => {
  const T = window.Pho3D, S = window.LoanChienSim, U = S.UNITS;
  const $ = (id) => document.getElementById(id);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const touch = matchMedia("(pointer: coarse)").matches;

  // ---------- Cảnh 3D ----------
  const canvas = $("c");
  const renderer = new T.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
  const scene = new T.Scene();
  const SKY = 0xa9dcff;
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 260, 950);
  const camera = new T.PerspectiveCamera(65, 1, 0.5, 2500);
  scene.add(new T.HemisphereLight(0xe8f6ff, 0x6b5a3a, 1.15));
  const sun = new T.DirectionalLight(0xfff4e0, 1.7);
  sun.position.set(-220, 320, 140);
  scene.add(sun);
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  // Mặt đảo: tô màu theo độ cao (cát, cỏ, đồi, đá).
  {
    const g = new T.PlaneGeometry(S.SIZE.w, S.SIZE.d, 240, 150).rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = [], c = new T.Color();
    const sand = new T.Color(0xe9d79e), grass = new T.Color(0x74b44c), deep = new T.Color(0x4c8a35), rock = new T.Color(0x948b7c);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = S.height(x, z);
      p.setY(i, h);
      if (h < 1.5) c.copy(sand);
      else if (h < 26) c.copy(grass).lerp(deep, Math.min(1, (h - 1.5) / 24));
      else c.copy(deep).lerp(rock, Math.min(1, (h - 26) / 14));
      c.offsetHSL(0, 0, Math.sin(x * 1.7 + z * 1.3) * 0.02);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    scene.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })));
    const water = new T.Mesh(new T.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2),
      new T.MeshPhongMaterial({ color: 0x1f86c9, transparent: true, opacity: 0.85, shininess: 90, specular: 0x99ccff }));
    water.position.y = 0.05;
    scene.add(water);
  }
  // Cây: một InstancedMesh cho nhẹ máy.
  {
    const n = touch ? 220 : 420, cone = new T.ConeGeometry(2.2, 7, 7).translate(0, 5.5, 0);
    const trees = new T.InstancedMesh(cone, new T.MeshLambertMaterial({ color: 0x2f6e2a }), n);
    const m = new T.Matrix4();
    let k = 0, seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let tries = 0; k < n && tries < n * 20; tries++) {
      const x = (rnd() - 0.5) * S.SIZE.w, z = (rnd() - 0.5) * S.SIZE.d, h = S.height(x, z);
      if (h < 3 || h > 34 || Math.abs(Math.abs(x) - S.BASE_X) < 80 || Math.abs(z - S.BASE_Z * 0.35) < 22) continue;
      const s = 0.7 + rnd() * 0.8;
      m.makeScale(s, s, s).setPosition(x, h - 0.5, z);
      trees.setMatrixAt(k++, m);
    }
    trees.count = k;
    scene.add(trees);
  }

  // ---------- Mô hình phương tiện (khối đơn giản, màu theo phe) ----------
  const TEAM = [0x2f7fe0, 0xd8443a], TEAM_NAME = ["ta", "địch"];
  const mat = (c) => new T.MeshLambertMaterial({ color: c });
  const M = { dark: mat(0x30363b), metal: mat(0x7c858b), white: mat(0xf0f0f0), glass: mat(0x9fd8ff), wall: mat(0xcfc7b4), roof: mat(0x6d625a) };
  const TM = TEAM.map(mat);
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const cyl = (r1, r2, h, m, seg = 12) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m);
  function build(type, team) {
    const g = new T.Group(), tc = TM[team];
    g.rotation.order = "YXZ";
    let turret = null, gun = null;
    if (type === "tank") {
      g.add(box(4.8, 1.1, 7, M.dark, 0, 0.55, 0), box(4.2, 1.3, 6.4, tc, 0, 1.55, 0));
      turret = new T.Group(); turret.position.y = 2.6;
      turret.add(box(2.9, 1.1, 3.2, tc));
      gun = new T.Group(); gun.position.set(0, 0.1, -1.4);
      const b = cyl(0.22, 0.26, 4.4, M.metal); b.rotation.x = Math.PI / 2; b.position.z = -2.2; gun.add(b);
      turret.add(gun); g.add(turret);
    } else if (type === "arty") {
      g.add(box(4.2, 1.1, 6, M.dark, 0, 0.55, 0), box(3.6, 1.4, 4, tc, 0, 1.6, 1));
      turret = new T.Group(); turret.position.set(0, 2.4, -0.6);
      turret.add(box(2.2, 1, 2, tc));
      gun = new T.Group();
      const b = cyl(0.3, 0.38, 7.5, M.metal); b.rotation.x = Math.PI / 2; b.position.z = -3.6; gun.add(b);
      turret.add(gun); g.add(turret);
    } else if (type === "plane") {
      const body = cyl(0.9, 0.6, 9, tc); body.rotation.x = Math.PI / 2; g.add(body);
      const nose = cyl(0.2, 0.9, 1.4, M.dark); nose.rotation.x = -Math.PI / 2; nose.position.z = -5.2; g.add(nose);
      g.add(box(11, 0.25, 2.2, tc, 0, -0.1, -0.6), box(4, 0.2, 1.2, tc, 0, 0.2, 4), box(0.2, 1.8, 1.4, tc, 0, 1, 4), box(1, 0.6, 1.6, M.glass, 0, 0.8, -1.6));
    } else if (type === "sub") {
      const body = cyl(1.4, 1.4, 13, M.dark, 14); body.rotation.x = Math.PI / 2; g.add(body);
      const nose = new T.Mesh(new T.SphereGeometry(1.4, 12, 8), M.dark); nose.position.z = -6.5; g.add(nose);
      g.add(box(1.2, 2, 3, tc, 0, 1.9, -1), box(2.8, 0.2, 0.3, tc, 0, 0.2, 5.8));
    } else if (type === "tower") {
      const base = cyl(3, 3.6, 6, M.wall); base.position.y = 3; g.add(base);
      g.add(box(6.6, 0.6, 6.6, tc, 0, 6.2, 0));
      turret = new T.Group(); turret.position.y = 7.4;
      turret.add(box(2.6, 1.4, 2.6, M.metal));
      gun = new T.Group();
      for (const x of [-0.5, 0.5]) { const b = cyl(0.18, 0.18, 4, M.dark); b.rotation.x = Math.PI / 2; b.position.set(x, 0.2, -2.2); gun.add(b); }
      turret.add(gun); g.add(turret);
    } else if (type === "hq") {
      g.add(box(20, 9, 15, M.wall, 0, 4.5, 0), box(21, 1.2, 16, M.roof, 0, 9.6, 0), box(20.2, 1.4, 15.2, tc, 0, 2, 0));
      g.add(box(6, 4, 0.3, M.glass, 0, 5, -7.6), box(4, 3, 4, M.wall, 6, 11.6, 3));
      const pole = cyl(0.15, 0.15, 12, M.metal); pole.position.set(-7, 16, -4); g.add(pole);
      g.add(box(4, 2.4, 0.15, tc, -5, 20.6, -4));
    }
    return { g, turret, gun };
  }

  // ---------- Thực thể ----------
  const BODY = { tank: [3.6, 1.6, 2.6], arty: [3.6, 1.6, 2.4], plane: [5, 0, 0], sub: [5, 0.4, 0], tower: [5, 4, 7.4], hq: [13, 5, 0] }; // [bán kính trúng, tâm cao, nòng cao]
  let ents = [], shots = [], fx = [], me = null, pick = "tank", level = 1, playing = false, over = false, kills = 0, waveT = 0, wave = 0, respawnAt = 0, now = 0;
  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
  const fwd = (yaw, pitch = 0) => V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const ground = (x, z) => Math.max(S.height(x, z), 0);

  function spawn(type, team, x, z, ai = true) {
    const u = U[type], m = build(type, team);
    const e = { type, team, ai, hp: u.hp, max: u.hp, yaw: team ? Math.PI / 2 : -Math.PI / 2, pitch: 0, roll: 0,
      speed: type === "plane" ? 55 : 0, cd: Math.random(), cd2: 0, pos: V(x, 0, z), vel: V(), dive: false, ...m, aimYaw: 0, aimPitch: 0, climb: 0, stuck: 0 };
    e.pos.y = type === "plane" ? 70 : type === "sub" ? -0.6 : S.height(x, z);
    scene.add(e.g);
    ents.push(e);
    return e;
  }
  const baseX = (team) => (team ? S.BASE_X : -S.BASE_X);
  const toward = (team) => (team ? -1 : 1); // hướng tiến của phe theo trục x
  function spawnPoint(type, team) {
    const bx = baseX(team);
    if (type === "sub") return [bx - toward(team) * (10 + Math.random() * 30), -172 - Math.random() * 15];
    if (type === "plane") return [bx - toward(team) * 40, S.BASE_Z + 40];
    for (let i = 0; i < 20; i++) {
      const x = bx + toward(team) * (25 + Math.random() * 25), z = S.BASE_Z + 35 + Math.random() * 45;
      if (S.height(x, z) > 2) return [x, z];
    }
    return [bx, S.BASE_Z + 50];
  }
  const hq = (team) => ents.find((e) => e.type === "hq" && e.team === team);

  function setup() {
    for (const e of ents) scene.remove(e.g);
    for (const s of shots) scene.remove(s.m);
    for (const f of fx) scene.remove(f.m);
    ents = []; shots = []; fx = []; me = null; kills = 0; wave = 0; waveT = 4; over = false;
    for (const team of [0, 1]) {
      const bx = baseX(team), t = toward(team);
      spawn("hq", team, bx - t * 4, S.BASE_Z - 18);
      spawn("tower", team, bx + t * 42, S.BASE_Z - 8);
      spawn("tower", team, bx + t * 26, S.BASE_Z + 48);
      spawn("tower", team, bx - t * 24, S.BASE_Z + 30);
    }
  }

  // ---------- Âm thanh (tự tạo, không cần tệp) ----------
  let ac = null;
  function sound(kind, at) {
    if (!ac) return;
    const d = at ? camera.position.distanceTo(at) : 0, vol = Math.max(0, 1 - d / 500) * (kind === "boom" ? 0.9 : 0.25);
    if (vol < 0.02) return;
    const len = kind === "boom" ? 0.9 : 0.15, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** (kind === "boom" ? 2 : 4);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = b; f.type = "lowpass"; f.frequency.value = kind === "boom" ? 520 : kind === "gun" ? 2600 : 1300; g.gain.value = vol;
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
  }

  // ---------- Hiệu ứng ----------
  const ball = new T.SphereGeometry(1, 10, 8);
  function puff(p, r, color, life, rise = 0) {
    const m = new T.Mesh(ball, new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.copy(p);
    scene.add(m);
    fx.push({ m, t: 0, life, r, rise });
  }
  function boom(p, r, water) {
    if (water) { puff(p, r * 0.8, 0xffffff, 0.9, 6); return sound("boom", p); }
    puff(p, r, 0xffb13a, 0.45);
    puff(p.clone().add(V(0, r * 0.3, 0)), r * 1.2, 0x55524d, 1.6, 4);
    sound("boom", p);
  }
  const shotGeo = new T.SphereGeometry(0.35, 6, 4), shotMat = new T.MeshBasicMaterial({ color: 0xffe27a }), torpMat = new T.MeshBasicMaterial({ color: 0xdfffff });

  // ---------- Bắn ----------
  function muzzle(e) {
    const b = BODY[e.type];
    if (e.type === "plane") return e.pos.clone().add(fwd(e.yaw, e.pitch).multiplyScalar(6));
    if (e.type === "sub") return e.pos.clone().add(fwd(e.yaw).multiplyScalar(7)).setY(-0.4);
    return e.pos.clone().add(V(0, b[2], 0)).add(fwd(e.aimYaw).multiplyScalar(e.type === "arty" ? 7 : 4));
  }
  function fire(e, w, vel) {
    const p = muzzle(e), dmgX = e.team === 1 ? [0.6, 0.85, 1.1][level] : 1;
    const s = { x: p.x, y: p.y, z: p.z, vx: vel.x, vy: vel.y, vz: vel.z, g: w.g, kind: w.kind, dmg: w.dmg * dmgX, r: w.r, team: e.team, owner: e, life: w.kind === "gun" ? 1.4 : 30 };
    s.m = new T.Mesh(shotGeo, w.kind === "torpedo" ? torpMat : shotMat);
    if (w.kind === "gun") s.m.scale.set(0.5, 0.5, 2.5);
    if (w.kind === "torpedo") s.m.scale.set(1.2, 0.6, 3);
    s.m.position.copy(p);
    scene.add(s.m);
    shots.push(s);
    if (w.kind !== "gun" && w.kind !== "bomb" && w.kind !== "torpedo") puff(p, 1.4, 0xfff0b0, 0.15);
    sound(w.kind === "gun" ? "gun" : "shot", p);
  }
  // Vận tốc đầu đạn để rơi đúng điểm P (đạn có trọng lực), hoặc bay thẳng (súng máy).
  function velTo(from, P, w, high) {
    const dx = P.x - from.x, dz = P.z - from.z, d = Math.hypot(dx, dz) || 1;
    if (!w.g) return P.clone().sub(from).normalize().multiplyScalar(w.v);
    const a = S.aimAngle(d, P.y - from.y, w.v, w.g, high);
    return V((dx / d) * Math.cos(a) * w.v, Math.sin(a) * w.v, (dz / d) * Math.cos(a) * w.v);
  }
  const ERR = [0.07, 0.045, 0.025];
  function aiShoot(e, t, w) {
    const from = muzzle(e), tp = t.pos.clone().add(V(0, BODY[t.type][1], 0));
    const flight = from.distanceTo(tp) / (w.v * (w.kind === "arty" ? 0.35 : 0.9));
    tp.add(t.vel.clone().multiplyScalar(flight));
    const err = (e.team ? ERR[level] : 0.04) * (w.kind === "arty" ? 1.6 : 1);
    tp.x += (Math.random() - 0.5) * err * from.distanceTo(tp); tp.z += (Math.random() - 0.5) * err * from.distanceTo(tp);
    fire(e, w, velTo(from, tp, w, w.kind === "arty"));
  }

  function damage(e, n, by) {
    if (e.dead || over) return;
    e.hp -= n;
    if (e === me) { document.body.classList.remove("dau"); void document.body.offsetWidth; document.body.classList.add("dau"); }
    if (e.hp <= 0) kill(e, by);
  }
  function kill(e, by) {
    e.dead = true;
    scene.remove(e.g);
    boom(e.pos.clone().add(V(0, 2, 0)), e.type === "hq" ? 26 : e.type === "tower" ? 14 : 8, e.type === "sub");
    const who = U[e.type].ten + " " + TEAM_NAME[e.team];
    if (by === me && e.team !== me.team) { kills++; say("Bạn hạ " + who + "!"); }
    else if (e.type === "tower" || e.type === "hq") say(who + " bị phá!");
    if (e === me) { say("Bạn bị hạ. Chọn lại phương tiện…"); respawnAt = now + 3; setTimeout(() => !over && openPick(true), 900); }
    if (e.type === "hq") end(e.team === 1);
  }
  function explode(s, x, y, z, direct, water) {
    const p = V(x, y, z);
    if (s.kind === "gun") { if (!direct) puff(p, 0.8, water ? 0xffffff : 0xc9b58a, 0.35); }
    else boom(p, Math.max(3, s.r * 0.7), water);
    for (const e of ents) {
      if (e.dead || e.team === s.team || (e.type === "sub" && e.dive)) continue;
      if (e === direct) { damage(e, s.dmg, s.owner); continue; }
      if (!s.r || e.type === "plane") continue;
      const b = BODY[e.type], d = Math.hypot(e.pos.x - x, e.pos.y + b[1] - y, e.pos.z - z) - b[0];
      const n = S.blast(s.dmg, s.r, Math.max(0, d));
      if (n > 0) damage(e, n, s.owner);
    }
  }
  function stepShots(dt) {
    for (const s of shots) {
      s.life -= dt;
      const sub = s.kind === "gun" ? 3 : 1; // súng máy bay nhanh: chia nhỏ bước để không xuyên qua mục tiêu
      let done = false;
      for (let k = 0; k < sub && !done; k++) {
        const landed = S.stepShot(s, dt / sub);
        let hit = null;
        for (const e of ents) {
          if (e.dead || e.team === s.team || (e.type === "sub" && e.dive)) continue;
          if (s.kind === "torpedo" && e.type !== "sub" && e.type !== "hq" && e.type !== "tower") continue;
          const b = BODY[e.type], dx = e.pos.x - s.x, dy = e.pos.y + b[1] - s.y, dz = e.pos.z - s.z;
          if (dx * dx + dy * dy + dz * dz < b[0] * b[0]) { hit = e; break; }
        }
        if (hit || landed || s.life <= 0) {
          done = true;
          if (s.life > 0 || hit) explode(s, s.x, s.y, s.z, hit, !hit && s.kind !== "torpedo" && S.height(s.x, s.z) < 0);
        }
      }
      if (done) { s.dead = true; scene.remove(s.m); continue; }
      s.m.position.set(s.x, s.y, s.z);
      s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
    }
    shots = shots.filter((s) => !s.dead);
  }

  // ---------- Di chuyển ----------
  function moveGround(e, go, dt) {
    const sp = U[e.type].speed * go, f = fwd(e.yaw), nx = e.pos.x + f.x * sp * dt, nz = e.pos.z + f.z * sp * dt;
    const water = e.type === "sub";
    const okAt = (x, z) => (water ? S.height(x, z) < -3 : S.height(x, z) > 0.8) && Math.abs(x) < S.SIZE.w / 2 + (water ? 200 : 0) && Math.abs(z) < S.SIZE.d / 2 + (water ? 200 : 0);
    // đụng công trình thì dừng
    const blocked = ents.some((o) => (o.type === "hq" || o.type === "tower") && !o.dead && Math.hypot(o.pos.x - nx, o.pos.z - nz) < BODY[o.type][0] + 2.5);
    if (okAt(nx, nz) && !blocked) { e.pos.x = nx; e.pos.z = nz; e.stuck = 0; } else if (go) e.stuck += dt;
    if (water) e.pos.y += ((e.dive ? -3.5 : -0.6) - e.pos.y) * Math.min(1, dt * 2);
    else {
      e.pos.y = S.height(e.pos.x, e.pos.z);
      const L = 3, hf = S.height(e.pos.x + f.x * L, e.pos.z + f.z * L), hb = S.height(e.pos.x - f.x * L, e.pos.z - f.z * L);
      const rx = -f.z, rz = f.x, hr = S.height(e.pos.x + rx * 2, e.pos.z + rz * 2), hl = S.height(e.pos.x - rx * 2, e.pos.z - rz * 2);
      e.pitch = Math.atan2(hf - hb, 2 * L); e.roll = Math.atan2(hl - hr, 4);
    }
  }
  function steerPlane(e, dir, dt, rate) {
    const wantYaw = yawOf(dir.x, dir.z), wantPitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
    const dy = angDiff(wantYaw, e.yaw);
    e.yaw += Math.max(-rate * dt, Math.min(rate * dt, dy));
    e.pitch += Math.max(-rate * dt, Math.min(rate * dt, wantPitch - e.pitch));
    e.roll += (Math.max(-1, Math.min(1, dy * 2)) - e.roll) * Math.min(1, dt * 3);
  }
  function movePlane(e, dt) {
    e.pos.add(fwd(e.yaw, e.pitch).multiplyScalar(e.speed * dt));
    if (e.pos.y > 260) { e.pos.y = 260; e.pitch = Math.min(e.pitch, 0); }
    if (e.pos.y < ground(e.pos.x, e.pos.z) + 1.5) { damage(e, 9999, null); if (e === me) say("Máy bay đâm xuống đất!"); }
  }

  function nearestEnemy(e, range, ok = () => true) {
    let best = null, bd = range * range;
    for (const o of ents) {
      if (o.dead || o.team === e.team || (o.type === "sub" && o.dive) || !ok(o)) continue;
      const d = (o.pos.x - e.pos.x) ** 2 + (o.pos.z - e.pos.z) ** 2 + (o.pos.y - e.pos.y) ** 2 * 0.3;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  // ---------- Máy điều khiển ----------
  function aiGround(e, dt) {
    const arty = e.type === "arty", w = U[e.type].weapon, range = arty ? 340 : 170;
    const t = nearestEnemy(e, range, (o) => o.type !== "plane") || hq(1 - e.team);
    if (!t) return;
    const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz);
    let want = yawOf(dx, dz), go = d > (arty ? 270 : 80) ? 1 : 0;
    if (t.type === "sub") go = 0;
    // phía trước là nước hoặc kẹt: rẽ để men theo bờ
    const f = fwd(e.yaw);
    if (S.height(e.pos.x + f.x * 10, e.pos.z + f.z * 10) < 1.5 || e.stuck > 0.6) want = e.yaw + (e.team ? -1.4 : 1.4);
    e.yaw += Math.max(-1.1 * dt, Math.min(1.1 * dt, angDiff(want, e.yaw)));
    // giãn cách đồng đội cho khỏi chồng lên nhau
    for (const o of ents) if (o !== e && !o.dead && o.team === e.team && (o.type === "tank" || o.type === "arty")) {
      const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz);
      if (od < 7 && od > 0.01 && S.height(e.pos.x + ox / od * 0.4, e.pos.z + oz / od * 0.4) > 1) { e.pos.x += (ox / od) * 4 * dt; e.pos.z += (oz / od) * 4 * dt; }
    }
    moveGround(e, go, dt);
    e.aimYaw += angDiff(yawOf(dx, dz), e.aimYaw) * Math.min(1, dt * 4);
    if (e.cd <= 0 && d < range && t.hp > 0) { aiShoot(e, t, w); e.cd = w.cd * (0.9 + Math.random() * 0.5); }
  }
  function aiPlane(e, dt) {
    const t = nearestEnemy(e, 700, (o) => o.type !== "sub") || hq(1 - e.team);
    if (!t) return;
    const tp = t.pos.clone().add(V(0, BODY[t.type][1], 0)), to = tp.clone().sub(e.pos), dist = to.length();
    const alt = e.pos.y - ground(e.pos.x, e.pos.z), dir = to.clone().normalize();
    if (t.type !== "plane" && (dist > 240 || e.climb > 0)) dir.y = Math.max(dir.y, (80 - alt) / 120);
    if (alt < 28) dir.y = Math.max(dir.y, 0.45);
    if (Math.abs(e.pos.x) > 650 || Math.abs(e.pos.z) > 480) dir.copy(V(-e.pos.x, 60 - e.pos.y, -e.pos.z).normalize());
    steerPlane(e, dir, dt, 1.0);
    if (dist < 55 && t.type !== "plane") e.climb = 3.5;
    e.climb -= dt;
    e.speed = 58;
    movePlane(e, dt);
    const f = fwd(e.yaw, e.pitch), w = U.plane.weapon, a = U.plane.alt;
    if (e.cd <= 0 && dist < 230 && f.angleTo(to) < 0.07) { fire(e, w, f.multiplyScalar(w.v).add(fwd(e.yaw, e.pitch).multiplyScalar(e.speed))); e.cd = w.cd * 2.2; }
    if (e.cd2 <= 0 && t.type !== "plane" && Math.hypot(to.x, to.z) < 22 + e.speed * 0.4 && alt > 12) { fire(e, a, fwd(e.yaw, e.pitch).multiplyScalar(e.speed)); e.cd2 = a.cd; }
  }
  function aiSub(e, dt) {
    const t = nearestEnemy(e, 200, (o) => o.type === "sub" || ((o.type === "hq" || o.type === "tower") && o.pos.z < S.BASE_Z + 10)) || hq(1 - e.team);
    if (!t) return;
    const spot = t.type === "sub" ? t.pos : V(t.pos.x, 0, -165);
    const dx = spot.x - e.pos.x, dz = spot.z - e.pos.z, d = Math.hypot(dx, dz);
    const tx = t.pos.x - e.pos.x, tz = t.pos.z - e.pos.z, td = Math.hypot(tx, tz);
    let want = d > 18 ? yawOf(dx, dz) : yawOf(tx, tz);
    const f = fwd(e.yaw);
    if (S.height(e.pos.x + f.x * 14, e.pos.z + f.z * 14) > -3 && d > 18) want = e.yaw + 1.2;
    e.yaw += Math.max(-0.8 * dt, Math.min(0.8 * dt, angDiff(want, e.yaw)));
    if (e.hp < e.max * 0.35 && !e.dive && Math.random() < dt * 0.3) { e.dive = true; e.diveT = 6; }
    if (e.dive && (e.diveT -= dt) <= 0) e.dive = false;
    moveGround(e, d > 18 ? 1 : 0, dt);
    const w = U.sub.weapon;
    if (!e.dive && e.cd <= 0 && td < 160 && Math.abs(angDiff(yawOf(tx, tz), e.yaw)) < 0.15) { fire(e, w, fwd(e.yaw).multiplyScalar(w.v)); e.cd = w.cd * 1.3; }
  }
  function aiTower(e) {
    const t = nearestEnemy(e, U.tower.range);
    if (!t) return;
    const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z;
    e.aimYaw = yawOf(dx, dz);
    if (e.cd > 0) return;
    if (t.type === "plane") { aiShoot(e, t, { kind: "gun", v: 220, g: 0, dmg: 6, r: 0 }); e.cd = 0.22; }
    else { aiShoot(e, t, U.tower.weapon); e.cd = U.tower.weapon.cd; }
  }

  // Mỗi đợt, hai phe gửi thêm quân. Khó hơn thì địch đông hơn.
  function spawnWave() {
    wave++;
    for (const team of [0, 1]) {
      const alive = ents.filter((e) => e.team === team && !e.dead && e.ai && e.type !== "tower" && e.type !== "hq").length;
      const cap = team ? [8, 11, 14][level] : 9;
      const list = ["tank", "tank"];
      if (team && level === 2) list.push("tank");
      if (wave % 2 === 0) list.push("arty");
      if (wave % 2 === 1) list.push("plane");
      if (wave % 3 === 0) list.push("sub");
      for (const type of list.slice(0, Math.max(0, cap - alive))) spawn(type, team, ...spawnPoint(type, team));
    }
  }

  // ---------- Người chơi ----------
  const keys = {};
  let lookYaw = -Math.PI / 2, lookPitch = -0.12, fireHeld = false, altHeld = false, altPressed = false, joy = { x: 0, y: 0 };
  addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Space" || e.code === "KeyC") altPressed = true;
    if (e.code === "Escape" && playing) pause();
  });
  addEventListener("keyup", (e) => (keys[e.code] = false));
  canvas.addEventListener("mousedown", (e) => {
    if (!playing) return;
    if (!touch && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
    if (e.button === 0) fireHeld = true;
    if (e.button === 2) { altHeld = true; altPressed = true; }
  });
  addEventListener("mouseup", (e) => { if (e.button === 0) fireHeld = false; if (e.button === 2) altHeld = false; });
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("mousemove", (e) => {
    if (document.pointerLockElement !== canvas) return;
    lookYaw -= e.movementX * 0.0024;
    lookPitch = Math.max(-1.2, Math.min(0.9, lookPitch - e.movementY * 0.0024));
  });
  // Cảm ứng: cần điều khiển bên trái, vuốt bên phải để nhắm.
  const looks = new Map();
  let joyId = null;
  const joyEl = $("joy");
  function joyAt(t) {
    const r = joyEl.getBoundingClientRect(), x = (t.clientX - r.left - r.width / 2) / (r.width / 2), y = (t.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.hypot(x, y) || 1;
    joy = l > 1 ? { x: x / l, y: y / l } : { x, y };
    joyEl.firstElementChild.style.translate = `calc(-50% + ${joy.x * 37}px) calc(-50% + ${joy.y * 37}px)`;
  }
  joyEl.addEventListener("touchstart", (e) => { e.preventDefault(); joyId = e.changedTouches[0].identifier; joyAt(e.changedTouches[0]); }, { passive: false });
  addEventListener("touchstart", (e) => {
    for (const t of e.changedTouches) if (t.target === canvas && t.clientX > innerWidth * 0.35) looks.set(t.identifier, [t.clientX, t.clientY]);
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) joyAt(t);
      const l = looks.get(t.identifier);
      if (l) {
        lookYaw -= (t.clientX - l[0]) * 0.006;
        lookPitch = Math.max(-1.2, Math.min(0.9, lookPitch - (t.clientY - l[1]) * 0.006));
        looks.set(t.identifier, [t.clientX, t.clientY]);
      }
    }
  }, { passive: true });
  addEventListener("touchend", (e) => {
    for (const t of e.changedTouches) {
      looks.delete(t.identifier);
      if (t.identifier === joyId) { joyId = null; joy = { x: 0, y: 0 }; joyEl.firstElementChild.style.translate = ""; }
    }
  });
  const hold = (el, on) => {
    el.addEventListener("touchstart", (e) => { e.preventDefault(); el.classList.add("giu"); on(true); }, { passive: false });
    el.addEventListener("touchend", () => { el.classList.remove("giu"); on(false); });
  };
  hold($("ban"), (v) => (fireHeld = v));
  hold($("phu"), (v) => { altHeld = v; if (v) altPressed = true; });

  // Điểm tâm ngắm chạm đất (dò theo tia từ camera).
  const ray = V();
  function aimPoint() {
    camera.getWorldDirection(ray);
    const p = camera.position;
    for (let t = 6; t < 1100; t += 3) {
      const x = p.x + ray.x * t, y = p.y + ray.y * t, z = p.z + ray.z * t;
      if (y <= ground(x, z)) return V(x, ground(x, z), z);
      for (const e of ents) if (!e.dead && e.team !== me.team && e.type !== "plane") {
        const b = BODY[e.type];
        if ((e.pos.x - x) ** 2 + (e.pos.y + b[1] - y) ** 2 + (e.pos.z - z) ** 2 < b[0] * b[0]) return V(x, y, z);
      }
    }
    return p.clone().add(ray.clone().multiplyScalar(1100));
  }

  function controlMe(dt) {
    const e = me, axisY = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y;
    const axisX = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
    const u = U[e.type], w = u.weapon;
    if (e.type === "plane") {
      e.speed = Math.max(35, Math.min(95, e.speed + axisY * 30 * dt));
      let dir = fwd(lookYaw, lookPitch);
      // bay ra quá xa chiến trường: tự quay về
      if (Math.abs(e.pos.x) > 640 || Math.abs(e.pos.z) > 470) {
        dir = V(-e.pos.x, 80 - e.pos.y, -e.pos.z).normalize();
        lookYaw = yawOf(dir.x, dir.z);
        if ((e.warnT = (e.warnT || 0) - dt) <= 0) { say("Ra khỏi chiến trường, máy bay tự quay về"); e.warnT = 4; }
      }
      steerPlane(e, dir, dt, 1.5);
      e.yaw -= axisX * 0.5 * dt;
      movePlane(e, dt);
      if (fireHeld && e.cd <= 0) { const f = fwd(e.yaw, e.pitch); fire(e, w, f.clone().multiplyScalar(w.v).add(f.multiplyScalar(e.speed))); e.cd = w.cd; }
      if ((altHeld || altPressed) && e.cd2 <= 0) { fire(e, u.alt, fwd(e.yaw, e.pitch).multiplyScalar(e.speed)); e.cd2 = u.alt.cd; }
    } else {
      if (e.type === "sub" && altPressed && (e.diveCd || 0) <= 0) { e.dive = !e.dive; e.diveCd = 1; say(e.dive ? "Đã lặn: an toàn nhưng không bắn được" : "Đã nổi lên"); }
      e.diveCd = (e.diveCd || 0) - dt;
      e.yaw -= axisX * (e.type === "sub" ? 0.7 : 1.3) * dt;
      moveGround(e, Math.max(-0.6, Math.min(1, axisY)), dt);
      e.aimYaw = lookYaw;
      if (fireHeld && e.cd <= 0 && !(e.type === "sub" && e.dive)) {
        if (e.type === "sub") fire(e, w, fwd(lookYaw).multiplyScalar(w.v));
        else fire(e, w, velTo(muzzle(e), aimPoint(), w, e.type === "arty"));
        e.cd = w.cd;
      }
    }
    altPressed = false;
  }

  function updateCamera(dt) {
    if (!me) return;
    if (me.type !== "plane") lookPitch = Math.min(lookPitch, 0.35); // xe và tàu: không ngửa quá mức kẻo chỉ thấy trời
    const dist = { tank: 13, arty: 16, plane: 24, sub: 19 }[me.type], up = { tank: 4, arty: 5, plane: 4, sub: 5 }[me.type];
    const dir = fwd(lookYaw, lookPitch), target = me.pos.clone().add(V(0, up, 0));
    const want = target.clone().sub(dir.clone().multiplyScalar(dist));
    want.y = Math.max(want.y, ground(want.x, want.z) + 1.5);
    camera.position.lerp(want, me.type === "plane" ? 1 : Math.min(1, dt * 12));
    camera.lookAt(target.clone().add(dir.multiplyScalar(30)));
  }

  // ---------- Vòng lặp ----------
  let last = performance.now(), mapT = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (playing && !over) step(dt);
    else if (!me) { // màn chờ: camera bay vòng quanh đảo
      const a = t / 9000;
      camera.position.set(Math.sin(a) * 420, 160, Math.cos(a) * 300);
      camera.lookAt(0, 0, 0);
    }
    renderer.render(scene, camera);
  }
  function step(dt) {
    now += dt;
    if ((waveT -= dt) <= 0) { spawnWave(); waveT = [26, 22, 18][level]; }
    for (const e of ents) {
      if (e.dead) continue;
      const before = e.pos.clone();
      e.cd -= dt; e.cd2 -= dt;
      if (e === me) controlMe(dt);
      else if (e.type === "tower") aiTower(e);
      else if (e.type === "tank" || e.type === "arty") aiGround(e, dt);
      else if (e.type === "plane") aiPlane(e, dt);
      else if (e.type === "sub") aiSub(e, dt);
      e.vel.copy(e.pos).sub(before).divideScalar(dt || 1);
      e.g.position.copy(e.pos);
      e.g.rotation.set(e.pitch, e.yaw, e.roll);
      if (e.turret) e.turret.rotation.y = angDiff(e.aimYaw, e.yaw);
      if (e.gun && e.type === "arty") e.gun.rotation.x = 0.5;
    }
    ents = ents.filter((e) => !e.dead);
    stepShots(dt);
    for (const f of fx) {
      f.t += dt;
      const k = f.t / f.life;
      f.m.scale.setScalar(f.r * (0.35 + k));
      f.m.position.y += f.rise * dt;
      f.m.material.opacity = Math.max(0, 1 - k);
      if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); f.dead = true; }
    }
    fx = fx.filter((f) => !f.dead);
    updateCamera(dt);
    hud(dt);
  }

  // ---------- HUD ----------
  const mapCtx = $("map").getContext("2d");
  function hud(dt) {
    const bars = document.querySelectorAll("#bases i");
    for (const team of [0, 1]) { const h = hq(team); bars[team].style.width = (h ? (h.hp / h.max) * 100 : 0) + "%"; }
    if (me && !me.dead) {
      $("me-hp").style.width = (me.hp / me.max) * 100 + "%";
      $("me-cd").style.width = Math.min(100, (1 - Math.max(0, me.cd) / U[me.type].weapon.cd) * 100) + "%";
      $("me-phu").textContent = me.type === "plane" ? `Ga ${Math.round(me.speed)} · Cao ${Math.round(me.pos.y - ground(me.pos.x, me.pos.z))} m · Bom ${me.cd2 <= 0 ? "sẵn sàng" : "đang nạp"}` : me.type === "sub" ? (me.dive ? "Đang lặn" : "Trên mặt nước") : "";
      $("tam").classList.toggle("san", me.cd <= 0);
    }
    $("dem").textContent = "· Hạ " + kills;
    if ((mapT -= dt) > 0) return;
    mapT = 0.2;
    const W = 180, H = 112, sx = W / (S.SIZE.w + 200), sz = H / (S.SIZE.d + 120);
    mapCtx.clearRect(0, 0, W, H);
    mapCtx.fillStyle = "#4f9b3d";
    mapCtx.beginPath(); mapCtx.ellipse(W / 2, H / 2, S.RX * sx, S.RZ * sz, 0, 0, 7); mapCtx.fill();
    for (const e of ents) {
      if (e.type === "sub" && e.dive && e.team) continue;
      mapCtx.fillStyle = e === me ? "#fff" : e.team ? "#ff5a4a" : "#6ec3ff";
      const r = e === me ? 4 : e.type === "hq" ? 5 : e.type === "tower" ? 3 : 2.2;
      mapCtx.fillRect(W / 2 + e.pos.x * sx - r / 2, H / 2 + e.pos.z * sz - r / 2, r, r);
    }
  }
  function say(text) {
    const s = document.createElement("span");
    s.textContent = text;
    $("log").prepend(s);
    setTimeout(() => s.remove(), 4000);
    while ($("log").children.length > 5) $("log").lastChild.remove();
  }

  // ---------- Bảng chọn ----------
  const ICON = { tank: "🛡️", plane: "✈️", sub: "🚢", arty: "💥" };
  const MO = { tank: "Bền, bắn thẳng, mạnh khi đánh gần", plane: "Nhanh, súng máy + bom, mỏng máu", sub: "Đi biển, ngư lôi phá căn cứ sát bờ, lặn để né", arty: "Bắn cầu vồng rất xa, đi chậm" };
  for (const type of ["tank", "plane", "sub", "arty"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.type = type;
    b.innerHTML = `<span class="icon" aria-hidden="true">${ICON[type]}</span><b>${U[type].ten}</b><small>${MO[type]}</small>`;
    b.onclick = () => { pick = type; markPick(); };
    $("loai").append(b);
  }
  const markPick = () => document.querySelectorAll("#loai button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === pick)));
  markPick();
  function openPick(dead) {
    playing = false;
    document.exitPointerLock?.();
    $("chon").hidden = false;
    $("hud").hidden = true;
    $("touch").hidden = true;
    $("kho").parentElement.hidden = !!ents.length;
    $("vao").textContent = dead ? "Hồi sinh" : me ? "Tiếp tục" : "Vào trận";
    $("chon-mo").textContent = dead ? "Bạn bị hạ. Chọn phương tiện để quay lại trận." : me ? "Đang tạm dừng." : "Chọn phương tiện, cùng quân ta phá Sở chỉ huy của địch ở đầu kia hòn đảo.";
    if (dead) {
      const tick = () => {
        const left = Math.ceil(respawnAt - now);
        $("vao").disabled = left > 0;
        if (left > 0) { $("vao").textContent = "Hồi sinh sau " + left + " giây"; now += 1; setTimeout(tick, 1000); }
        else $("vao").textContent = "Hồi sinh";
      };
      tick();
    } else $("vao").disabled = false;
  }
  function pause() { if (!over) openPick(false); }
  $("thoat").onclick = pause;
  $("vao").onclick = () => {
    if (!ac) try { ac = new AudioContext(); } catch {}
    ac?.resume?.();
    if (!ents.length) { level = Number($("kho").value); setup(); }
    if (!me || me.dead || me.type !== pick) {
      if (me && !me.dead) { me.ai = true; } // đổi phương tiện khi tạm dừng: xe cũ thành quân máy
      me = spawn(pick, 0, ...spawnPoint(pick, 0), false);
      lookYaw = me.yaw; lookPitch = pick === "plane" ? 0 : -0.12;
      camera.position.copy(me.pos).add(V(30, 12, 0));
    }
    $("phu").textContent = pick === "plane" ? "BOM" : pick === "sub" ? "LẶN" : "—";
    $("phu").hidden = pick !== "plane" && pick !== "sub";
    $("me-ten").textContent = U[pick].ten;
    $("chon").hidden = true;
    $("hud").hidden = false;
    $("touch").hidden = !touch;
    playing = true;
    last = performance.now();
    if (!touch) canvas.requestPointerLock?.();
  };
  function end(win) {
    over = true;
    playing = false;
    document.exitPointerLock?.();
    setTimeout(() => {
      $("ket-ten").textContent = win ? "Chiến thắng!" : "Thất bại";
      $("ket-mo").textContent = (win ? "Sở chỉ huy địch đã bị phá." : "Sở chỉ huy của ta đã bị phá.") + " Bạn hạ " + kills + " mục tiêu.";
      $("ket").hidden = false;
      $("hud").hidden = true;
      $("touch").hidden = true;
    }, 1500);
  }
  $("lai").onclick = () => {
    $("ket").hidden = true;
    for (const e of ents) scene.remove(e.g);
    ents = []; me = null;
    openPick(false);
  };
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });

  // Cho kiểm thử tự động đọc trạng thái.
  window.loanChien = { get ents() { return ents; }, get me() { return me; }, get over() { return over; }, step };
  requestAnimationFrame(frame);
})();
