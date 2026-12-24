# Bộ nặn thú của Hòn Đảo Sinh Tồn: khối cơ hoà trơn vào nhau (trường khoảng cách) -> lưới -> Blender giảm lưới, trải UV -> vẽ da -> gắn xương.
# Hệ trục giống Three.js: x ngang, y lên, z về phía trước, đơn vị mét. Con thú đối xứng qua x = 0 nên chỉ nặn nửa bên trái (x >= 0).
import numpy as np, numba as nb
from skimage.measure import marching_cubes

XA = 1e3


def cong(ds, n=9):
    """Đường cong trơn (Catmull-Rom) qua các điểm điều khiển, trả về nhiều đốt nhỏ."""
    d = np.asarray(ds, float)
    if len(d) == 2:
        return np.linspace(d[0], d[1], n + 1)
    p = np.vstack([2 * d[0] - d[1], d, 2 * d[-1] - d[-2]])
    ra = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, e = p[i - 1], p[i], p[i + 1], p[i + 2]
            ra.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t**3))
    ra.append(d[-1])
    ra = np.array(ra)
    ra[:, 3:] = np.maximum(ra[:, 3:], d[:, 3:].min(0) * 0.8)
    return ra


@nb.njit(parallel=True, fastmath=True, cache=True)
def _ong(P, C, X, U, T, L, sn, V, S):
    m = len(L)
    for i in nb.prange(len(P)):
        best = 1e9
        bs = 0.0
        for s in range(m):
            qx, qy, qz = P[i, 0] - C[s, 0], P[i, 1] - C[s, 1], P[i, 2] - C[s, 2]
            t = (qx * T[s, 0] + qy * T[s, 1] + qz * T[s, 2]) / L[s]
            tc = min(1.0, max(0.0, t))
            tt = (t - tc) * L[s]
            l = qx * X[s, 0] + qy * X[s, 1] + qz * X[s, 2]
            u = qx * U[s, 0] + qy * U[s, 1] + qz * U[s, 2]
            a = C[s, 3] * (1 - tc) + C[s + 1, 3] * tc
            k = 4 if u > 0 else 5
            b = C[s, k] * (1 - tc) + C[s + 1, k] * tc
            c = min(a, b)
            if sn == 2.0:
                r = ((l / a) ** 2 + (u / b) ** 2 + (tt / c) ** 2) ** 0.5
            else:
                r = (abs(l / a) ** sn + abs(u / b) ** sn + abs(tt / c) ** sn) ** (1 / sn)
            d = (l * l + u * u + tt * tt) ** 0.5
            v = -c if r < 1e-3 else d / r * (r - 1)
            if v < best:
                best = v
                bs = s + tc
        V[i] = best
        S[i] = bs / m


class Ong:
    """Ống mềm chạy theo xương. ds: [x, y, z, nửa ngang, nửa trên, nửa dưới]. xuong: [(tên xương, vị trí 0..1 bắt đầu)]."""

    def __init__(s, ds, xuong, k=0.1, sn=2.0, ngang=(1, 0, 0), cat=None, ten="", n=9):
        ds = [list(d) + [d[-1]] * (6 - len(d)) for d in ds]
        s.k, s.sn, s.xuong, s.cat, s.ten = k, float(sn), xuong, cat, ten
        s.C = C = cong(ds, n).astype(np.float64)
        d = C[1:, :3] - C[:-1, :3]
        s.L = np.maximum(np.linalg.norm(d, axis=1), 1e-6)
        s.T = d / s.L[:, None]
        g = np.asarray(ngang, float)
        X = g - s.T * (s.T @ g)[:, None]
        s.X = X / np.linalg.norm(X, axis=1)[:, None]
        U = np.cross(s.T, s.X)
        s.U = U * np.where((U @ np.array([0, 1, 0.05])) < 0, -1, 1)[:, None]
        r = C[:, 3:].max(1)
        s.lo, s.hi = (C[:, :3] - r[:, None]).min(0), (C[:, :3] + r[:, None]).max(0)

    def __call__(s, P, tham=False):
        V, S = np.empty(len(P)), np.empty(len(P))
        _ong(np.asarray(P, np.float64), s.C, s.X, s.U, s.T, s.L, s.sn, V, S)
        if s.cat is not None:  # phẳng một mặt: (điểm, pháp tuyến hướng ra ngoài)
            V = np.maximum(V, (P - np.asarray(s.cat[0])) @ np.asarray(s.cat[1]))
        return (V, S) if tham else V


class Bau(Ong):
    """Khối bầu dục: cơ, gờ mày, bướu."""

    def __init__(s, tam, r, xuong, k=0.1, nghieng=0.0, ten=""):
        s.c, s.r, s.k, s.ten, s.xuong, s.cat = np.asarray(tam, float), np.asarray(r, float), k, ten, [(xuong, 0)], None
        a = np.radians(nghieng)
        s.R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
        m = s.r.max()
        s.lo, s.hi = s.c - m, s.c + m

    def __call__(s, P, tham=False):
        q = (P - s.c) @ s.R
        r = np.linalg.norm(q / s.r, axis=1)
        d = np.linalg.norm(q, axis=1)
        V = np.where(r < 1e-3, -s.r.min(), d / np.maximum(r, 1e-6) * (r - 1))
        return (V, np.zeros(len(P))) if tham else V


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


class Hinh:
    """Một khối liền: các phần cộng vào nhau, rồi khoét bớt."""

    def __init__(s, phan, khoet=()):
        s.phan, s.khoet = phan, khoet

    def __call__(s, P):
        P = np.asarray(P, np.float64)
        ra = np.full(len(P), XA)
        for p in s.phan:
            m = p.k * 1.5 + 0.02
            i = np.flatnonzero(np.all((P > p.lo - m) & (P < p.hi + m), axis=1))
            if len(i):
                ra[i] = smin(ra[i], p(P[i]), p.k)
        for p in s.khoet:
            i = np.flatnonzero(np.all((P > p.lo - p.k * 1.5) & (P < p.hi + p.k * 1.5), axis=1))
            if len(i):
                ra[i] = -smin(-ra[i], p(P[i]), p.k)
        return ra

    def huong(s, P, e):
        g = np.stack([s(P + d) - s(P - d) for d in np.eye(3) * e], 1)
        return g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]

    def luoi(s, h, min_=()):
        """Lưới nửa trái. min_: [(trục, từ, tới, chia nhỏ mấy lần)] để đầu và bàn chân nhiều chi tiết hơn."""
        lo, hi = np.min([p.lo for p in s.phan], 0) - 3 * h, np.max([p.hi for p in s.phan], 0) + 3 * h
        truc = []
        for a in range(3):
            x, ra = (0.0 if a == 0 else lo[a]), []
            while x < hi[a]:
                ra.append(x)
                b = h
                for t, u, w, f in min_:
                    if t == a:
                        b = min(b, h / f + max(0, u - x, x - w) * 0.12)
                x += b
            truc.append(np.array(ra + [x]))
        nx, ny, nz = map(len, truc)
        V = np.empty((nx, ny, nz), np.float32)
        for i in range(nx):
            Y, Z = np.meshgrid(truc[1], truc[2], indexing="ij")
            V[i] = s(np.stack([np.full(Y.size, truc[0][i]), Y.ravel(), Z.ravel()], 1)).reshape(ny, nz)
        V = np.clip(V, -h * 4, h * 4)
        v, f, _, _ = marching_cubes(V, 0)
        v = np.stack([np.interp(v[:, a], np.arange(len(truc[a])), truc[a]) for a in range(3)], 1)
        return v, f[:, ::-1]

    def trong(s, P, tomon=1.0):
        """Trọng số xương của từng điểm: phần nào gần thì theo xương phần đó, dọc theo ống thì chuyển dần qua khớp."""
        ten, W = {}, []
        for p in s.phan:
            v, t = p(P, True)
            g = np.exp(-np.clip(v, 0, 9) * 5.5 / (p.k * tomon))
            x = p.xuong
            for i, (b, dau) in enumerate(x):
                w = np.ones(len(P))
                rong = lambda j: max(0.04, 0.5 * min(x[j][1] - x[j - 1][1], (x[j + 1][1] if j + 1 < len(x) else 1) - x[j][1]))
                if i:
                    r = rong(i)
                    w = w * np.clip((t - dau + r) / (2 * r), 0, 1)
                if i + 1 < len(x):
                    r = rong(i + 1)
                    w = w * (1 - np.clip((t - x[i + 1][1] + r) / (2 * r), 0, 1))
                w = w * w * (3 - 2 * w)
                if b not in ten:
                    ten[b] = len(W)
                    W.append(np.zeros(len(P)))
                W[ten[b]] += g * w
        W = np.stack(W, 1) + 1e-12
        return list(ten), W / W.sum(1)[:, None]


# ---------- Nhiễu ----------
@nb.njit(fastmath=True, cache=True)
def _h(x, y, z):
    n = (x * 374761393 + y * 668265263 + z * 2147483647) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFF) / 16777215.0


@nb.njit(parallel=True, fastmath=True, cache=True)
def nhieu(P):
    ra = np.empty(len(P))
    for i in nb.prange(len(P)):
        x, y, z = P[i]
        a, b, c = int(np.floor(x)), int(np.floor(y)), int(np.floor(z))
        u, v, w = x - a, y - b, z - c
        u, v, w = u * u * (3 - 2 * u), v * v * (3 - 2 * v), w * w * (3 - 2 * w)
        s = 0.0
        for d in range(8):
            e, f, g = d & 1, (d >> 1) & 1, d >> 2
            s += _h(a + e, b + f, c + g) * (u if e else 1 - u) * (v if f else 1 - v) * (w if g else 1 - w)
        ra[i] = s
    return ra


def fbm(P, n=4):
    return sum(nhieu(P * 2**i + i * 17.3) / 2 ** (i + 1) for i in range(n)) / (1 - 0.5**n)


@nb.njit(parallel=True, fastmath=True, cache=True)
def o_bao(P):
    """Ô tổ ong (Worley): khoảng cách gần nhất, chênh lệch gần nhì, số ngẫu nhiên của ô."""
    ra = np.empty((len(P), 3))
    for i in nb.prange(len(P)):
        x, y, z = P[i]
        a, b, c = int(np.floor(x)), int(np.floor(y)), int(np.floor(z))
        f1, f2, id_ = 9.0, 9.0, 0.0
        for e in range(-1, 2):
            for f in range(-1, 2):
                for g in range(-1, 2):
                    k, l, m = a + e, b + f, c + g
                    d = (k + 0.15 + 0.7 * _h(k, l, m) - x) ** 2 + (l + 0.15 + 0.7 * _h(k + 71, l, m) - y) ** 2 + (m + 0.15 + 0.7 * _h(k, l + 53, m) - z) ** 2
                    if d < f1:
                        f2, f1, id_ = f1, d, _h(k, l, m + 31)
                    elif d < f2:
                        f2 = d
        ra[i] = f1**0.5, f2**0.5 - f1**0.5, id_
    return ra


muot = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
