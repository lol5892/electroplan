import {dimensions,endpoints,route,transform} from './model.mjs';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const coords=pts=>pts.map(p=>p.x+','+p.y).join(' ');
export const poly=pts=>'<polyline points="'+coords(pts)+'"/>';
export function shape(o){
  const {x,y,w,h}=o;
  if(o.kind==='rect'||o.kind==='frame'||o.kind==='table'){
    const box='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
    return o.kind==='table'?box+[1,2].map(i=>poly([{x,y:y+h*i/3},{x:x+w,y:y+h*i/3}])).join('')+poly([{x:x+w/2,y},{x:x+w/2,y:y+h}]):box;
  }
  if(o.kind==='ellipse')return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"/>';
  if(o.kind==='arc')return '<path d="M '+(x-w)+' '+y+' A '+w+' '+h+' 0 0 1 '+(x+w)+' '+y+'"/>';
  if(o.kind==='text')return String(o.text).split('\n').map((l,i)=>'<text x="'+x+'" y="'+(y+16*i)+'" fill="currentColor" stroke="none" font-size="'+(o.size===8?8:14)+'" text-anchor="'+(['end','middle'].includes(o.anchor)?o.anchor:'start')+'">'+esc(l)+'</text>').join('');
  if(o.kind==='polygon')return '<polygon points="'+coords(o.points)+'"/>';
  if(o.kind==='arrow'){
    const [a,b]=[o.points[0],o.points.at(-1)],t=Math.atan2(b.y-a.y,b.x-a.x);
    return poly(o.points)+poly([-.55,0,.55].map(d=>d?{x:b.x-12*Math.cos(t+d),y:b.y-12*Math.sin(t+d)}:b));
  }
  return poly(o.points??[]);
}
function shapeLimits(o){
  if(o.kind==='text'){
    const lines=String(o.text).split('\n'),size=o.size===8?8:14;
    const w=Math.max(...lines.map(line=>[...line].length))*size;
    const start=o.x-(o.anchor==='middle'?w/2:o.anchor==='end'?w:0);
    return [start,o.y-size,start+w,o.y+16*(lines.length-1)+size*.35];
  }
  if(o.kind==='ellipse'||o.kind==='arc')return [o.x-o.w,o.y-o.h,o.x+o.w,o.y+o.h];
  if(o.points?.length){
    const xs=o.points.map(p=>p.x),ys=o.points.map(p=>p.y),pad=o.kind==='arrow'?12:0;
    return [Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad];
  }
  return [o.x??0,o.y??0,(o.x??0)+(o.w??0),(o.y??0)+(o.h??0)];
}
const outlineCache=new WeakMap();
function symbolLimits(d){
  if(outlineCache.has(d))return outlineCache.get(d);
  const limits=[...d.shapes.map(shapeLimits),...d.pins.map(p=>[p.x,p.y,p.x,p.y]),[0,0,0,0]];
  const box=[Math.min(...limits.map(b=>b[0])),Math.min(...limits.map(b=>b[1])),
    Math.max(...limits.map(b=>b[2])),Math.max(...limits.map(b=>b[3]))];
  outlineCache.set(d,box);
  return box;
}
function corners([x,y,r,b]){
  return [{x,y},{x:r,y},{x:r,y:b},{x,y:b}];
}
export function symbolViewBox(d){
  const [x,y,r,b]=symbolLimits(d),pad=6;
  return [x-pad,y-pad,r-x+2*pad,b-y+2*pad];
}
function symbolLayout(o,d){
  const points=corners(symbolLimits(d)).map(p=>transform(o,p));
  const stroke=(o.width??2)*Math.abs(o.size)*Math.max(Math.abs(o.sx),Math.abs(o.sy))/2;
  const label={kind:'text',x:Math.min(...points.map(p=>p.x)),y:Math.min(...points.map(p=>p.y))-stroke-6,text:o.ref};
  return {points,label};
}
const style=o=>' color="'+esc(o.color??'#202c40')+'" stroke="currentColor" stroke-width="'+(o.width??2)+'" fill="'+esc(o.fill??'none')+'"'+(o.dash?' stroke-dasharray="8 5"':'');
const selectedColor=(o,yes)=>yes?{...o,color:'#1566db'}:o;
export function item(o,defs,selected=false,interactive=false){
  if(o.kind!=='symbol')return '<g '+(interactive?'data-item="'+esc(o.id)+'" ':'')+style(selectedColor(o,selected))+'>'+shape(o)+'</g>';
  const d=defs.get(o.symbol);
  if(!d)return '';
  const data=interactive?'data-item="'+esc(o.id)+'" ':'';
  const [x,y,w,h]=symbolViewBox(d);
  const {label}=symbolLayout(o,d);
  return '<g '+data+style(selectedColor(o,selected))+' transform="translate('+o.x+' '+o.y+') rotate('+o.angle+') scale('+o.size*o.sx+' '+o.size*o.sy+')">'+
    (interactive?'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent" stroke="none"/>':'')+
    d.shapes.map(shape).join('')+'</g><g '+data+style(selectedColor(o,selected))+' pointer-events="none">'+shape(label)+'</g>';
}
export function artwork(s,defs,selection=new Set(),interactive=false,moving=[]){
  const resolve=endpoints(s);
  return s.wires.map(w=>{
    const pts=route(w,resolve,defs), mid=pts[Math.floor(pts.length/2)];
    return '<g '+style(selectedColor(w,selection.has(w.id)))+(interactive?' data-wire="'+esc(w.id)+'"':'')+'>'+poly(pts)+
      (interactive?'<polyline points="'+coords(pts)+'" stroke="transparent" stroke-width="14" vector-effect="non-scaling-stroke"/>':'')+
      (mid&&w.label?shape({kind:'text',x:mid.x+3,y:mid.y-5,text:w.label}):'')+'</g>';
  }).join('')+s.nodes.map(n=>'<circle cx="'+n.x+'" cy="'+n.y+'" r="3.5" fill="#202c40"/>').join('')+
    s.items.filter(o=>!o.hidden&&(interactive||!o.temporary)).map(o=>moving.includes(o.id)?'':item(o,defs,selection.has(o.id),interactive)).join('');
}
export function bounds(s,defs){
  const paper=dimensions(s);if(paper)return [0,0,...paper];
  const ps=[];
  const resolve=endpoints(s);
  for(const w of s.wires)ps.push(...route(w,resolve,defs));
  for(const o of s.items){
    if(o.kind==='symbol'){
      const d=defs?.get(o.symbol);
      if(!d)continue;
      const {points,label}=symbolLayout(o,d);
      const pad=(o.width??2)*Math.abs(o.size)*Math.max(Math.abs(o.sx),Math.abs(o.sy))/2;
      for(const p of points)ps.push({x:p.x-pad,y:p.y-pad},{x:p.x+pad,y:p.y+pad});
      ps.push(...corners(shapeLimits(label)));
    }else if(o.points)ps.push(...o.points);
    else if(o.kind==='ellipse'||o.kind==='arc')ps.push({x:o.x-o.w,y:o.y-o.h},{x:o.x+o.w,y:o.y+o.h});
    else ps.push({x:o.x,y:o.y-16},{x:o.x+(o.w??String(o.text).length*8),y:o.y+(o.h??String(o.text).split('\n').length*16)});
  }
  if(!ps.length)return [0,0,300,200];
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const p of ps){left=Math.min(left,p.x);top=Math.min(top,p.y);right=Math.max(right,p.x);bottom=Math.max(bottom,p.y);}
  return [left-20,top-20,right-left+40,bottom-top+40];
}
export function svgFile(s,defs){
  const [x,y,w,h]=bounds(s,defs);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+[x,y,w,h].join(' ')+'" font-family="sans-serif" stroke-linecap="round" stroke-linejoin="round"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="white"/>'+artwork(s,defs)+'</svg>';
}
