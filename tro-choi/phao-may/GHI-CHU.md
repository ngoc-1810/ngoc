# Pháo Mây

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/sung.js` | Mọi khẩu súng |
| `du-lieu/ky-nang.js` | Kỹ năng, đạo cụ, hiệu ứng, cột trời, thùng tiếp tế |
| `du-lieu/nhan-vat.js` | Bạn đồng hành và nhân vật |
| `du-lieu/trang-phuc.js` | Thú cưỡi, cánh, kính, đồ đội đầu |
| `du-lieu/hang.js` | Bậc của Đấu hạng, cách cộng trừ sao |
| `du-lieu/ban-do.js` | Bản đồ |
| `du-lieu/quai.js` | Quái, chặng phiêu lưu, đợt sinh tồn |
| `du-lieu/thu-tai.js` | Các bài Thử tài: chỗ đứng, bia, gió, súng, số phát |
| `ve-quai.cjs` | Mã vẽ 8 quái và bia tự nghĩ ra `anh/`. Sửa hình thì sửa ở đây rồi chạy `node ve-quai.cjs` (cần gói playwright) |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `ve.js` | Vẽ hình lên màn |
| `may-nghi.js` | Máy nghĩ nước đi ở luồng riêng (Worker). `man-hinh/luot.js` gửi ván sang, không mở được luồng thì tự nghĩ |
| `vu-no.js` | Kiểu nổ và màu vệt đạn của từng loại đạn |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/trang-thai.js` | Trạng thái |
| `man-hinh/luot.js` | Lượt |
| `man-hinh/phat-lai.js` | Phát lại kịch bản |
| `man-hinh/ket-thuc.js` | Kết thúc |
| `man-hinh/dieu-khien.js` | Bảng điều khiển |
| `man-hinh/vong-chay.js` | Vòng chạy |
| `man-hinh/menu.js` | Menu |
| `man-hinh/hang.js` | Đấu hạng |
| `man-hinh/choi-chung.js` | Chơi cùng bạn |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/phao-may/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Menu MIS: mục Tự đánh, chỉ dùng súng đang cầm (`ho` trong `PM.mayNghi`); khách gửi phát bắn như người | commit có `tuDanh` trong `tro-choi/phao-may` | hai trình duyệt một phòng 16 lượt; trình duyệt giả lập; chưa thử điện thoại thật |
| Tám súng, mỗi khẩu một lối bắn: Xiên (`xuyen`), Bắp Rang (nổ mỗi lần nảy), Trứng Hẹn Giờ (`hen`), Kẹo Dẻo (`keo`), Bạch Tuộc (`mu`), Mì Sợi (`troi`), Kẹo Bông (`nhe`), Ớt (`xa`). Máy nghĩ ở luồng riêng, nền trời vẽ sẵn khi máy quay đứng yên. Nút Tua nhanh (phím T), vòng đứt nét chỉ cú kéo lần trước, trong trận chỉ hiện súng đã mở | commit có `may-nghi.js` | `phao-may.test.cjs` (31 bài). Máy Khó đánh 45–107 ván mỗi súng: thắng 39–69%, sai số khoảng 10%. Trình duyệt giả lập, đồ hoạ Cao, máy quay đứng yên: một khung nhẹ đi 26–39%. Máy Ác mộng từng làm khựng 44–105 ms mỗi lượt trên máy tính. 640×360, 844×390, 390×844, 1366×768 không nút chồng; hai trình duyệt chung phòng 8 lượt, đất, máu và trứng giống hệt |
| Máy Khó, Ác mộng bắn thử từng súng, từng kỹ năng trên bản sao rồi mới chọn; trước đó đổi súng theo số ước lượng nên hay chọn sai. Dễ, Vừa và quái giữ nguyên | commit có `ra.ban` trong `mayNghi` | Mới thắng cũ: Ác mộng 44/54, Khó 79/100 |
| Nâng cấp lớn 25/12/2026. Chế độ **Thử tài** 15 bài. Bốn súng có cách bay mới: Bánh Mì Vòng (`vong`), Sầu Riêng Lăn (`lan`), Chùm Nho Rải (`rai`), Xôi Đắp Đất (`dap`). Kỹ năng Hoán đổi, đạo cụ Đắp mây, hai thú bạn, hai thú cưỡi. Bốn bản đồ: Đồi Cối Xay và Mắt Bão gió mạnh (`gio`), Vương Quốc Thạch đạn nảy thêm (`nay`), Phố Lồng Đèn. Phiêu lưu thêm chặng 19–22, trùm Thạch Vương và Vua Bão (chiêu `set`, `cuon`). Phát đẹp thêm 10% nộ, vệt gió bay trên màn, bong bóng chỉ địch ngoài màn hình, tổng sát thương cả loạt, chiếu chậm cú kết liễu, tiếng nổ riêng từng loại đạn, rung máy. Chỉnh sức 28 súng cho gần nhau hơn. Sửa lỗi: đứng sát mép bản đồ không đủ chỗ kéo ná | commit có `du-lieu/thu-tai.js` | `phao-may.test.cjs` (28 bài). Cho máy Khó đánh 64 ván mỗi súng với đối thủ xoay vòng: trước đây tỉ lệ thắng trải từ 15% tới 85% (20 ván), nay từ 37% tới 81%, sai số khoảng 10%. Kéo thả giải trọn 15 bài trên trình duyệt; 844×390, 640×360, 1366×768 không nút chồng hay tràn; hai trình duyệt chung phòng 12 lượt, đất và máu giống hệt |
| Phiêu lưu 18 chặng có lời kể (`ke` trong `du-lieu/quai.js`), qua chặng trước mới mở chặng sau. Đồ mở bằng xu (`gia.js`) | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Mỗi loại đạn một kiểu nổ và màu vệt đạn riêng (24 súng, thêm dấu chân của bạn đồng hành); tuyệt chiêu và chiêu trùm có dải chân dung. Chỉ đổi phần vẽ, sát thương như cũ | commit có `vu-no.js` | `phao-may.test.cjs`; trình duyệt ở 740×360, 390×844, 1366×768 |
| Thêm ba thứ bản gốc có: 9 thú cưỡi, 16 món thời trang (cánh, kính, đội đầu), Đấu hạng 7 bậc với máy. Tất cả miễn phí, bậc không khoá đồ | commit có `du-lieu/trang-phuc.js` | `phao-may.test.cjs`. Mặc đủ bộ thắng người không mặc 26/40 trận. Trình duyệt ở 360×640, 390×844, 740×360, 1366×768; hai máy chung phòng khớp ván |
| Pháo Mây: đổi lối chơi theo Gunpow. Mỗi người một thanh hành động, mỗi lượt làm một việc (bắn, đạo cụ, bay, bỏ lượt), việc nặng thì lâu tới lượt sau. Hai kỹ năng có sẵn, chọn 3/10 kỹ năng, 3/9 đạo cụ, mỗi thú một kỹ năng riêng; hiệu ứng câm, trói, mù, vỡ giáp, tàng hình; Phiêu lưu ba độ khó; màn trận xếp lại | commit có `dungDo` trong `tro-choi/phao-may/luat.js` | `phao-may.test.cjs`. 10 kỹ năng thắng 44–54%; Khó thắng Vừa khoảng 15–5; Phiêu lưu mức Khó ở vài chặng đầu máy thắng 2–5/5. Hai trình duyệt chung phòng ra cùng ván; thử chạm ở 360×640, 390×844, 640×360, 844×390 và 1366×768 |
| Pháo Mây: kéo ngược từ nhân vật rồi thả là bắn, bỏ nút chỉnh góc và nút giữ lực. Thêm 6 súng, 4 bản đồ (Trạm Vũ Trụ trọng lực nhẹ), 10 quái và trùm, 4 chặng | commit có `keoHet` trong `tro-choi/phao-may/game.js` | `phao-may.test.cjs`; kéo thả bằng trình duyệt ở 640×360, 844×390, 390×844, 1280×720 |
| Pháo Mây: chế độ Sinh tồn (một mình, với máy, trong phòng), thùng tiếp tế, vệt đạn phát trước, tập chơi 6 bước. Sửa đất chủ phòng và khách lệch vài điểm ảnh | commit có `tiepTe` trong `tro-choi/phao-may/luat.js` | `phao-may.test.cjs`. Máy Vừa trụ 4–9 đợt, Ác mộng 4–14; hai trình duyệt chung phòng qua đợt trùm, đất và ván giống hệt |
| Trò mới Pháo Mây (bắn súng toạ độ theo lượt): 18 súng, 12 món đồ, 9 bản đồ khoét được, 8 chặng đánh trùm, 4 mức máy, phòng 8 người | `aa6a189` | `tro-choi/phao-may/phao-may.test.cjs`. Máy Khó thắng Dễ 16–2, Ác mộng thắng Vừa 18–0 |

## Bẫy đã gặp

- Công dụng của thú đồng hành, thú cưỡi và thời trang đều đọc qua `noi(o, tên)` trong `luat.js` (nhân với nhau). Đừng đọc thẳng `D.BAN` nữa, trừ `hoi`, `chi`, `kn` chỉ thú đồng hành mới có.
- Cánh, kính, đồ đội đầu vẽ bằng mã trong `ve.js`, gắn theo bảng `DAU` (vị trí đầu trong 11 khung) và `DINH` (đỉnh đầu từng người). Chụp lại hình nhân vật thì phải đo lại hai bảng này.
- Cưỡi thú chỉ đổi hình: thân để trúng đạn và đầu nòng vẫn như cũ.
- Pháo Mây: `luat.js` tính xong cả phát bắn rồi trả về kịch bản (danh sách sự kiện theo nhịp), thư mục `man-hinh` chỉ chiếu lại. Chủ phòng tính, khách nhận kịch bản kèm cả ván. Sửa luật thì sửa ở `luat.js`, đừng tính lại trong `man-hinh`.
- Pháo Mây: mỗi lượt đúng một việc. Lệnh bắn gửi `kn` (tên ô, `thu`, `pow`, `bay`), đạo cụ đi qua `dungDo`. Thời gian chờ và hiệu ứng tính bằng điểm hành động, không tính bằng lượt (`DIEM` = 120 một điểm). Thêm hiệu ứng thì khai ở `TT` trong `du-lieu/ky-nang.js`, màn vẽ tự hiện nhãn.
- Pháo Mây: khoét đất trong luật thì gọi `khoet` (làm tròn trước khi đào), đừng gọi thẳng `dao`, nếu không đất của khách lệch với chủ phòng. Quái gục được giữ thêm một đợt trong `s.ng` để diễn cho xong.
- `PHUBAN`, `CHUYEN` của Bắc Nam Truyền Kỳ và `CHANG` của Pháo Mây: chỉ nối thêm vào cuối, vì bản lưu ghi theo số thứ tự.
- Pháo Mây: `PM.cot(s)` tính thẳng từ `s.hat` và `s.vong`, không gửi qua mạng. Đổi công thức thì vệt ngắm, máy và đường bay thật cùng đổi theo.
- Thêm loại đạn mới (`dan` trong `du-lieu/sung.js`) thì phải thêm kiểu nổ cùng tên trong `vu-no.js`, nếu không dải chân dung của tuyệt chiêu sẽ lỗi. Bài kiểm tra có soát việc này.
- Đường bay riêng của đạn (nảy `nayDat`, lăn `lanDat`, vòng về trong `buocDan`) dùng chung cho `thu` (vệt ngắm, máy) và `chay` (bắn thật). Sửa thì sửa trong các hàm đó, đừng chép ra hai nơi, nếu không vệt ngắm lệch chỗ nổ.
- Hố trong `s.ho` là `[x, y, r]`, có số thứ tư bằng 1 là **đắp** đất. Chỗ nào dựng lại đất cũng phải đọc đủ bốn số.
- Kịch bản: `dap` là trùm dậm đất, `dapdat` mới là đắp đất.
- `D.SUNG`: 24 súng đầu có hình trong `anh/do.webp` theo đúng thứ tự khai. Súng mới chỉ nối vào cuối, đạn vẽ bằng mã trong `DAN_VE` của `ve.js`.
- Trứng nằm trong `s.hen`, đếm lùi ở `demHen` cuối mỗi lượt (cả chiêu trùm). Màn hình giữ bản riêng `hen` theo sự kiện `hen`, như `thung`.
- `nen()` trong `ve.js` có thể đang vẽ vào canvas cất sẵn: trong đó chỉ dùng `g`, `cam`, `t`, đừng dùng `cv`. Đổi thứ gì của nền ngoài bản đồ, máy quay, cỡ màn thì gán `nenGiu = null`.
- `THU_TAI`, `CHANG` chỉ nối thêm vào cuối, bản lưu ghi sao theo số thứ tự (`tai`, `sao`). Đổi sức súng, bản đồ hay luật bay thì chạy lại test: lời giải mẫu trong `phao-may.test.cjs` có thể hết đúng, phải tìm lời giải khác hoặc chỉnh bài.
- Quái có `im` là bia: không có lượt, không được cho vào Phiêu lưu hay Sinh tồn. Thử tài không có trong phòng chơi chung.
- Súng bắn nhiều viên mạnh hơn số `st` cho thấy, vì kỹ năng Liên tục nhân số viên lên. Chỉnh sức thì cho máy đánh nhau vài chục ván rồi mới chốt.
- `MucHinh.hat` lên tới 3,4 ở mức Siêu cao. Lấy số hạt làm chỉ số mảng thì mảng phải đủ dài (`la` trong `ve.js` từng chỉ có 22 ô, gió mạnh là văng lỗi mỗi khung). Thử hình thì thử cả mức Siêu cao.
