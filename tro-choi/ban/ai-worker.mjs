// Chạy AI tìm sâu ngoài luồng giao diện để màn hình không đứng khi máy nghĩ lâu.
import { bestMove } from "./ai-co.mjs";
onmessage = ({ data: { id, state, list, ms, depth } }) => postMessage({ id, result: bestMove(state, list, ms, depth) });
