"""Slow-rotation loops made from two still pictures.
   earth:  the surface (clouds, city lights) turns about the planet's own
           centre, under lighting, atmosphere and stars that stay still.
   nebula: the galaxy turns about its bright core, inner parts faster than
           outer ones, fading to stillness at the frame's edges.
   Both loop seamlessly: the last seconds dissolve into the first.
   Needs Python with numpy and opencv-python, and ffmpeg on the PATH.
   usage: python scripts/render-hero-loop.py earth|nebula <picture.png> <output.mp4> [quality 18-28, default 22]
   The centre points and speeds below are tuned to the two NOVEXARC pictures."""
import sys, subprocess, os
import numpy as np, cv2

which, picture, output = sys.argv[1], sys.argv[2], sys.argv[3]
mode = "full"
FPS, LOOP, FADE = 30, 24.0, 5.0            # seconds
N, NF = int(FPS * LOOP), int(FPS * FADE)

if which == "earth":
    src = cv2.imread(picture).astype(np.float32)
    src = src[:940]                                    # even height for the encoder
    H, W = src.shape[:2]
    Hn = 941.0
    cx, cy, R = 1.8430 * Hn, 4.0022 * Hn, 3.5550 * Hn  # the planet's centre and radius (measured earlier)
    SPEED = np.deg2rad(0.105)                          # radians per second: about 6 pixels a second at the surface
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.hypot(xx - cx, yy - cy)
    # 1 on the surface, easing to 0 just inside the glowing edge, which stays still.
    surface = np.clip((R - 10 - r) / 46.0, 0, 1); surface = (surface * surface * (3 - 2 * surface))[..., None]
    # Lighting = the large, soft light and shadow (stays put). Detail = everything finer (turns).
    light = cv2.GaussianBlur(src, (0, 0), 55)
    detail = src - light
    def frame(t):
        a = SPEED * t
        c, s = np.cos(a), np.sin(a)
        dx, dy = xx - cx, yy - cy
        mx = cx + c * dx - s * dy
        my = cy + s * dx + c * dy
        turned = cv2.remap(detail, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
        return light + detail * (1 - surface) + turned * surface
else:
    src = cv2.imread(picture).astype(np.float32)
    H, W = src.shape[:2]
    cx, cy = 0.796 * W, 0.418 * H                      # the bright core
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - cx, yy - cy
    r = np.hypot(dx, dy)
    # Inner parts turn faster than outer ones (as galaxies do), and the
    # turning eases to nothing far from the core so the frame's edges hold still.
    RC = 240.0
    rate = np.deg2rad(0.36) * np.sqrt(RC / np.maximum(r, RC))      # radians per second
    far = np.clip((r - 620.0) / 560.0, 0, 1); rate = rate * (1 - far * far * (3 - 2 * far))
    def frame(t):
        a = rate * t
        c, s = np.cos(a), np.sin(a)
        mx = cx + c * dx + s * dy
        my = cy - s * dx + c * dy
        return cv2.remap(src, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)

def out_frame(i):
    """Frame i of the loop. Frame 0 is the untouched picture, so the page can
       swap the still for the video invisibly. Over the last FADE seconds the
       motion dissolves into the moments just before frame 0, so the jump from
       the last frame back to the first is one ordinary step."""
    f = frame(i / FPS)
    if i >= N - NF:
        w = (i - (N - NF)) / NF; w = w * w * (3 - 2 * w)
        f = f * (1 - w) + frame((i - N) / FPS) * w
    return np.clip(f, 0, 255).astype(np.uint8)

if True:
    tmp, final = output + ".part.mp4", output
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:v", "libx264", "-preset", "slow", "-crf", sys.argv[4] if len(sys.argv) > 4 else "22", "-pix_fmt", "yuv420p",
        "-x264-params", "aq-mode=3:keyint=120", "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
    for i in range(N):
        enc.stdin.write(out_frame(i).tobytes())
    enc.stdin.close()
    if enc.wait() == 0:
        os.replace(tmp, final); print(final, os.path.getsize(final) // 1024, "KB")
    else:
        print("encode failed")
