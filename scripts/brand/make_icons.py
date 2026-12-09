"""Draws Haily's app icons from the mark (decision docs/decisions/2026-12-09-name-haily.md): a lowercase h with a
dot over its right leg, so it reads "hi". Flat, cobalt and lime (decision 2026-12-03-cobalt-and-lime), no gradients
or shadows. The same shapes as packages/ui/src/Mark.tsx, on its 100 x 100 grid.

    python3 scripts/brand/make_icons.py      # needs Pillow; writes into apps/client and apps/field

Haily (clients): white h, lime dot, on cobalt. Haily Field: ink h, cobalt dot, on lime.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
COBALT, LIME, WHITE, INK = (0x2A, 0x62, 0xE8), (0xC6, 0xEA, 0x4B), (255, 255, 255), (0x13, 0x14, 0x1F)
SS = 4  # draw large, then scale down, for smooth edges


def _arch(steps=48):
    """The h's shoulder on the 100 grid: from (34, 60) up and over to (66, 60), as in Mark.tsx."""
    pts = []
    for (p0, p1, p2, p3) in (((34, 60), (34, 47), (41, 42), (50, 42)), ((50, 42), (59, 42), (66, 47), (66, 60))):
        for i in range(steps + 1):
            t = i / steps
            pts.append(tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
                             for a, b, c, d in zip(p0, p1, p2, p3)))
    return pts


def mark(size, *, bg, h, dot, scale=1.0):
    """The mark centred on a square; bg None leaves it transparent."""
    n = size * SS
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0) if bg is None else bg + (255,))
    d = ImageDraw.Draw(im)
    k = n / 100 * scale
    off = n / 2 - 50 * k  # keep the 100 grid centred when scaled

    def at(x, y):
        return (off + x * k, off + y * k)

    w = 13 * k

    def stroke(pts):
        """A round-capped line of width w, stamped as discs along the path: no seams where segments meet."""
        pts = [at(x, y) for x, y in pts]
        step = max(1.0, w / 40)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            m = max(1, int(((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5 / step))
            for i in range(m + 1):
                x, y = x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m
                d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=h + (255,))

    stroke([(34, 24), (34, 76)])
    stroke(_arch() + [(66, 76)])
    cx, cy = at(66, 23)
    r = 8.5 * k
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=dot + (255,))
    return im.resize((size, size), Image.LANCZOS)


def rounded(im, radius_ratio=0.225):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], radius=int(im.size[0] * radius_ratio), fill=255)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), m)
    return out


def app(folder, *, bg, h, dot, web=False):
    a = ROOT / "apps" / folder / "assets"
    mark(1024, bg=bg, h=h, dot=dot).convert("RGB").save(a / "icon.png")  # iOS: no transparency
    mark(48, bg=bg, h=h, dot=dot).save(a / "favicon.png")
    rounded(mark(1024, bg=bg, h=h, dot=dot)).save(a / "splash-icon.png")
    # Android adaptive icon: the system crops to a circle or squircle, so the mark stays inside the middle 66%.
    mark(1024, bg=None, h=h, dot=dot, scale=0.72).save(a / "android-icon-foreground.png")
    Image.new("RGB", (1024, 1024), bg).save(a / "android-icon-background.png")
    mark(1024, bg=None, h=WHITE, dot=WHITE, scale=0.72).save(a / "android-icon-monochrome.png")
    if web:
        pub = ROOT / "apps" / folder / "public"
        pub.mkdir(exist_ok=True)
        mark(180, bg=bg, h=h, dot=dot).convert("RGB").save(pub / "apple-touch-icon.png")
        for px in (192, 512):
            mark(px, bg=bg, h=h, dot=dot).convert("RGB").save(pub / f"icon-{px}.png")
        mark(512, bg=bg, h=h, dot=dot, scale=0.8).convert("RGB").save(pub / "icon-maskable-512.png")


if __name__ == "__main__":
    app("client", bg=COBALT, h=WHITE, dot=LIME, web=True)
    app("field", bg=LIME, h=INK, dot=COBALT)
    print("Icons written for apps/client and apps/field.")
