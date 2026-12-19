'use strict';
ND.Traffic=class{
 constructor(){this.items=Array.from({length:90},()=>({active:false}));this.reset()}
 reset(){this.items.forEach(o=>o.active=false);this.wait=1.4;this.safeLane=0;this.wave=0}
 spawn(kind,x,z,speed=0){const o=this.items.find(a=>!a.active);if(!o)return;Object.assign(o,{active:true,kind,x,z,prev:z,speed,passed:false,hit:false,closest:Infinity,color:['#e34883','#d79c45','#6988b5','#a9b3c8'][Math.floor(Math.random()*4)],phase:Math.random()*6.28});return o}
 update(g,dt){const p=g.p;this.wait-=dt;
  if(this.wait<=0&&p.speed>30){
   const z=1450,difficulty=Math.min(1,g.elapsed/180),gap=this.items.some(o=>o.active&&o.kind!=='coin'&&o.z>z-380);
   if(!gap){
    const prev=this.safeLane;this.safeLane=this.wave===0?0:ND.clamp(prev+(Math.random()<.5?-1:1),-1,1);
    const lanes=[-1,0,1].filter(v=>v!==this.safeLane);if(Math.random()<.5)lanes.reverse();
    const kind=this.wave>1&&Math.random()<.16+difficulty*.08?'barrier':'car';
    this.spawn(kind,lanes[0]*.58,z,kind==='car'?60+Math.random()*35:0);
    if(this.wave>3&&Math.random()<.12+difficulty*.40)this.spawn('car',lanes[1]*.58,z+35,kind==='barrier'?0:75);
    for(let j=0;j<5;j++)this.spawn('coin',this.safeLane*.58,z-160-j*75,0);
    this.wave++;
   }
   this.wait=Math.max(1.25,2.65-difficulty*1.2-(g.mode==='drift'?.10:0));
  }
  for(const o of this.items){if(!o.active)continue; o.prev=o.z;o.z-=(p.speed-o.speed)*dt*1.8;
   if(o.z< -100||o.z>2250){o.active=false;continue}
   const dx=Math.abs(o.x-p.x);
   if(o.kind==='coin'){if(o.z<=40&&o.prev>=-30&&dx<.20){o.active=false;g.coins++;g.score+=75*g.combo;ND.audio.fx('coin');g.particles.burst(p.x,5,'#ffd700',7)}continue}
   const width=o.kind==='barrier'?.24:.25;
   if(o.z<=42&&o.prev>=-28){o.closest=Math.min(o.closest,dx);if(dx<width){if(!o.hit&&p.inv<=0){o.hit=true;g.crash(o.kind==='barrier'?30:24)}else o.hit=true}}
   if(!o.passed&&o.prev>=-28&&o.z< -28){o.passed=true;if(!o.hit&&o.closest>=width&&o.closest<.46&&p.speed>80&&p.inv<=0)g.nearMiss()}
  }
 }
};
