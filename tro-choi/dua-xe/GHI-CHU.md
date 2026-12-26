# Đua xe

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `am-thanh.js` | Phối tiếng chu kỳ đánh lửa, tiếng cơ khí, tiếng gió và lớp bản thu có giấy phép |
| `cua-hang.js` | Kiosk tương tác trong game |
| `dan-pho.js` | Mỗi kiểu thân xe, bánh và chi người đi bộ chỉ cần một lượt vẽ cho cả phố |
| `duong-thang.js` | Đường thử thẳng tắp, dựng trong máy nên không cần mạng |
| `gara.js` | Sàn trưng bày dùng chung mô hình với đường đua, có bộ đèn riêng |
| `giao-hang.js` | Giao hàng: chỉ có khi chạy tự do trên bản đồ thật |
| `giao-thong.js` | Hướng +x, mặt đất x/z |
| `goc-nhin.js` | Ngôi thứ nhất dùng chung xe, tay lái, đồng hồ và chuyển động khung sườn với ngôi thứ ba |
| `lai-xe-nang-cao.js` | Thông số cân bằng game, không phải dữ liệu thử nghiệm của sản phẩm thật |
| `mo-hinh.js` | Mô hình xe và người lái |
| `noi.js` | Danh sách chỗ chạy |
| `pho.js` | Dựng phố 3D từ dữ liệu bản đồ: cả một khu trong thư mục ban-do, hoặc từng ô nhỏ do the-gioi.js tải về |
| `phong.js` | Phòng đua bạn bè |
| `su-nghiep.js` | Sự nghiệp: 12 chặng đặt sẵn đường, trời, nhóm xe và ba đối thủ |
| `than-xe.js` | Thân từng xe, đo theo ảnh chụp ngang xe thật |
| `the-gioi.js` | Bản đồ thật ở bất kỳ đâu: tải ô bản đồ OpenStreetMap (qua OpenFreeMap) quanh chỗ xe đang chạy rồi dựng thành phố từng ô nhỏ |
| `tin-hieu.js` | Thiết bị chạy phố |
| `vat-lieu.js` | Chất liệu nhúng để vẫn tải được từ file: |
| `xe-ma.js` | Xe ma: ghi lại lượt chạy nhanh nhất trên từng đường, lần sau chạy lại bên cạnh bạn |
| `xe.js` | Thông số xe, đồ độ và vật lý |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Giao hàng không dẫn vào ngược chiều phố một chiều nữa (`timDuong` trong `the-gioi.js`). Phố có `oneway` là -1 giờ xe chạy đúng chiều. Từ đợt sau, đường đua cũng tránh ngược chiều | commit có `dungChieu` | 25 lộ trình quanh Nguyễn Huệ: quãng đi ngược chiều từ 41,4% còn 0,5%, dài thêm 15%. Tự lái 6 lượt, mỗi lượt 7 phút: trung bình 3,8 đơn, trễ 1,2 |
| Đường đua hết chạy ngược chiều phố một chiều; Đại lộ Thăng Long và Đường 2 Tháng 9 đổi đầu xuất phát (`noi.js`). Xe ma ghi trên lộ trình cũ có đầu hoặc cuối lệch quá 60 m thì bỏ (`dungDuong` trong `xe-ma.js`) | commit có `dungDuong` | Quãng ngược chiều: Thăng Long 3224 m, 2 Tháng 9 2560 m, Quốc lộ 51 3940 m, Ven biển 128 m còn 0; Monaco 604 còn 92, Shibuya 576 còn 16 |
| Nhà đè lên lòng đường thì không dựng nữa (`deDuong` trong `the-gioi.js`): trước đây tường bịt kín đường đua Monaco và góc cua Shibuya, xe không qua được | commit có `deDuong` | Mất 2–7% số nhà quanh đường đua. Monaco: 50 điểm bịt kín còn 0. Tự lái chạy hết Monaco, Quốc lộ 51, Ven biển, Bến Thành, Cầu Rồng, Thăng Long, 2 Tháng 9. Shibuya được 3,5/3,9 km trong 7 phút, còn tông góc nhà ở cua gắt |
| Lộ trình giao hàng bắt đầu và kết thúc ngay mặt đường cạnh xe (`sat` của `timDuong`) | commit có `deDuong` | Đầu lộ trình cách xe xa nhất 66,8 m còn 14,3 m |
| Tự lái: coi xe cắt ngang chiếm cả quãng tới chỗ dự đoán, sang làn tính theo tốc độ, bẻ lái đủ khi lệch xa (trước cứ chạy vòng tròn), tới mép nước thì dựng lại trên đường | commit có `deDuong` | Giao hàng 12 lượt, mỗi lượt 7 phút: không ngã lần nào (trước 4 lần trong 8 lượt) |
| Xe phố hết trượt ngang khi đứng yên và hết khựng tức thì khi cọ nhau (`giao-thong.js`) | commit có `deDuong` | Xe đè nhau ở Landmark 81: 1,64% còn 0,01%, xe đứng quá 20 giây 11,4% còn 5,2%, tốc độ trung bình 4,3 lên 8,3 km/h |
| Menu MIS: mục Tự lái (`tuDanh` trong `game.js`): theo đường đua hoặc lộ trình giao hàng, tránh xe, tự sang số. Đua phòng dùng được mọi mục về xe mình | commit có `tuDanh` trong `tro-choi/dua-xe` | ba vòng Bến Thành: về đích cả ba, ngã tổng cộng 1 lần, khoảng 43 km/h. Đua phòng hai máy: cả hai tự chạy được |
| Tự lái khi Giao hàng: đang ở trong hầm chui thì chạy ra đã (lộ trình chỉ nằm trên mặt đất), kẹt thì lùi quay đầu, ba lần không thoát thì đặt lại xe ra đường (`doLai` trong `game.js`) | commit có `doLai.ket` | phố Nguyễn Huệ, 7 phút mỗi lượt: từ 0–1 đơn lên 2–4 đơn. Vẫn có đơn trễ và có lúc ngã |
| Hết kẹt xe ở ngã tư: xe chờ nhau quá 8 giây thì được lách qua xe khác hướng, xe đứng chắn quá lâu thì dọn (`lachQua` trong `giao-thong.js`) | commit có `lachQua` | 240 giây ở Nguyễn Huệ: xe đứng chết quá 20 giây từ 26% còn 0%, tốc độ trung bình 14,8 lên 20,5 km/h |
| Đổi đồ hoạ giữa cuộc đua (`apMuc` trong `game.js`, `theoHinh` trong `vat-lieu.js`). Xe, mái nhà, cây khối đã dựng thì theo mức mới từ lần dựng sau | commit có `doiMuc` trong `tro-choi/do-hoa.js` | trình duyệt giả lập, đổi qua lại các mức giữa trận: không tải lại trang, không lỗi |
| Xe mở bằng xu, giá theo mô-men xoắn (`gia.js`); màn sự nghiệp cho mượn xe | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Đua xe: đủ 55/55 xe có thân dựng theo số đo từ ảnh (ảnh ngang của hãng hoặc Wikimedia; ảnh chéo thì nắn phẳng bằng bốn điểm trên hai bánh). CB500F đo theo CB500 Hornet (đời kế nhiệm), Street Triple theo đời 675, PCX theo đời 2015, R1 theo đời 2011, GSX-R750 theo đời 2007. Satria và Raider đen chung thân với Raider. Đã xoá các nhánh thân cũ trong `mo-hinh.js` | commit có `raiderBlade: THAN_XE.raider` trong `tro-choi/dua-xe/than-xe.js` | `tro-choi/dua-xe/than-xe.test.cjs`; trình duyệt ở 390×844, 640×360, 1366×768; mọi món độ dựng không lỗi |
| Đua xe: thách bạn bằng link, bạn chạy bên cạnh xe ma của mình (cùng đường, cùng trời) | commit có `goiMa` trong `tro-choi/dua-xe/xe-ma.js` | `tro-choi/thach.test.cjs`, `THACH` trong `tro-choi/dua-xe/su-nghiep.js` |
| Đua xe online: bảng hạng trực tiếp, rớt mạng vào lại đúng chỗ | `0ea33f2` | `tro-choi/dua-xe/phong.js` |

## Bẫy đã gặp

- Thân xe Đua xe nằm ở `than-xe.js`: mỗi mảng là một viền đo trên ảnh, cách ghi có ở đầu tệp. Mảng dán (`+`) và đèn phải đứng ngay sau mảng nền của nó. Đèn bọc mép (`l+^`) phải dùng chung đỉnh với viền mảng nền, nền không dùng `~`, nếu không mép đèn bị rách. Xe mới bắt buộc có số đo trong tệp này. Ảnh chỉ dùng để đo, đừng đưa vào repo. Sửa đầu xe thì mở góc Mắt lái: đồng hồ tự nổi lên theo viền thân (`taoDongHo`), gương soi đứng theo `userData.guong` do `mo-hinh.js` ghi.
- Đồ độ, đồ chơi có giá ở `gia.js` (loại `do`, mã `nhóm-số thứ tự`), mua một lần lắp cho mọi xe. Mã theo số thứ tự trong `DO`: thêm món thì thêm vào cuối nhóm, chèn giữa là người chơi mất món đã mua.
