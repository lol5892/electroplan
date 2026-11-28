import {pdf} from './pdf.mjs';

export function simulationStatus(result){
  if(result.errors.length)return 'Обнаружены ошибки';
  if(!result.readings.length)return 'Недостаточно данных для проверки';
  if(result.warnings.length||result.unsupported.length)return 'Проверка выполнена частично';
  return 'Проверенные сценарии выполнены';
}

export function simulationLines(projectName,sheet,result,parameters,zeit){
  const format=n=>Number(n.toPrecision(6)).toLocaleString('ru');
  return [
    'ElectroPlan · Отчёт о проверке',
    projectName+' · '+sheet.name,
    simulationStatus(result),
    'Компоненты: '+sheet.items.filter(o=>o.kind==='symbol').length+' · соединения: '+sheet.wires.length,
    'Время модели: '+format(zeit/1000)+' с',
    '',
    'Параметры источников и нагрузок',
    ...parameters,
    '',
    'Результаты расчёта',
    ...result.readings.map(x=>x.ref+' · '+format(x.u)+' В · '+format(x.i)+' А · '+format(x.p)+' Вт'),
    '',
    'Ошибки, предупреждения и отсутствие модели',
    ...result.errors.map(x=>'Ошибка: '+x),
    ...result.warnings.map(x=>'Предупреждение: '+x),
    ...result.unsupported.map(x=>'Без модели: '+x),
    '',
    'Допущения: стационарный постоянный ток, идеальные источники и контакты.',
    'Результаты моделирования требуют проверки реального оборудования,',
    'документации производителя и защит квалифицированным специалистом.'
  ];
}

export function simulationPdf(lines){
  const wrapped=lines.flatMap(line=>line.match(/.{1,85}(?:\s|$)|.{1,85}/gu)??['']);
  const pages=[];
  for(let i=0;i<wrapped.length;i+=47){
    const items=wrapped.slice(i,i+47).map((text,j)=>({kind:'text',x:32,y:42+j*22,text}));
    pages.push({format:'A4',items,wires:[],nodes:[]});
  }
  return pdf({name:'ElectroPlan — отчёт о проверке',symbols:[],pages});
}
