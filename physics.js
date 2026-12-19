'use strict';
ND.clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
ND.lerp=(a,b,t)=>a+(b-a)*t;
ND.curve=d=>.58*Math.sin(d/650)+.24*Math.sin(d/293+1.2);
ND.missionSpec=n=>({target:Math.round(650+(n-1)*270+Math.pow(n-1,1.45)*32),time:46+Math.floor((n-1)/4)*4,combo:1.4+Math.floor((n-1)/4)*.45});
ND.physics=function(p,input,dt,curve){
 const c=p.car,u=p.custom.upgrade,gas=!!input.gas,brake=!!input.brake,steer=Number(!!input.right)-Number(!!input.left),max=c[2]+u*9,capacity=c[6]+u*10;
 const driftIntent=!!input.drift && p.speed>68 && !brake && (steer!==0||Math.abs(p.slip)>.25);
 const edgeOut=Math.abs(p.x)>.82 && steer*p.x>0;
 if(!input.nitro)p.boostLock=false;
 if(p.nitro<=.1)p.boostLock=true;
 p.boost=!!input.nitro&&!p.boostLock&&p.nitro>0&&p.speed>28&&!brake;
 const limit=max+(p.boost?65:0), drag=p.speed>limit?Math.min(54,(p.speed-limit)*1.9):0;
 const drive=brake?-90:gas?(c[3]+u*3)*Math.max(.18,1-.68*p.speed/max):-14;
 const previous=p.speed;
 p.speed=ND.clamp(p.speed+(drive+(p.boost?76:0)-(driftIntent?7:0)-drag)*dt,0,p.boost?max+65:Math.max(max,previous));
 if(p.speed>limit && !p.boost)p.speed=Math.max(limit,p.speed-12*dt);
 if(!p.boost&&p.speed>max&&p.speed-max<.5)p.speed=max;
 p.slip=ND.lerp(p.slip,steer*(driftIntent&&!edgeOut?1.4:.34),1-Math.exp(-dt*(driftIntent?3.5*c[5]:9)));
 const strength=Math.min(1,p.speed/65)*c[4]*(1-.20*Math.max(0,p.speed-160)/200);
 p.vx=ND.lerp(p.vx,(steer*(driftIntent?.44:.92)+p.slip*.40)*strength-curve*p.speed/1550,1-Math.exp(-dt*(driftIntent?4.2:12)));
 p.x+=p.vx*dt;
 p.drifting=driftIntent&&!edgeOut&&Math.abs(p.slip)>.27&&Math.abs(p.vx)>.13&&Math.abs(p.x)<.90;
 if(p.drifting&&!p.boost)p.nitro+=dt*7*c[5];
 if(p.boost)p.nitro-=dt*28;
 p.nitro=ND.clamp(p.nitro,0,capacity);
 if(Math.abs(p.x)>.88){p.x=ND.clamp(p.x,-.88,.88);p.vx*=.18;p.slip*=.84;p.drifting=false;p.speed=Math.max(0,p.speed-39*dt)}
 p.inv=Math.max(0,p.inv-dt);
};
