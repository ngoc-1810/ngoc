// Linh Thú: nói chuyện, vào nhà.

const CHU = {
  vien: "Vào Viện",
  hoi: "Hồi sức",
  kho: "Mua đồ",
  nha: "Vào nhà",
  gym: "Thách đấu",
  do: "Đi đò",
  than: "Lại gần",
  ban: "Tương tác",
  giaosu: "Nói chuyện",
};
async function lam() {
  if (NhapVai.dangThoai()) return NhapVai.tiep();
  if (cau && !ban) return giat();
  const n = tg.gan;
  if (!n && !ban && !$("nv-bang").open) {
    const e = G.doi.length ? thuGan() : null;
    if (e) return dungTui("go") && nemNgoc(e);
    if (huongNuoc()) return thaCau();
  }
  if (!n || ban || $("nv-bang").open) return;
  dk.tha();
  const a = n.mo?.startsWith("mini") ? NhanVat.anh(n.mo, n.ao) : "";
  if (n.dau) return dauSi(n);
  if (n.noi === "gym") return thuLinh();
  if (n.noi === "giaosu") return giaoSu(a);
  if (n.noi === "vien") return moDoi("free");
  if (n.noi === "kho") return moTui("cua");
  if (n.noi === "nha") return moTui("nv");
  if (n.noi === "hoi") {
    hoiCa();
    Nhac.phat("hoi");
    bao("Cả đội đã đầy máu", "vui");
    veHud();
    return moDoi("kho");
  }
  if (n.noi === "do") {
    if (await thoai(n.ten, n.loi[0], { chon: ["Lên đò", "Thôi"], anh: a })) return;
    return G.vung === "cang" ? sang("dao", 20, 31) : sang("cang", 32.5, 24.5);
  }
  if (n.noi === "than") {
    if (!G.doi.length) return;
    if (await thoai(n.ten, "Linh thú huyền thoại đang nhìn bạn chằm chằm…", { chon: ["Thách đấu", "Lùi lại"], anh: anh(n.thu) })) return;
    thayLoai(n.thu);
    const c = Math.max(n.cap, Math.min(100, Math.max(...G.doi.map((c) => c.c)))),
      r = await danh({ b: [LT.luyenKy(LT.moi(n.thu, c))], kho: 0.9, nhac: "trum" });
    if (r.bat) {
      G.than.push(n.thu);
      tg.bo(n);
    }
    await batDuoc(r);
    await thuong(r);
    await xong(r);
    if (!r.thang && !r.chay) return veTram();
    if (r.thang && !r.bat) await thoai(n.ten, "Nó gầm một tiếng rồi đứng dậy như chưa có gì xảy ra. Muốn bắt thì ném ngọc khi nó còn máu.");
    return;
  }
  if (n.noi === "ban") return voiBan(n.id);
  if (n.loi) return thoai(n.ten, n.loi, { anh: a });
}
async function giaoSu(a) {
  if (G.doi.length)
    return thoai(
      "Giáo sư Trầm",
      [
        "Khắc hệ là quan trọng nhất: Nước dập Lửa, Lửa đốt Cỏ, Cỏ hút Nước. Mở Sách để xem cả bảng.",
        "Bạn gặp loài nào thì Viện của tôi giao được loài đó, chỉ xin chút vàng nuôi lứa sau. Tự tay bắt vẫn là rẻ nhất!",
      ],
      { anh: a },
    );
  await thoai(
    "Giáo sư Trầm",
    [
      "Chào bạn! Vùng đất này đầy linh thú, mỗi con một hệ, một tính nết.",
      "Chọn một con để bắt đầu nhé. Hai con kia sau này vẫn nhận nuôi được trong Viện.",
    ],
    { anh: a },
  );
  const k = await new Promise((r) => {
    let c = -1;
    bang(
      "Chọn bạn đồng hành",
      (h) => {
        h.innerHTML = `<div class="luoi khoi" style="--o:150px"></div>`;
        KHOI.forEach((l, i) => {
          const i2 = LT.L(l),
            b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.innerHTML = `<img src="${anh(l)}" alt=""><span>${i2.ten}</span><span>${i2.he.map(chip).join("")}</span><small>${an(i2.ta)}</small>`;
          b.onclick = () => {
            c = i;
            dongBang();
          };
          h.firstChild.append(b);
        });
      },
      { dong: () => r(c) },
    );
  });
  if (k < 0) return;
  const o = LT.sinh(LT.moi(KHOI[k], 5));
  them(o);
  Nhac.phat("batDuoc");
  await taoTheo();
  veHud();
  luu();
  await thoai(
    "Giáo sư Trầm",
    [
      `${ten(o)} thích bạn rồi đấy. Nó sẽ đi theo sau lưng bạn.`,
      `Trong Túi có sẵn ${G.tui.go} viên Ngọc Thường. Hết thì đánh lấy vàng rồi vào Cửa Hàng mua thêm.`,
      "Đi lên cổng phía bắc là Đồng Xanh. Chạm vào linh thú trong cỏ cao, đánh cho yếu rồi ném ngọc. Mũi tên vàng dưới chân chỉ đường cho bạn.",
    ],
    { anh: a },
  );
}
