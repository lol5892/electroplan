import {modelFor} from './automation.mjs';

const contact=['ГОСТ 2.755-87','Таблица 1 и таблица 10, п. 1','https://files.stroyinf.ru/Data2/1/4294849/4294849486.pdf'];
const winding=['ГОСТ 2.756-76','Таблица 1, пп. 1–2, таблица 2, п. 2','https://files.stroyinf.ru/Data2/1/4294849/4294849487.pdf'];
const passive=['ГОСТ 2.728-74','Таблица 6','https://prikladmeh.ru/Standart/2.728-74.pdf'];
const instrument=['ГОСТ 2.729-68','Таблица обозначений приборов','https://www.gostrf.com/normadata/1/4294848/4294848013.pdf'];
const semiconductor=(row)=>['ГОСТ 2.730-73','Таблица 5, п. '+row,'https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'];
const officialGraphicsSources={
  'ГОСТ 2.729-68':'https://protect.gost.ru/gost/details/492dde91-9a09-45d5-b0a3-47579d548747',
  'ГОСТ 2.730-73':'https://protect.gost.ru/gost/details/8e7d0ff4-ab0d-44b5-8efd-b0fcdb13950b'
};
const switchingUrl='https://protect.gost.ru/gost/details/75da40c8-a35a-43d3-8577-dcaf897d18f0';
const switching=(reference)=>['ГОСТ 2.755-87',reference,contact[2]];
const audited={
  isolator:switching('Таблица 1, п. 3 и таблица 2, п. 11'),
  ...Object.fromEntries([2,3,4].map(n=>['contactor'+n,switching('Таблица 1, п. 1 и таблица 2, п. 9.1')])),
  'ext-transformer-midtap':['ГОСТ 2.723-68','Таблица 2, п. 18','https://helpeng.ru/public/normdoc/eskd/gost_2.723-68.pdf'],
  'ext-transformer-three-windings':['ГОСТ 2.723-68','Таблица 2, п. 19','https://helpeng.ru/public/normdoc/eskd/gost_2.723-68.pdf'],
  ...Object.fromEntries(Object.entries({
    inductor:'1','inductor-tapped':'3','inductor-powder-core':'5','inductor-tunable-core':'6','inductor-tunable-copper':'7',
    'choke-ferromagnetic':'8','reactor-power':'2','transformer-air-fixed':'12а','transformer-air-variable':'12б',
    'transformer-powder-core':'13','transformer-screened':'17'
  }).map(([id,n])=>[id,['ГОСТ 2.723-68','Таблица 2, п. '+n,'https://mt6.bmstu.ru/download/standarts/eskd/700/gost_2.723-68.pdf']])),
  'relay-coil-dual':['ГОСТ 2.756-76','Таблица 1, п. 3','https://files.stroyinf.ru/Data/26/2696.pdf'],
  'relay-coil-opposed':['ГОСТ 2.756-76','Таблица 1, п. 5','https://files.stroyinf.ru/Data/26/2696.pdf'],
  npn:['ГОСТ 2.730-73','Таблица 1, п. 4 и таблица 7','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  pnp:['ГОСТ 2.730-73','Таблица 1, п. 3 и таблица 7, п. 1а','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  lamp:['ГОСТ 2.732-68','Таблица 2, п. 1 и п. 4','https://meganorm.ru/Data2/1/4294848/4294848036.htm'],
  indicator:['ГОСТ 2.732-68','Таблица 2, п. 1 и п. 4','https://meganorm.ru/Data2/1/4294848/4294848036.htm'],
  fuse:['ГОСТ 2.727-68','Таблица 3, п. 2','https://meganorm.ru/Data/431/43188.pdf'],
  diode:semiconductor('1'),zener:semiconductor('4а'),
  tunnelDiode:semiconductor('2'),varactorDiode:semiconductor('6'),schottkyDiode:semiconductor('9')
};
const instruments=new Set(['voltage','current','watt','ohmmeter','megohmmeter','frequencyMeter','phaseAngleMeter','milliammeter','millivoltmeter']);
const names={
  no:['Замыкающий контакт','Контакт НО',['нормально открытый контакт','NO','НО']],
  nc:['Размыкающий контакт','Контакт НЗ',['нормально закрытый контакт','NC','НЗ']],
  change:['Переключающий контакт','Переключающий контакт',['SPDT','перекидной контакт']],
  coil:['Катушка контактора','Катушка контактора',['катушка магнитного пускателя','A1 A2']],
  isolator:['Разъединитель','Разъединитель',['отключающий разъединитель','QS']],
  start:['Кнопочный выключатель «Пуск» с замыкающим контактом','Кнопка «Пуск»',['пуск','кнопка НО']],
  stop:['Кнопочный выключатель «Стоп» с размыкающим контактом','Кнопка «Стоп»',['стоп','кнопка НЗ']],
  emergency:['Кнопочный выключатель аварийного останова','Аварийный останов',['аварийная кнопка','аварийный стоп','грибок']],
  fuse:['Плавкий предохранитель','Предохранитель',['плавкая вставка','FU']],
  diode:['Полупроводниковый диод','Диод',['выпрямительный диод','VD']],
  zener:['Односторонний стабилитрон','Стабилитрон',['диод Зенера']],
  varactorDiode:['Варикап (ёмкостной диод)','Варикап',['диод переменной ёмкости']],
  schottkyDiode:['Диод Шоттки','Диод Шоттки',['диод Шотки','Schottky']],
  plc:['Программируемый логический контроллер','ПЛК',['ПЛК','PLC']],
  vfd1:['Преобразователь частоты с однофазным входом','ПЧ, однофазный вход',['однофазный преобразователь','частотник','VFD']],
  vfd3:['Преобразователь частоты с трёхфазным входом','ПЧ, трёхфазный вход',['трёхфазный преобразователь','частотник','VFD']],
  battery:['Батарея гальванических элементов','Батарея',['батарейка','источник постоянного напряжения']],
  resistor:['Постоянный резистор','Резистор',['резистор','сопротивление']],
  cap:['Конденсатор постоянной ёмкости','Конденсатор',['неполярный конденсатор']],
  lamp:['Осветительная лампа накаливания','Лампа освещения',['лампочка','EL']],
  indicator:['Сигнальная лампа накаливания','Сигнальная лампа',['контрольная лампа','индикатор','HL']],
  rcd:['Выключатель дифференциального тока без встроенной защиты от сверхтоков','УЗО (ВДТ)',['УЗО','ВДТ','RCD','RCCB']],
  rcbo:['Автоматический выключатель дифференциального тока, L+N','АВДТ',['дифференциальный автомат','дифавтомат','RCBO']]
};
// Retired entries still resolve in projects and keep their numbering slots.
const replacements={nand:'logic-nand-2',nor:'logic-nor-2',or:'logic-or-2',
  xor:'logic-xor-2',not:'logic-not-1',freq:'frequencyMeter',ohm:'ohmmeter'};
export const replacementFor=id=>replacements[id]??null;
export function componentRecord(def){
  const {id,name,category,prefix,pins}=def;
  const poles=/^breaker([1-4])$/.exec(id)?.[1];
  const [technicalName,shortName,synonyms]=names[id]??(poles?
    ['Автоматический выключатель, '+poles+(poles==='1'?' полюс':' полюса'),'Автоматический выключатель',['автомат','выключатель',name]]:
    [name,name,def.representation==='functional'?[def.shapes[1].text]:[]]);
  const source=poles?switching('Таблица 1, пп. 2 и 5, таблица 2, пп. 9.5 и 10'):['no','nc','change'].includes(id)?contact:id==='coil'?winding:
    ['resistor','cap'].includes(id)?passive:instruments.has(id)?instrument:audited[id]??(
      /^logic-/.test(id)||id==='and'?['ГОСТ 2.743-91','Таблица 2, п. 41 и таблица 8, п. 4','https://www.gostrf.com/normadata/1/4294849/4294849507.pdf']:
      id.startsWith('diode-array-')?semiconductor(id.includes('-anode-')?'8':'8а'):null);
  const functional=def.representation==='functional'||Boolean(def.catalogReference)||['rcd','rcbo','plc','vfd1','vfd3'].includes(id);
  const representation=functional?'functional':source?'gost-reference':def.category?'unconfirmed':'user';
  const electricalModel=modelFor(id)??null;
  const differentialStandard=id==='rcd'||id==='cabinet-rccb-4'?
    {edition:'ГОСТ IEC 61008-1-2020',officialUrl:'https://protect.gost.ru/gost/details/9406174a-660c-49d4-9136-2fc0d989bbee'}:
    /^rcbo$|^cabinet-rcbo-/.test(id)?
      {edition:'ГОСТ IEC 61009-1-2020',officialUrl:'https://protect.gost.ru/gost/details/33d44f6b-03e9-4c77-9f80-855d7ddd74eb'}:null;
  return {
    id,technicalName,shortName,synonyms,replacedBy:replacementFor(id),
    category:({'Автоматика':'Промышленная автоматика','Измерения и соединения':'Соединения и измерения'}[category]??category??'Личная библиотека'),
    prefix,subcategory:def.subcategory??null,representation,terminals:pins.map(({id,label,x,y})=>({id,label,x,y})),
    source:source?{edition:source[0],reference:source[1],url:source[2],officialUrl:source[0]==='ГОСТ 2.755-87'?switchingUrl:officialGraphicsSources[source[0]]??null}:def.catalogReference?
      {edition:'Документация производителя',...def.catalogReference}:null,
    normativeStatus:source?'partial':'unreviewed',
    terminalStatus:'unreviewed',
    electricalModel,
    terminologySource:differentialStandard,
    audit:{
      technicalName:differentialStandard?'partial':'unreviewed',
      graphics:source?'partial':'unreviewed',
      geometry:'unreviewed',positionDesignation:'unreviewed',
      terminals:'unreviewed',purpose:'unreviewed',
      electricalModel:electricalModel?'unreviewed':'not-applicable',
      visual:'unreviewed'
    },
    reviewDate:source?'2026-11-28':null,
    limitations:source?'Сверены отдельные свойства графики. Распиновка конкретного аппарата требует сверки.':functional?
      'Функциональный блок с условными метками выводов. Сверьте клеммы и схему выбранной модификации по паспорту. Нормативная сверка УГО не завершена.':
      'Нормативная сверка не завершена.'
  };
}
