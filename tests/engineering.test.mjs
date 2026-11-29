import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {advance} from '../public/automation.mjs';
import {voltageBetween,readMeter,calculate} from '../public/dc.mjs';
import {demoDescriptions,makeDemo} from '../public/examples.mjs';
import {endpoints,renumber} from '../public/model.mjs';
import {definitions} from '../public/symbols.mjs';
import {builtin} from '../public/symbols.mjs';
import {componentRecord} from '../public/registry.mjs';
import {importProject} from '../public/io.mjs';
const demo=n=>makeDemo([...demoDescriptions.keys()][n]);
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} versus ${expected}`);
test('cabinet blocks preserve released catalog order and expose distinct terminal roles',()=>{
  const additions=builtin.slice(208,250);
  assert.equal(additions.length,42);
  assert.equal(new Set(additions.map(d=>JSON.stringify(d.shapes))).size,42);
  for(const def of additions){
    const record=componentRecord(def);
    assert.ok(record.source?.url.startsWith('https://'));
    const reviewedContact=/^cabinet-(ladn(?:13|22|40|04|31)|zbe20[345]|main-contact-[123])$/.test(def.id);
    assert.equal(record.normativeStatus,reviewedContact?'partial':'unreviewed',def.id);
    if(reviewedContact)assert.equal(record.source.edition,'ГОСТ 2.755-87',def.id);
    for(const pin of def.pins)assert.ok(def.shapes.some(shape=>shape.points?.some(p=>p.x===pin.x&&p.y===pin.y)),def.id);
  }
  const get=id=>additions.find(d=>d.id==='cabinet-'+id);
  assert.ok(get('rcbo-4').shapes.some(s=>s.text==='IΔ / I>'));
  assert.ok(get('rccb-4').shapes.some(s=>s.text==='IΔ'));
  assert.equal(get('thermal-dual-signal').pins.filter(p=>/^(95|96|97|98)$/.test(p.label)).length,4);
});
test('magnetic component additions keep legacy numbering and connect every terminal',()=>{
  const lastLegacy=builtin.findIndex(d=>d.id==='schottkyDiode');
  const added=builtin.slice(lastLegacy+1,lastLegacy+13);
  assert.equal(lastLegacy,195);
  assert.equal(added.length,12);
  assert.equal(new Set(added.map(d=>JSON.stringify(d.shapes))).size,12);
  const confirmed=new Set(['inductor-tapped','inductor-powder-core','choke-ferromagnetic','reactor-power','transformer-air-fixed','transformer-air-variable','transformer-powder-core']);
  for(const d of added){
    assert.equal(componentRecord(d).normativeStatus,confirmed.has(d.id)?'verified':'partial');
    for(const pin of d.pins)assert.ok(d.shapes.some(s=>s.points?.some(p=>p.x===pin.x&&p.y===pin.y)),d.id);
  }
  assert.deepEqual(builtin.find(d=>d.id==='inductor').pins.map(({id,x,y})=>[id,x,y]),[['1',-40,0],['2',40,0]]);
});
test('logic and diode families use different functions or terminal topologies',()=>{
  const entries=builtin.filter(d=>/^(logic-|diode-array-)/.test(d.id));
  assert.equal(entries.length,24);
  assert.equal(new Set(entries.map(d=>JSON.stringify(d.shapes))).size,entries.length);
  for(const def of entries){
    assert.equal(def.pins.length,1+Number(def.id.split('-').at(-1)));
    assert.equal(new Set(def.pins.map(p=>p.label)).size,def.pins.length);
    for(const p of def.pins)assert.ok(def.shapes.some(shape=>shape.points?.some(q=>q.x===p.x&&q.y===p.y)));
    assert.equal(componentRecord(def).normativeStatus,'verified',def.id);
    if(def.id.startsWith('logic-')){
      const inputs=def.pins.slice(0,-1);
      for(let i=1;i<inputs.length;i++)assert.ok(inputs[i].y-inputs[i-1].y>=12,def.id);
      const markers=def.shapes.filter(s=>s.kind==='ellipse');
      assert.equal(markers.length,/^logic-(?:nand|nor|xnor|not)-/.test(def.id)?1:0,def.id);
      for(const marker of markers){
        const body=def.shapes.find(s=>s.kind==='rect');
        assert.equal(marker.w,3,def.id);
        assert.equal(marker.x-marker.w,body.x+body.w,def.id);
      }
    }
  }
  for(const def of entries.filter(d=>d.id.startsWith('diode-array-'))){
    const enclosure=def.shapes.find(s=>s.kind==='rect');
    assert.ok(enclosure,def.id);
    for(const pin of def.pins)assert.ok(pin.x<enclosure.x||pin.x>enclosure.x+enclosure.w,def.id);
  }
});
test('probe meters use solved branch data and distinguish electrical nodes',()=>{
  const s=demo(0).pages[0];
  const [supply,load,next]=s.items;
  const r=advance(s),a={item:load.id,pin:'1'},b={item:load.id,pin:'2'};
  close(readMeter(r,'current',a,b),.12);
  close(readMeter(r,'current',b,a),-.12);
  close(readMeter(r,'power',a,b),1.44);
  close(readMeter(r,'resistance',a,b),100);
  assert.equal(readMeter(r,'continuity',a,b),0);
  assert.equal(readMeter(r,'continuity',a,{item:supply.id,pin:'1'}),1);
  assert.equal(readMeter(r,'current',a,{item:next.id,pin:'1'}),null);
});
test('parallel conflicting ideal sources are diagnosed explicitly',()=>{
  const s=demo(0).pages[0],source=s.items[0],second={...source,id:'other-supply',ref:'GB2'};
  s.items.push(second);
  for(const pin of ['1','2'])s.wires.push({a:{item:source.id,pin},b:{item:second.id,pin}});
  const result=calculate(s,{[source.id]:24,[second.id]:12});
  assert.ok(result.errors.some(e=>e.includes('GB2')&&e.includes('конфликт')));
});
test('new diode symbols have distinct graphics and connect at the polar terminals',()=>{
  const ids=['tunnelDiode','varactorDiode','schottkyDiode'];
  const entries=ids.map(id=>builtin.find(def=>def.id===id));
  assert.equal(new Set(entries.map(def=>JSON.stringify(def.shapes))).size,ids.length);
  for(const def of entries){
    assert.deepEqual(def.pins.map(p=>p.label),['А','К']);
    for(const pin of def.pins)assert.ok(def.shapes.some(s=>s.points?.some(p=>p.x===pin.x&&p.y===pin.y)));
    const record=componentRecord(def);
    assert.equal(record.normativeStatus,'verified');
    assert.equal(record.electricalModel,null);
  }
});
test('off-delay keeps the relay active until the configured deadline',async()=>{
  const p=demo(demoDescriptions.size-1),s=(await importProject(new Blob([JSON.stringify(p)]))).pages[0];
  const [,sw,timer,,lamp]=s.items;
  assert.equal(timer.timerMode,'off');
  let r=advance(s,{[sw.id]:1});assert.equal(r.active[timer.id],true);
  r=advance(s,{[sw.id]:0},r,999);assert.equal(r.active[timer.id],true);
  close(r.readings.find(x=>x.id===lamp.id).u,24);
  r=advance(s,{[sw.id]:0},r,1);assert.equal(r.active[timer.id],false);
});
test('new automation examples switch their load or actuator',()=>{
  for(const [n,control,output] of [[6,1,2],[7,1,4],[8,1,2],[9,1,4],[10,2,3]]){
    const s=demo(n).pages[0];
    const read=value=>advance(s,{[s.items[control].id]:value}).readings.find(x=>x.id===s.items[output].id)?.u??0;
    close(read(1),24);close(read(0),0);
  }
});
test('catalog registry keeps all stable IDs and separates models from review status',()=>{
  const rows=builtin.map(componentRecord);
  assert.equal(new Set(rows.map(r=>r.id)).size,builtin.length);
  for(const r of rows){
    assert.ok(r.technicalName&&r.shortName);
    assert.ok(r.terminals.every(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)));
    assert.equal(['partial','verified'].includes(r.normativeStatus),Boolean(r.reviewDate));
    if(r.normativeStatus==='partial')assert.ok(r.graphicalFinding,r.id);
  }
  assert.equal(rows.find(r=>r.id==='ohmmeter').electricalModel,null);
  assert.ok(rows.find(r=>r.id==='no').synonyms.includes('NO'));
});
test('redrawn legacy symbols preserve terminal IDs and coordinates',()=>{
  for(const name of ['coil','no','nc','change']){
    const pins=builtin.find(d=>d.id===name).pins.map(({id,x,y})=>[id,x,y]);
    const expected=[['1',-40,0],['2',40,0]];
    if(name==='change')expected.push(['3',40,15]);
    assert.deepEqual(pins,expected);
  }
});
for(const [n,volts,amps] of [[0,12,.12],[1,24,.24]])test('DC topology '+n,()=>{
  const r=advance(demo(n).pages[0]);
  assert.deepEqual(r.errors,[]);assert.deepEqual(r.unsupported,[]);
  close(r.readings[1].u,volts);close(r.readings[2].i,amps);
  close(r.readings[0].i,n?-2*amps:-amps);
  close(r.readings.reduce((total,t)=>total+t.p,0),0);
});
test('start, latch, release and stop',()=>{
  const s=demo(2).pages[0],[,stop,start,coil]=s.items;
  let r=advance(s);assert.equal(r.active[coil.id],false);
  r=advance(s,{[start.id]:1},r);assert.equal(r.active[coil.id],true);
  r=advance(s,{},r);assert.equal(r.active[coil.id],true);
  r=advance(s,{[stop.id]:0},r);assert.equal(r.active[coil.id],false);
});
test('voltmeter measures between components on the same electrical island',()=>{
  const s=demo(0).pages[0],[source,first,second]=s.items;
  const r=advance(s);
  close(voltageBetween(r,{item:source.id,pin:'1'},{item:second.id,pin:'1'}),12);
  close(voltageBetween(r,{item:first.id,pin:'2'},{item:source.id,pin:'1'}),-12);
  assert.equal(voltageBetween(r,{item:'unknown',pin:'1'},{item:source.id,pin:'1'}),null);
});
test('electrical interlock and simultaneous command instability',()=>{
  const s=demo(3).pages[0],[,sw,,first,sw2,,second]=s.items;
  const r=advance(s,{[sw.id]:1});
  const both=advance(s,{[sw.id]:1,[sw2.id]:1},r);
  assert.equal(both.active[first.id],true);assert.equal(both.active[second.id],false);
  assert.ok(advance(s,{[sw.id]:1,[sw2.id]:1}).errors.length);
});
test('on delay advances only once per step',()=>{
  const s=demo(4).pages[0],[,sw,timer,,lamp]=s.items,params={[sw.id]:1};
  let r=advance(s,params,{},999);assert.equal(r.active[timer.id],false);
  r=advance(s,params,r,1);assert.equal(r.active[timer.id],true);
  close(r.readings.find(x=>x.id===lamp.id).p,5.76);
  assert.equal(advance(s,{},r).active[timer.id],false);
});
test('shorted source, unsupported component and invalid resistance',()=>{
  const s=demo(5).pages[0];
  assert.ok(advance(s,{[s.items[1].id]:1}).errors.length);
  s.items.push({...s.items[0],id:'unmodeled',ref:'M1',symbol:'motor3'});
  assert.deepEqual(advance(s).unsupported,['M1']);
  const loads=demo(0).pages[0];assert.ok(advance(loads,{[loads.items[1].id]:0}).errors.length);
});
for(const angle of [15,37,45,90,180,270])test('round trip connected pin at '+angle+' degrees',async()=>{
  const p=demo(0),s=p.pages[0],o=s.items[0];o.angle=angle;
  const loaded=await importProject(new Blob([JSON.stringify(p)])),copy=loaded.pages[0];
  assert.equal(copy.items[0].angle,angle);assert.deepEqual(copy.wires,s.wires);
  const pos=endpoints(copy)({item:o.id,pin:'1'},definitions(loaded));
  close(pos.x,o.x-40*Math.cos(angle*Math.PI/180));close(pos.y,o.y-40*Math.sin(angle*Math.PI/180));
});
test('renumber preserves device ID and contact relationship',()=>{
  const p=demo(2),s=p.pages[0];renumber(s,p,definitions(p));
  assert.equal(s.items[4].ref,s.items[3].ref);assert.equal(s.items[4].coilId,s.items[3].id);
});
test('all production files in the offline manifest have matching SRI',async()=>{
  const root=new URL('../dist/',import.meta.url),sw=await readFile(new URL('sw.js',root),'utf8');
  const manifest=JSON.parse(sw.match(/const integrity=(\{.*\});/)[1]);
  for(const [path,sri] of Object.entries(manifest))assert.equal(sri,'sha256-'+createHash('sha256').update(await readFile(new URL(path,root))).digest('base64'));
  for(const file of ['dc.mjs','automation.mjs','examples.mjs','dc-worker.mjs','app.mjs','index.html'])assert.ok(manifest['./'+file]&&sw.includes("'./"+file+"'"));
});

test('expanded library keeps the released numbering and draws each unique port',()=>{
  assert.equal(builtin[249].id,'cabinet-main-contact-3');
  assert.ok(builtin.length>=500);
  assert.equal(new Set(builtin.map(d=>d.id)).size,builtin.length);
  const additions=builtin.slice(250);
  assert.equal(new Set(additions.map(d=>d.name)).size,additions.length);
  assert.equal(new Set(additions.map(d=>JSON.stringify(d.shapes))).size,additions.length);
  for(const d of additions){
    assert.ok(d.pins.length>0,d.id);
    assert.equal(new Set(d.pins.map(p=>p.id)).size,d.pins.length,d.id);
    assert.equal(new Set(d.pins.map(p=>p.label)).size,d.pins.length,d.id);
    assert.equal(new Set(d.pins.map(p=>p.x+','+p.y)).size,d.pins.length,d.id);
    for(const p of d.pins){
      assert.ok(d.shapes.some(s=>s.points?.some(q=>q.x===p.x&&q.y===p.y)),d.id);
      if(d.catalogPreview){
        const [x,y,w,h]=d.catalogPreview;
        assert.ok(p.x>x&&p.x<x+w&&p.y>y&&p.y<y+h,d.id);
      }
    }
    if(d.representation==='functional'){
      const record=componentRecord(d);
      assert.equal(record.normativeStatus,'unreviewed',d.id);
      assert.equal(record.terminalStatus,['ext-m12-a-3','ext-instrument-amp','ext-voltage-ref-shunt'].includes(d.id)?'manufacturer-confirmed':'unreviewed',d.id);
      assert.ok(record.limitations.includes('Функциональный блок'),d.id);
    }
  }
});

test('switching symbols distinguish a breaker from a disconnector without moving pins',()=>{
  for(const n of [1,2,3,4]){
    const d=builtin.find(d=>d.id==='breaker'+n);
    const rows=Array.from({length:n},(_,i)=>(i-(n-1)/2)*20);
    assert.deepEqual(d.pins.map(({x,y})=>[x,y]),rows.flatMap(y=>[[-40,y],[40,y]]));
    assert.ok(!d.shapes.some(s=>s.kind==='rect'));
    for(const y of rows){
      const hasLine=(x1,y1,x2,y2)=>d.shapes.some(s=>s.points?.length===2&&
        s.points[0].x===x1&&s.points[0].y===y1&&s.points[1].x===x2&&s.points[1].y===y2);
      assert.ok(hasLine(18,y-4,26,y+4)&&hasLine(18,y+4,26,y-4));
    }
    assert.equal(componentRecord(d).audit.graphics,'partial');
  }
  const isolator=builtin.find(d=>d.id==='isolator');
  assert.deepEqual(isolator.pins.map(({id,x,y})=>[id,x,y]),[['1',-40,0],['2',40,0]]);
  assert.ok(isolator.shapes.some(s=>s.points?.length===2&&s.points.every(p=>p.x===21)));
  assert.ok(!isolator.shapes.some(s=>s.kind==='ellipse'));
  const get=id=>componentRecord(builtin.find(d=>d.id===id));
  assert.equal(get('rcd').terminologySource.edition,'ГОСТ IEC 61008-1-2020');
  assert.equal(get('rcbo').terminologySource.edition,'ГОСТ IEC 61009-1-2020');
  assert.equal(get('rcbo').representation,'functional');
  assert.equal(get('rcbo').normativeStatus,'unreviewed');
});

test('all library terminals have unique ids, labels and visible lead anchors',()=>{
  for(const d of builtin){
    assert.ok(d.name.trim(),d.id);
    assert.equal(new Set(d.pins.map(p=>p.id)).size,d.pins.length,d.id);
    assert.equal(new Set(d.pins.map(p=>p.label)).size,d.pins.length,d.id);
    for(const pin of d.pins){
      assert.ok(d.shapes.some(s=>s.points?.some(p=>p.x===pin.x&&p.y===pin.y)),d.id+' terminal '+pin.id);
    }
    const record=componentRecord(d);
    if(record.replacedBy){
      const target=builtin.find(d=>d.id===record.replacedBy);
      assert.ok(target&&target.id!==d.id,d.id);
      if(d.id!=='watt')assert.equal(target.pins.length,d.pins.length,d.id);
    }
  }
});

test('legacy branch wattmeter stays two-pin and the drawing wattmeter has independent terminal pairs',()=>{
  const old=builtin.find(d=>d.id==='watt');
  const current=builtin.find(d=>d.id==='wattInput');
  assert.equal(componentRecord(old).replacedBy,current.id);
  assert.deepEqual(old.pins.map(({id,x,y})=>[id,x,y]),[['1',-40,0],['2',40,0]]);
  assert.deepEqual(current.pins.map(({id,x,y,label})=>[id,x,y,label]),[
    ['1',-56,-7,'I+'],['2',-56,7,'U+'],['3',56,-7,'I−'],['4',56,7,'U−']
  ]);
  assert.ok(current.shapes.some(s=>s.kind==='ellipse'&&s.w===19));
  assert.equal(componentRecord(current).normativeStatus,'verified');
});

test('verified generic symbols retain the normative proportions and original connection anchors',()=>{
  const get=id=>builtin.find(d=>d.id===id);
  const ids=['fuse','lamp','indicator','resistor','cap','capPolar'];
  for(const id of ids){
    const d=get(id);
    assert.equal(componentRecord(d).normativeStatus,'verified');
    assert.deepEqual(d.pins.map(({id,x,y})=>[id,x,y]),[['1',-40,0],['2',40,0]]);
    assert.ok(componentRecord(d).source.officialUrl);
  }
  for(const id of ['fuse','resistor']){
    const {w,h}=get(id).shapes.find(s=>s.kind==='rect');
    assert.equal(w/h,10/4);
  }
  for(const [id,plateGap] of [['cap',6],['capPolar',6]]){
    for(const x of [-plateGap/2,plateGap/2])
      assert.ok(get(id).shapes.some(s=>s.points?.length===2&&s.points.every(p=>p.x===x)&&
        s.points[0].y===(id==='cap'?-16:-12)&&s.points[1].y===(id==='cap'?16:12)));
  }
  for(const id of ['lamp','indicator'])assert.equal(get(id).shapes.find(s=>s.kind==='ellipse').w,14);
  assert.deepEqual(get('capPolar').pins.map(p=>p.label),['+','−']);
  assert.equal(componentRecord(get('coil')).normativeStatus,'verified');
  assert.deepEqual(get('relay').shapes,get('coil').shapes);
  assert.equal(componentRecord(get('relay')).prefix,'K');
  for(const id of ['meter','phaseMeter','ext-meter-energy-1','ext-meter-energy-3','ext-meter-energy-ct']){
    const meter=get(id);
    const body=meter.shapes.find(s=>s.kind==='rect');
    assert.ok(body,id);
    assert.equal(body.w/body.h,10/14,id);
    assert.equal(componentRecord(meter).prefix,'PI',id);
    assert.equal(componentRecord(meter).normativeStatus,'verified',id);
  }
  for(const id of ['no','nc','change'])assert.equal(componentRecord(get(id)).normativeStatus,'partial');
  for(const [id,prefix] of [['current','PA'],['voltage','PV'],['milliammeter','PA'],['millivoltmeter','PV'],
    ['ohmmeter','PR'],['megohmmeter','PR'],['frequencyMeter','PF'],['terminal','XT'],['shunt','RS']]){
    const record=componentRecord(get(id));
    assert.equal(record.normativeStatus,'verified',id);
    assert.equal(record.prefix,prefix,id);
    assert.ok(record.source.officialUrl,id);
  }
});

test('all catalog definitions keep their pins inside the computed preview and rotated export',async()=>{
  const {symbolViewBox,bounds,item}=await import('../public/render.mjs');
  const {project,component,point,transform}=await import('../public/model.mjs');
  const p=project(),s=p.pages[0],defs=definitions(p);
  s.format='infinite';
  for(const d of builtin){
    const [px,py,pw,ph]=symbolViewBox(d);
    for(const pin of d.pins)assert.ok(pin.x>=px&&pin.x<=px+pw&&pin.y>=py&&pin.y<=py+ph,d.id);
    const o=component(d,point(100,100),p.pages);
    o.angle=37;
    s.items=[o];
    const [x,y,w,h]=bounds(s,defs);
    for(const pin of d.pins){
      const at=transform(o,pin);
      assert.ok(at.x>=x&&at.x<=x+w&&at.y>=y&&at.y<=y+h,d.id);
    }
    const label=item(o,defs).match(/<text x="([^"]+)" y="([^"]+)"[^>]*>[^<]*<\/text><\/g>$/);
    assert.ok(label,d.id);
    assert.ok(Number(label[2])<Math.min(...d.pins.map(pin=>transform(o,pin).y)),d.id);
  }
});

test('normative links alone do not mark a symbol reviewed',()=>{
  for(const id of ['nmos','pmos','watt','motor1']){
    const record=componentRecord(builtin.find(d=>d.id===id));
    assert.ok(record.source);
    assert.equal(record.normativeStatus,'unreviewed');
    assert.equal(record.audit.graphics,'unreviewed');
    assert.equal(record.reviewDate,null);
  }
  assert.equal(componentRecord(builtin.find(d=>d.id==='cabinet-zbe203')).terminalStatus,'manufacturer-confirmed');
  assert.equal(componentRecord(builtin.find(d=>d.id==='cabinet-zbe205')).terminalStatus,'unreviewed');
  assert.deepEqual(builtin.find(d=>d.id==='cabinet-zbe205').pins.map(p=>p.label),['NO1','11','NO2','12']);
});
