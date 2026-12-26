// Linh thú: màn đấu. Lấy sự kiện từ LT.luot rồi diễn lại: máy quay, động tác, hiệu ứng, thanh máu, nút bấm.
window.LTTran = (() => {
  const { $, an, bao } = NhapVai,
    T = window.Pho3D,
    V = (x, y, z) => new T.Vector3(x, y, z);
  const CHO = [
      { x: -2.3, z: 1.5, h: 2.15 },
      { x: 2.3, z: -1.5, h: -1 },
    ],
    MAUNGOC = { go: 0x4fc3a1, bac: 0xc9d8e6, vang: 0xffcf3f, than: 0xb35cff },
    SAC = (o) => (o.s === undefined ? LT.L(o.l).mau : [o.s, 1.5, 1.7]);
  const anh = (l) => `anh/${l}.webp`,
    MAUHE = {
      thuong: "#8d8577",
      lua: "#ec6420",
      nuoc: "#2f8fe6",
      co: "#3fa338",
      dien: "#d39a00",
      bang: "#2aa9cf",
      dat: "#a07440",
      bay: "#6f93d1",
      doc: "#9b46dc",
      ma: "#6a45c9",
      rong: "#4b46cf",
      dau: "#d8432e",
    },
    mauHe = (h) => MAUHE[h],
    chip = (h) => `<span class="he" style="--h:${mauHe(h)}">${LT.HE[h]}</span>`;
  const vach = (hp, max) =>
    `<span class="vach"><i class="${hp / max < 0.22 ? "it" : hp / max < 0.5 ? "vua" : ""}" style="width:${Math.max(0, (hp / max) * 100)}%"></i></span>`;
  function tao(tg) {
    const sd = SanDau.tao(tg),
      dai = LTDai.tao(sd),
      troiSan = LTTroi.tao(sd.canh, 18, 8);
    let dang = null,
      nhanh = 1,
      tuDong = false;
    try {
      nhanh = Number(localStorage.getItem("lt-nhanh")) || 1;
    } catch {
      /* mặc định */
    }
    const cho = (s) => sd.tung(() => {}, s);
    // o: { a: đội mình, b: đội địch, kieu, nen, ten, kho, toi: mình là bên 0 hay 1, mang: {gui, cho}, nhac, chung: đánh khổng lồ cùng bạn {hang: sát thương bạn gây [{ten, m}], gui(m), bao, ke()} }
    async function dau({
      a,
      b,
      kieu = "hoang",
      nen = "co",
      ten = "",
      kho = 0.5,
      toi = 0,
      mang = null,
      nhac = "dau",
      hat = null,
      chung = null,
      troi = "",
      tui = null, // con(món): còn mấy cái, dung(món): lấy ra một cái, hết thì trả về false
    }) {
      LTTran.mang = !!(mang || chung); // đang đấu cùng người thật thì menu MIS chỉ cho Tự đánh
      const st = LT.taoTran(...(toi ? [b, a] : [a, b]), kieu, troi),
        rn = hat === null ? Math.random : TheGioi.ngau(hat),
        ta = toi,
        dich = 1 - toi,
        con = [null, null],
        xem = st.ben.map((x) => x.doi.map((c) => ({ hp: c.hp, tt: c.tt }))),
        ra = st.ben.map((x) => new Set([x.i]));
      await sd.dung(nen);
      Nhac.nen(nhac);
      const cx = (x) => (x === ta ? CHO[0] : CHO[1]),
        cua = (x) => LT.dang(st, x),
        i = st.ben.map((x) => x.i);
      const tam = (x) => V(cx(x).x, (con[x]?.cao || 1) * 0.55, cx(x).z);
      async function vaoSan(x, k, nhanhVao = false) {
        const o = st.ben[x].doi[k],
          l = LT.L(o.l),
          cu = con[x];
        i[x] = k;
        ra[x].add(k);
        if (cu) {
          cu.bo();
          con[x] = null;
        }
        const m = await MoHinh.tao(l.mo, { cao: o.to ? Math.min(4.6, 3 + l.cao * 0.8) : Math.min(2.5, l.cao * 1.25), mau: SAC(o) });
        con[x] = m;
        m.g.position.set(cx(x).x, 0, cx(x).z);
        m.g.rotation.y = cx(x).h;
        sd.canh.add(m.g);
        the();
        if (!nhanhVao) {
          m.g.scale.setScalar(0.01);
          Nhac.phat("thoat");
          sd.no(V(cx(x).x, 0.6, cx(x).z), { mau: [0xffffff, 0xffe28a], n: 24, toc: 3 });
          await sd.tung((k) => m.g.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(k * 3.14) * 0.25))), 0.35);
          if (o.s !== undefined) {
            sd.sang(tam(x));
            Nhac.phat("tien");
          }
        }
      }
      const veTroi = (k) => {
        troiSan.dat(k);
        $("d-troi").hidden = !k;
        if (!k) return;
        $("d-troi").textContent = LT.TROI[k].ten;
        $("d-troi").style.setProperty("--h", LT.TROI[k].mau);
      };
      const ghi = (chu) => {
        $("d-chu").textContent = chu;
      };
      function the() {
        for (const x of [0, 1]) {
          const h = $(x === ta ? "d-ta" : "d-dich"),
            o = st.ben[x].doi[i[x]],
            l = LT.L(o.l),
            v = xem[x][i[x]];
          h.innerHTML = `<div><b>${an(l.ten)}${o.s !== undefined ? " ✦" : ""}</b><span>Cấp ${o.c}</span></div>${vach(v.hp, o.max)}<div class="duoi">${l.he.map(chip).join("")}${v.tt ? `<span class="he tt-${v.tt}">${LT.TT[v.tt]}</span>` : ""}<small>${x === ta ? `${v.hp}/${o.max}` : ""}</small></div>${st.ben[x].doi.length > 1 ? `<p>${st.ben[x].doi.map((c, k) => `<i class="${xem[x][k].hp > 0 ? "" : "nga"}"></i>`).join("")}</p>` : ""}${o.to && chung ? `<small class="cung">${chung.ke()}</small>` : ""}`;
        }
      }
      function so(x, chu, lop = "") {
        const d = document.createElement("div"),
          t = tam(x);
        t.y += (con[x]?.cao || 1) * 0.5;
        const [l, m] = sd.man(t);
        d.className = "d-so " + lop;
        d.textContent = chu;
        d.style.left = l + (Math.random() - 0.5) * 30 + "px";
        d.style.top = m + "px";
        $("dau-truong").append(d);
        setTimeout(() => d.remove(), 1100);
      }
      const dong = (x, t) =>
        new Promise((xong) => {
          const m = con[x];
          if (!m) return xong();
          const d = m.choi(t, {
            lap: false,
            toc: 1.25,
            xong: () => {
              m.choi("dung");
              xong();
            },
          });
          if (!d) xong();
        });
      async function dien(e) {
        const o = e.b === undefined ? null : st.ben[e.b].doi[i[e.b]],
          ten1 = o && LT.L(o.l).ten,
          ai = o && (e.b === ta ? ten1 : kieu === "hoang" ? `${ten1} hoang` : kieu === "khonglo" ? ten : `${ten1} của ${ten}`),
          v = o && xem[e.b][i[e.b]],
          m = o && con[e.b];
        if (e.k === "chieu") {
          const c = LT.C(e.ch),
            d = 1 - e.b,
            minh = !c.luc && !c.hq.dich && !c.hq.tt;
          ghi(`${ai} dùng ${c.ten}!`);
          const to = c.luc ? 0.6 + c.luc / 130 : 0.8;
          nhin(e.b);
          await cho(0.28);
          if (dai.co(e.ch)) {
            const b = $("d-dai");
            b.innerHTML = `<img src="${anh(o.l)}" alt=""><b>${an(c.ten)}</b>`;
            b.style.setProperty("--h", mauHe(c.he));
            b.classList.remove("chay");
            void b.offsetWidth;
            b.classList.add("chay");
            dong(e.b, "vui");
            await sd.sang(tam(e.b), c.he === "thuong" ? "sang" : c.he);
            if (!dang) return;
            sd.nhin({ x: 0, y: 1.1, z: 0, xa: 10.5 + to_() * 1.8, goc: 0.5 });
            dong(e.b, "danh2");
            await dai.dien(e.ch, { m, d: con[d] }, tam(e.b), [tam(d)]);
          } else if (minh) {
            dong(e.b, "vui");
            Nhac.phat(c.hq.hoi ? "hoi" : "tang");
            await sd.sang(tam(e.b), c.he === "thuong" ? "sang" : c.he);
          } else if (SanDau.HE[c.he][2] === "lao" && c.luc) {
            const p = cx(e.b),
              q = cx(d),
              dx = q.x - p.x,
              dz = q.z - p.z;
            dong(e.b, "danh");
            await sd.tung((k) => {
              m.g.position.set(p.x + dx * 0.66 * k, Math.sin(k * 3.14) * 0.5, p.z + dz * 0.66 * k);
            }, 0.24);
            sd.chieu(c.he, tam(e.b), tam(d), to);
            sd.tung((k) => {
              m.g.position.set(p.x + dx * 0.66 * (1 - k), 0, p.z + dz * 0.66 * (1 - k));
            }, 0.35);
            await cho(0.08);
          } else {
            dong(e.b, to > 1.2 ? "danh2" : "danh");
            await cho(0.22);
            await sd.chieu(c.he, tam(e.b), tam(d), to);
          }
        } else if (e.k === "mat") {
          v.hp = e.hp;
          the();
          so(e.b, "-" + e.mat, e.b === ta ? "do" : e.heSo > 1 ? "to" : "");
          Nhac.phat(e.tt ? "doc" : e.heSo > 1 || e.chi ? "manh" : "trung");
          if (e.hp > 0) dong(e.b, "dau");
          sd.rung(e.heSo > 1 || e.chi ? 0.28 : 0.1);
          if (e.vat) ghi(e.vat === "gai" ? `${ai} bị Vỏ Gai đâm.` : `${ai} mất máu vì Ngọc Liều.`);
          else if (e.troi) ghi(`${ai} mất máu vì ${LT.TROI[e.troi].ten}.`);
          else if (e.tt) {
            ghi(`${ai} mất máu vì ${LT.TT[e.tt]}.`);
            sd.no(tam(e.b), { mau: e.tt === "bong" ? [0xff7a1f, 0xffd23f] : [0xb35cff], n: 12, toc: 1.4 });
          } else if (e.lan === 0 && e.heSo !== 1) {
            ghi(
              e.heSo === 0 ? "Không ăn thua gì." : e.heSo > 1 ? "Khắc hệ, đòn đánh rất mạnh!" : "Hệ này chịu đòn tốt, đánh không mạnh lắm.",
            );
          }
          if (e.chi) bao("Chí mạng!", "vui");
          await cho(e.lan ? 0.2 : 0.5);
        } else if (e.k === "nga") {
          ghi(`${ai} đã gục.`);
          Nhac.phat("nga");
          m.choi("chet", { lap: false });
          await cho(0.7);
          sd.no(tam(e.b), { mau: [0xffffff, 0xd9e6ff], n: 26, toc: 2, roi: -1 });
          await sd.tung((k) => {
            m.g.scale.setScalar(Math.max(0.01, 1 - k));
          }, 0.3);
          m.g.visible = false;
        } else if (e.k === "hoi" || e.k === "thuoc") {
          const k = e.i ?? i[e.b],
            w = xem[e.b][k];
          const them = e.hp - w.hp;
          w.hp = e.hp;
          if (e.k === "thuoc") {
            w.tt = null;
            ghi(`${e.b === ta ? "Bạn" : ten} dùng Thuốc Tiên.`);
          }
          the();
          if (k === i[e.b]) {
            so(e.b, "+" + Math.max(0, them), "xanh");
            Nhac.phat("hoi");
            await sd.sang(tam(e.b), "co");
          }
          await cho(0.2);
        } else if (e.k === "vat") {
          const n = LT.VAT[e.g][0];
          ghi(e.g === "khan" ? `${ai} trụ lại được nhờ ${n}!` : `${ai} dùng ${n}!`);
          so(e.b, n);
          Nhac.phat("tang");
          await cho(0.6);
        } else if (e.k === "dac") {
          const [n] = LT.DAC[e.d];
          ghi(
            e.d === "khoe"
              ? `${ai} trụ lại được nhờ ${n}!`
              : ["bay", "hutnuoc", "hutdien"].includes(e.d)
                ? `${n}: ${ai} không hề hấn gì!`
                : `Đặc tính ${n} của ${ai}!`,
          );
          so(e.b, n);
          Nhac.phat("tang");
          await cho(0.55);
        } else if (e.k === "bac") {
          const len = e.n > 0;
          if (!e.n) {
            ghi(`${LT.CS[e.cs]} của ${ai} không đổi được nữa.`);
            await cho(0.35);
            return;
          }
          ghi(`${LT.CS[e.cs]} của ${ai} ${len ? "tăng" : "giảm"}${Math.abs(e.n) > 1 ? " mạnh" : ""}.`);
          so(e.b, `${LT.CS[e.cs]} ${len ? "▲" : "▼"}`, len ? "xanh" : "do");
          Nhac.phat(len ? "tang" : "giam");
          await cho(0.5);
        } else if (e.k === "troi") {
          veTroi(e.t);
          ghi(e.t ? `${LT.TROI[e.t].ten} kéo tới!` : "Trời quang trở lại.");
          Nhac.phat(e.t ? "tang" : "giam");
          await cho(0.8);
        } else if (e.k === "gian") {
          ghi(`${ai} nổi giận!`);
          Nhac.phat("manh");
          dong(e.b, "vui");
          sd.rung(0.4);
          sd.no(tam(e.b), { mau: [0xff3a1f, 0xffb03a], n: 40, toc: 4 });
          await cho(0.9);
        } else if (e.k === "tt") {
          v.tt = e.tt;
          the();
          ghi(`${ai} bị ${LT.TT[e.tt]}!`);
          so(e.b, LT.TT[e.tt], "do");
          await cho(0.55);
        } else if (e.k === "ket") {
          ghi(`${ai} đang ${LT.TT[e.tt]}, không ra đòn được.`);
          so(e.b, LT.TT[e.tt], "do");
          if (e.tt === "te") Nhac.phat("dien");
          await cho(0.7);
        } else if (e.k === "khoi") {
          v.tt = null;
          the();
          ghi(`${ai} đã tỉnh lại.`);
          await cho(0.45);
        } else if (e.k === "truot") {
          ghi("Trượt rồi!");
          so(1 - e.b, "Trượt");
          Nhac.phat("truot");
          await cho(0.5);
        } else if (e.k === "vohieu") {
          ghi("Không có tác dụng.");
          await cho(0.5);
        } else if (e.k === "doi") {
          const l = LT.L(st.ben[e.b].doi[e.i].l);
          ghi(e.b === ta ? `${l.ten}, xông lên!` : `${ten} tung ra ${l.ten}!`);
          await vaoSan(e.b, e.i);
          await cho(0.3);
        } else if (e.k === "chay") {
          ghi(e.duoc ? "Bạn đã chạy thoát." : "Đang đấu với người, không chạy được.");
          if (e.duoc) Nhac.phat("thoat");
          await cho(0.6);
        } else if (e.k === "bong") await nemBong(e);
      }
      async function nemBong(e) {
        const p = cx(e.b),
          q = cx(1 - e.b),
          m = con[1 - e.b],
          g = new T.Group(),
          mau = new T.MeshLambertMaterial({
            color: MAUNGOC[e.l],
            emissive: new T.Color(MAUNGOC[e.l]).multiplyScalar(0.35),
            flatShading: true,
          }),
          vang = new T.MeshLambertMaterial({ color: 0xffc83d, emissive: 0x6a4500 });
        g.add(
          new T.Mesh(new T.OctahedronGeometry(0.27).scale(0.85, 1.15, 0.85), mau),
          new T.Mesh(new T.TorusGeometry(0.3, 0.035, 8, 26).rotateX(1.1), vang),
        );
        sd.canh.add(g);
        ghi(`Bạn ném ${LT.NGOC[e.l][0]}…`);
        Nhac.phat("nem");
        nhin(1 - e.b);
        await sd.tung((k) => {
          g.position.set(p.x + (q.x - p.x) * k, 0.8 + Math.sin(k * 3.14) * 1.8, p.z + (q.z - p.z) * k);
          g.rotation.x = k * 14;
        }, 0.55);
        sd.no(tam(1 - e.b), { mau: [0xffffff, MAUNGOC[e.l]], n: 26 });
        Nhac.phat("thoat");
        await sd.tung((k) => {
          m.g.scale.setScalar(Math.max(0.01, 1 - k));
          m.g.position.y = k * 0.8;
        }, 0.3);
        await sd.tung((k) => {
          g.position.y = 0.8 + (0.24 - 0.8) * k * k;
          g.rotation.x *= 0.8;
        }, 0.3);
        g.rotation.set(0, 0, 0);
        for (let j = 0; j < Math.min(3, e.lac); j++) {
          Nhac.phat("lac");
          await sd.tung((k) => {
            g.rotation.z = Math.sin(k * 6.3) * 0.5;
          }, 0.45);
          await cho(0.22);
        }
        if (e.duoc) {
          Nhac.phat("batDuoc");
          sd.no(g.position, { mau: [0xffe14a, 0xffffff], n: 40, toc: 3.4 });
          sd.vongNo(g.position, 0xffe14a, 2);
          ghi(`Đã bắt được ${LT.L(st.bat.l).ten}!`);
          await cho(1.1);
          g.removeFromParent();
        } else {
          g.removeFromParent();
          sd.no(V(q.x, 0.6, q.z), { mau: [0xffffff, 0xff8a7a], n: 24 });
          await sd.tung((k) => {
            m.g.scale.setScalar(k || 0.01);
            m.g.position.y = 0;
          }, 0.25);
          ghi(["Nó thoát ra ngay.", "Suýt nữa thì được!", "Tiếc quá, chỉ một chút nữa thôi!", "Trời ơi, sát nút!"][e.lac]);
          await cho(0.7);
        }
      }
      const to_ = () => Math.max(0, con[0]?.cao || 0, con[1]?.cao || 0) - 1.2; // con càng to, máy quay càng lùi
      function nhin(x) {
        sd.nhin({ x: cx(x).x * 0.18, xa: 9.2 + to_() * 1.8, goc: x === ta ? 0.42 : 0.62 });
      }
      const nghi = () => {
        const doc = innerWidth < innerHeight,
          ds = [0, 1].flatMap((x) => {
            const r = (con[x]?.cao || 1.2) * 0.62,
              c = cx(x);
            return [
              [-r, 0, 0],
              [r, 0, 0],
              [0, 0, -r],
              [0, 0, r],
              [0, r * 2, 0],
            ].map(([a, y, b]) => ({ x: c.x + a, y, z: c.z + b }));
          });
        sd.nhinDu({ x: 0, y: 0.75 + to_() * 0.25, z: 0, xa: 9.4, cao: 2.7, goc: 0.56 }, ds, {
          tren: innerHeight < 440 ? 56 : 128,
          duoi: (doc ? 235 : innerHeight < 440 ? 135 : 200) + 6,
          ngang: doc ? 60 : innerWidth * 0.17,
        });
      };
      sd.doiMan = nghi;

      // ---------- Chọn lệnh ----------
      let traLenh = null;
      const lenhMau = () => {
        const o = cua(ta),
          d = cua(dich),
          nut = $("d-nut");
        nut.innerHTML = "";
        nut.hidden = false;
        o.ch.forEach((id, k) => {
          const c = LT.C(id),
            hs = c.luc ? LT.matMau(o, d, id).k : 1,
            tr = LT.TROI[st.troi],
            gio = !c.luc || !tr ? "" : c.he === tr.manh ? " ▲" : c.he === tr.yeu ? " ▼" : "",
            nghiL = o.nghi[id] > 0 ? o.nghi[id] : 0,
            b2 = document.createElement("button");
          b2.type = "button";
          b2.className = "chieu";
          b2.style.setProperty("--h", mauHe(c.he));
          b2.disabled = !!nghiL;
          b2.innerHTML = `${BT(c.he)}<span><b>${an(c.ten)}</b><small>${nghiL ? `Chờ ${nghiL} lượt` : c.luc ? `Lực ${c.luc}${gio}${hs > 1 ? " · Khắc" : !hs ? " · Vô hiệu" : hs < 1 ? " · Yếu" : ""}` : moTa(c)}</small></span>`;
          if (hs > 1) b2.classList.add("khac");
          b2.onclick = () => traLenh?.({ k: "chieu", i: k });
          nut.append(b2);
        });
        const phu = (ma, chu, lam) => {
          const b2 = document.createElement("button");
          b2.type = "button";
          b2.className = "viec";
          b2.innerHTML = `${BT(ma)}<span>${chu}</span>`;
          b2.onclick = lam;
          nut.append(b2);
        };
        if (kieu === "hoang") phu("tui", "Bắt / Túi", moTui);
        else if (kieu === "nguoi") phu("thuoc", `Thuốc ×${tui.con("thuoc")}`, () => tui.dung("thuoc") && traLenh?.({ k: "thuoc" }));
        phu("doi", "Đổi", async () => {
          const k = await chonCon(false);
          if (k >= 0) traLenh?.({ k: "doi", i: k });
        });
        phu("thoat", kieu === "hoang" ? "Chạy" : "Xin thua", () => traLenh?.(kieu === "hoang" ? { k: "chay" } : { k: "thua" }));
        const v = nut.querySelectorAll(".viec");
        for (const b2 of v) b2.style.gridColumn = `span ${12 / v.length}`;
      };
      function moTui() {
        NhapVai.bang("Túi đồ", (h) => {
          h.innerHTML = `<p class="ghi-chu">Dùng cái nào mất cái đó, hết thì mua ở Cửa Hàng. Bắt dễ hơn khi nó yếu máu, đang ngủ, tê hay đóng băng.</p><div class="luoi"></div>`;
          const o = h.lastChild;
          const nut = (ma, mau, ten1, mo, l, k = l.l || l.k) => {
            const b1 = document.createElement("button");
            b1.type = "button";
            b1.className = "o";
            b1.style.setProperty("--mau", mau);
            b1.innerHTML = `${ma}<span>${ten1} ×${tui.con(k)}</span><small>${mo}</small>`;
            b1.disabled = !tui.con(k);
            b1.onclick = () => {
              if (!tui.dung(k)) return;
              NhapVai.dongBang();
              traLenh?.(l);
            };
            o.append(b1);
          };
          for (const k in LT.NGOC)
            nut(
              `<i class="ngoc" style="--b:#${MAUNGOC[k].toString(16)}"></i>`,
              "",
              LT.NGOC[k][0],
              { go: "Dễ trượt", bac: "Gấp 2", vang: "Gấp 4", than: "Luôn trúng" }[k],
              { k: "bong", l: k },
            );
          nut(BT("thuoc"), "#38b53d", "Thuốc Tiên", "Đầy máu, hết bệnh", { k: "thuoc" });
        });
      }
      const chonCon = (buoc) =>
        new Promise((xong) => {
          let k = -1;
          const con1 = () => st.ben[ta].doi.map((c, j) => [c, j]);
          NhapVai.bang(
            buoc ? "Chọn linh thú ra trận" : "Đổi linh thú",
            (h) => {
              h.innerHTML = `<div class="luoi" style="--o:118px"></div>`;
              for (const [c, j] of con1()) {
                const b1 = document.createElement("button");
                b1.type = "button";
                b1.className = "o";
                b1.disabled = c.hp <= 0 || (!buoc && j === st.ben[ta].i);
                b1.innerHTML = `<img src="${anh(c.l)}" alt=""><span>${an(LT.L(c.l).ten)} · ${c.c}</span>${vach(c.hp, c.max)}<small>${c.hp > 0 ? `${c.hp}/${c.max}` : "Đã gục"}</small>`;
                b1.onclick = () => {
                  k = j;
                  NhapVai.dongBang();
                };
                h.firstChild.append(b1);
              }
            },
            {
              dong: () => {
                if (k < 0 && buoc) k = LT.mayThay(st, ta);
                xong(k);
              },
            },
          );
        });
      const moTa = (c) =>
        c.hq.troi
          ? `Gọi ${LT.TROI[c.hq.troi].ten}`
          : c.hq.hoi
            ? "Hồi máu"
            : c.hq.tt
              ? `Gây ${LT.TT[c.hq.tt[0]]}`
              : c.hq.ta
                ? "Tăng " + c.hq.ta.map(([k]) => LT.CS[k]).join(", ")
                : "Giảm " + c.hq.dich.map(([k]) => LT.CS[k]).join(", ");
      async function chonLenh() {
        if (!tuDong) {
          ghi(`${LT.L(cua(ta).l).ten} sẽ làm gì?`);
          nghi();
        }
        const l = await new Promise((r) => {
          let hen = 0;
          traLenh = (x) => {
            clearTimeout(hen);
            NhapVai.dongBang();
            r(x);
          };
          dang.tuNut = () => {
            if (tuDong) traLenh?.(LT.mayChon(st, ta, 1, Math.random));
          };
          lenhMau();
          if (tuDong) dang.tuNut();
          else if (mang) hen = setTimeout(() => traLenh?.(LT.mayChon(st, ta, 0.6, Math.random)), 45000);
        });
        traLenh = null;
        $("d-nut").hidden = true;
        dang.tuNut = null;
        return l;
      }

      // Sát thương của bạn cùng đánh: chỉ trừ vào lúc đang chọn lệnh hoặc đầu lượt, để không chen vào đoạn đang diễn.
      function nhanGop() {
        if (!chung?.hang.length) return;
        for (const g of chung.hang.splice(0)) {
          const m = LT.gop(st, dich, g.m);
          if (m) so(dich, `${g.ten} -${m}`, "ban");
        }
        xem[dich][i[dich]].hp = cua(dich).hp;
        the();
        if (st.thang !== null) traLenh?.({ k: "het" });
      }

      // ---------- Diễn biến ----------
      dang = {
        buoc(dt) {
          dt *= nhanh;
          sd.buoc(dt);
          troiSan.buoc(dt);
          for (const m of con) m?.buoc(dt);
        },
        ve: sd.ve,
        tuNut: null,
        don() {
          for (const m of con) m?.bo();
        },
      };
      document.body.classList.add("dang-dau");
      $("dau-truong").hidden = false;
      $("d-nut").hidden = true;
      $("d-ta").innerHTML = $("d-dich").innerHTML = "";
      ghi("");
      veTroi(troi);
      sd.nhinNgay({ x: 1.2, y: 0.9, z: -0.8, xa: 6.5, cao: 1.6, goc: 0.2 });
      await Promise.all([vaoSan(dich, i[dich], true), vaoSan(ta, i[ta], true)]);
      con[ta].g.visible = false;
      await cho(0.05);
      $("nv-man").classList.remove("toi");
      con[dich].choi("vui", { lap: false, xong: () => con[dich]?.choi("dung") });
      Nhac.phat(kieu === "hoang" ? "mo" : "tang");
      ghi(
        kieu === "hoang"
          ? `${LT.L(cua(dich).l).ten} hoang xuất hiện!${cua(dich).s !== undefined ? " Nó có màu hiếm!" : ""}`
          : kieu === "khonglo"
            ? `${ten} xuất hiện!`
            : `${ten} muốn so tài!`,
      );
      await cho(0.9);
      nghi();
      con[ta].g.visible = true;
      await vaoSan(ta, i[ta]);
      await cho(0.25);
      let mat = false;
      try {
        while ((nhanGop(), st.thang === null)) {
          if (chung) chung.bao = nhanGop;
          const l = await chonLenh();
          if (chung) chung.bao = null;
          if (l.k === "het") break;
          if (l.k === "thua") {
            mang?.gui({ k: "thua" });
            st.thang = dich;
            break;
          }
          let d;
          if (mang) {
            mang.gui({ k: "lenh", l });
            ghi("Chờ đối thủ ra lệnh…");
            d = await mang.cho("lenh");
            if (!d || d.k === "thua") {
              mat = true;
              st.thang = ta;
              break;
            }
            d = d.l;
          } else d = LT.mayChon(st, dich, kho, rn);
          const mauTruoc = cua(dich).hp,
            sk = toi ? LT.luot(st, d, l, rn) : LT.luot(st, l, d, rn);
          chung?.gui(mauTruoc - cua(dich).hp);
          for (const e of sk) await dien(e);
          st.ben.forEach((x, j) =>
            x.doi.forEach((c, k) => {
              xem[j][k] = { hp: c.hp, tt: c.tt };
            }),
          );
          the();
          if (st.thang !== null) break;
          const chon = [null, null];
          if (st.thay[ta]) {
            chon[ta] = tuDong ? LT.mayThay(st, ta) : await chonCon(true);
            mang?.gui({ k: "thay", i: chon[ta] });
          }
          if (st.thay[dich]) {
            if (mang) {
              const t = await mang.cho("thay");
              if (!t || t.k === "thua") {
                mat = true;
                st.thang = ta;
                break;
              }
              chon[dich] = t.i;
            } else chon[dich] = LT.mayThay(st, dich);
          }
          for (const x of [0, 1])
            if (st.thay[x]) {
              const e = LT.thay(st, x, chon[x]) || LT.thay(st, x, LT.mayThay(st, x));
              if (e) await dien(e);
            }
        }
        const thang = st.thang === ta;
        if (mat) {
          ghi("Đối thủ đã bỏ cuộc.");
          await cho(0.8);
        }
        if (st.thang !== -1) {
          if (thang) con[ta]?.choi("vui");
          Nhac.nen("");
          Nhac.phat(thang ? "thang" : "thua");
          if (thang && chung && con[dich]?.g.visible) con[dich].choi("chet", { lap: false });
          if (!st.bat) ghi(thang ? (kieu === "hoang" ? "Bạn đã thắng!" : `Bạn đã hạ ${ten}!`) : "Cả đội đã kiệt sức…");
          nhin(ta);
          await cho(1.5);
        }
      } finally {
        traLenh = null;
      }
      return { thang: st.thang === ta, chay: st.thang === -1, bat: st.bat, doi: st.ben[ta].doi, ra: [...ra[ta]], dich: st.ben[dich].doi };
    }
    // Cảnh tiến hoá: con cũ sáng lên, đổi thành con mới.
    async function tienHoa(tu, den, s) {
      const o = { l: tu, s },
        m1 = await MoHinh.tao(LT.L(tu).mo, { cao: Math.min(2.2, LT.L(tu).cao * 1.2), mau: SAC(o) }),
        m2 = await MoHinh.tao(LT.L(den).mo, { cao: Math.min(2.5, LT.L(den).cao * 1.2), mau: SAC({ l: den, s }) });
      if (!sd.canh.background) await sd.dung("co");
      dang = {
        buoc(dt) {
          sd.buoc(dt);
          m1.buoc(dt);
          m2.buoc(dt);
        },
        ve: sd.ve,
      };
      document.body.classList.add("dang-dau");
      $("dau-truong").hidden = false;
      $("d-nut").hidden = true;
      $("d-ta").innerHTML = $("d-dich").innerHTML = "";
      $("d-chu").textContent = `${LT.L(tu).ten} đang tiến hoá…`;
      $("nv-man").classList.remove("toi");
      m1.g.rotation.y = m2.g.rotation.y = 0.5;
      sd.canh.add(m1.g);
      sd.nhinNgay({ x: 0, y: 1, z: 0, xa: 8, cao: 2, goc: 0.5 });
      await cho(0.7);
      Nhac.phat("hoa");
      const tamO = V(0, 0.9, 0);
      await sd.tung((k) => {
        m1.g.scale.setScalar(1 + Math.sin(k * 50) * 0.12 * k);
        sd.no(tamO, { mau: [0xffffff, 0xfff2a8], n: 2, toc: 2 + k * 3, co: 0.5 });
      }, 1.4);
      m1.g.removeFromParent();
      sd.canh.add(m2.g);
      sd.no(tamO, { mau: [0xffffff, 0xffe14a], n: 60, toc: 5 });
      sd.vongNo(tamO, 0xffffff, 4);
      m2.choi("vui", { lap: false, xong: () => m2.choi("dung") });
      Nhac.phat("len");
      $("d-chu").textContent = `Đã thành ${LT.L(den).ten}!`;
      await cho(1.8);
      m1.bo();
      m2.bo();
    }
    function dong() {
      LTTran.mang = false;
      dang?.don?.();
      dai.xoa();
      $("d-dai").classList.remove("chay");
      troiSan.dat("");
      dang = null;
      $("dau-truong").hidden = true;
      document.body.classList.remove("dang-dau");
    }
    const veToc = () => {
      $("d-toc").classList.toggle("bat", nhanh > 1);
      $("d-auto").classList.toggle("bat", tuDong);
    };
    $("d-toc").onclick = () => {
      nhanh = nhanh > 1 ? 1 : 2.2;
      try {
        localStorage.setItem("lt-nhanh", nhanh);
      } catch {
        /* bỏ qua */
      }
      veToc();
    };
    $("d-auto").onclick = () => {
      tuDong = !tuDong;
      veToc();
      dang?.tuNut?.();
    };
    veToc();
    return {
      dau,
      tienHoa,
      dong,
      get dang() {
        return dang;
      },
      sd,
    };
  }
  return { tao, anh, chip, vach, mauHe, SAC, MAUNGOC };
})();
