// Loạn chiến: giá mở xe. Không có tên ở đây là cho sẵn. Màn chiến dịch chỉ định xe thì cho mượn.
KhoDo.khai("loan-chien", { xe: { tank_nang: 800, heli: 900, tank_td: 1200, plane_tk: 1200, tank_pk: 1400, arty_tl: 1800, tank_tg: 2200, plane_ck: 2400, plane_no: 3200 }, son: { cat: 300, rung: 300, bien: 400, tuyet: 500, dem: 600, ho: 900, vang: 1500 } });
KhoDo.giuCu([["son", globalThis.HoSo?.doc().son]], "-son");
