// Chiến sĩ: giá mở súng chính, áo, màu sơn. Không có tên ở đây là cho sẵn. Màn chiến dịch chỉ định súng thì cho mượn.
KhoDo.khai("chien-si", { sung: { ak: 600, smg: 500, shotgun: 700, dmr: 1200, sniper: 2000, lmg: 2400, p90: 900, aug: 1000, cungno: 1400, saiga: 1600, vss: 1800, barrett: 3200 }, ao: { la: 400, bien: 400, gach: 400, dem: 600 }, son: { cat: 300, rung: 300, bien: 400, tuyet: 500, dem: 600, ho: 900, vang: 1500 } });
KhoDo.giuCu([["son", globalThis.HoSo?.doc().son]], "-son");
