"""Makes the opening video of the Orbit page: phones circling the purple Earth.

  python scripts/render-orbit-loop.py <earth.mp4> <output.mp4> <still-folder> <screen1.png> <screen2.png> <screen3.png>

The Earth is the homepage's own purple Earth footage. Three framed phone
screens travel around it on a tilted path: in front of the planet, then
behind it. The loop is 24 seconds and its end meets its start exactly. The
first frame is also saved as the still picture the page shows while loading.
Needs: numpy, opencv-python, ffmpeg. Add the word "preview" at the end to
save four sample frames instead of the video.
"""
import math, subprocess, sys, os
import cv2, numpy as np

earth, output, stills = sys.argv[1:4]; screens = sys.argv[4:7]; preview = "preview" in sys.argv
W, H, FPS, SECONDS, FADE, START = 1664, 908, 30, 24, 5, 32.5
N, F = SECONDS * FPS, FADE * FPS
SLOW = 2.5   # the footage is slowed down this much, so the planet feels large
K = W / 1920
C = (1395 * K, 621 * K); R = 441 * K            # the planet in the footage
A, B, TILT = 505 * K, 105 * K, math.radians(-13)  # the path around it
LIFT = 125 * K                                   # raised, so the page's bottom fade never covers a phone

def phone(path):
    """A screenshot in a plain phone frame, with transparency."""
    im = cv2.imread(path); h = 1000; w = round(im.shape[1] * h / im.shape[0]); im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
    pad, r = 16, 62
    def rounded(w, h, r):
        m = np.zeros((h, w), np.uint8); cv2.rectangle(m, (r, 0), (w - r, h), 255, -1); cv2.rectangle(m, (0, r), (w, h - r), 255, -1)
        for x in (r, w - r - 1):
            for y in (r, h - r - 1): cv2.circle(m, (x, y), r, 255, -1, cv2.LINE_AA)
        return m
    outer = rounded(w + 2 * pad, h + 2 * pad, r + pad); inner = np.zeros_like(outer); inner[pad:pad + h, pad:pad + w] = rounded(w, h, r)
    body = np.zeros((*outer.shape, 3), np.uint8); body[:] = (92, 58, 74)
    rim = cv2.erode(outer, np.ones((7, 7), np.uint8)); body[rim > 0] = (30, 16, 20)
    full = np.zeros_like(body); full[pad:pad + h, pad:pad + w] = im
    k = inner[..., None] / 255.0
    return np.dstack([(full * k + body * (1 - k)).astype(np.uint8), outer])

phones = [phone(p) for p in screens]
planet = np.zeros((H, W), np.uint8); cv2.circle(planet, (round(C[0]), round(C[1])), round(R), 255, -1, cv2.LINE_AA)
clear = 1 - planet.astype(np.float32) / 255      # 0 where the planet hides what is behind it

def on_path(a):
    x, y = A * math.cos(a), B * math.sin(a)
    return C[0] + x * math.cos(TILT) - y * math.sin(TILT), C[1] - LIFT + x * math.sin(TILT) + y * math.cos(TILT)

def ring(front):
    m = np.zeros((H, W), np.uint8); a0 = 0 if front else math.pi
    pts = np.array([on_path(a0 + math.pi * i / 160) for i in range(161)])
    cv2.polylines(m, [np.round(pts * 16).astype(np.int32)], False, 255, 2, cv2.LINE_AA, 4)
    glow = cv2.GaussianBlur(m, (0, 0), 7).astype(np.float32) / 255 * 1.5 + m.astype(np.float32) / 255 * .55
    return (glow if front else glow * clear)[..., None] * np.array([255, 150, 205], np.float32) * (.75 if front else .5)
ring_back, ring_front = ring(False), ring(True)
add = lambda frame, light: cv2.add(frame, np.clip(light, 0, 255).astype(np.uint8))

def place(frame, sprite, a):
    """Draws one phone at angle a. Nearer phones are larger and brighter."""
    x, y = on_path(a); near = (math.sin(a) + 1) / 2
    height = (190 + 150 * near) * K; s = height / sprite.shape[0]; w, h = sprite.shape[1] * s, height
    yaw = math.radians(34) * math.cos(a); roll = math.radians(-6 + 5 * math.sin(a))
    corners = []
    for cx, cy in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)):
        px, py, pz = cx * w * math.cos(yaw), cy * h, cx * w * math.sin(yaw); p = 900 / (900 + pz)
        px, py = px * p, py * p
        corners.append((x + px * math.cos(roll) - py * math.sin(roll), y + px * math.sin(roll) + py * math.cos(roll)))
    corners = np.array(corners, np.float32)
    x0, y0 = np.maximum(np.floor(corners.min(0)).astype(int) - 3, 0); x1, y1 = np.minimum(np.ceil(corners.max(0)).astype(int) + 3, (W, H))
    if x1 <= x0 or y1 <= y0: return
    # shrink first, so the small phone stays smooth while it moves
    q = min(1, height * 2 / sprite.shape[0]); small = cv2.resize(sprite, None, fx=q, fy=q, interpolation=cv2.INTER_AREA)
    sh, sw = small.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), corners - np.float32([x0, y0]))
    out = cv2.warpPerspective(small, M, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_AREA).astype(np.float32)
    alpha = out[..., 3:] / 255
    if math.sin(a) < 0: alpha = alpha * clear[y0:y1, x0:x1, None]
    part = frame[y0:y1, x0:x1].astype(np.float32)
    frame[y0:y1, x0:x1] = np.clip(part * (1 - alpha) + out[..., :3] * (.5 + .5 * near) * alpha, 0, 255).astype(np.uint8)

def read(first, count):
    """The footage from second `first`, slowed down. In-between frames are made by
    following how each point moves (optical flow), so slow motion stays smooth."""
    cap = cv2.VideoCapture(earth); cap.set(cv2.CAP_PROP_POS_FRAMES, round(first * FPS))
    def grab():
        ok, im = cap.read()
        if not ok: raise SystemExit("The Earth video is shorter than expected.")
        return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    grey = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    a, b, at = grab(), grab(), 0; flow = dis.calc(grey(a), grey(b), None)
    for i in range(count):
        pos = i / SLOW; k = int(pos)
        while at < k: a, b, at = b, grab(), at + 1; flow = dis.calc(grey(a), grey(b), None)
        t = pos - k
        yield a.copy() if t < 1e-6 else cv2.remap(a, gx - flow[..., 0] * t, gy - flow[..., 1] * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def compose(base, i):
    f = add(base, ring_back); t = 2 * math.pi * i / N
    order = sorted(((t + 2 * math.pi * k / 3 + .9) % (2 * math.pi), k) for k in range(3))
    for a, k in sorted(order, key=lambda o: math.sin(o[0])):
        if math.sin(a) < 0: place(f, phones[k], a)
    f = add(f, ring_front)
    for a, k in sorted(order, key=lambda o: math.sin(o[0])):
        if math.sin(a) >= 0: place(f, phones[k], a)
    return f

lead = list(read(START - FADE / SLOW, F))   # footage just before the start, for the blend at the end
os.makedirs(stills, exist_ok=True)
if preview:
    for i, base in enumerate(read(START, N)):
        if i % (N // 4) == 0: cv2.imwrite(f"{stills}/preview-{i}.jpg", compose(base, i))
    raise SystemExit
part = output + ".part.mp4"
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "24",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", part], stdin=subprocess.PIPE)
for i, base in enumerate(read(START, N)):
    j = i - (N - F)
    if j >= 0: k = (j + 1) / F; base = cv2.addWeighted(base, 1 - k, lead[j], k, 0)
    f = compose(base, i)
    if i == 0:
        cv2.imwrite(f"{stills}/orbit-phones-{W}.webp", f, [cv2.IMWRITE_WEBP_QUALITY, 82])
        cv2.imwrite(f"{stills}/orbit-phones-900.webp", cv2.resize(f, (900, round(H * 900 / W)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
    enc.stdin.write(f.tobytes())
enc.stdin.close()
if enc.wait() == 0: os.replace(part, output)
