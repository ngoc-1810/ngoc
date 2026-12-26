# Linh Thú Phiêu Lưu

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/chieu.js` | Hệ, khắc hệ, trạng thái và mọi chiêu |
| `du-lieu/thoi-tiet.js` | Bốn kiểu thời tiết và bốn chiêu gọi thời tiết |
| `du-lieu/vat-giu.js` | Vật cho linh thú giữ |
| `du-lieu/dac-tinh.js` | Tính nết, đặc tính, đặc tính của từng hệ |
| `du-lieu/loai.js` | Mọi loài linh thú |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `vung.js` | Các vùng đất, người, chuỗi nhiệm vụ |
| `troi-ve.js` | Vẽ mưa, tuyết, cát, nắng, dùng cho ngoài đồng và trong trận |
| `dai-chieu.js` | Màn diễn riêng của chiêu mạnh nhất mỗi hệ. Đồ nghề dùng chung với Bắc Nam ở `tro-choi/man-dien.js` |
| `tran-ve.js` | Diễn trận đấu, đồ mặc trên người, hiệu ứng |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/the-gioi.js` | Thế giới |
| `man-hinh/cau-ca.js` | Câu cá |
| `man-hinh/muc-tieu.js` | Mục tiêu và chỉ đường |
| `man-hinh/dau.js` | Đấu |
| `man-hinh/nem-ngoc.js` | Ném ngọc ngay ngoài đồng |
| `man-hinh/khong-lo.js` | Linh thú khổng lồ |
| `man-hinh/noi-chuyen.js` | Nói chuyện, vào nhà |
| `man-hinh/bang.js` | Bảng: đội, túi, sách, bản đồ, bạn bè, cài đặt |
| `man-hinh/chi-so.js` | Đổi tính nết, đặc tính, tố chất, rèn luyện trong bảng từng con |
| `man-hinh/viec-ngay.js` | Việc mỗi ngày và quà |
| `man-hinh/thoi-tiet.js` | Thời tiết ngoài đồng, thẻ Thời tiết trong Sách |
| `man-hinh/giai-thue.js` | Giải Thuê Thú mỗi ngày |
| `man-hinh/doi-thu.js` | Đổi, tặng linh thú với bạn trong phòng |
| `man-hinh/choi-chung.js` | Chơi chung |
| `man-hinh/nut-phim.js` | Nút, phím |
| `man-hinh/vong-lap.js` | Vòng lặp |
| `man-hinh/mo-dau.js` | Mở đầu |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/linh-thu/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Menu MIS: mục Tự đánh bấm hộ nút Auto; đấu 1–1 chỉ dùng được mục này và các mục túi đồ của mình | commit có `tuDanh` trong `tro-choi/linh-thu` | một trận hoang; hai trình duyệt đấu 1–1, hai máy cùng kết quả; chưa thử điện thoại thật |
| Máy trên mức 0,6 (chủ hội quán, giải thuê, thú khổng lồ, tự đánh) đánh thử từng lệnh 8 lượt rồi mới chọn, biết đổi con đúng lúc; độ khó càng cao thì càng hay làm vậy. Thú hoang và người luyện thú thường vẫn chọn nhanh | commit có `chonNhanh` trong `luat.js` | Thắng máy giỏi nhất cũ 64% (3 con), 72% (6 con) |
| Cưỡi thú hệ Nước lướt trên hồ, biển, có thú bơi riêng (`LUOT` trong `vung.js`); đổi linh thú hai chiều; tặng thì con đó rời kho của mình (trước đây tặng xong vẫn còn, thành nhân đôi); thấy bạn đang cưỡi con gì | commit có `man-hinh/doi-thu.js` | `linh-thu.test.cjs`; hai trình duyệt đổi, tặng, huỷ giữa chừng |
| Đổi đồ hoạ giữa ván, cả trong trận đánh (`MucHinh.khiDoi` trong `tro-choi/the-gioi.js`) | commit có `doiMuc` trong `tro-choi/do-hoa.js` | trình duyệt giả lập, đổi qua lại các mức giữa trận: không tải lại trang, không lỗi |
| Kẹo, chiêu, tính nết, đặc tính, tố chất, nhận nuôi đều tốn xu (`gia.js`); chỉ nhận nuôi loài đã gặp, chỉ cưỡi loài đã bắt, tiến hoá phải đủ cấp | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Chiêu mạnh nhất của 12 hệ có màn diễn 3D riêng, kèm dải tên chiêu. Chỉ đổi phần vẽ, sát thương như cũ | commit có `dai-chieu.js` | `linh-thu.test.cjs`; diễn đủ 12 màn bằng trình duyệt, xong không còn vật thừa, đèn về như cũ |
| Thời tiết theo vùng, 8 phút đổi một lần, có tác dụng trong trận; bốn chiêu gọi thời tiết. Giải Thuê Thú: thuê 3 trong 6 con, thắng liền 7 trận, thắng thì được đổi một con, vô địch thì giữ luôn một con | commit có `du-lieu/thoi-tiet.js` | `linh-thu.test.cjs`: đội lấy bừa, không đổi con, vô địch 6%; trình duyệt cảm ứng ở 360×640, 390×844, 740×360 và laptop; hai máy đấu nhau có gọi thời tiết vẫn khớp |
| Mỗi con một khác như bản gốc: tố chất (IV 1–31), rèn luyện (EV, tổng 510), 7 tính nết, 15 đặc tính (mỗi hệ hai). Đổi được hết, miễn phí. Bốn việc mỗi ngày, quà là một con màu hiếm tố chất tối đa. Bản gốc không có nhân giống nên không làm | commit có `du-lieu/dac-tinh.js` | `linh-thu.test.cjs`. So một chọi một có và không có đặc tính: thắng 43–64% |
| Linh Thú: Linh thú khổng lồ, mỗi ngày một con (nút Khổng lồ). Đánh một mình hoặc rủ cả phòng cùng rút chung một thanh máu; hạ lần đầu trong ngày được một con màu hiếm. Sửa lỗi nặng: trên điện thoại mọi nút trong bảng bị cần điều khiển nuốt cú chạm (Bắc Nam, Linh Thú, Loạn chiến, Chiến sĩ). Đua xe: Street Triple có hai đèn tròn | commit có `khongLo` trong `tro-choi/linh-thu/loai.js` | `linh-thu.test.cjs`. Đội đúng hệ khắc thắng khoảng 78%, đội bừa 45%. Hai trình duyệt chung phòng ra cùng số máu; một bạn rời giữa trận vẫn hạ được |
| Linh Thú: thêm 4 vùng sau Đỉnh Liên Minh, 4 thủ lĩnh, 20 loài (3 huyền thoại) | commit có `LIEN_MINH` trong `tro-choi/linh-thu/game.js` | `linh-thu.test.cjs` |
| Linh Thú: 12 vật giữ, câu cá ở mép nước. Sửa máy chọn mãi chiêu trạng thái mà đối thủ miễn, làm kẹt trận | commit có `VAT` trong `tro-choi/linh-thu/loai.js` | `linh-thu.test.cjs`. Các vật giữ thắng nhau 47–55% |
| Trò mới Linh Thú Phiêu Lưu; mọi đồ miễn phí, không cần cấp; thách bạn bằng link ở Loạn chiến, Chiến sĩ | `85cf2ab` | `tro-choi/linh-thu/`, `tro-choi/thach.js`, `tro-choi/nhap-vai.js` |

## Bẫy đã gặp

- Lướt nước: `tg.ta.boi` cho phép vào ô nước, chỉ đặt trong `taoNgua`. Đổi thú cưỡi giữa nước thì `lenBo` đưa về bờ. Thú hoang dưới nước (`hoang.nuoc`) chỉ gặp được khi mình cũng ở dưới nước, để đứng bờ vẫn câu cá được.
- Đổi linh thú: người mời đổi trước rồi mới gửi `dXong`, nên đứt mạng giữa chừng thì có thể thừa một con, không bao giờ mất.
- Cảnh thật nằm ở `tro-choi/canh-that.js`, chung cho Linh Thú và Bắc Nam, chỉ chạy ở mức Trung và Cao. Nó tải ảnh trong `tro-choi/do-hoa`; tải hỏng thì trả `null` và cảnh tự về cây khối. Thêm loài cây hay loại đất thì sửa bảng `LOAI` và `NEN` trong đó. Thêm ảnh thì khai ở `data-them`.
- Người ở mức Trung, Cao được kéo tỉ lệ trong `dang()` của `tro-choi/nhan-vat.js`. Đồ mặc vẫn dựng theo số đo cũ, đừng tự nhân tỉ lệ thêm lần nữa.
- Thời tiết có sẵn (`troi` trong `danh`) chỉ dành cho trận ngoài đồng. Đấu với bạn, khổng lồ, nhà thi đấu, Tháp thì để trống, vì hai máy có thể đang ở hai vùng khác trời.
- Lớp màu `#troi-mau` dùng chung cho ngoài đồng và trong trận: ai gọi `dat` sau cùng thì thắng. Trận xong phải gọi lại `troiNgoai.dat`, đã làm trong `xong`.
- Đề Giải Thuê Thú sinh từ số ngày. Thêm loài, đổi chỉ số loài, đổi `sinh` là đề của ngày hôm đó đổi theo.
- `LT.toiDa` và `LT.cs` nhận cả con linh thú, không nhận loài và cấp. `LT.moi` cho tố chất giống hệt nhau ở mọi máy; con hoang phải bọc thêm `LT.sinh`, đối thủ lớn thì `LT.luyenKy`. Trùm khổng lồ không có đặc tính, để mọi máy ra cùng thanh máu.
- Bản lưu cũ không có tố chất: `LT.chuan` bù mức giữa (15). Gửi đội cho bạn thì gửi cả `iv, ev, tn, dt`, thiếu là hai máy đánh ra hai kết quả.
- Linh thú khổng lồ: mỗi máy tính trận của mình, chỉ gửi số sát thương (`kld`). Máu trùm chỉ được giảm, nên đừng cho nó chiêu hồi hay hút máu, nếu không các máy ra số khác nhau.
- Linh Thú: giờ trong game tính từ giờ thật (`gio` trong `vung.js`). Muốn thử ban đêm thì thay `Date.now` trong script.
- Người dùng từng xin đưa Pokémon thật vào Linh Thú (nói là có giấy phép). Đã từ chối: chỉ dùng linh thú tự đặt.
- Máy quay cố định: nhìn từ trên xuống theo hướng bắc, như bản gốc. Người chơi không xoay được, đây là yêu cầu của người dùng. Góc nằm ở `khoa` trong `man-hinh/the-gioi.js`.
- `dai-chieu.js`: hệ nào có chiêu lực cao hơn chiêu đang mạnh nhất thì phải viết màn diễn cho chiêu mới (bài kiểm tra có soát). Màn nào dời con thú (`x.m.g`, `x.d.g`) thì phải trả về đúng chỗ khi xong.
- Túi đồ: `G.tui` đếm bốn loại ngọc và Thuốc Tiên, giá ở `GIA_TUI` (`gia.js`), lấy ra dùng bằng `dungTui`. Trong trận hỏi qua `tui` truyền vào `DAU.dau`. Ném ngoài đồng tốn một Ngọc Thường.
