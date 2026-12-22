"""Bakes public/assets/map/relief.webp: NASA relief in natural colours, tilted with the matrix from build.mjs.
Usage: python3 relief.py <folder with @freetiler/nasa-bluemarble tiles>   (needs numpy, opencv-python)"""
import sys, json, math, os, numpy as np, cv2
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); T = sys.argv[1]; J = json.load(open(f'{R}/src/data/network-map.json'))
Z = 7; N = 2**Z; px = 256 * N / 360; unit = J['plane']['unit']; lng0, lat0 = J['plane']['center']
mx = lambda l: (l + 180) * px; my = lambda a: (1 - math.log(math.tan(math.radians(a)) + 1 / math.cos(math.radians(a))) / math.pi) / 2 * 256 * N
x0, x1, y0, y1 = int(mx(0) // 256), int(mx(99) // 256), int(my(58) // 256), int(my(-10) // 256)
M = np.vstack([np.hstack([cv2.imread(f'{T}/{Z}/{x}/{y}.jpeg') for x in range(x0, x1 + 1)]) for y in range(y0, y1 + 1)])
W, Hh, S = 1700, 960, 2.2  # picture covers x 100..1800, y 60..1020
A = np.array([[unit / px, 0, (x0 * 256 - mx(lng0)) * unit / px], [0, unit / px, (y0 * 256 - my(lat0)) * unit / px], [0, 0, 1]])
O = np.array([[S, 0, -100 * S], [0, S, -60 * S], [0, 0, 1]])
# Tilt first, colour after: keeps the work small enough for an ordinary computer
V = cv2.warpPerspective(M, O @ np.array(J['H']) @ A, (int(W * S), int(Hh * S)), flags=cv2.INTER_AREA, borderValue=(38, 15, 5)); del M
b, g, r = [V[..., i].astype(np.float32) / 255 for i in range(3)]
lum = .3 * r + .59 * g + .11 * b; sea = cv2.GaussianBlur(np.maximum(np.clip((b - r - .02) * 14, 0, 1), np.clip((.075 - lum) * 40, 0, 1)), (0, 0), 1)[..., None]
# Natural colours: true satellite land with a little more depth and warmth, and a clear blue sea that lightens over shallows
rgb = np.dstack([r, g, b]); local = (lum - cv2.GaussianBlur(lum, (0, 0), 22))[..., None]; grey = lum[..., None]
land = np.clip((grey + (rgb - grey) * 1.22) * np.array([1.0, .965, .90]) * .93 + local * 1.15 + .012, 0, 1)
near = cv2.GaussianBlur(1 - sea[..., 0], (0, 0), 9)[..., None]; v = np.clip(grey * 2.4 + near * .75, 0, 1)
water = np.array([.020, .125, .270]) * (1 - v) + np.array([.075, .420, .560]) * v
img = ((land * (1 - sea) + water * sea) * 255)[..., ::-1].astype(np.float32)
out = img.clip(0, 255).astype(np.uint8)
ex = np.clip(np.minimum(np.arange(int(W * S)), int(W * S) - 1 - np.arange(int(W * S))) / (.16 * W * S), 0, 1); ey = np.clip(np.minimum(np.arange(int(Hh * S)), int(Hh * S) - 1 - np.arange(int(Hh * S))) / (.12 * Hh * S), 0, 1)
soft = lambda t: t * t * (3 - 2 * t); out = np.dstack([out, (np.outer(soft(ey), soft(ex)) * 255).astype(np.uint8)])  # soft edges, so no straight border shows
os.makedirs(f'{R}/public/assets/map', exist_ok=True); p = f'{R}/public/assets/map/relief.webp'; cv2.imwrite(p, out, [cv2.IMWRITE_WEBP_QUALITY, 72]); small = cv2.resize(out, None, fx=.42, fy=.42, interpolation=cv2.INTER_AREA); cv2.imwrite(p.replace('.webp', '-small.webp'), small, [cv2.IMWRITE_WEBP_QUALITY, 74]); print(out.shape, os.path.getsize(p) // 1024, 'KB')
