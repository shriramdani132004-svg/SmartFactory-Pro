import test from 'node:test';import assert from 'node:assert/strict';import {createMachines,counts,lineStats,validateOrder,allocate,advanceOrders} from '../dist/model.js';
const ms=createMachines(),inv={pulp:1000,bottles:5000,caps:5000,labels:5000};
test('500 unique machines and 50 per line',()=>{assert.equal(ms.length,500);assert.equal(new Set(ms.map(m=>m.id)).size,500);for(let i=1;i<=10;i++)assert.equal(lineStats(ms,i).total,50)});
test('state counts reconcile',()=>assert.equal(Object.values(counts(ms)).reduce((a,b)=>a+b,0),500));
test('reject invalid quantities and shortages',()=>{assert.ok(validateOrder({qty:0,line:1},inv,ms));assert.ok(validateOrder({qty:10000,line:1},inv,ms));assert.ok(validateOrder({qty:1,line:99},inv,ms))});
test('valid allocation is immutable and consistent',()=>{assert.equal(validateOrder({qty:100,line:1},inv,ms),null);assert.deepEqual(allocate({qty:100,line:1},inv,ms),{pulp:980,bottles:4900,caps:4900,labels:4900});assert.equal(inv.pulp,1000)});
test('running orders finish at 100%',()=>assert.deepEqual(advanceOrders([{status:'running',progress:99}]),[{status:'completed',progress:100}]));
