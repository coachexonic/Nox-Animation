const {chromium}=require('playwright');const fs=require('fs');const {cover,profile}=require(process.cwd()+'/art.js');
const SUB='ANIMATED SHORT STORIES';
const jobs=[['profile',1000,1000,profile(1000)],['fb_cover',1640,624,cover(1640,624,220,140,1200,344,SUB)],['yt_banner',2560,1440,cover(2560,1440,507,508,1546,423,SUB)]];
(async()=>{const b=await chromium.launch();for(const [n,w,h,svg] of jobs){fs.writeFileSync(n+'.svg',svg);
const p=await b.newPage({viewport:{width:w,height:h}});fs.writeFileSync(n+'.html',`<html><head><style>@font-face{font-family:AB;src:url(font.woff2)}body{margin:0}</style></head><body>${svg}</body></html>`);await p.goto('file://'+process.cwd()+'/'+n+'.html');
await p.evaluate(()=>document.fonts.load('80px AB'));await p.waitForTimeout(400);await p.screenshot({path:n+'.png'});}await b.close();})();
