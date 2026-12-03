// MiCu_J brand art: original flat poster illustrations (no video frames). draw(kind) builds an SVG.
const INK='#140e1e';
function stars(w,h,n,seed){let s=seed,r=()=>((s=(s*9301+49297)%233280)/233280),o='';for(let i=0;i<n;i++){const x=r()*w,y=r()*h,z=r()*2.2+0.6;o+=`<circle cx="${x}" cy="${y}" r="${z}" fill="#fff" opacity="${0.25+r()*0.6}"/>`}return o}
function junjun(x,y,k,look=1){ // bust: head r=100, shoulders below. look=+1 eyes right, -1 left
 const e=look*6;
 return `<g transform="translate(${x},${y}) scale(${k})">
 <clipPath id="hc${x|0}"><circle r="100"/></clipPath>
 <path d="M-95 95 Q-100 150 -110 260 L-110 900 L110 900 L110 260 Q100 150 95 95 Q0 70 -95 95Z" fill="#3f8a86" stroke="${INK}" stroke-width="9"/>
 <g clip-path="url(#sc${x|0})">${[120,155,190,225,260,295,330,365,400,435,470].map(v=>`<rect x="-120" y="${v}" width="240" height="14" fill="#7fc4bc"/>`).join('')}</g>
 <clipPath id="sc${x|0}"><path d="M-95 95 Q-100 150 -110 260 L-110 900 L110 900 L110 260 Q100 150 95 95 Q0 70 -95 95Z"/></clipPath>
 <circle r="100" fill="#fbf1ea" stroke="${INK}" stroke-width="9"/>
 <g clip-path="url(#hc${x|0})"><path d="M-110 30 L-110 -120 L120 -120 L120 -30 Q70 -45 45 -20 Q30 -48 0 -30 Q-30 -10 -55 -5 Q-80 0 -110 30Z" fill="#4a2a1a"/>
 <path d="M-70 -70 Q-10 -98 50 -80" stroke="#6b4330" stroke-width="7" fill="none" stroke-linecap="round"/></g>
 <path d="M-110 30 Q-80 0 -55 -5 Q-30 -10 0 -30 Q30 -48 45 -20 Q70 -45 120 -30" stroke="${INK}" stroke-width="8" fill="none" stroke-linejoin="round"/>
 <circle r="100" fill="none" stroke="${INK}" stroke-width="9"/>
 <circle cx="-62" cy="22" r="17" fill="#f4d9c8" stroke="${INK}" stroke-width="7"/><path d="M-66 14 Q-56 22 -66 30" stroke="${INK}" stroke-width="4" fill="none"/>
 <path d="M-12 -14 Q8 -30 30 -18" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>
 <path d="M48 -10 Q68 -22 86 -8" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>
 <circle cx="12" cy="18" r="22" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="${12+e}" cy="20" r="8" fill="${INK}"/>
 <circle cx="66" cy="28" r="20" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="${66+e}" cy="30" r="7.5" fill="${INK}"/>
 <rect x="16" y="58" width="52" height="24" rx="9" fill="#fff" stroke="${INK}" stroke-width="7"/>
 ${[29,42,55].map(v=>`<line x1="${v}" y1="60" x2="${v}" y2="80" stroke="${INK}" stroke-width="4"/>`).join('')}<line x1="18" y1="70" x2="66" y2="70" stroke="${INK}" stroke-width="3.5"/>
 <path d="M94 -12 Q104 6 94 16 Q84 6 94 -12Z" fill="#5fb3ff" stroke="${INK}" stroke-width="5"/>
 </g>`}
function shadow(x,y,k,flip=1){ // floating faceless figure reaching toward -x*flip
 return `<g transform="translate(${x},${y}) scale(${k*flip},${k})" filter="url(#rim)">
 <path d="M-30 -10 Q-130 -40 -230 -10 Q-270 0 -300 -25 M-300 -25 L-345 -45 M-300 -25 L-350 -15 M-300 -25 L-338 12" stroke="#120b22" stroke-width="22" fill="none" stroke-linecap="round"/>
 <path d="M-20 40 Q-120 70 -210 60 Q-250 58 -275 40 M-275 40 L-320 30 M-275 40 L-322 58 M-275 40 L-305 80" stroke="#120b22" stroke-width="20" fill="none" stroke-linecap="round"/>
 <path d="M0 -190 C60 -190 80 -140 70 -105 C120 -95 140 -60 135 0 C130 80 110 130 100 170 L95 250 L70 185 L55 270 L30 190 L5 285 L-15 190 L-45 265 L-55 175 C-75 130 -95 70 -95 0 C-100 -60 -70 -95 -60 -105 C-75 -140 -55 -190 0 -190Z" fill="#120b22"/>
 </g>`}
function moon(x,y,r){return `<circle cx="${x}" cy="${y}" r="${r*2.2}" fill="url(#mg)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f4eed2"/><circle cx="${x-r*.3}" cy="${y-r*.2}" r="${r*.18}" fill="#e2dab8"/><circle cx="${x+r*.35}" cy="${y+r*.25}" r="${r*.12}" fill="#e2dab8"/>`}
function sw(x,y,k,on){return `<g transform="translate(${x},${y}) scale(${k})"><rect x="-38" y="-60" width="76" height="120" rx="12" fill="#efe6d4" stroke="${INK}" stroke-width="7"/><rect x="-14" y="${on?-34:4}" width="28" height="30" rx="6" fill="#fff" stroke="${INK}" stroke-width="6"/></g>`}
const DEFS=`<defs><radialGradient id="mg"><stop offset="0" stop-color="#fff6c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx="0.2" cy="0.55" r="0.6"><stop offset="0" stop-color="#ffcf6e" stop-opacity=".9"/><stop offset=".45" stop-color="#e07a3c" stop-opacity=".35"/><stop offset="1" stop-color="#e07a3c" stop-opacity="0"/></radialGradient>
<linearGradient id="sky" x1="0" x2="1"><stop offset="0" stop-color="#2b1d4a"/><stop offset=".5" stop-color="#14102e"/><stop offset="1" stop-color="#090718"/></linearGradient>
<filter id="rim" x="-50%" y="-50%" width="200%" height="200%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#8a6cff"/><feComposite in2="d" operator="in" result="r"/><feGaussianBlur in="r" stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="r"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glow"><feGaussianBlur stdDeviation="8"/></filter></defs>`;
function title(x,y,size,sub){return `<g font-family="AB" text-anchor="middle"><text x="${x}" y="${y}" font-size="${size}" fill="#8a6cff" filter="url(#glow)" opacity=".8">MiCu_J</text>
<text x="${x}" y="${y}" font-size="${size}" fill="#fff" stroke="${INK}" stroke-width="${size*.12}" paint-order="stroke" >MiCu_J</text>
${sub?`<text x="${x}" y="${y+size*.62}" font-size="${size*.24}" fill="#d9d0ff" letter-spacing="${size*.03}">${sub}</text>`:''}</g>`}
function cover(W,H,bx,by,bw,bh,sub){ // band = important area
 const s=bh/330, cx=bx+bw/2, cy=by+bh/2;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(W,H,W/6,7)}
 <rect width="${W}" height="${H}" fill="url(#lamp)"/>${moon(bx+bw*0.68,by+bh*0.12,40*s)}
 
 ${sw(bx+bw*0.03,cy-bh*0.02,0.9*s,true)}
 ${junjun(bx+bw*0.17,cy-bh*0.06,1.12*s,1)}
 ${shadow(bx+bw*0.92,cy+bh*0.04,0.56*s,1)}
 ${title(cx+bw*0.015,cy+bh*0.04,112*s,sub)}</svg>`}
function profile(n){const c=n/2;return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}">${DEFS}
 <rect width="${n}" height="${n}" fill="#0d0a22"/><path d="M0 0 L${n*0.62} 0 L${n*0.38} ${n} L0 ${n}Z" fill="#f2b45a"/><path d="M0 0 L${n*0.62} 0 L${n*0.38} ${n} L0 ${n}Z" fill="url(#lamp)" opacity=".6"/>
 ${stars(n,n,40,3).replace(/<circle cx="(\d+)/g,(m,a)=>+a<n*0.55?'<circle opacity="0" cx="'+a:m)}
 ${shadow(n*0.93,n*0.72,0.8*n/1000,1)}
 ${junjun(c-n*0.02,c-n*0.06,2.6*n/1000,1)}</svg>`}
module.exports={cover,profile};
