// Linh Thú: bảng: đội, túi, sách, bản đồ, bạn bè, cài đặt.

const oThu = (o, mo) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "o";
  b.innerHTML = `<img src="${anh(o.l)}" alt="" loading="lazy"><span>${an(ten(o))}${o.s === undefined ? "" : " ✦"}</span>${o.c ? `<small>Cấp ${o.c}</small>` : LT.L(o.l).he.map(chip).join("")}`;
  b.onclick = mo;
  return b;
};
// Ô có ghi giá xu ở dưới.
const coGia = (gia, b) => (b.insertAdjacentHTML("beforeend", `<small>${KhoDo.chu(gia)}</small>`), b);
function moDoi(the = "doi") {
  let xem = null;
  bang(
    "Linh thú",
    (h, t, lai) => {
      if (xem)
        return chiTiet(h, xem, (x) => {
          xem = x;
          lai(x !== null);
        });
      const l = document.createElement("div");
      l.className = "luoi";
      if (t === "doi") {
        h.innerHTML = `<p class="ghi-chu">Con đứng đầu ra trận trước. Bấm vào một con để nâng cấp, đổi chiêu, tiến hoá.</p>`;
        for (const o of G.doi)
          l.append(
            oThu(o, () => {
              xem = o;
              lai();
            }),
          );
        if (!G.doi.length) h.innerHTML = `<p class="ghi-chu">Chưa có con nào. Tới gặp Giáo sư Trầm để chọn con đầu tiên.</p>`;
      } else if (t === "kho") {
        h.innerHTML = `<p class="ghi-chu">${G.kho.length ? "Những con đang nghỉ trong kho." : "Kho trống. Đội đủ 6 con thì con bắt thêm vào đây."}</p>`;
        for (const o of G.kho)
          l.append(
            oThu(o, () => {
              xem = o;
              lai();
            }),
          );
      } else {
        h.innerHTML = `<p class="ghi-chu">Viện chỉ giao những loài bạn đã gặp. Loài càng khó bắt càng đắt. Bạn có ${KhoDo.chu(KhoDo.xu)}.</p>`;
        for (const id of LT.DS.filter((x) => G.thay.includes(x)))
          l.append(
            coGia(
              giaNuoi(id),
              oThu({ l: id }, async () => {
                if (!G.doi.length) return bao("Tới gặp Giáo sư Trầm chọn con đầu tiên đã.");
                if (!KhoDo.tra(giaNuoi(id))) return;
                const c = Math.max(5, ...G.doi.map((c) => c.c)),
                  dau = !G.doi.length,
                  noi = them(LT.sinh(LT.moi(id, c)));
                Nhac.phat("batDuoc");
                bao(`${LT.L(id).ten} cấp ${c} đã vào ${noi}`, "vui");
                if (dau) await taoTheo();
                veHud();
                luu();
              }),
            ),
          );
      }
      h.append(l);
    },
    {
      the: [
        ["doi", `Đội (${G.doi.length})`],
        ["kho", `Kho (${G.kho.length})`],
        ["free", "Viện nhận nuôi"],
      ],
      dang: the,
      dong: () => {
        taoNgua();
        veHud();
        luu();
      },
    },
  );
}
function chiTiet(h, o, ve) {
  const l = LT.L(o.l),
    doi = G.doi.includes(o),
    lai = () => {
      h.innerHTML = "";
      chiTiet(h, o, ve);
    },
    nut = (chu, lam, lop = "phu", tat = false) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = lop + " nho";
      b.textContent = chu;
      b.disabled = tat;
      b.onclick = lam;
      return b;
    };
  h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(o.l)}" alt=""><b>${an(l.ten)}${o.s === undefined ? "" : " ✦"}</b><span>${l.he.map(chip).join("")}</span><small>Cấp ${o.c}</small>${vach(o.xp - LT.canXp(o.c), LT.canXp(o.c + 1) - LT.canXp(o.c))}<p class="ghi-chu">${an(l.ta)}</p></div><div><ul class="cs">${[
    ["Máu", LT.toiDa(o), l.mauCs[0]],
    ["Công", LT.cs(o, "cong"), l.mauCs[1]],
    ["Thủ", LT.cs(o, "thu"), l.mauCs[2]],
    ["Tốc độ", LT.cs(o, "toc"), l.mauCs[3]],
  ]
    .map(
      ([t, n, g], i) =>
        `<li><span>${t}</span><i><u style="width:${Math.min(100, g / 1.35)}%"></u></i><b>${n}</b><small>${o.iv[i]} · ${o.ev[i]}</small></li>`,
    )
    .join(
      "",
    )}</ul>${o.la ? '<p class="ghi-chu">Do bạn đổi hoặc tặng: lên cấp nhanh gấp rưỡi.</p>' : ""}<p class="ghi-chu cs-chu">Hai số cuối: tố chất (tối đa 31) và rèn luyện (tối đa 252).</p><h3>Tính nết, đặc tính, tố chất (bấm để đổi)</h3><div class="ch dtinh"></div><h3>Chiêu (bấm để đổi)</h3><div class="ch"></div><h3>Vật giữ (bấm để đổi)</h3><div class="ch vg"></div><div class="hang v"></div><div class="hang w"></div></div></div>`;
  veDacTinh(h, o, lai);
  const ch = h.querySelector(".ch:not(.dtinh)");
  for (let i = 0; i < 4; i++) {
    const c = o.ch[i] && LT.C(o.ch[i]),
      b = document.createElement("button");
    b.type = "button";
    b.className = "chieu";
    b.style.setProperty("--h", c ? LTTran.mauHe(c.he) : "#999");
    b.innerHTML = c
      ? `${BT(c.he)}<span><b>${an(c.ten)}</b><small>${c.luc ? "Lực " + c.luc : "Hỗ trợ"}</small></span>`
      : "<span><b>Ô trống</b></span>";
    b.onclick = () => chonChieu(h, o, i, lai);
    ch.append(b);
  }
  const nutVat = (g, chon) => {
    const [t, m, bt] = LT.VAT[g] || ["Không mang gì", "Chọn một trong 12 món.", "tui"],
      b = document.createElement("button");
    b.type = "button";
    b.className = "chieu";
    b.style.setProperty("--h", g ? "#b07a35" : "#999");
    b.innerHTML = `${BT(bt)}<span><b>${t}</b><small>${m}</small></span>`;
    b.onclick = chon;
    return b;
  };
  const khoaGiu = (g, chon) => (g ? KhoDo.gan(nutVat(g, chon), "giu", g, LT.VAT[g][0]) : nutVat(g, chon));
  h.querySelector(".vg").append(
    nutVat(o.g, () => {
      h.innerHTML =
        '<button class="phu nho" type="button">‹ Quay lại</button><p class="ghi-chu">Mỗi con mang một món, tự có tác dụng trong trận.</p><div class="ch"></div>';
      h.firstChild.onclick = lai;
      for (const g of ["", ...Object.keys(LT.VAT)])
        h.lastChild.append(
          khoaGiu(g, () => {
            if (g) o.g = g;
            else delete o.g;
            Nhac.phat("mo");
            lai();
          }),
        );
    }),
  );
  h.querySelector(".v").append(
    nut(
      o.c >= 100 ? "Đã đủ cấp 100" : `Kẹo +1 cấp · ${KhoDo.chu(giaKeo(o.c))}`,
      () => {
        if (!KhoDo.tra(giaKeo(o.c))) return;
        LT.them(o, LT.canXp(o.c + 1) - o.xp);
        Nhac.phat("len");
        bao(`${l.ten} lên cấp ${o.c}!`, "vui");
        lai();
      },
      "chinh",
      o.c >= 100,
    ),
  );
  if (l.tien)
    h.querySelector(".v").append(
      nut(
        o.c < l.tien.cap ? `Cấp ${l.tien.cap} tiến hoá: ${LT.L(l.tien.l).ten}` : `Tiến hoá: ${LT.L(l.tien.l).ten}`,
        () => {
          LT.tienHoa(o, l.tien.l);
          thayLoai(o.l);
          if (!G.bat.includes(o.l)) G.bat.push(o.l);
          Nhac.phat("batDuoc");
          bao(`Đã thành ${ten(o)}!`, "vui");
          lai();
        },
        "chinh",
        o.c < l.tien.cap,
      ),
    );
  const w = h.querySelector(".w"),
    chuyen = (a, b) => {
      a.splice(a.indexOf(o), 1);
      b.push(o);
    };
  w.append(nut("‹ Quay lại", () => ve(null)));
  if (doi)
    w.append(
      nut(
        "Đưa lên đầu",
        () => {
          G.doi.splice(G.doi.indexOf(o), 1);
          G.doi.unshift(o);
          ve(null);
        },
        "phu",
        G.doi[0] === o,
      ),
      nut(
        "Cất vào kho",
        () => {
          chuyen(G.doi, G.kho);
          ve(null);
        },
        "phu",
        G.doi.length < 2,
      ),
    );
  else
    w.append(
      nut(G.doi.length < TOI_DA ? "Đưa vào đội" : "Đổi với con cuối đội", () => {
        if (G.doi.length >= TOI_DA) G.kho.push(G.doi.pop());
        chuyen(G.kho, G.doi);
        ve(null);
      }),
    );
  if (!doi)
    w.append(
      nut("Thả về rừng", async (e) => {
        if (e.target.dataset.chac) {
          G.kho.splice(G.kho.indexOf(o), 1);
          return ve(null);
        }
        e.target.dataset.chac = 1;
        e.target.textContent = "Bấm lần nữa để thả";
      }),
    );
  for (const [id, b] of phong?.nguoi || []) {
    w.append(nut(`Đổi với ${b.ten}`, () => moiDoiThu(id, o)));
    if (!doi)
      w.append(
        nut(`Tặng ${b.ten}`, (e) => {
          if (!e.target.dataset.chac) {
            e.target.dataset.chac = 1;
            e.target.textContent = "Bấm lần nữa để tặng";
            return;
          }
          tangThu(id, o);
          ve(null);
        }),
      );
  }
}
function chonChieu(h, o, i, xongRoi) {
  h.innerHTML = `<p class="ghi-chu">Mỗi chiêu mới ${KhoDo.chu(GIA_CHIEU)}. Chiêu trùng hệ với ${an(ten(o))} mạnh thêm một nửa.</p><div class="ch"></div>`;
  const l = h.querySelector(".ch");
  const v = document.createElement("button");
  v.type = "button";
  v.className = "phu nho";
  v.textContent = "‹ Giữ như cũ";
  v.onclick = xongRoi;
  h.prepend(v);
  for (const id of LT.hocDuoc(o.l).sort(
    (a, b) => LT.L(o.l).he.includes(LT.C(b).he) - LT.L(o.l).he.includes(LT.C(a).he) || LT.C(b).luc - LT.C(a).luc,
  )) {
    const c = LT.C(id),
      b = document.createElement("button");
    b.type = "button";
    b.className = "chieu";
    b.disabled = o.ch.includes(id);
    b.style.setProperty("--h", LTTran.mauHe(c.he));
    b.innerHTML = `${BT(c.he)}<span><b>${an(c.ten)}</b><small>${taChieu(c)}</small></span>`;
    b.onclick = () => {
      if (!KhoDo.tra(GIA_CHIEU)) return;
      o.ch[Math.min(i, o.ch.length)] = id;
      Nhac.phat("mo");
      xongRoi();
    };
    l.append(b);
  }
}
const taChieu = (c) =>
  [
    c.luc ? `Lực ${c.luc}` : "Hỗ trợ",
    c.trung < 100 ? `trúng ${c.trung}%` : "",
    c.hq.uu ? "ra đòn trước" : "",
    c.hq.nghi ? "chờ 2 lượt" : "",
    c.hq.hut ? "hút máu" : "",
    c.hq.troi ? `gọi ${LT.TROI[c.hq.troi].ten} ${LT.LUOT_TROI} lượt` : "",
    c.hq.hoi ? `hồi ${c.hq.hoi * 100}% máu` : "",
    c.hq.nhieu ? "đánh 2–4 lần" : "",
    c.hq.tt ? `${c.hq.tt[1]}% ${LT.TT[c.hq.tt[0]]}` : "",
    c.hq.ta ? "tăng " + c.hq.ta.map(([k]) => LT.CS[k]).join(", ") : "",
    c.hq.dich ? `giảm ${c.hq.dich.map(([k]) => LT.CS[k]).join(", ")} địch` : "",
  ]
    .filter(Boolean)
    .join(" · ");

const hinhTui = (k) => (k === "thuoc" ? BT("thuoc") : `<i class="ngoc" style="--b:#${LTTran.MAUNGOC[k].toString(16)}"></i>`);
function moTui(the = "do") {
  bang(
    "Túi đồ",
    (h, t, lai) => {
      const l = document.createElement("div");
      l.className = "luoi";
      const o = (hinh, chu, mo, lam, dang = false, mau = "") => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "o";
        if (mau) b.style.setProperty("--mau", mau);
        b.setAttribute("aria-pressed", dang);
        b.innerHTML = `${hinh}<span>${an(chu)}</span><small>${an(mo)}</small>`;
        b.onclick = lam;
        l.append(b);
      };
      if (t === "do") {
        h.innerHTML = `<p class="ghi-chu">Bạn có ${KhoDo.chu(KhoDo.xu)}. Thắng trận, bắt thú, làm nhiệm vụ đều được vàng.</p>`;
        for (const k in LT.NGOC)
          o(hinhTui(k), `${TEN_TUI(k)} ×${G.tui[k]}`, "Dùng khi bắt thú", () => bao("Chạm vào linh thú trong cỏ cao, rồi chọn Bắt / Túi"));
        o(
          hinhTui("thuoc"),
          `Thuốc Tiên ×${G.tui.thuoc}`,
          "Đầy máu cả đội",
          () => {
            if (!dungTui("thuoc")) return;
            hoiCa();
            Nhac.phat("hoi");
            bao("Cả đội đã đầy máu", "vui");
            lai();
          },
          false,
          "#38b53d",
        );
        o(BT("keo"), "Kẹo Cấp", "Mua trong từng con", () => moDoi(), false, "#e0487a");
        o(BT("da"), "Đá Tiến Hoá", "Con đủ cấp mới dùng được", () => moDoi(), false, "#5a7bd8");
        o(BT("bando"), "Bản Đồ", "Đi nhanh tới vùng khác", moBanDo, false, "#b07a35");
        o(BT("sach"), "Sách Chiêu", `Mỗi chiêu ${KhoDo.chu(GIA_CHIEU)}`, () => moDoi(), false, "#7a5ac8");
        o(BT("dai"), "Vật Giữ", "12 món, chọn trong từng con", () => moDoi(), false, "#b07a35");
        o(
          BT("nuoc"),
          "Cần Câu",
          "Đứng cạnh nước rồi bấm Câu cá",
          () => bao("Tới sát mép nước, bấm nút Câu cá. Phao chìm thì bấm Giật ngay."),
          false,
          "#2f8fe6",
        );
      } else if (t === "cua") {
        h.innerHTML = `<p class="ghi-chu">Bạn có ${KhoDo.chu(KhoDo.xu)}. Bấm một lần là mua một cái.</p>`;
        for (const k in GIA_TUI)
          o(
            hinhTui(k),
            TEN_TUI(k),
            `${KhoDo.chu(GIA_TUI[k])} · đang có ${G.tui[k]}`,
            () => {
              if (!KhoDo.tra(GIA_TUI[k])) return;
              G.tui[k]++;
              luu();
              Nhac.phat("mo");
              lai(true);
            },
            false,
            k === "thuoc" ? "#38b53d" : "",
          );
      } else if (t === "cuoi") {
        h.innerHTML = `<p class="ghi-chu">Cưỡi thì đi nhanh gấp rưỡi. Loài hệ Nước còn lướt được trên hồ, biển, gặp linh thú bơi dưới đó. Phải bắt được loài nào mới cưỡi được loài đó.</p>`;
        o(
          BT("chay"),
          "Đi bộ",
          "Không cưỡi",
          () => {
            G.cuoi = "";
            lai(true);
          },
          !G.cuoi,
        );
        for (const id of LT.DS.filter((x) => LT.L(x).cao >= 1.2 && (G.bat.includes(x) || G.cuoi === x)))
          o(
            `<img src="${anh(id)}" alt="" loading="lazy">`,
            LT.L(id).ten,
            LT.L(id).he.includes("nuoc") ? "Lướt nước" : "",
            () => {
              G.cuoi = id;
              Nhac.phat("mo");
              lai(true);
            },
            G.cuoi === id,
          );
      } else {
        h.innerHTML = `<p class="ghi-chu">Đổi nhân vật lúc nào cũng được.</p>`;
        for (const n of NV)
          o(
            `<img src="${anhNV(n)}" alt="">`,
            "Kiểu " + (NV.indexOf(n) + 1),
            "",
            () => {
              G.nv = n;
              lai(true);
            },
            G.nv === n,
          );
      }
      h.append(l);
    },
    {
      the: [
        ["do", "Vật phẩm"],
        ["cua", "Cửa Hàng"],
        ["cuoi", "Thú cưỡi"],
        ["nv", "Nhân vật"],
      ],
      dang: the,
      dong: async () => {
        if (tg.ta.mo !== G.nv) await taoTa();
        await taoNgua();
        veHud();
        luu();
      },
    },
  );
}
function moSach() {
  let xem = null;
  bang(
    "Sách linh thú",
    (h, t, lai) => {
      if (t === "troi") return veTroi(h);
      if (t === "khac") {
        h.innerHTML = `<p class="ghi-chu">Hàng là hệ của chiêu, cột là hệ của con bị đánh. <b>2</b>: mạnh gấp đôi, <b>½</b>: còn một nửa.</p><div class="cuon"><table class="khac"><tr><th></th>${Object.keys(
          LT.HE,
        )
          .map((d) => `<th title="${LT.HE[d]}" style="--h:${LTTran.mauHe(d)}">${BT(d)}</th>`)
          .join("")}</tr>${Object.keys(LT.HE)
          .map(
            (a) =>
              `<tr><th style="--h:${LTTran.mauHe(a)}">${BT(a)}<span>${LT.HE[a]}</span></th>${Object.keys(LT.HE)
                .map((d) => {
                  const k = LT.heSo(a, [d]);
                  return `<td class="${k > 1 ? "hai" : k < 1 ? "nua" : ""}">${k > 1 ? "2" : k < 1 ? "½" : ""}</td>`;
                })
                .join("")}</tr>`,
          )
          .join("")}</table></div>`;
        return;
      }
      if (xem) {
        const l = LT.L(xem),
          noi = THU_TU.filter((v) => V[v].thu?.[xem] || V[v].npc?.some((n) => n.thu === xem)).map((v) => V[v].ten),
          d = danNay();
        for (const v of THU_TU) if (V[v].dem?.[xem]) noi.push(`${V[v].ten} (ban đêm)`);
        if (d.l === xem) noi.push(`${V[d.v].ten} (kéo đàn hôm nay)`);
        if (CAU[xem]) noi.push("câu ở vùng có nước");
        h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(xem)}" alt=""><b>${l.ten}</b><span>${l.he.map(chip).join("")}</span></div><div><p>${an(l.ta)}</p><p class="ghi-chu">${noi.length ? `Gặp ở: ${noi.join(", ")}.` : "Không gặp ngoài hoang dã: nuôi cho tiến hoá, hoặc nhận miễn phí ở Viện Linh Thú."}${l.tien ? ` Tiến hoá thành ${LT.L(l.tien.l).ten} ở cấp ${l.tien.cap}.` : ""}</p><p class="ghi-chu">Sợ hệ: ${
          Object.keys(LT.HE)
            .filter((a) => LT.heSo(a, l.he) > 1)
            .map(chip)
            .join(" ") || "không có"
        }</p><p class="ghi-chu">Chịu tốt: ${
          Object.keys(LT.HE)
            .filter((a) => LT.heSo(a, l.he) < 1)
            .map(chip)
            .join(" ") || "không có"
        }</p><button class="phu nho" type="button">‹ Quay lại</button></div></div>`;
        h.querySelector("button").onclick = () => {
          xem = null;
          lai();
        };
        return;
      }
      h.innerHTML = `<p class="ghi-chu">Đã bắt ${G.bat.length}/${LT.DS.length}, đã gặp ${G.thay.length}.</p><div class="luoi"></div>`;
      for (const id of LT.DS) {
        const th = G.thay.includes(id),
          b = oThu({ l: id }, () => {
            xem = id;
            lai();
          });
        b.classList.toggle("bong-den", !th);
        if (!th) b.querySelector("span").textContent = "???";
        b.insertAdjacentHTML("afterbegin", `<em>${LT.L(id).so}</em>`);
        if (G.bat.includes(id)) b.classList.add("da-bat");
        h.lastChild.append(b);
      }
    },
    {
      the: [
        ["thu", "Linh thú"],
        ["khac", "Bảng khắc hệ"],
        ["troi", "Thời tiết"],
      ],
    },
  );
}
function moBanDo() {
  bang("Bản đồ", (h) => {
    h.innerHTML = `<p class="ghi-chu">Bấm một vùng để dịch chuyển tới đó ngay.</p><p class="dan-nay"><img src="${anh(danNay().l)}" alt=""><span><b>${chuDan()}.</b> Vào cỏ ở đó dễ gặp nó, màu hiếm nhiều gấp ba.</span></p><div class="ban-do luoi" style="--o:150px"></div>`;
    for (const ma of THU_TU) {
      const v = V[ma],
        b = document.createElement("button");
      b.type = "button";
      b.className = "o vung-" + v.nen;
      b.setAttribute("aria-pressed", ma === G.vung);
      b.innerHTML = `<span>${THU_TU.indexOf(ma) + 1}. ${v.ten}</span><small>${v.cap ? `Cấp ${v.cap[0]}–${v.cap[1]}` : ma === "lang" ? "Viện Linh Thú" : ""}${v.gym ? `${v.cap ? " · " : ""}${G.huy.includes(ma) ? "★ đã hạ" : "Nhà thi đấu"}` : ""}${troiNay(ma) ? ` · ${LT.TROI[troiNay(ma)].ten}` : ""}</small>`;
      b.onclick = () => {
        dongBang();
        if (ma !== G.vung) Nhac.phat("cong");
        sang(ma);
      };
      h.lastChild.append(b);
    }
  });
}
function moCaiDat() {
  bang("Cài đặt", (h) => {
    h.innerHTML = `<div class="hang"><label>Tiếng động <input id="cd-am" type="range" min="0" max="1" step="0.05" value="${Nhac.am}"></label><label>Nhạc <input id="cd-nhac" type="range" min="0" max="1" step="0.05" value="${Nhac.nhac}"></label></div><div class="hang"><button class="phu nho" id="cd-xoa" type="button">Chơi lại từ đầu</button><a class="phu nho" href="../../index.html#game">Về trang chủ</a></div>
      <h3>Cách chơi</h3><ul class="ghi-chu"><li><span class="chi-cham">Đi: kéo ngón ở nửa trái màn hình. Nút vàng để nói chuyện, vào nhà.</span><span class="chi-may">Đi: phím W A S D hoặc mũi tên. Phím E để nói chuyện, vào nhà.</span></li><li>Bấm dòng mục tiêu ở góc trái<span class="chi-may"> hoặc phím G</span> để tự đi tới nơi, qua cả vùng khác. Kéo cần điều khiển là dừng. Lúc tự đi thì linh thú trong cỏ không chặn đường.</li><li>Một ngày trong game dài 24 phút. Đêm (18 giờ tới 6 giờ) có linh thú riêng. Mỗi ngày thật có một loài kéo đàn tới một vùng, xem trong Bản đồ.</li><li><span class="chi-cham">Nút người lướt</span><span class="chi-may">Phím F hoặc phím cách</span> để nhảy qua nước và đá.</li><li>Tới gần linh thú hoang thì bấm Ném ngọc để bắt luôn, khỏi đánh. Mỗi lần ném tốn một viên Ngọc Thường, hết thì mua ở Cửa Hàng. Vòng ra sau lưng nó thì dễ trúng gấp đôi. Trượt là nó nổi giận.</li><li>Chạm vào linh thú trong cỏ cao là vào trận. Đánh cho yếu máu rồi chọn Bắt / Túi để ném ngọc.</li><li>Đứng cạnh nước thì có nút Câu cá: chờ phao chìm rồi bấm Giật ngay. Câu dễ gặp màu hiếm gấp ba.</li><li>Cưỡi linh thú hệ Nước thì lướt được trên hồ, biển. Dưới nước có linh thú riêng, ném ngọc hoặc chạm vào để đấu. Muốn xuống thì vào bờ trước.</li><li>Chơi chung phòng thì đổi được linh thú: mở Đội, bấm vào một con rồi bấm Đổi với bạn. Con trong kho thì tặng được. Con nhận từ bạn lên cấp nhanh gấp rưỡi.</li><li>Mỗi con mang được một vật giữ, đổi trong bảng của từng con.</li><li>Cùng loài nhưng mỗi con một khác: tố chất (1 tới 31) có từ lúc sinh, tính nết tăng một chỉ số và giảm một chỉ số, đặc tính tự có tác dụng trong trận. Hạ đối thủ thì cả đội được rèn luyện. Đổi tính nết, đặc tính, tố chất thì tốn xu.</li><li>Nút Mỗi ngày: làm đủ bốn việc thì được một linh thú màu hiếm tố chất tối đa. Bên cạnh là Giải Thuê Thú: thuê ba con, thắng liền bảy trận thì giữ luôn một con.</li><li>Thời tiết từng vùng cứ 8 phút đổi một lần: nắng, mưa, bão cát, tuyết. Nó đổi loài hay gặp và đổi cả sức chiêu trong trận. Xem trong Sách, thẻ Thời tiết.</li><li>Chiêu có viền sáng là khắc hệ, đánh mạnh gấp đôi. Chiêu trùng hệ của linh thú mạnh thêm một nửa.</li><li>Nút Khổng lồ: mỗi ngày một con trùm, đánh một mình hoặc rủ cả phòng cùng rút chung một thanh máu. Hạ lần đầu trong ngày được một con màu hiếm.</li><li class="chi-may">Phím tắt: Q đội, B túi, L sách, M bản đồ, K linh thú khổng lồ, R cưỡi. Trong trận: phím 1–4 ra chiêu.</li><li>Thủ lĩnh và linh thú huyền thoại luôn mạnh ít nhất bằng con mạnh nhất của bạn.</li></ul><p class="ghi-chu">Linh thú, tên và bản đồ trong game do web này tự đặt. Mô hình 3D: Quaternius, Kenney (CC0). Biểu tượng: game-icons.net (CC BY 3.0).</p>`;
    const am = () => {
      Nhac.dat(+$("cd-am").value, +$("cd-nhac").value);
    };
    $("cd-am").onchange = () => {
      am();
      Nhac.phat("mo");
    };
    $("cd-nhac").oninput = am;
    h.firstChild.after(MucHinh.hang(h, { dangChoi: () => !!phong.net }));
    $("cd-xoa").onclick = (e) => {
      if (!e.target.dataset.chac) {
        e.target.dataset.chac = 1;
        e.target.textContent = "Xoá hết linh thú, bấm lần nữa để chắc chắn";
        return;
      }
      localStorage.removeItem(KHOA);
      ban = true;
      removeEventListener("pagehide", luu);
      location.reload();
    };
  });
}
