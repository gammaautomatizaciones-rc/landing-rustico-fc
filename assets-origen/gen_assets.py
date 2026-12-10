# Genera img/logo.png, favicons y og.png. Usa ../logo.png si existe; si no, monograma provisorio RFC.
import os
from PIL import Image, ImageDraw, ImageFont, ImageChops
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I=os.path.join(R,"img"); src=os.path.join(R,"logo.png")
if os.path.exists(src):
    im=Image.open(src).convert("RGBA"); real=True
    bg=im.getpixel((0,0))
    if bg[3]==255 and sum(bg[:3])>600:  # fondo blanco/claro opaco -> transparente
        px=im.load()
        for y in range(im.height):
            for x in range(im.width):
                r,g,b,a=px[x,y]
                if r>235 and g>235 and b>235: px[x,y]=(255,255,255,0)
    bb=im.getchannel("A").getbbox()
    if bb: im=im.crop(bb)
else:
    real=False
    im=Image.new("RGBA",(600,600),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.ellipse((10,10,590,590),fill="#fff"); d.ellipse((30,30,570,570),fill="#c8102e"); d.ellipse((60,60,540,540),fill="#111")
    f=ImageFont.truetype("arialbd.ttf",190); d.text((300,305),"RFC",font=f,fill="#fff",anchor="mm")
w=max(im.size); sq=Image.new("RGBA",(w,w),(0,0,0,0)); sq.paste(im,((w-im.width)//2,(w-im.height)//2)); im=sq
im.resize((600,600),Image.LANCZOS).save(os.path.join(I,"logo.png"))
for s in (32,180): im.resize((s,s),Image.LANCZOS).save(os.path.join(I,f"favicon-{s}.png"))
og=Image.new("RGB",(1200,630),"#0d0d0d"); d=ImageDraw.Draw(og)
d.rectangle((0,0,1200,12),fill="#c8102e"); d.rectangle((0,618,1200,630),fill="#c8102e")
lg=im.resize((420,420),Image.LANCZOS); og.paste(lg,(90,105),lg)
t=ImageFont.truetype("arialbd.ttf",84); s=ImageFont.truetype("arial.ttf",38)
d.text((570,260),"RÚSTICO FC",font=t,fill="#fff"); d.rectangle((572,370,640,375),fill="#e0b030")
d.text((570,405),"16 amigos, una camiseta",font=s,fill="#a8a8a8")
og.save(os.path.join(I,"og.png")); print("real" if real else "provisorio")
