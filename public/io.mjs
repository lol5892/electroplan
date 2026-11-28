import {definitions} from './symbols.mjs';
import {svgFile} from './render.mjs';
import {id} from './model.mjs';
const finite=n=>Number.isFinite(n)&&Math.abs(n)<=1e7;
const pt=o=>o&&finite(o.x)&&finite(o.y);
const label=s=>typeof s==='string'&&s.length<=10000;
const ident=s=>typeof s==='string'&&/^[\w-]{1,100}$/.test(s);
const unique=list=>new Set(list.map(o=>o.id)).size===list.length;
const list=(a,max)=>Array.isArray(a)&&a.length<=max;
const color=s=>s===undefined||s==='none'||typeof s==='string'&&/^#[a-f\d]{6}$/i.test(s);
const styles=o=>color(o.color)&&color(o.fill)&&(o.width===undefined||finite(o.width)&&o.width>0);
function graphic(g){
  if(!g||!styles(g))return false;
  if(['path','polygon','arrow'].includes(g.kind))return list(g.points,2000)&&g.points.length>=2&&g.points.every(pt);
  if(g.kind==='text')return pt(g)&&label(g.text);
  return ['rect','frame','table','ellipse','arc'].includes(g.kind)&&pt(g)&&finite(g.w)&&finite(g.h)&&g.w>=0&&g.h>=0;
}
export async function importProject(file){
  if(file.size>20*1024*1024)throw Error('Файл превышает 20 МБ');
  const p=JSON.parse(await file.text());
  const fail=()=>{throw Error('Повреждённый файл или неподдерживаемая версия ElectroPlan');};
  if(!p||p.version!==1||!label(p.name)||!list(p.pages,100)||!p.pages.length||!list(p.symbols,1000))fail();
  if(!p.symbols.every(d=>d&&ident(d.id)&&label(d.name)&&label(d.prefix)&&list(d.shapes,500)&&d.shapes.every(graphic)&&list(d.pins,200)&&d.pins.every(a=>pt(a)&&ident(a.id)&&label(a.label))&&unique(d.pins))||!unique(p.symbols))fail();
  const defs=definitions({...p,symbols:[]});
  for(const d of p.symbols){if(defs.has(d.id))fail();defs.set(d.id,d);}
  for(const s of p.pages){
    if(!s||!ident(s.id)||!label(s.name)||!['∞','A4','A3','A2','A1','A0'].includes(s.format)||!finite(s.grid)||s.grid<2||!pt(s.view)||!finite(s.view.k)||s.view.k<.1||s.view.k>10||!list(s.items,15000)||!list(s.nodes,15000)||!list(s.wires,15000))fail();
    if(!s.items.every(o=>o&&ident(o.id)&&styles(o)&&(o.kind==='symbol'?pt(o)&&defs.has(o.symbol)&&label(o.ref)&&finite(o.angle)&&finite(o.size)&&o.size>0&&[1,-1].includes(o.sx)&&[1,-1].includes(o.sy):graphic(o)))||!unique(s.items))fail();
    if(!s.nodes.every(o=>pt(o)&&ident(o.id))||!unique(s.nodes))fail();
    const items=new Map(s.items.map(o=>[o.id,o])),nodes=new Set(s.nodes.map(n=>n.id));
    const endpoint=e=>e&&(e.item?defs.get(items.get(e.item)?.symbol)?.pins.some(a=>a.id===e.pin):nodes.has(e.node));
    if(!s.wires.every(w=>w&&ident(w.id)&&styles(w)&&endpoint(w.a)&&endpoint(w.b)&&list(w.via,2000)&&w.via.every(pt))||!unique(s.wires))fail();
  }
  if(!unique(p.pages))fail();
  return {...p,id:id(),updated:Date.now()};
}
export function exportFile(p,s,type){
  if(type==='eplan')return new File([JSON.stringify(p,null,2)],p.name+'.eplan',{type:'application/json'});
  return new File([svgFile(s,definitions(p))],s.name+'.svg',{type:'image/svg+xml'});
}
export async function png(p,s){
  const source=URL.createObjectURL(exportFile(p,s,'svg'));
  try{
    const image=new Image();image.src=source;
    await image.decode();
    const c=document.createElement('canvas'),scale=Math.min(3,4096/Math.max(image.width,image.height));
    c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);
    const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Не удалось создать PNG')),'image/png'));
    return new File([blob],s.name+'.png',{type:'image/png'});
  }finally{URL.revokeObjectURL(source);}
}
export async function deliver(file,share=false){
  if(share&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file]});return;}catch(e){if(e.name==='AbortError')return;}
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);a.download=file.name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
