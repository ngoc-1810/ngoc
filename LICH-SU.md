# Việc đã làm, đụng nhiều trò

Việc của từng trò ở `GHI-CHU.md` của trò đó. Các đợt cũ hơn: xem `git log`. Thêm việc mới lên đầu bảng.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Trò mới Solo. Tệp chỉ một trò dùng thì chuyển vào thư mục trò đó, thư viện và phông chữ chung chuyển từ Đua xe ra `tro-choi/lib` | commit có `tro-choi/solo/luat.js` | `solo.test.cjs`; mở đủ 12 trang trò, không tệp nào báo thiếu |
| Cài đặt đồ hoạ Thấp, Trung, Cao và khung hình (FPS) ở mọi trò: chỉ hiện các mức màn hình lên được (60, 90, 120, 144, 240…). Thấp là hình khối trơn nhưng vẫn nét, Cao thêm bóng khe, quầng sáng, bóng 4096 | commit có `tro-choi/muc-hinh.js` | `tro-choi/muc-hinh.test.cjs`; trình duyệt bấm thật ở 11 trang |
| Trò mới Di Tích Rồng. Bắc Nam và Linh Thú khoá máy quay nhìn từ trên xuống như bản gốc | commit có `tro-choi/di-tich-rong/luat.js` | GHI-CHU.md của từng trò |
| Mỗi trò gói trong một thư mục, tách dữ liệu và màn hình của năm trò mới. Nâng đồ hoạ, lối chơi, đồ đạc cho Bá Vô, Khu Vườn, Bắc Nam | commit có `KHCanh` trong `tro-choi/ky-hiep/canh-vat.js` | Ghi chi tiết ở GHI-CHU.md của từng trò |
| Trận hôm nay ở Cổ Chiến, Loạn chiến, Chiến sĩ, Đua xe (ai cũng gặp cùng một trận, đếm ngày thắng liền); Cổ Chiến thách bạn bằng link. Bàn chơi: máy chấp quân (cờ vua, cờ tướng), chạm hai lần ở caro trên điện thoại, xem lại có phân tích cho caro, cờ thú, ô ăn quan, bảng bài đã ra (tiến lên, sâm, phỏm), quân chưa lật (cờ úp), cá ngựa 2 ngựa, Tỷ phú chia sẵn đất | commit có `homNay` trong `tro-choi/thach.js` | `tro-choi/thach.test.cjs`, `tro-choi/ban/van-moi.test.mjs`; trình duyệt ở 390×844, 640×360, 1366×768 |
| Ba trò mới: nhân vật 3D cổ trang tự dựng (22 y phục, 12 gương mặt), máy quay sau lưng xoay được, trời mây, núi xa, đèn đêm. Bắc Nam: khinh công, đáp trúng quái là tập kích. Linh Thú: ném ngọc ngoài đồng, ném từ sau lưng dễ trúng gấp đôi. Pháo Mây: cột trời (lốc, nắng, sét), cảnh và vụ nổ mới. Trận đấu tự canh khung cho màn dọc, ngang, máy tính bảng, laptop | commit có `nhinDu` trong `tro-choi/san-dau.js` | Test của ba trò; trình duyệt ở 360×640, 390×844, 640×360, 844×390, 820×1180, 1366×768; hai máy chung phòng ở cả ba trò |
| Bắc Nam và Linh Thú: bấm mục tiêu là tự đi (qua vùng khác, tự săn quái ở bước hạ quái); thẻ đội, mục tiêu, bản đồ nhỏ bấm được trên điện thoại (trước đó cú chạm bị nuốt). Linh Thú: ngày đêm 24 phút, 13 vùng có loài ban đêm, mỗi ngày một loài kéo đàn. Pháo Mây: thách bạn Sinh tồn bằng link. Bắc Nam: đổi tên Tây sang tên kiếm hiệp | commit có `tuBuoc` trong `tro-choi/the-gioi.js` | `linh-thu.test.cjs`; trình duyệt cảm ứng: tự đi trọn chương đầu, kéo thả online khách và chủ phòng giống hệt |
| Soát và dọn cả repo. Máy chủ phòng không sập vì tin hỏng từ người lạ; trình duyệt chặn lưu dữ liệu vẫn mở được mọi trò; sai mã phòng thì báo đúng; máy cờ vẫn nghĩ khi trình duyệt chặn luồng phụ; Cờ tỷ phú phá sản vì thẻ thì đất về ngân hàng; Loạn chiến báo đúng khi chủ phòng hạ địch; Pháo Mây hiện lửa và độc. Xoá khoảng 1,2 MB mô hình không dùng | các commit ngày 23/12/2026 | `may-chu-co-chien/an-toan.test.mjs`, `tro-choi/ban/ti-phu.test.mjs`; bấm loạn đủ 18 trò không văng lỗi |
| Tập chơi từng bước ngay trong trận đầu với máy: Cổ Chiến 11 bước, Chiến sĩ 6, Loạn chiến 5; tập lại bằng nút trong Cách chơi | `90b4ba7` | `tro-choi/tap-choi.js`, `tro-choi/tap-choi.test.cjs`, đoạn `TapChoi.tao` trong `client.js` và `game.js` |
| Cài web như app; trò đã mở một lần thì mất mạng vẫn chơi được; iPhone chơi toàn màn hình từ biểu tượng | `90b4ba7` | `sw.js`, `manifest.webmanifest`, `giao-dien/app.js`, `catalogue.test.mjs` |
| Mở web là đánh thức máy chủ phòng, đỡ chờ khoảng 1 phút lúc vào phòng | `90b4ba7` | `tro-choi/may-chu-phong.js` |
| Chiến sĩ, Loạn chiến: chủ phòng rớt mạng rồi vào lại thì biết khách nào còn, mất mạng hay đã rời; Đấu súng tính đủ điểm, khách không kẹt khi hết trận | `bddfeb7` | `relay` trong `may-chu-co-chien/loan-chien.mjs`, `may-chu-co-chien/loan-chien.test.mjs` |
| Sảnh phòng online hết chồng nút trên màn thấp; phòng Đua xe thấy 8/10 người | `d83e296` | `tro-choi/sanh.css`, `tro-choi/dua-xe/phong.css`, `tro-choi/co-chien/style.css` |

# Ghi nhận của các phiên trước

- Đã soát chạy dài bằng script ngày 23/12/2026: Cổ Chiến 20 trận máy đấu máy, Loạn chiến 6 bản đồ × 4 chế độ, Chiến sĩ 5 bản đồ × mọi nhiệm vụ (Đấu súng: 2 trận trọn), Đua xe 3 thành phố và 17 km chạy tự do. Không văng lỗi, không rò bộ nhớ. Muốn tìm thêm lỗi thì cần người chơi thử trên điện thoại thật.
- Máy cờ tướng dự phòng bằng JS chỉ biết đuổi dai ở nước đi đầu, sâu trong cây vẫn coi là hoà. Bộ não thật thì biết đủ.
