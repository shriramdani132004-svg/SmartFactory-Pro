export const number = (n) => n == null ? '—' : new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n);
export const label = (value) => String(value || 'Unknown').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,t=>t.toUpperCase());
export function fleetStats(fleet) {
  const lines = {};
  const states = {};
  for (const machine of fleet) {
    states[machine.status] = (states[machine.status] || 0) + 1;
    const line = lines[machine.lineCode] ||= {code:machine.lineCode,total:0,running:0,idle:0,attention:0};
    line.total++;
    if (machine.status === 'RUNNING') line.running++;
    else if (machine.status === 'IDLE') line.idle++;
    else line.attention++;
  }
  return {total:fleet.length, running:states.RUNNING||0,idle:states.IDLE||0,states,lines:Object.values(lines).sort((a,b)=>a.code.localeCompare(b.code))};
}
export function filterFleet(fleet, query, line, status) {
  return fleet.filter(m=>(!line||m.lineCode===line)&&(!status||m.status===status)&&[m.machineCode,m.name,m.capability].some(v=>String(v).toLowerCase().includes(query.toLowerCase())));
}
export function orderStats(orders) {
  return { total:orders.length, active:orders.filter(o=>['READY','RUNNING','PAUSED'].includes(o.status)).length, completed:orders.filter(o=>o.status==='COMPLETED').length, draft:orders.filter(o=>o.status==='DRAFT').length };
}
