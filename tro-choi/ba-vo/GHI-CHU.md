# Bá Vô Chiến Xa

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/chien-xa.js` | Chiến xa và kỹ năng |
| `du-lieu/trang-bi.js` | Phụ kiện, đạo cụ, màu sơn, đồ gắn nóc, vệt chạy, ngọc giữa sân |
| `du-lieu/tran.js` | Bản đồ, chế độ, mức máy |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `ve/net.js` | Nét vẽ căn bản, nạp trước ba tệp dưới |
| `ve/that.js` | Vật liệu thật cho mức Trung, Cao: mặt đất, tường, sơn xe. Nạp ngay sau `ve/net.js`. Tải ảnh, phép phủ và tán lá ở `../vat-lieu.js`, dùng chung với Solo |
| `ve/xe.js` | Hình xe, trụ, bọ và đồ gắn nóc |
| `ve/san.js` | Hình sân: mỗi bản đồ một kiểu đất, tường, gạch, bụi |
| `ve/chieu.js` | Hình riêng của từng xe: đạn, vật rơi, vụ nổ, tuyệt chiêu. Nạp trước `ve/tran.js` |
| `ve/tran.js` | Vẽ cả trận: đạn, khói, vệt xích, vụ nổ |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/van-dau.js` | Bắt đầu và kết thúc |
| `man-hinh/menu.js` | Menu và các bảng |
| `man-hinh/dieu-khien.js` | Điều khiển |
| `man-hinh/vong-chay.js` | Vòng chạy |
| `man-hinh/choi-chung.js` | Phòng chơi cùng bạn |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/ba-vo/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Menu MIS: mục Tự đánh (`tuDanh` trong `man-hinh/dieu-khien.js`, dùng `BV.nghi` mức ác mộng); phòng online: chủ phòng dùng mọi mục, khách dùng mục có `khach: 1` | commit có `tuDanh` trong `tro-choi/ba-vo` | hai trình duyệt một phòng, cả hai tự đánh; trình duyệt giả lập; chưa thử điện thoại thật |
| Sáu xe mới (24 xe), mỗi xe một cơ chế chưa xe nào có: Gà Chọi (`lieu`, `ket`: càng ít máu càng đau, kết liễu), Cá Sấu (`hut`, `quat`: hút máu, quật quanh mình), Cá Nóc (`vo`: đạn vỡ mảnh), Rồng Lửa (phun lửa, `lua`: lướt để lại lửa), Sếu Đỏ (`ve`: lông vũ quay về), Cá Đuối (`lan`, `dien`: giật lan, vùng điện) | commit có `hetDan` trong `luat.js` | `ba-vo.test.cjs`; 380 trận 3 đấu 3 mức Khó, năm chế độ: xe mới thắng 40–64%; diễn đủ 18 chiêu bằng trình duyệt ở mức Thấp và Cao; Gara ở 640×360, 844×390, 390×844, 1366×768 |
| Máy học bằng tự đấu: chỗ đứng, lúc rút, lúc né, cách ngắm nằm trong `HOC` của `luat.js` | commit có `HOC` trong `ba-vo/luat.js` | Thắng bộ số cũ 58% trên 300 trận 3 đấu 3 |
| Nâng cấp lớn 25/12/2026. Chế độ **Sinh Tử** (vòng khói khép dần, thắng 3 hiệp). Hai xe **Cóc Tía** (nhảy qua tường) và **Mực Khói** (màn mực giấu đội, xoáy hút địch). Hai sân **Kho Pháo**, **Đầm Sen**, ô **thùng pháo** nổ dây chuyền. Săn Trùm thêm Bọ Nổ, Bọ Pháo, trùm Rết Thép, trùm nào cũng có chiêu báo trước. Chiến dịch chương hai (màn 19–24). Hai phụ kiện, một đạo cụ, ba đồ gắn, hai vệt, hai màu sơn, hai loại ngọc. Tính góp sức, hiệp phụ khi hoà, bậc thành thạo từng xe. Máy tính: thanh kỹ năng dưới đáy, hồng tâm, Tab xem điểm, tay cầm. Điện thoại: tự bắn, rung máy. Mũi tên chỉ mục tiêu, vạch chỉ hướng bị bắn, xác xe cháy, thời tiết từng sân, xem đồng đội lúc gục | commit có `buocHiep` trong `luat.js` | `ba-vo.test.cjs`; trình duyệt 844×390, 640×360, 1366×768; hai trình duyệt chung phòng ở Sinh Tử, Săn Trùm, Đấu Điểm; chỉ dẫn Tập chơi chạm từng bước. Máy đấu máy mức Khó: 220 trận bốn chế độ cũ, xe thắng 40–63%; 170 trận Sinh Tử, hai đội 87–83, nhưng Cú Đêm và Chuồn Chuồn chỉ 21–26%, Sao Chổi 70% (máy lái xe áp sát còn vụng) |
| Nhà chính 4200 lên 7500 máu, trụ 1900 lên 3200 ở Phá Thành (Săn Trùm giữ 4200): trước đó 24 trận máy đấu máy có một nửa xong trong 1 phút, giờ khoảng 2 phút | như trên | 24 trận máy đấu máy |
| Sửa lỗi: khách trong phòng thấy tên trùm là "undefined"; hai máy trùng tên trong một trận; máy tính hiện cần lái và nút bắn cảm ứng | như trên | như trên |
| Chiến dịch 18 màn có lời kể và 3 sao (`du-lieu/chien-dich.js`, `moChienDich` trong `man-hinh/menu.js`). Đồ mở bằng xu (`gia.js`) | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Đồ hoạ thật ở mức Trung, Cao: đất, gạch, gỗ, đá, lá, bùn, nước chảy; xe giáp thép có ốc, mối hàn, bụi bám; khói và tàn lửa. Mức Thấp giữ hình khối cũ | commit có `ve/that.js` | trình duyệt giả lập: 7 sân, 390×844, 844×390, 1000×560, khoảng 60 hình/giây; tải ảnh hỏng vẫn chơi được |
| 16 xe mỗi xe một hình đạn và một màn tuyệt chiêu riêng, 9 kiểu nổ theo xe, bảng báo hạ liền tay. Sát thương không đổi | commit có `ve/chieu.js` | `ba-vo.test.cjs`; diễn đủ 16 tuyệt chiêu bằng trình duyệt; 390×844, 740×360, 1366×768; hai máy chung phòng |
| Rùa Mây bớt 60 máu, Nhím Tuyết thêm 70 máu; sửa lời tả Sương Lành cho đúng 220 máu | commit có `solo/du-lieu/trang-bi.js` | `ba-vo.test.cjs` |
| Thêm nội dung tự nghĩ: 4 chiến xa (Nhện Tơ, Chuồn Chuồn, Tê Tê, Đom Đóm), sân Ruộng Bậc Thang và Làng Gốm có ô bùn, chế độ Rước Trống | commit có `buocTrong` trong `tro-choi/ba-vo/luat.js` | `ba-vo.test.cjs`. 282 trận máy đấu máy: xe thắng 37–60%, bốn xe mới 43–59%. Trình duyệt ở 360×640, 740×360, 1366×768; hai máy chung phòng chơi Rước Trống ra cùng kết quả |
| Đồ hoạ: năm sân vẽ riêng, vệt bánh xích, gạch vụn, khói, đèn pha ban đêm. Thêm ô đạo cụ (6 món, phím 4 hoặc F), 3 phụ kiện, 3 màu sơn, 8 món gắn nóc, 6 vệt chạy; cân lại xe | commit có `BVSan` trong `tro-choi/ba-vo/ve/san.js` | `ba-vo.test.cjs`. Máy đấu máy: xe thắng 39–65%, phụ kiện 40–57%, đạo cụ 42–57%. Hai trình duyệt chung phòng; 390×844, 844×390, 1366×768 |
| Trò mới Bá Vô Chiến Xa (bắn xe tăng nhìn từ trên xuống): 12 chiến xa, mỗi chiếc 3 kỹ năng, 9 phụ kiện, 9 màu sơn, 5 bản đồ, 4 chế độ, 4 mức máy, phòng online | commit có `tro-choi/ba-vo/luat.js` | `ba-vo.test.cjs`. Khó thắng Dễ 9/12, Ác mộng thắng Vừa 9/12; phụ kiện thắng 45–53%; xe thắng 36–77% (Kỳ Nhông còn hơi mạnh, Voi Pháo và Ong Lửa hơi yếu). Hai trình duyệt chung phòng chơi trọn trận; 844×390, 390×844, 740×360, 1366×768 |

## Bẫy đã gặp

- Hỏi `BVThat.co` để biết đang vẽ thật hay hình khối. Ảnh tải xong hoặc đổi mức thì sân và hình xe dựng lại (`khoaSan` trong `ve/tran.js`). Thêm sân mới phải viết mặt đất ở cả `ve/san.js` lẫn `DAT` của `ve/that.js`.
- Phép hoà màu `color` của canvas tô cả chỗ trong suốt: nhuộm xong phải cắt lại theo hình gốc, nếu không lá ra khối vuông.
- Bá Vô: chủ phòng tính cả trận trong `luat.js`, khách chỉ gửi lệnh và nhận ảnh chụp trận 12 lần mỗi giây (`nhip` của `NhapVai.phong`). Hình xe vẽ bằng mã trong `ve/xe.js`, không có tệp ảnh.
- Đạo cụ là kỹ năng thứ tư: `cd[3]`, lệnh `ky: 4`, lấy bằng `kyCua(u, 3)`. Thêm kiểu mới thì dạy cả máy dùng nó.
- Trạng thái mới của xe (`u.tt.…`) phải ghi vào mảng `TT` trong `luat.js`, chỉ nối vào cuối, nếu không khách trong phòng không thấy.
- Rước Trống: hai hàng ô giữa sân (`lanTrong`) tự dọn trống lúc mở ván. Vẽ sân mới thì đừng trông vào tường ở hai hàng đó.
- `ve/chieu.js`: hình vẽ theo đơn vị một ô đất, độ dày nét cũng vậy (0,045 chứ không phải 3). Thêm xe mới thì thêm hình vào `DAN` và `CHIEU`; thiếu thì xe vẫn chơi được nhưng đạn là chấm tròn.
- Ô mới trên sân (như `p`) phải khai ở: `chanXe`, `chanDan`, `duong` của máy, `chup` và `nhanChup` trong `luat.js`, màu ở `banNho` và hình trong `ve/tran.js`.
- Đang nhảy thì `u.nhay` có giá trị (chỉ máy chủ phòng biết), khách nhìn `u.tt.bay`. Chỗ nào bắt trúng xe thì nhớ bỏ qua xe đang nhảy.
- `v.to` của vùng: 1 lưới tơ, 2 màn mực, 3 xoáy, 4 lửa, 5 điện. Khách chỉ nhận số này, không nhận kỹ năng gốc.
- Sinh Tử: `s.bo` có giá trị là đang ở chế độ này. Mỗi hiệp `moHiep` dựng lại sân, xoá đạn, vùng, mìn, pháo con; thêm thứ gì nằm trên sân thì dọn cả ở đó.
- Săn Trùm gửi loại bọ cho khách bằng số âm ở cột thứ 12 (`-kq`), số dương là trùm.
- `suKien` trong `ve/tran.js` trả về Map tên tiếng → cao độ, không còn là Set.
- Đạn có nét riêng của xe (`vo`, `ve`, `lan`…) phải chép trong `banThuong`, kỹ năng thì tự mang theo cả bảng số.
- Hình xe vẽ trong vòng 71 điểm quanh tâm (`hinhXe`), dài hơn là bị cắt.
