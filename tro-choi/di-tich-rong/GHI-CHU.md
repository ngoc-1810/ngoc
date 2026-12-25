# Di Tích Rồng

Theo kiểu Đảo Rồng (Memobi). Mọi thứ riêng của trò này nằm trong thư mục này. Rồng, đảo, biểu tượng, tên đều tự vẽ, tự đặt.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa |
| `du-lieu/rong.js` | Bảy tộc, 56 loài rồng, cặp lai ra loài hiếm, sách kỹ năng |
| `du-lieu/trang-bi.js` | Ba chỗ mặc, sáu bộ: chỉ số, màu, sức mạnh khi đủ bộ |
| `du-lieu/dao.js` | Năm hòn đảo, đồ trang trí, thức ăn, ngọc |
| `du-lieu/vien-chinh.js` | Vùng, ải, việc mỗi ngày, vòng quay, đối thủ đấu trường |
| `du-lieu/vuon-hoa.js` | Hai mươi ô đất, chậu hoa, Rồng Hoa và các mốc quà |
| `du-lieu/lenh-bay.js` | Lệnh trong trận (giá long khí), số liệu đua bay: số vòng, tốc độ, mốc quà |
| `gia.js` | Giá mọi món phải mua: trứng, ngọc, sách, bộ trang bị, đồ trang trí, đồ vườn. Không ghi là cho sẵn |
| `du-lieu/ham.js` | Hầm Di Tích: loại cửa, 12 cổ vật; cộng hưởng tộc |
| `du-lieu/thanh-tuu.js` | 24 thành tựu và quà |
| `du-lieu/che-do.js` | Giữ Tổ Rồng (đường, ụ đá, kiểu bắn từng tộc, giá long khí) và Đấu Ngọc (bàn, chiêu từng tộc) |
| `luat-to.js`, `luat-ngoc.js` | Luật của hai lối chơi đó, không vẽ gì |
| `luat.js` | Luật chơi: nuôi, lai, ấp, chỉ số, trận đấu, hầm, mua bán. Không vẽ gì |
| `ve/rong.js` | Vẽ rồng bằng mã, ba dạng tiến hoá |
| `ve/trang-bi.js` | Vẽ mũ, giáp cổ, yên lên rồng và làm hình trong bảng |
| `ve/chieu.js` | Cảnh tuyệt chiêu của bảy tộc, hơi thở của hàng sau |
| `ve/dao.js`, `ve/tran.js` | Vẽ đảo, đồ trang trí, bản đồ viễn chinh; nền và hiệu ứng trận |
| `ve/to.js` | Nền, ụ đá, tổ trứng, đạn của Giữ Tổ Rồng |
| `ve/khong-khi.js` | Cánh hoa, tuyết, tàn lửa, mưa bay trên đảo và trong trận |
| `ve/bieu-tuong.js`, `ve/net.js` | Biểu tượng nút; nét vẽ dùng chung |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/dao.js` | Màn đảo: rồng đi lại, thu vàng, bày đồ |
| `man-hinh/rong.js` | Bảng rồng: chăm sóc, khảm ngọc, sách, tiến hoá |
| `man-hinh/trang-bi.js` | Thẻ Trang bị trong bảng rồng |
| `man-hinh/ap-lai.js` | Lò ấp, lai tạo, trứng nở |
| `man-hinh/tui.js` | Shop, balo, sổ rồng, nhiệm vụ, quà ngày, vòng quay, thuyền, cài đặt |
| `man-hinh/tran-dau.js` | Diễn trận đấu |
| `man-hinh/vien-chinh.js` | Bản đồ, ải, đội hình, đấu trường, tháp |
| `man-hinh/giu-to.js`, `man-hinh/dau-ngoc.js` | Bảng chọn và màn chơi của Giữ Tổ Rồng, Đấu Ngọc |
| `man-hinh/ham.js` | Bảng Hầm Di Tích: độ khó, chọn cửa, chọn cổ vật |
| `man-hinh/vuon-hoa.js` | Bảng Vườn hoa: vườn, chậu, đánh Rồng Hoa |
| `man-hinh/dua-bay.js` | Đua bay: bảng chọn rồng, màn bay, bảng điểm cả phòng |
| `man-hinh/ban-be.js` | Phòng: thăm đảo, cho ăn hộ, đấu rồng |
| `man-hinh/chay.js` | Khung nút, chọn tộc, tập chơi, vòng khung hình |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/di-tich-rong/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Thêm 20 loài (tổng 56, có rồng hai đầu, ba đầu, dáng cá). Bản đồ thứ hai Quần Đảo Trời năm vùng, mỗi vùng một luật riêng cho cả hai bên. Hai lối chơi mới: Giữ Tổ Rồng 30 màn trên ba bản đồ, Đấu Ngọc leo tầng. Sáu thành tựu, hai việc mỗi ngày | commit có `du-lieu/che-do.js` | `di-tich-rong.test.cjs`; trình duyệt chơi trọn ván cả hai lối ở 640×360, 844×390, 390×844, 1366×768 |
| Người mới còn 500 vàng, 10 kim cương (trước là 2.000 và 50); giá trong Shop gấp đôi, trừ trứng bậc 1 và đồ vườn | commit có `tro-choi/co-chien/gia.js` | `di-tich-rong.test.cjs` |
| Hầm Di Tích mười tầng, mười độ khó, 12 cổ vật, trùm Cổ Thạch Long. Đồ trong Shop, sách, trang bị, trang trí phải mua (trước đây phát miễn phí). Cộng hưởng tộc, 18 thành tựu, năm loài mới (Đèn Lồng, Trống Sấm, Bình Minh, Nguyệt Thực, Cổ Thạch), sổ rồng ghi cách kiếm từng loài, đồ bày trên đảo thêm 3% vàng mỗi món. Trận đấu: xếp đội chéo cho khỏi đè nhau, bảng sát thương từng con, hiệu ứng thời tiết, phím tắt máy tính, nhớ tốc độ. Sửa bước 1 Tập chơi bị kẹt, nút Trang trí đè nút Nhiệm vụ ở 640×360 | commit có `du-lieu/ham.js` | `di-tich-rong.test.cjs` in tỷ lệ phá hầm; trình duyệt giả lập ở 844×390, 640×360, 1366×768 đi hết một chuyến hầm; bản lưu cũ mở được; hai máy chung phòng đấu ra kết quả khớp |
| Sửa bảng: thẻ Shop "Vàng, đồ vườn" vỡ khung, nút Quay bị nhãn đĩa che, bảng cũ vẽ đè lên bảng mới | commit có `lamMoiLo = lamMoiThuyen` trong `man-hinh/chung.js` | trình duyệt giả lập ba cỡ màn |
| Trang bị rồng: mũ, giáp cổ, yên giáp hiện trên cả bốn dáng rồng, sáu bộ, cường hoá +10; bảy cảnh tuyệt chiêu riêng cho bảy tộc, dải chân dung, hàng sau phun hơi thở; đảo sáng tối theo giờ thật | commit có `du-lieu/trang-bi.js` | `di-tich-rong.test.cjs`: sáu bộ thắng nhau 30–54%; trình duyệt ở 360×640, 390×844, 640×360, 740×360, 1366×768; hai máy đấu nhau ra kết quả khớp |
| Ra lệnh trong trận (nhắm địch, Gầm, Che chắn, Hồi sức, tốn long khí), thanh nộ và vòng khiên hiện trên rồng. Đua bay: giữ và thả để bay qua vòng gió, mỗi ngày một đường, cả phòng so điểm. Cả hai tự nghĩ, không lấy từ bản gốc | commit có `du-lieu/lenh-bay.js` | `di-tich-rong.test.cjs`: hai đội ngang sức để tự đánh thắng 52%, ra lệnh đều thắng 81%; 60 ngày đường bay đều qua được; trình duyệt cảm ứng ở 360×640, 390×844, 740×360, 1366×768; hai máy chung phòng |
| Vườn hoa theo sự kiện của bản gốc: xới đất bằng xẻng, ô vàng miễn phí, hoa nở 0 giờ và 12 giờ, phân bón, chậu giấu món đặc biệt; Rồng Hoa đổi mỗi ngày, quà theo máu trừ được, cả phòng cộng sức; ba loài mới Mẫu Đơn, Lam Ngọc, Cốt Cổ | commit có `gatHoa` trong `tro-choi/di-tich-rong/luat.js` | `di-tich-rong.test.cjs` in sức đánh Rồng Hoa; trình duyệt ở 360×640, 390×844, 740×360, 1366×768; hai trình duyệt chung phòng thấy cùng một số máu |
| Trò mới Di Tích Rồng: 28 loài, 5 đảo, lai, ấp, tiến hoá, khảm ngọc, sách, viễn chinh 7 vùng, tháp, đấu trường, thăm đảo và đấu với bạn | commit có `tro-choi/di-tich-rong/luat.js` | `di-tich-rong.test.cjs`; đi trọn mọi màn ở 390×844, 740×360, 1366×768; hai trình duyệt thăm đảo, cho ăn hộ, đấu rồng ra kết quả khớp nhau |

## Bẫy đã gặp

- Tiền của trò này là vàng và kim cương trong bản lưu (`v.vang`, `v.kim`), không dùng ví của `kho-do.js`. Món đã mua nằm ở `v.co`. Bản lưu cũ: món nào đang dùng thì `DR.doc` coi như đã mua. Tài khoản có cờ `du` thì `laDu()` cho mọi món.
- Máu rồng vào trận có thể không đầy (trường `con`), nên màn trận lấy máu đầu từ `kq.dau`, không phải `kq.max`.
- Quái có cờ `quai: 1` để không được cộng hưởng. Tạo địch mới thì đi qua hàm `quai()` trong `luat.js`, thiếu cờ là ải khó lên.
- Trận trong hầm dùng hạt cố định theo tầng, để thoát ra vào lại không đổi được vận. Đổi `COVAT`, `suc` hay `heHam` thì xem lại tỷ lệ test in ra.
- Thêm loài rồng là đội ở tháp và đấu trường đổi theo, vì hai chỗ đó bốc loài theo số thứ tự.
- Khung Tập chơi ẩn khi có bảng mở, nên điều kiện xong bước không được chỉ xét `$("nv-bang").open`.
- Vẽ rồng của người chơi hay của địch thì truyền `r.mac` vào `R.anh` và `R.dan`, thiếu là con đó hiện ra không mặc gì.
- Đổi số trong `du-lieu/trang-bi.js` thì xem lại bảng tỷ lệ thắng của sáu bộ mà test in ra: mỗi bộ thắng các bộ khác 25–75%.
- Cảnh tuyệt chiêu cần biết trước ai trúng, nên `chieuTran` đọc trước các việc `trung` đứng sau việc `chieu`. Thêm loại việc mới vào `danh` thì giữ thứ tự này.
- Trời trên đảo theo giờ máy (`buoiTroi`). Thử ban đêm thì gán lại hàm này trong trình duyệt.
- Ra lệnh giữa trận là gọi lại `DR.danh` với danh sách lệnh dài hơn, phần đã diễn phải giữ nguyên. Vì vậy lệnh chỉ có hiệu lực từ lượt kế tiếp, và không được gọi `r()` thêm trong `raLenh` của `luat.js`. Đấu với bạn (`banBe`) không ra lệnh, vì hai máy phải ra cùng một trận.
- Đường đua bay sinh từ số ngày. Đổi `D.BAY` hay thứ tự gọi `r()` trong `DR.taoBay` là đường của ngày hôm đó đổi theo, điểm trong phòng không còn so được giữa hai máy chạy hai bản.
- Nút trong trận: ba nút lệnh ở góc trên bên trái và nút tốc độ góc trên bên phải khi màn ngang, vì góc dưới có rồng địch cần chạm để nhắm.
- Trận đấu tính xong từ đầu bằng `luat.js` theo số `hat`, màn hình chỉ diễn lại. Hai máy phải nhận cùng đội và cùng `hat`, nếu không mỗi bên thấy một kết quả.
- `NhapVai.bang` dùng lại một thẻ `.s-than` cho mọi bảng. Đừng đổi `className` của nó, bảng mở sau sẽ dính bố cục của bảng trước.
- Hộp thoại (`NhapVai.thoai`) nằm dưới bảng `dialog` đang mở. Hỏi người chơi lúc chưa biết họ đang mở gì thì đóng bảng trước.
- Dữ liệu đảo bạn gửi sang là của người lạ: luôn đọc qua `DR.moAnh`.
- Vườn hoa đếm theo buổi (`buoi()` trong `man-hinh/vuon-hoa.js`, đổi lúc 0 giờ và 12 giờ theo giờ máy). `v.vuon.o` lưu số thứ tự ô, nên đừng đổi thứ tự `O_DAT`; muốn thêm ô thì thêm vào cuối.
- Sức cả phòng với Rồng Hoa là tổng số mỗi máy tự khai trong `h` của `DR.chup`, không ai giữ tổng chung. Bạn rời phòng thì phần của họ không còn tính, mốc đã nhận thì vẫn giữ.
- Rồng Hoa lấy cấp theo con cao nhất đội. Đổi `than` hay `HE_HOA` thì xem lại tỷ lệ test in ra.
- Rồng khởi đầu của mỗi tộc là loài đầu tiên của tộc đó trong `du-lieu/rong.js`. Thêm loài thì để xuống dưới, rồi xem lại tỷ lệ phá hầm test in ra.
- Vùng có `sau` thì mở khi qua hết vùng đó, không rơi mảnh phong ấn. `gio` là luật của vùng, cộng chỉ số cho cả hai bên.
- Đấu Ngọc diễn bằng `await`: sau mỗi lần chờ phải hỏi lại `con()`, vì người chơi có thể đã thoát.
- Lớp `.to` là khung bản đồ rộng bằng màn hình. Đừng gắn nó cho ô trong bảng.
