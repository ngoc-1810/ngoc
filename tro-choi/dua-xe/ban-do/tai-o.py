# Tải sẵn ô bản đồ OpenFreeMap (OpenStreetMap, ODbL) mức 14 cho các khu nổi tiếng vào ban-do/o/.
# Game đọc ô có sẵn trước, không có mới tải qua mạng. Chạy lại khi muốn cập nhật: python tai-o.py
import json, math, os, sys, time, urllib.request

KHU = {  # (vĩ độ nam, kinh độ tây, vĩ độ bắc, kinh độ đông)
    "Sài Gòn": (10.70, 106.60, 10.88, 106.82),
    "Hà Nội": (20.97, 105.77, 21.08, 105.89),
    "Biên Hòa": (10.88, 106.78, 11.00, 106.92),
    "Vũng Tàu": (10.32, 107.05, 10.43, 107.15),
    "Đà Lạt": (11.90, 108.40, 11.98, 108.48),
    "Thủ Dầu Một - Dĩ An - Thuận An": (10.88, 106.64, 11.02, 106.78),
    "Long Khánh": (10.91, 107.21, 10.97, 107.27),
    "Bảo Lộc": (11.52, 107.77, 11.58, 107.84),
    "Phan Thiết - Mũi Né": (10.90, 108.05, 10.97, 108.30),
    "La Gi - Hàm Tân": (10.63, 107.73, 10.70, 107.80),
}
# Đường Sài Gòn lên Đà Lạt: cao tốc, QL1 tới Dầu Giây rồi QL20 qua Bảo Lộc, Di Linh, Đức Trọng.
TUYEN_DA_LAT = [(10.78, 106.70), (10.95, 106.82), (10.94, 107.14), (11.19, 107.35), (11.32, 107.50),
                (11.55, 107.81), (11.58, 108.07), (11.73, 108.37), (11.94, 108.44)]

def mo(url):  # máy chủ chặn User-Agent mặc định của Python
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "pho-viet-game/1.0"}), timeout=30)

def o(lat, lon, z=14):
    n = 2 ** z
    return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)

# Ven biển Vũng Tàu - Hồ Tràm - La Gi - Phan Thiết (ĐT44A, ĐT719) và QL1 Dầu Giây - Phan Thiết.
TUYEN_BIEN = [(10.40, 107.12), (10.49, 107.40), (10.53, 107.55), (10.66, 107.76), (10.82, 107.95), (10.93, 108.10)]
TUYEN_QL1 = [(10.94, 107.14), (10.93, 107.26), (10.97, 107.53), (11.05, 107.80), (11.00, 108.00), (10.93, 108.10)]

def cac_o():
    ds = set()
    for la0, lo0, la1, lo1 in KHU.values():
        x0, y1 = o(la0, lo0); x1, y0 = o(la1, lo1)
        ds |= {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
    for tuyen in (TUYEN_DA_LAT, TUYEN_BIEN, TUYEN_QL1):
     for (a, b), (c, d) in zip(tuyen, tuyen[1:]):
        for i in range(41):
            x, y = o(a + (c - a) * i / 40, b + (d - b) * i / 40)
            ds |= {(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)}
    return sorted(ds)

if __name__ == "__main__":
    ra = os.path.join(os.path.dirname(os.path.abspath(__file__)), "o")
    os.makedirs(ra, exist_ok=True)
    mau = json.load(mo("https://tiles.openfreemap.org/planet"))["tiles"][0]
    ds = cac_o()
    if "--dem" in sys.argv: print(len(ds), "ô"); sys.exit()
    for k, (x, y) in enumerate(ds):
        f = os.path.join(ra, f"{x}-{y}.pbf")
        if os.path.exists(f): continue
        for lan in range(4):
            try:
                r = mo(mau.replace("{z}", "14").replace("{x}", str(x)).replace("{y}", str(y)))
                open(f, "wb").write(r.read() if r.status == 200 else b""); break
            except Exception as e:
                if lan == 3: print("lỗi", x, y, e)
                time.sleep(2 ** lan)
        if k % 50 == 0: print(k, "/", len(ds))
    # Danh sách cho game biết ô nào có sẵn.
    co = sorted(f[:-4].replace("-", "|") for f in os.listdir(ra) if f.endswith(".pbf"))
    open(os.path.join(os.path.dirname(ra), "o-co-san.js"), "w").write(
        "// Tạo bởi tai-o.py. Ô bản đồ có sẵn trong ban-do/o/, © OpenStreetMap contributors (ODbL), qua OpenFreeMap.\n"
        "const O_CO_SAN = new Set(" + json.dumps(co) + ");\n")
    print("xong", len(co), "ô")
