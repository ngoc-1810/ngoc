// Bắc Nam Truyền Kỳ: kỳ ngộ dọc đường và danh hiệu. Nhân vật, chuyện đều tự nghĩ.
((D) => {
  // Ba đức tính cộng theo lựa chọn
  const DUC = { nghia: ["Nghĩa", "#e0524a"], tri: ["Trí", "#4a9be0"], dung: ["Dũng", "#e0a030"] };
  // Mỗi vùng hai chuyện, chuyện sau hiện khi chuyện trước xong. Chỉ nối thêm vào cuối: bản lưu ghi theo số thứ tự.
  // [vùng, tên người, hình, y phục, [lời], [[lựa chọn, đức tính, lời kết, quái phải đánh nếu có] × 3]]
  const KY_NGO = [
    ["nguyen", "Bà Cụ Bán Nước", "mini_female_e", "lao", ["Quán tôi ba đời bán nước vối. Sáng nay có đứa trẻ uống xong bỏ chạy, để lại cái ví này. Trong ví nhiều tiền lắm."], [
      ["Đi tìm đứa trẻ trả lại", "nghia", "Đứa trẻ khóc oà. Ví là tiền thuốc của mẹ nó. Bà cụ rót thêm cho bạn một bát, không lấy tiền."],
      ["Xem kỹ trong ví có gì", "tri", "Trong ví có mảnh giấy ghi tên hiệu thuốc trên thành. Gửi về đó là xong, khỏi phải đuổi theo ai."],
      ["Có bọn quái rình cái ví, đánh chúng trước", "dung", "Bọn nhớt chạy tán loạn. Đứa trẻ nấp sau cây rơm từ nãy giờ, mắt sáng rực nhìn bạn.", ["nhothong", "nhothong", "nhot", "ongbay"]],
    ]],
    ["truc", "Người Thổi Sáo", "mini_male_c", "tuhiep", ["Ta thổi một khúc đã mười năm mà không nhớ đoạn cuối. Bạn nghe thử xem nó nên kết thế nào?"], [
      ["Nên kết thật khẽ, như người ta từ biệt", "nghia", "Người thổi sáo lặng đi. Hoá ra khúc ấy viết cho một người bạn đã khuất, và ông vừa nhớ ra."],
      ["Quay lại nốt đầu, thành một vòng tròn", "tri", "Tiếng sáo nối đuôi nhau, chim trong rừng cũng im nghe. Ông cười: thì ra nó chưa từng có đoạn cuối."],
      ["Kết bằng một tiếng thét!", "dung", "Lũ sói tưởng có người gọi, kéo tới cả đàn. Đánh xong, ông bảo đó là đoạn cuối vui nhất ông từng nghe.", ["soi", "soi", "soi", "soi", "soi"]],
    ]],
    ["dao", "Cô Lái Đò", "mini_female_c", "baba", ["Đò tôi chỉ chở được ba người, mà bên kia có bốn người bị thương. Sóng đang lên, không kịp đi hai chuyến."], [
      ["Tôi ở lại, nhường chỗ cho họ", "nghia", "Bạn ngồi trên bến chờ hết đêm. Sáng ra, cả bốn người chèo đò quay lại đón bạn."],
      ["Buộc thêm bè tre vào đuôi đò", "tri", "Bè nổi tốt hơn cả đò. Từ hôm ấy bến Anh Đào có đò đôi."],
      ["Tôi bơi theo đẩy đò", "dung", "Cua biển kẹp chân, sóng đánh vào mặt, nhưng đò cập bến trước khi trời tối.", ["cua", "cua", "cuop", "cua"]],
    ]],
    ["sa", "Người Gác Giếng", "mini_male_e", "nong", ["Giếng này chỉ còn đủ nước cho một đoàn. Đoàn buôn trả tôi vàng, đoàn lánh nạn thì không có gì."], [
      ["Cho đoàn lánh nạn", "nghia", "Đoàn buôn nhìn nhau rồi bỏ bớt hàng, chia lạc đà cho người lánh nạn. Không ai chết khát hôm ấy."],
      ["Đào sâu thêm, mạch còn ở dưới", "tri", "Cát ướt từ sải thứ ba. Người gác giếng ngồi thụp xuống: ông đã canh một cái giếng đầy suốt hai năm."],
      ["Xác ướp chặn mạch nước, xuống dọn", "dung", "Dưới đáy đúng là có kẻ nằm chặn. Kéo chúng lên xong, nước dâng tới miệng giếng.", ["xacuop", "xacuop", "bocap", "xacuop"]],
    ]],
    ["nui", "Thợ Rèn Mù", "mini_male_d", "cuong", ["Tôi rèn bằng tai. Trên giá có hai thanh gươm: một thanh thật, một thanh rỗng. Bạn chọn đi, chọn đúng thì tôi rèn cho xem."], [
      ["Xin chọn thanh rỗng để ông khỏi bán nhầm", "nghia", "Ông cười khà. Thanh rỗng là bài học trò ông làm, ông giữ vì thương nó."],
      ["Gõ nhẹ rồi nghe tiếng", "tri", "Tiếng trong là thép đặc, tiếng ngân dài là rỗng. Ông gật đầu: tai bạn học nghề được."],
      ["Đem cả hai ra chém đá", "dung", "Khối đá bay nổi giận! Hai thanh đều sứt mẻ, ông vẫn cười ngặt nghẽo.", ["daquai", "daquai", "chimda"]],
    ]],
    ["tuyet", "Đứa Bé Đắp Người Tuyết", "mini_female_d", "baba", ["Đắp giúp em với! Em muốn người tuyết giống bố, mà em quên mất bố cao bao nhiêu rồi."], [
      ["Đắp cao bằng mình, rồi choàng áo cho nó", "nghia", "Đứa bé ôm chân người tuyết một lúc lâu. Chiếc áo của bạn còn ở đó tới hết mùa đông."],
      ["Hỏi xem em đứng tới đâu trên người bố", "tri", "Tới thắt lưng! Vậy là tính ra được ngay. Người tuyết đứng đúng tầm, em nhận ra liền."],
      ["Tuyết Tinh giữ chỗ tuyết đẹp, sang đòi", "dung", "Tuyết Tinh thua cuộc, nhưng rồi tự mình bê tuyết tới. Hoá ra nó cũng muốn chơi.", ["nguoituyet", "nguoituyet", "soibang", "soibang"]],
    ]],
    ["ma", "Hồn Ma Lạc Đường", "mini_male_b", "thich", ["Ta chết trận đã lâu, chỉ muốn về quê. Mà quê ta tên gì ta cũng không nhớ, chỉ nhớ có mùi rạ cháy."], [
      ["Ngồi nghe ông kể tới sáng", "nghia", "Kể tới chuyện con trâu thì ông nhớ ra tên làng. Ông đi, để lại một vệt sáng về phía tây."],
      ["Mùi rạ cháy thì là Bình Nguyên Lạc Nhạn", "tri", "Ông sững người: đúng rồi, đồng làng ta! Bạn vẽ đường ra cổng thành cho ông."],
      ["Phá xiềng đang giữ ông lại", "dung", "Đám xác sống giữ xiềng gục xuống. Ông vái bạn một vái rồi tan vào sương.", ["xacsong", "xacsong", "xuongdao", "mamat"]],
    ]],
    ["lua", "Người Gánh Nước", "mini_female_a", "thuySi", ["Tôi gánh nước tưới cho một cái cây giữa Hoả Ngục. Ai cũng cười. Hôm nay cây ra nụ, mà tôi thì hết sức rồi."], [
      ["Gánh thay một chuyến", "nghia", "Nụ nở lúc bạn vừa đặt gánh xuống. Bông hoa nhỏ xíu, đỏ hơn cả lửa."],
      ["Xếp đá thành bóng râm và máng dẫn", "tri", "Hơi nước đọng trên đá tự chảy về gốc. Từ nay cây tự sống được."],
      ["Đuổi lũ quỷ con cứ dẫm lên gốc cây", "dung", "Lũ quỷ con chạy mất. Một con quay lại, rón rén đặt cạnh gốc cây một hòn than ấm.", ["quycon", "quycon", "quycon", "quyxanh"]],
    ]],
    ["long", "Người Vá Lưới", "mini_male_f", "nong", ["Lưới tôi mắc phải một con sứa phát sáng. Bán thì được giá, mà nó cứ nhấp nháy như đang gọi ai."], [
      ["Thả nó về", "nghia", "Đêm ấy cả vịnh sáng rực. Hàng nghìn con sứa nổi lên tiễn thuyền của bạn."],
      ["Nhấp đèn đáp lại xem nó nói gì", "tri", "Ba ngắn một dài. Nó chỉ chỗ có đá ngầm! Từ nay thuyền đi đêm khỏi sợ."],
      ["Bầy sứa tới đòi con, đứng ra chắn cho ông", "dung", "Đánh một hồi thì hai bên hiểu nhau. Con sứa nhỏ về với bầy, lưới cũng còn nguyên.", ["sua", "sua", "sua", "cua"]],
    ]],
    ["thien", "Cô Gái Đếm Sao", "mini_female_f", "tien", ["Hôm qua có chín trăm chín mươi chín ngôi sao. Hôm nay chỉ còn chín trăm chín mươi tám. Có ai thấy ngôi còn thiếu không?"], [
      ["Cùng cô đếm lại từ đầu", "nghia", "Đếm tới sáng thì đủ. Ngôi còn thiếu nằm ngay sau lưng cô, chờ cô quay lại."],
      ["Ngôi ấy chính là chỗ mình đang đứng", "tri", "Cô mở to mắt. Bao năm đếm sao, cô quên đếm nơi mình ngồi."],
      ["Sao Quái ngậm nó, tôi đi lấy", "dung", "Sao Quái nhả ra một đốm sáng. Cô treo nó lại lên trời, hơi lệch, nhưng đẹp.", ["saoquai", "saoquai", "dudanh", "solan"]],
    ]],
    ["nguyen", "Bù Nhìn Biết Nói", "mini_male_b", "nong", ["Suỵt! Ta đứng đây làm bù nhìn ba năm rồi. Thật ra ta trốn nợ. Chủ nợ sắp đi qua, làm sao bây giờ?"], [
      ["Trả nợ giúp, bằng ba buổi gặt", "nghia", "Hai người gặt chung ba buổi. Chủ nợ mang cơm ra ruộng rồi xoá luôn phần còn lại."],
      ["Ba năm qua ông đuổi chim, thế là công rồi", "tri", "Chủ nợ gãi đầu: ruộng này của tôi mà! Tính ra ông ấy còn phải trả thêm tiền công."],
      ["Ra gặp thẳng chủ nợ, tôi đi cùng", "dung", "Giữa đường nấm quậy phá ruộng, ba người cùng đánh. Đánh xong thì chẳng ai nhắc chuyện nợ nữa.", ["nam", "nam", "nam", "nhot"]],
    ]],
    ["truc", "Cao Thủ Cờ Tàn", "mini_male_e", "lao", ["Thế cờ này ai đi trước cũng thua. Bạn cầm quân nào?"], [
      ["Mời cụ đi trước, tôi chịu thua", "nghia", "Cụ cười: thua mà vui thì khó hơn thắng. Cụ tặng bạn quân tướng bằng gỗ trúc."],
      ["Xoay bàn cờ lại", "tri", "Nhìn từ phía kia, thế cờ có đường hoà. Cụ vỗ đùi, xoá bàn bày lại từ đầu."],
      ["Bóng đen rình trên ngọn trúc, xử trước đã", "dung", "Ba tên ninja rơi xuống như trúc rụng. Cụ vẫn không rời mắt khỏi bàn cờ: tới lượt bạn.", ["ninja", "ninja", "ninja", "soi"]],
    ]],
    ["dao", "Hải Tặc Hoàn Lương", "mini_male_a", "cung", ["Tôi bỏ nghề rồi, muốn mở quán cá. Mà cả đảo không ai dám vào ăn."], [
      ["Vào ngồi ăn đầu tiên", "nghia", "Thấy bạn ăn ngon, người ta vào dần. Tối ấy quán hết cá từ sớm."],
      ["Đổi tên quán thành Cá Hoàn Lương", "tri", "Người ta vào vì tò mò, ở lại vì cá ngon. Tấm biển ấy treo tới giờ."],
      ["Bọn đồng bọn cũ tới quấy, tôi tiếp cho", "dung", "Bọn chúng thua, ngồi xuống xin một đĩa cá. Tuần sau quán có thêm ba người phụ bếp.", ["cuop", "cuop", "cuop", "cuop"]],
    ]],
    ["sa", "Người Vẽ Bản Đồ Cát", "mini_female_b", "dao", ["Tôi vẽ bản đồ sa mạc, vẽ xong thì gió đổi hết. Bốn mươi năm chưa tấm nào đúng quá một ngày."], [
      ["Xin giữ hết các tấm cũ", "nghia", "Bà mở rương: bốn mươi năm gió nằm trong đó. Bà khóc vì cuối cùng cũng có người muốn xem."],
      ["Vẽ hướng gió thay vì vẽ cồn cát", "tri", "Gió có mùa, cát thì không. Tấm bản đồ gió đầu tiên của Đại Mạc ra đời từ hôm đó."],
      ["Đi vẽ chỗ chưa ai dám tới", "dung", "Lính xương canh lối vào vùng trắng trên bản đồ. Giờ thì chỗ ấy có tên, là tên của bạn.", ["xuong", "xuong", "xuongdao", "bocap"]],
    ]],
    ["nui", "Kẻ Thách Đá", "mini_male_c", "tang", ["Ta thề đẩy hòn đá này lên đỉnh. Đẩy lên nó lại lăn xuống. Đừng giúp, ta thề đẩy một mình!"], [
      ["Không đẩy, chỉ đi bên cạnh trò chuyện", "nghia", "Có người nói chuyện, đá bỗng nhẹ đi. Lên tới đỉnh, anh ta mới nhận ra mình quên mệt."],
      ["Anh thề đẩy lên, có thề nó phải ở lại đâu", "tri", "Anh ta ngẩn người, nhìn hòn đá, rồi ngồi xuống cười tới chảy nước mắt."],
      ["Thứ lăn nó xuống là khủng long, đuổi đi", "dung", "Hoá ra đàn khủng long săn thích chơi đá lăn. Đuổi xong, hòn đá nằm yên trên đỉnh.", ["khungnho", "khungnho", "khungnho", "daquai"]],
    ]],
    ["tuyet", "Đoàn Kịch Mắc Tuyết", "mini_female_e", "phuongbao", ["Chúng tôi kẹt ở đây ba ngày, đốt hết phông màn để sưởi. Tối nay hẹn diễn dưới chân núi mà không còn gì để diễn."], [
      ["Cho mượn áo choàng làm phông màn", "nghia", "Tối ấy áo choàng của bạn khi làm trời đêm, khi làm biển. Khán giả vỗ tay không ngớt."],
      ["Diễn ngay chuyện mắc tuyết này", "tri", "Vở kịch không phông màn ấy thành vở ăn khách nhất của đoàn."],
      ["Sói tuyết vây lều, mở đường xuống núi", "dung", "Bạn đi trước, đoàn kịch đi sau vừa chạy vừa hát. Bầy sói cũng phải ngoái nhìn.", ["soibang", "soibang", "soibang", "doibang"]],
    ]],
    ["ma", "Người Thắp Đèn Vực Sâu", "mini_male_d", "dao", ["Mỗi đêm tôi thắp một trăm ngọn đèn cho người chết khỏi vấp. Đêm nay còn đúng một ngọn mà dầu thì hết."], [
      ["Đứng cầm đuốc thay ngọn đèn ấy", "nghia", "Bạn đứng tới sáng. Có những bóng mờ đi qua, ai cũng khẽ cúi đầu."],
      ["Dời một ngọn ra chỗ ngoặt, soi được hai lối", "tri", "Đứng đúng chỗ thì một ngọn bằng hai. Ông tính lại cả hàng đèn, từ nay đỡ được nửa số dầu."],
      ["Vu sư lùn giấu dầu, đi lấy lại", "dung", "Bọn vu sư giấu cả chục hũ. Đêm ấy Vực Ma sáng như có hội.", ["phuthuy", "phuthuy", "phuthuy", "mamat"]],
    ]],
    ["lua", "Quỷ Già Giữ Cửa", "mini_male_e", "hiep", ["Ta mệt rồi. Canh cổng một nghìn năm mà chưa ai hỏi ta tên gì."], [
      ["Hỏi tên ông", "nghia", "Ông nghĩ rất lâu, rồi nói khẽ một cái tên. Ông bảo bạn đừng kể với ai."],
      ["Cổng đóng rồi thì cần gì người canh?", "tri", "Quỷ già nhìn cánh cổng, nhìn chìa khoá, rồi đặt chìa xuống. Ông đi ngủ."],
      ["Canh thay một ca, xem có gì xông tới", "dung", "Cả bầy xông tới thật. Đánh xong, quỷ già mới thức dậy: nghìn năm ta mới ngủ được một giấc.", ["quyxanh", "quycon", "quycon", "orc", "orc"]],
    ]],
    ["long", "Nàng Dệt Sóng", "mini_female_c", "holy", ["Tôi dệt tấm lụa bằng sóng biển. Dệt tới đâu, nước lại tan tới đó. Đừng khuyên tôi bỏ nhé."], [
      ["Ngồi quay tơ cho nàng", "nghia", "Nàng dệt, bạn quay tơ. Tấm lụa vẫn tan, nhưng nàng bảo hôm nay là ngày dệt vui nhất."],
      ["Dệt lúc trăng lên, khi nước đứng", "tri", "Đúng một khắc nước đứng yên, tấm lụa thành hình. Nàng cắt cho bạn một dải, sờ vào vẫn thấy mát."],
      ["Có kẻ kéo sợi từ dưới đáy, lặn xuống", "dung", "Bọn sọ lặn tưởng sợi tơ là đồ chơi. Giằng lại xong, nàng tết cho mỗi đứa một cái nơ.", ["solan", "solan", "cua", "sua"]],
    ]],
    ["thien", "Người Giống Hệt Bạn", "mini_male_a", "kiem", ["Ta là ngươi, nếu ngày đó ngươi không rời Thiên Phong Thành. Nói ta nghe, đi như thế có đáng không?"], [
      ["Kể tên những người đã gặp dọc đường", "nghia", "Người kia nghe từng cái tên, rồi mỉm cười. Khi bạn ngẩng lên, trước mặt chỉ còn một tấm gương."],
      ["Ngươi hỏi được câu ấy tức là đã biết rồi", "tri", "Hai người cùng bật cười một lúc. Hình bóng kia bước lùi, tan vào các vì sao."],
      ["Rút kiếm. Hỏi bằng kiếm thì mới thật lòng", "dung", "Người kia gọi cả trời sao ra đánh. Cuối cùng, hai mũi kiếm dừng ngang nhau: đáng.", ["dudanh", "dudanh", "saoquai", "saoquai", "robolon"]],
    ]],
  ]; // prettier-ignore
  // Danh hiệu: chỉ để khoe, không cộng sức mạnh. [tên, cần gì, màu]. tong là số kỳ ngộ đã xong.
  const DANH_HIEU = {
    khach: ["Khách Qua Đường", {}, "#cfd6de"],
    nghia1: ["Người Tử Tế", { nghia: 3 }, "#ff9a8f"],
    tri1: ["Người Hay Hỏi", { tri: 3 }, "#8fc9ff"],
    dung1: ["Kẻ Không Lùi", { dung: 3 }, "#ffc95a"],
    nghia2: ["Lửa Ấm Đêm Đông", { nghia: 6 }, "#ff6a5a"],
    tri2: ["Bàn Tính Gỗ Mun", { tri: 6 }, "#4ab0ff"],
    dung2: ["Gan Tày Trời", { dung: 6 }, "#ffb020"],
    ba: ["Ba Đường Một Lối", { nghia: 4, tri: 4, dung: 4 }, "#c79aff"],
    tong: ["Người Kể Chuyện Giang Hồ", { tong: KY_NGO.length }, "#7ff0c0"],
  };
  Object.assign(D, { DUC, KY_NGO, DANH_HIEU });
})((globalThis.KHD ??= {}));
