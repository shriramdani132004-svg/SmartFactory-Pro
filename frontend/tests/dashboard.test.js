import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetStats,filterFleet,orderStats} from '../src/dashboardModel.js';
import {parseSseBlock} from '../src/eventStream.js';
const assets = Array.from({length:500},(_,i)=>({machineCode:'M-'+i,name:'Machine',capability:'FILLING',lineCode:'L-'+String(Math.floor(i/50)+1).padStart(2,'0'),status:i%2?'RUNNING':'IDLE'}));
test('fleet aggregation reconciles all 500 assets',()=>{const s=fleetStats(assets);assert.equal(s.total,500);assert.equal(s.running,250);assert.equal(s.idle,250);assert.equal(s.lines.length,10);assert.equal(s.lines[0].total,50)});
test('machine filters combine line, state and case insensitive text',()=>{assert.equal(filterFleet(assets,'filling','L-01','RUNNING').length,25);assert.equal(filterFleet(assets,'missing','','').length,0)});
test('order analytics count only expected states',()=>assert.deepEqual(orderStats(['READY','RUNNING','COMPLETED','DRAFT','CANCELLED'].map(status=>({status}))),{total:5,active:2,completed:1,draft:1}));
test('SSE parser handles multiline payloads and heartbeat frames',()=>{assert.deepEqual(parseSseBlock('event: production-event\r\ndata: {"x":\r\ndata:1}'),{data:'{"x":\n1}'});assert.equal(parseSseBlock(': heartbeat'),null)});
