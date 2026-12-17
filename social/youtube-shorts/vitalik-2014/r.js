const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1180}});
await p.goto('file:///home/user/anim/anim.html');await p.evaluate(()=>document.fonts.ready);
const fs=require('fs');
for(const [fn,dur,dir] of [['hook',5.4,'hook'],['end',3.6,'end']]){fs.mkdirSync(dir,{recursive:true});
 for(let i=0;i<Math.round(dur*30);i++){await p.evaluate(([f,t])=>window[f](t),[fn,i/30]);
  await p.screenshot({path:`${dir}/f${String(i).padStart(4,'0')}.png`,omitBackground:true});}}
await b.close();})();
