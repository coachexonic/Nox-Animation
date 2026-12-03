CSS="""@font-face{font-family:AB;src:url(font.woff2)} *{margin:0;padding:0}
body{width:%dpx;height:%dpx;overflow:hidden;position:relative;font-family:AB;background:url(%s) 0 0/100%% 100%%}
.t{position:absolute;text-align:center;color:#fff;-webkit-text-stroke:var(--s) #000;paint-order:stroke fill;text-shadow:0 0 var(--g) rgba(120,90,230,.9),0 var(--d) 0 rgba(0,0,0,.6)}
.sub{position:absolute;text-align:center;color:#fff;letter-spacing:.1em;-webkit-text-stroke:var(--s2) #000;paint-order:stroke fill}"""
def page(w,h,bg,cx,cy,size,name):
    s=size/110
    body=f"<div class=t style='left:{cx-600}px;width:1200px;--s:{14*s}px;--g:{26*s}px;--d:{5*s}px;top:{cy-size*0.62}px;font-size:{size}px'>MiCu_J</div><div class=sub style='left:{cx-600}px;width:1200px;--s2:{6*s}px;top:{cy+size*0.5}px;font-size:{size*0.24}px'>ANIMATED SHORT STORIES</div>"
    open(name,'w').write(f"<html><head><style>{CSS%(w,h,bg)}</style></head><body>{body}</body></html>")
page(1640,624,'fb_bg.png',1000,150,104,'fb_cover.html')
page(2560,1440,'yt_bg.png',1280,640,118,'yt_banner.html')
