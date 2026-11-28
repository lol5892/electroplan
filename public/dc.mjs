// The reference potential is local to each galvanically connected island.
class Nodes {
  parent = new Map();
  root(key) {
    let result = key;
    while (this.parent.has(result)) result = this.parent.get(result);
    while (key !== result) {
      const next = this.parent.get(key);
      this.parent.set(key, result);
      key = next;
    }
    return result;
  }
  join(a,b) {
    a = this.root(a); b = this.root(b);
    if (a !== b) this.parent.set(a,b);
  }
}

export const dcModels = Object.freeze({
  battery:'source', supply:'source', resistor:'load', lamp:'load',
  switch:'switch', isolator:'switch', start:'switch', stop:'closed'
});

function eliminate(rows) {
  const n = rows.length;
  for (let col=0; col<n; col++) {
    let pivot=col;
    for(let i=col+1;i<n;i++) if(Math.abs(rows[i][col])>Math.abs(rows[pivot][col])) pivot=i;
    if(Math.abs(rows[pivot][col])<1e-12) throw Error('Система вырождена. Проверьте соединения и независимость источников.');
    [rows[pivot],rows[col]]=[rows[col],rows[pivot]];
    for(let i=col+1;i<n;i++) {
      const ratio=rows[i][col]/rows[col][col];
      if(!ratio) continue;
      for(let j=col;j<=n;j++) rows[i][j]-=ratio*rows[col][j];
    }
  }
  const result=new Float64Array(n);
  for(let i=n-1;i>=0;i--) {
    let value=rows[i][n];
    for(let j=i+1;j<n;j++) value-=rows[i][j]*result[j];
    result[i]=value/rows[i][i];
    if(!Number.isFinite(result[i])) throw Error('Численная ошибка расчёта');
  }
  return result;
}

export function calculate(sheet, values={}) {
  const nets=new Nodes(), islands=new Nodes(), branches=[], unsupported=[], errors=[], warnings=[];
  const pin=(id,n)=>JSON.stringify([id,String(n)]);
  const endpoint=e=>e.item?pin(e.item,e.pin):JSON.stringify([e.node]);
  const connected=new Set();
  for(const wire of sheet.wires) {
    const a=endpoint(wire.a),b=endpoint(wire.b);
    nets.join(a,b);connected.add(a);connected.add(b);
  }
  for(const item of sheet.items.filter(x=>x.kind==='symbol')) {
    const model=dcModels[item.symbol];
    if(!model){unsupported.push(item.ref);continue;}
    const a=pin(item.id,1),b=pin(item.id,2);
    if(!connected.has(a)||!connected.has(b)) warnings.push(item.ref+' — свободный вывод');
    const v=values[item.id]??item.dcValue??(model==='source'?24:model==='load'?100:model==='closed'?1:0);
    if(!Number.isFinite(v)||(model==='load'&&v<=0)){errors.push(item.ref+' — неверный параметр');continue;}
    if(model==='switch'||model==='closed'){if(v)nets.join(a,b);continue;}
    branches.push({id:item.id,ref:item.ref,model,v,a,b});
  }
  if(errors.length)return {errors,warnings,unsupported,readings:[]};
  const groups=new Map(),readings=[],potentials={},terminalNets={},netVoltages=new Map();
  for(const t of branches){t.a=nets.root(t.a);t.b=nets.root(t.b);islands.join(t.a,t.b);}
  for(const t of branches){const k=islands.root(t.a);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t);}
  for(const group of groups.values()){
    const sources=group.filter(t=>t.model==='source');
    if(!sources.length){warnings.push(group[0].ref+' — участок без источника');continue;}
    const short=sources.find(t=>t.a===t.b);
    if(short){errors.push(short.ref+' — выводы источника замкнуты');continue;}
    const initialErrors=errors.length;
    const byPair=new Map();
    for(const source of sources){
      const forward=source.a<source.b;
      const pair=JSON.stringify(forward?[source.a,source.b]:[source.b,source.a]);
      const volts=forward?source.v:-source.v;
      const previous=byPair.get(pair);
      if(previous&&Math.abs(previous.volts-volts)>1e-9)errors.push(previous.ref+' / '+source.ref+' — конфликт напряжений источников');
      byPair.set(pair,{volts,ref:source.ref});
    }
    if(errors.length>initialErrors)continue;
    const keys=new Set(group.flatMap(t=>[t.a,t.b]));
    keys.delete(sources[0].b);
    const index=new Map([...keys].map((k,i)=>[k,i])), n=index.size+sources.length;
    if(n>1200){warnings.push('Участок превышает предел решателя (1200 неизвестных)');continue;}
    const rows=Array.from({length:n},()=>new Float64Array(n+1));
    const add=(i,j,v)=>{if(i!==undefined&&j!==undefined)rows[i][j]+=v;};
    let k=index.size;
    for(const t of group){
      const a=index.get(t.a),b=index.get(t.b);
      if(t.model==='source'){
        t.current=k;add(a,k,1);add(b,k,-1);add(k,a,1);add(k,b,-1);rows[k++][n]=t.v;
      }else{
        const g=1/t.v;add(a,a,g);add(b,b,g);add(a,b,-g);add(b,a,-g);
      }
    }
    try{
      const x=eliminate(rows);
      for(const t of group)for(const node of [t.a,t.b])netVoltages.set(node,{island:sources[0].id,u:x[index.get(node)]??0});
      for(const t of group){
        const u=(x[index.get(t.a)]??0)-(x[index.get(t.b)]??0);
        const i=t.model==='source'?x[t.current]:u/t.v;
        readings.push({id:t.id,ref:t.ref,u,i,p:u*i,resistance:t.model==='load'?t.v:null});
      }
    }catch(e){errors.push(e.message);}
  }
  for(const item of sheet.items){
    if(!dcModels[item.symbol])continue;
    terminalNets[item.id]=[1,2].map(n=>nets.root(pin(item.id,n)));
    potentials[item.id]=terminalNets[item.id].map(net=>netVoltages.get(net)??null);
  }
  return {readings,errors,warnings,unsupported,potentials,terminalNets};
}

export function voltageBetween(result,a,b){
  const from=result.potentials?.[a.item]?.[Number(a.pin)-1],to=result.potentials?.[b.item]?.[Number(b.pin)-1];
  return from&&to&&from.island===to.island?from.u-to.u:null;
}

export function readMeter(result,mode,a,b){
  if(mode==='voltage')return voltageBetween(result,a,b);
  if(mode==='continuity'){
    const from=result.terminalNets?.[a.item]?.[Number(a.pin)-1],to=result.terminalNets?.[b.item]?.[Number(b.pin)-1];
    return from&&to?Number(from===to):null;
  }
  if(a.item!==b.item||!['1','2'].includes(a.pin)||!['1','2'].includes(b.pin)||a.pin===b.pin)return null;
  const reading=result.readings.find(r=>r.id===a.item);
  if(!reading)return null;
  if(mode==='current')return a.pin==='1'?reading.i:-reading.i;
  if(mode==='resistance')return reading.resistance;
  return mode==='power'?reading.p:null;
}
