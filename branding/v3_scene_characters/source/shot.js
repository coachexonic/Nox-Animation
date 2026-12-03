const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for (const [f,w,h] of [['fb_cover',1640,624],['yt_banner',2560,1440]]){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file://'+process.cwd()+'/'+f+'.html');await p.evaluate(()=>document.fonts.load('80px AB'));await p.waitForTimeout(300);await p.screenshot({path:f+'.png'});}
await b.close();})();
