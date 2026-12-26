# Trạng thái

26/12/2026. Web https://ngoct1810.dpdns.org đang chạy `main`, bản game mới nhất xem `git log`. `npm test` đạt hết.

# Lệnh

- Máy mới: `npm run build` rồi `npm test`. Thiếu bước đầu thì `loan-chien.test.mjs` hỏng vì thiếu gói `ws`.
- Sửa JS của Cổ Chiến hoặc file dùng chung: `node tro-choi/co-chien/tao-ban-offline.mjs`, rồi `npm run check:offline`.
- Dàn dòng các trò trong bảng dưới và Solo: `npx prettier --print-width 140 --write <tệp>`.

# Cách làm việc

- Đang sửa: chỉ chạy test của phần vừa đụng, đã đạt thì không chạy lại.
- Trước khi đẩy: chạy `npm test` một lần. Mỗi phiên đẩy `main` một lần, lúc xong việc. Đã được phép (23/12/2026) gộp thẳng vào `main`, không cần hỏi.
- Không đụng tới `may-chu-co-chien`, `may-chu-phong`, `server.mjs`, `package.json`, `render.yaml` và `tro-choi/ban/*.mjs` thì ghi `[skip render]` trong lời commit cuối: máy chủ phòng không khởi động lại, các phòng đang chơi không mất.
- Thấy lỗi ngoài yêu cầu: liệt kê ở cuối, không tự sửa.

# Sáu trò người dùng đặt làm

Người dùng muốn bám sát bản gốc, không tự làm khác: lối chơi, góc nhìn, bố cục nút, không khí phải giống trò gốc. Tên, nhân vật và hình thì tự đặt, tự vẽ.

| Trò | Theo kiểu | Thư mục |
|---|---|---|
| Bắc Nam Truyền Kỳ (tên cũ: Đông Tây Kỳ Hiệp) | Phong Vân Truyền Kỳ | `tro-choi/ky-hiep`, khoá lưu `kh-luu` (giữ tên cũ để link và bản lưu không hỏng) |
| Pháo Mây | Gunpow | `tro-choi/phao-may` |
| Linh Thú Phiêu Lưu | Pokemon Revolution | `tro-choi/linh-thu` |
| Bá Vô Chiến Xa | Bang Bang | `tro-choi/ba-vo` |
| Di Tích Rồng | Đảo Rồng | `tro-choi/di-tich-rong` |
| Hòn Đảo Sinh Tồn | The Isle (máy quay xoay tự do) | `tro-choi/dao-sinh-ton` |

Trò thứ bảy là **Solo** (`tro-choi/solo`), đấu võ tay đôi nhìn ngang. Võ sĩ và hình đều tự nghĩ, tự vẽ.

Pháo Mây bắn bằng kéo thả. Người dùng không thích bắn theo độ như Gunny: đừng đưa số độ hay nút chỉnh góc lên màn hình.

# Mỗi trò một thư mục

Đụng tới trò nào thì **đọc `tro-choi/<trò>/GHI-CHU.md` trước**: sửa gì mở tệp nào, việc đã làm, bẫy riêng của trò đó. Làm xong thì ghi vào chính tệp ấy, đừng dồn vào đây.

| Trong thư mục mỗi trò | Để làm gì |
|---|---|
| `gioi-thieu.js`, `bia/` | Thẻ và ảnh trên trang chủ. Thứ tự các trò ở `du-lieu/game.js` |
| `du-lieu/` | Số liệu: đồ đạc, nhân vật, bản đồ (các trò trên) |
| `man-hinh/` | Từng màn, từng bảng, nút bấm (các trò trên). Các tệp chung một vùng biến |
| `luat.js` | Luật chơi, chạy được trong Node |

Tệp `.js` nằm thẳng trong `tro-choi/` là đồ dùng chung cho nhiều trò: sửa một chỗ thì mọi trò đổi theo, nên không chép vào từng thư mục. Tệp chỉ một trò dùng thì để trong thư mục trò đó (`chien-si/anh/ban-do`, `co-chien/anh/chien-dich`…). Thư viện và phông chữ chung ở `tro-choi/lib`, mô hình 3D chung của Bắc Nam và Linh Thú ở `tro-choi/mo-hinh`.

Việc đã làm: của từng trò ở `GHI-CHU.md`, đụng nhiều trò ở `LICH-SU.md`. Chỉ mở khi cần.

Chưa kiểm tra:
- Điện thoại thật. Mọi lần thử chỉ dùng trình duyệt giả lập (đã soát 15 trò ở 640×360, 740×360, 844×390 và màn dọc: không lỗi trang, không nút chồng hay tràn).
- Hỗn chiến 8 người bằng 8 máy thật: mới thử 2 trình duyệt và 6 khách giả, điểm, hồi sinh, kết quả đều đúng.

# Chờ tôi quyết định

- Đợt tới làm gì: sửa lỗi, nâng cấp game nào, hay thêm trò mới.
- Các script thử bằng trình duyệt nằm ngoài repo và sẽ mất cùng máy của phiên cũ. Có muốn phiên mới viết lại và lưu vào repo không?

# Bẫy đã gặp

Đưa lên web
- Repo công khai. `_redirects` chặn tệp `.md` nội bộ trên web, nhưng trên GitHub ai cũng đọc được. Không ghi email, khoá hay thông tin riêng vào repo. Thêm tệp `.md` nội bộ thì ghi thêm vào `_redirects`.
- Mỗi lần đẩy lên `main`, Cloudflare cập nhật web sau 2–4 phút. Render khởi động lại máy chủ phòng, trừ khi có `[skip render]`.
- Máy chủ phòng https://ngoc-phong.onrender.com là gói miễn phí, ngủ khi vắng, mất khoảng 1 phút để thức.
- Render báo đóng WebSocket chậm khoảng 10 giây. Phải gửi tin rời phòng và tự hỏi thăm đường truyền, đừng chỉ chờ sự kiện `close`.
- Máy tính của người dùng tắt. Họ dặn làm thẳng trên git, đừng tìm cách kết nối máy họ.

Sửa code
- `sw.js` ở gốc lo việc mất mạng cho cả web (mỗi lần mở trang hỏi `/api/ban` lấy mã bản web Cloudflare: mã chưa đổi thì lấy file trong máy, đổi rồi thì tải bản mới, nên không phải đổi số phiên bản mỗi lần đẩy). File chỉ tải lúc vào trận phải khai ở `data-them` của thẻ `giao-dien/app.js`, nếu không lúc mất mạng sẽ thiếu. `tro-choi/ban/sw-coi.js` phải giữ lại cho máy đã đăng ký bản cũ.
- Máy tính và điện thoại phải tách riêng (người dùng dặn 24/12/2026): điện thoại không hiện chữ phím, chuột; máy tính không hiện nút cảm ứng. Bọc chữ bằng lớp `chi-may` hoặc `chi-cham` (`sanh.css`). Bước Tập chơi thì ghi cả `chuot` lẫn `cham`. Trong `gioi-thieu.js`, dòng bắt đầu bằng `Máy tính: ` hoặc `Điện thoại: ` chỉ hiện trên máy đó.
- Đổi luật hay nút của game thì soát lại các bước Tập chơi của game đó. Cách thử: script chỉ chạm vào giữa khung vàng `#tap-chi`, kẹt ở đâu là chỉ dẫn sai ở đó.
- Đừng dùng `setTimeout` để kết thúc ván: người chơi bỏ ván rồi vào ván mới là nó nổ sang ván mới. Xét trong hàm chạy mỗi bước, theo giờ của ván.
- `giao-dien/app.js` dựng kho tạm khi trình duyệt chặn lưu dữ liệu, nên phải nạp trước mọi file đọc `localStorage`.
- Mọi hàm nhận tin ở máy chủ phòng phải nằm trong `try/catch`: một tin hỏng của người lạ mà văng lỗi ra ngoài là sập cả máy chủ, mất hết các phòng.
- Đừng viết `t % 7 === 0` với `t` cộng theo thời gian thật: `t` là số lẻ nên gần như không bao giờ đúng.
- Thêm trò thì tạo `gioi-thieu.js`, thêm tên thư mục vào `du-lieu/game.js`, thêm dòng `preload` ở `index.html`, chạy `python3 giao-dien/anh-nho.py` (ảnh thu nhỏ `bia/nho`, đổi ảnh bìa cũng phải chạy) và sửa số lượng ở `catalogue.test.mjs`. Thêm file test thì ghi tên vào `scripts.test` của `package.json`.
- Sảnh trên màn cao 360 px rất chật. Thêm nút hay dòng chữ là phải soát chồng chỗ ở 640×360, 740×360 và 844×390.
- Linh Thú và Bắc Nam Truyền Kỳ dùng chung `the-gioi.js` (thế giới, cổng nối vùng) và `nhap-vai.js` (phòng, bản đồ nhỏ, thoại, bảng). Sửa hai tệp này thì mở thử cả hai game.
- Số hiệu người trong phòng bắt đầu từ `0` (chủ phòng). Đừng viết `if (id)` hay `u.chu && …`, phải so với `null` hoặc `undefined`.
- Màu bảng của hai trò nhập vai nằm ở biến `--the`, `--vien-the`, `--the-chon`, `--mo`, `--son` trong `nhap-vai.css`: Linh Thú nền sáng, Bắc Nam nền tối. Đừng viết thẳng `#fff` làm nền thẻ, nếu không chữ ở Bắc Nam mất hút.
- Nút nằm trong vùng cần điều khiển phải có lớp `lop` hoặc `cham`, nếu không `cam-ung.js` nuốt cú chạm. Thử bằng `tap`, đừng thử bằng `click` hay gọi hàm.
- `cam-ung.js` bỏ qua cú chạm trong thẻ `dialog`. Bảng mới mà không dùng `dialog` thì phải có lớp `lop`.
- `NhapVai.dongBang()` gọi hàm `dong` của bảng ngay lập tức. Sự kiện `close` của trình duyệt tới trễ một nhịp, đừng dựa vào nó khi đóng bảng này rồi mở bảng khác.
- `.nut` là kiểu nút cảm ứng ghim góc màn trong `cam-ung.css`. Đừng đặt tên lớp này cho thứ khác, sẽ bị bay khỏi chỗ.

- `data-hinh` có hai nghĩa: trên `<html>` là mức đồ hoạ (`muc-hinh.js`), trên nút là tên hình (`cam-ung.js`). Quét `[data-hinh]` thì bỏ `<html>` ra.
- Người (`mini_*`) do `nhan-vat.js` dựng bằng mã, không có tệp `.glb`. Hình người của Pháo Mây là ảnh chụp từ đó: 11 khung 192 điểm mỗi người. Sửa nhân vật thì phải chụp lại.
- Máy quay của Bắc Nam và Linh Thú cố định, nhìn từ trên xuống (`khoa` trong `the-gioi.js`). Hướng cần điều khiển vẫn tính theo `tg.goc`. Vật che nhân vật tự khoét lỗ nhờ `CanhXa.xuyen`; vật liệu mới trong cảnh phải đi qua hàm này.
- Góc máy trong trận: gọi `sd.nhinDu` với các điểm phải thấy và phần màn hình bị nút che, đừng chỉnh số tay cho từng cỡ màn.
- `tro-choi/muc-hinh.js` giữ mức đồ hoạ và FPS cho mọi trò, phải nạp ngay sau `giao-dien/app.js` vì nó bọc `requestAnimationFrame`. Trò mới thì gọi `MucHinh.hang` trong bảng cài đặt, vẽ theo `MucHinh.muc`, `MucHinh.net()`, `MucHinh.hat`. Đổi mức phải ăn ngay giữa trận, không tải lại trang (người dùng dặn 24/12/2026): nhận ở `MucHinh.khiDoi`.
- Mức Thấp lấy màu trung bình của ảnh và cỡ cây ở `do-hoa/mot-diem.json`, không tải ảnh. Đổi hay thêm ảnh đất, `xay`, `cay` thì tính lại tệp này. Hình cây (`cay-nen.bin`) nén meshopt, trò dùng phải nạp `do-hoa/meshopt.js`.
- Đọc mức đồ hoạ lúc vẽ, đừng nướng vào hằng số lúc nạp tệp. Trò dùng `do-hoa.js` thì gọi `DoHoa.doiMuc(kho)`: nó sửa `kho.muc` tại chỗ, thay ảnh, cây, đất rồi gọi các hàm trong `kho.khiDoi`. Bóng đổ bật tắt bằng `castShadow` của đèn, còn `shadowMap.enabled` để luôn bật. Bắc Nam, Linh Thú dựng lại vùng bằng `tg.vao(v, true)`; người và thú giữ nét vẽ lúc mở trang.
- Có năm mức hình (`thap`, `trung`, `cao`, `cuc`, `sieu`) và ba mức FPS (30, 60, 120). Siêu cao chỉ hiện trên máy tính, điện thoại cao nhất là Cực cao. Hỏi `MucHinh.cao` để biết từ Cao trở lên, hỏi `MucHinh.cuc` để biết từ Cực cao trở lên, đừng so tên mức. Vật chạy theo bước cố định phải nhớ chỗ cũ bằng `nhoCho` rồi vẽ bằng `chenGiua`, nếu không 120 FPS vẫn giật như 60. `MucHinh.hau` phủ ánh sáng và viền tối của mức Siêu cao cho trò canvas 2D.
- Tuỳ chỉnh từng mục đồ hoạ (khử răng cưa, bóng đổ, cỏ, tia nắng…): danh sách `TUY` trong `muc-hinh.js`, trò đọc `MucHinh.tuy`, trò 3D khai các mục mình dùng ở `muc3D` khi gọi `MucHinh.hang`. Thêm mục thì phải có trò thật sự đọc nó.
- Máy đuối: `MucHinh` tự đếm khung chậm so với mức FPS đã chọn, tăng `MucHinh.nac` rồi bắn sự kiện `resize`. Trò mới gọi `MucHinh.net()` trong hàm đổi cỡ là đủ, đừng viết bộ đo riêng (Chiến sĩ, Loạn chiến dùng `NheMay.tuChinh`).
- Bóng đổ 8192 chiếm 92% thời gian vẽ của mức Siêu cao (đo 24/12/2026), nên mặc định cao nhất là 4096 và trên 75 FPS thì vẽ bóng cách một khung (`hauKy` trong `do-hoa.js`).
- Điện thoại có số riêng cho Cao và Cực cao (`MucHinh.cham` trong `do-hoa.js`): màn 3x vẽ đủ điểm là máy nóng rồi giật. Đừng đặt `backdrop-filter` đè lên khung game.
- `tro-choi/xoay-ngang.js`: toàn màn hình khi chạm lần đầu, và hỏi "Nên chơi ngang" cho trò có `data-ngang`. Trò mới phải nạp nó ngay sau `tai-khoan.js`. iPhone không cho web khoá xoay hay mở toàn màn hình (tra 24/12/2026), nên trò chạy trong khung quay 90 độ `tro-choi/ngang.html`. Trong khung thì `innerWidth`, chạm, `@media` đều đúng như màn ngang thật; đừng dùng `top.location` hay `screen.width` trong trò.
- Safari trên iPhone mặc định chỉ vẽ 60 khung mỗi giây, bật tiết kiệm pin còn 30.
- Menu MIS (`tro-choi/mis.js`): bảng quản trị, bật ở nút MIS trên trang chủ. Vào trò chỉ hiện một nút tròn nhỏ chữ "N", luôn thu nhỏ sẵn (người dùng dặn 25/12/2026). Lệnh của từng trò nằm ở `tro-choi/<trò>/mis.js`; Bàn chơi, Chiến sĩ, Loạn chiến, Cổ Chiến thì nằm cuối `ui.mjs`, `game.js`, `client.js`. Trò mới hay vật phẩm mới thì thêm lệnh cho nó. Trong phòng online vẫn dùng được (người dùng dặn 26/12/2026): `mang()` trả về `false` khi chơi một mình, `"chu"` khi làm chủ phòng (dùng mọi mục), `"khach"` khi trận do máy khác hay máy chủ giữ (chỉ mục có `khach: 1`). Trò nào cũng phải có mục `tuDanh` (Tự đánh). Cuối bảng có nút "Đóng cheat", muốn mở lại phải ra trang chủ bấm MIS. MIS không được chỉnh xu web (người dùng dặn 24/12/2026).
- `tro-choi/vat-lieu.js` tải ảnh đất, gỗ, lá, khói thật (`tro-choi/do-hoa`) cho trò vẽ canvas 2D (Bá Vô, Solo). Hỏi `VatLieu.co` trước khi dùng; trò mới dùng thì khai các ảnh đó ở `data-them`.
- Mức Thấp không được hạ độ nét: người dùng không chịu hình mờ nhoè. Muốn nhẹ thì bớt chi tiết.
- Trận hôm nay: `gieo(game, ngày)` trong `thach.js` cho dãy số cố định. Thêm bản đồ, chế độ hay đổi thứ tự ô chọn là trận của ngày đó đổi theo.
- Nền đất của hai trò nhập vai nằm ở `NEN` trong `the-gioi.js`. Mô hình cảnh bề ngang rộng phải ghi chiều cao riêng (số thứ ba trong `cay`), nếu không nó che kín đường đi.

- Đồ trong trò phải kiếm (24/12/2026, thay cho luật cũ "mọi thứ miễn phí"). Giá ở `tro-choi/<trò>/gia.js`, ví tiền và khoá món ở `tro-choi/kho-do.js`. Cửa hàng không được cho không thứ gì (người dùng dặn 24/12/2026): thêm món mới thì ghi giá, không ghi là cho sẵn. Khoá thêm loại món đã có từ trước thì gọi `KhoDo.giuCu(ds, "-đợt")` để người cũ không mất đồ đang dùng. Script thử cần đồ thì gọi `KhoDo.moHet()`.
- Tiền: mỗi trò một ví và một tên tiền riêng (`TIEN` trong `tro-choi/kho-do.js`), kiếm ở trò nào tiêu ở trò đó. Chỉ tiền của web gọi là "xu": có từ điểm danh theo ngày ở trang chủ (`giao-dien/hom-nay.js`), dùng chung mọi trò, mua bản Ánh Kim (`TIEM`) hoặc đổi ra tiền trong trò. Người dùng không muốn việc trong ngày trên web, và không muốn ví chung giữa các trò.
- Mức kiếm tiền (người dùng dặn 24/12/2026): trò nào cũng có tiền riêng, người mới chỉ được tặng một ít (`QUA` = 50 trong `kho-do.js`), còn lại phải cày và phải cày khá lâu. Thắng một trận 40, thua 10, trận thắng đầu ngày thêm 60; món rẻ nhất 300. Thêm chỗ thưởng mới thì giữ cỡ này, đừng phát nhiều.
- Di Tích Rồng có vàng riêng trong bản lưu, không dùng ví `kho-do.js`. Bàn chơi bán màu (ngọc trai), Cổ Chiến bán dân tộc (đồng cổ).
- Trang chủ có hai bảng màu, đổi theo chế độ sáng tối của máy. Bảng tối là khối `prefers-color-scheme: dark` ở cuối `style.css`; thêm màu viết thẳng thì ghi cả màu tối ở đó. Trong trò cũng vậy: khối tối ở cuối `style.css` của Linh Thú, Pháo Mây, Bá Vô và `ban/khung.css`. Đừng lấy `--muc` làm màu nền (nền tối thì nó là màu sáng), dùng `--nav`.
- Bản Ánh Kim hơn bản thường 4% (`KhoDo.kim`), món rẻ nhất phải cần ít nhất một tuần điểm danh. Đừng tăng 4%: người dùng muốn trận đấu vẫn cân. Chơi với người khác thì không nhân.
- Tài khoản: `giao-dien/tai-khoan.js`, phải nạp ngay sau `giao-dien/app.js`; đổi người là tráo cả `localStorage`. Ai đăng nhập thì bản lưu tự đồng bộ qua `/api/tk` (`may-chu-tai-khoan/index.mjs`, chạy ở Cloudflare, mỗi tên một Durable Object). Hai máy lệch bản thì hỏi người chơi giữ bản nào. Người dùng muốn hộp này gọn: chỉ đăng nhập, tạo, đăng xuất; đừng thêm lại danh sách người chơi hay tệp lưu. Trang chủ: người dùng không thích thứ tự chạy (đã bỏ khung game tự chuyển), không muốn nút "Cài vào máy", thích nền sáng. Khoá lưu nào chỉ thuộc một máy (mức hình, ghế phòng) thì thêm vào `CUA_MAY`. Mật khẩu ít nhất 6 ký tự (người dùng chọn).
- Khách chưa đăng nhập (người dùng đặt 24/12/2026): chơi 15 phút thì hiện dải nhắc đăng nhập, đóng hết web quá 3 phút là xoá tiến trình, giữ cài đặt máy. Tải lại hay chuyển trang trong cùng thẻ thì không mất. Nằm ở `khachVao`, `khachCon` trong `giao-dien/tai-khoan.js`; khoá lưu mới về cài đặt máy phải thêm vào `CUA_MAY`, nếu không khách bị xoá mất.
- Đăng nhập rồi thì giữ tới khi người chơi tự bấm đăng xuất (người dùng dặn): máy chủ nhớ 500 phiên mỗi tài khoản, thẻ còn nằm trong cookie `tk` để lấy lại qua `/api/tk/-/nho` khi trình duyệt xoá `localStorage`. Chỉ đổi mật khẩu mới đẩy máy khác ra.
- Cờ `du: 1` trong `ngoc.kho-do` của một bản lưu: tài khoản đó có mọi món, mọi bản Ánh Kim, mua không trừ tiền.
- `wrangler.jsonc` điều khiển việc đưa web lên Cloudflare. Đừng sửa hay xoá mục `migrations` đã đẩy, đừng đổi tên lớp `TaiKhoan`: mất dữ liệu người chơi. Đổi cách băm mật khẩu ở trình duyệt là mọi người hết đăng nhập được. Thử tại chỗ: `npx wrangler dev`, xong xoá thư mục `.wrangler`.
- Trình duyệt không sinh `click` cho ngón thứ hai khi ngón đầu còn giữ. `tro-choi/da-cham.js` lo việc đó cho mọi nút `onclick`; trò mới phải nạp nó.
- Phím số đọc `e.code`, đừng đọc `e.key`: giữ Shift thì `1` thành `!`, bộ gõ tiếng Việt cũng làm `e.key` sai.

Thử bằng trình duyệt
- Mở trình duyệt với `serviceWorkers: 'block'`, trừ khi đang thử phần mất mạng.
- Giả lập cảm ứng mà cần đổi cỡ màn hình giữa chừng thì chặn `Element.prototype.requestFullscreen` trước, vì game tự bật toàn màn hình.
- Game 3D cần `--use-gl=angle --use-angle=swiftshader`, mức đồ hoạ `nhe`, tối đa 2–3 trình duyệt một lúc.
- Thời gian trong game chậm hơn thời gian thật khi máy yếu. Hẹn giờ mạng dùng `performance.now()`.
- Chọn nút theo chữ thì giới hạn trong `#actions`, vì chữ đó cũng có trong phần luật chơi đang ẩn.
- Lỗi 403 của `static.cloudflareinsights.com` là do mạng của phiên chặn, không phải lỗi web.
