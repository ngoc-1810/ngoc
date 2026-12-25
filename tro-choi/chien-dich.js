// Chiến dịch 3 sao và trang bị (mở sẵn), dùng chung cho Loạn chiến và Chiến sĩ. Cổ Chiến dùng phần sảnh, không có trang bị. Đua xe chỉ dùng bảng màn và cách chấm (sảnh riêng ở dua-xe/su-nghiep.js). Sao và đồ đã lắp nằm trong hồ sơ (ho-so.js).
// Mỗi màn: đặt sẵn bản đồ, chế độ, độ khó…; sao 1 = thắng, sao 2 và 3 = hai điều kiện phụ. Qua một màn thì mở màn kế.
(function (root) {
  // Điều kiện phụ: [chữ, đạt chưa]. kq là kết quả trận: { thang, ha, chet, tg, trung, kk, dau, lo }, Đua xe: { thang, hang, tg, nga, boc, toc }, Cổ Chiến: { thang, ha, mat, tg }.
  const DK = {
    ha: (n) => [`Hạ từ ${n} mục tiêu`, (k) => k.ha >= n], chet: (n) => [`Mất nhiều nhất ${n} xe`, (k) => k.chet <= n], tg: (n) => [`Xong trong ${n / 60 | 0} phút${n % 60 ? ` ${n % 60} giây` : ""}`, (k) => k.tg <= n],
    trung: (n) => [`Bắn trúng từ ${n}%`, (k) => k.trung >= n], kk: (n) => [`Gọi ${n} lượt không kích`, (k) => k.kk >= n], dau: (n) => [`Trúng đầu ${n} lính`, (k) => k.dau >= n],
    mat: (n) => [`Mất dưới ${n} quân và dân`, (k) => k.mat < n],
    nhat: () => ["Về nhất", (k) => k.hang === 1], nga: (n) => [n ? `Té nhiều nhất ${n} lần` : "Không té lần nào", (k) => k.nga <= n], boc: (n) => [`Bốc đầu liền ${n} giây`, (k) => k.boc >= n], toc: (n) => [`Chạm ${n} km/h`, (k) => k.toc >= n],
    lo: (n) => (n ? [`Bị phát hiện nhiều nhất ${n} lần`, (k) => k.lo <= n] : ["Không bị phát hiện lần nào", (k) => k.lo === 0]),
  };
  const MAY_BAY = ["plane_tk", "plane", "heli", "plane_ck", "plane_no"];
  // [mã, tên, mô tả, thiết lập, hai điều kiện phụ, chỉ cho dùng (bỏ trống là tuỳ chọn; Đua xe: tên nhóm xe hoặc mã xe)]
  const lc = (bd, cd, kho, gio, tt) => ({ "ban-do": bd, "che-do": cd, kho, gio, tt }), cs = (bd, nv, kho, gio, tt) => ({ "ban-do": bd, nv, kho, gio, tt });
  // Cổ Chiến: bản đồ, kiểu chơi, đời bắt đầu, các bên máy [tên, dân tộc, đội, mức] (người chơi là đội 0, Đại Việt), chuyện sử kể khi thắng, số đợt (Thủ thành)
  const cc = (map, mode, age, may, su, dot) => ({ map, mode, age, may, su, dot });
  // Đua xe: nơi (mã khu, hoặc số mét đường thẳng), cảnh đường thẳng, trời, đường ướt, xe và tay nghề ba đối thủ
  const dx = (noi, canh, troi, uot, doi, gioi) => ({ noi, canh, troi, uot, doi, gioi });
  const VUA = ["zx25", "mt03", "r3", "ninja400", "cb500f"], GA_LON = ["sh350", "xmax"], SIEU = ["s1000rr", "zx10", "r1", "v4", "h2"];
  const MAN = {
    "loan-chien": [
      ["lc1", "Đổ bộ", "Quân ta vừa lên đảo. Phá Sở chỉ huy địch ở bờ bên kia.", lc("dao", "can-cu", 0, "ngay", "quang"), [["ha", 5], ["chet", 2]]],
      ["lc2", "Đồng cỏ hoàng hôn", "Chiếm và giữ ba cờ giữa cánh đồng trước khi trời tối.", lc("dong", "co", 0, "chieu", "quang"), [["ha", 5], ["tg", 720]]],
      ["lc3", "Trinh sát trong sương", "Sương dày, chỉ xe nhẹ mới luồn qua được. Bắn chắc từng phát.", lc("doi", "can-cu", 0, "ngay", "suong"), [["chet", 3], ["trung", 30]], ["tank_nhe", "tank_tg"]],
      ["lc4", "Làm chủ bầu trời", "Đường bộ bị chặn. Đánh hoàn toàn bằng máy bay.", lc("hiem", "can-cu", 1, "ngay", "quang"), [["ha", 8], ["chet", 4]], MAY_BAY],
      ["lc5", "Cờ trên cát", "Ba ốc đảo, ba lá cờ. Gọi không kích để mở đường.", lc("cat", "co", 1, "ngay", "quang"), [["kk", 1], ["tg", 720]]],
      ["lc6", "Pháo đài tuyết", "Bão tuyết. Chỉ xe giáp dày mới trụ nổi.", lc("tuyet", "can-cu", 1, "ngay", "mua"), [["ha", 8], ["chet", 2]], ["tank_nang", "tank_td"]],
      ["lc7", "Đêm trên đảo", "Đánh đêm, bật đèn mà đi. Đừng phí đạn.", lc("dao", "co", 1, "dem", "quang"), [["ha", 7], ["trung", 35]]],
      ["lc8", "Mưa hoả tiễn", "Cả đội chỉ còn pháo tên lửa. Giữ khoảng cách, dội từ xa.", lc("dong", "can-cu", 1, "chieu", "mua"), [["ha", 8], ["chet", 3]], ["arty_tl"]],
      ["lc9", "Giành đồi cao", "Địch đã mạnh hơn hẳn. Cướp cờ thật nhanh.", lc("doi", "co", 2, "ngay", "quang"), [["kk", 2], ["tg", 720]]],
      ["lc10", "Cánh quạt trong đêm", "Trực thăng bay luồn hẻm núi giữa đêm sương.", lc("hiem", "can-cu", 2, "dem", "suong"), [["ha", 15], ["chet", 4]], ["heli"]],
      ["lc11", "Bão cát thép", "Trận xe tăng lớn nhất trên sa mạc.", lc("cat", "can-cu", 2, "chieu", "quang"), [["ha", 12], ["chet", 4]], ["tank_nhe", "tank", "tank_nang", "tank_td"]],
      ["lc12", "Trận cuối cùng", "Đêm, bão tuyết, địch dốc hết quân. Thắng là qua nửa đầu chiến dịch.", lc("tuyet", "co", 2, "dem", "mua"), [["ha", 10], ["chet", 4]]],
      ["lc13", "Bám đuôi", "Địch rút về đồng cỏ. Đuổi theo trước khi chúng kịp đào hào.", lc("dong", "co", 1, "ngay", "quang"), [["ha", 8], ["tg", 600]], ["tank_nhe", "tank", "heli"]],
      ["lc14", "Mắt bão trên biển", "Bão ập vào đảo. Sóng to, máy bay vẫn phải cất cánh.", lc("dao", "can-cu", 2, "chieu", "mua"), [["ha", 12], ["chet", 4]], MAY_BAY],
      ["lc15", "Hẻm núi không lối về", "Ba lá cờ trong hẻm sâu, bên nào cũng có xe diệt tăng nằm chờ.", lc("hiem", "co", 2, "chieu", "suong"), [["ha", 10], ["trung", 35]], ["tank_td", "tank_nang", "tank_tg"]],
      ["lc16", "Ném bom ban ngày", "Phá Sở chỉ huy bằng máy bay ném bom, pháo phòng không dày đặc.", lc("doi", "can-cu", 2, "ngay", "quang"), [["ha", 12], ["chet", 5]], ["plane_ck", "plane_no"]],
      ["lc17", "Sa mạc trắng đêm", "Đánh giành ốc đảo cuối cùng, không đèn, không tiếp viện.", lc("cat", "co", 2, "dem", "quang"), [["kk", 2], ["chet", 4]]],
      ["lc18", "Hiệp ước", "Trận sau cùng trên tuyết. Phá Sở chỉ huy là địch phải ngồi vào bàn ký.", lc("tuyet", "can-cu", 2, "chieu", "mua"), [["ha", 15], ["chet", 3]]],
    ],
    "chien-si": [
      ["cs1", "Bóng trong rừng", "Lẻn vào rừng, lấy tập tài liệu rồi quay ra.", cs("rung", "tai-lieu", 0, "ngay", "quang"), [["lo", 1], ["lo", 0]]],
      ["cs2", "Người đội mũ đỏ", "Chỉ huy địch đang ở căn cứ trên đồi. Tìm và hạ hắn.", cs("doi", "am-sat", 0, "ngay", "quang"), [["dau", 1], ["tg", 720]]],
      ["cs3", "Đón đồng đội về", "Tù binh bị giữ giữa đồng cỏ. Dẫn người đó về điểm rút.", cs("dong", "cuu", 0, "chieu", "quang"), [["lo", 1], ["tg", 900]]],
      ["cs4", "Sấm trên cát", "Không cần lén lút. Xông vào, đặt bom, phá hết.", cs("cat", "pha", 0, "ngay", "quang"), [["ha", 6], ["trung", 25]], ["ak", "smg", "lmg"]],
      ["cs5", "Một phát trong đêm", "Chỉ có súng tỉa. Kiên nhẫn chờ đúng lúc.", cs("rung", "am-sat", 1, "dem", "quang"), [["dau", 2], ["lo", 0]], ["sniper", "dmr"]],
      ["cs6", "Giữ chốt tuyết", "Căn cứ vừa chiếm được. Chặn năm đợt phản công.", cs("tuyet", "thu", 1, "ngay", "quang"), [["dau", 5], ["trung", 30]]],
      ["cs7", "Sương che lối", "Đêm sương dày: bạn khó thấy địch, địch cũng khó thấy bạn.", cs("dong", "tai-lieu", 1, "dem", "suong"), [["lo", 0], ["tg", 600]]],
      ["cs8", "Đánh giáp lá cà", "Chỉ được mang súng bắn gần. Áp sát mà đánh.", cs("doi", "pha", 1, "chieu", "quang"), [["ha", 8], ["tg", 900]], ["shotgun", "smg"]],
      ["cs9", "Ốc đảo giam người", "Cứu tù binh ngay dưới ánh đèn pha.", cs("cat", "cuu", 1, "dem", "quang"), [["lo", 1], ["ha", 5]]],
      ["cs10", "Săn trong bão tuyết", "Gió mạnh, đạn dạt. Tính kỹ rồi hãy bóp cò.", cs("tuyet", "am-sat", 1, "ngay", "mua"), [["dau", 3], ["lo", 1]], ["sniper", "dmr", "rifle"]],
      ["cs11", "Đêm mưa phá trại", "Tiếng mưa át tiếng chân. Phá ba mục tiêu mà không ai hay.", cs("rung", "pha", 2, "dem", "mua"), [["lo", 0], ["tg", 900]]],
      ["cs12", "Chốt chặn cuối", "Năm đợt, địch tinh nhuệ. Không lùi một bước.", cs("doi", "thu", 2, "chieu", "quang"), [["dau", 10], ["trung", 30]]],
      ["cs13", "Kẻ chỉ điểm", "Có người bán tin cho địch. Lấy lại bản danh sách trước khi nó tới tay chỉ huy.", cs("cat", "tai-lieu", 1, "chieu", "suong"), [["lo", 0], ["tg", 720]]],
      ["cs14", "Con tin trên tuyết", "Người bán tin hoá ra bị ép: gia đình đang bị giữ trên đỉnh tuyết.", cs("tuyet", "cuu", 2, "dem", "mua"), [["lo", 1], ["dau", 4]]],
      ["cs15", "Cầu dao", "Phá ba trạm điện để cả vùng tối đèn trước đêm tổng tấn công.", cs("dong", "pha", 2, "chieu", "quang"), [["ha", 10], ["tg", 840]], ["rifle", "ak", "smg"]],
      ["cs16", "Người thứ hai đội mũ đỏ", "Kẻ bị hạ hôm trước chỉ là người đóng thế. Đêm nay mới là hắn.", cs("cat", "am-sat", 2, "dem", "quang"), [["dau", 4], ["lo", 0]], ["sniper", "dmr"]],
      ["cs17", "Trụ lại chờ sáng", "Cả tiểu đoàn địch đi tìm chỉ huy của chúng. Giữ rừng tới khi trực thăng tới.", cs("rung", "thu", 2, "dem", "suong"), [["dau", 10], ["trung", 30]]],
      ["cs18", "Về nhà", "Tập hồ sơ cuối cùng ghi tên những người còn sống. Lấy nó, rồi cả đội cùng về.", cs("doi", "tai-lieu", 2, "chieu", "mua"), [["lo", 0], ["tg", 600]]],
    ],
    "co-chien": [
      ["cc1", "Dựng làng Văn Lang", "Bộ lạc bên kia rừng dòm ngó đất làng. Đánh lui họ.", cc("land", "outpost", 0, [["Bộ lạc Bắc", "shang", 1, 0]], "Tương truyền các vua Hùng dựng nước Văn Lang, đóng đô ở Phong Châu."), [["mat", 30], ["tg", 1800]]],
      ["cc2", "Thánh Gióng", "Giặc Ân kéo tới từng đợt. Giữ làng cho tới đợt cuối.", cc("land", "waves", 1, [["Giặc Ân", "shang", 1, 0]], "Truyền thuyết kể Thánh Gióng phá giặc Ân đời Hùng Vương thứ sáu, rồi cưỡi ngựa sắt bay lên trời ở núi Sóc.", 8), [["mat", 40], ["mat", 20]]],
      ["cc3", "Thành Cổ Loa", "Xây tường, dựng chòi, chặn quân Tần.", cc("land", "waves", 2, [["Quân Tần", "shang", 1, 0]], "Người Việt dưới quyền Thục Phán đẩy lui quân Tần. Thục Phán lên ngôi An Dương Vương, xây thành Cổ Loa.", 9), [["mat", 60], ["mat", 30]]],
      ["cc4", "Hai Bà Trưng", "Trưng Nhị đánh cùng bạn. Đuổi Tô Định về nước.", cc("land", "rich", 1, [["Trưng Nhị", "daiviet", 0, 1], ["Tô Định", "shang", 1, 1]], "Mùa xuân năm 40, Hai Bà Trưng khởi nghĩa ở Mê Linh, chiếm 65 thành, đuổi Tô Định về nước."), [["mat", 40], ["tg", 1500]]],
      ["cc5", "Bà Triệu cưỡi voi", "Một mình chống quân Ngô. Có voi thì mạnh.", cc("land", "rich", 2, [["Quân Ngô", "shang", 1, 1]], "Năm 248, Bà Triệu nổi dậy ở Cửu Chân, cưỡi voi ra trận đánh quân Ngô."), [["mat", 40], ["ha", 60]]],
      ["cc6", "Đầm Dạ Trạch", "Hồ đầm chia cắt đường đi. Lợi dụng nước mà đánh quân Lương.", cc("lakes", "rich", 1, [["Quân Lương", "shang", 1, 1]], "Triệu Quang Phục dựa vào đầm Dạ Trạch đánh lâu dài, tới năm 550 thì đuổi được quân Lương."), [["mat", 50], ["tg", 1500]]],
      ["cc7", "Bạch Đằng 938", "Quân Nam Hán vào bằng đường biển. Dựng bến, đóng thuyền chiến.", cc("coast", "rich", 1, [["Nam Hán", "shang", 1, 1]], "Cuối năm 938, Ngô Quyền cắm cọc nhọn trên sông Bạch Đằng, phá tan quân Nam Hán, mở ra thời kỳ độc lập lâu dài."), [["mat", 50], ["tg", 2100]]],
      ["cc8", "Dẹp loạn sứ quân", "Ba sứ quân đánh lẫn nhau và đánh cả bạn. Thống nhất đất nước.", cc("land", "rich", 1, [["Sứ quân họ Kiều", "daiviet", 1, 1], ["Sứ quân họ Ngô", "daiviet", 2, 0], ["Sứ quân họ Đỗ", "daiviet", 3, 0]], "Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, lên ngôi Hoàng đế năm 968, đặt tên nước là Đại Cồ Việt."), [["ha", 80], ["tg", 1800]]],
      ["cc9", "Sông Như Nguyệt", "Quân Tống đông và mạnh. Giữ phòng tuyến tới cùng.", cc("land", "waves", 2, [["Quân Tống", "shang", 1, 1]], "Năm 1077, Lý Thường Kiệt giữ phòng tuyến sông Như Nguyệt, quân Tống phải rút về nước.", 10), [["mat", 100], ["mat", 60]]],
      ["cc10", "Phản công 1285", "Hai cánh quân Nguyên. Trần Quốc Toản đánh cùng bạn.", cc("land", "rich", 1, [["Trần Quốc Toản", "daiviet", 0, 2], ["Thoát Hoan", "mongol", 1, 1], ["Toa Đô", "mongol", 1, 1]], "Năm 1285, quân dân nhà Trần thắng ở Hàm Tử, Chương Dương, Tây Kết, đánh bật quân Nguyên lần thứ hai."), [["mat", 60], ["tg", 2400]]],
      ["cc11", "Bạch Đằng 1288", "Thuyền giặc rút ra biển. Chặn cho được Ô Mã Nhi.", cc("coast", "rich", 2, [["Ô Mã Nhi", "mongol", 1, 2]], "Năm 1288, Trần Hưng Đạo lại dùng bãi cọc trên sông Bạch Đằng, bắt sống Ô Mã Nhi, chấm dứt cuộc xâm lược thứ ba của quân Nguyên."), [["mat", 60], ["tg", 2100]]],
      ["cc12", "Thần tốc Đống Đa", "Kho đầy, quân mạnh, giặc cũng vậy. Đánh thật nhanh.", cc("land", "death", 2, [["Sầm Nghi Đống", "shang", 1, 2], ["Tôn Sĩ Nghị", "shang", 1, 2], ["Đô đốc Long", "daiviet", 0, 2]], "Mùng 5 Tết Kỷ Dậu 1789, quân Tây Sơn của vua Quang Trung hạ đồn Ngọc Hồi, Đống Đa, giải phóng Thăng Long."), [["ha", 100], ["tg", 900]]],
    ],
    "dua-xe": [
      ["dx1", "Vòng mở màn", "Chiều vắng quanh Bến Thành. Làm quen cua và phanh.", dx("sai-gon", "", "chieu", 0, ["dream", "wave", "sirius"], [0.74, 0.8, 0.86]), [["nhat", 0], ["nga", 2]], ["Xe số"]],
      ["dx2", "Một cây số ven biển", "Đường thẳng tắp. Đề pa tốt là thắng.", dx(1000, "bien", "ngay", 0, ["scoopy", "vision", "lead"], [0.8, 0.88, 0.94]), [["nhat", 0], ["toc", 95]], ["Xe ga"]],
      ["dx3", "Dọc sông Hàn", "Đường hẹp, cua liên tục. Phanh sớm hơn bạn nghĩ.", dx("da-nang", "", "chieu", 0, ["wave", "rsx", "future"], [0.78, 0.84, 0.9]), [["nhat", 0], ["nga", 1]], ["Xe số"]],
      ["dx4", "Hai thì gào", "Xe hai thì trên đường sa mạc. Bốc đầu cho khán giả xem.", dx(1000, "sa-mac", "chieu", 0, ["rx135", "xipo", "yaz"], [0.86, 0.92, 0.97]), [["nhat", 0], ["boc", 5]], ["Xe 2 thì"]],
      ["dx5", "Chợ sáng đông xe", "Bến Thành giờ sáng, phố đầy xe cộ. Lách cho khéo.", dx("sai-gon", "", "ngay", 0, ["winner", "ex150", "raider"], [0.66, 0.72, 0.78]), [["nhat", 0], ["nga", 1]], ["Côn tay"]],
      ["dx6", "Hồ Gươm đêm", "Đêm Hà Nội vắng, chạy với đồng hồ.", dx("ha-noi", "", "dem", 0, ["ab125", "va125", "ab160"], [0.82, 0.88, 0.93]), [["nhat", 0], ["tg", 150]], ["Xe ga"]],
      ["dx7", "Phố ướt", "Mưa ở Đà Nẵng. Phanh gấp là trượt bánh.", dx("da-nang", "", "chieu", 1, ["winner", "exciter", "satria"], [0.8, 0.86, 0.92]), [["nhat", 0], ["nga", 0]], ["Côn tay"]],
      ["dx8", "Năm cây số", "Giữ ga dài trên cao tốc. Nhớ núp gió.", dx(5000, "cao-toc", "ngay", 0, ["mt03", "r3", "ninja400"], [0.9, 0.95, 0.99]), [["nhat", 0], ["toc", 165]], VUA],
      ["dx9", "Tay ga hạng nặng", "Hai chiếc ga ba trăm phân khối so găng quanh Bến Thành.", dx("sai-gon", "", "dem", 0, ["xmax", "sh350", "sh350"], [0.8, 0.85, 0.9]), [["nhat", 0], ["tg", 205]], GA_LON],
      ["dx10", "Hà Nội giờ cao điểm", "Mưa sáng, phố đông. Chậm mà chắc vẫn thắng.", dx("ha-noi", "", "ngay", 1, ["exciter", "winner", "raider"], [0.6, 0.66, 0.72]), [["nhat", 0], ["nga", 0]], ["Côn tay"]],
      ["dx11", "Bay trên sa mạc", "Năm cây số cho những chiếc nhanh nhất.", dx(5000, "sa-mac", "chieu", 0, ["r1", "s1000rr", "v4"], [0.87, 0.9, 0.93]), [["nhat", 0], ["toc", 280]], SIEU],
      ["dx12", "Vua phố Việt", "Đêm mưa, siêu mô tô, ba tay đua giỏi nhất. Chặng cuối.", dx("sai-gon", "", "dem", 1, ["zx10", "v4", "h2"], [0.8, 0.85, 0.9]), [["nhat", 0], ["nga", 0]], SIEU],
    ],
  };
  for (const g in MAN) MAN[g] = MAN[g].map(([id, ten, mo, dat, phu, chi], i) => ({ id, so: i + 1, ten, mo, dat, chi, dk: [[g === "dua-xe" ? "Về trong hai người đầu" : "Thắng trận", (k) => !!k.thang], ...phu.map(([d, n]) => DK[d](n))] }));

  // Trang bị: mỗi ô chọn một món, món nào cũng được này mất kia. he: hệ số nhân, dat: gán thẳng.
  const DO = {
    "loan-chien": [
      { ten: "Động cơ", ds: [{ ten: "Nguyên bản" }, { ten: "Tăng áp", he: { speed: 1.15, hp: 0.9 } }, { ten: "Mô-men lớn", he: { speed: 1.08, cd: 1.06 } }] },
      { ten: "Giáp", ds: [{ ten: "Nguyên bản" }, { ten: "Ốp thêm giáp", he: { hp: 1.22, speed: 0.88 } }, { ten: "Bỏ bớt giáp", he: { hp: 0.86, speed: 1.12 } }] },
      { ten: "Vũ khí", ds: [{ ten: "Nguyên bản" }, { ten: "Nạp nhanh", he: { cd: 0.84, dmg: 0.9 } }, { ten: "Nòng dài", he: { v: 1.2, cd: 1.08 } }, { ten: "Đạn nặng", he: { dmg: 1.2, cd: 1.18 } }] },
    ],
    "chien-si": [
      { ten: "Đầu nòng", ds: [{ ten: "Không lắp" }, { ten: "Giảm thanh", he: { noise: 0.35, v: 0.92 }, dat: { em: true } }, { ten: "Bù giật", he: { kick: 0.62, noise: 1.15 } }] },
      { ten: "Băng đạn", ds: [{ ten: "Thường" }, { ten: "Mở rộng", he: { ammo: 1.4, reload: 1.2 } }, { ten: "Thay nhanh", he: { reload: 0.68, ammo: 0.8 } }] },
      { ten: "Tay cầm", ds: [{ ten: "Thường" }, { ten: "Tay cầm đứng", he: { tan: 0.72, toc: 0.96 } }, { ten: "Báng nhẹ", he: { toc: 1.08, kick: 1.15 } }] },
      { ten: "Kính", ds: [{ ten: "Theo súng" }, { ten: "Kính 3×", he: { chum: 0.7, toc: 0.97 }, dat: { zoom: 3, scope: true }, mo: "Phóng 3 lần, chỉnh được cự ly", bo: ["dmr", "sniper", "shotgun", "saiga", "vss", "cungno", "barrett", "aug"] }] },
    ],
  };
  // Tên từng chỉ số và chiều nào là tốt, để viết ra "Tốc độ +15%".
  const CHU = { speed: ["Tốc độ", 1], hp: ["Độ bền", 1], cd: ["Thời gian nạp", -1], dmg: ["Sát thương", 1], v: ["Tốc độ đạn", 1], noise: ["Tiếng súng", -1], kick: ["Độ giật", -1], ammo: ["Số đạn", 1], reload: ["Thời gian thay đạn", -1], tan: ["Độ toả khi không ngắm", -1], toc: ["Tốc độ chạy", 1], chum: ["Độ toả khi ngắm", -1] };
  const moTa = (m) => Object.entries(m.he || {}).map(([k, h]) => { const p = Math.round((h - 1) * 100); return { chu: `${CHU[k][0]} ${p > 0 ? "+" : "−"}${Math.abs(p)}%`, tot: p * CHU[k][1] > 0 }; });
  // Mảng số thứ tự món đã lắp. Nhận cả dữ liệu lạ từ máy khác gửi tới: sai thì coi như đồ gốc.
  const chuanDo = (game, tb) => DO[game].map((o, i) => { const m = Array.isArray(tb) && Number.isInteger(tb[i]) ? o.ds[tb[i]] : null; return m ? tb[i] : 0; });
  function lap(game, tb, loai) { // gộp hệ số của mọi món đang lắp
    const he = {}, dat = {};
    chuanDo(game, tb).forEach((n, i) => { const m = DO[game][i].ds[n]; if (m.bo?.includes(loai)) return; for (const k in m.he) he[k] = (he[k] || 1) * m.he[k]; Object.assign(dat, m.dat); });
    return { h: (k) => he[k] || 1, dat };
  }
  function doXe(u, tb) { // Loạn chiến: trả bản sao phương tiện đã độ
    const { h } = lap("loan-chien", tb), sung = (w) => w && { ...w, cd: w.cd * h("cd"), dmg: w.dmg * h("dmg"), v: w.v * h("v") };
    return { ...u, hp: Math.round(u.hp * h("hp")), speed: u.speed * h("speed"), ...(u.vmax && { vmax: u.vmax * h("speed") }), weapon: sung(u.weapon), alt: sung(u.alt) };
  }
  function doSung(loai, w, tb) { // Chiến sĩ: trả bản sao khẩu súng đã lắp phụ kiện
    const { h, dat } = lap("chien-si", tb, loai);
    return { ...w, v: w.v * h("v"), noise: w.noise * h("noise"), kick: w.kick * h("kick"), ammo: Math.max(1, Math.round(w.ammo * h("ammo"))), reload: w.reload * h("reload"), spread: [w.spread[0] * h("tan"), w.spread[1] * h("chum")], toc: w.toc * h("toc"), ...dat };
  }

  const dem = (bit) => (bit & 1) + ((bit >> 1) & 1) + ((bit >> 2) & 1);
  // Sao của trận: thua thì không có sao nào. Trả về số bit (1, 2, 4).
  const cham = (man, kq) => (kq.thang ? man.dk.reduce((b, [, dat], i) => b | (dat(kq) ? 1 << i : 0), 0) : 0);
  const tong = (game, sao) => MAN[game].reduce((n, m) => n + dem(sao[m.id] || 0), 0);
  const mo = (game, sao, i) => i === 0 || !!sao[MAN[game][i - 1].id];
  const hinhSao = (bit) => "★".repeat(dem(bit)) + "☆".repeat(3 - dem(bit));
  const api = { MAN, DO, moTa, chuanDo, doXe, doSung, dem, cham, tong, mo, hinhSao };
  if (typeof module !== "undefined") { module.exports = api; return; }

  // ---------- Phần hiện trong sảnh ----------
  const E = (the, lop, chu) => { const e = document.createElement(the); if (lop) e.className = lop; if (chu !== undefined) e.textContent = chu; return e; };
  // o: { game, ten: tên nút mở trang bị, anh(man): ảnh nền, doi(): gọi khi đổi trang bị }
  api.tao = (o) => {
    const { game } = o, ds = MAN[game], doc = () => root.HoSo.doc(), sao = () => doc().sao, C = { man: null }; let veNut;
    C.tb = () => chuanDo(game, doc().tb[game]);
    C.anh = (id) => o.anh(ds.find((m) => m.id === id));
    C.chon = (id) => (C.man = ds.find((m) => m.id === id) || null);
    C.dangLam = () => { const s = sao(); return ds.find((m, i) => mo(game, s, i) && !s[m.id]) || ds.at(-1); }; // màn mới nhất chưa qua
    C.ke = () => { const m = C.man && ds[ds.indexOf(C.man) + 1]; // không chơi chiến dịch thì không có màn kế
      return m && mo(game, sao(), m.so - 1) ? m : null; };
    C.the = () => { const s = sao(); return ds.map((m, i) => ({ id: m.id, ten: `${m.so}. ${m.ten}`, nen: o.anh(m), nhan: mo(game, s, i) ? hinhSao(s[m.id] || 0) : "🔒", khoa: !mo(game, s, i) })); };
    C.tin = () => { const s = sao(), m = C.man, b = s[m.id] || 0; return { nhan: `Chiến dịch · ${tong(game, s)}/${ds.length * 3} sao`, ten: m.ten, mo: m.mo, so: m.dk.map(([chu], i) => [chu, null, b >> i & 1 ? "★" : "☆"]) }; };
    C.dichRa = () => C.man.dk.slice(1).map(([chu]) => chu).join(" · ");
    // Hết trận: ghi sao, vẽ bảng điều kiện vào ô kết quả. Trả về số sao mới.
    C.ket = (kq) => {
      let u = document.getElementById("ket-sao"); if (!u) { u = E("ul", "s-ket-sao"); u.id = "ket-sao"; document.getElementById("ket-mo").after(u); }
      u.hidden = !C.man; if (!C.man) return 0;
      const bit = cham(C.man, kq), cu = sao()[C.man.id] || 0, moi = dem(bit | cu) - dem(cu);
      if (moi) root.HoSo.sua((h) => { h.sao[C.man.id] = bit | cu; });
      u.replaceChildren(...C.man.dk.map(([chu], i) => { const li = E("li", bit >> i & 1 ? "co" : ""); li.append(E("i", "", bit >> i & 1 ? "★" : "☆"), E("span", "", chu)); return li; }));
      veNut(); return moi;
    };
    if (!DO[game]) { veNut = () => {}; addEventListener("hs-son", o.doi); return C; }
    // Nút và hộp trang bị
    const nut = E("button", "s-nut s-do"), hop = E("dialog", "s-hop s-trang-bi"), than = E("div", "s-than"), dau = E("header"), dong = E("button", "s-nut s-dong");
    nut.type = dong.type = "button"; dong.innerHTML = root.Sanh.HINH.dong; dong.setAttribute("aria-label", "Đóng"); hop.setAttribute("aria-label", o.ten);
    dau.append(E("h2", "", o.ten), dong); hop.append(dau, than); document.body.append(hop); document.querySelector(".s-thong").append(nut);
    hop.onclick = (e) => { if (e.target === hop || e.target.closest(".s-dong")) hop.close(); };
    veNut = () => { nut.innerHTML = root.Sanh.HINH.do; nut.append(E("span", "", o.ten)); };
    function veHop() {
      const tb = C.tb();
      than.replaceChildren(E("p", "", "Món lắp thêm mở sẵn. Món nào cũng được này mất kia, chơi online cũng dùng được."), ...DO[game].flatMap((o2, i) => {
        const hang = E("div", "s-mon"); hang.setAttribute("role", "group"); hang.setAttribute("aria-label", o2.ten);
        hang.append(...o2.ds.map((m, k) => {
          const b = E("button"); b.type = "button"; b.setAttribute("aria-pressed", String(tb[i] === k));
          b.append(E("b", "", m.ten)); if (m.mo) b.append(E("small", "tot", m.mo)); for (const t of moTa(m)) b.append(E("small", t.tot ? "tot" : "xau", t.chu)); if (!m.he) b.append(E("small", "", "Không đổi gì"));
          b.onclick = () => { root.HoSo.sua((h) => { const t = chuanDo(game, h.tb[game]); t[i] = k; h.tb[game] = t; }); for (const x of hang.children) x.setAttribute("aria-pressed", String(x === b)); o.doi(); };
          return b;
        }));
        return [E("h3", "", o2.ten), hang];
      }));
    }
    nut.onclick = () => { veHop(); hop.showModal(); };
    veNut(); addEventListener("hs-son", () => { veNut(); o.doi(); }); // nhập mã hồ sơ từ máy khác thì sao cũng đổi
    return C;
  };
  root.ChienDich = api;
})(typeof window === "undefined" ? globalThis : window);
