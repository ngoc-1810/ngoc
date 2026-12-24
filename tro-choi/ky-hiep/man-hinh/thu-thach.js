// Bắc Nam Truyền Kỳ: thử thách.

function moThuThach(dang = "pb") {
  bang(
    "Thử thách",
    (h, the, lai) => {
      const dong = !!phong.nguoi.size,
        vao = (f) => () => {
          dongBang();
          f();
        };
      if (the === "pb") {
        h.innerHTML = `<p class="ghi-chu">Mỗi phụ bản ba đợt, đợt cuối gặp trùm. Khó và Ác mộng mạnh theo đội của bạn.${dong ? " Đang ở trong phòng: bấm vào sẽ hỏi rủ bạn bè đi cùng." : ""}</p><div class="pb"></div>`;
        D.PHUBAN.forEach((p, i) => {
          const e = document.createElement("div"),
            t = p.dot[2][0];
          e.innerHTML = `<img class="vung-${p.nen}" src="anh/${t}.webp" alt=""><div><b>${i + 1}. ${p.ten}</b><small>Cấp ${p.cap} · Trùm: ${D.QUAI[t].ten} ${hanh(D.QUAI[t].hanh)}</small></div><div class="muc-ds">${MUC.map((m, k) => `<button type="button">${m}<small>${"★".repeat(G.sao[i][k])}${"☆".repeat(3 - G.sao[i][k])}</small></button>`).join("")}</div>`;
          [...e.querySelectorAll("button")].forEach((b, k) => {
            b.onclick = vao(async () => {
              let r = false;
              if (phong.nguoi.size) {
                const c = await thoai("Quản Gia Trầm", `Vào ${p.ten} (${MUC[k]}) với ai?`, {
                  chon: ["Rủ cả phòng", "Đi một mình", "Thôi"],
                });
                if (c === 2) return;
                r = c === 0;
              }
              phuBan(i, k, r);
            });
          });
          h.lastChild.append(e);
        });
      } else if (the === "nh") veNguHanh(h, vao);
      else if (the === "vd") veVoDai(h, vao);
      else if (the === "yeu") veYeuLuc(h, lai);
      else if (the === "kn") veSoKyNgo(h, lai);
      else if (the === "qc") veQc(h);
      else if (the === "ngay") {
        const t = KH.trumNgay(homNay()),
          q = D.QUAI[t.q],
          n = G.ngay.d === homNay() ? G.ngay.diem : 0;
        h.innerHTML = `<div class="tt-lon"><img src="anh/${t.q}.webp" alt=""><div><b>Hôm nay: ${q.ten} ${hanh(q.hanh)}</b><p class="ghi-chu">Có ${KH.HAN_NGAY} hiệp để gây càng nhiều sát thương càng tốt. Hạ được thì nó đứng dậy, mạnh hơn. Cả đội tính cấp 100, đồ Vô Song +16, hôm nay được thêm: <b>${t.phuoc[0]}</b>. Mỗi ngày một trùm khác, đánh lại bao nhiêu lần cũng được.</p><p class="ghi-chu">Hôm nay: <b>${soVn(n)}</b> điểm · Kỷ lục: <b>${soVn(G.ngay.kl)}</b> điểm</p></div></div><div class="hang"><button class="chinh" type="button">Săn trùm</button></div>`;
        h.querySelector(".chinh").onclick = vao(() => sanTrum());
      } else {
        const [bt, ten, ta, nut, f] = {
          thap: [
            "thap",
            `Kỷ lục: tầng ${G.thap}`,
            "Mỗi tầng một đội quái mạnh hơn, năm tầng gặp một trùm. Không có điểm cuối, lần sau leo tiếp từ tầng đang dừng.",
            `Leo tầng ${G.thap + 1}`,
            leoThap,
          ],
          ham: [
            "ma",
            `Kỷ lục: ${G.ham} tầng`,
            "Máu không hồi đầy giữa các tầng, chỉ hồi 25%. Qua mỗi tầng chọn một trong ba phước lành, cộng dồn tới hết chuyến. Mỗi chuyến bắt đầu lại từ tầng 1.",
            "Xuống mộ",
            hamMo,
          ],
          pvp: [
            "pvp",
            `Đã thắng ${G.thang} trận`,
            "Đấu 5 với 5. Hai bên đều cấp 100, đồ Vô Song +16, chỉ khác phái, chiêu và bộ đồ. Trong phòng thì bấm tên bạn bè để mời.",
            "Đấu với máy",
            () => tyThi(),
          ],
        }[the];
        h.innerHTML = `<div class="tt-lon">${BT(bt)}<div><b>${ten}</b><p class="ghi-chu">${ta}</p></div></div><div class="hang"><button class="chinh" type="button">${nut}</button></div>`;
        h.querySelector(".chinh").onclick = vao(f);
        if (the === "pvp")
          for (const [id, o] of phong.nguoi) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "phu";
            b.textContent = `Mời ${o.ten}`;
            b.onclick = vao(() => tyThi(id));
            h.querySelector(".hang").append(b);
          }
        if (the === "thap" && G.thap) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "phu";
          b.textContent = "Leo lại từ tầng 1";
          b.onclick = () => {
            G.thap = 0;
            luu();
            NhapVai.veLai();
          };
          h.querySelector(".hang").append(b);
        }
      }
    },
    {
      the: [
        ["pb", "Phụ bản"],
        ["nh", "Ngũ Hành Trận"],
        ["vd", "Võ Đài"],
        ["kn", "Kỳ ngộ"],
        ["qc", "Quốc chiến"],
        ["thap", "Tháp"],
        ["ham", "Hầm Mộ"],
        ["pvp", "Tỷ thí"],
        ["ngay", "Trùm ngày"],
        ["yeu", "Vạn Yêu Lục"],
      ],
      dang,
    },
  );
}
function moBanDo() {
  bang("Bản đồ", (h) => {
    h.innerHTML = `<p class="ghi-chu">Bấm một vùng để dịch chuyển tới đó ngay.</p><div class="ban-do luoi" style="--o:150px"></div>`;
    for (const ma of THU_TU) {
      const v = V[ma],
        b = document.createElement("button");
      b.type = "button";
      b.className = "o vung-" + v.nen;
      b.setAttribute("aria-pressed", ma === G.vung);
      b.innerHTML = `${G.bang.giu.includes(ma) ? coTa() : ""}<span>${v.ten}</span><small>${v.cap ? `Cấp ${v.cap[0]}–${v.cap[1]} · ${D.QUAI[v.trum.q].ten}` : "Phụ bản, tháp, lò rèn"}</small>`;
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
    h.innerHTML = `<div class="hang"><label>Tiếng động <input id="cd-am" type="range" min="0" max="1" step="0.05" value="${Nhac.am}"></label><label>Nhạc <input id="cd-nhac" type="range" min="0" max="1" step="0.05" value="${Nhac.nhac}"></label></div><div class="hang"><button class="phu nho" id="cd-tap" type="button">Tập chơi lại</button><button class="phu nho" id="cd-xoa" type="button">Chơi lại từ đầu</button><a class="phu nho" href="../../index.html#game">Về trang chủ</a></div>
      <h3>Cách chơi</h3><ul class="ghi-chu"><li><span class="chi-cham">Đi: kéo ngón ở nửa trái màn hình. Nút vàng để nói chuyện, vào nhà.</span><span class="chi-may">Đi: phím W A S D hoặc mũi tên. Phím E để nói chuyện, vào nhà.</span> Chạm vào quái là vào trận.</li><li class="chi-may">Lăn chuột để nhìn gần, nhìn xa.</li><li>Khinh công: <span class="chi-cham">nút người lướt</span><span class="chi-may">phím F hoặc phím cách</span>. Bay qua được nước, cây, mái nhà. Đáp trúng quái là tập kích, địch vào trận mất sẵn một phần tư máu.</li><li>Bấm dòng mục tiêu ở góc trái<span class="chi-may"> hoặc phím G</span> để tự đi tới nơi, qua cả vùng khác. Bước hạ quái thì tự đi săn tới khi đủ. Kéo cần điều khiển là dừng.</li><li>Auto (<span class="chi-cham">nút đồng hồ</span><span class="chi-may">phím Z</span>): tự tìm quái trong vùng, tự đánh liên tục. Kéo cần là dừng.</li><li>Trận đấu theo hiệp, tối đa 30 hiệp. Đầu hiệp chọn chiêu cho nhân vật rồi cho thú cưng, bấm vào địch để nhắm. Xong thì cả hai bên cùng ra đòn, ai nhanh đi trước, nhanh hơn hẳn thì có thể đánh hai lần.</li><li>Thú cưng đứng trước mặt bạn, thỉnh thoảng tự đỡ đòn. Lệnh Hộ Chủ thì cả hiệp đó đỡ thay.</li><li>Tiềm năng, kỹ năng, chiêu bị động và chiêu tự động nằm trong bảng Đội hình.</li><li>Bang hội<span class="chi-may"> (phím H)</span>: lập cờ, chọn ba tâm pháp, công mười thành. Trong phòng thì rủ cả phòng cùng đánh.</li><li>Trong trận: Auto là máy đánh thay, Bỏ qua là lướt nhanh tới hết hiệp.</li><li>Số nhỏ ở góc chiêu là nội lực phải tốn. Đánh và bị đánh đều tăng nộ, đủ 100% thì ra được tuyệt chiêu.</li><li>Ngũ hành: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thuỷ, Thuỷ khắc Hoả, Hoả khắc Kim. Khắc thì đau thêm 30%.</li><li>Tương sinh: Mộc sinh Hoả, Hoả sinh Thổ, Thổ sinh Kim, Kim sinh Thuỷ, Thuỷ sinh Mộc. Trong một hiệp, người sau đánh cùng một địch theo đúng thứ tự đó là Liên kích: đau thêm 10%, nối tiếp thì cộng dồn tới 40%. Địch cũng làm được.</li><li>Trùm vận công ở hiệp 3, 7, 11…: thanh tím hiện dưới tên. Dồn đòn làm cạn thanh, làm nó choáng hay đóng băng là phá được thế, nó mất lượt và vỡ giáp. Không kịp thì bấm Phòng thủ, chịu một nửa.</li><li>Mỗi trùm vận công ra một chiêu riêng: có trùm đốt cả đội, có trùm chém một hàng, có trùm hút máu. Phá được thế thì cả đội thêm nộ.</li><li>Con số dưới thanh máu địch là sát thương dự kiến của chiêu đang chọn. ▲ xanh là khắc được nó, ▼ đỏ là bị nó khắc.</li><li>Quân lệnh (nút Lệnh trong trận<span class="chi-may">, phím X</span>): Dồn đòn thì đồng đội đánh cùng địch bạn nhắm, Giữ đội thì lo hồi máu và lá chắn trước.</li><li>Ngũ Hành Trận, Võ Đài và Vạn Yêu Lục nằm trong Thử thách.</li><li>Kỳ ngộ: tìm người có dấu ? màu xanh ở mỗi vùng, chọn cách giúp để nhận danh hiệu. Xem sổ trong Thử thách.</li><li>Hồi Đan miễn phí, dùng xong chờ 4 hiệp. Hồi 45% máu cho một người còn đứng.</li><li class="chi-may">Phím tắt: Q đội hình, B trang bị, T thử thách, M bản đồ, R cưỡi thú. Trong trận: phím 1–9 chọn chiêu, bấm lần nữa để ra đòn.</li></ul><p class="ghi-chu">Nhân vật, tên và bản đồ trong game do web này tự đặt. Mô hình 3D: Quaternius, Kenney (CC0). Biểu tượng: game-icons.net (CC BY 3.0).</p>`;
    const am = () => {
      Nhac.dat(+$("cd-am").value, +$("cd-nhac").value);
    };
    $("cd-am").onchange = () => {
      am();
      Nhac.phat("mo");
    };
    $("cd-nhac").oninput = am;
    h.firstChild.after(MucHinh.hang(h, { dangChoi: () => !!phong.net }));
    $("cd-tap").onclick = (e) => {
      tapLai();
      e.target.textContent = "Đã bật, vào trận là có chỉ dẫn";
    };
    let hoi = false;
    $("cd-xoa").onclick = (e) => {
      if (!hoi) {
        hoi = true;
        e.target.textContent = "Mất hết tiến độ. Bấm lần nữa để chắc chắn";
        return;
      }
      localStorage.removeItem(KHOA);
      ban = true;
      removeEventListener("pagehide", luu);
      location.reload();
    };
  });
}
