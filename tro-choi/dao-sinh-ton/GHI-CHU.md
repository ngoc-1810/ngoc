# Hòn Đảo Sinh Tồn

Người dùng đặt làm 24/12/2026, theo kiểu The Isle: sống đời một con thú trên đảo, máy quay **xoay tự do** quanh mình, đói khát, lớn lên, kỹ năng riêng từng loài, hình và cử động càng giống thật càng tốt. Chơi một mình hoặc cùng bạn, tối đa 8 người một đảo.

## Sửa gì mở tệp nào

| Việc | Tệp |
|---|---|
| Số liệu 22 loài, kỹ năng, 13 đột biến | `du-lieu/loai.js` (`kt`: cao hông, tới mũi, tới đuôi, nửa ngang, cao đỉnh, tính bằng mét, đo từ mô hình) |
| Mức khó, màu da, bản năng, ba tiếng kêu | `du-lieu/doi-song.js` |
| Giá mở loài, màu da (hổ phách) | `gia.js` |
| Lớn lên, đói khát, sát thương, đột biến, đời sau, bản lưu | `luat.js` |
| Hình đảo: núi, sông, hồ, đầm lầy, tên vùng | `dia-hinh.js` |
| Nạp mô hình, ba mức chi tiết | `thu.js` |
| Dáng đi, bơi, bay, cắn, húc, quất đuôi, nằm, chết | `dong-tac.js` (tính từng khung, không có tệp động tác) |
| Tiếng kêu | `tieng-thu.js` (tự tổng hợp, không có tệp âm thanh) |
| Cây cỏ, trời, mưa, giông sét, ngày đêm | `man-hinh/dao.js` |
| Đánh nhau, trúng đòn, vẽ con vật | `man-hinh/con-vat.js` |
| Dấu chân, vết máu, vùng di cư | `man-hinh/dau-vet.js` |
| Thú máy: săn, trốn, ăn, uống, đi đàn | `man-hinh/thu-may.js` |
| Bản năng, tắm bùn, kêu gọi, nhìn đêm, thú chúa, kỷ lục, bảng màu da và mức khó | `man-hinh/doi-song.js` |
| Chim, đom đóm | `man-hinh/song-dong.js` |
| Con của người chơi, máy quay, chết, làm tổ | `man-hinh/nguoi.js` |
| Thanh máu, mũi tên đánh hơi, bản đồ | `man-hinh/hud.js` |
| Chơi cùng bạn: phòng, tin gửi nhận, tên trên đầu | `man-hinh/mang.js` (đầu tệp có danh sách tin) |
| Nút, phím | `man-hinh/dieu-khien.js`, `style.css` |

## Dựng lại mô hình

Mô hình trong `thu/` do `cong-cu/` dựng bằng Blender (gói `bpy` của Python), không lấy của ai. `con.py` là điểm bắt đầu, `khunglong.py` và `bonchan.py` là hình từng loài, `goi.mjs` nén lại (cần gói `meshoptimizer`). Đổi hình thì đo lại `kt` và chụp lại `anh/<loài>.webp`.

## Bẫy

- Chơi cùng bạn: con do máy khác tính có `c.xa` (số hiệu người giữ, `0` là chủ phòng, nên phải so với `undefined`). Đừng trừ máu, đẩy lùi hay đổi việc của nó ở máy mình; đi qua `trungDon`, nó tự gửi sang máy giữ. Thú máy chỉ chủ phòng nuôi: khách không gọi `themCon` cho thú.
- Vật liệu thú phải là `MeshStandardMaterial`. `MeshLambertMaterial` không nhận ánh trời của cảnh, mặt khuất nắng sẽ đen kịt.
- Lông (`vatLong`) ngắn dần từ má tới mõm theo `uMat`, nếu không sẽ che mắt và miệng.
- Các tệp `man-hinh/` chung một vùng biến toàn cục với `du-lieu/`: đừng khai trùng tên.
- Điện thoại dùng nút tròn và cần đi; máy tính dùng thanh phím ở giữa cạnh dưới. Cùng một bộ nút trong `#touch`, khác nhau ở khối `@media not (pointer: coarse)` trong `style.css`.
- Đòn chỉ trúng con ở trước miệng (`timTrung`). Loài đánh bằng đuôi (`sau`) mà địch ở trước mặt thì tự đổi thành húc.
- Con cùng loài do máy điều khiển không đánh trúng nhau, trừ khi cố ý nhắm.
- Việc mới làm được trong trò mà muốn thành bản năng: thêm vào `BAN_NANG` rồi gọi `banNang("mã")` đúng lúc làm xong. Gọi thừa không sao, chỉ việc đang giao mới tính.
- Mức khó (`DAO`) và thú chúa chỉ có khi chơi một mình; `daoNay()` tự trả về Đảo hoang khi chơi chung.
- Kêu gọi: `keuGoi(k)` chạy ở máy người kêu, `thuNghe` chạy ở máy nuôi thú (chủ phòng), `ketTieng` báo kết quả. Khách kêu thì đi qua tin `g`. Con nào sợ do `Luat.soDoa` quyết định.
- Bảng `#tieng` đang mở thì phím 1, 2, 3 là chọn tiếng kêu, không phải kỹ năng.
- Lão làng không phải giai đoạn thứ năm: là số `gia` 0..1 chạy sau khi `lon` tới 1. Đừng thêm vào `GIAI_DOAN`, nhiều chỗ đếm theo bốn giai đoạn.
- Con nối dõi được lưu ngay lúc chết (`toiChet`), không đợi bấm nút.
- Tin `p`, `b`, `n` có thêm bốn ô cuối (đột biến, tuổi già, màu da, bùn). Đừng thêm cờ vào `CO`: bản cũ kẹp số cờ ở 8191, số lớn hơn sẽ bật hết mọi cờ.
- Màu da, vết thương, bùn cùng nằm trong `NHUOM_THAN` của `thu.js`, chạy ở mọi mức đồ hoạ và cả lớp lông.
- Chỗ trú ở `TRU` trong `dia-hinh.js`: phải là đất bằng, khô, gần nước ngọt, xa vùng di cư (test có soát).
- Thử nhanh: đặt `window.requestAnimationFrame = () => 0` rồi gọi `nhip_(0.05)` nhiều lần, 10 phút trên đảo chạy hết khoảng 4 giây.

- Nút `#bay` là Bay với loài có cánh, là Nhảy với loài khác. Nút `#nap` là Rình, đang bơi mà loài đó có `lan` thì là Lặn.
- Lặn: máy quay xuống nước, `duoiNuoc` đổi sương và ẩn vòm trời. Ngoi lên thì đặt `troiCu = ""` để `troiLuc` trả lại như cũ.
- Dấu chân chỉ ghi cho con cách máy quay dưới 100 m. Script thử chạy nhiều nhịp liền thì phải dời `camera.position` theo.
- `vaoDoi` đổi chỗ nếu toạ độ nằm dưới nước. Muốn thử bơi thì đặt `tg.toi.x`, `tg.toi.z` sau khi vào.

## Việc đã làm

| Việc | Đã thử |
|---|---|
| Menu MIS: mục Tự đánh (`tuDanh` trong `man-hinh/nguoi.js`) mượn đầu óc thú máy (`mayLai` trong `man-hinh/thu-may.js`); ở phòng, khách sửa được con của mình | trình duyệt giả lập: tự tìm nước, tự đi ăn; hai trình duyệt chung đảo, cả hai con tự đi |
| Đổi đồ hoạ giữa ván (`MucHinh.khiDoi` trong `man-hinh/chung.js`): cảnh thay ngay, con vật dựng lại dáng | trình duyệt giả lập: Cao, Thấp, Trung trong lúc chơi, không tải lại trang |
| Làm mới cả trò | `dao-sinh-ton.test.cjs`; trình duyệt chạm thật theo Tập chơi, lên giai đoạn, chọn đột biến, lưu, tải lại, chết ở 390×844 và 640×360; bấm phím ở 1366×768; đảo tự chạy 10 phút; cả 22 loài đánh trúng bằng mọi đòn |
| 24/12/2026: dựng lại hình 22 loài (đầu, mõm, tai, răng, hoa văn, lông), sửa thú bị đen ở mặt khuất nắng | Xem ảnh cả 22 loài, chạy lại mọi đòn |
| 24/12/2026: chơi cùng bạn | Hai trình duyệt với máy chủ phòng chạy tại chỗ: thấy nhau, cắn nhau, ăn xác, săn thú của chủ phòng, làm tổ, rời phòng; test giả mạo tin |
| 24/12/2026: nhảy, ngã, gãy chân, lặn, chết đuối, dấu chân và vết máu, vùng di cư, giông sét | Test trong `dao-sinh-ton.test.cjs`; xem ảnh từng thứ; đảo tự chạy; hai trình duyệt cùng phòng |
| 24/12/2026, nâng cấp đêm: bản năng, Lão làng, thú chúa, chỗ trú, tắm bùn, kêu gọi, nhìn đêm, 3 mức khó, 8 màu da, vết thương trên da, chim và đom đóm, thú săn theo bầy biết vòng hai bên, kỷ lục, tự chạy, tim đập khi bị săn; sửa mất con nối dõi khi tải lại trang lúc chết, nhãn mùi đè lên nút | Test luật; trình duyệt giả lập 640×360, 844×390, 390×844, 1366×768; 9 đời tự chạy tới 10 phút; hai trình duyệt cùng phòng; da ở mức Thấp và Cao |
| 24/12/2026: kêu gọi thành ba tiếng (Gọi bầy, Doạ nạt, Báo nguy), khách trong phòng cũng gọi được bầy, bạn kêu thì biết hướng | Test luật và tin giả; trình duyệt 640×360, 844×390, 390×844, 1366×768; hai trình duyệt cùng phòng |

Chưa thử: chơi chung từ 3 người trở lên, điện thoại thật, Safari, card đồ hoạ thật (tốc độ khung hình chưa biết).
