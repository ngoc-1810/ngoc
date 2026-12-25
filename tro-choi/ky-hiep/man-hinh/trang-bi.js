// Bắc Nam Truyền Kỳ: trang bị.

function macBo(b) {
  for (const o in D.O) if (o !== "pet" && o !== "thu") G.do[o].b = b;
}
let ngocChon = Object.keys(D.NGOC)[0],
  anhThan = "";
// Chữ của một dòng chỉ số riêng theo sức của món đang xem.
const dongChu = (k, m) => {
  const [ten, cs] = D.DONG[k],
    [c, v] = Object.entries(cs)[0],
    x = v * KH.diemMon(m) * (["chi", "ne", "khang"].includes(c) ? 1 : 100);
  return `${ten} +${x.toFixed(2).replace(/0$/, "").replace(".", ",")}%`;
};
let phuChon = Object.keys(D.PHU_MA)[0];
function moDo(o = "") {
  bang(
    "Trang bị",
    (h, the) => {
      const lai = () => NhapVai.veLai(),
        doi = () => {
          macTa();
          doiXong();
          lai();
        },
        vk = D.PHAI[G.doi[0].p].vk,
        hinhMon = (k, m = G.do[k]) =>
          k === "pet" || k === "thu"
            ? `<img src="anh/${k}-${m.b}.webp" alt="">`
            : m.pm
              ? `<span class="phu-ma" style="--pm:${D.PHU_MA[m.pm][2]}">${KHVP.hinh(k, m, vk)}</span>`
              : KHVP.hinh(k, m, vk),
        tenMon = (k) => (k === "pet" ? D.PET[G.do[k].b][0] : k === "thu" ? D.THU[G.do[k].b][0] : D.BO[G.do[k].b].ten);
      if (the === "bo") {
        h.innerHTML = `<p class="ghi-chu">Mặc bộ nào thì phẩm chất và cường hoá của từng món vẫn giữ. Bộ mới mở bằng KNB. Đồng đội mặc bộ riêng của họ, xem ở Tổ đội. Muốn trộn hai bộ thì sang thẻ Từng món.</p><div class="luoi bo-ds"></div>`;
        const dem = KH.congDo(G.do).dem;
        for (const [k, b] of Object.entries(D.BO)) {
          const e = document.createElement("button");
          e.type = "button";
          e.className = "o";
          e.style.setProperty("--b", mau(b.mau));
          e.setAttribute("aria-pressed", (dem[k] || 0) >= 12);
          e.innerHTML = `<b>${b.ten}</b><div class="bay">${["vukhi", "mu", "ao", "canh", "ngoc"].map((o2) => hinhMon(o2, { b: k, p: 5, c: 16 })).join("")}</div><small>Đang mặc ${dem[k] || 0}/16</small><small>6 món: ${b.b1[0]}</small><small>12 món: ${b.b2[0]}</small>`;
          e.onclick = () => {
            macBo(k);
            bao(`Đã mặc cả bộ ${b.ten}`, "vui");
            Nhac.phat("tien");
            doi();
          };
          h.lastChild.append(KhoDo.gan(e, "bo", k, "bộ " + b.ten));
        }
      } else if (the === "mon" && o) {
        const m = G.do[o],
          [, cs] = D.O[o],
          kho = o === "pet" ? D.PET : o === "thu" ? D.THU : D.BO,
          TEN = { mau: "Máu", cong: "Công", thu: "Thủ", nhanh: "Nhanh", nl: "Nội lực", chi: "Chí mạng", ne: "Né" };
        h.innerHTML = `<div class="hang"><button class="phu nho" type="button" data-lui>‹ Tất cả ô</button></div><div class="tt-lon mon-to" style="--p:${D.PHAM[m.p][1]}">${hinhMon(o)}<div><b>${co(D.BO, m.b) ? KHVP.ten(o, m, vk) : tenMon(o)} +${m.c}</b><p class="ghi-chu"><b style="color:${D.PHAM[m.p][1]}">${D.PHAM[m.p][0]}</b> · ${Object.entries(
          cs,
        )
          .map(([k, v]) => `${TEN[k]} +${k === "chi" || k === "ne" ? Math.round(v * KH.diemMon(m)) : Math.round(v * KH.diemMon(m) * 100)}%`)
          .join(", ")}</p>${
          m.n?.some(Boolean)
            ? `<p class="ghi-chu">Ngọc: ${m.n
                .filter(Boolean)
                .map((x) => D.NGOC[x][0])
                .join(", ")}</p>`
            : ""
        }${m.pm ? `<p class="ghi-chu">Phù ma: ${D.PHU_MA[m.pm].slice(0, 2).join(", ")}</p>` : ""}${m.k ? `<p class="ghi-chu">Ép chiêu: ${D.BI_DONG[m.k]?.[0] || D.CHIEU[m.k].ten}</p>` : ""}</div></div><h3>${o === "pet" ? "Chọn thú cưng" : o === "thu" ? "Chọn thú cưỡi" : "Chọn bộ"}</h3><div class="luoi" style="--o:104px"></div>${o === "pet" ? '<h3>Tư chất</h3><div class="luoi tc" style="--o:150px"></div><h3>Chiêu của thú (mang tối đa ba, Hộ Chủ có sẵn)</h3><div class="luoi ch" style="--o:230px"></div>' : ""}${
          co(D.BO, m.b)
            ? `<h3>Chỉ số riêng của món này</h3><div class="hang dong-cs">${KH.dongCua(o, m)
                .map(
                  (k, i) =>
                    `<select aria-label="Dòng ${i + 1}" data-l="${i}">${Object.keys(D.DONG)
                      .map((x) => `<option value="${x}" ${x === k ? "selected" : ""}>${dongChu(x, m)}</option>`)
                      .join("")}</select>`,
                )
                .join(
                  "",
                )}<button class="chinh nho" type="button" data-tay>Tẩy luyện · ${KhoDo.chu(TAY)}</button><small>Tự chọn một dòng: ${KhoDo.chu(CHON_DONG)}</small>${m.l ? '<button class="phu nho" type="button" data-goc>Như ban đầu</button>' : ""}</div>`
            : ""
        }${o === "thoitrang" ? '<h3>Dáng y phục</h3><div class="luoi yphuc" style="--o:96px"></div><h3>Màu nhuộm</h3><div class="pham nhuom"></div>' : ""}<h3>${o === "pet" ? "Số sao" : "Phẩm chất"}</h3><div class="pham"></div><h3>Cường hoá +${m.c}, luôn thành công</h3><div class="hang">${m.c < D.CUONG ? `<button class="chinh" data-c type="button">Lên +${m.c + 1} · ${KhoDo.chu(giaCuong(m.c))}</button>` : ""}<span class="ghi-chu">Bạn có ${KhoDo.chu(KhoDo.xu)}. Hạ quái cũng có lúc nhặt được đá cường hoá.</span></div>`;
        h.querySelector("[data-lui]").onclick = () => {
          o = "";
          lai();
        };
        for (const e of h.querySelectorAll("[data-l]"))
          e.onchange = () => {
            if (!KhoDo.tra(CHON_DONG)) return lai();
            m.l = [...KH.dongCua(o, m)];
            m.l[e.dataset.l] = e.value;
            Nhac.phat("mo");
            doi();
          };
        const tay = h.querySelector("[data-tay]"),
          goc = h.querySelector("[data-goc]");
        if (tay)
          tay.onclick = () => {
            if (!KhoDo.tra(TAY)) return;
            m.l = Object.keys(D.DONG)
              .sort(() => Math.random() - 0.5)
              .slice(0, 3);
            Nhac.phat("len");
            doi();
          };
        if (goc)
          goc.onclick = () => {
            m.l = null;
            Nhac.phat("mo");
            doi();
          };
        const l = h.querySelector(".luoi");
        for (const [k, b] of Object.entries(kho)) {
          const e = document.createElement("button");
          e.type = "button";
          e.className = "o";
          e.setAttribute("aria-pressed", k === m.b);
          if (kho === D.BO) {
            e.style.setProperty("--mau", mau(b.mau));
            e.innerHTML = `${hinhMon(o, { ...m, b: k })}<span>${b.ten}</span>`;
          } else
            e.innerHTML = `<img src="anh/${o}-${k}.webp" alt=""><span>${b[0]}</span>${o === "pet" ? `<small>${{ danh: "Đánh phụ", hoi: "Hồi máu", khien: "Lá chắn", no: "Tăng nộ" }[b[3]]}</small>` : ""}`;
          e.onclick = () => {
            m.b = k;
            Nhac.phat("mo");
            if (kho !== D.BO && !ban) taoNgua();
            doi();
          };
          l.append(KhoDo.gan(e, kho === D.BO ? "bo" : o, k, kho === D.BO ? "bộ " + b.ten : b[0]));
        }
        if (o === "thoitrang") {
          const toi = G.doi[0];
          for (const [k, ten] of [["", "Theo phái"], ...Object.entries(D.TRANG)]) {
            const e = document.createElement("button"),
              x = { ...G.do, thoitrang: { ...m, y: k || null } };
            e.type = "button";
            e.className = "o";
            e.setAttribute("aria-pressed", (m.y || "") === k);
            e.innerHTML = `<img src="${anhNv(toi.nv, toi.p, x)}" alt=""><span>${ten}</span>`;
            e.onclick = () => {
              m.y = k || null;
              Nhac.phat("mo");
              doi();
            };
            h.querySelector(".yphuc").append(KhoDo.gan(e, "yphuc", k, ten));
          }
          for (const [k, [ten, c]] of [["", ["Màu gốc", 0x8a8a8a]], ...Object.entries(D.NHUOM)]) {
            const e = document.createElement("button");
            e.type = "button";
            e.style.setProperty("--p", mau(c));
            e.textContent = ten;
            e.setAttribute("aria-pressed", (m.nh || "") === k);
            e.onclick = () => {
              m.nh = k || null;
              Nhac.phat("mo");
              doi();
            };
            h.querySelector(".nhuom").append(KhoDo.gan(e, "nhuom", k, "màu " + ten));
          }
        }
        if (o === "pet") {
          for (const [k, [ten, ta]] of Object.entries(D.TU_CHAT)) {
            const e = document.createElement("button");
            e.type = "button";
            e.className = "o";
            e.setAttribute("aria-pressed", k === m.tc);
            e.innerHTML = `<span>${ten}</span><small>${ta}</small>`;
            e.onclick = () => {
              m.tc = k;
              Nhac.phat("mo");
              doi();
            };
            h.querySelector(".tc").append(KhoDo.gan(e, "tuchat", k, "tư chất " + ten));
          }
          for (const k of D.HOC_THU) {
            const C = D.CHIEU[k],
              e = document.createElement("button");
            e.type = "button";
            e.className = "o mon-chieu";
            e.setAttribute("aria-pressed", m.ch.includes(k));
            e.innerHTML = `${BT(C.bt)}<span>${C.ten}${C.cho ? ` · chờ ${C.cho}` : ""}</span><small>${KHTran.moTa(k)}</small>`;
            e.onclick = () => {
              if (m.ch.includes(k)) {
                if (m.ch.length < 2) return bao("Phải giữ ít nhất một chiêu.");
                m.ch = m.ch.filter((x) => x !== k);
              } else {
                if (m.ch.length > 2) return bao("Đã đủ 3 chiêu, bỏ bớt một chiêu trước.");
                m.ch.push(k);
              }
              Nhac.phat("bam");
              doi();
            };
            h.querySelector(".ch").append(KhoDo.gan(e, "chieuthu", k, "chiêu " + C.ten));
          }
        }
        D.PHAM.forEach(([t, c], i) => {
          const e = document.createElement("button");
          e.type = "button";
          e.style.setProperty("--p", c);
          e.textContent = o === "pet" ? "★".repeat(i + 1) : t;
          e.setAttribute("aria-label", t);
          e.setAttribute("aria-pressed", i === m.p);
          e.disabled = i < m.p || i > m.p + 1;
          if (i === m.p + 1) e.textContent += " · " + KhoDo.chu(giaPham(m.p));
          e.onclick = () => {
            if (i === m.p || !KhoDo.tra(giaPham(m.p))) return;
            m.p = i;
            Nhac.phat("tien");
            doi();
          };
          h.querySelector(".pham:not(.nhuom)").append(e);
        });
        for (const e of h.querySelectorAll("[data-c]"))
          e.onclick = () => {
            if (!KhoDo.tra(giaCuong(m.c))) return;
            m.c++;
            Nhac.phat("tien");
            doi();
          };
      } else if (the === "ngoc") {
        const oN = KH.O_BO,
          dem = Object.fromEntries(
            Object.keys(D.NGOC).map((k) => [k, oN.reduce((t, k2) => t + G.do[k2].n.filter((x) => x === k).length, 0)]),
          ),
          vien = (k) => (k ? `<i class="ngoc" style="--n:${D.NGOC[k][2]}"></i>` : '<i class="ngoc"></i>');
        h.innerHTML = `<p class="ghi-chu">Mỗi món có hai lỗ, tất cả 32 viên. Chọn loại ngọc rồi bấm vào lỗ để khảm. Bấm lại đúng loại đó thì gỡ ra. Lực chiến: <b>${lucChien().toLocaleString("vi")}</b>.</p><div class="luoi loai" style="--o:104px"></div><div class="hang"><button class="chinh nho" type="button" data-het>Khảm hết ${D.NGOC[ngocChon][0]}</button><button class="phu nho" type="button" data-trong>Chỉ lấp lỗ trống</button><button class="phu nho" type="button" data-go>Gỡ hết</button></div><div class="luoi kham" style="--o:104px"></div>`;
        for (const [k, [ten, ta]] of Object.entries(D.NGOC)) {
          const e = document.createElement("button");
          e.type = "button";
          e.className = "o";
          e.setAttribute("aria-pressed", k === ngocChon);
          e.innerHTML = `${vien(k)}<span>${ten}</span><small>${ta}</small><small>Đang khảm ${dem[k]}</small>`;
          e.onclick = () => {
            ngocChon = k;
            Nhac.phat("bam");
            lai();
          };
          h.querySelector(".loai").append(KhoDo.gan(e, "ngoc", k, ten));
        }
        for (const k of oN) {
          const m = G.do[k],
            e = document.createElement("div");
          e.className = "o";
          e.innerHTML = `${hinhMon(k)}<span>${D.O[k][0]}</span><div>${m.n.map((x, i) => `<button type="button" data-i="${i}" aria-label="${D.O[k][0]}, lỗ ${i + 1}: ${x ? D.NGOC[x][0] : "trống"}">${vien(x)}</button>`).join("")}</div>`;
          for (const b of e.querySelectorAll("button"))
            b.onclick = () => {
              const i = Number(b.dataset.i);
              m.n[i] = m.n[i] === ngocChon ? null : ngocChon;
              Nhac.phat(m.n[i] ? "tien" : "bam");
              doi();
            };
          h.querySelector(".kham").append(e);
        }
        const het = (f) => () => {
          for (const k of oN) G.do[k].n = G.do[k].n.map(f);
          Nhac.phat("tien");
          doi();
        };
        h.querySelector("[data-het]").onclick = het(() => ngocChon);
        h.querySelector("[data-trong]").onclick = het((x) => x || ngocChon);
        h.querySelector("[data-go]").onclick = het(() => null);
      } else if (the === "phu") {
        const la = (k) => `<i class="la-phu" style="--n:${k ? D.PHU_MA[k][2] : "transparent"}">${k ? "符" : ""}</i>`,
          oN = KH.O_BO;
        h.innerHTML = `<p class="ghi-chu">Mỗi món vẽ được một lá phù, vũ khí toả sáng theo màu phù. Số ghi là khi món đạt Vô Song +16. Lực chiến: <b>${lucChien().toLocaleString("vi")}</b>.</p><div class="luoi loai" style="--o:128px"></div><div class="hang"><button class="chinh nho" type="button" data-het>Vẽ hết ${D.PHU_MA[phuChon][0]}</button><button class="phu nho" type="button" data-go>Xoá hết phù</button></div><div class="luoi" style="--o:104px"></div>`;
        for (const [k, [ten, ta]] of Object.entries(D.PHU_MA)) {
          const e = document.createElement("button");
          e.type = "button";
          e.className = "o";
          e.setAttribute("aria-pressed", k === phuChon);
          e.innerHTML = `${la(k)}<span>${ten}</span><small>${ta}</small><small>Đang vẽ ${oN.filter((x) => G.do[x].pm === k).length}</small>`;
          e.onclick = () => {
            phuChon = k;
            Nhac.phat("bam");
            lai();
          };
          h.querySelector(".loai").append(KhoDo.gan(e, "phu", k, ten));
        }
        for (const k of oN) {
          const m = G.do[k],
            e = document.createElement("button");
          e.type = "button";
          e.className = "o";
          e.innerHTML = `${hinhMon(k)}<span>${D.O[k][0]}</span><small>${m.pm ? D.PHU_MA[m.pm][0] : "Chưa có phù"}</small>`;
          e.onclick = () => {
            m.pm = m.pm === phuChon ? null : phuChon;
            Nhac.phat(m.pm ? "lua" : "bam");
            doi();
          };
          h.lastChild.append(e);
        }
        const het = (x) => () => {
          for (const k of oN) G.do[k].pm = x;
          Nhac.phat("lua");
          doi();
        };
        h.querySelector("[data-het]").onclick = het(phuChon);
        h.querySelector("[data-go]").onclick = het(null);
      } else if (the === "ep") {
        const ten = (k) => (co(D.BI_DONG, k) ? D.BI_DONG[k][0] : D.CHIEU[k].ten),
          toi = G.doi[0],
          nhom = [
            ["Bị động", Object.keys(D.BI_DONG)],
            [`Chiêu ${an(toi.ten)} đang mang`, [...toi.ch, D.PHAI[toi.p].x]],
            ["Chiêu khác", Object.keys(D.CHIEU).filter((k) => D.CHIEU[k].p && !toi.ch.includes(k) && k !== D.PHAI[toi.p].x)],
          ];
        h.innerHTML = `<p class="ghi-chu">Năm món dưới đây mỗi món ép được một chiêu, mỗi lần ép ${KhoDo.chu(EP_CHIEU)}, gỡ ra không mất tiền. Món đạt Vô Song +16 thì chiêu đó thêm ${D.EP} cấp, vượt được mức ${KH.CAP_KN}. Nhiều món ép cùng một chiêu thì cộng dồn.</p><div class="hang"><button class="chinh nho" type="button" data-tu>Tự ép theo phái</button><button class="phu nho" type="button" data-go>Gỡ hết</button></div><div class="diem ep"></div>`;
        for (const o2 of D.O_EP) {
          const m = G.do[o2],
            e = document.createElement("div");
          e.innerHTML = `${hinhMon(o2)}<div><b>${KHVP.ten(o2, m, vk)}</b><small>${m.k ? `${ten(m.k)} +${Math.floor(D.EP * KH.diemMon(m) + 1e-9)} cấp` : "Chưa ép"}</small></div><select aria-label="Chiêu ép vào ${D.O[o2][0]}"><option value="">Không ép</option>${nhom.map(([t, ds]) => `<optgroup label="${t}">${ds.map((k) => `<option value="${k}" ${k === m.k ? "selected" : ""}>${ten(k)}</option>`).join("")}</optgroup>`).join("")}</select>`;
          e.querySelector("select").onchange = (x) => {
            const k = x.target.value || null;
            if (k && k !== m.k && !KhoDo.tra(EP_CHIEU)) return lai();
            m.k = k;
            Nhac.phat("tien");
            doi();
          };
          h.querySelector(".ep").append(e);
        }
        h.querySelector("[data-tu]").onclick = () => {
          const kn = KH.knCua(toi, G.c),
            manh = [...toi.ch].sort(
              (a, b) => (kn[b] || 0) - (kn[a] || 0) || D.CHIEU[b].he * D.CHIEU[b].lan - D.CHIEU[a].he * D.CHIEU[a].lan,
            );
          const ds = [manh[0], "cuongthan", "thietgiap", "binhkhi", "binhkhi"],
            moi = ds.filter((k, i) => G.do[D.O_EP[i]].k !== k).length;
          if (moi && !KhoDo.tra(moi * EP_CHIEU)) return;
          ds.forEach((k, i) => {
            G.do[D.O_EP[i]].k = k;
          });
          Nhac.phat("tien");
          doi();
        };
        h.querySelector("[data-go]").onclick = () => {
          for (const k of D.O_EP) G.do[k].k = null;
          doi();
        };
      } else {
        const toi = G.doi[0],
          cot = [
            ["vukhi", "mu", "mat", "ao", "gang", "dai"],
            ["canh", "choang2", "bongtai", "day", "nhan", "ngoc"],
            ["quan", "giay", "bua2", "thoitrang", "pet", "thu"],
          ];
        h.innerHTML = `<div class="mac-do"><div class="cot"></div><figure><img class="than" alt="${an(D.PHAI[toi.p].ten)} đang mặc đồ"><figcaption>${D.PHAI[toi.p].ten}<b>${lucChien().toLocaleString("vi")}</b></figcaption></figure><div class="cot"></div><div class="cot ngang"></div></div><p class="ghi-chu">Bấm một món để đổi bộ, chỉ số riêng, phẩm chất, cường hoá.</p>`;
        h.querySelectorAll(".cot").forEach((c, i) => {
          for (const k of cot[i]) {
            const m = G.do[k],
              e = document.createElement("button");
            e.type = "button";
            e.className = "o-do" + (m.c >= 10 ? " sang" : "");
            e.style.setProperty("--p", D.PHAM[m.p][1]);
            e.setAttribute("aria-label", `${D.O[k][0]}: ${tenMon(k)} +${m.c}, ${D.PHAM[m.p][0]}`);
            e.innerHTML = `${hinhMon(k)}<em>+${m.c}</em><small>${D.O[k][0]}</small>${
              m.n?.some(Boolean)
                ? `<i>${m.n
                    .filter(Boolean)
                    .map((x) => `<u style="background:${D.NGOC[x][2]}"></u>`)
                    .join("")}</i>`
                : ""
            }`;
            e.onclick = () => {
              o = k;
              lai();
            };
            c.append(e);
          }
        });
        const a = h.querySelector(".than");
        if (anhThan) a.src = anhThan;
        KHTran.chupThan(toi.nv, toi.p, G.do).then(
          (x) => {
            anhThan = x;
            a.src = x;
          },
          () => a.remove(),
        );
      }
    },
    {
      the: [
        ["mon", "Từng món"],
        ["bo", "Cả bộ"],
        ["ngoc", "Khảm ngọc"],
        ["phu", "Phù ma"],
        ["ep", "Ép chiêu"],
      ],
      dang: o ? "mon" : "bo",
    },
  );
}
