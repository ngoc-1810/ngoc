// Render chỉ nhận kết nối phòng chơi và kiểm tra trạng thái.
import { makeServer } from './may-chu-phong/server.mjs';
import { upgradeGame } from './may-chu-co-chien/server.js';

const {httpServer} = makeServer({gameUpgrade: upgradeGame});
httpServer.listen(Number(process.env.PORT || 3000), '0.0.0.0', () =>
  console.log('Ngọc Trần · room server on ' + httpServer.address().port));
