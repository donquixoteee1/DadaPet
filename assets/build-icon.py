"""Compose the captured character portrait into macOS and Windows launcher icons."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

root = Path(__file__).resolve().parents[1]
source = Image.open(root / 'artifacts/icon-character.png').convert('RGBA')
source = source.crop(source.getbbox())
source.thumbnail((850, 900), Image.Resampling.LANCZOS)
N = 1024

# A warm paper tile and stepped ambient shading suit the hand-drawn cel render.
y, x = np.mgrid[0:N, 0:N]
glow = np.clip(1 - np.hypot((x-270)/980, (y-190)/1120), 0, 1)
background = np.zeros((N, N, 4), dtype=np.uint8)
background[..., 0] = (221 + 27*glow).astype('uint8')
background[..., 1] = (201 + 27*glow).astype('uint8')
background[..., 2] = (205 + 27*glow).astype('uint8')
background[..., 3] = 255
base = Image.fromarray(background)
round_mask = Image.new('L', (N,N)); md = ImageDraw.Draw(round_mask)
md.rounded_rectangle((26, 24, 998, 998), radius=220, fill=255)
base.putalpha(round_mask)

# Light outline and soft cast shadow make the actual 3D mesh legible at small sizes.
line = Image.new('RGBA', (N,N)); ld = ImageDraw.Draw(line)
ld.rounded_rectangle((34, 32, 990, 990), radius=212, outline=(255,247,242,145), width=10)
base = Image.alpha_composite(base, line)
px = (N-source.width)//2
py = 56
alpha = Image.new('L',(N,N)); alpha.paste(source.getchannel('A'),(px,py))
shadow = Image.new('RGBA',(N,N),(64,35,48,0))
shadow.putalpha(alpha.filter(ImageFilter.GaussianBlur(28)).point(lambda p: int(p*.34)))
shifted = Image.new('RGBA',(N,N)); shifted.paste(shadow,(18,25))
base = Image.alpha_composite(base, shifted)
base.alpha_composite(source,(px,py))

# Two tiny drawn glints add warmth without adding a face the character does not have.
marks = Image.new('RGBA',(N,N)); d=ImageDraw.Draw(marks)
for cx,cy,scale in [(160,194,1.0),(832,772,.72)]:
    r=int(22*scale); col=(255,249,239,220)
    d.line((cx,cy-r,cx,cy+r),fill=col,width=max(4,int(7*scale)))
    d.line((cx-r,cy,cx+r,cy),fill=col,width=max(4,int(7*scale)))
    d.ellipse((cx-4,cy-4,cx+4,cy+4),fill=col)
base = Image.alpha_composite(base,marks)

out = root/'win/icons'; out.mkdir(exist_ok=True)
icon = base.resize((512,512),Image.Resampling.LANCZOS)
icon.save(out/'icon.png')
icon.save(out/'icon.ico',sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
base.resize((64,64),Image.Resampling.LANCZOS).save(out/'tray.png')
iconset = root/'build/DadaPet.iconset';iconset.mkdir(parents=True,exist_ok=True)
for n in (16,32,128,256,512):
    base.resize((n,n),Image.Resampling.LANCZOS).save(iconset/f'icon_{n}x{n}.png')
    if n<=256:
        base.resize((n*2,n*2),Image.Resampling.LANCZOS).save(iconset/f'icon_{n}x{n}@2x.png')
