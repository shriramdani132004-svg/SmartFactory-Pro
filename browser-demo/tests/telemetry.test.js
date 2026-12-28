import test from 'node:test';
import assert from 'node:assert/strict';
import {createMachines} from '../dist/model.js';
import {advanceLiveTick,telemetrySnapshot} from '../dist/telemetry-v3.js';
const machines=createMachines();
test('tick processes all 500 assets and bounds telemetry',()=>{
 const r=advanceLiveTick(machines,[],()=>.75);
 assert.equal(r.packets,500);
 assert.equal(r.machines.length,500);
 assert.ok(r.machines.every(m=>m.temp>=25&&m.temp<=75));
 assert.equal(r.machines[1].cycles,machines[1].cycles+1);
 assert.equal(r.machines[0].cycles,machines[0].cycles);
 assert.equal(r.machines[0].status,machines[0].status);
 assert.notEqual(r.machines[1].temp,machines[1].temp);
 assert.equal(r.output,0);assert.equal(r.rate,0);
});
test('throughput, completed unit count and order progress reconcile',()=>{
 const order={id:'test',status:'running',line:1,qty:500,progress:10};
 const queued={id:'queued',status:'queued',line:2,qty:500,progress:0};
 const r=advanceLiveTick(machines,[order,queued],()=>.75);
 assert.equal(r.orders[0].doneUnits,50+r.output);
 assert.equal(r.rate,r.output*60);
 assert.ok(r.output>0);
 assert.equal(r.orders[1],queued);
 assert.equal(order.progress,10);
});
test('near-complete orders never overproduce',()=>{
 const r=advanceLiveTick(machines,[{id:'test',status:'running',line:1,qty:100,progress:99}],()=>.75);
 assert.equal(r.output,1);
 assert.equal(r.orders[0].status,'completed');
 assert.equal(r.orders[0].doneUnits,100);
 assert.equal(r.orders[0].progress,100);
});
test('two active orders on same line share production capacity',()=>{
 const a={id:'a',status:'running',line:1,qty:1000,progress:0};
 const b={...a,id:'b'};
 const single=advanceLiveTick(machines,[a],()=>.75);
 const double=advanceLiveTick(machines,[a,b],()=>.75);
 assert.equal(double.output,single.output);
 assert.ok(telemetrySnapshot(machines).utilization>=65);
});
