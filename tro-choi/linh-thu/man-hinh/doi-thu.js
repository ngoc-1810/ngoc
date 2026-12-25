// Linh Thú: đổi và tặng linh thú với bạn trong phòng.

// Người mời gửi dMoi kèm con của mình, bạn chọn một con gửi lại dTra, người mời đồng ý thì gửi dXong. Bên nào đóng bảng thì gửi dHuy.
// Người mời đổi xong mới gửi dXong, bạn nhận dXong mới đổi: đường truyền đứt giữa chừng thì không ai mất linh thú.
let doiCho = null; // { id, moi: mình là người mời, o: con mình đưa, nhan: con sẽ nhận, chac: đã chốt }
const goiThu = (o) => ({ ...o, g: undefined }), // vật giữ là đồ của mỗi người, không đi theo
  nhanThu = (o) => {
    const c = LT.chuan(o);
    if (!c) return null;
    delete c.g;
    c.tt = null;
    c.hp = LT.toiDa(c);
    c.la = 1; // lớn lên cùng người khác, lên cấp nhanh gấp rưỡi
    return c;
  };
const theThu = (o, chu) =>
  `<div class="the-doi"><small>${an(chu)}</small>${
    o
      ? `<img src="${anh(o.l)}" alt=""><b>${an(ten(o))}${o.s === undefined ? "" : " ✦"}</b><span>${LT.L(o.l).he.map(chip).join("")}</span><small>Cấp ${o.c} · Tố chất ${LT.phanTram(o)}%</small><small>${LT.NET[o.tn][0]} · ${LT.DAC[o.dt][0]}</small>`
      : "<b>Đang chọn…</b>"
  }</div>`;
function moDoiThu() {
  const d = doiCho,
    b = phong.nguoi.get(d.id)?.ten || "Bạn";
  dongBang();
  dk.tha();
  bang(
    `Đổi với ${b}`,
    (h, t, lai) => {
      d.lai = lai;
      h.innerHTML = `<div class="hai-the">${theThu(d.nhan, "Bạn nhận")}${theThu(d.o, "Bạn đưa")}</div><p class="ghi-chu"></p>`;
      const chu = h.querySelector("p"),
        nut = (ten, lam) => {
          const n = document.createElement("button");
          n.type = "button";
          n.className = "chinh";
          n.textContent = ten;
          n.onclick = lam;
          h.append(n);
        };
      if (d.moi) {
        chu.textContent = d.nhan
          ? "Xem kỹ rồi hãy đồng ý. Đóng bảng là thôi, không đổi."
          : `Đang chờ ${b} chọn một con. Đóng bảng là thôi, không đổi.`;
        if (d.nhan)
          nut("Đồng ý đổi", () => {
            phong.gui(d.id, { k: "dXong" });
            xongDoi();
          });
      } else if (d.chac) chu.textContent = `Đang chờ ${b} đồng ý. Đóng bảng là thôi, không đổi.`;
      else {
        chu.textContent = d.o ? "Bấm Chốt để gửi, hoặc chọn con khác." : `Chọn một con để đưa cho ${b}.`;
        if (d.o)
          nut("Chốt", () => {
            d.chac = true;
            phong.gui(d.id, { k: "dTra", o: goiThu(d.o) });
            lai();
          });
        const l = document.createElement("div");
        l.className = "luoi";
        for (const o of [...G.doi, ...G.kho])
          l.append(
            oThu(o, () => {
              d.o = o;
              lai();
            }),
          );
        h.append(l);
      }
    },
    {
      dong: () => {
        if (doiCho !== d) return;
        doiCho = null;
        phong.gui(d.id, { k: "dHuy" });
      },
    },
  );
}
function moiDoiThu(id, o) {
  dongBang();
  doiCho = { id, moi: true, o };
  phong.gui(id, { k: "dMoi", o: goiThu(o) });
  moDoiThu();
}
function xongDoi() {
  const { id, o, nhan } = doiCho;
  doiCho = null;
  dongBang();
  for (const ds of [G.doi, G.kho]) if (ds.includes(o)) ds[ds.indexOf(o)] = nhan;
  thayLoai(nhan.l);
  if (!G.bat.includes(nhan.l)) G.bat.push(nhan.l);
  Nhac.phat("batDuoc");
  bao(`Đã đổi ${ten(o)} lấy ${ten(nhan)} của ${phong.nguoi.get(id)?.ten || "bạn"}`, "vui");
  taoNgua();
  veHud();
  luu();
}
function huyDoi(id) {
  if (doiCho?.id !== id) return;
  doiCho = null;
  NhapVai.huyThoai();
  dongBang();
  bao(`${phong.nguoi.get(id)?.ten || "Bạn"} không đổi nữa`);
}
async function riengDoi(id, d) {
  const b = phong.nguoi.get(id),
    dung = doiCho?.id === id;
  if (d.k === "dHuy") return huyDoi(id);
  if (d.k === "dMoi") {
    const nhan = nhanThu(d.o);
    if (!nhan || ban || cau || doiCho || NhapVai.dangThoai() || !G.doi.length) return phong.gui(id, { k: "dHuy" });
    dongBang();
    dk.tha();
    const cho = (doiCho = { id, nhan }),
      c = await thoai(b.ten, `Mình có ${ten(nhan)} cấp ${nhan.c}, đổi với mình không?`, { chon: ["Xem", "Để sau"], anh: anh(nhan.l) });
    if (doiCho !== cho) return;
    if (c === 0) return moDoiThu();
    doiCho = null;
    return phong.gui(id, { k: "dHuy" });
  }
  if (d.k === "dTra" && dung && doiCho.moi && !doiCho.nhan) {
    if (!(doiCho.nhan = nhanThu(d.o))) return dongBang();
    Nhac.phat("mo");
    return doiCho.lai(true);
  }
  if (d.k === "dXong" && dung && doiCho.chac) return xongDoi();
}

// Tặng: chỉ tặng con trong kho, bạn báo đã nhận thì mới rời kho.
const dangTang = new Map(); // người nhận -> con đang gửi
function tangThu(id, o) {
  dangTang.set(id, o);
  phong.gui(id, { k: "tang", o: goiThu(o) });
}
function nhanTang(id, d) {
  const b = phong.nguoi.get(id).ten;
  if (d.k === "tangOk") {
    const i = G.kho.indexOf(dangTang.get(id));
    dangTang.delete(id);
    if (i < 0) return;
    bao(`Đã tặng ${b} một ${ten(G.kho.splice(i, 1)[0])}`, "vui");
    return luu();
  }
  const c = nhanThu(d.o);
  if (!c) return;
  thayLoai(c.l);
  if (!G.bat.includes(c.l)) G.bat.push(c.l);
  G.kho.push(c); // vào kho chứ không vào đội: có thể đang giữa trận
  phong.gui(id, { k: "tangOk" });
  Nhac.phat("batDuoc");
  bao(`${b} tặng bạn ${ten(c)}, đã vào kho`, "vui");
  luu();
}
