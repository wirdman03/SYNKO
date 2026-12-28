const test=require('node:test'),assert=require('node:assert/strict')
const {stage}=require('../app/bascule.cjs'),{resolve}=require('../app/orangerie.cjs')
test('Double HDMI · quatre lecteurs, bascule confirmée avant rembobinage et retour sans relance',()=>{
 const layout=[{i:0},{i:1}],players=[],raised=[]
 const bus={windows:[[10,11],[12,13]],visible:0,raise:k=>raised.push(k),close(){}}
 const media=['a','b','c','d'].map(id=>({id,d:2}))
 const out=layout.map(({i})=>({id:media[2*i].id,start:100,cfg:{mute:true,gain:0},
  show:{idle:media[2*i].id,clip:media[2*i+1].id,at:200,end:2200,pending:true}}))
 const s=stage({layout,open:()=>bus,launch(m,g,d,w){
  const p={id:m.id,w,commands:[],send(...cmd){this.commands.push(cmd)},query(){},child:{kill(){p.dead=true}}}
  players.push(p);return p
 }})
 const render=t=>s.refresh(resolve(out,t),media,{master:0},t)
 render(50);assert.equal(players.length,4)
 players.slice(0,3).forEach(p=>p.primed=true)
 render(100);assert.ok(!s.loaded())
 players[3].primed=true;render(105);assert.ok(s.loaded())
 render(200);assert.deepEqual(raised,[])
 out.forEach(x=>x.show.pending=false)
 render(201);assert.deepEqual(raised,[1])
 const seeks=()=>players.filter(p=>p.commands.some(c=>c[0]==='seek')).map(p=>p.id)
 assert.deepEqual(seeks(),[])
 bus.visible=1;render(210);assert.deepEqual(seeks(),['a','c'])
 players.forEach(p=>p.primed=true)
 render(2200);assert.deepEqual(raised,[1,0]);assert.deepEqual(seeks(),['a','c'])
 bus.visible=0;render(2210);assert.equal(seeks().length,4)
 assert.equal(players.length,4);assert.ok(players.every(p=>!p.dead))
 players[1].failed=true;assert.ok(s.failed());assert.ok(!s.loaded())
 s.close();assert.ok(players.every(p=>p.dead))
})
