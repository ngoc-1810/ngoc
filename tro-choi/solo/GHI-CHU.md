# Solo

Đấu võ tay đôi nhìn ngang. Võ sĩ, chiêu, hình, sàn đấu đều tự nghĩ, tự vẽ bằng mã, không có tệp ảnh riêng nào ngoài ảnh bìa. Mức Trung, Cao phủ thêm vân thật từ kho chung `tro-choi/do-hoa`.
Người dùng muốn có nhân vật trong truyện tranh Nhật và đã gửi kho mã, tệp APK của một game có sẵn. Phiên này không đưa vào: hình và nhân vật là của người khác.

## Sửa gì mở tệp nào

| Tệp | Để làm gì |
|---|---|
| `du-lieu/chieu.js` | Năm chiêu kèm phím của từng võ sĩ (S+J, W+J, W+U, S+I, W+I) và vài chiêu U, S+U. Viết tay từng chiêu. Đầu tệp giải thích mọi việc, mọi thuộc tính của vật |
| `du-lieu/hoa-than.js` | Bộ chiêu riêng lúc biến hình (`D.HOA`): U, S+U, W+U, S+J, W+J và chiêu kết ở nút I |
| `mis.js` | Lệnh trong menu MIS |
| `du-lieu/vo-si.js` | Hai mươi mốt võ sĩ: máu, tốc độ, chiêu, tuyệt kỹ. Đầu tệp giải thích từng số |
| `du-lieu/trang-bi.js` | Mười hai món trang bị |
| `du-lieu/tru-dai.js` | Luật lạ (`LA`), phúc lộc và độ khó từng tầng của Trụ đài. Chạy được trong Node |
| `luat.js` | Luật đấu 60 khung một giây, máy đánh (`taoMay`). Chạy được trong Node |
| `dong-bo.js` | Đấu hai máy: gửi nút bấm, đoán trước rồi tính lại. Chạy được trong Node |
| `bai-tap.js` | Mười một bài của Tập đánh: đòn phải ra, cách xét qua bài, địch bước tới đánh. Chạy được trong Node |
| `ve/nguoi.js` | Tư thế (`TU_THE`), hình từng võ sĩ (`HINH`), chân dung |
| `ve/hoa-than.js` | Hình dạng thứ hai lúc biến hình, nằm ở `HINH[id + "2"]` |
| `ve/san.js` | Bảy sàn đấu, ánh sáng từng sàn (`SANG`) |
| `ve/vat.js` | Vật bay, vụ nổ, mảnh văng |
| `man-hinh/chung.js` | Bản lưu `solo-luu`, bảng, cài đặt, cách chơi |
| `man-hinh/dieu-khien.js` | Phím, nút cảm ứng, tay cầm (`TAY`), rung (`lac`) |
| `man-hinh/tran.js` | Vòng chơi, máy quay, thanh máu, kết quả |
| `man-hinh/mang.js` | Phòng, link mời, vào trận với bạn |
| `man-hinh/tru-dai.js` | Trụ đài: các bảng giữa hai tầng. Trận hôm nay và link thách bạn (`../thach.js`) |
| `man-hinh/menu.js` | Menu, chọn võ sĩ |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Hết đứng hình khi trợ thủ ra trận: `man-hinh/tran.js` truyền nhầm `LD.DON`, phải là `LD.donCua` | commit có `t: a.t }, LD.donCua` | trình duyệt giả lập, 30 giây có trợ thủ trên màn, không lỗi |
| Menu MIS: mục Tự đánh (`hoNut` trong `man-hinh/tran.js`), chỉ thay nút bấm nên hai máy vẫn khớp. Trong phòng chỉ dùng được mục này | commit có `tuDanh` trong `tro-choi/solo` | hai trình duyệt, máu hai bên giống nhau suốt 2 hiệp; trình duyệt giả lập; chưa thử điện thoại thật |
| Hai võ sĩ mới: Phở Gánh (biến hình thành Ông Táo cưỡi cá chép), Mật Vàng (thành Ong Chúa), chiêu nằm hết ở `chieu.js`. Truyện thêm trận 20, 21 sau khi chuông đã kêu. Cùng lúc sửa `hutv` trong `luat.js`: lưới hút địch không kéo vượt mép sân | commit có `topho` trong `ve/vat.js` | `solo.test.cjs`: cùng nằm trong 33–67%; trình duyệt ở mức Thấp và Cao |
| Máy đánh học bằng tự đấu khoảng 50.000 trận: các xác suất nằm trong `HOC` của `luat.js` | commit có `HOC` trong `solo/luat.js` | Thắng bộ số cũ 57%, võ sĩ vẫn cân. Bộ học trọn thắng 64% nhưng làm Mai và Ảnh Đăng quá mạnh |
| Mỗi võ sĩ một bộ chiêu riêng, biến hình thành dạng khác với bộ chiêu khác (người dùng đặt 24/12/2026: không muốn chiêu chỉ khác hình, không muốn biến hình chỉ có vòng hào quang) | commit có `du-lieu/hoa-than.js` | `solo.test.cjs`: 266 chiêu không trùng cơ chế, chiêu nào cũng trúng được, tỷ lệ thắng trong 33–67%; trình duyệt 1000×520, 844×390, 390×844 |
| Nâng cấp đêm 25/12/2026. Luật: đỡ trọn (`cuaSo`), vật W+L (`wl`), vướng lưới (`quan`), cháy (`chay`), bốn luật lạ (`st.la`). Chế độ: Trụ đài, Trận hôm nay. Người mới: Lưới Bạc, Than Hồng; truyện thêm hồi hai (trận 18, 19). Sàn Bến Lưới Đêm, áo Mực Tàu và Dát Vàng, máy mức Cao thủ, tay cầm, rung, vệt chém, dải tên đầu trận, thống kê cuối trận, danh hiệu theo số trận thắng. Sửa: nền sàn ở mức Cực cao, Siêu cao vẽ kém nét hơn mức Cao; thẻ trang chủ ghi sai phím | commit "Nâng cấp toàn diện Solo" | `solo.test.cjs` 21 bài; trình duyệt 640×360, 844×390, 1366×768; hai trình duyệt chung phòng |
| Nâng cấp đêm 24/12/2026. Điện thoại nằm ngang: máy quay đặt hai võ sĩ vào phần không bị nút che (`trong`, `mayQuay`), nút cho biết dùng được chưa (`datNut`), đang bị đánh thì Gọi thành Thoát, chạm thật nhanh không còn mất. Tập đánh thành chín bài. Cảnh hô tuyệt kỹ mới: mảng chéo, hình nửa người lớn (`veCatCanh`) | commit "Nâng cấp đêm (solo)" | `solo.test.cjs`: 17 võ sĩ đều làm được chín bài; trình duyệt chạm thật ở 640×360, 740×360, 844×390, 390×844; cảnh tuyệt kỹ đủ 17 võ sĩ, hai phía |
| Leo lôi đài thành truyện 17 trận (`du-lieu/truyen.js`: lời trước và sau mỗi trận). Võ sĩ, trang bị mở bằng xu (`gia.js`) | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Bốn ninja tự nghĩ, tự vẽ (Khói Lam, Mộc Dây, Đá Ong, Đom Đóm), mỗi người đổi hình khi hiện thân; nhát nối trên không `kh2` cho mọi võ sĩ | commit có `kh2` trong `luat.js` | `solo.test.cjs`: mười sáu võ sĩ cùng nằm trong 33–67%, hai máy vẫn khớp |
| Đồ hoạ chân thật ở mức Trung, Cao: tay chân có bắp, mặt có mắt mũi môi, áo có khối; sàn gạch, đá, gỗ, đất theo phối cảnh; tán lá, mây; lửa, lốc, chớp trúng đòn | commit có `vat-lieu.js` | trình duyệt: 12 võ sĩ, 6 sàn, 1000×562 và 390×844, 53 hình/giây khi không có card đồ hoạ; hai máy chung phòng vẫn khớp |
| Đấu với bạn ở hai máy: phòng 2 người, link mời, một đấu một hoặc 3 đấu 3, rớt mạng tự vào lại | commit có `dong-bo.js` | `solo.test.cjs` thử trễ 4–14 khung, chạy lệch nhịp, mất mạng 800 khung; hai trình duyệt chung phòng khớp từng điểm máu |
| Bốn võ sĩ mới (Lân Đỏ, Tơ Vàng, Hạc Đồng, Đồ Mực), đồng đội 3 đấu 3, hai sàn mới (Phố Đèn, Bến Đua Ghe), cảnh riêng lúc ra tuyệt kỹ, trang bị hiện ở thắt lưng, quay chậm lúc hạ gục | commit có `veCanh` | `solo.test.cjs`: tỷ lệ thắng 42–58%, mười hai trận đồng đội; trình duyệt năm cỡ màn |
| 12 món trang bị, 4 màu áo, đòn lướt, đòn bổ; ánh sáng theo sàn, bóng mờ, lá, đom đóm, tàn lửa | commit có `du-lieu/trang-bi.js` | `solo.test.cjs`: đeo một món gặp địch tay không thắng 45–63%; trình duyệt ở 360×640, 740×360, 1366×768 |
| Trò mới: 8 võ sĩ, 4 sàn, 4 chế độ | commit có `solo/luat.js` | `solo.test.cjs`; trình duyệt ở 360×640, 740×360, 1366×768 |

## Hệ phím

J đánh, K nhảy, L lướt, U bắn, I tuyệt kỹ, O gọi trợ thủ, S đỡ. S hoặc W giữ cùng J, U, I, O thì ra chiêu khác. W đứng một mình không làm gì. J+K cùng lúc là biến hình. Người dùng yêu cầu đúng hệ này. W+L là vật (thêm 25/12/2026, trước đó W+L ra lướt thường); trên không hay đang ra đòn thì W+L vẫn là lướt.
Võ sĩ Ảnh Đăng (nghệ nhân đèn kéo quân) là người dùng ảo thuật: `loan` làm địch loạn hướng, `trao` tráo bóng ra sau lưng địch.

## Bẫy đã gặp

- Thêm hay dời nút cảm ứng thì sửa số 238 (bề ngang cụm nút) trong `trong()`. Máy quay lệch phải nên `VeSan.ve` nối thêm bản lật ngược ở mép phải sàn: đừng đặt chữ sát mép đó.
- Bài tập xét theo sự kiện của luật (`ra`, `tuyet`, `trung`…). Đổi tên đòn hay chuỗi J J J thì sửa `bai-tap.js`. `luu.tap` là số bài đã qua.
- Kiểu chân thật bật khi `VeNguoi.that()` đúng (mức Trung, Cao và ảnh vân đã tải xong). Mức Thấp hoặc ảnh tải hỏng thì về kiểu khắc gỗ, nên sửa hình phải xem cả hai kiểu.
- `da()` và `tron()` gắn sẵn hộp bao `h` để `mang` phủ khối bằng một dải màu. Hình vẽ bằng hàm tự viết thì tô viền trong, chậm hơn nhiều: đừng dùng cho thứ có hàng chục cái mỗi khung.
- Đổi sát thương hay chiêu thì chạy lại `solo.test.cjs`: tỷ lệ thắng của mỗi võ sĩ phải nằm trong 33–67%.
- Thêm hay sửa chiêu thì phải khác **cơ chế**, không chỉ khác hình và con số: test "không hai chiêu nào trùng cơ chế" so cả hai bộ. Lấy đòn đang ra bằng `LD.donCua(f)`, đừng đọc thẳng `DON[f.id][f.don]`: lúc biến hình nó là chiêu khác. Trong cảnh tuyệt kỹ thì lấy theo `st.dien.k`: hai bên ra đòn cùng khung là `f.don` đã rỗng.
- Hình dạng thứ hai có `co` (phóng to) và `duoi` (vẽ thay chân), nhưng vùng trúng đòn vẫn như người thường.
- Vật có `quay` xoay bằng hai con số viết sẵn trong `luat.js`, không dùng `Math.sin`.
- Chiêu có `day[1]` lớn hơn 0 là hất bay, địch ngã thì không trúng đòn nữa. Chiêu nhiều nhịp thì chỉ nhịp cuối được hất.
- Năm chiêu trúng được từ sau lưng, đỡ không chặn: Rìu Lượn lúc quay về, Đàn Trâu Về, Lặn Ao, Tan Khói, Khói Phủ Mái Đình.
- Hình người ở mức Trung, Cao vẽ ra ảnh riêng (`nguoiSang` trong `man-hinh/tran.js`) rồi phủ ánh sáng `VeSan.SANG`. Màu da phải ghi ở `GIU` trong `ve/nguoi.js`, nếu không đổi áo là đổi cả da.
- Máy đánh gửi `N.thu | N.vung` khi chỉ đỡ thường. Bỏ `vung` là máy nào cũng đỡ trọn liên tục.
- Máy hai bên khác bản luật thì báo lệch: đổi `luat.js` hay `vo-si.js` là cả hai người phải tải lại trang.
- Trận hôm nay chọn theo thứ tự `D.DS`, `VeSan.SAN`, `D.LA`: thêm võ sĩ, sàn, luật lạ là trận ngày đó đổi theo.
- `luu.truVan` là chuyến Trụ đài đang dở, đọc lại qua `docTru`. Đổi cấu trúc thì sửa cả `docTru`.
- Menu có mười dòng nút: màn thấp hơn 760 px xếp hai cột, màn ngang thấp hơn 560 px xếp ba cột.
- Đừng đặt lớp CSS tên `do`: nút cảm ứng đỏ đã dùng tên đó.
- Đồng đội: `LD.tao` nhận `doi` (những người vào sau). Ai gục thì `thayNguoi` thay **đối tượng** trong `st.ng`, nên đừng giữ `st.ng[i]` qua hiệp.
- Cảnh hô tuyệt kỹ gọi hình vật bay mà không kèm cỡ `o.r`: hình nào đọc `o.r` thì phải có số mặc định.
- Thêm võ sĩ thì thêm vào `HINH`, `VAT` (hình vật bay) và `THU_TU_LEO`.
- Đấu hai máy dựa vào việc hai máy tính ra **y hệt** nhau. Trong `luat.js` đừng dùng `Math.random`, `Math.sin`, `**`, `Math.pow`: mỗi trình duyệt làm tròn một kiểu. Ngẫu nhiên phải chọn xong trước khi vào trận rồi gửi trong tin `bd`.
- `tr.st` khi đấu hai máy là bản đoán, mỗi khung là một đối tượng mới. Đừng giữ lại, đừng ghi vào.
- Dùng chung đường `/loan-chien/ws` của máy chủ phòng, không cần sửa máy chủ. Kết quả trận tin vào hai máy, không chống gian lận.
