from pathlib import Path
import math

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "web" / "icons"
ICONS.mkdir(exist_ok=True)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make_icon(size: int, maskable: bool = False) -> Image.Image:
    top = (16, 38, 58)
    bottom = (4, 7, 12)
    image = Image.new("RGB", (size, size), top)
    draw = ImageDraw.Draw(image, "RGBA")

    for y in range(size):
        t = y / max(1, size - 1)
        color = lerp(top, bottom, t)
        draw.line([(0, y), (size, y)], fill=color)

    # Soft light in the upper-right corner.
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    radius = int(size * 0.62)
    gd.ellipse(
        [size - radius, -radius, size + radius, radius],
        fill=(64, 122, 162, 60),
    )
    from PIL import ImageFilter
    glow = glow.filter(ImageFilter.GaussianBlur(size // 12))
    image = Image.alpha_composite(image.convert("RGBA"), glow).convert("RGB")
    draw = ImageDraw.Draw(image, "RGBA")

    center = size / 2
    safe = 0.56 if maskable else 0.66
    outer = size * safe / 2
    inner = outer * 0.40
    gold = (213, 179, 107, 255)
    gold_soft = (240, 217, 164, 255)
    line_width = max(2, round(size * 0.018))

    # Eight-point star.
    points = []
    for index in range(16):
        radius = outer if index % 2 == 0 else inner
        angle = -math.pi / 2 + index * math.pi / 8
        points.append(
            (center + math.cos(angle) * radius, center + math.sin(angle) * radius)
        )
    draw.polygon(points, outline=gold, width=line_width)

    # Concentric geometry.
    ring = outer * 0.70
    draw.ellipse(
        [center - ring, center - ring, center + ring, center + ring],
        outline=(213, 179, 107, 80),
        width=max(1, line_width // 2),
    )
    ring2 = outer * 0.46
    draw.ellipse(
        [center - ring2, center - ring2, center + ring2, center + ring2],
        outline=(213, 179, 107, 45),
        width=max(1, line_width // 3),
    )

    # Central diamond.
    diamond = outer * 0.13
    draw.polygon(
        [(center, center - diamond), (center + diamond, center),
         (center, center + diamond), (center - diamond, center)],
        fill=gold_soft,
    )

    # Small nodes on the cardinal axes.
    node = max(2, round(size * 0.007))
    for angle in (0, math.pi / 2, math.pi, 3 * math.pi / 2):
        x = center + math.cos(angle) * outer * 1.06
        y = center + math.sin(angle) * outer * 1.06
        draw.ellipse([x - node, y - node, x + node, y + node], fill=(213, 179, 107, 170))

    return image


base = make_icon(1024)
base.save(ICONS / "icon-1024.png")
for size in (512, 384, 192, 180):
    base.resize((size, size), Image.LANCZOS).save(ICONS / f"icon-{size}.png")
    if size == 180:
        base.resize((size, size), Image.LANCZOS).save(ICONS / "apple-touch-icon.png")
base.resize((512, 512), Image.LANCZOS).save(ICONS / "maskable-512.png")

# Preview image for the repo.
preview = Image.new("RGB", (720, 360), (8, 12, 18))
pd = ImageDraw.Draw(preview)
pd.text((28, 24), "Намазы · Иваново", fill=(213, 179, 107))
for i, size in enumerate((192, 128, 96)):
    icon = base.resize((size, size), Image.LANCZOS)
    preview.paste(icon, (40 + i * 210, 90))
    pd.text((40 + i * 210, 90 + size + 12), f"{size} px", fill=(150, 167, 182))
preview.save(ICONS / "icon-preview.png")

print("icons written to", ICONS)
