CSS="""@font-face{font-family:AB;src:url(font.woff2)} *{margin:0;padding:0}
body{width:%dpx;height:%dpx;overflow:hidden;position:relative;font-family:AB;background:url(%s) 0 0/100%% 100%%}
.t{position:absolute;left:0;right:0;text-align:center;color:#fff;-webkit-text-stroke:var(--s) #000;paint-order:stroke fill;text-shadow:0 0 var(--g) rgba(120,90,230,.8),0 var(--d) 0 rgba(0,0,0,.6)}
.sub{position:absolute;left:0;right:0;text-align:center;color:#d8d0ff;letter-spacing:.1em;text-shadow:0 2px 6px #000}"""
def cover(w,h,cy,bh,bg,name):
    s=bh/330
    body=f"<div class=t style='--s:{15*s}px;--g:{30*s}px;--d:{5*s}px;top:{cy-bh*0.36}px;font-size:{118*s}px'>MiCu_J</div><div class=sub style='top:{cy+bh*0.17}px;font-size:{26*s}px'>ANIMATED SHORT STORIES</div>"
    open(name,'w').write(f"<html><head><style>{CSS%(w,h,bg)}</style></head><body>{body}</body></html>")
cover(1640,624,312,330,'fb_cover_bg.png','fb_cover.html')
cover(2560,1440,720,423,'yt_banner_bg.png','yt_banner.html')
n=1000
pass
