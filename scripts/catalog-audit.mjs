import {writeFile} from 'node:fs/promises';
import {builtin} from '../public/symbols.mjs';
import {componentRecord} from '../public/registry.mjs';
import {esc,shape} from '../public/render.mjs';

const records=builtin.map(componentRecord);
const root=new URL('../',import.meta.url);
const representations={
  'gost-reference':'Графика частично сверена по ГОСТ',
  functional:'Функциональный блок',unconfirmed:'Обозначение ожидает подтверждения',user:'Пользовательское обозначение'
};
const statuses={verified:'Проверено',partial:'Частично',unreviewed:'Ожидает сверки'};
const rows=builtin.map((def,i)=>{
  const r=records[i];
  const x=Math.max(42,...r.terminals.map(t=>Math.abs(t.x)))+12;
  const y=Math.max(42,...r.terminals.map(t=>Math.abs(t.y)))+12;
  const src=r.source?'<a href="'+esc(r.source.url)+'">'+esc(r.source.edition+' · '+r.source.reference)+'</a>'+(r.source.officialUrl?' · <a href="'+esc(r.source.officialUrl)+'">Федеральный фонд</a>':''):'';
  const terminals=r.terminals.map(t=>esc(t.id+' — '+t.label)).join(', ');
  return '<article><svg viewBox="'+(def.catalogPreview??[-x,-y,2*x,2*y]).join(' ')+'">'+def.shapes.map(shape).join('')+
    r.terminals.map(t=>'<circle cx="'+t.x+'" cy="'+t.y+'" r="2.5" fill="#1161a8"/>').join('')+
    '</svg><h2>№'+String(i+1).padStart(3,'0')+' · '+esc(r.technicalName)+'</h2><p>'+esc(r.id+' · '+r.prefix)+' · '+(r.replacedBy?'Совместимость, замена '+esc(r.replacedBy)+' · ':'')+statuses[r.normativeStatus]+' · '+esc(representations[r.representation])+'</p><p>'+terminals+'</p>'+src+'<p>'+esc(r.limitations)+'</p></article>';
});
await writeFile(new URL('SYMBOL_REGISTRY.json',root),JSON.stringify(records,null,2)+'\n');
await writeFile(new URL('SYMBOL_CATALOG.html',root),'<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Каталог обозначений ElectroPlan</title><style>body{font:16px system-ui;margin:20px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:12px}article{padding:12px;border:1px solid #afbccc;border-radius:6px;overflow-wrap:anywhere}svg{display:block;width:100%;height:125px;stroke:currentColor;fill:none;stroke-width:2}h2{font-size:1rem}</style><h1>Каталог обозначений ElectroPlan</h1><main>'+rows.join('')+'</main></html>');
