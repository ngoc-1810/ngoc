# Chiến sĩ

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `game.js` | Chiến sĩ: góc nhìn thứ nhất, lẻn vào căn cứ địch đặt C4 phá 3 mục tiêu |
| `hinh.js` | Chiến sĩ: mô hình súng, lính, tay người chơi và nhà cửa căn cứ |
| `sim.js` | Chiến sĩ: phần tính toán không cần đồ hoạ (bản đồ, bị phát hiện, tiếng động, súng, thể lực) |
| `tay-sung.js` | Chiến sĩ: súng và hai tay trước mắt |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Menu MIS: mục Tự đánh (`tuDanh` trong `game.js`): đi tới mục tiêu, ngắm có tính đạn rơi, bắn loạt ngắn, băng bó, đặt bom, cởi trói. Ở phòng khách dùng được Tự đánh, không mất máu, đạn, nhìn xuyên | commit có `tuDanh` trong `tro-choi/chien-si` | hai trình duyệt một phòng; làm được cả bốn nhiệm vụ (trình duyệt giả lập, bật Không mất máu, dời chỗ đứng để bỏ quãng đường dài). Bắn 4 giây không hạ được thì bỏ qua người đó 5 giây; đường vòng ra điểm rút tìm tới mép lưới |
| Thêm 6 súng (AUG, P90, Saiga-12, VSS, Nỏ, Barrett), 4 áo, 2 loại địch (Phá cửa, Thiện xạ). Bảng đổi súng ở Đấu súng xuống hai hàng | commit có `barrett` trong `sim.js` | `sim.test.cjs`; trình duyệt giả lập: cầm, bắn, ngắm từng khẩu |
| Lính gần 22 m hiện mẫu chi tiết trở lại, mỗi người lệch nhịp nhau | commit có `!kho.muc.gan` trong `hinh.js` | trình duyệt giả lập mức Vừa: lính ở gần bật mẫu gần, tắt mẫu `_gon` |
| Đổi đồ hoạ giữa trận (`MucHinh.khiDoi` trong `game.js`) | commit có `doiMuc` trong `tro-choi/do-hoa.js` | trình duyệt giả lập, đổi qua lại các mức giữa trận: không tải lại trang, không lỗi |
| Chiến dịch 18 màn. Súng mở bằng xu (`gia.js`). Đang giữ Shift vẫn đổi súng được (đọc `e.code`), đang chạy bấm Ngồi thì ngồi thật (`P.thoiChay`) | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Chiến sĩ: phá xong mục tiêu rồi bỏ ván thì ván mới không còn tự thắng | `4d1e5cb` | `stepMission` trong `tro-choi/chien-si/game.js` |
| Chiến sĩ online: trúng đạn lúc rớt mạng ở Đấu súng vẫn tính bị hạ; hết trận lúc đang rớt mạng thì vào lại vẫn nhận kết quả | `2e716ec` | `hostReceive` trong `tro-choi/chien-si/game.js` |
| Chiến sĩ: Đấu súng 2 phe, đổi súng lúc chờ vào lại | `2d6b1d4`, `39c7fe5` | `tro-choi/chien-si/game.js`, `tro-choi/chien-si/sim.test.cjs` |

## Thêm súng thì ghi ở đâu

`sim.js` (`WEAPONS`, `SUNG_CHINH`), `gia.js`, `hinh.js` (mô hình trong `SUNG`, tay cầm `NAM`, chỗ đặt trước mắt `DAT`), `../tieng.js` (tiếng nổ; súng có `em: true` thì dùng tiếng súng ngắn giảm thanh). Súng có sẵn kính `scope` thì thêm vào `bo` của Kính 3× trong `../chien-dich.js`. Thêm áo thì ghi `camo` ở mọi bản đồ. Loại địch nằm ở `LINH` trong `game.js`: `lao` là xông tới gần, `xa` là tầm bắn tối đa.

## Bẫy đã gặp

- Súng không có `scope` thì khi ngắm mắt nhìn xuyên qua mô hình: đừng gắn mặt kính đặc (`KINH`) ở giữa tầm nhìn.

- Khách bị hạ trong Chiến sĩ: xét `a.song`, đừng xét `a.hp > 0`, vì chủ phòng đã trừ máu trước.
- Chủ phòng Chiến sĩ chặn khách nhảy cóc trên 15 m. Script dời khách đi xa thì phải dời cả bản sao bên chủ phòng.
- Tin trong phòng Loạn chiến, Chiến sĩ gửi lúc một bên mất mạng là mất luôn, máy chủ không giữ hộ. Tin nào chỉ gửi một lần (kết quả, trúng đạn) thì phải gửi lại khi nhận tin `ve`.
- Trang có thẻ `id="muc"` nên quên khai báo biến `muc` không báo lỗi mà lấy nhầm thẻ đó. Trong `hinh.js` phải viết `kho.muc`.
