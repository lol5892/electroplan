import {dimensions,endpoints,route} from './model.mjs';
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
const style=o=>' color="'+esc(o.color??'#202c40')+'" stroke="currentColor" stroke-width="'+(o.width??2)+'" fill="'+esc(o.fill??'none')+'"'+(o.dash?' stroke-dasharray="8 5"':'');
const selectedColor=(o,yes)=>yes?{...o,color:'#1566db'}:o;
export function item(o,defs,selected=false,interactive=false){
  if(o.kind!=='symbol')return '<g '+(interactive?'data-item="'+esc(o.id)+'" ':'')+style(selectedColor(o,selected))+'>'+shape(o)+'</g>';
  const d=defs.get(o.symbol);
  if(!d)return '';
  const data=interactive?'data-item="'+esc(o.id)+'" ':'';
  const radius=Math.max(22,...d.pins.map(p=>Math.abs(p.x)+5));
  const height=Math.max(26,...d.pins.map(p=>Math.abs(p.y)+8));
  return '<g '+data+style(selectedColor(o,selected))+' transform="translate('+o.x+' '+o.y+') rotate('+o.angle+') scale('+o.size*o.sx+' '+o.size*o.sy+')">'+
    (interactive?'<rect x="'+(-radius)+'" y="'+(-height)+'" width="'+(radius*2)+'" height="'+(height*2)+'" fill="transparent" stroke="none"/>':'')+
    d.shapes.map(shape).join('')+'</g><g '+data+style(selectedColor(o,selected))+' pointer-events="none">'+shape({kind:'text',x:o.x+8,y:o.y-23,text:o.ref})+'</g>';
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
      const r=Math.max(45,...(d?.pins??[]).map(p=>Math.hypot(p.x,p.y)+8))*o.size;
      ps.push({x:o.x-r,y:o.y-r},{x:o.x+r+String(o.ref).length*7,y:o.y+r});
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
