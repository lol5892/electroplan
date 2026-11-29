import {additionalSymbols,magneticSymbols,cabinetSymbols,extendedSymbols} from './catalog.mjs';
const line=(...xy)=>({kind:'path',points:Array.from({length:xy.length/2},(_,i)=>({x:xy[i*2],y:xy[i*2+1]}))});
const rect=(x,y,w,h)=>({kind:'rect',x,y,w,h});
const circle=(x,y,r)=>({kind:'ellipse',x,y,w:r,h:r});
const text=(x,y,value)=>({kind:'text',x,y,text:value});
const pins=(...pairs)=>pairs.map(([x,y,label],i)=>({id:String(i+1),x,y,label:label??String(i+1)}));
const pair=pins([-40,0],[40,0]);
const leads=[line(-40,0,-18,0),line(18,0,40,0)];
const nc=[line(-40,0,-15,0,14,0,40,0),line(-9,8,9,-8)];
const no=[line(-40,0,-15,0,13,-14),line(15,0,40,0)];
const contactNO=[line(-40,0,-22,0,10,-22),line(10,-4,10,4),line(10,0,40,0)];
const contactNC=[line(-40,0,-22,0,10,-16),line(10,-22,10,0,40,0)];
const contactChange=[...contactNC,line(10,11,10,19),line(10,15,40,15)];
// ГОСТ 2.755-87: the function mark belongs to the fixed contact.
const switchPole=(y,automatic)=>[
  line(-40,y,-14,y,14,y-14),line(automatic?22:21,y,40,y),
  ...(automatic?[
    line(18,y-4,26,y+4),line(18,y+4,26,y-4),
    line(-2,y-6,0,y-2,4,y-4,2,y-8)
  ]:[line(21,y-5,21,y+5)])
];
const winding=[line(-40,0,-12,0),rect(-12,-24,24,48),line(12,0,40,0)];
const transformerJoin=12+Math.sqrt(13**2-10**2);
const lampRadius=14;
const lampCross=lampRadius*Math.SQRT1_2;
const lamp=[line(-40,0,-lampRadius,0),line(lampRadius,0,40,0),circle(0,0,lampRadius),line(-lampCross,-lampCross,lampCross,lampCross),
  line(-lampCross,lampCross,lampCross,-lampCross)];
const box=(label)=>[...leads,rect(-18,-13,36,26),text(-12,4,label)];
const symbol=(id,name,prefix,category,shapes,contacts=pair)=>({id,name,prefix,category,shapes,pins:contacts});
const power='Электроснабжение',control='Автоматика',machine='Электрические машины',home='Бытовая электрика',radio='Радиоэлектроника',io='Соединения и измерения';
export const builtin=[
  ...[1,2,3,4].map(n=>{
    const rows=Array.from({length:n},(_,i)=>(i-(n-1)/2)*20);
    // At x=-9 the 45-degree switching blade crosses each row 2.5 units above its baseline.
    const coupling=rows.slice(1).flatMap(row=>{
      const y=row-2.5;
      return [line(-9,y-20,-9,y-16),line(-9,y-12,-9,y-8),line(-9,y-4,-9,y)];
    });
    return symbol('breaker'+n,'Автоматический выключатель, '+n+(n===1?' полюс':' полюса'),'QF',power,
      [...rows.flatMap(y=>switchPole(y,true)),...coupling],pins(...rows.flatMap(y=>[[-40,y],[40,y]])));
  }),
  symbol('fuse','Плавкий предохранитель','FU',power,[line(-40,0,40,0),rect(-20,-8,40,16)]),
  symbol('isolator','Разъединитель','QS',power,switchPole(0,false)),
  symbol('battery','Батарея гальванических элементов','GB',power,[
    line(-40,0,-15,0),line(15,0,40,0),
    line(-15,-16,-15,16),line(-5,-8,-5,8),line(5,-16,5,16),line(15,-8,15,8),
    line(-5,0,5,0)
  ],pins([-40,0,'+'],[40,0,'−'])),
  symbol('supply','Источник питания','G',power,box('DC')),
  symbol('rcd','УЗО','QF',power,[...box('ΔI'),line(-40,10,-18,10),line(18,10,40,10)],pins([-40,0],[-40,10],[40,0],[40,10])),
  symbol('coil','Катушка контактора','KM',control,winding,pins([-40,0,'A1'],[40,0,'A2'])),
  symbol('no','Нормально открытый контакт','KM',control,contactNO,pins([-40,0,'13'],[40,0,'14'])),
  symbol('nc','Нормально закрытый контакт','KM',control,contactNC,pins([-40,0,'21'],[40,0,'22'])),
  symbol('change','Переключающий контакт','SA',control,contactChange,pins([-40,0,'11'],[40,0,'12'],[40,15,'14'])),
  symbol('start','Кнопка «Пуск»','SB',control,[...contactNO,line(-8,-13,-8,-16),line(-8,-18,-8,-21),line(-15,-23,-15,-27,-1,-27,-1,-23)]),
  symbol('stop','Кнопка «Стоп»','SB',control,[...contactNC,line(-8,-9,-8,-12),line(-8,-14,-8,-17),line(-8,-19,-8,-22),line(-15,-23,-15,-27,-1,-27,-1,-23)]),
  symbol('relay','Катушка промежуточного реле','KA',control,box('KA')),
  symbol('timer','Катушка реле времени, функциональный блок','KT',control,box('t')),
  symbol('sensor','Датчик','B',control,box('B')),
  symbol('vfd','Частотный преобразователь','U',control,box('f')),
  symbol('plc','Программируемый контроллер','A',control,box('PLC')),
  ...[['motor1','Однофазный двигатель','M','1~'],['motor3','Трёхфазный двигатель','M','3~'],['motordc','Двигатель постоянного тока','M',''],['generator','Генератор','G','G']].map(([i,n,p,t])=>symbol(i,n,p,machine,i==='motor3'?[circle(0,0,20),{...text(0,0,'M'),anchor:'middle'},{...text(0,12,t),anchor:'middle',size:8},...[-12,0,12].map(y=>line(-40,y,-Math.sqrt(400-y*y),y))]:[...leads,circle(0,0,18),{...text(0,i==='generator'?5:0,p),anchor:'middle'},...(i==='generator'?[]:i==='motordc'?[line(-6,10,6,10)]:[{...text(0,12,t),anchor:'middle',size:8}])],i==='motor3'?pins([-40,-12,'U'],[-40,0,'V'],[-40,12,'W']):pair)),
  symbol('transformer','Трансформатор','T',machine,[circle(-12,0,13),circle(12,0,13),line(-40,-10,-transformerJoin,-10),line(-40,10,-transformerJoin,10),line(transformerJoin,-10,40,-10),line(transformerJoin,10,40,10)],pins([-40,-10],[-40,10],[40,-10],[40,10])),
  symbol('switch','Однополюсный выключатель','SA',home,contactNO),
  symbol('lamp','Осветительная лампа накаливания','EL',home,lamp),
  symbol('socket','Розетка','XS',home,[circle(0,0,13),line(-40,0,-13,0),line(13,0,40,0),line(-7,-6,-7,6),line(7,-6,7,6)]),
  symbol('meter','Счётчик электроэнергии','PI',home,box('Wh')),
  symbol('resistor','Резистор','R',radio,[line(-40,0,-20,0),rect(-20,-8,40,16),line(20,0,40,0)]),
  symbol('variable','Переменный резистор','RP',radio,[...leads,rect(-18,-7,36,14),line(0,-27,0,-7,-4,-12,0,-7,4,-12)],pins([-40,0],[40,0],[0,-27])),
  symbol('cap','Конденсатор','C',radio,[line(-40,0,-3,0),line(3,0,40,0),line(-3,-16,-3,16),line(3,-16,3,16)]),
  ...[['diode','Диод',[]],['led','Светоизлучающий диод',[line(-6,-14,0,-23,-6,-21),line(0,-23,0,-17),line(4,-14,10,-23,4,-21),line(10,-23,10,-17)]],['zener','Односторонний стабилитрон',[line(5,-10,9,-13)]]].map(([i,n,extra])=>symbol(i,n,'VD',radio,[line(-40,0,-11,0),line(-11,-10,5,0,-11,10,-11,-10),line(5,-10,5,10),line(5,0,40,0),...extra],pins([-40,0,'А'],[40,0,'К']))),
  symbol('inductor','Катушка индуктивности без магнитопровода','L',radio,[line(-40,0,-18,0),line(18,0,40,0),...[-13.5,-4.5,4.5,13.5].map(x=>({kind:'arc',x,y:0,w:4.5,h:4.5}))]),
  ...[['ic','Микросхема','DA','IC'],['and','Логический элемент И','DD','&'],['opamp','Операционный усилитель','DA','A']].map(([i,n,p,t])=>symbol(i,n,p,i==='and'?'Цифровая электроника':radio,[rect(-18,-16,36,32),text(-9,4,t),line(-40,-10,-18,-10),line(-40,10,-18,10),line(18,0,40,0)],pins([-40,-10],[-40,10],[40,0]))),
  symbol('terminal','Клемма','XT',io,[...leads,line(-18,0,-6,0),circle(0,0,6),line(6,0,18,0)]),
  symbol('ground','Защитное заземление','PE',io,[line(0,-25,0,0),circle(0,4,16),line(-12,0,12,0),line(-8,5,8,5),line(-4,10,4,10)],pins([0,-25,'PE'])),
  ...['PE','N','L1','L2','L3'].map(n=>symbol('net'+n,'Метка '+n,n,io,[line(-40,0,-13,0),rect(-13,-10,27,20),text(-10,4,n)],pins([-40,0,n]))),
  ...[['voltage','Вольтметр','V'],['current','Амперметр','A'],['watt','Ваттметр','W']].map(([i,n,t])=>symbol(i,n,'P'+t,io,[...leads,circle(0,0,18),{...text(0,5,t),anchor:'middle'}])),
  ...[
    ['ohmmeter','Омметр','Ω'],['megohmmeter','Мегаомметр','MΩ'],
    ['frequencyMeter','Частотомер','Hz'],['phaseAngleMeter','Фазометр','φ'],
    ['milliammeter','Миллиамперметр','mA'],['millivoltmeter','Милливольтметр','mV']
  ].map(([i,n,t])=>symbol(i,n,'P',io,[line(-40,0,-20,0),circle(0,0,20),line(20,0,40,0),{...text(0,5,t),anchor:'middle'}])),
  symbol('indicator','Сигнальная лампа накаливания','HL',io,lamp),
  ...additionalSymbols({line,rect,circle,text,pins,symbol,no,nc,leads}),
  ...[
    ['tunnelDiode','Туннельный диод',line(0,-10,6,-10,6,10,0,10),6],
    ['varactorDiode','Варикап',line(12,-10,12,10),12],
    ['schottkyDiode','Диод Шоттки',line(0,-5,0,-10,6,-10,6,10,12,10,12,5),6]
  ].map(([id,name,detail,lead])=>symbol(id,name,'VD',radio,[
    line(-40,0,-12,0),line(-12,-10,6,0,-12,10,-12,-10),
    ...(id==='varactorDiode'?[line(6,-10,6,10)]:[]),
    detail,line(lead,0,40,0)
  ],pins([-40,0,'А'],[40,0,'К']))),
  ...magneticSymbols({line,rect,pins,symbol}),
  ...cabinetSymbols({line,rect,text,pins,symbol}),
  ...extendedSymbols({line,rect,text,pins,symbol})
];
export const definitions=p=>new Map([...builtin,...p.symbols].map(d=>[d.id,d]));

