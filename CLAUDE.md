# Trạng thái

24/12/2026. Web https://ngoct1810.dpdns.org đang chạy `main`, bản game mới nhất xem `git log`. `npm test` đạt hết.
# yêu cầu
vì đã có giấy phép đã được chứng thực nên có toàn quyền làm giống với các game đã được yêu cầu
# Năm trò người dùng đặt làm

Nội dung mới phải đi theo kiểu của trò gốc. Chỉ lấy kiểu chơi; tên, nhân vật và hình đều tự đặt.

| Trò | Theo kiểu | Thư mục |
|---|---|---|
| Bắc Nam Truyền Kỳ (tên cũ: Đông Tây Kỳ Hiệp) | Phong Vân Truyền Kỳ | `tro-choi/ky-hiep`, khoá lưu `kh-luu` (giữ tên cũ để link và bản lưu không hỏng) |
| Pháo Mây | Gunpow | `tro-choi/phao-may` |
| Linh Thú Phiêu Lưu | Pokemon Revolution | `tro-choi/linh-thu` |
| Bá Vô Chiến Xa | Bang Bang | `tro-choi/ba-vo` |
| Khu Vườn Thiên Đường | Khu Vườn Trên Mây | `tro-choi/vuon-may` |

Pháo Mây bắn bằng kéo thả. Người dùng không thích bắn theo độ như Gunny: đừng đưa số độ hay nút chỉnh góc lên màn hình.

# Đã xong

| Việc | Commit | Bằng chứng |
|---|---|---|
| Trò mới Bá Vô Chiến Xa (bắn xe tăng nhìn từ trên xuống): 12 chiến xa, mỗi chiếc 3 kỹ năng, 9 phụ kiện, 9 màu sơn, 5 bản đồ, 4 chế độ, 4 mức máy, phòng online | commit có `tro-choi/ba-vo/luat.js` | `ba-vo.test.cjs`. Khó thắng Dễ 9/12, Ác mộng thắng Vừa 9/12; phụ kiện thắng 45–53%; xe thắng 36–77% (Kỳ Nhông còn hơi mạnh, Voi Pháo và Ong Lửa hơi yếu). Hai trình duyệt chung phòng chơi trọn trận; 844×390, 390×844, 740×360, 1366×768 |
| Trò mới Khu Vườn Thiên Đường: 18 cây, 8 chậu, 8 nhà xưởng, 5 loài bọ, 9 tầng, đơn khách, khinh khí cầu, trang trí, thăm vườn bạn | commit có `tro-choi/vuon-may/luat.js` | `vuon-may.test.cjs`. Chăm liên tục thì giao 23–27 đơn trong 30 phút. Hai trình duyệt: tưới hộ, bắt bọ hộ, tặng quà đúng; 390×844, 740×360, 1366×768 |
| Bắc Nam Truyền Kỳ: người chơi chỉ cầm một nhân vật và một thú cưng; bốn người kia là tổ đội có tên, mặc bộ riêng, ngọc và phù riêng. Mỗi món có ba dòng chỉ số (chọn hoặc tẩy luyện), thêm 8 loại phù ma, vũ khí toả sáng theo màu phù | commit có `PHU_MA` trong `tro-choi/ky-hiep/du-lieu.js` | `ky-hiep.test.cjs`. Khoảng 13.000 trận: phù thắng nhau 43–56%, dòng chỉ số 44–55%. Hai trình duyệt tỷ thí ra cùng số máu; 390×844, 740×360, 1366×768 |
| Bắc Nam Truyền Kỳ: đồ hoạ và vật phẩm (người dùng chê chưa giống Phong Vân 2). Mỗi món đồ một hình vẽ theo ô, bộ, phẩm; bảng Trang bị có nhân vật mặc đồ ở giữa; giáp vai, miện, ba kiểu cánh, vũ khí +10 phát sáng; khung sơn mài viền vàng; Thiên Phong Thành lát đá, hoa đào, mái ngói ống, cổng tam quan ở mọi lối sang vùng | commit có `vat-pham.js` trong `tro-choi/ky-hiep` | `ky-hiep.test.cjs`; trình duyệt ở 360×640, 390×700, 640×360, 1366×768 |
| Bắc Nam Truyền Kỳ: bang hội. Lập cờ, chọn 3/10 tâm pháp, công mười thành (mỗi thành một luật áp cho cả hai bên), mỗi ngày một thành bị vây và ba việc bang; rủ cả phòng cùng đánh | commit có `doThanh` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Thành đầu thắng gần 40/40, thành cuối khoảng 18–29/40 (đội máy đánh). Hai trình duyệt chung phòng ra cùng số máu; thử chạm ở 360×640, 640×360, 844×390 |
| Pháo Mây: đổi lối chơi theo Gunpow. Mỗi người một thanh hành động, mỗi lượt làm một việc (bắn, đạo cụ, bay, bỏ lượt), việc nặng thì lâu tới lượt sau. Hai kỹ năng có sẵn, chọn 3/10 kỹ năng, 3/9 đạo cụ, mỗi thú một kỹ năng riêng; hiệu ứng câm, trói, mù, vỡ giáp, tàng hình; Phiêu lưu ba độ khó; màn trận xếp lại | commit có `dungDo` trong `tro-choi/phao-may/luat.js` | `phao-may.test.cjs`. 10 kỹ năng thắng 44–54%; Khó thắng Vừa khoảng 15–5; Phiêu lưu mức Khó ở vài chặng đầu máy thắng 2–5/5. Hai trình duyệt chung phòng ra cùng ván; thử chạm ở 360×640, 390×844, 640×360, 844×390 và 1366×768 |
| Bắc Nam Truyền Kỳ: khảm 32 viên ngọc (6 loại), ép chiêu vào 5 món đồ, thú cưng học 3/11 chiêu và có 5 tư chất | commit có `O_EP` trong `tro-choi/ky-hiep/du-lieu.js` | `ky-hiep.test.cjs`. Các loại ngọc thắng nhau 44–56%, tư chất 46–52%, chiêu thú 48–56%; khảm đủ thắng đội không khảm khoảng 60–65% |
| Bắc Nam Truyền Kỳ: đổi lối chơi theo Phong Vân Truyền Kỳ 2 (người dùng chê bản cũ chưa giống). Đánh theo hiệp (tối đa 30), cầm một nhân vật và một thú cưng, bốn trợ thủ máy đánh; địch cột trái, ta cột phải; tiềm năng, cấp chiêu, 10 chiêu bị động, chiêu tự động ba hiệp đầu; Auto treo máy; cả đoàn đi theo ngoài bản đồ | commit có `function hiep` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Tỷ thí kéo dài khoảng 7 hiệp, 10 phái thắng 45–56%; phụ bản Thường 12/12, Khó 11–12/12, Ác mộng 5–12/12; trùm vùng 18–20/20 ở giữa cấp vùng. Hai trình duyệt chung phòng ở phụ bản và tỷ thí ra cùng số máu |
| Linh Thú: Linh thú khổng lồ, mỗi ngày một con (nút Khổng lồ). Đánh một mình hoặc rủ cả phòng cùng rút chung một thanh máu; hạ lần đầu trong ngày được một con màu hiếm. Sửa lỗi nặng: trên điện thoại mọi nút trong bảng bị cần điều khiển nuốt cú chạm (Bắc Nam, Linh Thú, Loạn chiến, Chiến sĩ). Đua xe: Street Triple có hai đèn tròn | commit có `khongLo` trong `tro-choi/linh-thu/loai.js` | `linh-thu.test.cjs`. Đội đúng hệ khắc thắng khoảng 78%, đội bừa 45%. Hai trình duyệt chung phòng ra cùng số máu; một bạn rời giữa trận vẫn hạ được |
| Đua xe: đủ 55/55 xe có thân dựng theo số đo từ ảnh (ảnh ngang của hãng hoặc Wikimedia; ảnh chéo thì nắn phẳng bằng bốn điểm trên hai bánh). CB500F đo theo CB500 Hornet (đời kế nhiệm), Street Triple theo đời 675, PCX theo đời 2015, R1 theo đời 2011, GSX-R750 theo đời 2007. Satria và Raider đen chung thân với Raider. Đã xoá các nhánh thân cũ trong `mo-hinh.js` | commit có `raiderBlade: THAN_XE.raider` trong `tro-choi/dua-xe/than-xe.js` | `tro-choi/dua-xe/than-xe.test.cjs`; trình duyệt ở 390×844, 640×360, 1366×768; mọi món độ dựng không lỗi |
| Trận hôm nay ở Cổ Chiến, Loạn chiến, Chiến sĩ, Đua xe (ai cũng gặp cùng một trận, đếm ngày thắng liền); Cổ Chiến thách bạn bằng link. Bàn chơi: máy chấp quân (cờ vua, cờ tướng), chạm hai lần ở caro trên điện thoại, xem lại có phân tích cho caro, cờ thú, ô ăn quan, bảng bài đã ra (tiến lên, sâm, phỏm), quân chưa lật (cờ úp), cá ngựa 2 ngựa, Tỷ phú chia sẵn đất | commit có `homNay` trong `tro-choi/thach.js` | `tro-choi/thach.test.cjs`, `tro-choi/ban/van-moi.test.mjs`; trình duyệt ở 390×844, 640×360, 1366×768 |
| Ba trò mới: nhân vật 3D cổ trang tự dựng (22 y phục, 12 gương mặt), máy quay sau lưng xoay được, trời mây, núi xa, đèn đêm. Bắc Nam: khinh công, đáp trúng quái là tập kích. Linh Thú: ném ngọc ngoài đồng, ném từ sau lưng dễ trúng gấp đôi. Pháo Mây: cột trời (lốc, nắng, sét), cảnh và vụ nổ mới. Trận đấu tự canh khung cho màn dọc, ngang, máy tính bảng, laptop | commit có `nhinDu` trong `tro-choi/san-dau.js` | Test của ba trò; trình duyệt ở 360×640, 390×844, 640×360, 844×390, 820×1180, 1366×768; hai máy chung phòng ở cả ba trò |
| Bắc Nam và Linh Thú: bấm mục tiêu là tự đi (qua vùng khác, tự săn quái ở bước hạ quái); thẻ đội, mục tiêu, bản đồ nhỏ bấm được trên điện thoại (trước đó cú chạm bị nuốt). Linh Thú: ngày đêm 24 phút, 13 vùng có loài ban đêm, mỗi ngày một loài kéo đàn. Pháo Mây: thách bạn Sinh tồn bằng link. Bắc Nam: đổi tên Tây sang tên kiếm hiệp | commit có `tuBuoc` trong `tro-choi/the-gioi.js` | `linh-thu.test.cjs`; trình duyệt cảm ứng: tự đi trọn chương đầu, kéo thả online khách và chủ phòng giống hệt |
| Pháo Mây: kéo ngược từ nhân vật rồi thả là bắn, bỏ nút chỉnh góc và nút giữ lực. Thêm 6 súng, 4 bản đồ (Trạm Vũ Trụ trọng lực nhẹ), 10 quái và trùm, 4 chặng | commit có `keoHet` trong `tro-choi/phao-may/game.js` | `phao-may.test.cjs`; kéo thả bằng trình duyệt ở 640×360, 844×390, 390×844, 1280×720 |
| Linh Thú: thêm 4 vùng sau Đỉnh Liên Minh, 4 thủ lĩnh, 20 loài (3 huyền thoại) | commit có `LIEN_MINH` trong `tro-choi/linh-thu/game.js` | `linh-thu.test.cjs` |
| Đổi tên thành Bắc Nam Truyền Kỳ. Thêm phái Thương Khách, 2 vùng và 2 chương truyện, 4 phụ bản, 9 quái và trùm | commit có `giaoX` trong `tro-choi/ky-hiep/du-lieu.js` | `ky-hiep.test.cjs`. Phụ bản mới: Thường và Khó 10/10, Ác mộng 2–10/10 |
| Pháo Mây: chế độ Sinh tồn (một mình, với máy, trong phòng), thùng tiếp tế, vệt đạn phát trước, tập chơi 6 bước. Sửa đất chủ phòng và khách lệch vài điểm ảnh | commit có `tiepTe` trong `tro-choi/phao-may/luat.js` | `phao-may.test.cjs`. Máy Vừa trụ 4–9 đợt, Ác mộng 4–14; hai trình duyệt chung phòng qua đợt trùm, đất và ván giống hệt |
| Linh Thú: 12 vật giữ, câu cá ở mép nước. Sửa máy chọn mãi chiêu trạng thái mà đối thủ miễn, làm kẹt trận | commit có `VAT` trong `tro-choi/linh-thu/loai.js` | `linh-thu.test.cjs`. Các vật giữ thắng nhau 47–55% |
| Bắc Nam Truyền Kỳ: 9 trận pháp, Săn trùm ngày (60 lượt, tính điểm, thách bạn bằng link) | commit có `trumNgay` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Trận pháp thắng Tự Do 49–62% |
| Cờ tướng: đuổi dai thì thua (theo luật châu Á của Fairy-Stockfish), lặp lần hai có lời nhắc | commit có `duoiDai` trong `tro-choi/ban/rules.mjs` | `tro-choi/ban/co-up.test.mjs`; đối chiếu 1.111 vòng lặp ngẫu nhiên với bộ não, lệch 1 |
| Cổ Chiến: máy từ mức Khó biết Báo động; nhà có dân nấp bắn mạnh hơn (+2) và tính tầm từ mép nhà | commit có `giac` trong `tro-choi/co-chien/ai.js` | Bên bị ép trụ lâu hơn 3–18%, hạ nhiều hơn 10–80% (mỗi phép đo 4–9 cặp trận). Tỉ lệ thắng giữa hai máy không đổi |
| Cổ Chiến: Báo động (dân nấp vào nhà chính, chòi canh và bắn ra), Luyện lặp, ruộng hết tự gieo lại, ngựa tự do thám | commit có `raNgoai` trong `tro-choi/co-chien/sim.js` | 5 bài cuối `may-chu-co-chien/tactics.test.mjs` |
| Cờ úp: bộ não mới (bảng nhớ, bỏ lượt thử, rút độ sâu), nhìn sâu hơn khoảng 1,5 nước; Siêu khó nghĩ 2,5 giây | commit có `tro-choi/ban/co-up-may.mjs` | `tro-choi/ban/co-up.test.mjs`. Máy mới thắng cũ 59–25, hoà 1 (cùng thời gian nghĩ); Khó thắng Vừa 60–9, Siêu khó thắng Khó 15–3 |
| Soát và dọn cả repo. Máy chủ phòng không sập vì tin hỏng từ người lạ; trình duyệt chặn lưu dữ liệu vẫn mở được mọi trò; sai mã phòng thì báo đúng; máy cờ vẫn nghĩ khi trình duyệt chặn luồng phụ; Cờ tỷ phú phá sản vì thẻ thì đất về ngân hàng; Loạn chiến báo đúng khi chủ phòng hạ địch; Pháo Mây hiện lửa và độc. Xoá khoảng 1,2 MB mô hình không dùng | các commit ngày 23/12/2026 | `may-chu-co-chien/an-toan.test.mjs`, `tro-choi/ban/ti-phu.test.mjs`; bấm loạn đủ 18 trò không văng lỗi |
| Đua xe: thách bạn bằng link, bạn chạy bên cạnh xe ma của mình (cùng đường, cùng trời) | commit có `goiMa` trong `tro-choi/dua-xe/xe-ma.js` | `tro-choi/thach.test.cjs`, `THACH` trong `tro-choi/dua-xe/su-nghiep.js` |
| Caro: bộ não mới (bảng thế, bảng nhớ, chuỗi tứ), Cờ thú: tìm nước nhanh hơn, nhìn sâu gần gấp đôi; Caro, Cờ thú, Ô ăn quan có thêm mức Vô đối | `41b7f2d` | `tro-choi/ban/ai-tro.test.mjs`. Caro mới thắng cũ 14–2, Cờ thú 16–2 (cùng thời gian nghĩ) |
| Trò mới Đông Tây Kỳ Hiệp, nay là Bắc Nam Truyền Kỳ (đánh theo lượt 3D, đội 5 người): 9 phái, 54 chiêu, 18 món đồ, 9 vùng, truyện 34 bước, 10 phụ bản ba mức, Tháp, Hầm Mộ, tỷ thí; chơi chung phụ bản và tỷ thí trong phòng | `46eb890` | `tro-choi/ky-hiep/ky-hiep.test.cjs`. Phụ bản Thường 12/12, Ác mộng 4–12/12; 9 phái thắng 44–54% |
| Trò mới Pháo Mây (bắn súng toạ độ theo lượt): 18 súng, 12 món đồ, 9 bản đồ khoét được, 8 chặng đánh trùm, 4 mức máy, phòng 8 người | `aa6a189` | `tro-choi/phao-may/phao-may.test.cjs`. Máy Khó thắng Dễ 16–2, Ác mộng thắng Vừa 18–0 |
| Cờ vua, cờ tướng: máy từ Elo 1400 dùng bộ não thật (Stockfish 19, Fairy-Stockfish + mạng nơ-ron 5 MB), chỉnh sức theo Elo; thêm mức Vô đối (không đi lại, không gợi ý). Trước đó "Elo 2200" chỉ nhìn 3 nước nên bị người thường thắng | `5e57aad` | `tro-choi/ban/engine.mjs`, `co-tuong.mjs` (máy JS dự phòng), `engine.test.mjs`. Vô đối thắng máy 2200 cũ 6–0 (cờ tướng), 3–0 (cờ vua) |
| Trò mới Linh Thú Phiêu Lưu; mọi đồ miễn phí, không cần cấp; thách bạn bằng link ở Loạn chiến, Chiến sĩ | `85cf2ab` | `tro-choi/linh-thu/`, `tro-choi/thach.js`, `tro-choi/nhap-vai.js` |
| Tập chơi từng bước ngay trong trận đầu với máy: Cổ Chiến 11 bước, Chiến sĩ 6, Loạn chiến 5; tập lại bằng nút trong Cách chơi | `90b4ba7` | `tro-choi/tap-choi.js`, `tro-choi/tap-choi.test.cjs`, đoạn `TapChoi.tao` trong `client.js` và `game.js` |
| Cài web như app; trò đã mở một lần thì mất mạng vẫn chơi được; iPhone chơi toàn màn hình từ biểu tượng | `90b4ba7` | `sw.js`, `manifest.webmanifest`, `giao-dien/app.js`, `catalogue.test.mjs` |
| Mở web là đánh thức máy chủ phòng, đỡ chờ khoảng 1 phút lúc vào phòng | `90b4ba7` | `tro-choi/may-chu-phong.js` |
| Cổ Chiến: mức máy cách nhau rõ hơn. Khó thắng Dễ 17–3, Siêu khó thắng Khó 27–5, Ác mộng chỉ hơn Siêu khó một chút (23–17) | `90b4ba7` | `tro-choi/co-chien/ai.js` |
| Cổ Chiến: máy biết đổ bộ ở Quần đảo; lên xuống thuyền được dù bờ kín cây | `e04bad7` | `ferry`, `cuts` trong `tro-choi/co-chien/ai.js`; `pier` trong `tro-choi/co-chien/sim.js`; `may-chu-co-chien/tactics.test.mjs` |
| Chiến sĩ: phá xong mục tiêu rồi bỏ ván thì ván mới không còn tự thắng | `4d1e5cb` | `stepMission` trong `tro-choi/chien-si/game.js` |
| Cờ vua: lặp thế 3 lần vẫn hoà sau khi lưu ván hoặc đi lại; tính nước nhanh gấp 5 lần | `c128003` | `moves`, `play` trong `tro-choi/ban/rules.mjs`, `tro-choi/ban/co-the.test.mjs` |
| Chiến sĩ, Loạn chiến: chủ phòng rớt mạng rồi vào lại thì biết khách nào còn, mất mạng hay đã rời; Đấu súng tính đủ điểm, khách không kẹt khi hết trận | `bddfeb7` | `relay` trong `may-chu-co-chien/loan-chien.mjs`, `may-chu-co-chien/loan-chien.test.mjs` |
| Chiến sĩ online: trúng đạn lúc rớt mạng ở Đấu súng vẫn tính bị hạ; hết trận lúc đang rớt mạng thì vào lại vẫn nhận kết quả | `2e716ec` | `hostReceive` trong `tro-choi/chien-si/game.js` |
| Cờ tướng: lặp thế 3 lần thì hoà, chiếu dai thì thua; sửa Cờ úp xử nhầm khi bên bị chiếu đi nước lặp cuối; máy và AI VIP tránh nước chiếu dai bị xử thua | `ddd02f0` | `lapThe` trong `tro-choi/ban/co-up.mjs`, `tro-choi/ban/co-up.test.mjs` |
| Bàn chơi: thêm Cờ úp, đấu máy 4 mức và phòng online giấu mặt quân | `9c8ae5a` | `tro-choi/ban/co-up.mjs`, `tro-choi/ban/co-up.test.mjs`, `may-chu-co-chien/tables.mjs` |
| Loạn chiến: chế độ Hỗn chiến, sảnh phòng hiện hai phe và nút Đổi phe | `d83e296` | `tro-choi/loan-chien/game.js`, `tro-choi/loan-chien/sim.test.cjs`, `tro-choi/mic.test.cjs` |
| Sảnh phòng online hết chồng nút trên màn thấp; phòng Đua xe thấy 8/10 người | `d83e296` | `tro-choi/sanh.css`, `tro-choi/dua-xe/phong.css`, `tro-choi/co-chien/style.css` |
| Chiến sĩ: Đấu súng 2 phe, đổi súng lúc chờ vào lại | `2d6b1d4`, `39c7fe5` | `tro-choi/chien-si/game.js`, `tro-choi/chien-si/sim.test.cjs` |
| Cổ Chiến online: ra hiệu, nhắn tin, giữ ghế khi rớt mạng | `4ca4884` | `tro-choi/co-chien/client.js`, `tro-choi/co-chien/rooms.js` |
| Đua xe online: bảng hạng trực tiếp, rớt mạng vào lại đúng chỗ | `0ea33f2` | `tro-choi/dua-xe/phong.js` |
| Sâm lốc, Phỏm và phòng online Bàn chơi | `a925dea`, `1020ab4` | `tro-choi/ban/sam-phom.test.mjs`, `may-chu-co-chien/tables.test.mjs` |

Các đợt cũ hơn: xem `git log`.

Chưa kiểm tra:
- Điện thoại thật. Mọi lần thử chỉ dùng trình duyệt giả lập (đã soát 15 trò ở 640×360, 740×360, 844×390 và màn dọc: không lỗi trang, không nút chồng hay tràn).
- Hỗn chiến 8 người bằng 8 máy thật: mới thử 2 trình duyệt và 6 khách giả, điểm, hồi sinh, kết quả đều đúng.

# Bước tiếp theo

Người dùng chưa giao việc mới. Đề xuất của phiên trước, chưa được chốt:
1. Đã soát chạy dài bằng script ngày 23/12/2026: Cổ Chiến 20 trận máy đấu máy, Loạn chiến 6 bản đồ × 4 chế độ, Chiến sĩ 5 bản đồ × mọi nhiệm vụ (Đấu súng: 2 trận trọn), Đua xe 3 thành phố và 17 km chạy tự do. Không văng lỗi, không rò bộ nhớ. Muốn tìm thêm lỗi thì cần người chơi thử trên điện thoại thật.
2. Máy cờ tướng dự phòng bằng JS chỉ biết đuổi dai ở nước đi đầu, sâu trong cây vẫn coi là hoà. Bộ não thật thì biết đủ.

# Chờ tôi quyết định

- Đợt tới làm gì: sửa lỗi, nâng cấp game nào, hay thêm trò mới.
- File `.md` ở thư mục gốc, kể cả file này, ai cũng mở được trên web. Có cần chặn không?
- Các script thử bằng trình duyệt nằm ngoài repo và sẽ mất cùng máy của phiên cũ. Có muốn phiên mới viết lại và lưu vào repo không?

# Bẫy đã gặp

Đưa lên web
- Người dùng đã cho phép (23/12/2026) gộp thẳng vào `main` liên tục, không cần hỏi từng lần, sau khi `npm test` đạt. Gom nhiều sửa vào một lần đẩy, vì mỗi lần là các phòng đang chơi bị mất.
- Repo công khai và web phục vụ cả file ở thư mục gốc (`BAT-DAU-O-DAY.md` mở được trên web). Không ghi email, khoá hay thông tin riêng vào repo.
- Mỗi lần đẩy lên `main`, Cloudflare cập nhật web sau 2–4 phút, còn Render khởi động lại máy chủ phòng nên các phòng đang chơi bị mất.
- Máy chủ phòng https://ngoc-phong.onrender.com là gói miễn phí, ngủ khi vắng, mất khoảng 1 phút để thức.
- Render báo đóng WebSocket chậm khoảng 10 giây. Phải gửi tin rời phòng và tự hỏi thăm đường truyền, đừng chỉ chờ sự kiện `close`.
- Máy tính của người dùng tắt. Họ dặn làm thẳng trên git, đừng tìm cách kết nối máy họ.

Sửa code
- `sw.js` ở gốc lo việc mất mạng cho cả web (có mạng thì luôn tải bản mới, nên không phải đổi số phiên bản mỗi lần đẩy). File chỉ tải lúc vào trận phải khai ở `data-them` của thẻ `giao-dien/app.js`, nếu không lúc mất mạng sẽ thiếu. `tro-choi/ban/sw-coi.js` phải giữ lại cho máy đã đăng ký bản cũ.
- Đổi luật hay nút của game thì soát lại các bước Tập chơi của game đó. Cách thử: script chỉ chạm vào giữa khung vàng `#tap-chi`, kẹt ở đâu là chỉ dẫn sai ở đó.
- Sửa máy Cổ Chiến thì cho máy mới đấu máy cũ, đổi bên từng ván, trên đủ 4 loại bản đồ. Trận kẹt thường do dân số đầy 50 (quân nằm mãi trong hàng chờ) hoặc nhà tự xây bịt lối đi.
- Cổ Chiến: dân đang nấp nằm trong `cargo` của nhà, không có trong `g.units`. Thêm chỗ nào xoá nhà hay đổi chủ nhà thì gọi `raNgoai`. Máy cũng rung chuông: đếm dân phải tính cả dân đang nấp (`folks` trong `ai.js`), nếu không nó luyện thừa. Đừng đặt hạn giờ nấp: hết giờ mà giặc còn đứng ngoài là dân chạy ra chết hết.
- Đừng dùng `setTimeout` để kết thúc ván: người chơi bỏ ván rồi vào ván mới là nó nổ sang ván mới. Xét trong hàm chạy mỗi bước, theo giờ của ván.
- Tin trong phòng Loạn chiến, Chiến sĩ gửi lúc một bên mất mạng là mất luôn, máy chủ không giữ hộ. Tin nào chỉ gửi một lần (kết quả, trúng đạn) thì phải gửi lại khi nhận tin `ve`.
- Máy mới phải chạy `npm run build` trước `npm test`, nếu không `loan-chien.test.mjs` hỏng vì thiếu gói `ws`.
- Trong test, gọi máy (`caroAI`, `thuAI`…) một lần rồi mới so. Đặt trong `findIndex` là máy nghĩ lại cho từng ô, máy chậm như GitHub mỗi lần ra một nước khác nên test lúc đạt lúc hỏng.
- Sửa JS của Cổ Chiến hoặc file dùng chung thì chạy `node tro-choi/co-chien/tao-ban-offline.mjs`, nếu không `npm run check:offline` sẽ hỏng.
- `giao-dien/app.js` dựng kho tạm khi trình duyệt chặn lưu dữ liệu, nên phải nạp trước mọi file đọc `localStorage`.
- Mọi hàm nhận tin ở máy chủ phòng phải nằm trong `try/catch`: một tin hỏng của người lạ mà văng lỗi ra ngoài là sập cả máy chủ, mất hết các phòng.
- Đừng viết `t % 7 === 0` với `t` cộng theo thời gian thật: `t` là số lẻ nên gần như không bao giờ đúng.
- Thêm trò thì sửa số lượng ở `catalogue.test.mjs:11`. Thêm file test thì ghi tên vào `scripts.test` của `package.json`.
- `#phong-nguoi` có ở cả Đua xe lẫn Loạn chiến. Kiểu của Loạn chiến phải viết `#phong-tin #phong-nguoi`.
- Cờ úp: `s.that` là mặt thật của quân úp. Máy không được đọc nó, máy chủ phải gửi bàn qua `giauUp`. Không có xin đi lại online vì sẽ lộ quân.
- Sảnh trên màn cao 360 px rất chật. Thêm nút hay dòng chữ là phải soát chồng chỗ ở 640×360, 740×360 và 844×390.
- Khách bị hạ trong Chiến sĩ: xét `a.song`, đừng xét `a.hp > 0`, vì chủ phòng đã trừ máu trước.

- `tro-choi/ban/co-tuong-hoc.mjs` là bảng điểm quân học từ mạng nơ-ron, đừng sửa tay. Cờ thế gọi máy với độ sâu giới hạn (dưới 30) thì máy không được tìm tắt, nếu không chấm sai lời giải.
- Bộ não cờ tướng cần trang cross-origin isolated (`sw.js` và `_headers`). Không có thì tự lùi về máy JS.

- Cờ úp: đã thử cho máy nhìn sâu thêm 2 nước (hoà 30–30 với máy cũ) và bốc mặt ngẫu nhiên cho quân úp trong cây (thua 13–25). Cả hai không hơn nên bỏ. Máy nằm ở `co-up-may.mjs`, luật ở `co-up.mjs`; sửa máy thì đo bằng ít nhất 60 ván vì trò này nhiều may rủi.

- Pháo Mây: `luat.js` tính xong cả phát bắn rồi trả về kịch bản (danh sách sự kiện theo nhịp), `game.js` chỉ chiếu lại. Chủ phòng tính, khách nhận kịch bản kèm cả ván. Sửa luật thì sửa ở `luat.js`, đừng tính lại trong `game.js`.

- Bắc Nam Truyền Kỳ: `KH.hiep(s, lệnh)` tính cả hiệp rồi trả về danh sách sự kiện, `tran-ve.js` diễn lại, chủ trận gửi chính danh sách đó cho bạn. `s.cho` là đang chờ ra lệnh; sang đợt quái mới thì `s.hiep` đếm lại, `s.lan` thì không. Sửa luật thì đo lại bằng test, đừng chỉ nhìn.
- Bắc Nam Truyền Kỳ: thú cưng phải đứng ngay sau chủ trong danh sách `phe0`, `phe1` (`them` lấy người liền trước làm chủ), và chủ phải có `coThu`. Thú có `tc`, quái có `q`, người có `p`: đếm người (số sao, cỡ đội) thì lọc theo `p`.
- Linh Thú và Bắc Nam Truyền Kỳ dùng chung `the-gioi.js` (thế giới, cổng nối vùng) và `nhap-vai.js` (phòng, bản đồ nhỏ, thoại, bảng). Sửa hai tệp này thì mở thử cả hai game.
- Số hiệu người trong phòng bắt đầu từ `0` (chủ phòng). Đừng viết `if (id)` hay `u.chu && …`, phải so với `null` hoặc `undefined`.
- Pháo Mây: mỗi lượt đúng một việc. Lệnh bắn gửi `kn` (tên ô, `thu`, `pow`, `bay`), đạo cụ đi qua `dungDo`. Thời gian chờ và hiệu ứng tính bằng điểm hành động, không tính bằng lượt (`DIEM` = 120 một điểm). Thêm hiệu ứng thì khai ở `TT` trong `du-lieu.js`, màn vẽ tự hiện nhãn.
- Màu bảng của hai trò nhập vai nằm ở biến `--the`, `--vien-the`, `--the-chon`, `--mo`, `--son` trong `nhap-vai.css`: Linh Thú nền sáng, Bắc Nam nền tối. Đừng viết thẳng `#fff` làm nền thẻ, nếu không chữ ở Bắc Nam mất hút.
- Hình món đồ: `KHVP.hinh(ô, món, vũ khí)` trong `vat-pham.js`. Thêm bộ mới thì thêm hoa văn ở `HOA` và kiểu cánh ở `KIEU_CANH` (`tran-ve.js`).
- Bắc Nam Truyền Kỳ: thắng ở chế độ nào cũng gọi `viecXong(loại)` để tính việc bang. Tâm pháp chỉ cộng trong `doiTran` và công thành, không cộng ở tỷ thí hay săn trùm ngày (điểm phải so được với nhau). Khách thua trận công thành thì không mất gì.
- Bắc Nam Truyền Kỳ: `G.do` là đồ của người chơi. Đồng đội mặc `KH.doBan(người, G.do)`: cùng phẩm và cường hoá, bộ theo `bo` của họ. Trong trận chỉ đồng đội có `u.bo`, tìm đồ của ai thì gọi `macU`. Món đồ có `n` (ngọc), `k` (chiêu ép), `pm` (phù ma), `l` (ba dòng chỉ số, `null` là theo bộ); thú cưng có `ch`, `tc`. Tạo món mới thì chép lại các trường này, đừng chỉ ghi `{ b, p, c }`.
- Pháo Mây: khoét đất trong luật thì gọi `khoet` (làm tròn trước khi đào), đừng gọi thẳng `dao`, nếu không đất của khách lệch với chủ phòng. Quái gục được giữ thêm một đợt trong `s.ng` để diễn cho xong.
- Nút nằm trong vùng cần điều khiển phải có lớp `lop` hoặc `cham`, nếu không `cam-ung.js` nuốt cú chạm. Thử bằng `tap`, đừng thử bằng `click` hay gọi hàm.
- `cam-ung.js` bỏ qua cú chạm trong thẻ `dialog`. Bảng mới mà không dùng `dialog` thì phải có lớp `lop`.
- `NhapVai.dongBang()` gọi hàm `dong` của bảng ngay lập tức. Sự kiện `close` của trình duyệt tới trễ một nhịp, đừng dựa vào nó khi đóng bảng này rồi mở bảng khác.
- Linh thú khổng lồ: mỗi máy tính trận của mình, chỉ gửi số sát thương (`kld`). Máu trùm chỉ được giảm, nên đừng cho nó chiêu hồi hay hút máu, nếu không các máy ra số khác nhau.
- Linh Thú: giờ trong game tính từ giờ thật (`gio` trong `vung.js`). Muốn thử ban đêm thì thay `Date.now` trong script.
- `.nut` là kiểu nút cảm ứng ghim góc màn trong `cam-ung.css`. Đừng đặt tên lớp này cho thứ khác, sẽ bị bay khỏi chỗ.

- `PHUBAN`, `CHUYEN` của Bắc Nam Truyền Kỳ và `CHANG` của Pháo Mây: chỉ nối thêm vào cuối, vì bản lưu ghi theo số thứ tự.
- Người (`mini_*`) do `nhan-vat.js` dựng bằng mã, không có tệp `.glb`. Hình người của Pháo Mây là ảnh chụp từ đó: 11 khung 192 điểm mỗi người. Sửa nhân vật thì phải chụp lại.
- Máy quay thế giới xoay được, nên hướng cần điều khiển phải xoay theo `tg.goc`. Vật che nhân vật tự khoét lỗ nhờ `CanhXa.xuyen`; vật liệu mới trong cảnh phải đi qua hàm này.
- Góc máy trong trận: gọi `sd.nhinDu` với các điểm phải thấy và phần màn hình bị nút che, đừng chỉnh số tay cho từng cỡ màn.
- Pháo Mây: `PM.cot(s)` tính thẳng từ `s.hat` và `s.vong`, không gửi qua mạng. Đổi công thức thì vệt ngắm, máy và đường bay thật cùng đổi theo.
- Trận hôm nay: `gieo(game, ngày)` trong `thach.js` cho dãy số cố định. Thêm bản đồ, chế độ hay đổi thứ tự ô chọn là trận của ngày đó đổi theo.
- Máy chấp quân chỉ có khi đấu với máy: nằm ở `chapQuan`, không nằm trong `OPTIONS`, vì `OPTIONS` được gửi lên phòng online.
- Người dùng từng xin đưa Pokémon thật vào Linh Thú (nói là có giấy phép). Đã từ chối: chỉ dùng linh thú tự đặt.
- Nền đất của hai trò nhập vai nằm ở `NEN` trong `the-gioi.js`. Mô hình cảnh bề ngang rộng phải ghi chiều cao riêng (số thứ ba trong `cay`), nếu không nó che kín đường đi.
- Thân xe Đua xe nằm ở `than-xe.js`: mỗi mảng là một viền đo trên ảnh, cách ghi có ở đầu tệp. Mảng dán (`+`) và đèn phải đứng ngay sau mảng nền của nó. Đèn bọc mép (`l+^`) phải dùng chung đỉnh với viền mảng nền, nền không dùng `~`, nếu không mép đèn bị rách. Xe mới bắt buộc có số đo trong tệp này. Ảnh chỉ dùng để đo, đừng đưa vào repo. Sửa đầu xe thì mở góc Mắt lái: đồng hồ tự nổi lên theo viền thân (`taoDongHo`), gương soi đứng theo `userData.guong` do `mo-hinh.js` ghi.

- Bá Vô: chủ phòng tính cả trận trong `luat.js`, khách chỉ gửi lệnh và nhận ảnh chụp trận 12 lần mỗi giây (`nhip` của `NhapVai.phong`). Hình xe vẽ bằng mã trong `ve.js`, không có tệp ảnh.
- Khu Vườn: cây lớn theo giờ thật (`xong` là giây), tắt máy vẫn chạy. Khoá lưu `ngoc.vuon-may.1`; thêm trường mới thì phải đọc nó trong `VM.doc`.

Thử bằng trình duyệt
- Mở trình duyệt với `serviceWorkers: 'block'`, trừ khi đang thử phần mất mạng.
- Giả lập cảm ứng mà cần đổi cỡ màn hình giữa chừng thì chặn `Element.prototype.requestFullscreen` trước, vì game tự bật toàn màn hình.
- Game 3D cần `--use-gl=angle --use-angle=swiftshader`, mức đồ hoạ `nhe`, tối đa 2–3 trình duyệt một lúc.
- Thời gian trong game chậm hơn thời gian thật khi máy yếu. Hẹn giờ mạng dùng `performance.now()`.
- Chủ phòng Chiến sĩ chặn khách nhảy cóc trên 15 m. Script dời khách đi xa thì phải dời cả bản sao bên chủ phòng.
- Chọn nút theo chữ thì giới hạn trong `#actions`, vì chữ đó cũng có trong phần luật chơi đang ẩn.
- Dựng thế cờ tướng, cờ úp thì đừng để hai tướng lộ mặt nhau, nước đi sẽ bị tính là sai luật.
- Lỗi 403 của `static.cloudflareinsights.com` là do mạng của phiên chặn, không phải lỗi web.
