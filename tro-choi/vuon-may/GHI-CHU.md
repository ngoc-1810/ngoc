# Khu Vườn Thiên Đường

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/cay.js` | Cây trồng và chậu |
| `du-lieu/xuong.js` | Nhà xưởng và món làm ra |
| `du-lieu/canh.js` | Bọ, trang trí, đồ bày trên tầng, khách, việc ngày, danh hiệu |
| `du-lieu/lai.js` | Hoa lai (công thức), thời tiết, mức thân và chuyện của khách |
| `du-lieu/hoi.js` | Hàng xóm do máy trồng, mốc và hạng Hội vườn, huy hiệu |
| `gia.js` | Giá mở món mới, giá lên sao chậu, nâng xưởng, mở sạp. Tính bằng vàng trong vườn |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `ve.js` | Hình cây, chậu, xưởng, bọ, đồ bày, tầng mây |
| `nguoi.js` | Hình người: 10 khách và người làm vườn mặc theo tủ đồ |
| `canh-nen.js` | Đảo mây phía xa, thác, chim, đèn trời, phố làng sau lưng khách |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/ve-vuon.js` | Vẽ vườn: chỉ dựng lại chỗ nào đổi |
| `man-hinh/cham-chau.js` | Chạm chậu |
| `man-hinh/bang.js` | Bảng |
| `man-hinh/hoi-vuon.js` | Bảng Hội vườn, gian hàng, nút mở khoá món (`nutMo`), xem hạt chưa mở |
| `man-hinh/bat-bo.js` | Trò nhỏ Bắt bọ đêm |
| `man-hinh/ban-be.js` | Bạn bè |
| `man-hinh/chay.js` | Chạy |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/vuon-may/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Món từ 1.500 vàng trở lên đắt gấp đôi. Máy chăm vườn kiếm khoảng 7.700 vàng một giờ, mở hết món cần khoảng 28 giờ | commit có `tro-choi/co-chien/gia.js` | đo bằng máy chơi thử 4 giờ |
| Hội vườn tuần đấu với 6 hàng xóm do máy tính, thăm và giúp vườn hàng xóm, trò nhỏ Bắt bọ đêm, 13 loại huy hiệu ba hạng, gian hàng bán cả lúc tắt máy, lên sao chậu bằng bọ, nâng cấp xưởng, hái liền tay. Thêm 6 cây, 3 chậu, 2 xưởng với 6 món, 3 đồ bày, 3 hoa lai, 2 khách, 8 món trang trí; món mới (trừ hoa lai và khách) mở bằng vàng. Hạt khách cần có chấm xanh, khay lăn được bằng chuột, phím Q và E đổi hạt. Bốn mùa rơi hoa lá tuyết, đom đóm ban đêm. Điện thoại nằm ngang thấy trọn tầng 1 cùng khách. Sửa hình mũ phù thuỷ bị lỗi nét | commit có `tro-choi/vuon-may/du-lieu/hoi.js` | `vuon-may.test.cjs` (20 bài). Trình duyệt giả lập: 844×390, 640×360, 1366×768, 360×640, 390×844; tập chơi chỉ chạm khung vàng; bản lưu cũ; hai máy thăm vườn, cả khi một máy còn bản cũ |
| Mười khách mỗi người một hình, năm khách ở sân không trùng nhau. Tủ đồ 12 áo, 11 tóc, 9 mũ, 5 đồ sau lưng, 6 đồ cầm tay, bạn thăm vườn cũng thấy. Bảy bạn nhỏ mỗi loài tự làm giúp một việc mỗi 12 giây. Khách nói lời cảm ơn rồi đi, khinh khí cầu bay lên, người làm vườn có động tác. Cảnh nền có đảo xa, thác, phố làng | commit có `tro-choi/vuon-may/nguoi.js` | `vuon-may.test.cjs`. Trình duyệt: giao đơn, khí cầu, tủ đồ, đủ 7 bạn nhỏ, hai máy thăm vườn; 360×640, 390×844, 640×360, 740×360, 844×390, 1366×768 |
| Lai giống ra 12 hoa lạ, thời tiết đổi mỗi 15 phút, mười khách quen có mức thân và 30 chuyện kể. Nội dung và hình tự nghĩ, không lấy từ trò khác. Màn dọc: số vàng xuống hàng hai cho khỏi tràn | commit có `tro-choi/vuon-may/du-lieu/lai.js` | `vuon-may.test.cjs`. Trình duyệt gieo xen, hái ra hoa lai, tặng khách ở 360×640, 390×844, 740×360, 1366×768; hai máy thăm vườn, tặng hoa |
| Thêm 6 cây, 2 xưởng, 7 món hàng; mỗi tầng bày 2 trong 10 món đồ có tác dụng; bạn nhỏ tặng quà; hộp quà bay; tầng mây có cỏ, hoa, dây leo | commit có `DO_BAY` trong `tro-choi/vuon-may/ve.js` | `vuon-may.test.cjs`. Hai trình duyệt thăm vườn, tưới, tặng quà đúng; 390×844, 740×360, 1366×768 |
| Trò mới Khu Vườn Thiên Đường: 18 cây, 8 chậu, 8 nhà xưởng, 5 loài bọ, 9 tầng, đơn khách, khinh khí cầu, trang trí, thăm vườn bạn | commit có `tro-choi/vuon-may/luat.js` | `vuon-may.test.cjs`. Chăm liên tục thì giao 23–27 đơn trong 30 phút. Hai trình duyệt: tưới hộ, bắt bọ hộ, tặng quà đúng; 390×844, 740×360, 1366×768 |

## Bẫy đã gặp

- Khu Vườn: cây lớn theo giờ thật (`xong` là giây), tắt máy vẫn chạy. Khoá lưu `ngoc.vuon-may.1`; thêm trường mới thì phải đọc nó trong `VM.doc`, và nếu bạn bè cần thấy thì thêm vào `chup`, `moAnh`.
- Đồ bày: số liệu ở `D.DO`, hình ở `DO_BAY`, tác dụng tính qua hàm `bay(tầng, tên)` trong `luat.js`.
- Thời tiết tính từ giờ thật (`VM.troi`), không lưu. Mưa chỉ tưới khi vườn đang mở (`VM.mua` trong `chay.js`). Đổi tỉ lệ hay thứ tự trong `D.TROI` là lịch thời tiết đổi hết.
- Thứ tự trong `D.CHUYEN` và `v.than` đi theo `D.KHACH`. Thêm khách thì thêm vào cuối cả hai.
- Tủ đồ nằm trong `D.CANH` và `v.canh` (ao, toc, non, lung, tay). Bạn bè nhận theo thứ tự khoá, nên hai chỗ phải cùng thứ tự; thêm món vào cuối danh sách.
- `D.CAM_ON` và `KHACH` trong `nguoi.js` cũng đi theo thứ tự `D.KHACH`. Việc của bạn nhỏ (`thuGiup`) đi theo thứ tự `D.CANH.thu`.
- Sân vẽ lại cả khối khi có đơn đổi. Cảnh rời đi phải chép ra ngoài bằng `tachBay`, đừng gắn hoạt ảnh vào khách sắp bị vẽ lại.
- Mã món có ba loại: cây, món xưởng, hoa lai. Kiểm mã lạ thì dùng `VM.laMon`.
- Món mới phải có giá trong `gia.js` (`D.GIA`), tiền là `v.vang`. Trò này không dùng `KhoDo` vì đã có vàng riêng; `KhoDo.khai` ở đây còn làm bảng MIS lỗi, do `TIEN` trong `kho-do.js` không có tên trò này. Cờ `du` của tài khoản vẫn được nhận (`chung.js`).
- Ô giá trong `D.GIA` trùng tên với ô trong `D.CANH`, trừ màu mây là `may_mau`, vì `may` đã là xưởng.
- Hạt có giá thì khách không đòi cho tới khi mở (`chonMon`). Thêm món xưởng dùng hạt có giá cũng tự theo luật này.
- `v.bo` là số bọ còn giữ, bị tiêu khi lên sao. Đếm tổng thì dùng `v.boT`.
- Vườn hàng xóm tính từ kỳ bốn giờ (`bam`), không lưu, chỉ lưu việc đã giúp ở `v.hx`. Đổi `HANG_XOM` hay cách tính là vườn của kỳ đang chạy đổi theo.
- Điểm Hội vườn của hàng xóm cũng tính từ số tuần. Mức chuẩn (`chuanHoi`) theo cấp và ngày vào hội, đo bằng máy chơi thử: khoảng hai giờ chăm liên tục thì đứng đầu.
- Đang thăm hàng xóm thì `xem.id` là `"xom"`, thăm bạn thật thì là số. Chỗ nào gửi tin qua phòng phải xét điều này trước.
- Nhạc vườn đặt trong `datTroi` (ngày và đêm khác bài). Bắt bọ đêm đổi nhạc rồi gọi lại `datTroi` khi thoát.
