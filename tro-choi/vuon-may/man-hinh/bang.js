// Khu Vườn: bảng.

const canDo = (c) =>
    `<div class="can">${c.map(([k, n]) => `<span class="${(v.kho[k] || 0) >= n ? "" : "thieu"}">${V.mon(k)}${v.kho[k] || 0}/${n}</span>`).join("")}</div>`,
  dong = (h, hinh, chu, nut, f, tat) => {
    const x = document.createElement("div");
    x.className = "dong";
    x.innerHTML = `${hinh}<div>${chu}</div>`;
    if (nut) {
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = nut;
      b.disabled = !!tat;
      b.onclick = f;
      x.append(b);
    }
    h.append(x);
    return x;
  };
const timThan = (ai) => "♥".repeat(VM.mucThan(v, ai)) + "♡".repeat(D.THAN.length - VM.mucThan(v, ai));
const cachLay = (k) => (co(D.CAY, k) ? `trồng, ${lauChu(D.CAY[k][1])}` : `làm ở ${D.MAY[D.MON[k][6]][0]}`);
function moMay(i) {
  bang(D.MAY[v.tang[i].m][0], (h, _, lai) => {
    const g = v.tang[i],
      t = gio();
    h.innerHTML = `<div class="cho-lam">${Array.from({ length: VM.soCho(g) }, (_, x) => (g.h[x] ? `<div>${V.mon(g.h[x].k)}${t >= g.h[x].xong ? "Xong" : lauChu(g.h[x].xong - t)}</div>` : "<div>Trống</div>")).join("")}</div>`;
    if (g.h.some((x) => t >= x.xong))
      dong(h, "", "<b>Có món đã xong</b>", "Lấy ra", () => {
        mung(VM.lay(v, i, gio()));
        Nhac.phat("hoi");
        doi();
        veHet();
        lai();
      });
    for (const [k, [ten, c, lau]] of Object.entries(D.MAY[g.m][3])) {
      const c2 = Object.entries(c);
      dong(
        h,
        V.mon(k),
        `<b>${ten}</b><small>${lauChu(lau)} · bán ${VM.gia(k)} vàng · có ${v.kho[k] || 0}</small>${canDo(c2)}`,
        "Làm",
        () => {
          if (VM.lam(v, i, k, gio())) {
            Nhac.phat("lua");
            doi();
            veHet();
            lai(true);
          }
        },
        !VM.du(v, c) || g.h.length >= VM.soCho(g),
      );
    }
  });
}
function moTang(i) {
  bang(
    `Tầng ${i + 1}`,
    (h, the, lai) => {
      const g = v.tang[i];
      if (the === "chau") {
        h.innerHTML =
          '<p class="ghi-chu">Chọn chậu cho cả tầng. Cây đang trồng vẫn giữ nguyên.</p><div class="luoi" style="--o:132px"></div>';
        for (const c in D.CHAU) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.setAttribute(
            "aria-pressed",
            g.o.every((o) => o.c === c),
          );
          b.innerHTML = `<svg viewBox="-28 -20 56 48">${V.chau(c)}</svg><b>${D.CHAU[c][0]}</b><small>${D.CHAU[c][1]}</small>`;
          nutMo(b, "chau", c, D.CHAU[c][0], () => {
            VM.doiChau(v, i, c);
            Nhac.phat("mo");
            doi();
            veVuon();
            lai(true);
          });
          h.lastChild.append(b);
        }
        const s = VM.giaSao(g);
        h.prepend(
          dong(
            h,
            s ? V.svg(`<g transform="translate(32 36) scale(2)">${V.bo(s.bo)}</g>`) : "",
            `<b>Sao chậu <span class="sao-chau">${"★".repeat(g.s)}${"☆".repeat(D.GIA_SAO.length - g.s)}</span></b><small>Mỗi sao: cây nhanh hơn 2%, vàng và điểm khi hái +5%.${s ? ` Cần ${soVang(s.vang)} vàng và ${D.BO[s.bo][0]} ${v.bo[s.bo]}/${s.n}.` : " Đã đủ năm sao."}</small>`,
            s ? "Lên sao" : "",
            () => {
              if (!VM.lenSao(v, i)) return;
              Nhac.phat("batDuoc");
              bao(`Tầng ${i + 1} lên ${g.s} sao`, "vui");
              doi();
              veVuon();
              lai(true);
            },
            !s || v.vang < s.vang || v.bo[s.bo] < s.n,
          ),
        );
      } else if (the === "do") {
        h.innerHTML = '<p class="ghi-chu">Mỗi tầng bày hai món. Tác dụng tính cho cả tầng, hai món cộng dồn.</p>';
        g.d.forEach((dang, j) => {
          const n = document.createElement("div");
          n.className = "nhom";
          n.innerHTML = `<b>Chỗ ${j + 1}</b><div class="luoi" style="--o:132px"></div>`;
          for (const k in D.DO) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "o";
            b.setAttribute("aria-pressed", k === dang);
            b.innerHTML = `${V.doBay(k)}<b>${D.DO[k][0]}</b><small>${D.DO[k][1]}</small>`;
            nutMo(b, "do", k, D.DO[k][0], () => {
              VM.doiDo(v, i, j, k);
              Nhac.phat("mo");
              doi();
              veVuon();
              lai(true);
            });
            n.lastChild.append(b);
          }
          h.append(n);
        });
      } else {
        h.innerHTML =
          '<p class="ghi-chu">Chọn xưởng đặt trên tầng này. Xưởng đang làm dở thì chờ xong mới đổi được.</p><div class="luoi" style="--o:132px"></div>';
        for (const m in D.MAY) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.setAttribute("aria-pressed", g.m === m);
          b.innerHTML = `${V.may(m)}<b>${D.MAY[m][0]}</b><small>${Object.values(D.MAY[m][3])
            .map((x) => x[0])
            .join(", ")}</small>`;
          nutMo(b, "may", m, D.MAY[m][0], () => {
            if (VM.doiMay(v, i, m)) {
              Nhac.phat("mo");
              doi();
              veVuon();
            } else if (g.m !== m) bao("Lấy hết món trong xưởng ra trước đã.");
            lai(true);
          });
          h.lastChild.append(b);
        }
        const c = D.GIA_XUONG[g.x];
        h.prepend(
          dong(
            h,
            V.may(g.m),
            `<b>Xưởng cấp ${g.x + 1}/${D.GIA_XUONG.length + 1}</b><small>Nhận ${VM.soCho(g)} món một lượt. Mỗi cấp thêm 1 chỗ và nhanh hơn 8%.</small>`,
            c ? `${V.vang}${soVang(c)}` : "",
            () => {
              if (!VM.nangXuong(v, i)) return;
              Nhac.phat("batDuoc");
              bao(`Xưởng tầng ${i + 1} lên cấp ${g.x + 1}`, "vui");
              doi();
              lai(true);
            },
            v.vang < c,
          ),
        );
      }
    },
    {
      the: [
        ["chau", "Chậu"],
        ["may", "Xưởng"],
        ["do", "Đồ bày"],
      ],
    },
  );
}
function moDon(i) {
  bang(`Đơn của ${D.KHACH[v.don[i].ai]}`, (h) => {
    const d = v.don[i];
    h.innerHTML = "";
    for (const [k, n] of d.c)
      dong(h, V.mon(k), `<b>${VM.ten(k)}</b><small>Có ${v.kho[k] || 0}/${n} · ${cachLay(k)}</small>`, co(D.CAY, k) ? "Trồng" : "", () => {
        hat = k;
        veKhay();
        dongBang();
        $("khay").querySelector('[aria-pressed="true"]').scrollIntoView({ inline: "center", block: "nearest" });
      });
    dong(
      h,
      V.vang.replace("vang", "vang to"),
      `<b>Trả ${soVang(VM.traDon(v, d))} vàng</b><small>Độ thân ${timThan(d.ai)}</small>`,
      "Giao",
      () => {
        if (giao(i)) dongBang();
      },
      !d.c.every(([k, n]) => (v.kho[k] || 0) >= n),
    );
    const b = document.createElement("button");
    b.type = "button";
    b.className = "phu";
    b.textContent = "Từ chối, đợi khách khác";
    b.onclick = () => {
      VM.boDon(v, i, gio());
      doi();
      veSan();
      dongBang();
    };
    h.append(b);
  });
}
function moKhi() {
  bang("Khinh khí cầu", (h, _, lai) => {
    const k = v.khi;
    h.innerHTML = `<p class="ghi-chu">Chất đủ sáu thùng trước khi cất cánh (còn ${lauChu(k.het - gio())}) để nhận thêm <b>${soVang(k.v)} vàng</b>.</p>`;
    k.c.forEach((c, i) =>
      dong(
        h,
        V.mon(c[0]),
        `<b>${VM.ten(c[0])}</b><small>${c[2] ? "Đã chất lên" : `Có ${v.kho[c[0]] || 0}/${c[1]} · ${cachLay(c[0])}`}</small>`,
        c[2] ? "✓" : "Chất lên",
        () => {
          const r = VM.chat(v, i, gio());
          if (!r) return;
          Nhac.phat(r.bay ? "thang" : "tien");
          if (r.bay) {
            bao(`Khí cầu cất cánh! +${soVang(r.vang)} vàng`, "vui");
            tachBay($("khi"), "khi-bay");
            khiVe = gio() + 3;
            dongBang();
          }
          mung(r);
          doi();
          veSan();
          if (!r.bay) lai(true);
        },
        c[2] || (v.kho[c[0]] || 0) < c[1],
      ),
    );
  });
}
function veLai(h) {
  const ds = Object.keys(D.LAI);
  h.innerHTML = `<p class="ghi-chu">Đã có ${ds.filter((k) => v.st[k]).length}/${ds.length} loài. Trồng hai cây hợp nhau ở hai chậu liền kề, đợi hiện hoa sáng ở giữa rồi hái: có thể được hoa lai. Hụt sáu lần thì lần sau chắc chắn được.</p>`;
  for (const k of ds) {
    const [t, a, b] = D.LAI[k];
    dong(
      h,
      v.st[k] ? V.mon(k) : V.mon(k).replace("<svg", '<svg class="chua"'),
      `<b>${t}</b><small>Bán ${soVang(VM.gia(k))} vàng · đã thu ${v.st[k] || 0}</small><div class="can"><span>${V.mon(a)}${VM.ten(a)}</span><span>${V.mon(b)}${VM.ten(b)}</span></div>`,
      "Gieo xen",
      () => {
        const r = VM.xen(v, k, gio());
        if (!r) {
          const thieu = [a, b].find((x) => !VM.coMo(v, "cay", x));
          return thieu ? moHat(thieu) : bao("Cần một tầng còn ít nhất hai chậu trống.");
        }
        Nhac.phat("dat");
        bao(`Đã gieo ${r.n} chậu ở tầng ${r.i + 1}`, "vui");
        doi();
        veHet();
        dongBang();
        $("vuon").children[r.i].scrollIntoView({ block: "center" });
      },
    );
  }
}
function veKhachQuen(h, lai) {
  const co = Object.keys(D.LAI).some((k) => v.kho[k]);
  h.innerHTML =
    '<p class="ghi-chu">Giao đơn thì khách thân dần. Mỗi mức thân: trả thêm 5% vàng, tặng một hoa lai, kể một chuyện. Tặng khách hoa lai thì thân nhanh gấp đôi.</p>';
  D.KHACH.forEach((t, i) => {
    const m = VM.mucThan(v, i),
      toi = D.THAN[m];
    dong(
      h,
      V.khach(i),
      `<b>${t} <span class="tim">${timThan(i)}</span></b><small>${toi ? `Độ thân ${v.than[i]}/${toi}` : "Bạn thân của vườn"}</small>`,
      "Tặng hoa",
      () => {
        const r = VM.tangKhach(v, i);
        if (!r) return;
        Nhac.phat("tang");
        bao(`${t} nhận ${VM.ten(r.k)}`, "vui");
        mung(r);
        doi();
        lai(true);
      },
      !co,
    ).insertAdjacentHTML(
      "beforeend",
      D.CHUYEN[i]
        .slice(0, m)
        .map((c) => `<q>${c}</q>`)
        .join(""),
    );
  });
}
function moKho(dang = "kho") {
  bang(
    "Nhà kho",
    (h, the, lai) => {
      const het = [...Object.keys(D.CAY), ...Object.keys(D.MON), ...Object.keys(D.LAI)];
      if (the === "sap") veSap(h, lai);
      else if (the === "lai") veLai(h);
      else if (the === "khach") veKhachQuen(h, lai);
      else if (the === "kho") {
        const ds = het.filter((k) => v.kho[k]);
        h.innerHTML = ds.length
          ? '<p class="ghi-chu">Bấm một món để bán hoặc tặng bạn cùng phòng.</p><div class="luoi"></div>'
          : '<p class="ghi-chu">Kho đang trống. Hái quả là có ngay.</p>';
        for (const k of ds) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.innerHTML = `${V.mon(k)}<b>${VM.ten(k)}</b><i class="sl">${v.kho[k]}</i>`;
          b.onclick = () => moMon(k);
          h.lastChild.append(b);
        }
      } else {
        h.innerHTML = `<p class="ghi-chu">Đã gặp ${het.filter((k) => v.st[k]).length}/${het.length} món và ${v.boT.filter((n) => n).length}/${D.BO.length} loài bọ. Số trên hình bọ là số con còn giữ để lên sao chậu.</p><div class="luoi">${D.BO.map(([t], i) => `<div class="o${v.boT[i] ? "" : " chua"}">${V.svg(`<g transform="translate(32 36) scale(2)">${V.bo(i)}</g>`)}<b>${t}</b><i class="sl">${v.bo[i]}</i></div>`).join("")}${het.map((k) => `<div class="o${v.st[k] ? "" : " chua"}">${V.mon(k)}<b>${VM.ten(k)}</b><i class="sl">${v.st[k] || 0}</i></div>`).join("")}</div>`;
      }
    },
    {
      the: [
        ["kho", "Kho"],
        ["sap", "Gian hàng"],
        ["st", "Sưu tập"],
        ["lai", "Hoa lai"],
        ["khach", "Khách quen"],
      ],
      dang,
    },
  );
}
function moMon(k) {
  bang(VM.ten(k), (h, _, lai) => {
    const n = v.kho[k] || 0;
    h.innerHTML = "";
    if (!n) {
      moKho();
      return;
    }
    dong(h, V.mon(k), `<b>Có ${n}</b><small>Bán ${VM.gia(k)} vàng một món</small>`);
    const ban = (m) =>
      dong(h, "", `<b>Bán ${m === n ? "hết" : m}</b><small>+${soVang(VM.gia(k) * m)} vàng</small>`, "Bán", () => {
        VM.ban(v, k, m);
        Nhac.phat("tien");
        doi();
        veSan();
        lai();
      });
    ban(1);
    if (n > 5) ban(5);
    if (n > 1) ban(n);
    for (const [id, x] of phong.nguoi)
      dong(h, "", `<b>Tặng ${an(x.ten)}</b><small>Một món</small>`, "Tặng", () => {
        v.kho[k]--;
        if (!v.kho[k]) delete v.kho[k];
        phong.gui(id, { k: "q", m: k });
        bao(`Đã gửi ${VM.ten(k)} cho ${x.ten}`, "vui");
        doi();
        veSan();
        lai();
      });
  });
}
function moViec() {
  bang("Việc hôm nay", (h, _, lai) => {
    h.innerHTML = '<p class="ghi-chu">Sang ngày mới có việc mới.</p>';
    Object.entries(D.VIEC).forEach(([k, [t, n]], i) => {
      const c = Math.min(n, v.viec.dem[k] || 0),
        qua = v.viec.qua & (1 << i);
      dong(
        h,
        "",
        `<b>${t} ${n} lần</b><small>${c}/${n}</small>`,
        qua ? "✓" : "Nhận",
        () => {
          const r = VM.nhanViec(v, i);
          if (r) {
            Nhac.phat("tien");
            bao(`+${soVang(r.vang)} vàng`, "vui");
            mung(r);
            doi();
            lai(true);
          }
        },
        qua || c < n,
      );
    });
  });
}
function moCanh() {
  const ve = (h, the, lai) => {
    h.innerHTML = "";
    const mac = ["ao", "toc", "non", "lung", "tay"];
    if (the === "do") {
      h.innerHTML = '<div class="tu-do"><div class="soi"></div><button type="button" class="phu">Mặc ngẫu nhiên</button></div>';
      h.querySelector(".soi").innerHTML = V.nguoiVuon(v.canh);
      h.querySelector(".phu").onclick = () => {
        for (const k of mac) {
          const ds = D.CANH[k].ds.map((_, i) => i).filter((i) => VM.coMo(v, k, i));
          v.canh[k] = ds[Math.floor(Math.random() * ds.length)];
        }
        Nhac.phat("tang");
        doi();
        veVuon();
        lai(true);
      };
    }
    for (const k in D.CANH) {
      if (mac.includes(k) !== (the === "do")) continue;
      const d = document.createElement("div");
      d.className = "nhom";
      d.innerHTML = `<b>${D.CANH[k].ten}</b><div class="${k === "thu" || the === "do" ? "luoi" : "hang"}"></div>`;
      D.CANH[k].ds.forEach(([t], i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = k === "thu" || the === "do" ? "o" : "phu";
        if (the === "do") b.innerHTML = `${V.nguoiVuon({ ...v.canh, [k]: i })}<b>${t}</b>`;
        else if (k === "thu") b.innerHTML = `${V.thu(i)}<b>${t}</b><small>Hay ${D.CANH.thu.ds[i][3]}</small>`;
        else b.textContent = t;
        b.setAttribute("aria-pressed", v.canh[k] === i);
        nutMo(b, k === "may" ? "may_mau" : k, i, t, () => {
          v.canh[k] = i;
          Nhac.phat("bam");
          doi();
          datTroi();
          veHet();
          lai(true);
        });
        d.lastChild.append(b);
      });
      h.append(d);
    }
  };
  bang("Trang trí", ve, {
    the: [
      ["do", "Tủ đồ"],
      ["vuon", "Vườn"],
    ],
  });
}
function moCai() {
  bang("Cài đặt", (h) => {
    h.innerHTML = `<div class="hang"><label>Tiếng động <input type="range" min="0" max="1" step=".05" value="${Nhac.am}"></label><label>Nhạc <input type="range" min="0" max="1" step=".05" value="${Nhac.nhac}"></label></div><ul class="cach"><li>Chọn hạt ở khay dưới, chạm hoặc <b>vuốt ngang</b> qua các chậu trống để gieo.</li><li>Cũng cách đó để <b>tưới</b> (giọt nước), <b>bắt bọ</b> và <b>hái</b> cây chín. Cây lớn theo giờ thật, tắt máy vẫn lớn.</li><li>Bấm <b>ngôi nhà</b> trên mỗi tầng để chế biến. Bấm <b>biển tên tầng</b> để đổi chậu, đổi xưởng, bày đồ.</li><li>Hai cây hợp nhau ở hai chậu liền kề thì hiện <b>hoa nhỏ ở giữa</b>, hái lúc hoa sáng có thể được <b>hoa lai</b>. Công thức ở Nhà kho.</li><li><b>Thời tiết</b> đổi mỗi 15 phút: nắng cây mau lớn, mưa tưới hộ, gió dễ lai giống, sương gọi bọ, cầu vồng thêm vàng.</li><li>Chạm <b>bạn nhỏ</b> khi có dấu tim để nhận quà. Thấy <b>hộp quà bay</b> ngang trời thì chạm cho kịp.</li><li>Lúc vườn đang mở, <b>bạn nhỏ</b> chạy ra làm giúp mỗi 12 giây. Mỗi loài một việc, đổi ở Trang trí, mục Vườn.</li><li>Giao đơn cho khách ở mặt đất, chất hàng lên khinh khí cầu để nhận thưởng lớn.</li><li>Vào phòng cùng bạn để thăm vườn, tưới cây hộ và tặng quà.</li><li><b>Hội vườn</b> (nút cúp): thi điểm với cả xóm mỗi tuần, sang tưới cây bắt bọ hộ sáu nhà hàng xóm, chơi Bắt bọ đêm, nhận huy hiệu.</li><li><b>Gian hàng</b> ở Nhà kho: bày món thừa cho khách qua đường mua, được hơn bán thẳng 30%.</li><li>Bọ bắt được dùng để <b>lên sao chậu</b>, vàng dùng để <b>nâng xưởng</b>. Cả hai ở biển tên tầng.</li><li>Hái liền tay không nghỉ, cứ sáu cây được thưởng vàng.</li><li class="chi-may">Lăn chuột trên khay để xem thêm hạt. Phím <b>Q</b> và <b>E</b> đổi hạt.</li><li>Phần lớn hạt, chậu, xưởng, đồ trang trí có sẵn. Món có ghi giá thì mở một lần bằng vàng trong vườn.</li></ul><div class="hang"><a class="phu" href="../../index.html#game">Trang chủ</a></div>`;
    const [a, b] = h.querySelectorAll("input");
    a.oninput = b.oninput = () => Nhac.dat(+a.value, +b.value);
    a.closest(".hang").after(MucHinh.hang(h, { khung: false }));
  });
}
$("menu").innerHTML = [
  ["kho", "tui", "Nhà kho"],
  ["viec", "sach", "Việc hôm nay"],
  ["hoi", "cup", "Hội vườn"],
  ["canh", "", "Trang trí"],
  ["ban", "nhom", "Bạn bè"],
  ["cai", "cai", "Cài đặt và cách chơi"],
]
  .map(
    ([k, b, t]) =>
      `<button type="button" id="${k === "ban" ? "mo-mang" : "m-" + k}" aria-label="${t}">${b ? BT(b) : V.mon("cuc")}</button>`,
  )
  .join("");
$("m-kho").onclick = () => moKho(coTienSap() ? "sap" : "kho");
$("m-hoi").onclick = () => moHoi();
$("m-viec").onclick = moViec;
$("m-canh").onclick = moCanh;
$("m-cai").onclick = moCai;
$("toi").onclick = () => moKho("st");
