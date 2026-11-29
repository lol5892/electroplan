import {modelFor} from './automation.mjs';

const contact=['ГОСТ 2.755-87','П. 1.3, таблица 10, п. 1','https://files.stroyinf.ru/Data2/1/4294849/4294849486.pdf'];
const winding=['ГОСТ 2.756-76','Таблица 1, пп. 1–2, таблица 2, п. 1','https://files.stroyinf.ru/Data2/1/4294849/4294849487.pdf'];
const passive=(item)=>['ГОСТ 2.728-74','Таблица 6, п. '+item,'https://files.stroyinf.ru/Data2/1/4294847/4294847788.pdf'];
const instrument=['ГОСТ 2.729-68','Таблица обозначений приборов','https://www.gostrf.com/normadata/1/4294848/4294848013.pdf'];
const semiconductor=(row)=>['ГОСТ 2.730-73','Таблица 5, п. '+row+', справочное приложение 2, п. 1 (базовый знак)','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'];
const officialGraphicsSources={
  'ГОСТ 2.727-68':'https://protect.gost.ru/gost/details/60ad0e53-944d-4bd4-bcc2-af8d934abc49',
  'ГОСТ 2.768-90':'https://protect.gost.ru/gost/details/93ee5148-f7c2-455c-b37d-6de6be1dbe76',
  'ГОСТ 2.721-74':'https://protect.gost.ru/gost/details/c153a749-14f2-49e8-8544-acc32ab35406',
  'ГОСТ 2.722-68':'https://protect.gost.ru/gost/details/fdf6499a-77eb-4015-be73-f08ae4499aae',
  'ГОСТ 2.728-74':'https://protect.gost.ru/gost/details/ba115ccd-e5aa-4ba1-a672-b17170f1a7f2',
  'ГОСТ 2.743-91':'https://protect.gost.ru/gost/details/c572dd1f-bd96-4aa7-8a14-0edbaf310c3f',
  'ГОСТ 2.723-68':'https://protect.gost.ru/gost/details/69e5c69a-bbb9-4a6a-a8d1-2cf54c2a2164',
  'ГОСТ 2.729-68':'https://protect.gost.ru/gost/details/492dde91-9a09-45d5-b0a3-47579d548747',
  'ГОСТ 2.756-76':'https://protect.gost.ru/gost/details/85f9dba7-0937-4f08-873c-f93570849dc7',
  'ГОСТ 2.759-82':'https://protect.gost.ru/gost/details/92d70b32-430f-4a8a-9aeb-dca9134a5046',
  'ГОСТ 2.741-68':'https://protect.gost.ru/gost/details/6862e222-92c7-4859-b076-461e3f2e8d3e',
  'ГОСТ 2.730-73':'https://protect.gost.ru/gost/details/8e7d0ff4-ab0d-44b5-8efd-b0fcdb13950b'
};
const switchingUrl='https://protect.gost.ru/gost/details/75da40c8-a35a-43d3-8577-dcaf897d18f0';
const switching=(reference)=>['ГОСТ 2.755-87',reference,contact[2]];
const measuring=(reference)=>['ГОСТ 2.729-68',reference,'https://files.stroyinf.ru/Data2/1/4294848/4294848013.pdf'];
const magnetic=(item,form)=>['ГОСТ 2.723-68','Таблица 2, п. '+item+', форма '+form,'https://files.stroyinf.ru/Data2/1/4294833/4294833337.pdf'];
const reviewedMeters={current:'а',voltage:'б',milliammeter:'к',millivoltmeter:'л',ohmmeter:'м',megohmmeter:'н',frequencyMeter:'о'};
const energyMeterIds=['meter','phaseMeter','ext-meter-energy-1','ext-meter-energy-3','ext-meter-energy-ct'];
const terminalBlockIds=['ext-term-double','ext-term-triple'];
const rtdIds=['rtd3','ext-rtd4'];
const machine=['ГОСТ 2.722-68','Таблица 1, п. 13 и пп. 3, 6','https://files.stroyinf.ru/Data/182/18223.pdf'];
const graphicalReferences={
  relay:winding,
  opamp:['ГОСТ 2.759-82','Пп. 1.2–1.4, 1.8–1.9, таблица 4, п. 1.1','https://meganorm.ru/Data/36/3606.pdf'],
  crystal:['ГОСТ 2.736-68','Таблица 1, п. 1а и справочное приложение, рисунок 1','https://www.gostrf.com/normadata/1/4294848/4294848021.pdf'],
  phaseAngleMeter:measuring('П. 1а, примечание 2, пример р'),
  loopMeter:measuring('П. 1а, примечание 2, пример к'),
  ...Object.fromEntries(energyMeterIds.map(id=>[id,measuring('П. 1в, примечание 2, пример т, размеры по ГОСТ 2.747-68, п. 10')])),
  ...Object.fromEntries(terminalBlockIds.map(id=>[id,switching('Таблица 5, п. 1.2')])),
  ...Object.fromEntries(rtdIds.map(id=>[id,['ГОСТ 2.728-74','Таблица 1, п. 13а, таблица 6, п. 1. Соединения по ГОСТ 6651-2009, рисунок 1',passive(1)[2]]])),
  xlr:switching('Таблица 5, п. 1.1, таблица 6, п. 4 (общая форма гнездовых контактов)'),
  start:switching('П. 1.1, таблица 10, п. 1.1, привод по ГОСТ 2.721-74, таблица 6, п. 13е'),
  stop:switching('П. 1.1, таблица 10, п. 1.2, привод по ГОСТ 2.721-74, таблица 6, п. 13е'),
  thermocouple:['ГОСТ 2.768-90','Таблица 2, п. 1, справочное приложение, п. 2','https://files.stroyinf.ru/Data2/1/4294833/4294833301.pdf'],
  shunt:['ГОСТ 2.728-74','Таблица 1, п. 3, таблица 6, п. 1 (корпус)','https://files.stroyinf.ru/Data/412/41280.pdf'],
  rectifier:['ГОСТ 2.730-73','Таблица 12, п. 1а','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  rectifier3:['ГОСТ 2.730-73','Таблица 12, п. 2','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  optocoupler:['ГОСТ 2.730-73','Таблица 10, п. 5б и примечание 2','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  switch:switching('Таблица 1, п. 2, таблица 2, п. 10, таблица 3, п. 1.1'),
  ...Object.fromEntries(['ladn13','ladn22','ladn40','ladn04','ladn31','zbe203','zbe204','zbe205'].map(id=>
    ['cabinet-'+id,switching('Пп. 1.1–1.4, таблица 10, пп. 1.1–1.2')])),
  ...Object.fromEntries([1,2,3].map(n=>['cabinet-main-contact-'+n,switching('Таблица 1, п. 1, таблица 2, п. 9.1')])),
  ...Object.fromEntries(Object.entries(reviewedMeters).map(([id,example])=>[id,measuring('П. 1а, примечание 2, пример '+example)])),
  terminal:switching('Таблица 5, п. 1.2'),
  ct:magnetic('30','I'),vt:magnetic('36','II'),autot:magnetic('25','II'),
  scr:['ГОСТ 2.730-73','Таблица 6, п. 5, катодное управление','https://meganorm.ru/Data2/1/4294848/4294848038.pdf'],
  triac:['ГОСТ 2.730-73','Таблица 6, п. 8','https://meganorm.ru/Data2/1/4294848/4294848038.pdf'],
  doorbell:['ГОСТ 2.741-68','Таблица 4, п. 1, размеры по ГОСТ 2.747-68, п. 50','https://files.stroyinf.ru/Data2/1/4294848/4294848019.pdf'],
  battery:['ГОСТ 2.768-90','Таблица 1, п. 2','https://meganorm.ru/Data/25/2566.pdf'],
  ground:['ГОСТ 2.721-74','Таблица 6б, п. 3','https://kovrov.informcad.ru/templates/doc/gost-2-721-74-data-vvedeniya-1975-07-01-1.pdf'],
  nmos:['ГОСТ 2.730-73','Таблица 8, пп. 3б и 4 (для сравнения исполнения)','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  pmos:['ГОСТ 2.730-73','Таблица 8, п. 3а (для сравнения исполнения)','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  motor1:machine,motor3:machine,motordc:machine,generator:machine,
  wattInput:measuring('Примечания к пп. 1–28, пп. 2 и 4, пример однофазного ваттметра'),
  capPolar:['ГОСТ 2.728-74','Таблица 4, п. 2а, таблица 6, п. 10','https://files.stroyinf.ru/Data/412/41280.pdf'],
  variable:['ГОСТ 2.728-74','Таблица 1, п. 4, таблица 6, п. 1 (корпус)','https://files.stroyinf.ru/Data/412/41280.pdf'],
  ptc:['ГОСТ 2.728-74','Таблица 1, п. 13а, таблица 6, п. 1 (корпус)','https://files.stroyinf.ru/Data/412/41280.pdf'],
  ntc:['ГОСТ 2.728-74','Таблица 1, п. 13б, таблица 6, п. 1 (корпус)','https://files.stroyinf.ru/Data/412/41280.pdf'],
  varistor:['ГОСТ 2.728-74','Таблица 1, п. 14, таблица 6, п. 1 (корпус)','https://files.stroyinf.ru/Data/412/41280.pdf'],
  isolator:switching('Таблица 1, п. 3 и таблица 2, п. 11'),
  ...Object.fromEntries([2,3,4].map(n=>['contactor'+n,switching('Таблица 1, п. 1 и таблица 2, п. 9.1')])),
  'ext-transformer-midtap':['ГОСТ 2.723-68','Таблица 2, п. 18','https://helpeng.ru/public/normdoc/eskd/gost_2.723-68.pdf'],
  'ext-transformer-three-windings':['ГОСТ 2.723-68','Таблица 2, п. 19','https://helpeng.ru/public/normdoc/eskd/gost_2.723-68.pdf'],
  ...Object.fromEntries(Object.entries({
    inductor:'1','inductor-tapped':'3','inductor-powder-core':'5','inductor-tunable-core':'6','inductor-tunable-copper':'7',
    'choke-ferromagnetic':'8','reactor-power':'2','transformer-air-fixed':'12а','transformer-air-variable':'12б',
    'transformer-powder-core':'13','transformer-screened':'17'
  }).map(([id,n])=>[id,['ГОСТ 2.723-68','Таблица 2, п. '+n,'https://files.stroyinf.ru/Data2/1/4294833/4294833337.pdf']])),
  'relay-coil-dual':['ГОСТ 2.756-76','Таблица 1, п. 3','https://files.stroyinf.ru/Data/26/2696.pdf'],
  'relay-coil-opposed':['ГОСТ 2.756-76','Таблица 1, п. 5','https://files.stroyinf.ru/Data/26/2696.pdf'],
  npn:['ГОСТ 2.730-73','Таблица 1, п. 4 и таблица 7','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  pnp:['ГОСТ 2.730-73','Таблица 1, п. 3 и таблица 7, п. 1а','https://files.stroyinf.ru/Data2/1/4294848/4294848038.pdf'],
  lamp:['ГОСТ 2.732-68','Таблица 2, п. 1 и п. 4','https://meganorm.ru/Data2/1/4294848/4294848036.htm'],
  indicator:['ГОСТ 2.732-68','Таблица 2, п. 1 и п. 4','https://meganorm.ru/Data2/1/4294848/4294848036.htm'],
  fuse:['ГОСТ 2.727-68','Таблица 3, п. 2','https://meganorm.ru/Data2/1/4294833/4294833334.pdf'],
  diode:semiconductor('1'),zener:semiconductor('4а'),
  tunnelDiode:semiconductor('2'),varactorDiode:semiconductor('6'),schottkyDiode:semiconductor('9'),led:semiconductor('10')
};
const instruments=new Set(['voltage','current','watt','ohmmeter','megohmmeter','frequencyMeter','phaseAngleMeter','milliammeter','millivoltmeter']);
const names={
  'logic-buffer-1':['Логический повторитель','Логический повторитель',['буфер','buffer','повторитель','1']],
  'logic-majority-3':['Логический элемент «не менее двух из трёх»','Не менее двух из трёх',['большинство','мажоритарный элемент','majority','2 из 3']],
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
  variable:['Потенциометр с одним подвижным контактом','Потенциометр',['переменный резистор','RP']],
  ptc:['Терморезистор с положительным температурным коэффициентом сопротивления','Позистор (PTC)',['PTC','позистор','терморезистор']],
  ntc:['Терморезистор с отрицательным температурным коэффициентом сопротивления','Терморезистор (NTC)',['NTC','термистор','терморезистор']],
  cap:['Конденсатор постоянной ёмкости','Конденсатор',['неполярный конденсатор']],
  'ext-home-cross':['Выключатель промежуточный на два направления','Перекрёстный выключатель',['перекрёстный переключатель','перекрёстный выключатель','схема 7']],
  lamp:['Осветительная лампа накаливания','Лампа освещения',['лампочка','EL']],
  indicator:['Сигнальная лампа накаливания','Сигнальная лампа',['контрольная лампа','индикатор','HL']],
  rcd:['Выключатель дифференциального тока без встроенной защиты от сверхтоков','УЗО (ВДТ)',['УЗО','ВДТ','RCD','RCCB']],
  rcbo:['Автоматический выключатель дифференциального тока, L+N','АВДТ',['дифференциальный автомат','дифавтомат','RCBO']]
};
// Retired entries still resolve in projects and keep their numbering slots.
const replacements={'ext-comparator-open':'comp',watt:'wattInput',nand:'logic-nand-2',nor:'logic-nor-2',or:'logic-or-2',
  xor:'logic-xor-2',not:'logic-not-1',freq:'frequencyMeter',ohm:'ohmmeter'};
export const replacementFor=id=>Object.hasOwn(replacements,id)?replacements[id]:null;
// These are generic, unmodified symbols at their default aspect ratio.
// A source can be applicable even if no property has been reviewed.
const graphicalFindings=new Map([
  ['relay','Корпус одной обмотки 12:6 с двумя осевыми выводами. Позиционный код K. Метки 1 и 2 условны.'],
  ['opamp','Прямоугольное основное поле со знаком усиления и ∞. Кружок обозначает инвертирующий вход. Код DA относится к интегральному исполнению. Вспомогательные выводы и выводы питания определяет микросхема.'],
  ['crystal','Сопоставлены два осевых вывода к электродам и прямоугольник пьезоэлемента между ними. Пропорции по модульной сетке требуют сверки.'],
  ['doorbell','Купол R4 и два вывода. Позиционный код HA. Общее УГО без указания рода тока. Обозначения клемм и параметры питания зависят от звонка.'],
  ['phaseAngleMeter','Круг показывающего прибора со знаком φ. Два якоря представляют общий знак. Для рабочего подключения сверяют измерительные цепи прибора.'],
  ['loopMeter','Круг показывающего прибора со знаком mA. Знаки +LOOP и −LOOP указывают полярность функциональных выводов. Питание и шкала зависят от прибора.'],
  ...energyMeterIds.map(id=>[id,'Прямоугольник интегрирующего прибора 10:14 с полосой 4:14, знак Wh или kWh и код PI. '+(id==='meter'?'Два якоря условны. Для рабочего подключения используйте исполнение с явными цепями.':'Якоря указывают функциональные цепи. Расположение клемм и схема подключения зависят от исполнения.')]),
  ...terminalBlockIds.map(id=>[id,'Независимые токопроводящие перемычки с двумя разборными контактами на каждом ярусе. Применимо к изолированным ярусам без внешнего мостика.']),
  ...rtdIds.map(id=>[id,'Чувствительный элемент с положительным температурным коэффициентом, корпус 10:4, код BK. '+(id==='rtd3'?'B и B′ подведены к одному концу чувствительного элемента.':'Токовый и измерительный выводы каждой стороны подведены к одному концу чувствительного элемента.')+' Применимо к датчику с одним чувствительным элементом. Клеммы и цвета проводников определяют по паспорту.']),
  ['xlr','Гнездовые контакты трёхполюсной XLR показаны раздельно дугами. Код XS. Корпусной контакт и геометрия разъёма в плане не показаны.'],
  ...Object.keys(reviewedMeters).map(id=>[id,'Круг показывающего прибора, два осевых вывода и обозначение измеряемой величины или единицы.']),
  ['terminal','Разборное контактное соединение показано незакрашенной окружностью на линии. Буквенный код XT.'],
  ['ct','Шина первичной цепи проходит через контур магнитопровода. Цепь вторичной обмотки раздельная. Буквенный код TA.'],
  ['vt','Раздельные первичная и вторичная обмотки вокруг магнитопровода. Буквенный код TV.'],
  ['autot','Одна обмотка с промежуточным отводом и ферромагнитным магнитопроводом. Буквенный код T.'],
  ['thermocouple','Сверены два проводника, измерительный спай и обозначение положительной ветви. Модульный размерный профиль остаётся открытым.'],
  ['start','Штриховая механическая связь соединяет привод кнопки с замыкающим контактом.'],
  ['stop','Штриховая механическая связь соединяет привод кнопки с размыкающим контактом.'],
  ['shunt','Силовые выводы лежат на оси шунта. Измерительные выводы продолжают короткие стороны прямоугольника 10:4.'],
  ['rectifier','Четыре диода, сеть на серединах плеч, положительная шина общих катодов и отрицательная шина общих анодов.'],
  ['rectifier3','Шесть диодов и три фазных вывода на серединах плеч. Шины выпрямленного напряжения имеют общие катоды и общие аноды.'],
  ['optocoupler','Светодиод и фототранзистор в общем контуре, две стрелки оптической связи и четыре внешних вывода.'],
  ['switch','Маркер функции выключателя нанесён на неподвижную контакт-деталь.'],
  ...['ladn13','ladn22','ladn40','ladn04','ladn31','zbe203','zbe204','zbe205'].map(id=>
    ['cabinet-'+id,'Показаны отдельные контакты в исходном положении и общая механическая связь. Размерный профиль контактных деталей остаётся открытым.']),
  ...[1,2,3].map(n=>['cabinet-main-contact-'+n,'Показаны главные замыкающие контакты. Размерный профиль контактных деталей остаётся открытым.']),
  ['battery','Сверены чередование электродов двух последовательных элементов и полярность крайних электродов. Размерный профиль остаётся открытым.'],
  ['ground','Сверены окружность и три штриха защитного заземления. PE обозначает функцию проводника.'],
  ['variable','Два осевых вывода резистивной дорожки и отдельный подвижный контакт со стрелкой. Корпус 10:4, код RP.'],
  ['ptc','Два осевых вывода, знак t°+, корпус 10:4 и буквенный код RK.'],
  ['ntc','Два осевых вывода, знак t°−, корпус 10:4 и буквенный код RK.'],
  ['varistor','Два осевых вывода, знак U, корпус 10:4 и буквенный код RU.'],
  ['breaker1','Сверены признаки выключателя и автоматического срабатывания.'],
  ['breaker2','Сверены признаки выключателя и автоматического срабатывания.'],
  ['breaker3','Сверены признаки выключателя и автоматического срабатывания.'],
  ['breaker4','Сверены признаки выключателя и автоматического срабатывания.'],
  ['isolator','Сверен признак разъединителя на неподвижной контакт-детали.'],
  ...[2,3,4].map(n=>['contactor'+n,'Сверен круглый квалифицирующий знак на конце неподвижной контакт-детали.']),
  ...['anode','cathode'].flatMap(side=>[2,3].map(n=>['diode-array-'+side+'-'+n,'Сверены контур сборки, общий электрод и раздельные выводы каждого диода.'])),
  ['coil','Сверены общее УГО одной обмотки, пропорция 12:6 и два вывода из середин длинных сторон.'],
  ['no','Сверено открытое исходное положение контактов.'],
  ['nc','Сверено закрытое исходное положение контактов.'],
  ['change','Сверена коммутация общего вывода в исходном положении.'],
  ['wattInput','Сверены окружность прибора и две перпендикулярные цепи тока и напряжения без электрического соединения в месте пересечения.'],
  ['motordc','Сверен знак постоянного тока по ГОСТ 2.721-74, таблица 6г, п. 1. Тип возбуждения и конфигурация клемм остаются открытыми.'],
  ['and','Сверены знак И, расположение входов слева и выхода справа.'],
  ['led','Сверены базовый знак диода с углом 60°, анод и катод и две стрелки излучения.'],
  ['npn','Сверены разнесённые точки подключения к базе и направление стрелки.'],
  ['pnp','Сверены разнесённые точки подключения к базе и направление стрелки.'],
  ['scr','Сверены анод, катод и управляющий отвод у катода.'],
  ['triac','Сверены двунаправленный знак и расположение управляющего отвода.'],
  ['transformer-air-fixed','Две независимые обмотки без магнитопровода и без регулировки связи.'],
  ['transformer-air-variable','Две независимые обмотки без магнитопровода, со стрелкой регулировки связи.'],
  ['transformer-powder-core','Две независимые обмотки и отделённая от них штриховая линия магнитодиэлектрического магнитопровода.'],
  ['transformer-screened','Сопоставлены экран и ферромагнитный магнитопровод.'],
  ['ext-transformer-three-windings','Сверено взаимное расположение трёх обмоток в форме II.'],
  ...['diode','zener','tunnelDiode','varactorDiode','schottkyDiode'].map(id=>[id,'Сверены анод, катод, базовый знак диода с углом 60° и отличительный признак катодной части.']),
  ...['inductor-tapped','inductor-powder-core','inductor-tunable-core','inductor-tunable-copper','choke-ferromagnetic',
      'reactor-power','relay-coil-dual','relay-coil-opposed']
      .map(id=>[id,'Сопоставлена графическая структура обозначения, без проверки размеров.']),
  ...[['and',3,4,8],['or',2,3,4,8],['nand',2,3,4,8],['nor',2,3,4,8],['xor',2],['xnor',2],['not',1],['buffer',1],['majority',3]]
      .flatMap(([kind,...counts])=>counts.map(n=>['logic-'+kind+'-'+n,'Сопоставлены функциональный знак и указатель инверсии при наличии.']))
]);
const verifiedMagnetics=new Map([
  ['inductor','Обмотка без магнитопровода, два конца.'],
  ['inductor-tapped','Обмотка с промежуточным отводом, два конца и отвод.'],
  ['inductor-powder-core','Обмотка с магнитодиэлектрическим магнитопроводом, показанным штрихами.'],
  ['choke-ferromagnetic','Обмотка с ферромагнитным магнитопроводом, показанным сплошной линией.'],
  ['reactor-power','Круговая дуга, два осевых вывода и отдельный внутренний отрезок. УГО применимо на схемах электроснабжения.']
]);
const verifiedResistors=['variable','ptc','ntc','varistor'];
const genericLogic=['and','logic-and-3','logic-and-4','logic-and-8','logic-or-2','logic-or-3',
  'logic-or-4','logic-or-8','logic-buffer-1','logic-majority-3','logic-xor-2',
  ...['nand','nor'].flatMap(kind=>[2,3,4,8].map(n=>'logic-'+kind+'-'+n)),'logic-xnor-2','logic-not-1'];
const recentVerified=new Set([...Object.keys(reviewedMeters),'terminal','wattInput','shunt','ct','vt','autot','transformer-air-fixed','transformer-air-variable','transformer-powder-core','rectifier','rectifier3','optocoupler',...genericLogic,
  'diode','zener','tunnelDiode','varactorDiode','schottkyDiode','led',
  ...['anode','cathode'].flatMap(side=>[2,3].map(n=>'diode-array-'+side+'-'+n)),
  'relay','opamp','doorbell','phaseAngleMeter','loopMeter','xlr',...energyMeterIds,...terminalBlockIds,...rtdIds]);
const verifiedGeneric=new Set(['fuse','lamp','indicator','resistor','cap','capPolar','coil',...verifiedMagnetics.keys(),...verifiedResistors,...recentVerified]);
const contactLimitations={
  no:'Замыкающий контакт в исходном состоянии разомкнут. Пара 13/14 подтверждена на TeSys D. Размерный профиль приложения ещё не подтверждён.',
  nc:'Размыкающий контакт в исходном состоянии замкнут. Пара 21/22 подтверждена на TeSys D. Размерный профиль приложения ещё не подтверждён.',
  change:'Выводы 11/12/14 обозначают общий, замкнутый и разомкнутый контакты, соответственно. Сверено на Finder 40.31. Нормативный размерный профиль и привязка позиционного кода к изделию открыты.'
};
const functionalFindings={
  timerOn:{reference:'Finder · 80.11, реле задержки включения',url:'https://cdn.findernet.com/app/uploads/IB8011_21_41EN.pdf',limits:'Для Finder 80.11 отсчёт начинается при подаче питания на A1/A2. Контакты 15/16/18 — общий, размыкающий и замыкающий.'},
  timerOff:{reference:'Finder · 80.41, реле задержки отключения',url:'https://cdn.findernet.com/app/uploads/IB8011_21_41EN.pdf',limits:'Для Finder 80.41 сигнал B1 управляет задержкой отключения при сохранённом питании A1/A2. Контакты 15/16/18 — общий, размыкающий и замыкающий.'},
  vfd1:{reference:'Schneider Electric · Altivar 320, однофазное питание',url:'https://www.se.com/uk/en/faqs/FA301597/',limits:'L и N в карточке показывают назначение проводников. На однофазных Altivar 320 входные клеммы маркированы L1 и L2.'},
  vfd3:{reference:'Schneider Electric · Altivar 320, монтажное руководство NVE41289',url:'https://www.se.com/nl/en/download/document/NVE41289/',limits:'Клеммы питания, двигателя и тормозного резистора зависят от исполнения. В Altivar 320 используются R/L1–T/L3, U/T1–W/T3, PA/+ и PB либо PBe.'}
};
export function componentRecord(def){
  const {id,name,category,prefix,pins}=def;
  const poles=/^breaker([1-4])$/.exec(id)?.[1];
  const [technicalName,shortName,synonyms]=names[id]??(poles?
    ['Автоматический выключатель, '+poles+(poles==='1'?' полюс':' полюса'),'Автоматический выключатель',['автомат','выключатель',name]]:
    [name,name,def.representation==='functional'?[def.shapes[1].text]:[]]);
  const source=poles?switching('Таблица 1, пп. 2 и 5, таблица 2, пп. 9.5 и 10, таблица 3, п. 2'):['no','nc','change'].includes(id)?contact:id==='coil'?winding:
    id==='resistor'?passive(1):id==='cap'?passive(9):graphicalReferences[id]??(instruments.has(id)?instrument:
      /^logic-/.test(id)||id==='and'?['ГОСТ 2.743-91','Пп. 2.1.7–2.1.8, таблицы 2, 3 и 6, приложение 5, таблица 19','https://ohranatruda.ru/upload/iblock/d1c/4294849507.pdf']:
      id.startsWith('diode-array-')?semiconductor(id.includes('-anode-')?'8':'8а'):null);
  const graphicsFinding=verifiedMagnetics.get(id)??graphicalFindings.get(id)??null;
  const netLabel=/^net(?:PE|N|L[123])$/.test(id);
  const functional=['sensor','vfd','plc','ic','opamp','relay','timer'].includes(id)||def.representation==='functional'||Boolean(def.catalogReference&&!graphicsFinding)||['rcd','rcbo','plc','vfd1','vfd3'].includes(id);
  const verified=verifiedGeneric.has(id);
  const representation=netLabel?'net-label':verified?'gost-confirmed':functional?'functional':graphicsFinding?'gost-reference':def.category?'unconfirmed':'user';
  const electricalModel=modelFor(id)??null;
  const functionalFinding=functionalFindings[id];
  const terminalEvidence=id==='timerOn'||id==='timerOff'?{reference:functionalFinding.reference,url:functionalFinding.url}:
    ['pnpSensor','npnSensor','cabinet-phase-order','cabinet-phase-window','cabinet-overvoltage','cabinet-undervoltage'].includes(id)?def.catalogReference:
    id==='cabinet-zbe203'||id==='cabinet-zbe204'?{
    reference:'Schneider Electric · Terminals description ISO n°1',
    url:id==='cabinet-zbe203'?'https://iportal.se.com/Contents/docs/SQD-ZBE203.PDF':'https://media.distrelec.com/Web/Downloads/_t/ds/ZBE204_eng_tds.pdf'
  }:/^cabinet-ladn(?:13|22|40|04|31)$/.test(id)?{
    reference:'Schneider Electric · TeSys, схема маркировки вспомогательных контактов',
    url:id==='cabinet-ladn22'?'https://www.se.com/us/en/faqs/FA116636/':'https://download.se.com/files?p_Doc_Ref=044493501A64'
  }:['coil','no','nc'].includes(id)?{
    reference:'Schneider Electric TeSys D · A1/A2, 13/14, 21/22',url:'https://www.se.com/uk/en/faqs/FA110040/'
  }:id==='change'?{
    reference:'Finder 40.31 · схема переключающего контакта 11/12/14',url:'https://cdn.findernet.com/app/uploads/S40EN.pdf'
  }:id==='xlr'?{
    reference:'Neutrik · XLR FAQ, нумерация трёх контактов',url:'https://www.neutrik.com/en/neutrik/faq/xlr'
  }:id==='ext-m12-a-3'?{
    reference:'Phoenix Contact · артикул 1409529, схема контактов',url:'https://www.phoenixcontact.com/us/products/1409529'
  }:id==='ext-voltage-ref-shunt'?{
    reference:'Texas Instruments TL431, назначение анода, катода и входа REF',
    url:'https://www.ti.com/lit/ds/symlink/tl431.pdf'
  }:id==='ext-instrument-amp'?{
    reference:'Texas Instruments INA128, таблица 5-1, корпуса D и P',
    url:'https://www.ti.com/lit/ds/symlink/ina128.pdf'
  }:/^cabinet-isw-[1-4]$/.test(id)?{
    reference:'Schneider Electric · Acti9 iSW, A9S66'+id.at(-1)+'40, схемы 1–4P',
    url:'https://download.se.com/files?p_Doc_Ref=ACTI9_3_01_2021'
  }:null;
  const differentialStandard=id==='rcd'||id==='cabinet-rccb-4'?
    {edition:'ГОСТ IEC 61008-1-2020',officialUrl:'https://protect.gost.ru/gost/details/9406174a-660c-49d4-9136-2fc0d989bbee'}:
    /^rcbo$|^cabinet-rcbo-/.test(id)?
      {edition:'ГОСТ IEC 61009-1-2020',officialUrl:'https://protect.gost.ru/gost/details/33d44f6b-03e9-4c77-9f80-855d7ddd74eb'}:null;
  return {
    id,technicalName,shortName,synonyms,replacedBy:replacementFor(id),
    category:({'Автоматика':'Промышленная автоматика','Измерения и соединения':'Соединения и измерения'}[category]??category??'Личная библиотека'),
    prefix,subcategory:def.subcategory??null,representation,terminals:pins.map(({id,label,x,y})=>({id,label,x,y})),
    source:source?{edition:source[0],reference:source[1],url:source[2],officialUrl:['lamp','indicator'].includes(id)?'https://protect.gost.ru/gost/details/6872d6a9-6f04-4469-883c-1028d67ae2d8':
      id==='coil'?'https://protect.gost.ru/gost/details/85f9dba7-0937-4f08-873c-f93570849dc7':
      source[0]==='ГОСТ 2.755-87'?switchingUrl:officialGraphicsSources[source[0]]??null}:functionalFinding?
      {edition:'Документация производителя',reference:functionalFinding.reference,url:functionalFinding.url}:def.catalogReference?
      {edition:'Документация производителя',...def.catalogReference}:null,
    normativeStatus:verified?'verified':graphicsFinding?'partial':'unreviewed',
    terminalStatus:terminalEvidence?'manufacturer-confirmed':verified?'generic-confirmed':'unreviewed',terminalEvidence,
    electricalModel,
    terminologySource:differentialStandard,
    graphicalFinding:graphicsFinding,
    audit:{
      terminalRoles:id==='ct'?'gost-confirmed':'unreviewed',
      technicalName:verified?'gost-confirmed':differentialStandard?'partial':'unreviewed',
      graphics:verified?'gost-confirmed':graphicsFinding?'partial':'unreviewed',
      geometry:verified?'gost-confirmed':'unreviewed',positionDesignation:verified?'gost-confirmed':'unreviewed',
      terminals:terminalEvidence?'manufacturer-confirmed':verified?'generic-confirmed':'unreviewed',purpose:verified?'gost-confirmed':'unreviewed',
      electricalModel:electricalModel?'unreviewed':'not-applicable',
      visual:verified||Object.hasOwn(contactLimitations,id)?'compared':'unreviewed'
    },
    reviewDate:verifiedMagnetics.has(id)||verifiedResistors.includes(id)||recentVerified.has(id)||id==='coil'?'2026-11-29':verified?'2026-11-28':graphicsFinding?'2026-11-29':null,
    limitations:functionalFinding?'Функциональный блок. '+functionalFinding.limits:
      ['relay','opamp','doorbell','phaseAngleMeter','loopMeter','xlr',...energyMeterIds,...terminalBlockIds,...rtdIds].includes(id)?graphicsFinding:
      genericLogic.includes(id)?'Общее УГО в исходной ориентации и положительной логике. Выводы относятся к логической функции. Питание и номера ножек определяет выбранная микросхема. При изменении направления сигналов применяют ГОСТ 2.743-91, п. 2.1.6.':
      ['pnpSensor','npnSensor'].includes(id)?'Функциональный блок трёхпроводного датчика. Указаны три используемых контакта. Контакт 2 разъёма в этой схеме не задействован.':
      id==='wattInput'?'Токовые и напряженческие входы обозначены I и U. Метки ± задают соответствие выводов на схеме. Маркировку прибора определяет паспорт.':
      verifiedResistors.includes(id)?graphicsFinding+' Метки в карточке относятся к выводам УГО. Номера контактов изделия определяет его документация.':id==='coil'?'Общее УГО катушки контактора по ГОСТ 2.756-76, таблица 1, пп. 1–2, таблица 2, п. 2. Код KM по ГОСТ 2.710-81, таблица 1. Назначение A1/A2 подтверждено для TeSys D. Полярность сверяют по исполнению.':verifiedMagnetics.has(id)?graphicsFinding+' Буквенный код L по ГОСТ 2.710-81, таблица 1. Метки выводов условные. Заводскую маркировку сверяют по паспорту.':id==='cabinet-zbe205'?'По паспорту подтверждены клеммы 11/12 размыкающего контакта. Метки NO1/NO2 указывают назначение, заводские номера этой пары не подтверждены.':netLabel?'Метка проводника по ГОСТ 2.709-89. Обозначения PE, N и L1–L3 относятся к проводникам.':id==='fuse'?'Общее УГО по ГОСТ 2.727-68, таблица 3, п. 2. Пропорции 10:4 по ГОСТ 2.747-68, позиция 12. Маркировка конкретного держателя зависит от изделия.':verified?'Подтверждено общее УГО и назначение выводов при исходных пропорциях. Заводская маркировка конкретного исполнения зависит от изделия.':
      contactLimitations[id]??(id==='watt'?'Двухвыводное условное обозначение сохранено для старых схем. Для новых схем используйте ваттметр с раздельными цепями тока и напряжения.':
      graphicsFinding?graphicsFinding+' Размеры и распиновку изделия проверяют отдельно.':functional?
      'Функциональный блок с условными метками выводов. Сверьте клеммы и схему выбранной модификации по паспорту. Нормативная сверка УГО не завершена.':
      'Нормативная сверка не завершена.')
  };
}
