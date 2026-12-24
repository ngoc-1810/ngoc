# Dựng một con thú từ bản tả trong con.py: python dung.py <tên>... rồi node goi.mjs <thư mục tạm> ../thu
# Cần: pip install bpy numpy scipy pillow numba scikit-image
import sys, json, os, time
import numpy as np, bpy, bmesh
from PIL import Image
from scipy.ndimage import distance_transform_edt
from khoi import *

CO, DAI = 1024, 0.09  # cỡ ảnh da; dải dưới cùng dành cho mắt, răng, móng, sừng, màng
O = dict(mat=(0, 0.088), rang=(0.1, 0.19), mong=(0.2, 0.3), tam=(0.31, 0.55), mang=(0.56, 0.86), luoi=(0.87, 0.99))


def uv_o(ten, u, v):
    a, b = O[ten]
    return np.stack([a + 0.006 + np.clip(u, 0, 1) * (b - a - 0.012), 0.006 + np.clip(v, 0, 1) * (DAI - 0.018)], 1)


# ---------- Phần cứng: mắt, răng, móng, sừng, tấm lưng ----------
class Cung:
    def __init__(s):
        s.v, s.n, s.uv, s.f, s.x, s.dem = [], [], [], [], [], 0

    def them(s, v, f, uv, xuong, n=None, doi=True):
        v, f = np.asarray(v, float), np.asarray(f, int)
        if n is None:
            n = np.zeros_like(v)
            t = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
            for i in range(3):
                np.add.at(n, f[:, i], t)
            n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
        for ben in (1, -1) if doi else (1,):
            g = np.array([ben, 1, 1])
            s.v.append(v * g), s.n.append(n * g), s.uv.append(uv)
            s.f.append((f if ben > 0 else f[:, ::-1]) + s.dem)
            x = xuong if isinstance(xuong, list) else [(xuong, np.ones(len(v)))]
            s.x += [[(b if ben > 0 else b.replace("L", "R") if b[-1:].isdigit() or b.endswith("L") else b, float(w[i])) for b, w in x if w[i] > 1e-3] for i in range(len(v))]
            s.dem += len(v)

    def ong(s, ds, xuong, o, canh=6, doi=True, n=3, v0=0.0, v1=1.0, dep=1.0):
        """Ống nhọn dần theo ds [x, y, z, bán kính]: răng, móng, sừng, ngà."""
        C = cong(ds, n)
        T = np.gradient(C[:, :3], axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        X = np.cross(T, [0, 0.05, 1.0] if abs(T[0, 2]) < 0.8 else [0, 1.0, 0])
        X /= np.linalg.norm(X, axis=1)[:, None]
        Y = np.cross(T, X)
        a = np.linspace(0, 2 * np.pi, canh, endpoint=False)
        v = (C[:, None, :3] + C[:, None, 3:4] * (np.cos(a)[None, :, None] * X[:, None] * dep + np.sin(a)[None, :, None] * Y[:, None])).reshape(-1, 3)
        m, f = len(C), []
        for i in range(m - 1):
            for j in range(canh):
                p, q = i * canh + j, i * canh + (j + 1) % canh
                f += [[p, p + canh, q], [q, p + canh, q + canh]]
        u = np.tile(np.abs(np.linspace(-1, 1, canh)), m)
        uv = uv_o(o, u, np.repeat(np.linspace(v0, v1, m), canh))
        s.them(v, f, uv, xuong, doi=doi)

    def mat(s, tam, r, huong, xuong="dau"):
        h = np.asarray(huong, float)
        h /= np.linalg.norm(h)
        X = np.cross([0, 1, 0], h)
        X /= np.linalg.norm(X)
        Y = np.cross(h, X)
        v, f, uv, nn = [], [], [], []
        N, M = 7, 14
        for i in range(N):
            t = i / (N - 1) * 1.75
            for j in range(M):
                a = j / M * 2 * np.pi
                d = np.cos(t) * h + np.sin(t) * (np.cos(a) * X + np.sin(a) * Y)
                v.append(np.asarray(tam) + d * r), nn.append(d)
                k = min(t / 1.15, 1) * 0.48
                uv.append((0.5 + k * np.cos(a), 0.5 + k * np.sin(a)))
        for i in range(N - 1):
            for j in range(M):
                p, q = i * M + j, i * M + (j + 1) % M
                f += [[p, p + M, q], [q, p + M, q + M]]
        uv = np.array(uv)
        s.them(v, f, uv_o("mat", uv[:, 0], uv[:, 1]), xuong, np.array(nn))

    def la(s, vien, day, xuong, o="tam", doi=False, n=8):
        """Tấm dẹt hai mặt. vien: hàm (u, v) mảng -> điểm; u ngang 0..1, v cao 0..1; day: hướng bề dày."""
        U, V = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n), indexing="ij")
        p = vien(U.ravel(), V.ravel())
        d = np.asarray(day, float)
        m = (np.sin(np.pi * U) * (1 - V * 0.75)).ravel()[:, None]
        for ben in (1, -1):
            f = []
            for i in range(n - 1):
                for j in range(n - 1):
                    a, b = i * n + j, (i + 1) * n + j
                    f += [[a, b, a + 1], [a + 1, b, b + 1]]
            q = p + d * m * ben
            f = np.array(f)
            t = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]).sum(0) @ d * ben
            s.them(q, f if t > 0 else f[:, ::-1], uv_o(o, U.ravel(), V.ravel()), xuong(U.ravel(), V.ravel()) if callable(xuong) else xuong, doi=doi)


# ---------- Blender ----------
def toi_blender(v, f, dich, nang=None):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("t")
    me.from_pydata(v.tolist(), [], f.tolist())
    ob = bpy.data.objects.new("t", me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    if nang is not None:
        g = ob.vertex_groups.new(name="g")
        for m in np.unique(np.round(nang, 1)):
            g.add(np.flatnonzero(np.round(nang, 1) == m).tolist(), 1 - 0.9 * float(m), "REPLACE")
    d = ob.modifiers.new("d", "DECIMATE")
    d.ratio = min(1, dich / len(f))
    if nang is not None:
        d.vertex_group, d.vertex_group_factor = "g", 1.5
    bpy.ops.object.modifier_apply(modifier="d")
    return ob


def doc(ob):
    me = ob.data
    me.calc_loop_triangles()
    v = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", v)
    f = np.empty(len(me.loop_triangles) * 3, int)
    me.loop_triangles.foreach_get("vertices", f)
    l = np.empty(len(me.loop_triangles) * 3, int)
    me.loop_triangles.foreach_get("loops", l)
    uv = None
    if me.uv_layers:
        uv = np.empty(len(me.loops) * 2)
        me.uv_layers.active.data.foreach_get("uv", uv)
        uv = uv.reshape(-1, 2)[l]
    return v.reshape(-1, 3), f.reshape(-1, 3), uv


def trai_uv(ob):
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=np.radians(72), island_margin=0.004, area_weight=0.4)
    bpy.ops.object.mode_set(mode="OBJECT")


def noi_dinh(f, uv):
    """Mỗi cặp (đỉnh, uv) thành một đỉnh riêng."""
    k = np.concatenate([f.reshape(-1, 1), np.round(uv * 8192).astype(int)], 1)
    _, i, j = np.unique(k, axis=0, return_index=True, return_inverse=True)
    return f.reshape(-1)[i], uv[i], j.reshape(-1, 3)


def quet(uv, tri, du, co):
    """Vẽ tam giác lên ảnh uv, mỗi điểm ảnh nhận giá trị nội suy."""
    ra, co_ = np.zeros((co, co, du.shape[1])), np.zeros((co, co), bool)
    p = uv * co - 0.5
    for t in tri:
        a, b, c = p[t]
        x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0)
        x1, y1 = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, co - 1)
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d
        w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d
        m = (w1 >= -0.02) & (w2 >= -0.02) & (w1 + w2 <= 1.02)
        if m.any():
            w1, w2 = w1[m][:, None], w2[m][:, None]
            ra[Y[m], X[m]] = du[t[0]] * (1 - w1 - w2) + du[t[1]] * w1 + du[t[2]] * w2
            co_[Y[m], X[m]] = True
    return ra, co_


mau = lambda h: np.array([int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)])
tron = lambda a, b, t: a + (b - a) * np.asarray(t)[..., None]


def dung(ten, con, ra):
    t0 = time.time()
    k = con()  # than, ham (hoặc None), cung, xuong {tên: (cha, vị trí)}, da(P, N, ctx) -> (màu, nổi, nhám), min, h, mat...
    than, ham = k["than"], k.get("ham")
    v, f = than.luoi(k["h"], k["min"])
    la_ham = np.zeros(len(v), bool)
    if ham:
        v2, f2 = ham.luoi(k["h_ham"])
        la_ham = np.r_[la_ham, np.ones(len(v2), bool)]
        f = np.vstack([f, f2 + len(v)])
        v = np.vstack([v, v2])
    print(ten, "lưới", len(f), f"{time.time()-t0:.0f}s", flush=True)
    dich = k.get("tam_giac", 7000)
    # rắn: uốn lượn trước khi giảm lưới để thân thẳng không bị gộp thành tam giác dài
    uon = lambda v, d: v + np.stack([0 * v[:, 0], d * k["uon"][0] * np.sin(v[:, 2] * k["uon"][1]) * (v[:, 2] < 0), 0 * v[:, 0]], 1) if "uon" in k else v
    ob = toi_blender(uon(v, 1), f, dich, k["nang"](v) if "nang" in k else None)
    trai_uv(ob)
    cac = []
    for lod, ti in enumerate((1, 0.34, 0.1)):
        if lod:
            d = ob.modifiers.new("d", "DECIMATE")
            d.ratio = ti if lod == 1 else ti / 0.34
            bpy.ops.object.modifier_apply(modifier="d")
        V, F, UV = doc(ob)
        V = uon(V, -1)
        V[V[:, 0] < k["h"] * 0.35, 0] = 0
        cac.append((V, F, UV))
    print("  blender", [len(c[1]) for c in cac], f"{time.time()-t0:.0f}s", flush=True)

    def phan_ham(V):
        if not ham:
            return np.zeros(len(V), bool)
        return np.abs(ham(V)) < np.abs(than(V))

    e = k["h"] * 0.3

    def phap(V, H):
        N = than.huong(V, e)
        if ham:
            N[H] = ham.huong(V[H], e)
        return N

    # ---- da ----
    V, F, UV = cac[0]
    g, uv, tri = noi_dinh(F, UV)
    uv = np.stack([uv[:, 0], DAI + uv[:, 1] * (1 - DAI)], 1)
    H = phan_ham(V)
    fh = H[F].mean(1) > 0.5
    du = np.concatenate([V[g], H[g][:, None].astype(float)], 1)
    anh, co_ = quet(uv, tri, du, CO)
    P, h = anh[co_][:, :3], anh[co_][:, 3] > 0.5
    N = phap(P, h)
    ao = np.zeros(len(P))
    kt = k["dai"]
    for d in np.array([0.004, 0.012, 0.03, 0.06]) * kt:
        q = P + N * d
        s = than(q)
        if ham:
            s = np.minimum(s, ham(q))
        ao += np.clip((d - s) / d, 0, 1) * 0.25
    ao = 1 - 0.62 * ao
    da, noi = k["da"](P, N, h)
    da = da * 0.82 + da.mean(1)[:, None] * 0.18  # màu thú thật ít rực
    da = np.clip(da * 1.12, 0, 1) * ao[:, None]
    A, B = np.zeros((CO, CO, 3)), np.full((CO, CO), 0.5)
    A[co_], B[co_] = da, np.clip(0.5 + noi, 0, 1)
    gan = distance_transform_edt(~co_, return_distances=False, return_indices=True)
    A, B = A[gan[0], gan[1]], B[gan[0], gan[1]]
    ve_dai(A, B, k["dai_mau"])
    os.makedirs(ra, exist_ok=True)
    Image.fromarray((A[::-1] * 255).astype(np.uint8)).save(f"{ra}/{ten}.webp", quality=86, method=6)
    Image.fromarray((B[::-1] * 255).astype(np.uint8)).save(f"{ra}/{ten}-n.webp", quality=78, method=6)
    print("  da", f"{time.time()-t0:.0f}s", flush=True)

    # ---- xương, trọng số, ghép hai nửa ----
    xuong = [["goc", -1, k["goc"]]]
    vt = {"goc": 0}
    for b, (cha, p) in k["xuong"].items():
        for ben in ("L", "R") if b in k["doi"] else ("",):
            t, c = (b.replace("L", ben), cha.replace("L", ben) if cha in k["doi"] else cha) if ben else (b, cha)
            vt[t] = len(xuong)
            xuong.append([t, vt[c], [(-1 if ben == "R" else 1) * p[0], p[1], p[2]]])
    ra_lod = []
    for lod, (V, F, UV) in enumerate(cac):
        g, uv, tri = noi_dinh(F, UV)
        uv = np.stack([uv[:, 0], DAI + uv[:, 1] * (1 - DAI)], 1)
        H = phan_ham(V)
        N = phap(V, H)
        N[V[:, 0] == 0, 0] = 0
        ds, W = than.trong(V, k.get("mem", 1.0))
        J = np.array([vt[b] for b in ds])
        M = np.zeros((len(V), len(xuong)))
        np.add.at(M.T, J, W.T)
        if ham:
            M[H] = 0
            M[H, vt["ham"]] = 1
        doi = np.arange(len(xuong))
        for t, i in vt.items():
            t2 = t.replace("L", "R")
            if t2 != t and t2 in vt:
                doi[i], doi[vt[t2]] = vt[t2], i
        M0 = M[g]
        # điểm sát trục giữa: chia đều cho hai bên
        giua = V[g][:, 0] == 0
        M0[giua] = (M0[giua] + M0[giua][:, doi]) / 2
        VV = [V[g], V[g] * [-1, 1, 1]]
        NN = [N[g], N[g] * [-1, 1, 1]]
        n = len(g)
        ff = [tri, tri[:, ::-1] + n]
        MM = [M0, M0[:, doi]]
        UU = [uv, uv]
        c = k["cung"]
        if c.dem and (lod < 2 or k.get("cung_xa")):
            X = np.zeros((c.dem, len(xuong)))
            for i, ds_ in enumerate(c.x):
                for b, w in ds_:
                    X[i, vt[b]] += w
            VV.append(np.vstack(c.v)), NN.append(np.vstack(c.n)), UU.append(np.vstack(c.uv)), MM.append(X / X.sum(1)[:, None])
            ff.append(np.vstack(c.f) + 2 * n)
        VV, NN, UU, MM, ff = map(np.vstack, (VV, NN, UU, MM, ff))
        # mọi tam giác quay mặt ra ngoài theo pháp tuyến
        lat = (np.cross(VV[ff[:, 1]] - VV[ff[:, 0]], VV[ff[:, 2]] - VV[ff[:, 0]]) * NN[ff].sum(1)).sum(1) < 0
        ff[lat] = ff[lat][:, ::-1]
        top = np.argsort(-MM, 1)[:, :4]
        w = np.take_along_axis(MM, top, 1)
        w = np.round(w / w.sum(1)[:, None] * 255).astype(int)
        w[:, 0] += 255 - w.sum(1)
        ra_lod.append(dict(p=np.round(VV, 5).ravel().tolist(), n=np.round(NN * 127).astype(int).ravel().tolist(), u=np.round(UU * 65535).astype(int).ravel().tolist(), j=top.ravel().tolist(), w=w.ravel().tolist(), f=ff.ravel().tolist()))
    json.dump(dict(ten=ten, xuong=xuong, noi=k.get("noi", 5), co=k.get("co", 1.4), da=k.get("da_", "vay"), lod=ra_lod), open(f"{ra}/{ten}.json", "w"))
    print("  xong", [len(l["f"]) // 3 for l in ra_lod], f"{time.time()-t0:.0f}s", flush=True)


def ve_dai(A, B, m):
    """Dải dưới cùng: mắt, răng, móng, tấm, màng, lưỡi."""
    c = int(CO * DAI) - 2
    B[:c] = 0.5
    v = np.linspace(0, 1, c)[:, None]
    for o, (a, b) in O.items():
        x0, x1 = int(a * CO), int(b * CO)
        u = np.linspace(0, 1, x1 - x0)[None]
        U, V = np.broadcast_arrays(u, v)
        q = np.stack([U.ravel() * 9, V.ravel() * 9, np.full(U.size, 3.7)], 1)
        n = fbm(q).reshape(U.shape)
        if o == "mat":
            x, y = (U - 0.5) * 2, (V - 0.5) * 2
            r = np.hypot(x, y)
            con_ = {"khe": np.hypot(x * 3.6, y), "ngang": np.hypot(x, y * 2.6), "tron": r * 1.25}[m.get("dongtu", "tron")]
            tia = nhieu(np.stack([np.arctan2(y, x).ravel() * 9, r.ravel() * 3, 0 * r.ravel()], 1)).reshape(r.shape)
            t = tron(mau(m["mat"]) * 1.15, mau(m["mat"]) * 0.45, muot(0.25, 0.72, r + tia * 0.25))
            t = tron(t, np.array([0.02, 0.015, 0.01]), 1 - muot(0.4, 0.48, con_))
            t = tron(t, mau(m.get("trang", "#1c140e")), muot(0.7, 0.8, r))
        elif o in ("rang", "mong"):
            a_, b_ = m[o]
            t = tron(mau(a_), mau(b_), np.clip(V * 1.1 + (n - 0.5) * 0.5, 0, 1)) * (0.88 + 0.24 * nhieu(np.stack([U.ravel() * 30, V.ravel() * 2, 0 * U.ravel()], 1)).reshape(U.shape))[..., None]
        elif o == "luoi":
            t = tron(mau("#8d4a48"), mau("#b06a66"), V)
        else:
            f = m.get(o)
            if not f:
                continue
            t, h = f(U, V, n)
            B[:c, x0:x1] = np.clip(0.5 + h, 0, 1)
        A[:c, x0:x1] = np.clip(t, 0, 1)
    B[c : c + 2], A[c : c + 2] = B[c - 1], A[c - 1]


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(__file__))
    from khunglong import KL as CON

    ra = sys.argv[1]
    for t in sys.argv[2:]:
        dung(t, CON[t], ra)
