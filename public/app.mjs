import {simulationLines,simulationPdf,simulationStatus} from './simulation-report.mjs';
import {componentRecord,replacementFor} from './registry.mjs';
import {readMeter} from './dc.mjs';
import {demoDescriptions,makeDemo} from './examples.mjs';
import {modelFor,coilTypes,contactTypes} from './automation.mjs';
import {all,save,remove,get,put,migrateProjects} from './storage.mjs';
import {id,page,project,history,component,point,renumber,transform} from './model.mjs';
import {builtin,definitions} from './symbols.mjs';
import {esc,shape,svgFile,bounds,artwork,symbolViewBox} from './render.mjs';
import {editor} from './editor.mjs';
import {pdf} from './pdf.mjs';
import {importProject,exportFile,png,deliver} from './io.mjs';

const app=document.querySelector('#app'),modal=document.querySelector('#modal'),toast=document.querySelector('#toast');
let projects=[],active=null,sheetId,engine,selected=[],view,noticeTimer,clip=null,query='',sort='date',theme='dark',library=[],lastAction='select';
const by=(q,root=app)=>root.querySelector(q);
let favorites=new Set(),recent=[];
const sheet=()=>active.value.pages.find(s=>s.id===sheetId)??active.value.pages[0];
const btn=(action,label,body=label,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+body+'</button>';
const paths={play:'M6 3l14 9-14 9z',back:'M19 12H5m6-6-6 6 6 6',plus:'M12 5v14M5 12h14',undo:'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10',redo:'m15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10',more:'M5 12h.01M12 12h.01M19 12h.01',select:'m5 3 14 10-7 1-3 7z',wire:'M4 18V8h15m-2-2 2 2-2 2M3 18h2',draw:'m5 18 2-5L17 3l4 4-10 10z',box:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',pan:'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',sheet:'M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h6',settings:'M5 6h14M5 12h14M5 18h14M9 4v4m6 2v4m-5 2v4',library:'M4 5h4v14H4zm6 0h4v14h-4zm6 1 3-1 4 13-3 1z',download:'M12 4v12m-5-5 5 5 5-5M5 20h14',close:'M6 6l12 12M18 6 6 18'};
const icon=n=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
const ib=(a,l,n=a)=>btn(a,l,icon(n),'icon');
const tools={select:'Выбор',wire:'Провод',pan:'Перемещение поля',box:'Выделение рамкой',place:'Размещение компонента',line:'Линия',polyline:'Ломаная',dash:'Пунктир',arrow:'Стрелка',rect:'Прямоугольник',circle:'Окружность',ellipse:'Эллипс',arc:'Дуга',polygon:'Многоугольник',text:'Текстовый блок',table:'Таблица',frame:'Рамка'};
function notice(s){toast.textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>toast.textContent='',2800);}
let saves=0, saveFailed=false;
function persist(p){
  const data=structuredClone(p);
  const i=projects.findIndex(x=>x.id===p.id);
  if(i<0)projects.push(data);else projects[i]=data;
  saves++;return save(data).catch(()=>{saveFailed=true;notice('Не удалось сохранить проект. Экспортируйте резервную копию.');}).finally(()=>{saves--;if(!saves)document.dispatchEvent(new Event('project-storage-idle'));});
}
function dialog(title,body,handler){
  if(modal.open)modal.close();
  modal.innerHTML='<header><h2>'+esc(title)+'</h2>'+ib('close','Закрыть')+'</header><section>'+body+'</section>';
  modal.onclick=e=>{
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(action==='close'||e.target===modal){modal.close();return;}
    if(action)Promise.resolve(handler?.(action,e.target)).catch(e=>notice(e.message));
  };
  modal.showModal();by('button',modal).focus({preventScroll:true});
}
const field=(n,name,value='',type='text')=>'<label>'+esc(name)+'<input name="'+n+'" type="'+type+'" value="'+esc(value)+'"></label>';
const buttons=rows=>'<div class="actions">'+rows.map(([a,l])=>btn(a,l)).join('')+'</div>';
function ask(title,label,value,fn){
  dialog(title,'<form>'+field('value',label,value)+btn('apply','Сохранить','Сохранить','primary')+'</form>',a=>{
    if(a==='apply'){const v=by('input',modal).value.trim();if(v){modal.close();fn(v);}}
  });
  by('form',modal).onsubmit=e=>{e.preventDefault();by('[data-action=apply]',modal).click();};
}
function confirmAction(title,fn){dialog(title,buttons([['yes','Удалить']]),a=>{if(a==='yes'){modal.close();fn();}});}
function start(p){
  const data=structuredClone(p);
  for(const def of library)if(!data.symbols.some(d=>d.id===def.id))data.symbols.push(def);
  active=history(data);sheetId=data.pages.some(s=>s.id===data.current)?data.current:data.pages[0].id;
  put('last',p.id).catch(()=>{});showEditor();
}
function newProject(name){
  const p=project(name);p.symbols=structuredClone(library);persist(p);start(p);
}
function projectRows(){
  const rows=projects.filter(p=>p.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'ru'):b.updated-a.updated);
  return rows.length?rows.map(p=>{
    const s=p.pages[0],preview=svgFile({...s,format:'∞'},definitions(p));
    const url='data:image/svg+xml,'+encodeURIComponent(preview);
    return '<article>'+btn('open:'+p.id,'Открыть '+p.name,'<img alt="" src="'+url+'"><span><strong>'+esc(p.name)+'</strong><small>'+p.pages.length+' лист. · '+new Date(p.updated).toLocaleDateString('ru-RU')+'</small></span>','project')+
      ib('project:'+p.id,'Действия проекта','more')+'</article>';
  }).join(''):'<div class="empty"><strong>'+(query?'Проекты не найдены':'Здесь будут ваши схемы')+'</strong><p>'+(query?'Попробуйте другое название.':'Создайте проект или откройте готовый шаблон.')+'</p></div>';
}
function home(){
  engine?.dispose();active=null;engine=null;put('last',null).catch(()=>{});
  app.className='home';
  app.innerHTML='<header class="brand"><span class="brandmark">'+icon('wire')+'</span><div><strong>ElectroPlan</strong><small>Редактор электрических схем</small></div>'+ib('settings','Настройки')+'</header><div class="homebody"><div class="heading"><h1>Мои проекты</h1>'+ib('import','Импорт резервной копии','download')+'</div><div class="filters"><input type="search" aria-label="Поиск проектов" placeholder="Поиск проектов" value="'+esc(query)+'"><select aria-label="Сортировка"><option value="date">По дате</option><option value="name">По имени</option></select></div><div id="projects">'+projectRows()+'</div></div><nav>'+btn('new','Новый проект',icon('plus')+' Новый проект','primary')+btn('library','Библиотека',icon('library')+' Библиотека')+btn('templates','Шаблоны',icon('sheet')+' Шаблоны')+'</nav><input type="file" id="import" accept=".eplan,application/json" hidden>';
  by('input[type=search]').oninput=e=>{query=e.target.value;by('#projects').innerHTML=projectRows();};
  by('select').value=sort;by('select').onchange=e=>{sort=e.target.value;by('#projects').innerHTML=projectRows();};
  by('#import').onchange=async e=>{try{const file=e.target.files[0];if(file){const p=await importProject(file);await persist(p);start(p);}}catch(e){notice(e.message);}finally{e.target.value='';}};
  app.onclick=e=>{
    const a=e.target.closest('[data-action]')?.dataset.action;
    if(a==='new')ask('Новый проект','Название','Новая схема',newProject);
    if(a==='import')by('#import').click();
    if(a==='settings')settings();
    if(a==='library')catalog(false);
    if(a==='templates')templates();
    if(a?.startsWith('open:'))start(projects.find(p=>p.id===a.slice(5)));
    if(a?.startsWith('project:'))projectMenu(projects.find(p=>p.id===a.slice(8)));
  };
}
function projectMenu(p){
  dialog(p.name,buttons([['rename','Переименовать'],['copy','Копировать'],['export','Экспорт .eplan'],['delete','Удалить']]),a=>{
    if(a==='rename')ask('Переименовать проект','Название',p.name,name=>{persist({...p,name,updated:Date.now()});home();});
    if(a==='copy'){persist({...structuredClone(p),id:id(),name:p.name+' — копия',updated:Date.now()});modal.close();home();}
    if(a==='export')return deliver(exportFile(p,p.pages[0],'eplan'),true);
    if(a==='delete')confirmAction('Удалить проект «'+p.name+'»?',async()=>{try{await remove(p.id);projects=projects.filter(x=>x.id!==p.id);home();}catch(e){notice(e.message);}});
  });
}
const appVersion='0.2-dev.6';
let updateStatus='Проверка обновлений запускается';
function showUpdateStatus(status){
  updateStatus=status;
  const output=by('[data-update-status]',modal);
  if(output)output.textContent=status;
}
function libraryEntries(projectSymbols=[]){
  return [...new Map([...builtin,...library,...projectSymbols].map(def=>[def.id,def])).values()];
}
function settings(){
  const records=libraryEntries().map(componentRecord);
  const count=predicate=>records.filter(predicate).length;
  const stats=[['Всего компонентов',records.length],
    ['Полностью проверено по ГОСТ',count(r=>r.normativeStatus==='verified'&&r.source?.edition.startsWith('ГОСТ'))],
    ['Частично проверено',count(r=>r.normativeStatus==='partial')],
    ['Не проверено',count(r=>r.normativeStatus==='unreviewed')],
    ['Поддерживают симуляцию',count(r=>r.electricalModel)]];
  const statistics='<details><summary>Статистика библиотеки</summary><dl class="library-stats">'+stats.map(([label,n])=>'<dt>'+label+'</dt><dd>'+n+'</dd>').join('')+'</dl></details>';
  dialog('Настройки',buttons([['dark','Тёмная тема'],['light','Светлая тема']])+'<p>ElectroPlan v'+appVersion+'</p><p role="status" data-update-status>'+esc(updateStatus)+'</p>'+statistics+'<p>Установка на iPhone через Safari: «Поделиться» → «На экран Домой».</p>',a=>{
    theme=a;document.documentElement.dataset.theme=a;put('theme',a).catch(()=>{});modal.close();
  });
}
function catalog(insert){
  const entries=libraryEntries(insert?active.value.symbols:[]);
  const numbers=new Map(entries.map((d,i)=>[d.id,'№'+String(i+1).padStart(3,'0')]));
  const defs=entries.filter(d=>!replacementFor(d.id));
  const byId=new Map(defs.map(d=>[d.id,d]));
  const records=new Map(defs.map(d=>[d.id,componentRecord(d)]));
  const category=d=>records.get(d.id).category;
  const groups=[...new Set(defs.map(category))];
  const subcategory=d=>d.subcategory||'Префикс '+d.prefix;
  const picker=[{label:'Все',count:defs.length}];
  for(const group of groups){
    const members=defs.filter(d=>category(d)===group);
    picker.push({group,label:group,count:members.length});
    for(const sub of new Set(members.map(subcategory))){
      picker.push({group,sub,label:sub,count:members.filter(d=>subcategory(d)===sub).length});
    }
  }
  let group='',sub='',list=false;
  const normalize=value=>value.toLocaleLowerCase('ru').replaceAll('ё','е');
  let tab='all';
  function refresh(){
    const terms=normalize(by('input',modal).value).trim().split(/\s+/);
    by('.catalog',modal).classList.toggle('list-view',list);
    const source=tab==='recent'?recent.map(id=>byId.get(id)).filter(Boolean):tab==='favorites'?entries:defs;
    const matches=source.filter(d=>
      (tab!=='favorites'||favorites.has(d.id))&&
      (!group||category(d)===group)&&(!sub||subcategory(d)===sub)&&
      terms.every(term=>normalize([numbers.get(d.id),d.name,d.prefix,category(d),records.get(d.id).technicalName,...records.get(d.id).synonyms].join(' ')).includes(term))
    );
    by('.catalog-count',modal).textContent='Найдено: '+matches.length;
    by('.catalog',modal).innerHTML=matches.map(d=>{
      const checked=favorites.has(d.id);
      return '<article class="catalog-card">'+btn('sym:'+d.id,d.name,
        '<svg viewBox="'+symbolViewBox(d).join(' ')+'" width="66" height="62" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'+d.shapes.map(shape).join('')+'</svg><span><small class="catalog-number">'+numbers.get(d.id)+'</small>'+esc(records.get(d.id).technicalName)+'</span>','symbol')+
        '<button type="button" class="favorite" aria-pressed="'+checked+'" aria-label="'+esc((checked?'Убрать из избранного: ':'В избранное: ')+d.name)+'" data-action="favorite:'+esc(d.id)+'">'+(checked?'★':'☆')+'</button>'+btn('info:'+d.id,'Сведения: '+d.name,'ⓘ','favorite')+'</article>';
    }).join('')||'<p>Компоненты не найдены.</p>';
    for(const button of modal.querySelectorAll('.catalog-tabs button')){
      const selected=button.dataset.action==='tab:'+tab;
      button.classList.toggle('on',selected);
      button.setAttribute('aria-pressed',selected);
    }
  }
  dialog('Библиотека компонентов · '+defs.length,'<div class="filters"><input type="search" placeholder="Поиск обозначений" aria-label="Поиск обозначений"></div><details class="category-picker"><summary>Категория · <span>Все</span></summary>'+'<div class="category-options">'+picker.filter(p=>!p.sub).map(p=>{
    const i=picker.indexOf(p);
    const item=btn('group:'+i,p.label+' ('+p.count+')');
    const children=picker.filter(child=>child.sub&&child.group===p.group);
    return children.length?'<details><summary>'+esc(p.label)+' ('+p.count+')</summary>'+item+children.map(child=>btn('group:'+picker.indexOf(child),child.label+' ('+child.count+')')).join('')+'</details>':item;
  }).join('')+'</div>'+'</details><div>'+btn('layout','Список / сетка')+'</div><div class="catalog-tabs">'+buttons([['tab:all','Все'],['tab:favorites','Избранное'],['tab:recent','Недавние']])+'</div>'+(insert?field('placementAngle','Угол размещения, °',0,'number'):'')+btn('custom','Создать обозначение')+'<output class="catalog-count" aria-live="polite"></output><div class="catalog"></div>',a=>{
    if(a==='layout'){list=!list;refresh();return;}
    if(a.startsWith('group:')){
      const entry=picker[Number(a.slice(6))];
      group=entry.group??'';sub=entry.sub??'';
      by('.category-picker > summary span',modal).textContent=entry.label+' ('+entry.count+')';
      by('.category-picker',modal).open=false;refresh();return;
    }
    if(a==='custom'){custom(insert);return;}
    if(a.startsWith('tab:')){tab=a.slice(4);refresh();return;}
    if(a.startsWith('info:')){const def=byId.get(a.slice(5));if(def)symbolDetail(def,insert);return;}
    if(a.startsWith('favorite:')){
      const id=a.slice(9);
      if(favorites.has(id))favorites.delete(id);else favorites.add(id);
      put('favorites',[...favorites]).catch(()=>notice('Не удалось сохранить избранное'));
      refresh();
      [...modal.querySelectorAll('.favorite')].find(button=>button.dataset.action===a)?.focus({preventScroll:true});
      return;
    }
    const def=byId.get(a.slice(4));if(!def)return;
    if(insert){modal.close();engine.mode('place',def,Number(by('[name=placementAngle]',modal).value)||0);notice('Коснитесь места размещения');}
    else symbolDetail(def);
  });
  by('input[type=search]',modal).oninput=refresh;
  refresh();
}
function symbolDetail(def,insert=false){
  const r=componentRecord(def);
  const source=r.source?'<p>'+esc(r.source.edition+' · '+r.source.reference)+'</p>':'';
  const replacement=r.replacedBy?'<p>Устаревшее обозначение сохранено для совместимости. Используйте '+esc(componentRecord(builtin.find(d=>d.id===r.replacedBy)).technicalName)+'.</p>':'';
  const representation={
    'gost-confirmed':'Общее УГО проверено по ГОСТ',
  'net-label':'Метка проводника',
    'gost-reference':'Графика частично сверена по ГОСТ',
    functional:'Функциональный блок с условными метками',
    unconfirmed:'Обозначение ожидает подтверждения',
    user:'Пользовательское обозначение'
  }[r.representation];
  const terminals=r.terminals.map(t=>'<li>'+esc(t.label)+' (#'+esc(t.id)+')</li>').join('');
  const box=symbolViewBox(def);
  const width=Math.max(260,box[2]*2);
  const graphic='<details><summary>Увеличенное обозначение</summary><div style="overflow:auto"><svg viewBox="'+box.join(' ')+'" width="'+width+'" height="'+width*box[3]/box[2]+'" fill="none" stroke="currentColor" stroke-width="2">'+def.shapes.map(shape).join('')+'</svg></div></details>';
  dialog(r.technicalName,'<p>Обозначение: '+esc(r.prefix)+'</p>'+graphic+'<details><summary>Выводы ('+r.terminals.length+')</summary><ol>'+terminals+'</ol></details><p>'+esc(representation)+'</p>'+source+replacement+'<p>'+esc(r.limitations)+'</p><p>'+(r.electricalModel?'Поддерживается в пределах модели постоянного тока.':'Модель симуляции отсутствует.')+'</p>'+buttons([['return','К библиотеке'],['variant','Создать вариант']]),a=>{
    if(a==='return')catalog(insert);
    if(a==='variant')custom(insert,def);
  });
}
function custom(insert,initial){
  const shapes=structuredClone(initial?.shapes??[]),pins=structuredClone(initial?.pins??[]);
  let first=null;
  dialog('Конструктор обозначения',field('name','Название',initial?initial.name+' — вариант':'')+field('prefix','Префикс',initial?.prefix??'X')+
    '<select aria-label="Инструмент конструктора"><option value="line">Линия</option><option value="rect">Прямоугольник</option><option value="ellipse">Эллипс</option><option value="pin">Контакт</option></select><svg class="constructor" viewBox="-100 -65 200 130" aria-label="Поле конструктора"></svg>'+buttons([['undo','Убрать последнее'],['save','Сохранить обозначение']]),a=>{
    if(a==='undo'){const entry=edits.pop();if(entry)entry.pop();first=null;paint();return;}
    if(a==='save'){
      const name=by('[name=name]',modal).value.trim(),prefix=by('[name=prefix]',modal).value.trim();
      if(!name||!prefix||!shapes.length){notice('Укажите название, префикс и нарисуйте обозначение');return;}
      const def={id:id(),name,prefix,category:'Личная библиотека',shapes,pins};
      library.push(def);put('symbols',library).catch(()=>notice('Не удалось сохранить личную библиотеку'));
      if(active)edit((s,p)=>p.symbols.push(def));
      modal.close();if(insert)engine.mode('place',def);
    }
  });
  const svg=by('.constructor',modal),edits=[];
  function paint(){
    svg.innerHTML='<defs><pattern id="customgrid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10V0H10" fill="none" stroke="#d2dfec"/></pattern></defs><rect x="-100" y="-65" width="200" height="130" fill="url(#customgrid)"/><g fill="none" stroke="#263950" stroke-width="2">'+shapes.map(shape).join('')+'</g>'+
      pins.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="3" fill="#1a66dd"/><text x="'+(p.x+4)+'" y="'+(p.y-4)+'" font-size="8">'+esc(p.label)+'</text>').join('')+
      (first?'<circle cx="'+first.x+'" cy="'+first.y+'" r="2" fill="#1566db"/>':'');
  }
  paint();
  svg.onclick=e=>{
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),q=point(Math.round(p.x/5)*5,Math.round(p.y/5)*5),mode=by('select',modal).value;
    if(mode==='pin'){
      const label=prompt('Номер контакта',String(pins.length+1));
      if(label){pins.push({id:id(),...q,label});edits.push(pins);}
    }else if(!first)first=q;
    else{
      const w=Math.abs(q.x-first.x),h=Math.abs(q.y-first.y);
      shapes.push(mode==='line'?{kind:'path',points:[first,q]}:mode==='rect'?{kind:mode,x:Math.min(first.x,q.x),y:Math.min(first.y,q.y),w,h}:{kind:mode,x:(first.x+q.x)/2,y:(first.y+q.y)/2,w:w/2,h:h/2});
      edits.push(shapes);first=null;
    }
    paint();
  };
  by('select',modal).onchange=()=>{first=null;paint();};
}
const examples={
  'Цепь освещения':[['battery','switch','lamp'],[[0,2,1,1],[1,2,2,1],[2,2,0,1]]],
  'Светодиодная цепь':[['battery','resistor','led'],[[0,2,1,1],[1,2,2,1],[2,2,0,1]]]
};
function templates(){
  dialog('Шаблоны схем','<p>Демонстрационные схемы требуют инженерной проверки перед практическим применением.</p>'+buttons([...Object.keys(examples),...demoDescriptions.keys()].map(n=>[n,n])),a=>{
    if(demoDescriptions.has(a)){const p=makeDemo(a);modal.close();persist(p);start(p);engine.fit();notice(demoDescriptions.get(a));return;}
    const ex=examples[a];if(!ex)return;
    const p=project(a),s=p.pages[0],d=definitions(p);
    s.items=ex[0].map((n,i)=>component(d.get(n),point(i*120,80),p.pages));
    s.wires=ex[1].map(([a,b,c,d],i)=>({id:id(),a:{item:s.items[a].id,pin:String(b)},b:{item:s.items[c].id,pin:String(d)},via:i===2?[point(300,150),point(-60,150),point(-60,80)]:[],width:2,color:'#293b54'}));
    modal.close();persist(p);start(p);engine.fit();
  });
}
function edit(action){
  const p=structuredClone(active.value),s=p.pages.find(s=>s.id===sheet().id);
  s.view={...view};p.current=s.id;action(s,p);p.updated=Date.now();
  if(!p.pages.some(page=>page.id===p.current))p.current=p.pages[0].id;
  if(!p.pages.some(page=>page.id===sheetId)){
    sheetId=p.current;active.commit(p);persist(p);showEditor();return;
  }
  active.commit(p);persist(p);engine.refresh();sync();
}
function sync(){
  by('[data-action=undo]').disabled=!active.canUndo;by('[data-action=redo]').disabled=!active.canRedo;
  by('#sheet-name').textContent=sheet().name;
  by('.editor-title').textContent=active.value.name;
}
function showEditor(){
  engine?.dispose();
  selected=[];view={...sheet().view};lastAction='select';
  app.className='editor';
  app.innerHTML='<header class="editbar">'+ib('home','Мои проекты','back')+'<div class="editor-title"></div>'+ib('undo','Отменить')+ib('redo','Повторить')+ib('menu','Меню проекта','more')+'</header><div class="workspace"><svg id="draft" aria-label="Рабочее поле" xmlns="http://www.w3.org/2000/svg"></svg><div class="zoom">'+ib('fit','Вся схема')+btn('zoom-in','Увеличить','+','icon')+btn('zoom-out','Уменьшить','−','icon')+'</div></div><div class="status">'+btn('sheets','Листы',icon('sheet')+' <span id="sheet-name"></span>')+'<span id="mode"></span><output></output></div><nav class="toolstrip">'+[['select','Выбор','select'],['library','Компонент','plus'],['wire','Провод','wire'],['context','Правка','more'],['simulate','Симуляция','play']].map(([a,l,n])=>btn(a,l,icon(n)+'<small>'+l+'</small>')).join('')+'</nav>';
  engine=editor(by('#draft'),{
    project:()=>active.value,sheet,edit,notice,properties,context,
    placed:id=>{recent=[id,...recent.filter(value=>value!==id)].slice(0,24);put('recent',recent).catch(()=>{});},
    text:fn=>{
      dialog('Текстовый блок','<textarea aria-label="Текст"></textarea>'+buttons([['apply','Добавить']]),()=>{const t=by('textarea',modal).value;if(t.trim()){modal.close();fn(t);}});
    },
    status:s=>by('output').textContent=s,
    selection:ids=>{selected=ids;by('[data-action=context]').disabled=!ids.length;},
    mode:m=>{lastAction=m;by('#mode').textContent=tools[m];for(const a of app.querySelectorAll('.toolstrip button'))a.classList.toggle('on',a.dataset.action===m||(m==='place'&&a.dataset.action==='library')||(!['select','wire','pan','box','place'].includes(m)&&a.dataset.action==='draw'));},
    view:v=>{
      view=v;
      const data=structuredClone(active.value);data.pages.find(s=>s.id===sheet().id).view=v;data.current=sheet().id;
      persist(data);
    }
  });
  engine.mode('select');engine.select([]);sync();
  app.onclick=e=>{
    const a=e.target.closest('[data-action]')?.dataset.action;
    if(a==='home')home();
    if(a==='fit')engine.fit();
    if(a==='zoom-in')engine.zoom(1.25);
    if(a==='zoom-out')engine.zoom(.8);
    if(['select','wire','box','pan'].includes(a))engine.mode(a);
    if(a==='library')catalog(true);
    if(a==='context')context();
    if(a==='draw')drawMenu();
    if(a==='simulate')simulation();
    if(a==='menu')editorMenu();
    if(a==='sheets')sheets();
    if(a==='undo'||a==='redo'){
      active[a]();
      const data=structuredClone(active.value);
      const shown=data.pages.find(p=>p.id===sheetId);
      if(shown)shown.view={...view};
      data.current=shown?.id??data.pages[0].id;data.updated=Date.now();persist(data);
      if(!active.value.pages.some(p=>p.id===sheetId)){sheetId=active.value.pages[0].id;showEditor();}
      else{engine.mode('select');engine.select([]);sync();}
    }
  };
}
function drawMenu(){
  const modes=Object.entries(tools).slice(5);
  dialog('Графические инструменты',buttons([...modes,['finish','Завершить фигуру']]),a=>{
    modal.close();if(a==='finish')engine.finishDrawing();else{engine.mode(a);notice('Укажите точки на листе');}
  });
}
const props=[['ref','Позиционное обозначение'],['name','Наименование'],['model','Модель'],['manufacturer','Производитель'],['voltage','Номинальное напряжение'],['current','Номинальный ток'],['power','Мощность'],['comment','Комментарий'],['device','Связь с устройством']];
function properties(){
  const s=sheet(),o=[...s.items,...s.wires].find(o=>o.id===selected[0]);if(!o)return;
  const wire=s.wires.includes(o),symbol=o.kind==='symbol',locked=o.locked;
  const fields=symbol?props:wire?[['label','Маркировка'],['number','Номер провода'],['section','Сечение'],['material','Материал']]:o.kind==='text'?[['text','Текст']]:[];
  const def=symbol?definitions(active.value).get(o.symbol):null;
  const link=symbol&&contactTypes.has(o.symbol)?'<label>Катушка на листе<select name="coilId"><option value="">Выберите катушку</option>'+s.items.filter(x=>coilTypes.has(x.symbol)).map(x=>'<option value="'+esc(x.id)+'" '+(x.id===o.coilId?'selected':'')+'>'+esc(x.ref)+'</option>').join('')+'</select></label>':'';
  const timer=o.symbol==='timer'?'<label>Режим таймера<select name="timerMode"><option value="on">Задержка включения</option><option value="off" '+(o.timerMode==='off'?'selected':'')+'>Задержка отключения</option></select></label>'+field('delayMs','Задержка, мс',o.delayMs??1000,'number'):'';
  dialog('Свойства',link+timer+fields.map(([a,b])=>field(a,b,o[a])).join('')+field('color','Цвет',o.color??'#202c40','color')+field('width','Толщина линии',o.width??2,'number')+
    (symbol?field('size','Масштаб символа',o.size,'number')+field('angle','Поворот, °',o.angle,'number')+def.pins.map(p=>field('pin-'+p.id,'Вывод '+p.label,o.pinLabels?.[p.id]??p.label)).join(''):'')+
    (wire?field('via','Точки маршрута x,y; x,y',o.via.map(p=>p.x+','+p.y).join('; ')):'')+buttons([['apply','Сохранить']]),a=>{
    if(a!=='apply'||locked){if(locked)notice('Элемент заблокирован');return;}
    const values=Object.fromEntries([...modal.querySelectorAll('input')].map(i=>[i.name,i.value]));
    if(timer&&(!values.delayMs.trim()||!Number.isFinite(Number(values.delayMs))||Number(values.delayMs)<0)){notice('Укажите неотрицательную задержку');return;}
    let via;
    if(wire){
      via=values.via.trim()?values.via.split(';').map(pair=>pair.split(',').map(x=>x.trim())):[];
      if(via.some(p=>p.length!==2||p.some(x=>!x||!Number.isFinite(Number(x))||Math.abs(Number(x))>1e7))){notice('Введите точки в формате x,y; x,y');return;}
    }
    edit(s=>{
      const target=[...s.items,...s.wires].find(v=>v.id===o.id);
      if(timer){target.timerMode=by('[name=timerMode]',modal).value;target.delayMs=Number(values.delayMs);}
      if(link)target.coilId=by('[name=coilId]',modal).value;
      for(const [k] of fields)target[k]=values[k];
      target.color=values.color;target.width=Math.max(.25,Math.min(30,Number(values.width)||2));
      if(symbol){target.size=Math.min(20,Math.max(.1,Number(values.size)||1));target.angle=(Number(values.angle)||0)%360;target.pinLabels=Object.fromEntries(def.pins.map(p=>[p.id,values['pin-'+p.id]]));}
      if(wire)target.via=via.map(([x,y])=>point(Number(x),Number(y)));
    });modal.close();
  });
}
function context(){
  if(!selected.length)return;
  const wire=sheet().wires.some(w=>selected.includes(w.id)),items=sheet().items.filter(o=>selected.includes(o.id));
  const rows=[['properties','Свойства'],...(wire?[['network','Выделить цепь']]:[]),...(items.length?[
    ['angle','Задать угол'],['rotate','Повернуть 90°'],['flipX','Отразить по горизонтали'],['flipY','Отразить по вертикали'],['copy','Копировать'],['cut','Вырезать'],['duplicate','Дублировать'],
    ['group','Сгруппировать'],['ungroup','Разгруппировать'],['lock','Переключить блокировку'],['front','На передний план'],['back','На задний план'],
    ['alignX','Выровнять по X'],['alignY','Выровнять по Y'],['spreadX','Распределить по X'],['spreadY','Распределить по Y'],['nudge','Точное перемещение']
  ]:[]),['delete','Удалить']];
  dialog('Выбрано: '+selected.length,buttons(rows),a=>{
    modal.close();
    if(a==='angle')return ask('Поворот вокруг центра каждого компонента','Угол, °',items.find(o=>o.kind==='symbol')?.angle??0,value=>{
      const angle=Number(String(value).replace(',','.'));if(!Number.isFinite(angle))return notice('Введите число');
      edit(s=>{for(const o of s.items)if(selected.includes(o.id)&&!o.locked&&o.kind==='symbol')o.angle=((angle%360)+360)%360;});
    });
    if(a==='properties')return properties();
    if(a==='network')return engine.net();
    if(a==='nudge'){
      dialog('Точное перемещение',buttons([['left','Влево'],['right','Вправо'],['up','Вверх'],['down','Вниз']]),a=>{
        const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[a];if(!d)return;
        edit(s=>{s.items=s.items.map(o=>selected.includes(o.id)&&!o.locked?engine.translate(o,point(...d)):o);});
      });return;
    }
    if(['copy','cut','duplicate'].includes(a)){copyItems();if(a==='duplicate')paste();if(a!=='cut')return;}
    if(['delete','cut'].includes(a)){
      edit(s=>{
        const ids=new Set(s.items.filter(o=>selected.includes(o.id)&&!o.locked).map(o=>o.id));
        s.items=s.items.filter(o=>!ids.has(o.id));s.wires=s.wires.filter(w=>!selected.includes(w.id)&&!ids.has(w.a.item)&&!ids.has(w.b.item));
        s.nodes=s.nodes.filter(n=>s.wires.some(w=>w.a.node===n.id||w.b.node===n.id));
      });engine.select([]);return;
    }
    edit(s=>{
      const group=id(),chosen=s.items.filter(o=>selected.includes(o.id)&&(a==='lock'||!o.locked));
      if(a==='front'||a==='back'){const rest=s.items.filter(o=>!chosen.includes(o));s.items=a==='front'?[...rest,...chosen]:[...chosen,...rest];}
      for(const o of chosen){
        if(a==='rotate'&&o.kind==='symbol')o.angle=(o.angle+90)%360;
        if(a==='flipX'&&o.kind==='symbol')o.sx*=-1;
        if(a==='flipY'&&o.kind==='symbol')o.sy*=-1;
        if(a==='group')o.group=group;
        if(a==='ungroup')delete o.group;
        if(a==='lock')o.locked=!o.locked;
      }
      if(a.startsWith('align')||a.startsWith('spread')){
        const axis=a.at(-1).toLowerCase(),pos=o=>(o.points?.[0]??o)[axis];
        chosen.sort((a,b)=>pos(a)-pos(b));if(chosen.length<2)return;
        const start=pos(chosen[0]),end=pos(chosen.at(-1));
        s.items=s.items.map(o=>{
          const i=chosen.indexOf(o);if(i<0)return o;
          const dist=(a.startsWith('spread')?start+(end-start)*i/(chosen.length-1):start)-pos(o);
          return engine.translate(o,axis==='x'?point(dist,0):point(0,dist));
        });
      }
    });
  });
}
function copyItems(){
  const s=sheet(),items=s.items.filter(o=>selected.includes(o.id));
  const ids=new Set(items.map(o=>o.id)),wires=s.wires.filter(w=>ids.has(w.a.item)&&ids.has(w.b.item));
  clip=structuredClone({items,wires,symbols:active.value.symbols});notice('Скопировано: '+items.length);
}
function paste(){
  if(!clip)return;
  const ids=new Map(),groups=new Map(),newIds=[];
  edit((s,p)=>{
    for(const d of clip.symbols)if(!p.symbols.some(a=>a.id===d.id))p.symbols.push(d);
    for(const source of clip.items){
      const o=engine.translate(source,point(20,20)),uid=id();
      ids.set(o.id,uid);o.id=uid;newIds.push(uid);
      if(o.group){if(!groups.has(o.group))groups.set(o.group,id());o.group=groups.get(o.group);}
      if(o.kind==='symbol')o.ref=component(definitions(p).get(o.symbol),o,p.pages).ref;
      s.items.push(o);
    }
    for(const o of s.items)if(newIds.includes(o.id)&&ids.has(o.coilId))o.coilId=ids.get(o.coilId);
    for(const w of clip.wires)s.wires.push({...w,id:id(),a:{...w.a,item:ids.get(w.a.item)},b:{...w.b,item:ids.get(w.b.item)},via:w.via.map(p=>point(p.x+20,p.y+20))});
  });engine.select(newIds);
}
function sheets(){
  const p=active.value,s=sheet();
  dialog('Листы',buttons([...p.pages.map(v=>['open:'+v.id,v.name]),['new','Новый лист'],['copy','Копировать текущий'],['rename','Переименовать текущий'],['up','Переместить вверх'],['down','Переместить вниз'],...(p.pages.length>1?[['delete','Удалить текущий']]:[])]),a=>{
    if(a.startsWith('open:')){
      sheetId=a.slice(5);void persist({...active.value,current:sheetId});modal.close();showEditor();
    }
    if(a==='new'||a==='copy'){
      const next=a==='new'?page('Лист '+(p.pages.length+1)):{...structuredClone(s),id:id(),name:s.name+' — копия',view:{...view}};
      edit((s,p)=>p.pages.push(next));sheetId=next.id;void persist({...active.value,current:sheetId});modal.close();showEditor();
    }
    if(a==='rename')ask('Переименовать лист','Название',s.name,name=>edit(s=>{s.name=name;}));
    if(a==='up'||a==='down'){
      const i=p.pages.indexOf(s),j=i+(a==='up'?-1:1);
      if(j>=0&&j<p.pages.length)edit((s,p)=>{[p.pages[i],p.pages[j]]=[p.pages[j],p.pages[i]];});modal.close();
    }
    if(a==='delete')confirmAction('Удалить лист «'+s.name+'»?',()=>{
      edit((s,p)=>{p.pages=p.pages.filter(v=>v.id!==s.id);p.current=p.pages[0].id;});
    });
  });
}
function simulation(){
  const current=sheet(),defs=definitions(active.value);
  const entries=current.items.filter(o=>o.kind==='symbol');
  const initial=o=>Number.isFinite(o.dcValue)?o.dcValue:({source:24,load:100,closed:1}[modelFor(o.symbol)]??0);
  let values=Object.fromEntries(entries.map(o=>[o.id,initial(o)])),clock=0,tick;
  const adjustable=entries.filter(o=>['source','load'].includes(modelFor(o.symbol)));
  const params=adjustable.map(o=>'<label>'+esc(o.ref)+(modelFor(o.symbol)==='source'?' · напряжение, В':' · сопротивление, Ом')+'<input type="number" step="any" data-param="'+esc(o.id)+'" value="'+initial(o)+'"></label>').join('');
  const body='<p>Текущий лист · постоянный ток. Коснитесь выключателя на схеме. Кнопки «Пуск» и «Стоп» действуют при удержании.</p><div class="sim-preview"></div>'+buttons([['run','Пуск времени'],['pause','Пауза'],['step','Шаг 100 мс'],['reset','Сброс'],['check','Проверить схему'],['probe','Вольтметр'],['current','Амперметр'],['power','Ваттметр'],['resistance','Сопротивление ветви'],['continuity','Прозвонка узла'],['report','Отчёт PDF']])+'<output class="sim-time"></output><details><summary>Параметры источников и нагрузок</summary>'+params+'</details><section class="dc-result" aria-live="polite"></section>';
  dialog('Симуляция',body,async a=>{
    if(a==='report'){
      if(!latest||pending)return notice('Дождитесь результата расчёта');
      const parameters=adjustable.map(o=>o.ref+' · '+Number(values[o.id]).toLocaleString('ru')+(modelFor(o.symbol)==='source'?' В':' Ом'));
      const lines=simulationLines(active.value.name,current,latest,parameters,clock);
      if(probing&&probes.length===2)lines.push('Измерение: '+meter.textContent);
      await deliver(await simulationPdf(lines),true);
      return;
    }
    if(['probe','current','power','resistance','continuity'].includes(a)){const mode=a==='probe'?'voltage':a;probing=probing===mode?null:mode;probes=[];preview.querySelector('.probe-pins').style.display=probing?'':'none';meter.textContent=probing?(['voltage','continuity'].includes(probing)?'Коснитесь двух выводов на схеме':'Коснитесь двух выводов одной расчётной ветви'):'';return;}
    if(a==='run'&&!tick)tick=setInterval(()=>run(100),100);
    if(a==='pause'||a==='reset'){clearInterval(tick);tick=null;}
    if(a==='reset'){clock=0;values=Object.fromEntries(entries.map(o=>[o.id,initial(o)]));for(const el of modal.querySelectorAll('[data-param]'))el.value=values[el.dataset.param];}
    if(['step','reset','check'].includes(a))run(a==='step'?100:0,a==='reset');
  });
  const worker=new Worker(new URL('./dc-worker.mjs',import.meta.url),{type:'module'});
  const output=by('.dc-result',modal), preview=by('.sim-preview',modal);
  const box=bounds({...current,format:'∞'},defs);
  preview.innerHTML='<svg viewBox="'+box.join(' ')+'" aria-label="Интерактивная схема">'+artwork(current,defs,new Set(),true)+'</svg>';
  let pending=false,probing=false,probes=[],latest;
  const meter=document.createElement('output');
  preview.after(meter);
  const svg=preview.querySelector('svg');
  const marks=document.createElementNS(svg.namespaceURI,'g');marks.setAttribute('class','probe-pins');marks.style.display='none';
  for(const o of entries)for(const pin of defs.get(o.symbol)?.pins??[]){
    const pt=transform(o,pin),circle=document.createElementNS(svg.namespaceURI,'circle');
    circle.setAttribute('cx',pt.x);circle.setAttribute('cy',pt.y);circle.setAttribute('r',9);circle.setAttribute('fill','#ffba46');
    circle.dataset.probeItem=o.id;circle.dataset.probePin=pin.id;marks.append(circle);
  }
  svg.append(marks);
  function showMeter(){
    if(!probing||probes.length!==2||!latest)return;
    const value=readMeter(latest,probing,...probes);
    const unit={voltage:'В',current:'А',power:'Вт',resistance:'Ом'}[probing];
    meter.textContent=value===null?'Измерение для выбранных выводов недоступно':probing==='continuity'?(value?'Один электрический узел':'Разные электрические узлы'):Number(value.toPrecision(6)).toLocaleString('ru')+' '+unit;
  }
  function run(dt=0,reset=false){
    if(!modal.open||!output.isConnected){cleanup();return;}
    if(dt&&pending)return;
    clock+=dt;pending=true;
    worker.postMessage({sheet:current,values,dt,reset});
    by('.sim-time',modal).textContent='Время модели · '+(clock/1000).toFixed(1)+' с';
  }
  function cleanup(){clearInterval(tick);worker.terminate();}
  worker.onerror=()=>{cleanup();output.textContent='Не удалось выполнить расчёт';};
  worker.onmessage=({data:r})=>{
    pending=false;latest=r;showMeter();
    const title=simulationStatus(r);
    const unit=x=>Number(x.toPrecision(5)).toLocaleString('ru',{maximumSignificantDigits:5});
    const results=new Map(r.readings.map(t=>[t.id,t]));
    for(const g of preview.querySelectorAll('[data-item]')){
      const o=entries.find(o=>o.id===g.dataset.item);
      if(!o)continue;
      const model=modelFor(o.symbol);
      const on=model==='coil'?r.active?.[o.id]:model==='contact'?(o.coilId&&(o.symbol==='nc'?!r.active?.[o.coilId]:r.active?.[o.coilId])):model==='load'?Math.abs(results.get(o.id)?.p??0)>1e-10:['switch','closed'].includes(model)&&values[o.id];
      g.style.color=on?'#16824b':model==='source'?'#286db7':'#596679';
    }
    output.innerHTML='<h3>'+title+'</h3>'+[...r.errors,...r.warnings,...r.unsupported.map(x=>x+' — модель не поддерживается')].map(x=>'<p>'+esc(x)+'</p>').join('')+r.readings.map(x=>'<p><b>'+esc(x.ref)+'</b> · '+unit(x.u)+' В · '+unit(x.i)+' А · '+unit(x.p)+' Вт</p>').join('')+'<small>Зелёный — активное устройство или замкнутый контакт. Синий — источник. Знак тока соответствует направлению от вывода 1 к выводу 2. Реальное оборудование требует инженерной проверки.</small>';
  };
  let held;
  preview.onpointerdown=e=>{
    if(probing){const pin=e.target.closest('[data-probe-pin]');if(!pin)return;if(probes.length===2)probes=[];probes.push({item:pin.dataset.probeItem,pin:pin.dataset.probePin});meter.textContent='Выберите второй вывод';showMeter();return;}
    const o=entries.find(o=>o.id===e.target.closest('[data-item]')?.dataset.item);
    if(!o||!['switch','closed'].includes(modelFor(o.symbol)))return;
    if(o.symbol==='start'||o.symbol==='stop'){held=o;preview.setPointerCapture(e.pointerId);}
    values[o.id]=Number(!values[o.id]);run();
  };
  preview.onpointerup=preview.onpointercancel=()=>{if(held){values[held.id]=initial(held);held=null;run();}};
  for(const el of modal.querySelectorAll('[data-param]'))el.onchange=()=>{values[el.dataset.param]=el.valueAsNumber;run();};
  modal.addEventListener('close',cleanup,{once:true});
  run();
}
function editorMenu(){
  dialog('Проект',buttons([['draw','Оформление и графика'],['box','Выделение рамкой'],['pan','Перемещение поля'],['grid','Лист и сетка'],['number','Перенумеровать лист'],['export','Экспорт'],['paste','Вставить'],['components','Перечень элементов'],['find','Поиск на листе'],['fullscreen','Рабочее поле на весь экран'],['settings','Настройки'],['home','Мои проекты']].filter(([a])=>a!=='paste'||clip)),a=>{
    modal.close();
    if(a==='home')home();
    if(a==='settings')settings();
    if(a==='paste')paste();
    if(a==='fullscreen')app.classList.toggle('full');
    if(a==='draw')drawMenu();
    if(a==='box'||a==='pan')engine.mode(a);
    if(a==='number')dialog('Перенумеровать лист','<p>Позиции будут присвоены по расположению. Связанные контакты получат обозначение катушки.</p>'+buttons([['apply','Перенумеровать']]),()=>{edit((s,p)=>renumber(s,p,definitions(p)));modal.close();});
    if(a==='grid')sheetSettings();
    if(a==='export')exports();
    if(a==='components')bom();
    if(a==='find')findItems();
  });
}
function sheetSettings(){
  const s=sheet();
  dialog('Лист и сетка','<label>Шаг угла<select name="angleSnap">'+[0,5,15,45,90].map(n=>'<option value="'+n+'" '+(n===(s.angleSnap??0)?'selected':'')+'>'+(n?n+'°':'Свободно')+'</option>').join('')+'</select></label><label>Направление чтения<select name="layout">'+[['vertical','Сверху вниз'],['horizontal','Слева направо'],['ladder','Строчная'],['free','Свободная']].map(([v,l])=>'<option value="'+v+'" '+((s.layout||'vertical')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Формат<select name="format">'+['∞','A4','A3','A2','A1','A0'].map(f=>'<option '+(s.format===f?'selected':'')+'>'+f+'</option>').join('')+'</select></label>'+
    '<label class="check"><input name="landscape" type="checkbox" '+(s.landscape?'checked':'')+'> Альбомный лист</label>'+field('grid','Шаг сетки',s.grid,'number')+
    '<label class="check"><input name="snap" type="checkbox" '+(s.snap?'checked':'')+'> Привязка к сетке</label>'+buttons([['save','Сохранить']]),()=>{
    edit(s=>{s.angleSnap=Number(by('[name=angleSnap]',modal).value);s.layout=by('[name=layout]',modal).value;s.format=by('[name=format]',modal).value;s.landscape=by('[name=landscape]',modal).checked;s.snap=by('[name=snap]',modal).checked;s.grid=Math.min(200,Math.max(2,Number(by('[name=grid]',modal).value)||10));});modal.close();
  });
}
function exports(){
  dialog('Экспорт',buttons([['eplan','Проект .eplan'],['svg','Текущий лист SVG'],['png','Текущий лист PNG'],['pdf','Все листы PDF']]),async a=>{
    const p=active.value,s=sheet();
    const file=a==='pdf'?await pdf(p):a==='png'?await png(p,s):exportFile(p,s,a);
    await deliver(file,true);
  });
}
function bom(){
  const p=active.value,items=p.pages.flatMap(s=>s.items.filter(o=>o.kind==='symbol')),byRef=new Map();
  for(const o of items){if(!byRef.has(o.ref))byRef.set(o.ref,[]);byRef.get(o.ref).push(o);}
  const rows=items.map(o=>'<li><strong>'+esc(o.ref)+'</strong> '+esc(o.name)+' '+esc(o.model??'')+(byRef.get(o.ref).length>1?' <small>· повтор</small>':'')+'</li>').join('');
  dialog('Перечень элементов',rows?'<ul>'+rows+'</ul>':'<p>В проекте нет компонентов.</p>');
}
function findItems(){
  dialog('Поиск на листе','<input type="search" aria-label="Обозначение или название" placeholder="Обозначение или название"><div id="matches"></div>',a=>{
    modal.close();engine.select([a]);notice('Элемент выделен');
  });
  const input=by('input',modal);input.oninput=()=>{
    const q=input.value.toLocaleLowerCase();
    by('#matches',modal).innerHTML=buttons(sheet().items.filter(o=>o.kind==='symbol'&&(o.ref+' '+o.name).toLocaleLowerCase().includes(q)).slice(0,100).map(o=>[o.id,o.ref+' · '+o.name]));
  };input.oninput();
}
try{
  await migrateProjects().catch(()=>notice("Обновление структуры проектов отложено"));
  const [savedProjects,savedTheme,savedLibrary,savedFavorites,savedRecent]=await Promise.all([all(),get('theme'),get('symbols'),get('favorites'),get('recent')]);
  projects=savedProjects;theme=savedTheme??'dark';library=savedLibrary??[];favorites=new Set(savedFavorites??[]);recent=savedRecent??[];
  document.documentElement.dataset.theme=theme;
  const last=await get('last'),p=projects.find(p=>p.id===last);
  if(p)start(p);else home();
}catch(e){notice('Хранилище недоступно: '+e.message);home();}
if('serviceWorker'in navigator){
  const controlled=!!navigator.serviceWorker.controller;
  let registration, changed=false, checking=false;
  const safe=()=>!saves&&!saveFailed&&!active&&!modal.open&&document.visibilityState==='visible';
  function activate(){
    if(!safe())return;
    if(changed){location.reload();return;}
    registration?.waiting?.postMessage('activate');
  }
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled){changed=true;showUpdateStatus('Обновление загружено. Ожидается выход из редактора.');activate();}});
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
    registration=r;
    const check=async()=>{
      if(checking||document.visibilityState!=='visible')return;
      checking=true;
      showUpdateStatus('Проверка обновлений…');
      try{
        await r.update();
        if(!changed)showUpdateStatus(r.waiting?'Обновление готово к активации':r.installing?'Загрузка обновления…':'Новых обновлений нет');
        activate();
      }catch{showUpdateStatus('Проверка не удалась. Повторим при следующей проверке.');}
      finally{checking=false;}
    };
    r.addEventListener('updatefound',()=>{
      const w=r.installing;
      w?.addEventListener('statechange',()=>{
        if(w.state==='installed'){
          showUpdateStatus(r.waiting?'Обновление готово к активации':'Ресурсы проверены');
          setTimeout(activate,0);
        }
        if(w.state==='redundant')showUpdateStatus('Загрузка обновления прервана. Проверка будет повторена.');
      });
    });
    document.addEventListener('project-storage-idle',activate);
    modal.addEventListener('close',activate);
    window.addEventListener('online',check);
    document.addEventListener('visibilitychange',check);
    app.addEventListener('click',()=>setTimeout(activate,0));
    setInterval(check,120000);
    check();
  }).catch(()=>showUpdateStatus('Автономный режим недоступен'));
}


const viewport=window.visualViewport;
if(viewport){
  const adjustDialog=()=>{
    const covered=Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop);
    document.documentElement.style.setProperty('--keyboard-inset',covered+'px');
    document.documentElement.style.setProperty('--visible-height',Math.max(100,viewport.height-16)+'px');
  };
  viewport.addEventListener('resize',adjustDialog);
  viewport.addEventListener('scroll',adjustDialog);
  adjustDialog();
}

