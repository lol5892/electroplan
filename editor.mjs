import {id,point,snap,zoom,component,transform,dimensions,endpoints,route,nearestOnPath,key,network} from './model.mjs';
import {definitions} from './symbols.mjs';
import {artwork,bounds,item,poly} from './render.mjs';

export function editor(svg,api){
  let mode='select',selected=new Set(),placement=null,draw=null,wire=null,gesture=null,pointers=new Map(),hover=null,timer,lastTap,frame;
  let view={...api.sheet().view};
  let scene,overlay,world,grid,pattern,paper,info,projectSnapshot,symbolDefinitions;
  svg.innerHTML='<defs><pattern id="grid" patternUnits="userSpaceOnUse"><path fill="none" stroke="#c9d6e5"/></pattern></defs><rect width="100%" height="100%" class="background"/><g id="world"><rect id="paper" fill="#fff"/><rect id="gridarea" fill="url(#grid)" pointer-events="none"/><g id="scene"/><g id="overlay" pointer-events="none"/></g>';
  world=svg.querySelector('#world');scene=svg.querySelector('#scene');overlay=svg.querySelector('#overlay');
  pattern=svg.querySelector('#grid');paper=svg.querySelector('#paper');grid=svg.querySelector('#gridarea');
  const defs=()=>{
    const current=api.project();
    if(current!==projectSnapshot){projectSnapshot=current;symbolDefinitions=definitions(current);}
    return symbolDefinitions;
  };
  function refresh(){
    const s=api.sheet();
    scene.innerHTML=artwork(s,defs(),selected,true);schedule();
  }
  function schedule(){if(frame===undefined)frame=requestAnimationFrame(paint);}
  function paint(){
    frame=undefined;
    const s=api.sheet(),k=view.k,w=svg.clientWidth,h=svg.clientHeight,fmt=dimensions(s);
    world.setAttribute('transform','translate('+view.x+' '+view.y+') scale('+k+')');
    paper.setAttribute('width',fmt?.[0]??0);paper.setAttribute('height',fmt?.[1]??0);
    let step=s.grid;while(step*k<9)step*=2;
    pattern.setAttribute('width',step);pattern.setAttribute('height',step);
    pattern.firstElementChild.setAttribute('d','M '+step+' 0 H 0 V '+step);
    pattern.firstElementChild.setAttribute('stroke-width',.75/k);
    const start=local(point(0,0));grid.setAttribute('x',start.x);grid.setAttribute('y',start.y);
    grid.setAttribute('width',w/k);grid.setAttribute('height',h/k);
    let html='';
    if(gesture?.kind==='segment'&&gesture.via){
      const w=s.wires.find(w=>w.id===gesture.wireId);
      if(w)html+='<g fill="none" stroke="#1269bc" stroke-width="3">'+poly(route({...w,via:gesture.via},endpoints(s),defs()))+'</g>';
    }
    if(gesture?.kind==='drag'&&gesture.delta){
      const {delta,ids}=gesture,moved={...s,items:s.items.map(o=>ids.has(o.id)?translate(o,delta):o)};
      scene.style.opacity='.24';
      html+='<g>'+artwork({...moved,items:moved.items.filter(o=>ids.has(o.id)),wires:moved.wires.filter(v=>ids.has(v.a.item)||ids.has(v.b.item))},defs(),selected)+'</g>';
    }else scene.style.opacity='';
    const rot=selected.size===1&&mode==='select'&&s.items.find(o=>selected.has(o.id)&&o.kind==='symbol'&&!o.locked);
    if(rot){
      const distance=52/k,angle=((gesture?.kind==='turn'?gesture.angle:rot.angle)-90)*Math.PI/180;
      const x=rot.x+distance*Math.cos(angle),y=rot.y+distance*Math.sin(angle);
      if(gesture?.kind==='turn')html+=item({...rot,angle:gesture.angle},defs(),true);
      html+='<path d="M '+rot.x+' '+rot.y+' L '+x+' '+y+'" stroke="#2875bb" vector-effect="non-scaling-stroke"/><circle cx="'+x+'" cy="'+y+'" r="'+8/k+'" fill="#2673b5"/><circle data-turn="1" cx="'+x+'" cy="'+y+'" r="'+22/k+'" fill="transparent" pointer-events="all"/>';
    }
    if(gesture?.kind==='box'&&hover){
      const a=gesture.start,z=local(hover);
      html+='<rect x="'+Math.min(a.x,z.x)+'" y="'+Math.min(a.y,z.y)+'" width="'+Math.abs(a.x-z.x)+'" height="'+Math.abs(a.y-z.y)+'" fill="#1566db22" stroke="#1566db" vector-effect="non-scaling-stroke"/>';
    }
    if(placement&&hover){
      const p=snap(local(hover),s);
      html+='<g opacity=".6">'+item({...placement,...p},defs(),true)+'</g>';
    }
    if(mode==='wire'&&hover){
      const p=local(hover),target=contact(p,true),a=wire&&(wire.start.p);
      const tip=target?.p??snap(p,s);
      if(a){
        const pts=[a,...wire.via,tip].flatMap((v,i,arr)=>i?[point(v.x,arr[i-1].y),v]:[v]);
        html+='<g stroke="#1566db" stroke-width="2" stroke-dasharray="5 4" fill="none">'+poly(pts)+'</g>';
      }
      if(target)html+='<circle cx="'+tip.x+'" cy="'+tip.y+'" r="'+(8/k)+'" fill="#1566db33" stroke="#1566db" stroke-width="'+(2/k)+'"/>';
      if(pointers.size===1){
        const screenX=Math.min(Math.max(hover.x-42,2),Math.max(2,w-86));
        const screenY=hover.y>=105?hover.y-101:Math.min(h-68,hover.y+34);
        const lens=local(point(screenX,screenY)),width=84/k,height=64/k;
        const vx=tip.x-width/4,vy=tip.y-height/4;
        html+='<svg x="'+lens.x+'" y="'+lens.y+'" width="'+width+'" height="'+height+'" viewBox="'+[vx,vy,width/2,height/2].join(' ')+'"><rect x="'+vx+'" y="'+vy+'" width="100%" height="100%" fill="white" stroke="#2673b5"/><use href="#scene"/><circle cx="'+tip.x+'" cy="'+tip.y+'" r="'+3/k+'" fill="none" stroke="#2673b5" stroke-width="'+1/k+'"/></svg>';
      }
    }
    if(draw?.points.length&&hover)html+='<g fill="none" stroke="#1566db" stroke-width="2">'+poly([...draw.points,snap(local(hover),s)])+'</g>';
    overlay.innerHTML=html;
    const p=hover&&local(hover),message=Math.round(k*100)+'%'+(p?' · '+Math.round(p.x)+', '+Math.round(p.y):'');
    if(info!==message){info=message;api.status(message);}
  }
  const screen=e=>{const r=svg.getBoundingClientRect();return point(e.clientX-r.left,e.clientY-r.top)};
  const local=p=>point((p.x-view.x)/view.k,(p.y-view.y)/view.k);
  const delta=(a,b)=>point(b.x-a.x,b.y-a.y);
  function translate(o,d){
    return o.points?{...o,points:o.points.map(p=>point(p.x+d.x,p.y+d.y))}:{...o,x:o.x+d.x,y:o.y+d.y};
  }
  function contact(p,allowWire){
    const s=api.sheet(),d=defs();
    let best=null,limit=16/view.k;
    const consider=(pos,data)=>{
      const dist=Math.hypot(p.x-pos.x,p.y-pos.y);
      if(dist<=limit){best={p:pos,...data};limit=dist;}
    };
    for(const o of s.items)if(o.kind==='symbol'&&!o.hidden)for(const pin of d.get(o.symbol)?.pins??[])consider(transform(o,pin),{e:{item:o.id,pin:pin.id}});
    for(const n of s.nodes)consider(n,{e:{node:n.id}});
    if(!best&&allowWire){
      const resolve=endpoints(s);
      for(const w of s.wires){const pts=route(w,resolve,d),a=nearestOnPath(pts,p);if(a)consider(point(a.x,a.y),{split:w.id,segment:a.i,pts});}
    }
    return best;
  }
  function targetEndpoint(s,target){
    if(target.e)return target.e;
    const n={id:id(),...target.p},w=s.wires.find(w=>w.id===target.split),pts=target.pts,i=target.segment;
    s.nodes.push(n);
    s.wires.splice(s.wires.indexOf(w),1,{...w,b:{node:n.id},via:pts.slice(1,i)},{...w,id:id(),a:{node:n.id},via:pts.slice(i,-1)});
    return {node:n.id};
  }
  function wireTap(p){
    const t=contact(p,true);
    if(!wire&&!t){api.notice('Коснитесь контакта или провода');return;}
    if(wire&&!t){wire.via.push(snap(p,api.sheet()));schedule();return;}
    if(!wire){wire={start:t,via:[]};api.notice('Укажите конечный контакт или точки маршрута');return;}
    if(t.e&&wire.start.e&&key(t.e)===key(wire.start.e))return;
    if(t.split&&t.split===wire.start.split){api.notice('Выберите другой провод или контакт');return;}
    api.edit(s=>{
      const a=targetEndpoint(s,wire.start),b=targetEndpoint(s,t);
      s.wires.push({id:id(),a,b,via:wire.via,color:'#24334a',width:2,label:''});
    });
    wire=null;refresh();
  }
  function drawTap(p){
    const q=snap(p,api.sheet());
    if(mode==='text'){api.text(value=>api.edit(s=>s.items.push({id:id(),kind:'text',...q,text:value})));return;}
    if(!draw){draw={points:[q]};api.notice('Укажите следующую точку');return;}
    draw.points.push(q);
    if(['polyline','polygon'].includes(mode)){schedule();return;}
    finishDrawing();
  }
  function finishDrawing(){
    if(!draw||draw.points.length<2)return;
    const {points}=draw,[a,b]=points;
    const base={id:id(),color:'#202c40',width:2};
    let o;
    if(['line','polyline','dash','arrow','polygon'].includes(mode)){
      if(mode==='polygon'&&points.length<3)return;
      o={...base,kind:['arrow','polygon'].includes(mode)?mode:'path',points,dash:mode==='dash',fill:mode==='polygon'?'#e8f0fc':'none'};
    }else{
      const w=Math.abs(b.x-a.x),h=Math.abs(b.y-a.y),round=['ellipse','circle','arc'].includes(mode);
      o={...base,kind:mode==='circle'?'ellipse':mode,x:round?(a.x+b.x)/2:Math.min(a.x,b.x),y:round?(a.y+b.y)/2:Math.min(a.y,b.y),w:round?w/2:w,h:mode==='circle'?w/2:round?h/2:h};
    }
    draw=null;api.edit(s=>s.items.push(o));select([o.id]);
  }
  function select(ids){selected=new Set(ids);api.selection([...selected]);refresh();}
  function groupIds(o){return o?.group?api.sheet().items.filter(a=>a.group===o.group).map(a=>a.id):o?[o.id]:[];}
  const midpoint=(a,b)=>point((a.x+b.x)/2,(a.y+b.y)/2);
  function pinchStart(){
    const [a,b]=pointers.values(),m=midpoint(a,b);
    gesture={kind:'pinch',view:{...view},m,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  svg.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    const p=screen(e);hover=p;
    const hit=e.target.closest('[data-item],[data-wire]');
    const itemId=hit?.dataset.item,wireId=hit?.dataset.wire;
    svg.setPointerCapture(e.pointerId);pointers.set(e.pointerId,p);clearTimeout(timer);
    if(pointers.size===2){pinchStart();schedule();return;}
    if(pointers.size>2)return;
    const o=api.sheet().items.find(o=>o.id===itemId);
    gesture={kind:'pending',start:local(p),p,origin:{...view},itemId,wireId,o};
    if(e.target.closest('[data-turn]')){
      const target=api.sheet().items.find(o=>selected.has(o.id));
      if(target){gesture={kind:'turn',o:target,angle:target.angle,p};schedule();return;}
    }
    if(mode==='select'&&(o||wireId))timer=setTimeout(()=>{
      gesture.kind='ignore';select(o?groupIds(o):[wireId]);api.context();navigator.vibrate?.(12);
    },530);
    schedule();
  };
  svg.onpointermove=e=>{
    const p=screen(e);hover=p;
    if(!pointers.has(e.pointerId)){schedule();return;}
    pointers.set(e.pointerId,p);
    if(gesture?.kind==='pinch'&&pointers.size>=2){
      const [a,b]=pointers.values();
      view=zoom(gesture.view,gesture.m,midpoint(a,b),gesture.view.k*Math.hypot(a.x-b.x,a.y-b.y)/gesture.d);schedule();return;
    }
    if(!gesture||['ignore','pinch'].includes(gesture.kind))return;
    if(gesture.kind==='turn'){
      const q=local(p),o=gesture.o,step=api.sheet().angleSnap??0;
      let angle=(Math.atan2(q.y-o.y,q.x-o.x)*180/Math.PI+450)%360;
      gesture.angle=step?Math.round(angle/step)*step%360:Math.round(angle*10)/10;
      schedule();return;
    }
    const d=delta(gesture.p,p);
    if(gesture.kind==='pending'&&Math.hypot(d.x,d.y)>7){
      clearTimeout(timer);
      if(mode==='wire')gesture.kind='precisionWire';
      else if(mode==='box')gesture.kind='box';
      else if(mode==='select'&&gesture.wireId&&selected.has(gesture.wireId)){
        const wire=api.sheet().wires.find(w=>w.id===gesture.wireId);
        const path=route(wire,endpoints(api.sheet()),defs()),hit=nearestOnPath(path,gesture.start);
        if(hit){gesture.kind='segment';gesture.path=path;gesture.index=hit.i;}
      }
      else if(mode==='select'&&gesture.o&&!gesture.o.locked){
        const ids=selected.has(gesture.itemId)?[...selected]:groupIds(gesture.o);
        select(ids);gesture.ids=new Set(ids.filter(i=>!api.sheet().items.find(o=>o.id===i)?.locked));gesture.kind='drag';
      }else if(mode==='pan'||mode==='select'&&!gesture.itemId&&!gesture.wireId)gesture.kind='pan';
      else gesture.kind='ignore';
    }
    if(gesture.kind==='pan')view={...gesture.origin,x:gesture.origin.x+d.x,y:gesture.origin.y+d.y};
    if(gesture.kind==='segment'){
      const i=gesture.index,pts=gesture.path,p=snap(local(hover),api.sheet()),a=pts[i-1],b=pts[i];
      const horizontal=Math.abs(a.y-b.y)<1e-8;
      const moved=[a,b].map(q=>horizontal?point(q.x,p.y):point(p.x,q.y));
      gesture.via=[...pts.slice(1,i),...moved,...pts.slice(i,-1)];
    }
    if(gesture.kind==='drag'){
      const s=api.sheet(),dd=point(d.x/view.k,d.y/view.k);
      gesture.delta=s.snap?snap(dd,s):dd;
    }
    schedule();
  };
  function end(e,cancel){
    if(!pointers.delete(e.pointerId))return;
    clearTimeout(timer);
    const g=gesture;
    if(pointers.size){if(pointers.size===2)pinchStart();else gesture={kind:'ignore'};return;}
    gesture=null;
    if(g?.kind==='pan'||g?.kind==='pinch'||g?.kind==='ignore')api.view(view);
    if(cancel||!g){schedule();return;}
    if(g.kind==='segment'&&g.via)api.edit(s=>{s.wires.find(w=>w.id===g.wireId).via=g.via;});
    if(g.kind==='precisionWire'){wireTap(local(screen(e)));schedule();return;}
    if(g.kind==='turn'){api.edit(s=>{s.items.find(o=>o.id===g.o.id).angle=g.angle;});schedule();return;}
    const released=screen(e),p=local(released);
    if(g.kind==='drag'&&g.delta&&(g.delta.x||g.delta.y))api.edit(s=>{s.items=s.items.map(o=>g.ids.has(o.id)?translate(o,g.delta):o);});
    if(g.kind==='box'){
      const a=g.start;
      select(api.sheet().items.filter(o=>{const t=o.points?.[0]??o;return t.x>=Math.min(a.x,p.x)&&t.x<=Math.max(a.x,p.x)&&t.y>=Math.min(a.y,p.y)&&t.y<=Math.max(a.y,p.y);}).map(o=>o.id));
    }
    if(g.kind==='pending'&&Math.hypot(released.x-g.p.x,released.y-g.p.y)<=7){
      if(mode==='place'){
        const def=defs().get(placement.symbol);
        let o;api.edit((s,project)=>{o=component(def,snap(p,s),project.pages);o.angle=placement.angle;s.items.push(o);});
        api.placed(def.id);
        placement=null;mode='select';api.mode(mode);select([o.id]);
      }else if(mode==='wire')wireTap(p);
      else if(mode==='select'){
        const current=g.itemId??g.wireId,now=performance.now();
        select(g.o?groupIds(g.o):current?[current]:[]);
        if(current&&lastTap?.id===current&&now-lastTap.time<350){api.properties();lastTap=null;}
        else lastTap={id:current,time:now};
      }else if(!['box','pan'].includes(mode))drawTap(p);
    }
    schedule();
  }
  svg.onpointerup=e=>end(e,false);
  svg.onpointercancel=e=>end(e,true);
  svg.onlostpointercapture=e=>end(e,true);
  svg.oncontextmenu=e=>e.preventDefault();
  const resize=new ResizeObserver(schedule);
  resize.observe(svg);
  svg.onwheel=e=>{e.preventDefault();const p=screen(e);view=zoom(view,p,p,view.k*Math.exp(-e.deltaY*.002));api.view(view);schedule();};
  refresh();
  return {
    refresh,select,finishDrawing,translate,dispose(){resize.disconnect();clearTimeout(timer);if(frame!==undefined)cancelAnimationFrame(frame);},
    mode(next,def,angle=0){mode=next;placement=def?component(def,point(0,0),api.project().pages):null;if(placement)placement.angle=angle;wire=null;draw=null;api.mode(mode);schedule();},
    fit(){
      const [x,y,w,h]=bounds(api.sheet(),defs()),k=Math.min(10,Math.max(.1,Math.min((svg.clientWidth-32)/w,(svg.clientHeight-32)/h)));
      view={x:(svg.clientWidth-w*k)/2-x*k,y:(svg.clientHeight-h*k)/2-y*k,k};api.view(view);schedule();
    },
    zoom(r){const p=point(svg.clientWidth/2,svg.clientHeight/2);view=zoom(view,p,p,view.k*r);api.view(view);schedule();},
    net(){
      const s=api.sheet(),w=s.wires.find(w=>selected.has(w.id));
      if(w)select(network(s,w.a));
    }
  };
}
