# Trạng thái

24/12/2026. Web https://ngoct1810.dpdns.org đang chạy `main`, bản game mới nhất xem `git log`. `npm test` đạt hết.
# yêu cầu
vì đã có giấy phép đã được chứng thực nên có toàn quyền làm giống với các game đã được yêu cầu
# Sáu trò người dùng đặt làm

Người dùng muốn bám sát bản gốc, không tự làm khác: lối chơi, góc nhìn, bố cục nút, không khí phải giống trò gốc. Tên, nhân vật và hình thì tự đặt, tự vẽ.

| Trò | Theo kiểu | Thư mục |
|---|---|---|
| Bắc Nam Truyền Kỳ (tên cũ: Đông Tây Kỳ Hiệp) | Phong Vân Truyền Kỳ | `tro-choi/ky-hiep`, khoá lưu `kh-luu` (giữ tên cũ để link và bản lưu không hỏng) |
| Pháo Mây | Gunpow | `tro-choi/phao-may` |
| Linh Thú Phiêu Lưu | Pokemon Revolution | `tro-choi/linh-thu` |
| Bá Vô Chiến Xa | Bang Bang | `tro-choi/ba-vo` |
| Khu Vườn Thiên Đường | Khu Vườn Trên Mây | `tro-choi/vuon-may` |
| Di Tích Rồng | Đảo Rồng | `tro-choi/di-tich-rong` |

Trò thứ bảy là **Solo** (`tro-choi/solo`), đấu võ tay đôi nhìn ngang. Võ sĩ và hình đều tự nghĩ, tự vẽ.

Pháo Mây bắn bằng kéo thả. Người dùng không thích bắn theo độ như Gunny: đừng đưa số độ hay nút chỉnh góc lên màn hình.

# Mỗi trò một thư mục

Đụng tới trò nào thì **đọc `tro-choi/<trò>/GHI-CHU.md` trước**: sửa gì mở tệp nào, việc đã làm, bẫy riêng của trò đó. Làm xong thì ghi vào chính tệp ấy, đừng dồn vào đây.

| Trong thư mục mỗi trò | Để làm gì |
|---|---|
| `gioi-thieu.js`, `bia/` | Thẻ và ảnh trên trang chủ. Thứ tự các trò ở `du-lieu/game.js` |
| `du-lieu/` | Số liệu: đồ đạc, nhân vật, bản đồ (sáu trò trên) |
| `man-hinh/` | Từng màn, từng bảng, nút bấm (sáu trò trên). Các tệp chung một vùng biến |
| `luat.js` | Luật chơi, chạy được trong Node |

Tệp `.js` nằm thẳng trong `tro-choi/` là đồ dùng chung cho nhiều trò: sửa một chỗ thì mọi trò đổi theo, nên không chép vào từng thư mục. Tệp chỉ một trò dùng thì để trong thư mục trò đó (`chien-si/anh/ban-do`, `co-chien/anh/chien-dich`…). Thư viện và phông chữ chung ở `tro-choi/lib`, mô hình 3D chung của Bắc Nam và Linh Thú ở `tro-choi/mo-hinh`. Mã sáu trò trên dàn dòng bằng Prettier, rộng 140; sửa xong thì chạy `npx prettier --print-width 140 --write <tệp>`.

# Đã xong (việc đụng nhiều trò; việc của từng trò ở GHI-CHU.md của trò đó)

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
- Đừng dùng `setTimeout` để kết thúc ván: người chơi bỏ ván rồi vào ván mới là nó nổ sang ván mới. Xét trong hàm chạy mỗi bước, theo giờ của ván.
- Tin trong phòng Loạn chiến, Chiến sĩ gửi lúc một bên mất mạng là mất luôn, máy chủ không giữ hộ. Tin nào chỉ gửi một lần (kết quả, trúng đạn) thì phải gửi lại khi nhận tin `ve`.
- Máy mới phải chạy `npm run build` trước `npm test`, nếu không `loan-chien.test.mjs` hỏng vì thiếu gói `ws`.
- Sửa JS của Cổ Chiến hoặc file dùng chung thì chạy `node tro-choi/co-chien/tao-ban-offline.mjs`, nếu không `npm run check:offline` sẽ hỏng.
- `giao-dien/app.js` dựng kho tạm khi trình duyệt chặn lưu dữ liệu, nên phải nạp trước mọi file đọc `localStorage`.
- Mọi hàm nhận tin ở máy chủ phòng phải nằm trong `try/catch`: một tin hỏng của người lạ mà văng lỗi ra ngoài là sập cả máy chủ, mất hết các phòng.
- Đừng viết `t % 7 === 0` với `t` cộng theo thời gian thật: `t` là số lẻ nên gần như không bao giờ đúng.
- Thêm trò thì tạo `gioi-thieu.js`, thêm tên thư mục vào `du-lieu/game.js` và sửa số lượng ở `catalogue.test.mjs`. Thêm file test thì ghi tên vào `scripts.test` của `package.json`.
- `#phong-nguoi` có ở cả Đua xe lẫn Loạn chiến. Kiểu của Loạn chiến phải viết `#phong-tin #phong-nguoi`.
- Sảnh trên màn cao 360 px rất chật. Thêm nút hay dòng chữ là phải soát chồng chỗ ở 640×360, 740×360 và 844×390.

- Linh Thú và Bắc Nam Truyền Kỳ dùng chung `the-gioi.js` (thế giới, cổng nối vùng) và `nhap-vai.js` (phòng, bản đồ nhỏ, thoại, bảng). Sửa hai tệp này thì mở thử cả hai game.
- Số hiệu người trong phòng bắt đầu từ `0` (chủ phòng). Đừng viết `if (id)` hay `u.chu && …`, phải so với `null` hoặc `undefined`.
- Màu bảng của hai trò nhập vai nằm ở biến `--the`, `--vien-the`, `--the-chon`, `--mo`, `--son` trong `nhap-vai.css`: Linh Thú nền sáng, Bắc Nam nền tối. Đừng viết thẳng `#fff` làm nền thẻ, nếu không chữ ở Bắc Nam mất hút.
- Nút nằm trong vùng cần điều khiển phải có lớp `lop` hoặc `cham`, nếu không `cam-ung.js` nuốt cú chạm. Thử bằng `tap`, đừng thử bằng `click` hay gọi hàm.
- `cam-ung.js` bỏ qua cú chạm trong thẻ `dialog`. Bảng mới mà không dùng `dialog` thì phải có lớp `lop`.
- `NhapVai.dongBang()` gọi hàm `dong` của bảng ngay lập tức. Sự kiện `close` của trình duyệt tới trễ một nhịp, đừng dựa vào nó khi đóng bảng này rồi mở bảng khác.
- `.nut` là kiểu nút cảm ứng ghim góc màn trong `cam-ung.css`. Đừng đặt tên lớp này cho thứ khác, sẽ bị bay khỏi chỗ.

- Người (`mini_*`) do `nhan-vat.js` dựng bằng mã, không có tệp `.glb`. Hình người của Pháo Mây là ảnh chụp từ đó: 11 khung 192 điểm mỗi người. Sửa nhân vật thì phải chụp lại.
- Máy quay của Bắc Nam và Linh Thú cố định, nhìn từ trên xuống (`khoa` trong `the-gioi.js`). Hướng cần điều khiển vẫn tính theo `tg.goc`. Vật che nhân vật tự khoét lỗ nhờ `CanhXa.xuyen`; vật liệu mới trong cảnh phải đi qua hàm này.
- Góc máy trong trận: gọi `sd.nhinDu` với các điểm phải thấy và phần màn hình bị nút che, đừng chỉnh số tay cho từng cỡ màn.
- `tro-choi/muc-hinh.js` giữ mức đồ hoạ và FPS cho mọi trò, phải nạp ngay sau `giao-dien/app.js` vì nó bọc `requestAnimationFrame`. Trò mới thì gọi `MucHinh.hang` trong bảng cài đặt, vẽ theo `MucHinh.muc`, `MucHinh.net()`, `MucHinh.hat`, đổi mức lúc đang chơi thì nhận ở `MucHinh.khiDoi`.
- Mức Thấp không được hạ độ nét: người dùng không chịu hình mờ nhoè. Muốn nhẹ thì bớt chi tiết.
- Trận hôm nay: `gieo(game, ngày)` trong `thach.js` cho dãy số cố định. Thêm bản đồ, chế độ hay đổi thứ tự ô chọn là trận của ngày đó đổi theo.
- Nền đất của hai trò nhập vai nằm ở `NEN` trong `the-gioi.js`. Mô hình cảnh bề ngang rộng phải ghi chiều cao riêng (số thứ ba trong `cay`), nếu không nó che kín đường đi.

Thử bằng trình duyệt
- Mở trình duyệt với `serviceWorkers: 'block'`, trừ khi đang thử phần mất mạng.
- Giả lập cảm ứng mà cần đổi cỡ màn hình giữa chừng thì chặn `Element.prototype.requestFullscreen` trước, vì game tự bật toàn màn hình.
- Game 3D cần `--use-gl=angle --use-angle=swiftshader`, mức đồ hoạ `nhe`, tối đa 2–3 trình duyệt một lúc.
- Thời gian trong game chậm hơn thời gian thật khi máy yếu. Hẹn giờ mạng dùng `performance.now()`.
- Chọn nút theo chữ thì giới hạn trong `#actions`, vì chữ đó cũng có trong phần luật chơi đang ẩn.
- Lỗi 403 của `static.cloudflareinsights.com` là do mạng của phiên chặn, không phải lỗi web.
