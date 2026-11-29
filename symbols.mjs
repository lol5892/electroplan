import {additionalSymbols,magneticSymbols,cabinetSymbols,extendedSymbols,logicGateShapes} from './catalog.mjs';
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
// ГОСТ 2.721-74: 6:2 push-button head, linked mechanically to the blade.
const pushButtonActuator=(bladeY)=>{
  const x=-8,headY=-27;
  const step=(bladeY-headY)/7;
  return [line(x-6,headY+4,x-6,headY,x+6,headY,x+6,headY+4),
    ...[0,2,4,6].map(i=>line(x,headY+i*step,x,headY+(i+1)*step))];
};
// ГОСТ 2.755-87: the apparatus qualifier is on the fixed contact.
const switchPole=(y,kind)=>[
  line(-40,y,-14,y,14,y-14),
  ...(kind==='isolator'?[line(21,y,40,y),line(21,y-5,21,y+5)]:[
    line(22,y,40,y),line(18,y-4,26,y+4),line(18,y+4,26,y-4)
  ]),
  // The automatic-tripping mark shares one edge with the movable contact.
  ...(kind==='breaker'?[line(-2,y-6,0,y-2,4,y-4,2,y-8)]:[])
];
const winding=[line(-40,0,-12,0),rect(-12,-24,24,48),line(12,0,40,0)];
const transformerJoin=12+Math.sqrt(13**2-10**2);
const lampRadius=14;
const lampCross=lampRadius*Math.SQRT1_2;
const lamp=[line(-40,0,-lampRadius,0),line(lampRadius,0,40,0),circle(0,0,lampRadius),line(-lampCross,-lampCross,lampCross,lampCross),
  line(-lampCross,lampCross,lampCross,-lampCross)];
// Shared junction geometry from the diode reference in ГОСТ 2.730-73, appendix 2.
const diodeTip=6,diodeHalfSide=10,diodeBase=diodeTip-diodeHalfSide*Math.sqrt(3);
const diodeJunction=[line(-40,0,diodeBase,0),line(diodeBase,-diodeHalfSide,diodeTip,0,diodeBase,diodeHalfSide,diodeBase,-diodeHalfSide)];
const diodeCathode=line(diodeTip,-diodeHalfSide,diodeTip,diodeHalfSide);
const box=(label)=>[...leads,rect(-18,-13,36,26),text(-12,4,label)];
const symbol=(id,name,prefix,category,shapes,contacts=pair)=>({id,name,prefix,category,shapes,pins:contacts});
// ГОСТ 2.729-68, п. 1в; ГОСТ 2.747-68, п. 10: корпус 10:14 и верхняя полоса высотой 4.
const energyMeterShapes=(contacts,mark,showTerminalRoles)=>{
  const halfHeight=Math.max(28,...contacts.map(pin=>Math.abs(pin.y)+7));
  const halfWidth=halfHeight*5/7;
  const stripEnd=-halfHeight*3/7;
  return [rect(-halfWidth,-halfHeight,2*halfWidth,2*halfHeight),line(-halfWidth,stripEnd,halfWidth,stripEnd),
    {...text(0,halfHeight*2/7+4,mark),anchor:'middle'},
    ...contacts.flatMap(({x,y,label})=>{
      const side=Math.sign(x),edge=side*halfWidth;
      return [line(x,y,edge,y),...(showTerminalRoles?[
        {...text(edge+2*side,y-3,label),anchor:side<0?'end':'start',size:8}
      ]:[])];
    })
  ];
};
const energyMeterVariants=new Set(['phaseMeter','ext-meter-energy-1','ext-meter-energy-3','ext-meter-energy-ct']);
const applyInstrumentSymbol=def=>{
  if(energyMeterVariants.has(def.id)){
    const {representation,catalogPreview,...component}=def;
    return {...component,prefix:'PI',shapes:energyMeterShapes(def.pins,'kWh',true)};
  }
  if(def.id==='loopMeter'){
    const {representation,...component}=def;
    return {...component,shapes:[...indicatingMeterShapes(def.pins,'mA'),
      ...def.pins.map(({x,label})=>({...text(Math.sign(x)*22,-3,label),anchor:x<0?'end':'start',size:8}))
    ]};
  }
  return def;
};
const indicatingMeterShapes=([left,right],mark)=>[
  line(left.x,0,-20,0),circle(0,0,20),line(20,0,right.x,0),{...text(0,5,mark),anchor:'middle'}
];
// ГОСТ 2.755-87, таблица 5, п. 1.2: каждый ярус имеет два разборных контакта.
const applyTerminalBlockSymbol=def=>{
  if(!['ext-term-double','ext-term-triple'].includes(def.id))return def;
  const {representation,catalogPreview,...component}=def;
  const levelCount=def.pins.length/2;
  const radius=4,contactX=16;
  const shapes=def.pins.slice(0,levelCount).flatMap((left,index)=>{
    const right=def.pins[index+levelCount],{y}=left;
    return [line(left.x,y,-contactX-radius,y),circle(-contactX,y,radius),
      line(-contactX+radius,y,contactX-radius,y),circle(contactX,y,radius),line(contactX+radius,y,right.x,y),
      {...text(-contactX-radius-3,y-2,left.label),anchor:'end',size:8},
      {...text(contactX+radius+3,y-2,right.label),anchor:'start',size:8}];
  });
  return {...component,prefix:'XT',shapes};
};
// ГОСТ 2.755-87, таблица 5, п. 1.1 и таблица 6, п. 4: дуговые знаки гнёзд.
const applyConnectorSymbol=def=>{
  if(def.id!=='xlr')return def;
  const {representation,...component}=def;
  const radius=4,centerX=0;
  const shapes=def.pins.flatMap(({x,y,label})=>[
    line(x,y,centerX-radius,y),
    line(...Array.from({length:13},(_,step)=>{
      const angle=(step-6)*Math.PI/12;
      return [centerX-radius*Math.cos(angle),y+radius*Math.sin(angle)];
    }).flat()),
    {...text(-8,y-3,label),anchor:'end',size:8}
  ]);
  return {...component,shapes};
};
// ГОСТ 2.728-74, таблица 1, п. 13а, и ГОСТ 6651-2009, рисунок 1.
const applyResistanceThermometer=def=>{
  if(!['rtd3','ext-rtd4'].includes(def.id))return def;
  const {representation,catalogPreview,...component}=def;
  const shapes=[rect(-20,-8,40,16),line(-16,12,-8,12,16,-12),text(15,-11,'t°+')];
  for(const side of [-1,1]){
    const contacts=def.pins.filter(p=>Math.sign(p.x)===side);
    const junction=side*29;
    shapes.push(line(side*20,0,junction,0));
    for(const {x,y,label} of contacts){
      if(y===0)shapes.push(line(junction,0,x,y));
      else shapes.push(line(junction,0,junction,y,x,y));
      shapes.push({...text(x-side*3,y-2,label),anchor:side<0?'start':'end',size:8});
    }
    if(contacts.length>1)shapes.push(circle(junction,0,1.3));
  }
  return {...component,prefix:'BK',shapes};
};
const power='Электроснабжение',control='Автоматика',machine='Электрические машины',home='Бытовая электрика',radio='Радиоэлектроника',io='Соединения и измерения';
export const builtin=[
  ...[1,2,3,4].map(n=>{
    const rows=Array.from({length:n},(_,i)=>(i-(n-1)/2)*20);
    // At x=-9 the blade crosses each row 2.5 units above its baseline.
    const coupling=rows.slice(1).flatMap(row=>{
      const y=row-2.5;
      return [line(-9,y-20,-9,y-16),line(-9,y-12,-9,y-8),line(-9,y-4,-9,y)];
    });
    return symbol('breaker'+n,'Автоматический выключатель, '+n+(n===1?' полюс':' полюса'),'QF',power,
      [...rows.flatMap(y=>switchPole(y,'breaker')),...coupling],pins(...rows.flatMap(y=>[[-40,y],[40,y]])));
  }),
  symbol('fuse','Плавкий предохранитель','FU',power,[line(-40,0,40,0),rect(-20,-8,40,16)]),
  symbol('isolator','Разъединитель','QS',power,switchPole(0,'isolator')),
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
  symbol('start','Кнопка «Пуск»','SB',control,[...contactNO,...pushButtonActuator(-22*14/32)]),
  symbol('stop','Кнопка «Стоп»','SB',control,[...contactNC,...pushButtonActuator(-16*14/32)]),
  symbol('relay','Катушка промежуточного реле','K',control,winding),
  symbol('timer','Катушка реле времени, функциональный блок','KT',control,box('t')),
  symbol('sensor','Датчик','B',control,box('B')),
  symbol('vfd','Частотный преобразователь','U',control,box('f')),
  symbol('plc','Программируемый контроллер','A',control,box('PLC')),
  ...[['motor1','Однофазный двигатель','M','1~'],['motor3','Трёхфазный двигатель','M','3~'],['motordc','Двигатель постоянного тока','M',''],['generator','Генератор','G','G']].map(([i,n,p,t])=>symbol(i,n,p,machine,i==='motor3'?[circle(0,0,20),{...text(0,0,'M'),anchor:'middle'},{...text(0,12,t),anchor:'middle',size:8},...[-12,0,12].map(y=>line(-40,y,-Math.sqrt(400-y*y),y))]:[...leads,circle(0,0,18),{...text(0,i==='generator'?5:0,p),anchor:'middle'},...(i==='generator'?[]:i==='motordc'?[line(-6,10,6,10)]:[{...text(0,12,t),anchor:'middle',size:8}])],i==='motor3'?pins([-40,-12,'U'],[-40,0,'V'],[-40,12,'W']):pair)),
  symbol('transformer','Трансформатор','T',machine,[circle(-12,0,13),circle(12,0,13),line(-40,-10,-transformerJoin,-10),line(-40,10,-transformerJoin,10),line(transformerJoin,-10,40,-10),line(transformerJoin,10,40,10)],pins([-40,-10],[-40,10],[40,-10],[40,10])),
  symbol('switch','Однополюсный выключатель','SA',home,switchPole(0,'switch')),
  symbol('lamp','Осветительная лампа накаливания','EL',home,lamp),
  symbol('socket','Розетка','XS',home,[circle(0,0,13),line(-40,0,-13,0),line(13,0,40,0),line(-7,-6,-7,6),line(7,-6,7,6)]),
  symbol('meter','Счётчик активной электроэнергии','PI',home,energyMeterShapes(pair,'Wh',false)),
  symbol('resistor','Резистор','R',radio,[line(-40,0,-20,0),rect(-20,-8,40,16),line(20,0,40,0)]),
  symbol('variable','Потенциометр с одним подвижным контактом','RP',radio,[
    line(-40,0,-20,0),rect(-20,-8,40,16),line(20,0,40,0),
    line(0,-27,0,-8),line(-4,-13,0,-8,4,-13)
  ],pins([-40,0],[40,0],[0,-27])),
  symbol('cap','Конденсатор','C',radio,[line(-40,0,-3,0),line(3,0,40,0),line(-3,-16,-3,16),line(3,-16,3,16)]),
  ...[
    ['diode','Диод',[]],
    ['led','Светоизлучающий диод',[-13,-5].flatMap(x=>[line(x,-13,x+9,-22),line(x+4,-22,x+9,-22,x+9,-17)])],
    ['zener','Односторонний стабилитрон',[line(diodeTip,-diodeHalfSide,0,-diodeHalfSide)]]
  ].map(([id,name,extra])=>symbol(id,name,'VD',radio,[...diodeJunction,diodeCathode,line(diodeTip,0,40,0),...extra],pins([-40,0,'А'],[40,0,'К']))),
  symbol('inductor','Катушка индуктивности без магнитопровода','L',radio,[line(-40,0,-18,0),line(18,0,40,0),...[-13.5,-4.5,4.5,13.5].map(x=>({kind:'arc',x,y:0,w:4.5,h:4.5}))]),
  ...[['ic','Микросхема','DA','IC'],['and','Логический элемент И','DD','&']].map(([i,n,p,t])=>{
    const contacts=pins([-40,-10],[-40,10],[40,0]);
    return i==='and'?{...symbol(i,n,p,'Цифровая электроника',logicGateShapes({line,rect,circle,text},contacts,t),contacts),subcategory:'Логические элементы'}:
      symbol(i,n,p,radio,[rect(-18,-16,36,32),text(-9,4,t),line(-40,-10,-18,-10),line(-40,10,-18,10),line(18,0,40,0)],contacts);
  }),
  // ГОСТ 2.759-82, таблица 4, п. 1.1: основной знак без вспомогательных выводов.
  symbol('opamp','Операционный усилитель','DA',radio,[rect(-18,-16,36,32),
    line(-40,-10,-24,-10),circle(-21,-10,3),line(-40,10,-18,10),line(18,0,40,0),
    line(-11,-5,-3,0,-11,5,-11,-5),text(4,4,'∞')],
  pins([-40,-10,'−IN'],[-40,10,'+IN'],[40,0,'OUT'])),
  symbol('terminal','Зажим разборного соединения (клемма)','XT',io,[line(-40,0,-6,0),circle(0,0,6),line(6,0,40,0)]),
  symbol('ground','Защитное заземление','PE',io,[line(0,-25,0,0),circle(0,4,16),line(-12,0,12,0),line(-8,5,8,5),line(-4,10,4,10)],pins([0,-25,'PE'])),
  ...['PE','N','L1','L2','L3'].map(n=>symbol('net'+n,'Метка '+n,n,io,[line(-40,0,-13,0),rect(-13,-10,27,20),text(-10,4,n)],pins([-40,0,n]))),
  // ГОСТ 2.729-68: показывающий прибор с обозначением измеряемой величины внутри круга.
  ...[
    ['voltage','Вольтметр','PV','V'],['current','Амперметр','PA','A'],['watt','Ваттметр','PW','W'],
    ['ohmmeter','Омметр','PR','Ω'],['megohmmeter','Мегаомметр','PR','MΩ'],
    ['frequencyMeter','Частотомер','PF','Hz'],['phaseAngleMeter','Фазометр сдвига фаз','P','φ'],
    ['milliammeter','Миллиамперметр','PA','mA'],['millivoltmeter','Милливольтметр','PV','mV']
  ].map(([id,name,prefix,mark])=>symbol(id,name,prefix,io,indicatingMeterShapes(pair,mark))),
  symbol('indicator','Сигнальная лампа накаливания','HL',io,lamp),
  ...additionalSymbols({line,rect,circle,text,pins,symbol,no,nc,leads})
    .map(applyInstrumentSymbol).map(applyConnectorSymbol).map(applyResistanceThermometer),
  ...[
    ['tunnelDiode','Туннельный диод',line(0,-10,6,-10,6,10,0,10),6],
    ['varactorDiode','Варикап',line(12,-10,12,10),12],
    ['schottkyDiode','Диод Шоттки',line(0,-5,0,-10,6,-10,6,10,12,10,12,5),6]
  ].map(([id,name,detail,lead])=>symbol(id,name,'VD',radio,[
    ...diodeJunction,
    ...(id==='varactorDiode'?[diodeCathode]:[]),
    detail,line(lead,0,40,0)
  ],pins([-40,0,'А'],[40,0,'К']))),
  ...magneticSymbols({line,rect,pins,symbol}),
  ...cabinetSymbols({line,rect,circle,text,pins,symbol}),
  ...extendedSymbols({line,rect,text,pins,symbol})
    .map(applyInstrumentSymbol).map(applyTerminalBlockSymbol).map(applyResistanceThermometer)
];
export const definitions=p=>new Map([...builtin,...p.symbols].map(d=>[d.id,d]));

