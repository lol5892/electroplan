import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,join} from 'node:path';

const {webkit}=createRequire(import.meta.url)('playwright');
let root=process.argv[2], unavailable=false,offline=false;
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  try{
    if(offline){res.writeHead(503).end();return;}
    if(unavailable&&file==='dc.mjs'){res.writeHead(503).end();return;}
    const bytes=await readFile(join(root,file));
    res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await webkit.launch();
try{
  const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  let page=await context.newPage();
  const url='http://127.0.0.1:'+server.address().port+'/';
  const button=name=>page.getByRole('button',{name,exact:true});
  await page.goto(url);
  await button('Новый проект').tap();
  await page.getByLabel('Название').fill('Проект из бета-версии');
  await button('Сохранить').tap();
  await button('Компонент').tap();
  await button('Резистор').tap();
  await page.locator('#draft').tap({position:{x:100,y:120}});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  root='dist';unavailable=true;
  await page.evaluate(async()=>{const registration=await navigator.serviceWorker.ready;await registration.update();});
  await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.ready;return !r.installing&&!r.waiting;});
  offline=true;
  await page.reload();
  await page.locator('#scene [data-item][transform]').waitFor();
  assert.equal(await button('Симуляция').count(),0);
  offline=false;unavailable=false;
  await page.evaluate(async()=>{const registration=await navigator.serviceWorker.ready;await registration.update();});
  await page.waitForFunction(async()=>!(await caches.keys()).includes('electroplan-1c171255dfd6'));
  assert.equal(await button('Симуляция').count(),0);
  const oldPage=page;
  page=await context.newPage();
  await page.goto(url);
  await button('Симуляция').waitFor();
  assert.equal(await page.locator('#scene [data-item][transform]').count(),1);
  assert.equal(await page.locator('.editor-title').textContent(),'Проект из бета-версии');
  assert.equal(await oldPage.getByRole('button',{name:'Симуляция',exact:true}).count(),0);
  await oldPage.close();
  const migration=await page.evaluate(async()=>{
    const {all,get,migrateProjects}=await import('./storage.mjs');
    await migrateProjects();
    const [restored]=await all(),[backup]=await get('backup-before-layout-v1');
    const {layout,...rest}=restored.pages[0];
    return {layout,unchanged:JSON.stringify(rest)===JSON.stringify(backup.pages[0]),sameId:restored.id===backup.id};
  });
  assert.deepEqual(migration,{layout:'vertical',unchanged:true,sameId:true});
  offline=true;
  await page.reload();
  await button('Симуляция').waitFor();
  assert.equal(await page.locator('#scene [data-item][transform]').count(),1);
}finally{await browser.close();server.close();}
