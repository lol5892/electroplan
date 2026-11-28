export const id=()=>crypto.randomUUID();
export const point=(x,y)=>({x,y});
export function renumber(sheet,project,defs){
  const ordered=sheet.items.filter(o=>o.kind==='symbol').sort((a,b)=>
    sheet.layout==='horizontal'?a.x-b.x||a.y-b.y:a.y-b.y||a.x-b.x);
  const used=new Set(project.pages.filter(s=>s!==sheet).flatMap(s=>s.items.map(o=>o.ref)));
  const owners=new Map(ordered.map(o=>[o.id,o]));
  const linked=o=>o.coilId&&owners.has(o.coilId);
  for(const o of ordered.filter(o=>o.locked))used.add(o.ref);
  for(const o of ordered.filter(o=>!o.locked&&!linked(o))){
    const prefix=defs.get(o.symbol)?.prefix;
    if(!prefix)continue;
    let i=1;while(used.has(prefix+i))i++;
    o.ref=prefix+i;used.add(o.ref);
  }
  for(const o of ordered.filter(o=>!o.locked&&linked(o)))o.ref=owners.get(o.coilId).ref;
}
export const page=(name='Лист 1')=>({id:id(),name,format:'∞',landscape:false,grid:10,snap:true,view:{x:0,y:0,k:1},items:[],wires:[],nodes:[]});
export const project=(name='Новая схема')=>({version:1,id:id(),name,updated:Date.now(),symbols:[],pages:[page()]});
export function component(def,p,sheet){
  const used=new Set(sheet.flatMap(s=>s.items.map(o=>o.ref)));
  let n=1; while(used.has(def.prefix+n)) n++;
  return {id:id(),kind:'symbol',symbol:def.id,x:p.x,y:p.y,angle:0,sx:1,sy:1,size:1,ref:def.prefix+n,name:def.name,color:'#202c40',width:2};
}
export function transform(o,p){
  const a=o.angle*Math.PI/180,x=p.x*o.size*o.sx,y=p.y*o.size*o.sy;
  return point(o.x+x*Math.cos(a)-y*Math.sin(a),o.y+x*Math.sin(a)+y*Math.cos(a));
}
export const key=e=>e.item?e.item+'/'+e.pin:e.node;
export function endpoints(sheet){
  const items=new Map(sheet.items.map(o=>[o.id,o]));
  const nodes=new Map(sheet.nodes.map(o=>[o.id,o]));
  return (e,defs)=>{
    if(!e.item) return nodes.get(e.node);
    const o=items.get(e.item),p=o&&defs.get(o.symbol)?.pins.find(p=>p.id===e.pin);
    return p&&transform(o,p);
  };
}
export function route(w,resolve,defs){
  const points=[resolve(w.a,defs),...w.via,resolve(w.b,defs)];
  if(!points[0]||!points.at(-1)) return [];
  return points.flatMap((p,i)=>{
    const q=points[i-1];
    return q&&q.x!==p.x&&q.y!==p.y?[point(p.x,q.y),p]:[p];
  });
}
export function network(sheet,start){
  const keys=new Set([key(start)]), wires=new Set(), adjacency=new Map();
  for(const w of sheet.wires) for(const e of [w.a,w.b]){
    const k=key(e);
    if(!adjacency.has(k)) adjacency.set(k,[]);
    adjacency.get(k).push(w);
  }
  const queue=[key(start)];
  for(let i=0;i<queue.length;i++) for(const w of adjacency.get(queue[i])??[]){
    wires.add(w.id);
    for(const e of [w.a,w.b]) if(!keys.has(key(e))){keys.add(key(e));queue.push(key(e));}
  }
  return wires;
}
export function history(initial){
  const past=[],future=[];
  let value=initial;
  return {
    get value(){return value},get canUndo(){return !!past.length},get canRedo(){return !!future.length},
    commit(next){past.push(value);if(past.length>80)past.shift();value=next;future.length=0;},
    undo(){if(past.length){future.push(value);value=past.pop();}},
    redo(){if(future.length){past.push(value);value=future.pop();}}
  };
}
export const paper={A4:[794,1123],A3:[1123,1587],A2:[1587,2245],A1:[2245,3179],A0:[3179,4494]};
export function dimensions(s){const p=paper[s.format];return p&&(s.landscape?[p[1],p[0]]:p);}
export const snap=(p,s)=>s.snap?point(Math.round(p.x/s.grid)*s.grid,Math.round(p.y/s.grid)*s.grid):p;
export function zoom(v,oldCenter,newCenter,k){
  k=Math.min(10,Math.max(.1,k));
  return {x:newCenter.x-(oldCenter.x-v.x)*k/v.k,y:newCenter.y-(oldCenter.y-v.y)*k/v.k,k};
}
export function nearestOnPath(points,p){
  let best=null;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
    const x=a.x+t*dx,y=a.y+t*dy,d=Math.hypot(x-p.x,y-p.y);
    if(!best||d<best.d)best={x,y,d,i};
  }
  return best;
}
