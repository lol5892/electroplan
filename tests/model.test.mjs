import {test} from 'node:test';
import assert from 'node:assert/strict';
import {project,component,point,route,endpoints,network,history,zoom,id} from '../public/model.mjs';
import {builtin,definitions} from '../public/symbols.mjs';
import {importProject,exportFile} from '../public/io.mjs';
import {svgFile} from '../public/render.mjs';
function fixture(){
  const p=project(),s=p.pages[0],defs=definitions(p);
  for(const x of [80,220])s.items.push(component(defs.get('resistor'),point(x,100),p.pages));
  const a={item:s.items[0].id,pin:'2'},b={item:s.items[1].id,pin:'1'};
  s.wires.push({id:id(),a,b,via:[],width:2});
  return {p,s,defs,a,b};
}
test('wires keep pin identity through translation and rotation',()=>{
  const {s,defs,a}=fixture(),w=s.wires[0];
  Object.assign(s.items[0],{x:120,y:110,angle:90});
  assert.deepEqual(w.a,a);
  const pts=route(w,endpoints(s),defs);
  assert.deepEqual(pts[0],point(120,150));
  assert.ok(pts.slice(1).every((b,i)=>b.x===pts[i].x||b.y===pts[i].y));
});
test('crossing geometry does not join nets, explicit node does',()=>{
  const {s,a}=fixture(),n={id:id(),x:150,y:100},m={id:id(),x:150,y:140};
  s.nodes.push(n,m);s.wires.push({id:id(),a:{node:n.id},b:{node:m.id},via:[]});
  assert.equal(network(s,a).size,1);
  s.wires[0].b={node:n.id};
  assert.equal(network(s,a).size,2);
});
test('zoom preserves the moving pinch anchor and clamps',()=>{
  assert.deepEqual(zoom({x:0,y:0,k:1},point(50,40),point(65,40),2),{x:-35,y:-40,k:2});
  assert.equal(zoom({x:0,y:0,k:1},point(0,0),point(0,0),.001).k,.1);
});
test('history discards redo on new edit',()=>{
  const h=history(0);h.commit(1);h.commit(2);h.undo();assert.equal(h.value,1);
  h.redo();assert.equal(h.value,2);h.undo();h.commit(3);assert.equal(h.canRedo,false);
});
test('backup roundtrip preserves net and rejects unknown pins',async()=>{
  const {p,s}=fixture(),round=await importProject(exportFile(p,s,'eplan'));
  assert.notEqual(round.id,p.id);assert.deepEqual(round.pages,p.pages);
  s.wires[0].a.pin='missing';
  await assert.rejects(importProject(exportFile(p,s,'eplan')),/Повреждённый файл/);
});
test('500 symbols render and roundtrip with distinct designators',async()=>{
  const p=project('Нагрузка 500'),s=p.pages[0],d=definitions(p);
  for(let i=0;i<500;i++)s.items.push(component(d.get('resistor'),point(i%20*110,Math.floor(i/20)*75),p.pages));
  assert.equal(new Set(s.items.map(o=>o.ref)).size,500);
  const output=svgFile(s,d);
  assert.ok(output.includes('R500'));
  assert.equal((await importProject(exportFile(p,s,'eplan'))).pages[0].items.length,500);
});


test('catalog has unique identifiers and drawn leads for every new functional block',()=>{
  assert.ok(builtin.length>=150);
  assert.equal(new Set(builtin.map(d=>d.id)).size,builtin.length);
  const blocks=builtin.filter(d=>d.pins.some(p=>Math.abs(p.x)===56));
  assert.ok(blocks.length>80);
  for(const d of blocks)for(const pin of d.pins){
    assert.ok(d.shapes.some(s=>s.kind==='path'&&s.points.some(p=>p.x===pin.x&&p.y===pin.y)),d.id+': '+pin.label);
  }
});

test('backup restores a project connected to new multi-terminal symbols',async()=>{
  const p=project(),s=p.pages[0],defs=definitions(p);
  const vfd=component(defs.get('vfd3'),point(100,100),p.pages);
  const motor=component(defs.get('motor6'),point(260,100),p.pages);
  s.items.push(vfd,motor);
  for(const [output,input] of [['U','U1'],['V','V1'],['W','W1']]){
    const a={item:vfd.id,pin:defs.get(vfd.symbol).pins.find(p=>p.label===output).id};
    const b={item:motor.id,pin:defs.get(motor.symbol).pins.find(p=>p.label===input).id};
    s.wires.push({id:id(),a,b,via:[]});
  }
  const restored=await importProject(exportFile(p,s,'eplan'));
  assert.deepEqual(restored.pages[0].wires,s.wires);
  assert.match(svgFile(restored.pages[0],defs),/VFD/);
});
