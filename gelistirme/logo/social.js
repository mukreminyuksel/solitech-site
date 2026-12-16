const {chromium}=require('playwright');const fs=require('fs');
const D=JSON.parse(fs.readFileSync('dark.json'));
const bg=`background:#07070c;background-image:radial-gradient(60% 80% at 85% 15%,rgba(124,58,237,.35),transparent 60%),radial-gradient(50% 70% at 10% 95%,rgba(34,211,238,.22),transparent 60%)`;
const ikon=fs.readFileSync('marka/svg/solitech-ikon-renkli.svg','utf8');
const page=(body)=>`<html><body style="margin:0;width:100vw;height:100vh;${bg};display:flex;align-items:center;justify-content:center;font-family:'Inter Display'">${body}</body></html>`;
const fit=(s,w)=>s.replace(/width="[\d.]+" height="[\d.]+"/,`width="${w}"`);
const jobs=[
 ['og-1200x630',1200,630,fit(D['yatay'],900)],
 ['linkedin-kapak-1584x396',1584,396,`<div style="margin-left:auto;margin-right:110px">${fit(D['yatay'],860)}</div>`],
 ['x-twitter-kapak-1500x500',1500,500,fit(D['yatay'],960)],
 ['youtube-kapak-2560x1440',2560,1440,fit(D['yatay'],1400)],
 ['instagram-gonderi-1080x1080',1080,1080,fit(D['dikey'],720)],
 ['instagram-hikaye-1080x1920',1080,1920,fit(D['dikey'],760)],
 ['profil-foto-800x800',800,800,fit(ikon,560)],
 ['e-posta-imza-600x160',600,160,fit(D['yatay'],480)],
];
(async()=>{const b=await chromium.launch();for(const [n,w,h,body] of jobs){const p=await b.newPage({viewport:{width:w,height:h}});
await p.setContent(page(body));await p.waitForTimeout(150);await p.screenshot({path:`marka/sosyal/solitech-${n}.png`});await p.close();}
// brand sheet
const L=JSON.parse(fs.readFileSync('light.json'));
const sheet=`<html><body style="margin:0;width:2400px;font-family:'Inter';background:#eef0f5;color:#0b0b12">
<div style="padding:70px 80px 30px"><div style="font:700 54px 'Inter Display'">solitech · marka kılavuzu</div><div style="font-size:24px;color:#5b6175;margin-top:8px">Solutions for Information Technologies</div></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:30px;padding:0 80px">
<div style="${bg};border-radius:28px;height:420px;display:flex;align-items:center;justify-content:center">${fit(D['yatay'],880)}</div>
<div style="background:#fff;border-radius:28px;height:420px;display:flex;align-items:center;justify-content:center">${fit(L['yatay'],880)}</div>
<div style="${bg};border-radius:28px;height:520px;display:flex;align-items:center;justify-content:center">${fit(D['dikey'],460)}</div>
<div style="background:#fff;border-radius:28px;height:520px;display:flex;align-items:center;justify-content:center;gap:40px;align-items:flex-end;padding-bottom:150px">${[256,128,64,32,16].map(s=>fit(ikon,s)).join('')}</div>
</div>
<div style="display:flex;gap:24px;padding:40px 80px 80px">${[['#8A2CF0','Mor'],['#4E5EF4','İndigo'],['#3D8BEE','Mavi'],['#2FD6DF','Camgöbeği'],['#07070C','Gece'],['#FFFFFF','Beyaz']].map(([c,n])=>`<div style="flex:1;background:#fff;border-radius:20px;overflow:hidden"><div style="height:150px;background:${c};border-bottom:1px solid #e3e6ee"></div><div style="padding:16px 20px;font:600 22px Inter">${n}<div style="font:500 18px 'JetBrains Mono';color:#5b6175;margin-top:4px">${c}</div></div></div>`).join('')}
<div style="flex:1.6;background:#fff;border-radius:20px;padding:24px"><div style="font:800 64px 'Inter Display';letter-spacing:-.01em">Aa</div><div style="font:600 22px Inter;margin-top:6px">Inter Display ExtraBold</div><div style="font-size:18px;color:#5b6175">Logo yazısı · alt yazı: Inter Display Medium</div><div style="font-size:18px;color:#5b6175">Ücretsiz lisans (SIL OFL)</div></div></div></body></html>`;
const p=await b.newPage({viewport:{width:2400,height:1000}});await p.setContent(sheet);await p.waitForTimeout(200);await p.screenshot({path:'marka/solitech-marka-kilavuzu.png',fullPage:true});
await b.close();})();
