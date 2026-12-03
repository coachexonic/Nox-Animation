from PIL import Image
import numpy as np
BG=np.array([8,6,20],float)
kid=Image.open('kid.png').convert('RGB').crop((0,0,1080,1560)); sh=Image.open('shadow.png').convert('RGB').crop((0,0,1080,1560))
def feather(w,h,f):
    fx=max(1,int(w*f)); fy=max(1,int(h*f)); x=np.minimum(np.arange(w),np.arange(w)[::-1])/fx; y=np.minimum(np.arange(h),np.arange(h)[::-1])/fy
    a=np.outer(np.clip(y,0,1),np.clip(x,0,1)); return a*a*(3-2*a)
def put(a,src,cx_src,cy_src,scale,cx,cy,clip):
    s=np.asarray(src.resize((int(src.width*scale),int(src.height*scale)),Image.LANCZOS),float); h,w=s.shape[:2]
    m=feather(w,h,0.14); ox=int(cx-cx_src*scale); oy=int(cy-cy_src*scale)
    x0,x1=max(ox,clip[0]),min(ox+w,clip[1]); y0,y1=max(oy,0),min(oy+h,a.shape[0])
    ss=s[y0-oy:y1-oy,x0-ox:x1-ox]; mm=m[y0-oy:y1-oy,x0-ox:x1-ox,None]
    a[y0:y1,x0:x1]=a[y0:y1,x0:x1]*(1-mm)+ss*mm
def cover(W,H,band,scale,kx,sx,out):
    a=np.ones((H,W,3))*BG; cy=H/2
    put(a,kid,560,520,scale,W*kx,cy+band*0.1,(0,W//2+80))
    put(a,sh,600,860,scale,W*sx,cy+band*0.04,(W//2-80,W))
    x=np.linspace(0,1,W); m=np.clip(1-np.abs(x-0.5)/0.17,0,1); m=m*m*(3-2*m)*0.9
    a=a*(1-m)[None,:,None]+BG*m[None,:,None]
    Image.fromarray(a.clip(0,255).astype('uint8')).save(out)
cover(1640,624,624,0.72,0.17,0.81,'fb_cover_bg.png')
cover(2560,1440,423,0.64,0.28,0.72,'yt_banner_bg.png')
