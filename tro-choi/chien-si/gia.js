// Chiến sĩ: giá mở súng chính. Không có tên ở đây là cho sẵn. Màn chiến dịch chỉ định súng thì cho mượn.
KhoDo.khai("chien-si", { sung: { ak: 600, smg: 500, shotgun: 700, dmr: 1200, sniper: 2000, lmg: 2400 }, son: { cat: 300, rung: 300, bien: 400, tuyet: 500, dem: 600, ho: 900, vang: 1500 } });
KhoDo.giuCu([["son", globalThis.HoSo?.doc().son]], "-son");
