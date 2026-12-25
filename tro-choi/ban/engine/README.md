# Bộ não cho máy mức cao và AI VIP

- `stockfish/`: Stockfish.js 19 lite (cờ vua), bản nhiều nhân và bản một nhân dự phòng khi trang không cross-origin isolated, https://github.com/nmrugg/stockfish.js, gói npm `stockfish@19.0.2`.
- `fairy/`: Fairy-Stockfish WASM (cờ tướng), https://github.com/fairy-stockfish/fairy-stockfish.wasm, gói npm `fairy-stockfish-nnue.wasm@1.1.12`. Cần trang ở chế độ cross-origin isolated (xem `../sw-coi.js`).
- `fairy/xiangqi-c07e94a5c7cb.nnue.gz`: mạng nơ-ron cờ tướng của dự án Fairy-Stockfish (https://fairy-stockfish.github.io/nnue/), nén gzip, lấy từ gói npm `xiaokuihua-engine-xiangqi@1.0.1`. Giấy phép CC0 theo README của gói đó.

Hai bộ não theo giấy phép GPL-3.0 (`Copying.txt`). Mã nguồn ở các trang trên.
