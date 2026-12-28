// Browser-only digital-twin engine. Every tick represents one simulated second.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const round1=n=>Math.round(n*10)/10;
export function telemetrySnapshot(machines){
 const running=machines.filter(m=>m.status==='running');
 return {utilization:running.length?Math.round(running.reduce((s,m)=>s+m.speed,0)/running.length*100)/100:0,
 temperature:Math.round(machines.reduce((s,m)=>s+m.temp,0)/Math.max(1,machines.length)*100)/100,
 power:round1(running.reduce((s,m)=>s+1.8+m.speed*.035,0)),
 active:running.length};
}
export function advanceLiveTick(machines,orders,random=Math.random){
 const updated=machines.map(m=>{
  const active=m.status==='running',speed=active?clamp(m.speed+(random()<.5?-1:1),65,99):m.speed;
  const target=active?48+speed*.08:31;
  const temp=round1(clamp(m.temp+(target-m.temp)*.025+(random()-.5)*.5,25,75));
  return {...m,speed,temp,cycles:m.cycles+(active?1:0)};
 });
 const rates=new Map();
 for(const m of updated)if(m.status==='running')rates.set(m.line,(rates.get(m.line)||0)+m.speed);
 const lineBudget=new Map([...rates].map(([line,speed])=>[line,Math.max(1,Math.round(speed/650+(random()-.5)*2.8))]));
 let output=0;
 const nextOrders=orders.map(o=>{
  if(o.status!=='running')return o;
  const done=Math.min(o.qty,o.doneUnits??Math.round(o.qty*o.progress/100));
  const budget=lineBudget.get(o.line)||0;
  const delta=Math.min(o.qty-done,budget);
  lineBudget.set(o.line,budget-delta);output+=delta;
  const total=done+delta;
  return {...o,doneUnits:total,progress:total/o.qty*100,status:total>=o.qty?'completed':'running'};
 });
 const active=updated.filter(m=>m.status==='running');
 const sample=active.length?active[Math.floor(random()*active.length)]:updated[0];
 return {machines:updated,orders:nextOrders,output,rate:output*60,packets:updated.length,sample,summary:telemetrySnapshot(updated)};
}
