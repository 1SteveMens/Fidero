"""Draws Tenmina's app icons from the mark in 03 section 6: a square plot outline with a tick through one corner,
standing for "checked land". Flat, cobalt and lime (decision 2026-12-03-cobalt-and-lime), no gradients or shadows.

    python3 scripts/brand/make_icons.py      # needs Pillow; writes into apps/client and apps/field

Tenmina (clients): white plot, lime tick, on cobalt. Tenmina Field: ink plot, cobalt tick, on lime.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
COBALT, LIME, WHITE, INK = (0x2A, 0x62, 0xE8), (0xC6, 0xEA, 0x4B), (255, 255, 255), (0x13, 0x14, 0x1F)
SS = 4  # draw large, then scale down, for smooth edges


def mark(size, *, bg, plot, tick, scale=1.0):
    """The mark centred on a square; bg None leaves it transparent."""
    n = size * SS
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0) if bg is None else bg + (255,))
    d = ImageDraw.Draw(im)
    s = n * 0.40 * scale                # plot side
    w = int(n * 0.05 * scale)           # plot line
    tw = int(n * 0.068 * scale)         # tick line
    gw, gh = s * 1.28, s * 1.26         # the plot plus the tick beyond its top-right corner
    x0, y0 = (n - gw) / 2, (n - gh) / 2 + s * 0.26
    x1, y1 = x0 + s, y0 + s
    d.rounded_rectangle([x0, y0, x1, y1], radius=n * 0.045 * scale, outline=plot + (255,), width=w)
    pts = [(x1 - s * 0.30, y0 + s * 0.04), (x1 - s * 0.06, y0 + s * 0.28), (x1 + s * 0.28, y0 - s * 0.24)]
    d.line(pts, fill=tick + (255,), width=tw, joint="curve")
    for x, y in (pts[0], pts[2]):
        d.ellipse([x - tw / 2, y - tw / 2, x + tw / 2, y + tw / 2], fill=tick + (255,))
    return im.resize((size, size), Image.LANCZOS)


def rounded(im, radius_ratio=0.225):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], radius=int(im.size[0] * radius_ratio), fill=255)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), m)
    return out


def app(folder, *, bg, plot, tick, web=False):
    a = ROOT / "apps" / folder / "assets"
    mark(1024, bg=bg, plot=plot, tick=tick).convert("RGB").save(a / "icon.png")  # iOS: no transparency
    mark(48, bg=bg, plot=plot, tick=tick).save(a / "favicon.png")
    rounded(mark(1024, bg=bg, plot=plot, tick=tick)).save(a / "splash-icon.png")
    # Android adaptive icon: the system crops to a circle or squircle, so the mark stays inside the middle 66%.
    mark(1024, bg=None, plot=plot, tick=tick, scale=0.72).save(a / "android-icon-foreground.png")
    Image.new("RGB", (1024, 1024), bg).save(a / "android-icon-background.png")
    mark(1024, bg=None, plot=WHITE, tick=WHITE, scale=0.72).save(a / "android-icon-monochrome.png")
    if web:
        pub = ROOT / "apps" / folder / "public"
        pub.mkdir(exist_ok=True)
        mark(180, bg=bg, plot=plot, tick=tick).convert("RGB").save(pub / "apple-touch-icon.png")
        for px in (192, 512):
            mark(px, bg=bg, plot=plot, tick=tick).convert("RGB").save(pub / f"icon-{px}.png")
        mark(512, bg=bg, plot=plot, tick=tick, scale=0.8).convert("RGB").save(pub / "icon-maskable-512.png")


if __name__ == "__main__":
    app("client", bg=COBALT, plot=WHITE, tick=LIME, web=True)
    app("field", bg=LIME, plot=INK, tick=COBALT)
    print("Icons written for apps/client and apps/field.")
