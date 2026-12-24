# Bản tả từng con thú: hình khối, xương, da. Đơn vị mét, con trưởng thành. Toạ độ: x ngang, y lên, z về phía trước, gốc là mặt đất dưới hông.
import numpy as np
from khoi import *
from dung import Cung, mau, tron, uv_o


class Lung:
    """Trục đuôi -> hông -> ngực -> cổ. ds: [z, y, ngang, trên, dưới] từ chóp đuôi tới gáy. moc: xương -> số thứ tự điểm khớp."""

    def __init__(s, ds, moc, k, sn=2.0, n=9):
        s.ds, m = np.asarray(ds, float), len(ds) - 1
        duoi = sorted((b for b in moc if b[0] == "d" and b[1:].isdigit()), key=lambda b: -int(b[1:]))
        truoc = [b for b in moc if b not in duoi]
        x, dau = [], 0.0
        for b in duoi:
            x.append((b, dau))
            dau = moc[b] / m
        x.append(("goc", dau))
        x += [(b, moc[b] / m) for b in truoc]
        s.ong = Ong([[0, y, z, a, b, c] for z, y, a, b, c in s.ds], x, k, sn, ten="than", n=n)
        s.moc = moc
        p = lambda i: (0.0, s.at(i)[1], s.at(i)[0])
        s.xuong, cha = {}, "goc"
        for b in reversed(duoi):
            s.xuong[b] = (cha, p(moc[b]))
            cha = b
        cha = "goc"
        for b in truoc:
            s.xuong[b] = (cha, p(moc[b]))
            cha = b
        s.cuoi = cha

    def at(s, i):
        j = int(i)
        return s.ds[j] if j == i else s.ds[j] + (s.ds[j + 1] - s.ds[j]) * (i - j)

    def do(s, P):
        """t dọc thân 0..1 và độ cao tương đối: 1 là sống lưng, -1 là đường bụng."""
        _, t = s.ong(P, True)
        i = t * (len(s.ong.C) - 1)
        j = np.minimum(i.astype(int), len(s.ong.C) - 2)
        C = s.ong.C[j] + (s.ong.C[j + 1] - s.ong.C[j]) * (i - j)[:, None]
        h = P[:, 1] - C[:, 1]
        return t, np.where(h > 0, h / C[:, 4], h / C[:, 5])


def chi(ten, ds, khop, k, ngang=(1, 0, 0), n=8):
    """Chân, tay. khop: số thứ tự điểm của khớp 2, 3, 4 (khớp 1 là gốc)."""
    m = len(ds) - 1
    return Ong(ds, [(ten + "1", 0)] + [(ten + str(i + 2), j / m) for i, j in enumerate(khop)], k, ngang=ngang, ten=ten, n=n)


def xuong_chi(ten, cha, ds, khop, goc=0):
    x = {ten + "1": (cha, tuple(ds[goc][:3]))}
    for i, j in enumerate(khop):
        x[f"{ten}{i+2}"] = (f"{ten}{i+1}", tuple(ds[j][:3]))
    return x


def co_chan(b, x="cL"):
    """Bắp đùi và bắp chân, nằm dọc theo xương."""
    g = lambda p, q: np.degrees(np.arctan2(p[2] - q[2], p[1] - q[1]))
    d = lambda p, q: np.hypot(p[1] - q[1], p[2] - q[2])
    h, k, m, a = b[0], b[2], b[3], b[4]
    return [
        Bau((h[0] * 0.4 + k[0] * 0.6 + h[3] * 0.08, h[1] * 0.48 + k[1] * 0.52, h[2] * 0.42 + k[2] * 0.58), (h[3] * 0.66, d(h, k) * 0.5, h[4] * 0.72), x + "1", h[3] * 0.8, g(h, k)),
        Bau((m[0] + 0.05 * m[3], k[1] * 0.66 + a[1] * 0.34, k[2] * 0.66 + a[2] * 0.34 - m[4] * 0.38), (m[3] * 0.72, d(k, a) * 0.36, m[4] * 0.62), x + "2", m[3] * 0.8, g(k, a)),
    ]


def ngon(c, ten, goc, goc_xoe, dai, r, mong, k=0.03, cao=0.9, moc_dai=1.0, moc_cong=0.55, mu="mong"):
    """Các ngón chân xoè từ khớp bàn, kèm móng. goc_xoe: độ; dai: độ dài từng ngón."""
    ra, g = [], np.asarray(goc[:3], float)
    for a, d in zip(goc_xoe, dai):
        h = np.array([np.sin(np.radians(a)), 0, np.cos(np.radians(a))])
        x = g + h * d
        y0 = r * 0.72
        p = [[*g, r, r, r * 0.9], [*(g * [1, 0, 1] + h * d * 0.35 + [0, max(y0 * 1.25, g[1] * 0.55), 0]), r * 0.95, r, r * 0.8], [*(g * [1, 0, 1] + h * d * 0.72 + [0, y0 * 1.05, 0]), r * 0.85, r * 0.85, r * 0.7], [*(x * [1, 0, 1] + [0, y0 * 0.95, 0]), r * 0.62, r * 0.62, r * 0.6]]
        n = np.cross([0, 1, 0], h)
        ra.append(Ong(p, [(ten + "4", 0)], k, ngang=n, ten="ngon", n=6))
        if mong:
            q = x * [1, 0, 1] + [0, y0 * 0.95, 0]
            c.ong([[*(q - h * mong * 0.25), r * 0.5 * cao], [*(q + h * mong * 0.35 + [0, mong * 0.1 * moc_cong, 0]), r * 0.42 * cao], [*(q + h * mong * moc_dai + [0, -y0 * 0.95 + 0.004 - 0 * mong, 0]), r * 0.05]], ten + "4", mu)
    return ra


def ham_rang(c, ds, xuong, o="rang", nghieng=0.0):
    """Răng: mỗi chiếc [x, y, z, dài, bán kính], dài âm là mọc lên. nghieng: ngả về sau."""
    for x, y, z, d, r in ds:
        c.ong([[x, y, z, r], [x * 1.01, y - d * 0.55, z - nghieng * d * 0.3, r * 0.75], [x * 0.98, y - d, z - nghieng * d, r * 0.08]], xuong, o, canh=5, n=2)


# ---------- Da ----------
def vay(P, co, manh=0.1, khe=0.22):
    """Vảy ô tổ ong nổi: giữa ô cao, khe thấp."""
    o = o_bao(P / co)
    return (muot(0, khe, o[:, 1]) - 0.75) * manh, o


def nhan(P, co, huong=(1, 3, 1), manh=0.1):
    """Nếp nhăn da: nhiễu kéo dài thành rãnh."""
    n = fbm(P / co * np.asarray(huong, float) + 0.6 * fbm(P / co, 2)[:, None], 3)
    return -np.exp(-((np.abs(n - 0.5) / 0.045) ** 2)) * manh




class Dau:
    """Đầu tả trong hệ riêng: gốc ở khớp gáy, z = 1 là chóp mõm, rồi phóng theo co và đặt vào vi_tri (y, z), chúi xuống chui độ."""

    def __init__(s, vi_tri, co, chui=0.0):
        s.o, s.co, a = np.array([0, *vi_tri], float), co, np.radians(chui)
        s.R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
        s.chui = chui

    def ra(s, p):
        return s.o + s.R @ (np.asarray(p, float) * s.co)

    def vao(s, P):
        return (P - s.o) @ s.R / s.co

    def ong(s, ds, xuong="dau", k=0.08, sn=2.0, cat=None, ten="", ngang=(1, 0, 0)):
        ds = [list(d) + [d[-1]] * (6 - len(d)) for d in ds]
        return Ong([[*s.ra(d[:3]), *(np.array(d[3:]) * s.co)] for d in ds], [(xuong, 0)], k * s.co, sn, ngang, cat and (s.ra(cat[0]), s.R @ np.asarray(cat[1], float)), ten)

    def bau(s, tam, r, xuong="dau", k=0.08, nghieng=0.0):
        return Bau(s.ra(tam), np.asarray(r, float) * s.co, xuong, k * s.co, nghieng + s.chui)

    def cung_ong(s, c, ds, xuong="dau", o="mong", **kw):
        c.ong([[*s.ra(d[:3]), d[3] * s.co] for d in ds], xuong, o, **kw)


def lam_dau(c, d, so, ham, mieng, mat, r_mat, rang=None, mui=None, gan_may=True, sn=2.4, hoc=1.0, huong_mat=(0.93, 0.12, 0.35), them=(), khoet=(), luoi_=True):
    """so, ham: danh sách [z, y, ngang, trên, dưới]. mieng: (y ở bản lề, y ở chóp, z bản lề). rang: (số, dài, nhọn, răng nanh ở vị trí nào, dài mấy lần)."""
    yb, yc, zb = mieng
    ham = [[z, y, max(w, min(w * 1.18, np.interp(z, [r[0] for r in so], [r[2] for r in so]) * 0.93)), a, b] for z, y, w, a, b in ham]
    doc = (yc - yb) / (1 - zb)
    n = np.array([0, -1, doc]) / np.hypot(1, doc)
    so_ = d.ong([[0, y, z, a, b, e] for z, y, a, b, e in so], k=0.12, sn=sn, cat=((0, yb, zb), n), ten="so")
    ham_ = d.ong([[0, y, z, a, b, e] for z, y, a, b, e in ham], "ham", 0.05, sn, ((0, yb - 0.008, zb), -n), "ham")
    ra, kh = [so_], []
    x, y, z = mat
    kh.append(d.bau((x * 1.06, y, z), np.array([1.25, 1.12, 1.35]) * r_mat * hoc, k=0.03))
    if gan_may:
        ra.append(d.bau((x * 0.9, y + r_mat * 1.05, z - r_mat * 0.2), (r_mat * 1.05, r_mat * 0.55, r_mat * 2.0), k=0.05))
        ra.append(d.bau((x * 0.88, y - r_mat * 1.5, z), (r_mat * 0.9, r_mat * 0.5, r_mat * 1.8), k=0.05))
    if mui:
        kh.append(d.bau(mui[:3], np.array([0.7, 0.8, 1.2]) * mui[3], k=0.02))
    c.mat(d.ra((x * 0.985, y, z)), r_mat * d.co, d.R @ np.asarray(huong_mat, float))
    rong = lambda q, S: np.interp(q, [r[0] for r in S], [r[2] for r in S])
    ym = lambda q: yb + doc * (q - zb)
    ch = np.linalg.norm
    if luoi_:
        z0, z1 = zb + 0.05, 0.86
        c.la(lambda u, v: np.array([d.ra(((u_ - 0.5) * 0.8 * rong(z0 + (z1 - z0) * v_, ham) * (1 - v_**3 * 0.7), ym(z0 + (z1 - z0) * v_) - 0.012 + 0.012 * np.sin(v_ * 3), z0 + (z1 - z0) * v_)) for u_, v_ in zip(u, v)]), d.R @ np.array([0, 0.008 * d.co, 0]), "ham", "luoi")
    if rang:
        m, dai, r, nanh, to = rang
        for tren in (1, 0):
            for i in range(m - (not tren)):
                f = (i + (0.15 if tren else 0.62)) / m
                zz = 0.975 - f * (0.9 - zb) - (0 if tren else 0.02)
                l = dai * (0.75 + 0.5 * ((i * 7) % 5) / 4) * (1 - 0.55 * f**2) * (0.75 if not tren else 1)
                w = 1.0
                for j in nanh:
                    if i == j:
                        l, w = l * to, 1.5
                xx = rong(zz, so if tren else ham) * (0.93 if tren else 0.74) * (1 if f > 0.12 else 0.55 + f * 3.7)
                a, b = (1, "dau") if tren else (-1, "ham")
                y0 = ym(zz) + a * 0.022
                d.cung_ong(c, [[xx, y0, zz, r * w], [xx * 1.03, y0 - a * l * 0.6, zz - 0.1 * l, r * w * 0.72], [xx * 1.0, y0 - a * (l + 0.022), zz - 0.28 * l, r * 0.08]], b, "rang", canh=5, n=2)

    def trong_mieng(P, N, H):
        q, m = d.vao(P), N @ d.R
        cach = q[:, 1] - (yb + doc * (q[:, 2] - zb))
        w = np.interp(q[:, 2], [r[0] for r in so], [r[2] for r in so]) * np.where(H, 0.86, 0.74)
        return (q[:, 2] > zb - 0.05) & (q[:, 2] < 1.05) & (np.abs(cach) < 0.035) & (np.abs(q[:, 0]) < w) & np.where(H, m[:, 1] > 0.8, m[:, 1] < -0.8)

    return [*ra, *them], [*kh, *khoet], Hinh([ham_]), d.ra((0, yb, zb)), trong_mieng


def da_chung(L, d, tm, m, kieu="tron", loai="vay", vay_=0.05, to=1.0, chan_y=0.0, them=None, nhan_=0.2, nhan_co=0.5, lung_=(-0.55, 0.75), loang=1.0, dau_z=0.0):
    """m: {lung, bung, van, chan, dau}. kieu: hoa văn. to: cỡ hoa văn (mét)."""

    def f(P, N, H):
        t, h = L.do(P)
        lon, mn = fbm(P / to * 0.45, 4), fbm(P / to * 2.6 + 9, 4)
        # chân: mặt ngoài cùng màu lưng, mặt trong màu bụng
        ngoai = muot(0.0, 0.65, N[:, 0]) * (muot(-0.8, -1.2, h) if kieu == "mang" and loai == "long" else muot(-0.25, -0.8, h))
        k = np.maximum(np.maximum(muot(*lung_, h + (lon - 0.5) * loang), ngoai * 0.92), muot(-1.0, -1.7, h) * 0.62)  # mặt trong chân nhạt màu nhưng không trắng
        than_ = np.clip(k * 1.3, 0, 1)
        mau_ = tron(mau(m["bung"]), mau(m["lung"]), k)
        q = P / to
        if kieu == "soc":  # sọc dọc thân như hổ
            n = fbm(q * [0.55, 0.5, 2.3] + [0, 0, 0.35] * np.sin(P[:, 1:2] / to * 2.1) + 3, 3)
            v = 0.88 * muot(0.53, 0.6, n + 0.03 * np.clip(h, -1, 1)) * than_
        elif kieu == "mang":  # vệt loang ngang lưng
            v = muot(0.5, 0.6, fbm(q * [0.6, 0.45, 1.7] + 3, 3)) * muot(-0.1, 0.7, np.maximum(h, ngoai * 0.5)) * than_ * 0.75
        elif kieu == "dom":  # đốm sáng hoặc tối
            o = o_bao(q * 1.6)
            v = (1 - muot(0.2, 0.32, o[:, 0] + 0.12 * (mn - 0.5))) * muot(-0.6, -0.15, h)
        elif kieu == "hoa-mai":
            o = o_bao(q * [1.7, 1.7, 1.45])
            vo = np.exp(-(((o[:, 0] - 0.36) / 0.1) ** 2)) * muot(0.36, 0.5, fbm(q * 5 + 2, 2) + 0.06)
            tim = 1 - muot(0.24, 0.36, o[:, 0])
            mau_ = tron(mau_, mau(m["lung"]) * 0.72, tim * muot(-0.4, 0.2, h) * than_ * 0.55)
            o2 = o_bao(q * 2.7 + 5)
            nho = 1 - muot(0.26, 0.36, o2[:, 0])
            g = muot(-0.35, 0.05, np.maximum(h, ngoai * 0.4 - 0.3)) * muot(dau_z, dau_z - 0.12 * d.co, P[:, 2])
            v = np.clip(vo * 1.5, 0, 1) * g + nho * (1 - g)
        elif kieu == "luoi":  # mảng nhiều cạnh như hươu cao cổ
            v = 1 - muot(0.05, 0.13, o_bao(q * [1.1, 1.0, 1.0])[:, 1])
            v = v * muot(-0.6, 0.0, h)
        else:
            v = muot(0.55, 0.75, lon) * 0.35
        mau_ = tron(mau_, mau(m["van"]), np.clip(v, 0, 1))
        if "chan" in m:
            mau_ = tron(mau_, mau(m["chan"]), muot(chan_y * 0.95, chan_y * 0.35, P[:, 1]) * (P[:, 1] < chan_y))
        ld = d.vao(P)
        dau_ = muot(-0.05, 0.25, ld[:, 2]) * (np.abs(ld[:, 1]) < 0.7)
        if "dau" in m:
            mau_ = tron(mau_, mau(m["dau"]), dau_ * 0.7)
        mau_ = mau_ * (0.8 + 0.4 * mn)[:, None]
        if loai == "vay":
            v1, o1 = vay(P, vay_, 0.15)
            v2, _ = vay(P, vay_ * 2.6, 0.12, 0.12)
            noi = np.where(dau_ > 0.5, v1 * 1.1, v1 * 0.8 + v2 * muot(0.1, 0.8, h) * 0.8) + nhan(P, nhan_co, (1, 1, 2.6), nhan_) * (1 - dau_ * 0.7)
            mau_ = mau_ * (0.86 + 0.24 * o1[:, 2])[:, None]
        elif loai == "nhan":  # da voi
            v1, _ = vay(P, vay_, 0.16, 0.16)
            noi = v1 + nhan(P, nhan_co, (1, 2.6, 1), nhan_) + nhan(P + 7, nhan_co * 0.45, (1, 2.4, 1.2), nhan_ * 0.7)
        else:  # lông
            noi = (fbm(q * [7, 14, 3.2], 3) - 0.5) * 0.16
        mau_ = mau_ * (1 + noi * 1.2)[:, None]
        if them:
            mau_, noi = them(P, N, H, mau_, noi, dict(t=t, h=h, d=ld, dau=dau_, mn=mn, lon=lon))
        mi = tm(P, N, H)
        mau_[mi], noi[mi] = tron(mau("#6e3433"), mau("#a3605a"), mn[mi]), noi[mi] * 0.4
        return mau_, noi

    return f


def lap(L, d, dau, c, chan, da, dai_mau, h, dai, tay=None, them=(), khoet=(), xuong=None, tam_giac=6500, doi=(), min_=(), noi=6, **kw):
    """Ghép mọi phần thành bản tả cho dung.py. chan, tay: (danh sách điểm, khớp, ống, các ngón)."""
    p_dau, k_dau, ham, ban_le, _ = dau
    x = {**L.xuong, "ham": ("dau", tuple(ban_le))}
    phan = [L.ong, *p_dau]
    for ten, bo, cha in (("cL", chan, "goc"), ("tL", tay, kw.pop("cha_tay", "s2"))):
        if bo:
            ds, khop, k, ng = bo[:4]
            phan += [chi(ten, ds, khop, k), *ng]
            x |= xuong_chi(ten, cha, ds, khop)
    phan += them
    x |= xuong or {}
    co = d.co
    z0, z1, y0 = d.ra((0, 0, -0.1))[2], d.ra((0, 0, 1.1))[2], d.ra((0, 0, 0.4))[1]
    return dict(
        than=Hinh(phan, [*k_dau, *khoet]), ham=ham, cung=c, da=da, h=h, h_ham=co * 0.02, dai=dai, tam_giac=tam_giac,
        min=[(2, min(z0, z1), max(z0, z1), max(1, h / (co * 0.02))), (1, 0, h * 5, 1.8), (1, y0 - co * 0.45, y0 + co * 0.45, max(1, h / (co * 0.026))), (0, 0, co * 0.35, max(1, h / (co * 0.026))), *min_],
        goc=(0, L.goc_y if hasattr(L, "goc_y") else float(chan[0][0][1]), float(chan[0][0][2])), xuong=x,
        doi={f"{a}L{i}" for a in "ct" for i in range(1, 7)} | set(doi),
        nang=lambda v: np.where((np.abs(v[:, 2] - (z0 + z1) / 2) < abs(z1 - z0) / 2 + co * 0.1) & (np.abs(v[:, 1] - y0) < co * 0.6), 1.0, np.where(v[:, 1] < h * 4, 0.6, 0.0)),
        dai_mau=dai_mau, noi=noi, co=kw.pop('co', round(4.6 / dai, 2)), da_=kw.pop('da_', 'vay'), **kw,
    )


RANG, MONG = ("#8f7a54", "#e6dcc0"), ("#4a3f33", "#1c1713")
MOC6 = dict(d1=5, d2=4, d3=3, d4=2, d5=1)
