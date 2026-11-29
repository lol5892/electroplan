import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {project,component,point} from '../public/model.mjs';
import {replacementFor} from '../public/registry.mjs';
import {definitions} from '../public/symbols.mjs';
const require=createRequire(import.meta.url);
const playwright=require(process.env.EPLAN_PLAYWRIGHT??'playwright');
const name=process.argv[2]??'webkit';
const browser=await playwright[name].launch(process.env.EPLAN_BROWSER?{executablePath:process.env.EPLAN_BROWSER}:{});
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true});
const page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
const button=(name,root=page)=>root.getByRole('button',{name,exact:true});
const url=process.env.EPLAN_URL??'http://localhost:4173/';
const network=async mode=>{assert.equal((await context.request.post(new URL('__test/'+mode,url).href)).status(),204);};
try{
  await page.goto(url);
  await button('Новый проект').tap();
  await page.getByLabel('Название').fill('Проверка');
  await button('Сохранить').tap();
  const canvas=page.locator('#draft');
  async function place(x,y){
    await button('Компонент').tap();
    await button('Резистор').tap();
    await canvas.tap({position:{x,y}});
  }
    await button('Компонент').tap();
  const search=page.getByRole('searchbox',{name:'Поиск обозначений'});
  const total=[...definitions(project()).keys()].filter(id=>!replacementFor(id)).length;
  await page.getByRole('heading',{name:'Библиотека компонентов · '+total}).waitFor();
  assert.equal(await page.locator('.catalog-number').count(),total);
  assert.ok(total>=500);
  const overflow=await page.locator('.catalog .symbol svg').evaluateAll(cards=>cards.flatMap(svg=>{
    const {x,y,width,height}=svg.viewBox.baseVal;
    const b=svg.getBBox();
    return b.x>=x&&b.y>=y&&b.x+b.width<=x+width&&b.y+b.height<=y+height
      ?[]:[svg.parentElement.textContent];
  }));
  assert.deepEqual(overflow,[]);
  await search.fill('HD D-Sub, 78');
  const connector=button('Соединитель HD D-Sub, 78 контактов');
  await connector.waitFor();
  assert.equal(await page.locator('.catalog-count').textContent(),'Найдено: 1');
  await button('Сведения: Соединитель HD D-Sub, 78 контактов').tap();
  await page.getByText('Увеличенное обозначение',{exact:true}).tap();
  await page.getByText('Выводы (78)',{exact:true}).tap();
  assert.equal(await page.locator('#modal details ol li').count(),78);
  await button('К библиотеке').tap();
  await search.fill('');
  const converter=button('Преобразователь частоты с трёхфазным входом');
  const originalNumber=await converter.locator('.catalog-number').textContent();
  await search.fill('трехфазный преобразователь');
  assert.equal(await converter.locator('.catalog-number').textContent(),originalNumber);
  assert.equal(await page.locator('.catalog-count').textContent(),'Найдено: 1');
  assert.equal(await page.getByRole('button',{name:'Преобразователь частоты с трёхфазным входом',exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:'Преобразователь частоты с однофазным входом',exact:true}).count(),0);
  await search.fill('резистор');
  await button('В избранное: Резистор').tap();
  await button('Избранное').tap();
  assert.equal(await page.locator('.catalog .symbol').count(),1);
  await button('Закрыть').tap();
  await place(100,120);await place(270,120);
  await button('Компонент').tap();
  await button('Недавние').tap();
  await button('Резистор').waitFor();
  await button('Закрыть').tap();
  assert.equal(await page.locator('#scene [data-item]').count(),4);
  await button('Провод').tap();
  await canvas.tap({position:{x:140,y:120}});await canvas.tap({position:{x:230,y:120}});
  assert.equal(await page.locator('#scene [data-wire]').count(),1);
  await button('Выбор').tap();
  const r=await canvas.boundingBox();
  await page.mouse.move(r.x+100,r.y+120);await page.mouse.down();await page.mouse.move(r.x+130,r.y+190,{steps:8});await page.mouse.up();
  assert.match(await page.locator('#scene [data-item][transform]').first().getAttribute('transform'),/translate\(130 190\)/);
  await button('Отменить').tap();
  assert.match(await page.locator('#scene [data-item][transform]').first().getAttribute('transform'),/translate\(100 120\)/);
  await button('Повторить').tap();
  await canvas.tap({position:{x:130,y:190}});await button('Правка').tap();await button('Повернуть 90°').tap();
  assert.match(await page.locator('#scene [data-wire] polyline').first().getAttribute('points'),/^130,230 /);
  await button('Увеличить').tap();
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await page.reload();await canvas.waitFor();
  assert.equal(await page.locator('#scene [data-wire]').count(),1);
  await network('offline');await page.reload();await canvas.waitFor();
  assert.equal(await page.locator('#scene [data-item]').count(),4);
  await network('online');
  for(const size of [{width:390,height:844},{width:844,height:390}]){
    await page.setViewportSize(size);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    for(const b of await page.locator('.editbar button,.toolstrip button').all()){
      const rect=await b.boundingBox();assert.ok(rect.width>=44&&rect.height>=44);
    }
  }
  await page.setViewportSize({width:390,height:844});
  await button('Меню проекта').tap();await button('Экспорт').tap();
  for(const [label,extension] of [['Проект .eplan','.eplan'],['Текущий лист SVG','.svg'],['Текущий лист PNG','.png'],['Все листы PDF','.pdf']]){
    const downloading=page.waitForEvent('download');
    await button(label).tap();
    assert.ok((await downloading).suggestedFilename().endsWith(extension));
  }
  await button('Закрыть').tap();await button('Мои проекты').tap();
  const load=project('Нагрузочный проект — 500 компонентов'),sheet=load.pages[0],defs=definitions(load);
  for(let i=0;i<500;i++)sheet.items.push(component(defs.get('resistor'),point(i%20*110,Math.floor(i/20)*75),load.pages));
  const data=Buffer.from(JSON.stringify(load));
  await writeFile('tests/load-500.eplan',data);
  await page.locator('#import').setInputFiles({name:'load-500.eplan',mimeType:'application/json',buffer:data});
  await canvas.waitFor();
  assert.equal(await page.locator('#scene [data-item][transform]').count(),500);
  const start=performance.now();await button('Вся схема').tap();await page.waitForFunction(()=>document.querySelector('output').textContent.endsWith('%') && document.querySelector('#world').getAttribute('transform').includes('scale(0.'));
  console.log('500 symbols: fit and DOM confirmation '+Math.round(performance.now()-start)+' ms');
  await button('Мои проекты').tap();
  await button('Шаблоны').tap();
  await button('Две нагрузки последовательно').tap();
  await button('Симуляция').tap();
  await page.getByRole('heading',{name:'Проверенные сценарии выполнены'}).waitFor();
  const report=page.waitForEvent('download');
  await button('Отчёт PDF').tap();
  assert.ok((await report).suggestedFilename().endsWith('.pdf'));
  assert.deepEqual(errors,[]);
  console.log(name+': editing, rotation, undo/redo, persistence, offline, both orientations, downloads and 500-symbol import passed.');
}finally{await network('online').catch(()=>{});await browser.close();}

