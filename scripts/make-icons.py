# Generates PWA PNG icons (dark blue / gold eye + V motif). Run before build.
from PIL import Image, ImageDraw
import math, os
os.makedirs('public/icons', exist_ok=True)
def icon(size, maskable=False):
    S = size * 4
    img = Image.new('RGB', (S, S), (10, 31, 68)); d = ImageDraw.Draw(img)
    for i in range(60):
        r = S * 0.62 - i * S * 0.008
        c = (10 + int(i * 0.35), 31 + int(i * 0.5), 68 + int(i * 0.9))
        d.ellipse([S/2-r, S/2-r, S/2+r, S/2+r], fill=c)
    cx, cy = S/2, S/2
    w = S * (0.34 if not maskable else 0.30); h = w * 0.52
    gold = (212, 175, 55); white = (255, 255, 255)
    pts = []
    for t in range(0, 181):
        a = math.radians(t); pts.append((cx - w*math.cos(a), cy - h*math.sin(a)))
    for t in range(180, -1, -1):
        a = math.radians(t); pts.append((cx - w*math.cos(a), cy + h*math.sin(a)))
    d.line(pts + [pts[0]], fill=gold, width=int(S*0.022), joint='curve')
    r = S * 0.115
    d.ellipse([cx-r, cy-r, cx+r, cy+r], outline=gold, width=int(S*0.02))
    r2 = S * 0.052
    d.ellipse([cx-r2, cy-r2, cx+r2, cy+r2], fill=gold)
    vw = S * 0.16; vy = cy - h - S * 0.16
    d.line([(cx-vw, vy), (cx, vy + S*0.13), (cx+vw, vy)], fill=white, width=int(S*0.028), joint='curve')
    sx, sy = cx + vw + S*0.05, vy - S*0.02; sr = S * 0.035
    d.polygon([(sx, sy-sr), (sx+sr*0.28, sy-sr*0.28), (sx+sr, sy), (sx+sr*0.28, sy+sr*0.28), (sx, sy+sr), (sx-sr*0.28, sy+sr*0.28), (sx-sr, sy), (sx-sr*0.28, sy-sr*0.28)], fill=gold)
    return img.resize((size, size), Image.LANCZOS)
icon(192).save('public/icons/icon-192.png')
icon(512).save('public/icons/icon-512.png')
icon(512, True).save('public/icons/maskable-512.png')
icon(180).save('public/icons/apple-touch-icon.png')
print('icons generated')
