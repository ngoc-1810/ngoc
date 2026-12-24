# Ảnh chi tiết lặp được, dùng chung cho da mọi con: đỏ vảy, lục lông, lam da nhăn. python chi-tiet.py ../thu/chi-tiet.webp
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

n, r = 512, np.random.default_rng(3)
Y, X = np.mgrid[0:n, 0:n] / n
P = np.stack([X.ravel(), Y.ravel()], 1)


def o(m, lech=0.42):
    a = (np.stack(np.meshgrid(np.arange(m), np.arange(m)), -1).reshape(-1, 2) + 0.5 + r.uniform(-lech, lech, (m * m, 2))) / m
    a = np.concatenate([a + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)])
    d, k = cKDTree(a).query(P, 2)
    return (d[:, 1] - d[:, 0]).reshape(n, n) * m, d[:, 0].reshape(n, n) * m, (k[:, 0] % (m * m)).reshape(n, n)


chuan = lambda a: (a - a.min()) / (a.max() - a.min())
muot = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
e, f, k = o(22)
vay = muot(0.02, 0.3, e) * (0.62 + 0.38 * (1 - f)) * (0.85 + 0.3 * r.random(22 * 22)[k])
vay = 0.12 + 0.76 * chuan(vay)
# lông: nhiễu kéo dài theo một chiều
b = r.random((n, n))
F = np.fft.fft2(b)
fx, fy = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n)
long_ = np.real(np.fft.ifft2(F * np.exp(-((fx / 11) ** 2) - (fy / 70) ** 2) * (1 - np.exp(-((fx / 2) ** 2) - (fy / 6) ** 2))))
long_ = np.clip(0.5 + long_ / long_.std() * 0.19, 0, 1)
e2, f2, k2 = o(9)
e3, _, _ = o(30)
da = 0.7 * muot(0, 0.16, e2) + 0.3 * muot(0, 0.25, e3)
da = np.clip(0.1 + 0.62 * chuan(gaussian_filter(da, 0.7, mode="wrap")) + 0.1 * (r.random((n, n)) - 0.5), 0, 1)
Image.fromarray((np.stack([vay, long_, da], -1) * 255).astype(np.uint8)).save(sys.argv[1], quality=82, method=6)
print([round(float(x.mean()), 2) for x in (vay, long_, da)])
