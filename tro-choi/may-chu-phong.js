// Dán URL HTTPS công khai của Web Service Render vào đây, không kèm đường dẫn.
{
  const renderURL = "https://ngoc-phong.onrender.com";
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  window.NGOC_ROOM_SERVER = local ? 'ws://' + location.hostname + ':3000'
    : renderURL.trim().replace(/^https:\/\//, 'wss://').replace(/\/$/, '');
  // Máy chủ miễn phí ngủ khi vắng, thức mất khoảng 1 phút: gọi dậy ngay lúc mở trang cho khỏi chờ lúc tạo phòng.
  if (!local && renderURL) fetch(renderURL.trim().replace(/\/$/, '') + '/healthz', { mode: 'no-cors' }).catch(() => {});
}
