const test=require('node:test'),assert=require('node:assert/strict')
const assign=require('../app/affectation.cjs')
test('groupe en cours de lecture, pause commune et séparation',()=>{
 const out=Array.from({length:6},()=>({t:0,start:0,g:''}))
 out[1].t=3;out[1].start=Date.now()-2000
 const cmd=(op,ids)=>assign(out,[],{op,ids})
 assert.ok(cmd('join',[0,1,2]))
 assert.deepEqual(out[0],out[1]);assert.deepEqual(out[1],out[2])
 cmd('pause',[2]);assert.ok(out[0].t>=5);assert.deepEqual(out[0],out[2])
 cmd('split',[0]);cmd('play',[1]);assert.equal(out[0].start,0);assert.ok(out[2].start)
 assert.equal(cmd('play',[6]),false)
})
test('sorties physiques désarmées',()=>assert.equal(require('../app/hdmi.cjs').status(),'désarmé'))
