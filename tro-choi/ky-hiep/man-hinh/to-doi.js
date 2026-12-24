// Bắc Nam Truyền Kỳ: đội hình.

const hanh = (h) => `<span class="hanh" style="--h:${MAUHE[h]}">${D.HANH[h]}</span>`,
  doiXong = () => {
    veHud();
    luu();
  };
function moDoi(i = 0) {
  let the = "phai";
  bang("Tổ đội", (h) => {
    i = Math.min(i, G.doi.length - 1);
    if (the === "do" && !i) the = "phai";
    const o = G.doi[i],
      P = D.PHAI[o.p],
      lai = () => NhapVai.veLai(),
      u = doiTran().filter((x) => x.p)[i],
      duTn = KH.diemTn(G.c) - KH.tong(KH.tnCua(o, G.c)),
      duKn = KH.diemKn(G.c) - KH.tong(Object.values(KH.knCua(o, G.c)));
    h.innerHTML = `<div class="doi-h"></div><div class="hang"><button class="phu nho" data-t="phai" type="button">Đổi phái</button><button class="phu nho" data-t="tiem" type="button">Tiềm năng${duTn ? ` (${duTn})` : ""}</button><button class="phu nho" data-t="chieu" type="button">Chọn chiêu</button><button class="phu nho" data-t="kn" type="button">Kỹ năng${duKn ? ` (${duKn})` : ""}</button><button class="phu nho" data-t="tran" type="button">Trận pháp</button><button class="phu nho" data-t="cap" type="button">Lên cấp</button>${i ? '<button class="phu nho" data-t="do" type="button">Đồ mặc</button>' : ""}${i ? '<button class="phu nho" data-bo type="button">Cho nghỉ</button>' : ""}</div><div class="s"></div>`;
    for (let k = 0; k < 5; k++) {
      const x = G.doi[k],
        b = document.createElement("button");
      b.type = "button";
      b.className = "o" + (x ? "" : " trong");
      b.innerHTML = x
        ? `<img src="${anhNv(x.nv, x.p, k ? KH.doBan(x, G.do) : G.do)}" alt=""><span>${an(k ? x.ten : D.PHAI[x.p].ten)}</span><small>${k ? D.PHAI[x.p].ten : "Bạn cầm"}</small>`
        : "<span>+ Tuyển</span>";
      b.setAttribute("aria-pressed", k === i);
      b.onclick = () => {
        if (!x) {
          const co_ = G.doi.map((y) => y.p),
            p = Object.keys(D.PHAI).find((p) => !co_.includes(p));
          G.doi.push(KH.chuanNguoi({ p }));
          datTen(G.doi);
          i = G.doi.length - 1;
          the = "phai";
          Nhac.phat("mo");
          doiXong();
        } else i = k;
        lai();
      };
      h.firstChild.append(b);
    }
    for (const b of h.querySelectorAll("[data-t]")) {
      b.setAttribute("aria-pressed", b.dataset.t === the);
      if (b.dataset.t === the) b.className = "chinh nho";
      b.onclick = () => {
        the = b.dataset.t;
        lai();
      };
    }
    const bo = h.querySelector("[data-bo]");
    if (bo)
      bo.onclick = () => {
        G.doi.splice(i, 1);
        i = 0;
        doiXong();
        lai();
      };
    const s = h.querySelector(".s");
    if (the === "do") {
      const b0 = KH.doBan(o, G.do),
        vk = P.vk;
      s.innerHTML = `<p class="ghi-chu"><b>${an(o.ten)}</b> tự lo đồ, luôn cùng phẩm chất và cường hoá với đồ của bạn. ${[b0.ao.n[0] && `Khảm ${D.NGOC[b0.ao.n[0]][0]}.`, b0.ao.pm && `Vẽ ${D.PHU_MA[b0.ao.pm][0]}.`].filter(Boolean).join(" ") || "Bạn khảm ngọc, vẽ phù cho món nào thì họ cũng có ở món đó."} Chọn bộ muốn họ mặc:</p><div class="luoi bo-ds"></div>`;
      for (const [k, b] of Object.entries(D.BO)) {
        const e = document.createElement("button");
        e.type = "button";
        e.className = "o";
        e.style.setProperty("--b", mau(b.mau));
        e.setAttribute("aria-pressed", k === o.bo);
        e.innerHTML = `<b>${b.ten}</b><div class="bay">${["vukhi", "mu", "ao", "canh", "ngoc"].map((x) => KHVP.hinh(x, { ...G.do[x], b: k }, vk)).join("")}</div><small>6 món: ${b.b1[0]}</small><small>12 món: ${b.b2[0]}</small>`;
        e.onclick = () => {
          o.bo = k;
          Nhac.phat("mo");
          macTa();
          doiXong();
          lai();
        };
        s.lastChild.append(e);
      }
    } else if (the === "phai") {
      s.innerHTML = `<div class="chi-so">${[
        ["Máu", u.max],
        ["Công", Math.round(u.cong)],
        ["Thủ", Math.round(u.thu)],
        ["Nhanh", Math.round(u.nhanh)],
        ["Chí mạng", Math.round(u.chi) + "%"],
        ["Né", Math.round(u.ne) + "%"],
      ]
        .map(([t, v]) => `<div>${t}<b>${v.toLocaleString("vi")}</b></div>`)
        .join(
          "",
        )}</div><h3>Môn phái (đổi lúc nào cũng được)</h3><div class="luoi phai" style="--o:180px"></div><h3>Ngoại hình</h3><div class="ngoai"></div>`;
      for (const [k, p] of Object.entries(D.PHAI)) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "o";
        b.setAttribute("aria-pressed", k === o.p);
        b.innerHTML = `<img src="${anhNv(p.nv, k)}" alt=""><b>${p.ten}</b><span>${hanh(p.hanh)} ${p.phe === "bac" ? "Bắc phái" : "Nam phái"}</span><small>${p.ta}</small>`;
        b.onclick = () => {
          const cu = D.PHAI[o.p];
          if (o.ten === cu.ten) o.ten = p.ten;
          if (o.nv === cu.nv) o.nv = p.nv;
          o.p = k;
          o.ch = [...p.ch];
          delete o.tn;
          delete o.kn;
          delete o.td;
          o.bo = KH.chuanNguoi({ p: k }).bo;
          if (!i) taoTa();
          Nhac.phat("mo");
          doiXong();
          lai();
        };
        s.querySelector(".phai").append(b);
      }
      for (const n of D.NV) {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML = `<img src="${anhNv(n, o.p, i ? KH.doBan(o, G.do) : G.do)}" alt="Kiểu ${D.NV.indexOf(n) + 1}">`;
        b.setAttribute("aria-pressed", n === o.nv);
        b.onclick = () => {
          o.nv = n;
          if (!i) taoTa();
          doiXong();
          lai();
        };
        s.querySelector(".ngoai").append(b);
      }
    } else if (the === "chieu") {
      s.innerHTML = `<p class="ghi-chu">Mang 5 chiêu, học được chiêu của mọi phái. Tuyệt chiêu theo phái, dùng khi nộ đầy. Đang mang ${o.ch.length}/5.</p><div class="luoi" style="--o:230px"><div class="o mon-chieu tuyet">${BT(D.CHIEU[P.x].bt)}<span>${D.CHIEU[P.x].ten} · tuyệt chiêu</span><small>${KHTran.moTa(P.x)}</small></div></div>`;
      for (const p of [P, ...Object.values(D.PHAI).filter((x) => x !== P)]) {
        const t = document.createElement("h3"),
          g = document.createElement("div");
        t.textContent = p.ten;
        g.className = "luoi";
        g.style.setProperty("--o", "230px");
        s.append(t, g);
        for (const c of p.ch) {
          const C = D.CHIEU[c],
            b = document.createElement("button");
          b.type = "button";
          b.className = "o mon-chieu";
          b.setAttribute("aria-pressed", o.ch.includes(c));
          b.innerHTML = `${BT(C.bt)}<span>${C.ten} · ${C.nl} nội lực${C.cho ? ` · chờ ${C.cho}` : ""}</span><small>${KHTran.moTa(c)}</small>`;
          b.onclick = () => {
            if (o.ch.includes(c)) {
              if (o.ch.length < 2) return bao("Phải giữ ít nhất một chiêu.");
              o.ch = o.ch.filter((x) => x !== c);
            } else {
              if (o.ch.length >= 5) return bao("Đã đủ 5 chiêu, bỏ bớt một chiêu trước.");
              o.ch.push(c);
            }
            Nhac.phat("bam");
            luu();
            lai();
          };
          g.append(b);
        }
      }
    } else if (the === "tiem") {
      const tn = KH.tnCua(o, G.c),
        sua = (j, n) => {
          const v = [...tn],
            w = Math.max(0, Math.min(v[j] + n, v[j] + duTn));
          v[j] = w;
          o.tn = v;
          Nhac.phat("bam");
          doiXong();
          lai();
        };
      s.innerHTML = `<p class="ghi-chu">Mỗi cấp được 4 điểm. Còn <b>${duTn}</b> điểm. Cộng lại lúc nào cũng được, không mất gì.${o.tn ? "" : " Đang tự chia theo phái."}</p><div class="diem"></div><div class="hang"><button class="phu" type="button" data-tu>Tự chia theo phái</button><button class="phu" type="button" data-xoa>Rút hết điểm</button></div><div class="chi-so">${[
        ["Máu", u.max],
        ["Công", Math.round(u.cong)],
        ["Thủ", Math.round(u.thu)],
        ["Nhanh", Math.round(u.nhanh)],
        ["Né", Math.round(u.ne) + "%"],
        ["Nội lực", u.nlMax],
      ]
        .map(([t, v]) => `<div>${t}<b>${v.toLocaleString("vi")}</b></div>`)
        .join("")}</div>`;
      Object.values(D.TIEM).forEach(([ten, ta], j) => {
        const e = document.createElement("div");
        e.innerHTML = `<div><b>${ten}</b><small>${ta}</small></div>${[-10, -1].map((n) => `<button type="button" data-n="${n}" ${tn[j] ? "" : "disabled"} aria-label="${ten} bớt ${-n}">${n === -1 ? "−" : "−10"}</button>`).join("")}<em>${tn[j]}</em>${[1, 10].map((n) => `<button type="button" data-n="${n}" ${duTn ? "" : "disabled"} aria-label="${ten} thêm ${n}">+${n === 1 ? "" : n}</button>`).join("")}`;
        for (const b of e.querySelectorAll("button")) b.onclick = () => sua(j, Number(b.dataset.n));
        s.querySelector(".diem").append(e);
      });
      s.querySelector("[data-tu]").onclick = () => {
        delete o.tn;
        doiXong();
        lai();
      };
      s.querySelector("[data-xoa]").onclick = () => {
        o.tn = tn.map(() => 0);
        doiXong();
        lai();
      };
    } else if (the === "kn") {
      const kn = KH.knCua(o, G.c),
        td = KH.tdCua(o),
        sua = (k, n) => {
          const v = { ...kn };
          v[k] = Math.max(0, Math.min(KH.CAP_KN, (v[k] || 0) + Math.min(n, duKn)));
          o.kn = v;
          Nhac.phat("bam");
          doiXong();
          lai();
        };
      s.innerHTML = `<p class="ghi-chu">Còn <b>${duKn}</b> điểm kỹ năng. Mỗi cấp chiêu mạnh thêm 3%. Rút ra cộng lại lúc nào cũng được.${o.kn ? "" : " Đang tự chia theo phái."}</p><div class="hang"><button class="phu nho" type="button" data-tu>Tự chia theo phái</button><button class="phu nho" type="button" data-xoa>Rút hết điểm</button></div><h3>Chiêu tự động</h3><p class="ghi-chu">Tự tung thêm ở ba hiệp đầu, không tốn nội lực, không mất lượt.</p><div class="hang td">${[
        0, 1, 2,
      ]
        .map(
          (j) =>
            `<label>Hiệp ${j + 1}<select data-j="${j}"><option value="">Không</option>${Object.keys(D.CHIEU)
              .filter(KH.tuDong)
              .map((k) => `<option value="${k}" ${td[j] === k ? "selected" : ""}>${D.CHIEU[k].ten}</option>`)
              .join("")}</select></label>`,
        )
        .join("")}</div><h3>Chiêu chủ động</h3><div class="diem"></div><h3>Chiêu bị động (luôn có tác dụng)</h3><div class="diem"></div>`;
      const [g1, g2] = s.querySelectorAll(".diem"),
        dong = (g, k, ten, ta, bt) => {
          const e = document.createElement("div");
          e.innerHTML = `${BT(bt)}<div><b>${ten}</b><small>${ta}</small></div><button type="button" data-n="-1" ${kn[k] ? "" : "disabled"} aria-label="${ten} bớt một cấp">−</button><em>${kn[k] || 0}<i>/${KH.CAP_KN}</i></em><button type="button" data-n="1" ${duKn && (kn[k] || 0) < KH.CAP_KN ? "" : "disabled"} aria-label="${ten} thêm một cấp">+</button>`;
          for (const b of e.querySelectorAll("button")) b.onclick = () => sua(k, Number(b.dataset.n));
          g.append(e);
        };
      for (const k of [...o.ch, P.x]) dong(g1, k, D.CHIEU[k].ten, KHTran.moTa(k, kn[k]), D.CHIEU[k].bt);
      for (const [k, [ten, ta, bt]] of Object.entries(D.BI_DONG)) dong(g2, k, ten, `${ta} mỗi cấp`, bt);
      for (const e of s.querySelectorAll("select"))
        e.onchange = () => {
          o.td = [...s.querySelectorAll("select")].map((x) => x.value || null);
          doiXong();
        };
      s.querySelector("[data-tu]").onclick = () => {
        delete o.kn;
        delete o.td;
        doiXong();
        lai();
      };
      s.querySelector("[data-xoa]").onclick = () => {
        o.kn = {};
        doiXong();
        lai();
      };
    } else if (the === "tran") {
      s.innerHTML =
        '<p class="ghi-chu">Trận pháp áp cho cả đội, trong mọi trận. Hàng trước: Kiếm Khách, Võ Tăng, Thích Khách, Hiệp Sĩ, Cuồng Chiến. Hàng sau: Đạo Sĩ, Y Sư, Pháp Sư, Cung Thủ. Đổi lúc nào cũng được.</p><div class="luoi" style="--o:230px"></div>';
      for (const [k, [ten, ta, bt]] of Object.entries(D.TRAN)) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "o mon-chieu";
        b.setAttribute("aria-pressed", k === G.tp);
        b.innerHTML = `${BT(bt)}<span>${ten}</span><small>${ta}</small>`;
        b.onclick = () => {
          G.tp = k;
          Nhac.phat("mo");
          doiXong();
          lai();
        };
        s.lastChild.append(b);
      }
    } else {
      s.innerHTML = `<div class="tt-lon">${BT("thuoc")}<div><b>Cả đội cấp ${G.c}</b><p class="ghi-chu">Đánh quái cũng lên cấp. Uống đan thì lên ngay, miễn phí, không giới hạn. Uống nhầm thì chọn hạ cấp.</p></div></div><div class="hang">${[
        ["+1 cấp", 1],
        ["+10 cấp", 10],
        ["Lên thẳng cấp 100", 100],
        ["−10 cấp", -10],
        ["Về cấp 1", -100],
      ]
        .map(([t, n]) => `<button class="${n > 0 ? "chinh" : "phu"}" type="button" data-n="${n}">${t}</button>`)
        .join("")}</div>`;
      for (const b of s.querySelectorAll("[data-n]"))
        b.onclick = () => {
          G.c = so(G.c + Number(b.dataset.n), 1, 100);
          G.xp = KH.canXp(G.c);
          Nhac.phat("len");
          doiXong();
          lai();
        };
    }
  });
}
