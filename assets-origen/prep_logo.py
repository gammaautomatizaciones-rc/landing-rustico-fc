# Prepara logo.png desde logo-original.jpeg: quita el corazon (aro rotado desde otro angulo, banda de texto en blanco, "F." redibujada) y recorta circulo transparente.
import cv2, numpy as np, math
from PIL import Image, ImageDraw, ImageFont
im=cv2.imread("logo-original.jpeg"); C=(375,509); D=(365,425)  # C = centro del escudo, D = centro del disco negro
Y,X=np.mgrid[0:im.shape[0],0:im.shape[1]]; r=np.hypot(X-C[0],Y-C[1])
m=np.zeros(im.shape[:2],np.uint8); cv2.circle(m,(585,692),66,255,-1)
rot=cv2.warpAffine(im,cv2.getRotationMatrix2D(C,90,1),(im.shape[1],im.shape[0]),flags=cv2.INTER_CUBIC)
rot[(r>=198)&(r<=244)]=255  # banda del texto: blanco
mw=np.zeros_like(m); cv2.circle(mw,(585,692),96,255,-1); th=np.degrees(np.arctan2(Y-C[1],X-C[0])); mw[(th<29)|(th>54)]=0  # mascara mas grande solo para la banda de texto (borra restos de la F)
mk=cv2.GaussianBlur(m,(7,7),0)[:,:,None]/255.0
mb=((mw>0)&(r>=198)&(r<=244))[:,:,None]; mk=np.maximum(mk,mb.astype(float))
out=(im*(1-mk)+rot*mk).astype(np.uint8)
pil=Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGR2RGB)); ft=ImageFont.truetype("ariblk.ttf",62)
def pone(txt,ang,rm=219):
    g=Image.new("L",(90,90),0); ImageDraw.Draw(g).text((45,45),txt,font=ft,fill=255,anchor="mm")
    g=g.rotate(90-ang,resample=Image.BICUBIC)
    x=int(C[0]+rm*math.cos(math.radians(ang)))-45; y=int(C[1]+rm*math.sin(math.radians(ang)))-45
    pil.paste((8,8,8),(x,y),g)
pone("F",42)
d=ImageDraw.Draw(pil); px=C[0]+244*math.cos(math.radians(32.5)); py=C[1]+244*math.sin(math.radians(32.5)); d.ellipse((px-4,py-4,px+4,py+4),fill=(8,8,8))
out=cv2.cvtColor(np.array(pil),cv2.COLOR_RGB2BGR)
a=np.zeros(im.shape[:2],np.uint8); cv2.circle(a,D,343,255,-1)
rgba=cv2.cvtColor(out,cv2.COLOR_BGR2BGRA); rgba[:,:,3]=cv2.GaussianBlur(a,(3,3),0)
cv2.imwrite("logo.png",rgba[82:768,22:708])



