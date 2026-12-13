"""Clean, fictional receipt photos for the Play screenshots (no real people, cards or shops)."""
import random
import sys
from datetime import date
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
F = "C:/Windows/Fonts/consola.ttf"
FB = "C:/Windows/Fonts/consolab.ttf"


def receipt(name, shop, addr, items, when, time, seed, angle):
    random.seed(seed)
    w = 760
    font = ImageFont.truetype(F, 34)
    big = ImageFont.truetype(FB, 64)
    bold = ImageFont.truetype(FB, 40)
    lines = []
    lines.append(("big", shop))
    for a in addr:
        lines.append(("c", a))
    lines.append(("gap", ""))
    total = 0.0
    for n, p in items:
        total += p
        lines.append(("row", (n, f"{p:.2f}")))
    lines.append(("rule", ""))
    lines.append(("bold", ("TOTAL EUR", f"{total:.2f}")))
    lines.append(("gap", ""))
    lines.append(("row", ("Card", f"{total:.2f}")))
    lines.append(("row", ("VAT 20 %", f"{total / 6:.2f}")))
    lines.append(("gap", ""))
    lines.append(("c", f"{when.strftime('%d.%m.%Y')}  {time}"))
    lines.append(("c", "Thank you!"))
    h = 140 + sum(90 if k == "big" else 30 if k == "gap" else 26 if k == "rule" else 50 for k, _ in lines) + 80
    paper = Image.new("RGB", (w, h), (250, 249, 245))
    d = ImageDraw.Draw(paper)
    y = 90
    for kind, val in lines:
        if kind == "big":
            tw = d.textlength(val, font=big)
            d.text(((w - tw) / 2, y), val, font=big, fill=(25, 25, 25)); y += 90
        elif kind == "c":
            tw = d.textlength(val, font=font)
            d.text(((w - tw) / 2, y), val, font=font, fill=(40, 40, 40)); y += 50
        elif kind == "gap":
            y += 30
        elif kind == "rule":
            d.line((50, y + 10, w - 50, y + 10), fill=(60, 60, 60), width=2); y += 26
        else:
            f = bold if kind == "bold" else font
            n, p = val
            d.text((50, y), n, font=f, fill=(30, 30, 30))
            pw = d.textlength(p, font=f)
            d.text((w - 50 - pw, y), p, font=f, fill=(30, 30, 30)); y += 50
    # subtle paper grain
    px = paper.load()
    for _ in range(w * h // 18):
        x, yy = random.randrange(w), random.randrange(h)
        r, g, b = px[x, yy]
        k = random.randint(-10, 4)
        px[x, yy] = (r + k, g + k, b + k)
    paper = paper.filter(ImageFilter.GaussianBlur(0.6))
    # place on a soft table background
    W, H = 1200, max(1600, h + 360)
    bg = Image.new("RGB", (W, H), (196, 178, 152))
    noise = Image.effect_noise((W, H), 9).convert("RGB")
    bg = Image.blend(bg, noise, 0.06)
    rot = paper.rotate(angle, expand=True, fillcolor=(0, 0, 0), resample=Image.BICUBIC)
    mask = paper.convert("L").point(lambda _: 255).rotate(angle, expand=True, fillcolor=0)
    shadow = Image.new("RGB", rot.size, (90, 75, 60))
    sx, sy = (W - rot.width) // 2, (H - rot.height) // 2
    bg.paste(shadow, (sx + 14, sy + 18), mask.filter(ImageFilter.GaussianBlur(14)))
    bg.paste(rot, (sx, sy), mask)
    bg.save(OUT / name, quality=90)



today = date.today()
items=[("Avocado 2 pcs",2.98),("Sourdough bread",3.49),("Greek yogurt 500 g",2.79),("Cherry tomatoes",2.49),
       ("Free-range eggs 10",3.29),("Orange juice 1 l",2.85),("Coffee beans 250 g",5.99),("Mineral water",1.43)]
assert round(sum(p for _,p in items),2)==25.31
receipt("greenleaf.jpg","GREENLEAF",["Market Street 18","Fresh food & drinks"],items,today,"09:41",7,1.1)
print("ok")
