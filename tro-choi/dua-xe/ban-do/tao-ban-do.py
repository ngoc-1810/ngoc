# Tạo ban-do/<khu>.js từ dữ liệu OpenStreetMap. Web không chạy file này, chỉ cần khi muốn thêm khu mới.
# Tải dữ liệu từ overpass-api.de (out geom) vào một thư mục, rồi: python tao-ban-do.py <thư mục> <khu>
import collections, heapq, json, math, os, random, sys

KHU = {
    "ha-noi": dict(ten="Hồ Gươm, Hà Nội", file=["hn"], khung=(21.0215, 105.8465, 21.0365, 105.8595), lap=False,
        lo=[("Hàng Khay", 21.0254, 105.8522), ("Tràng Tiền", 21.0250, 105.8555), ("Lý Thái Tổ", 21.0275, 105.8558), ("Đinh Tiên Hoàng", 21.0300, 105.8533), ("Lê Thái Tổ", 21.0285, 105.8507)]),
    "da-nang": dict(ten="Cầu Rồng, Đà Nẵng", file=["dn-a", "dn-b"], khung=(16.0580, 108.2205, 16.0750, 108.2345), lap=True,
        lo=[("Trần Hưng Đạo", 16.0660, 108.2305), ("Cầu Sông Hàn", 16.0722, 108.2270), ("Trần Phú", 16.0660, 108.2236), ("Võ Văn Kiệt", 16.0617, 108.2325)]),
    "sai-gon": dict(ten="Bến Thành, Sài Gòn", file=["sg-a", "sg-m2"], khung=(10.7690, 106.6945, 10.7850, 106.7085), lap=True,
        lo=[("Lê Lợi", 10.7745, 106.7005), ("Tôn Đức Thắng", 10.7765, 106.7065), ("Lê Duẩn", 10.7815, 106.6995), ("Nam Kỳ Khởi Nghĩa", 10.7755, 106.6985)]),
}
RONG = dict(trunk=11, primary=11, secondary=9.5, tertiary=8.5, residential=6.5, living_street=5, pedestrian=12, service=4.5,
            trunk_link=6, primary_link=6, secondary_link=6, tertiary_link=6)
HE = 2.6  # bề rộng vỉa hè

thu_muc, khu = sys.argv[1:3]
K = KHU[khu]; random.seed(khu)
la0, lo0, la1, lo1 = K["khung"]
lat, lon = (la0 + la1) / 2, (lo0 + lo1) / 2
mx = 111320 * math.cos(math.radians(lat)); my = 110574
xy = lambda p: ((p["lon"] - lon) * mx, -(p["lat"] - lat) * my)
W, H = (lo1 - lo0) * mx / 2, (la1 - la0) * my / 2

E = {}
for f in K["file"]:
    for e in json.load(open(os.path.join(thu_muc, f + ".json"), encoding="utf-8"))["elements"]: E[e["type"], e["id"]] = e
E = list(E.values())

def cat(poly):  # cắt đa giác theo khung bản đồ
    for trong, giao in [
        (lambda p: p[0] >= -W, lambda a, b: (-W, a[1] + (b[1]-a[1]) * (-W-a[0]) / (b[0]-a[0]))),
        (lambda p: p[0] <= W, lambda a, b: (W, a[1] + (b[1]-a[1]) * (W-a[0]) / (b[0]-a[0]))),
        (lambda p: p[1] >= -H, lambda a, b: (a[0] + (b[0]-a[0]) * (-H-a[1]) / (b[1]-a[1]), -H)),
        (lambda p: p[1] <= H, lambda a, b: (a[0] + (b[0]-a[0]) * (H-a[1]) / (b[1]-a[1]), H))]:
        ra = []
        for i, b in enumerate(poly):
            a = poly[i-1]
            if trong(b) != trong(a): ra.append(giao(a, b))
            if trong(b): ra.append(b)
        poly = ra
        if len(poly) < 3: return []
    return poly

def noi_vong(ways):  # ghép các đoạn của một vùng nước thành vòng kín
    ways = [list(w) for w in ways]; ra = []
    while ways:
        v = ways.pop()
        while v[0] != v[-1]:
            for i, w in enumerate(ways):
                if w[0] == v[-1]: v += w[1:]
                elif w[-1] == v[-1]: v += w[::-1][1:]
                else: continue
                ways.pop(i); break
            else: break
        ra.append(v)
    return ra

# Lưới 1 m ghi ô nào đã có gì: 1 đường, 2 vỉa hè, 4 nhà, 8 nước, 16 cây xanh.
NX, NZ = int(2*W) + 1, int(2*H) + 1
o = bytearray(NX * NZ)
def cac_o(poly):
    zs = [p[1] for p in poly]
    for j in range(max(0, int(min(zs) + H)), min(NZ - 1, int(max(zs) + H)) + 1):
        z = j - H + .5
        xs = sorted(a[0] + (z-a[1]) * (b[0]-a[0]) / (b[1]-a[1]) for a, b in zip(poly, poly[1:] + poly[:1]) if (a[1] > z) != (b[1] > z))
        for x0, x1 in zip(xs[::2], xs[1::2]):
            for i in range(max(0, round(x0 + W)), min(NX, round(x1 + W))): yield j * NX + i
def to(poly, bit):
    for c in cac_o(poly): o[c] |= bit
def to_duong(pts, r, bit):
    for a, b in zip(pts, pts[1:]):
        d = math.dist(a, b) or 1; nx, nz = (b[1]-a[1]) / d * r, -(b[0]-a[0]) / d * r
        to([(a[0]+nx, a[1]+nz), (b[0]+nx, b[1]+nz), (b[0]-nx, b[1]-nz), (a[0]-nx, a[1]-nz)], bit)
def xem(x, z):
    i, j = int(x + W), int(z + H)
    return o[j * NX + i] if 0 <= i < NX and 0 <= j < NZ else 255

nha, nuoc, xanh, cay, duong = [], [], [], [], []
for e in E:
    t = e.get("tags", {})
    if e["type"] == "node": cay.append(xy(e)); continue
    if e["type"] == "relation":
        v = lambda r: noi_vong([[xy(p) for p in m["geometry"]] for m in e["members"] if m.get("geometry") and m["role"] == r])
        dao = [p for p in map(cat, v("inner")) if p]
        for p in map(cat, v("outer")):
            if p: nuoc.append((p, dao))
        continue
    pts = [xy(p) for p in e["geometry"]]
    if "building" in t:
        pts = pts[:-1]
        if len(pts) < 3 or not all(abs(x) < W and abs(z) < H for x, z in pts): continue
        try: cao = float(t["height"].split()[0]) if "height" in t else float(t["building:levels"]) * 3.4
        except (ValueError, KeyError): cao = 0
        nha.append([cao, pts, t.get("name", "")])
    elif "highway" in t:
        if t["highway"] not in RONG or t.get("tunnel") or t.get("area") == "yes" or int(float(t.get("layer", "0").split(";")[0])) < 0: continue
        if t.get("service") in ("parking_aisle", "drive-through") or t.get("access") in ("private", "no"): continue
        r = RONG[t["highway"]]
        try: r = max(r if "link" not in t["highway"] else 0, float(t["lanes"]) * 3.3)
        except (KeyError, ValueError): pass
        duong.append(dict(pts=pts, r=min(r, 20), loai=t["highway"], ten=t.get("name", ""), cau=t.get("bridge", "no") != "no",
                          mot=t.get("oneway") in ("yes", "true", "1") or t.get("junction") == "roundabout", nguoc=t.get("oneway") == "-1", ids=e["nodes"]))
    elif t.get("natural") == "water" or t.get("waterway"):
        p = cat(pts)
        if p: nuoc.append((p, []))
    else:
        p = cat(pts)
        if p: xanh.append(p)

dt = lambda p: abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2
for _, p, _ in nha: to(p, 4)
# Phố hẹp thì bóp đường lại cho vừa khoảng trống giữa hai dãy nhà.
for d in duong:
    trong = []
    for a, b in zip(d["pts"], d["pts"][1:]):
        L = math.dist(a, b) or 1; n = max(1, int(L / 6))
        for k in range(n):
            x, z = a[0] + (b[0]-a[0]) * (k+.5) / n, a[1] + (b[1]-a[1]) * (k+.5) / n
            ux, uz = (b[1]-a[1]) / L, -(b[0]-a[0]) / L
            t = 0
            for s in (1, -1):
                q = 0
                while q < 14 and not xem(x + ux*s*q, z + uz*s*q) & 4: q += 1
                t = max(t, 99 if q >= 14 else 0) or t + q
            trong.append(t)
    trong.sort()
    if trong: d["r"] = min(d["r"], max(4.2, trong[len(trong)//4] - 2))
for d in duong: to_duong(d["pts"], d["r"]/2 + HE, 2)
for d in duong: to_duong(d["pts"], d["r"]/2, 1)
for p, dao in nuoc:
    to(p, 8)
    for q in dao:
        for c in cac_o(q): o[c] &= ~8
for p in xanh: to(p, 16)

giu = []
for h, p, ten in nha:
    c = list(cac_o(p))
    if len(c) < 6: continue
    tren_duong = sum(o[i] & 1 for i in c) / len(c)
    if tren_duong > .06 or "Tháp Rùa" in ten: continue  # Tháp Rùa có mô hình riêng trong pho.js
    if ten == "Bitexco Financial Tower": h = 262
    if ten == "Chợ Bến Thành": h = 8
    s = dt(p)
    giu.append((h or (random.choice([2, 3, 3, 4, 4, 5, 6]) if s < 260 else random.choice([3, 4, 5, 6, 8]) if s < 1200 else random.choice([3, 4, 5])) * 3.4, p))
that = len(giu)

# Chỗ bản đồ chưa vẽ nhà thì dựng nhà ống ven đường cho ra phố.
if K["lap"]:
    for d in duong:
        if d["cau"] or d["loai"] in ("service",) or "link" in d["loai"]: continue
        for s in (1, -1):
            du = 0
            for a, b in zip(d["pts"], d["pts"][1:]):
                L = math.dist(a, b) or 1; tx, tz = (b[0]-a[0]) / L, (b[1]-a[1]) / L; nx, nz = tz * s, -tx * s
                k = du
                while k < L:
                    r, sau = random.choice([4, 4.5, 5, 6, 8]), random.choice([11, 13, 15])
                    if k + r > L: break
                    g = d["r"]/2 + HE + .4
                    q = lambda u, v: (a[0] + tx*u + nx*v, a[1] + tz*u + nz*v)
                    if not any(xem(*q(k + r*i/4, g + .3 + (sau-.3)*j/6)) for i in range(5) for j in range(7)):
                        p = [q(k, g), q(k+r-.15, g), q(k+r-.15, g+sau), q(k, g+sau)]
                        giu.append((random.choice([2, 3, 3, 4, 4, 5, 6]) * 3.4, p)); to(p, 4)
                    k += r
                du = max(0, k - L) if k >= L else 0

# Cây: lấy cây thật, rồi trồng thêm trên vỉa hè đường lớn.
cay = [c for c in cay if abs(c[0]) < W and abs(c[1]) < H and not xem(*c) & 13]
for d in duong:
    if d["cau"] or d["r"] < 7: continue
    for s in (1, -1):
        k = 8
        for a, b in zip(d["pts"], d["pts"][1:]):
            L = math.dist(a, b) or 1; tx, tz = (b[0]-a[0]) / L, (b[1]-a[1]) / L
            while k < L:
                c = (a[0] + tx*k + tz*s*(d["r"]/2 + 1.3), a[1] + tz*k - tx*s*(d["r"]/2 + 1.3))
                if not xem(*c) & 13: cay.append(c); to([(c[0]-4, c[1]-4), (c[0]+4, c[1]-4), (c[0]+4, c[1]+4), (c[0]-4, c[1]+4)], 32)
                k += 15
            k -= L
for p in xanh:
    for _ in range(min(40, int(dt(p) / 160))):
        a = random.choice(p); b = random.choice(p); u = random.random(); c = (a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u)
        if xem(*c) & 16 and not xem(*c) & 13: cay.append(c)

# Đường đua: đi đúng chiều, qua lần lượt các mốc, ưu tiên phố lớn.
G = collections.defaultdict(list); P = {}; ten_canh = {}
for d in duong:
    if d["loai"] in ("service", "pedestrian"): continue
    he_so = dict(trunk=1, primary=1, secondary=1, tertiary=1.1).get(d["loai"], 1.5)
    for (i, a), (j, b) in zip(zip(d["ids"], d["pts"]), list(zip(d["ids"], d["pts"]))[1:]):
        P[i], P[j] = a, b; L = math.dist(a, b) * he_so; ten_canh[i, j] = ten_canh[j, i] = (d["ten"], d["r"])
        if not d["nguoc"]: G[i].append((j, L))
        if not d["mot"]: G[j].append((i, L))
def di(a, dich):  # (độ dài, các điểm) từ a tới dich
    xa, tu, q = {a: 0}, {}, [(0, a)]
    while q:
        c, u = heapq.heappop(q)
        if u == dich: break
        if c > xa[u]: continue
        for v, L in G[u]:
            if c + L < xa.get(v, 1e9): xa[v] = c + L; tu[v] = u; heapq.heappush(q, (c + L, v))
    if dich not in xa: return 1e9, []
    ra = [dich]
    while ra[-1] != a: ra.append(tu[ra[-1]])
    return xa[dich], ra[::-1]
def moc_gan(pho, la, lg):  # các điểm trên phố đó, quanh mốc 120 m, gồm cả hai chiều đường đôi
    p = xy(dict(lat=la, lon=lg))
    tat = {n for c, (t, _) in ten_canh.items() if pho in t for n in c if abs(P[n][0]) < W-25 and abs(P[n][1]) < H-25}
    tat = sorted(tat, key=lambda n: math.dist(P[n], p))
    return [n for n in tat if math.dist(P[n], p) < 120][:12] or tat[:1]
ung = [moc_gan(*m) for m in K["lo"]]
def ngan_nhat(dau):  # chọn mỗi mốc một điểm sao cho cả vòng ngắn nhất
    lop = {dau: (0, [])}
    for u in ung[1:] + [[dau]]:
        moi = {}
        for n in u:
            moi[n] = min(((c + di(a, n)[0], d + [a]) for a, (c, d) in lop.items()), key=lambda t: t[0])
        lop = moi
    return lop[dau]
dai_vong, moc = min((ngan_nhat(d) for d in ung[0][:4]), key=lambda t: t[0])
if dai_vong >= 1e9: sys.exit("không nối được vòng đua")
vong = []
for a, b in zip(moc, moc[1:] + moc[:1]): vong += di(a, b)[1][:-1]
ten = []
for a, b in zip(vong, vong[1:] + vong[:1]):
    t = ten_canh[a, b][0]
    if not ten or ten[-1] != t: ten.append(t)
lo = [(*P[n], ten_canh[n, m][1]) for n, m in zip(vong, vong[1:] + vong[:1])]
dai = sum(math.dist(a[:2], b[:2]) for a, b in zip(lo, lo[1:] + lo[:1]))

R = lambda p: [round(v * 10) for c in p for v in c]
bang = sorted({d["ten"] for d in duong}); so = {t: i for i, t in enumerate(bang)}
ra = dict(ten=K["ten"], rong=round(W), cao=round(H), pho=bang,
    duong=[[round(d["r"]*10), so[d["ten"]], int(d["cau"]), int(d["mot"]), R(d["pts"])] for d in duong],
    nha=[[round(h), R(p)] for h, p in giu], nuoc=[[R(p), [R(q) for q in dao]] for p, dao in nuoc],
    xanh=[R(p) for p in xanh], cay=R(cay), lo=R(lo))
with open(khu + ".js", "w", encoding="utf-8", newline="\n") as f:
    f.write("// © OpenStreetMap contributors, giấy phép ODbL. Tạo bằng tao-ban-do.py, không sửa tay.\nBAN_DO[%s] = %s;\n" % (json.dumps(khu), json.dumps(ra, ensure_ascii=False, separators=(",", ":"))))
print(khu, "đường", len(duong), "| nhà thật", that, "thêm", len(giu)-that, "| cây", len(cay), "| nước", len(nuoc), "| vòng đua %.0f m" % dai, "|", " > ".join(ten), "|", os.path.getsize(khu + ".js")//1024, "KB")
for h, p, t in nha:
    if any(k in t for k in ("Tháp Rùa", "Chợ Bến Thành", "Bitexco", "Nhà hát", "Nhà thờ", "Bưu điện")): print("   ", t, h, [round(v) for v in p[0]])
