"""The hero's astronaut video: the black hole in the visor pulls its disc and
   the surrounding nebula inward, with sparks spiralling into it. The astronaut
   and helmet do not move. Loops seamlessly.
   Needs Python with numpy and opencv-python, and ffmpeg on the PATH.
   usage: python scripts/render-blackhole-loop.py <astronaut-on-black.png> <output.mp4> [preview]"""
import sys, subprocess, os
import numpy as np, cv2

picture, output = sys.argv[1], sys.argv[2]
preview = len(sys.argv) > 3 and sys.argv[3] == "preview"
FPS, T, LOOP = 30, 4.0, 8.0          # T: one cycle of the flow; LOOP: video length (a whole number of cycles)
N = int(FPS * LOOP)

src = cv2.imread(picture).astype(np.float32)
H, W = src.shape[:2]
# Measured on the 1440x1080 picture.
HX, HY, HR = 749.0, 442.0, 47.0      # the dark ball: centre and radius
TILT = np.deg2rad(-14.5)             # the disc rises to the right
Q = 0.30                             # how flat the disc looks (height / width)
VX, VY, VA, VB = 735.0, 425.0, 286.0, 232.0   # the visor glass (ellipse)

# Work only inside the visor's bounding box.
X0, X1, Y0, Y1 = int(VX - VA - 8), int(VX + VA + 8), int(VY - VB - 8), int(VY + VB + 8)
yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
dx, dy = xx - HX, yy - HY
ct, st = np.cos(TILT), np.sin(TILT)
u = ct * dx + st * dy                # along the disc
v = (-st * dx + ct * dy) / Q         # across the disc, un-flattened
rho = np.hypot(u, v) + 1e-3          # distance from the hole within the disc's plane
phi = np.arctan2(v, u)
rs = np.hypot(dx, dy)                # distance from the hole on screen

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

visor = 1 - smooth(0.58, 0.88, np.hypot((xx - VX) / VA, (yy - VY) / VB))     # 1 inside the glass, 0 at its rim
disc = (1 - smooth(210, 330, rho)) * visor                                  # the disc and its surroundings
# The ball and the glowing arc over its top stay still; the bright band crossing in front of it flows.
ball = (1 - smooth(HR + 6, HR + 26, rs)) * (1 - smooth(-4, 10, v * Q))
# The page zooms into the point (742, 426) until a circle of radius 27 around it
# fills the screen with darkness (useHeroScene.ts). Nothing may move or glow in there.
ZX, ZY, ZR = 742.0, 426.0, 27.0 * 1.65
keep_out = 1 - smooth(ZR, ZR + 8, np.hypot(xx - ZX, yy - ZY))
ball = np.maximum(ball, keep_out)
disc = disc * (1 - ball)

RHO0, RMIN = 120.0, 46.0
rr = np.maximum(rho, RMIN)
OMEGA = 0.085 * (RHO0 / rr) ** 1.5           # turning, radians per second: faster toward the hole
PULL = 6.5 * (RHO0 / rr) ** 0.5              # falling inward, pixels per second (in the disc's plane)
NEB = 3.2 * visor * (1 - ball)               # the nebula around the disc drifts inward too, more gently

def warp(tau):
    """The picture as it looks `tau` seconds into the flow."""
    # Where did the material now at (rho, phi) come from? Further out, and earlier around.
    r2 = rho + PULL * tau
    p2 = phi - OMEGA * tau
    u2, v2 = r2 * np.cos(p2), r2 * np.sin(p2) * Q
    fx = HX + ct * u2 - st * v2
    fy = HY + st * u2 + ct * v2
    # Outside the disc: a slow fall straight toward the hole.
    nx = xx + dx / np.maximum(rs, 1) * NEB * tau
    ny = yy + dy / np.maximum(rs, 1) * NEB * tau
    mx = (fx * disc + nx * (1 - disc)).astype(np.float32)
    my = (fy * disc + ny * (1 - disc)).astype(np.float32)
    return cv2.remap(src, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)

# ---- sparks falling in ----
rng = np.random.default_rng(7)
NS = 90
s_life = rng.choice([4.0, 8.0], NS, p=[0.45, 0.55])        # each life divides LOOP, so the loop is seamless
s_off = rng.uniform(0, 1, NS)
s_r0 = rng.uniform(150, 300, NS)
s_phi = rng.uniform(0, 2 * np.pi, NS)
s_size = rng.uniform(0.6, 1.2, NS)
palette = np.array([[255, 190, 255], [255, 235, 255], [255, 150, 210], [200, 170, 255], [255, 215, 175]], np.float32)  # BGR
s_col = palette[rng.integers(0, len(palette), NS)]
# One path shape, shared: radius shrinks slowly at first and plunges at the end; the angle winds up as it does.
K = 400
sgrid = np.linspace(0, 1, K)
def path(r0, phi0):
    r = RMIN * 0.9 + (r0 - RMIN * 0.9) * (1 - sgrid ** 1.6)
    om = 0.55 * (RHO0 / np.maximum(r, RMIN)) ** 1.5
    return r, phi0 - np.cumsum(om) / K
paths = [path(s_r0[i], s_phi[i]) for i in range(NS)]
def at(i, s):
    r = np.interp(s, sgrid, paths[i][0]); p = np.interp(s, sgrid, paths[i][1] * s_life[i] / 1.0)
    uu, vv = r * np.cos(p), r * np.sin(p)
    return HX + ct * uu - st * vv * Q, HY + st * uu + ct * vv * Q, r, vv

vis_full = np.zeros((H, W), np.float32); vis_full[Y0:Y1, X0:X1] = visor

def sparks(t):
    layer = np.zeros((H, W, 3), np.float32)
    for i in range(NS):
        s = (t / s_life[i] + s_off[i]) % 1.0
        x, y, r, vv = at(i, s)
        if vv < 0 and np.hypot(x - HX, y - HY) < HR + 3: continue      # passing behind the ball
        x0, y0, _, _ = at(i, max(s - (0.022 + 0.04 * s), 0))            # a short trail, longer as it speeds up
        glow = min(s / 0.18, 1.0) * min((1 - s) / 0.05, 1.0) * (0.26 + 0.6 * s) * (0.55 if vv < 0 else 1.0)   # dimmer on the far side
        cv2.line(layer, (int(round(x0 * 8)), int(round(y0 * 8))), (int(round(x * 8)), int(round(y * 8))),
                 (s_col[i] * glow).tolist(), max(1, int(round(s_size[i]))), cv2.LINE_AA, 3)
    layer = cv2.GaussianBlur(layer, (0, 0), 0.7) + cv2.GaussianBlur(layer, (0, 0), 3.0) * 0.8   # soft core plus a faint halo
    return layer * vis_full[..., None]

vis_full[Y0:Y1, X0:X1] = visor * (1 - keep_out)

def frame(i):
    t = i / FPS
    out = src.copy()
    acc = np.zeros_like(src[Y0:Y1, X0:X1])
    for j in (0, 1):                                  # two copies of the flow, half a cycle apart, cross-fading
        ph = (t / T + j / 2) % 1.0
        acc += warp((ph - 0.5) * T) * (1 - abs(2 * ph - 1))
    out[Y0:Y1, X0:X1] = acc
    return np.clip(out + sparks(t), 0, 255).astype(np.uint8)

if preview:
    for i in (0, 37, 75, 150):
        cv2.imwrite(f"{output}-{i:03d}.png", frame(i))
else:
    tmp = output + ".part.mp4"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=3:keyint=120", "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
    for i in range(N):
        enc.stdin.write(frame(i).tobytes())
    enc.stdin.close()
    if enc.wait() == 0:
        os.replace(tmp, output); print(output, os.path.getsize(output) // 1024, "KB")
    else:
        print("encode failed")
