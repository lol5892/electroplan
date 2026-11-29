export function additionalSymbols({line,rect,circle,text,pins,symbol,no,nc,leads}) {
  const catalog=[];
  const add=(id,name,prefix,group,shapes,contacts)=>catalog.push(symbol(id,name,prefix,group,shapes,contacts));
  const block=(id,name,prefix,group,label,left,right)=>{
    const side=(names,x)=>names.map((name,i)=>[x,(i-(names.length-1)/2)*14,name]);
    const contacts=[...side(left,-56),...side(right,56)];
    const height=Math.max(left.length,right.length,2)*14+22;
    add(id,name,prefix,group,[rect(-41,-height/2,82,height),{...text(0,-height/2+12,label),anchor:'middle',size:8},
      ...contacts.flatMap(([x,y,name])=>[line(x,y,Math.sign(x)*41,y),{...text(x<0?-39:39,y+3,name),anchor:x<0?'start':'end',size:8}])],pins(...contacts));
  };
  const groups={
    'Промышленная автоматика':[
      ['safety','Реле безопасности','KS','SR','A1 A2 S11 S12','13 14 23 24'],
      ['timerOn','Реле задержки включения','KT','TON','A1 A2','15 16 18'],
      ['timerOff','Реле задержки отключения','KT','TOF','A1 A2 B1','15 16 18'],
      ['latch','Импульсное реле','KA','IMP','A1 A2 S','11 12 14'],
      ['ssrAc','Твердотельное реле переменного тока','VS','SSR~','+ −','L T'],
      ['ssrDc','Твердотельное реле постоянного тока','VS','SSR=','+ −','+OUT −OUT'],
      ['phaseMon','Реле контроля фаз','KV','3~','L1 L2 L3','11 12 14'],
      ['thermal','Тепловое реле перегрузки','KK','OL','L1 L2 L3','T1 T2 T3 95 96'],
      ['vfd1','Преобразователь частоты с однофазным входом','U','VFD','L N PE','U V W'],
      ['vfd3','Преобразователь частоты с трёхфазным входом','U','VFD','L1 L2 L3 PE','U V W P+ BR'],
      ['soft','Устройство плавного пуска','U','SS','L1 L2 L3 A1 A2','T1 T2 T3'],
      ['servo','Сервопривод с обратной связью','U','SERVO','L N CMD EN','U V W FB'],
      ['stepperDrive','Драйвер шагового двигателя','U','STEP','V+ GND STEP DIR EN','A+ A− B+ B−'],
      ['plcIn','Модуль дискретных входов ПЛК','A','DI','I0 I1 I2 I3 COM','BUS'],
      ['plcOut','Модуль дискретных выходов ПЛК','A','DO','BUS L+ M','Q0 Q1 Q2 Q3'],
      ['plcAnalog','Модуль аналогового ввода ПЛК','A','AI','AI+ AI− SH','BUS'],
      ['pnpSensor','Индуктивный датчик приближения, трёхпроводный, PNP НО','B','PNP NO','1/BN 3/BU','4/BK'],
      ['npnSensor','Индуктивный датчик приближения, трёхпроводный, NPN НО','B','NPN NO','1/BN 3/BU','4/BK'],
      ['encoder','Инкрементальный энкодер','B','ENC','V+ GND','A B Z'],
      ['pressure','Датчик давления 4–20 мА','B','P','+LOOP','−LOOP'],
      ['loadCell','Тензодатчик мостовой','B','LC','EX+ EX−','SIG+ SIG−'],
      ['rtd3','Термосопротивление трёхпроводное','B','RTD','A','B B′'],
      ['thermocouple','Термопара','B','TC','T+','T−'],
      ['isolated','Гальванический развязыватель аналогового сигнала','U','ISO','IN+ IN−','OUT+ OUT−'],
      ['valve5','Распределитель с двумя электромагнитами','Y','5/2','Y1+ Y1−','Y2+ Y2−'],
      ['brake','Электромагнитный тормоз','Y','BR','+','−']
    ],
    'Электроснабжение':[
      ['ats','Автоматический ввод резерва','QS','ATS','L1 N1 L2 N2','L N'],
      ['ups','Источник бесперебойного питания','U','UPS','L-IN N-IN PE-IN BAT+ BAT−','L-OUT N-OUT PE-OUT'],
      ['rectifier','Однофазный диодный мост','VD','BR','AC1 AC2','+ −'],
      ['rectifier3','Трёхфазный выпрямитель','VD','BR','L1 L2 L3','+ −'],
      ['inverter','Инвертор постоянного напряжения','U','INV','DC+ DC−','L N'],
      ['buck','Понижающий преобразователь','U','BUCK','VIN GND-IN','VOUT GND-OUT'],
      ['boost','Повышающий преобразователь','U','BOOST','VIN GND-IN','VOUT GND-OUT'],
      ['dcIso','Изолированный преобразователь DC/DC','U','DC/DC','IN+ IN−','OUT+ OUT−'],
      ['psu1','Блок питания 230 В → 24 В','G','PSU','L N PE','+24 0V'],
      ['psu3','Трёхфазный блок питания','G','PSU','L1 L2 L3 PE','+24 0V'],
      ['spd','Устройство защиты от импульсных перенапряжений','FV','SPD','L N','PE'],
      ['rcbo','Автоматический выключатель дифференциального тока, L+N','QF','IΔ / I>','L N','L′ N′'],
      ['phaseMeter','Трёхфазный счётчик прямого включения','PI','kWh','L1 L2 L3 N','L1′ L2′ L3′ N′'],
      ['ct','Трансформатор тока с одной вторичной обмоткой','TA','CT','Л1 Л2','И1 И2'],
      ['vt','Трансформатор напряжения','TV','VT','A X','a x'],
      ['autot','Автотрансформатор с отводом','T','AT','A X','a'],
      ['splitT','Трансформатор со средней точкой','T','TR','P1 P2','S1 CT S2']
    ],
    'Электрические машины':[
      ['motor6','Асинхронный двигатель с шестью выводами','M','3~','U1 V1 W1','U2 V2 W2'],
      ['motorCap','Однофазный двигатель с дополнительной обмоткой','M','1~','U1 U2','Z1 Z2'],
      ['motorPM','Двигатель с постоянными магнитами','M','PM','A+','A−'],
      ['motorField','Двигатель с независимым возбуждением','M','DC','A1 A2','F1 F2'],
      ['motorBldc','Бесщёточный двигатель с датчиками Холла','M','BLDC','U V W','+ − H1 H2 H3'],
      ['motorStep','Биполярный шаговый двигатель','M','STEP','A+ A−','B+ B−'],
      ['gen3','Трёхфазный генератор','G','3~','E+ E−','U V W N'],
      ['resolver','Поворотный трансформатор (резольвер)','B','RES','R1 R2','SIN+ SIN− COS+ COS−']
    ],
    'Бытовая электрика':[
      ['socketPE','Розетка с защитным контактом','XS','XS','L N','PE'],
      ['dimmer','Светорегулятор','SA','DIM','L N','OUT'],
      ['motion','Датчик движения для освещения','B','PIR','L N','L′'],
      ['photoRelay','Фотореле для освещения','KA','LUX','L N','L′'],
      ['doorbell','Звонок','HA','BELL','A1','A2'],
      ['doorChime','Звонок с двумя входами','HA','CHIME','FRONT REAR','COM'],
      ['thermostat','Электронный термостат с выносным датчиком','SK','TEMP','L N T1 T2','COM NO'],
      ['fanDelay','Вентилятор с таймером','M','FAN','L N LT','PE']
    ],
    'Радиоэлектроника':[
      ['npn','Биполярный транзистор NPN','VT','NPN','B','C E'],
      ['pnp','Биполярный транзистор PNP','VT','PNP','B','C E'],
      ['nmos','Полевой транзистор N-MOSFET','VT','NMOS','G','D S'],
      ['pmos','Полевой транзистор P-MOSFET','VT','PMOS','G','D S'],
      ['igbt','Биполярный транзистор с изолированным затвором','VT','IGBT','G','C E'],
      ['scr','Тиристор','VS','SCR','A G','K'],
      ['triac','Симистор','VS','TRIAC','MT1 G','MT2'],
      ['optocoupler','Оптопара с транзисторным выходом','U','OPTO','A K','C E'],
      ['reg','Линейный стабилизатор','DA','LDO','IN EN GND','OUT'],
      ['comp','Компаратор с открытым коллектором','DA','CMP','IN+ IN− VCC GND','OC'],
      ['nand','Логический элемент И-НЕ','DD','NAND','A B','Y'],
      ['nor','Логический элемент ИЛИ-НЕ','DD','NOR','A B','Y'],
      ['or','Логический элемент ИЛИ','DD','OR','A B','Y'],
      ['xor','Логический элемент исключающее ИЛИ','DD','XOR','A B','Y'],
      ['not','Инвертор логического уровня','DD','NOT','A','Y'],
      ['schmitt','Триггер Шмитта','DD','SCH','A','Y'],
      ['dff','D-триггер','DD','DFF','D CLK CLR SET','Q Q̅'],
      ['mux','Цифровой мультиплексор 2:1','DD','MUX','A B S','Y'],
      ['adc','Аналого-цифровой преобразователь','DA','ADC','AIN VREF','SCK DATA CS'],
      ['dac','Цифро-аналоговый преобразователь','DA','DAC','SCK DATA CS VREF','OUT'],
      ['rs485','Приёмопередатчик RS-485','DA','485','DI RO DE RE','A B'],
      ['can','Приёмопередатчик CAN','DA','CAN','TX RX EN','CANH CANL'],
      ['i2c','Датчик с интерфейсом I²C','B','I2C','VCC GND','SDA SCL'],
      ['opampSupply','Операционный усилитель с выводами питания','DA','OP','+IN −IN V+ V−','OUT']
    ],
    'Измерения и соединения':[
      ['scope','Осциллограф, два канала','PA','OSC','CH1 GND1 CH2 GND2',''],
      ['freq','Частотомер','PF','Hz','IN GND',''],
      ['ohm','Омметр','PR','Ω','+','−'],
      ['insulation','Мегаомметр с охранным выводом','PR','MΩ','LINE EARTH','GUARD'],
      ['wattInput','Однофазный ваттметр с раздельными цепями тока и напряжения','PW','W','I+ U+','I− U−'],
      ['shunt','Шунт с измерительными выводами','RS','SH','I+ S+','I− S−'],
      ['loopMeter','Измеритель тока петли','PA','mA','+LOOP','−LOOP'],
      ['usb','Разъём USB 2.0','XS','USB','VBUS D− D+ GND','SH'],
      ['ethernet','Разъём Ethernet RJ45','XS','RJ45','1 2 3 4 5 6 7 8','SH'],
      ['coax','Коаксиальный разъём','XS','COAX','SIG','SH'],
      ['xlr','Трёхконтактная розетка XLR для симметричного аудиосигнала','XS','XLR','1(SH) 2(+) 3(−)',''],
      ['jack','Стереоразъём TRS','XS','TRS','TIP RING SLEEVE',''],
      ['fibre','Оптический приёмопередатчик','U','FIB','TXD RXD VCC GND','TX RX']
    ]
  };
  for(const [group,entries] of Object.entries(groups))for(const [id,name,prefix,label,left,right] of entries){
    block(id,name,prefix,group,label,left.split(' ').filter(Boolean),right.split(' ').filter(Boolean));
    catalog.at(-1).representation='functional';
  }
  // ГОСТ 2.723-68, table 2. The extended leads preserve the existing connection anchors.
  const currentTransformer=catalog.find(d=>d.id==='ct');
  const secondaryJoin=Math.sqrt(18**2-7**2);
  currentTransformer.shapes=[
    circle(0,0,18),line(-56,-7,-28,-7,-28,-24,0,-24,0,24,-28,24,-28,7,-56,7),
    circle(0,-24,1.5),circle(0,24,1.5),line(secondaryJoin,-7,56,-7),line(secondaryJoin,7,56,7)
  ];
  delete currentTransformer.representation;
  const voltageTransformer=catalog.find(d=>d.id==='vt');
  voltageTransformer.name='Измерительный трансформатор напряжения';
  voltageTransformer.shapes=[
    ...[-18,-6,6,18].flatMap(x=>[[-13,1],[13,-1]].map(([y,side])=>
      line(...Array.from({length:17},(_,i)=>{
        const angle=i*Math.PI/16;
        return [x-6*Math.cos(angle),y+side*6*Math.sin(angle)];
      }).flat())
    )),
    line(-24,0,24,0),
    line(-56,-7,-34,-7,-34,-23,-24,-23,-24,-13),line(-56,7,-42,7,-42,-30,24,-30,24,-13),
    line(56,-7,42,-7,42,30,-24,30,-24,13),line(56,7,34,7,34,23,24,23,24,13)
  ];
  delete voltageTransformer.representation;
  const autotransformer=catalog.find(d=>d.id==='autot');
  autotransformer.name='Однофазный автотрансформатор с ферромагнитным магнитопроводом и отводом';
  autotransformer.shapes=[
    ...[-15,-5,5,15].map(y=>line(...Array.from({length:17},(_,i)=>{
      const angle=i*Math.PI/16;
      return [-8+5*Math.sin(angle),y-5*Math.cos(angle)];
    }).flat())),
    line(-18,-20,-18,20),
    line(-56,-7,-35,-7,-35,-25,-8,-25,-8,-20),line(-56,7,-35,7,-35,25,-8,25,-8,20),
    line(-8,0,56,0)
  ];
  delete autotransformer.representation;
  for(const [id,model] of [['pnpSensor','E2E-X5MF1-M1'],['npnSensor','E2E-X5ME1-M1']]){
    catalog.find(d=>d.id===id).catalogReference={
      reference:'Omron · '+model+', схема подключения E2E, №10',
      url:'https://assets.omron.com/m/24413d8c320a900c/original/E2E-Standard-Proximity-Sensor-Datasheet.pdf'
    };
  }
  // ГОСТ 2.730-73, таблица 12: развёрнутые мосты с общими катодной и анодной шинами.
  for(const id of ['rectifier','rectifier3']){
    const bridge=catalog.find(d=>d.id===id);
    const phases=bridge.pins.slice(0,-2),[positive,negative]=bridge.pins.slice(-2);
    const halfSide=5,triangleHeight=halfSide*Math.sqrt(3);
    const top=-34,bottom=34;
    const legs=phases.map((pin,i)=>({pin,x:i*20-(phases.length-1)*10-3}));
    const diode=(x,center,topY,bottomY)=>{
      const cathode=center-triangleHeight/2,anode=center+triangleHeight/2;
      return [line(x,topY,x,cathode),line(x-halfSide,cathode,x+halfSide,cathode),
        line(x-halfSide,anode,x,cathode,x+halfSide,anode,x-halfSide,anode),line(x,anode,x,bottomY)];
    };
    const left=legs[0].x;
    bridge.name=phases.length===2?'Однофазный выпрямительный диодный мост':'Трёхфазный выпрямительный диодный мост';
    bridge.shapes=[
      line(left,top,34,top,34,positive.y,positive.x,positive.y),
      line(left,bottom,34,bottom,34,negative.y,negative.x,negative.y),
      ...legs.flatMap(({pin,x},i)=>[
        ...diode(x,-22,top,pin.y),...diode(x,22,pin.y,bottom),
        line(pin.x,pin.y,x,pin.y),circle(x,pin.y,1),
        ...(i?[circle(x,top,1),circle(x,bottom,1)]:[])
      ])
    ];
    delete bridge.representation;
  }
  // ГОСТ 2.730-73, таблица 10, п. 5б: излучатель и фототранзистор без вывода базы.
  const optocoupler=catalog.find(d=>d.id==='optocoupler');
  const [anode,cathode,collector,emitter]=optocoupler.pins;
  const halfTriangle=5*Math.sqrt(3)/2;
  const housingEnd=(x,start)=>Array.from({length:13},(_,i)=>{
    const angle=start+i*Math.PI/12;
    return [x+21*Math.cos(angle),21*Math.sin(angle)];
  }).flat();
  optocoupler.name='Оптрон с фототранзистором без вывода базы';
  optocoupler.shapes=[
    line(...housingEnd(22,-Math.PI/2),...housingEnd(-22,Math.PI/2),22,-21),
    line(anode.x,anode.y,-49,anode.y,-49,-14,-22,-14,-22,-halfTriangle),
    line(-27,-halfTriangle,-22,halfTriangle,-17,-halfTriangle,-27,-halfTriangle),
    line(-27,halfTriangle,-17,halfTriangle),
    line(-22,halfTriangle,-22,14,-49,14,-49,cathode.y,cathode.x,cathode.y),
    ...[-4,4].flatMap(y=>[line(-12,y,4,y),line(0,y-2,4,y,0,y+2)]),
    line(12,-12,12,12),
    line(12,-5,24,-12,49,-12,49,collector.y,collector.x,collector.y),
    line(12,5,24,12,49,12,49,emitter.y,emitter.x,emitter.y),
    line(17,11,22,5+10*7/12,17,6)
  ];
  delete optocoupler.representation;
  // Keep the original A/G/K and MT1/G/MT2 anchors.
  const scr=catalog.find(d=>d.id==='scr');
  scr.name='Триодный тиристор с управлением по катоду, запираемый в обратном направлении';
  const scrCathode=8,scrHalfSide=10,scrAnode=scrCathode-scrHalfSide*Math.sqrt(3);
  scr.shapes=[
    line(-56,-7,-26,-7,-26,0,scrAnode,0),
    line(scrAnode,-scrHalfSide,scrCathode,0,scrAnode,scrHalfSide,scrAnode,-scrHalfSide),
    line(scrCathode,-scrHalfSide,scrCathode,scrHalfSide),line(scrCathode,0,56,0),
    line(-56,7,-32,7,-32,20,scrAnode,20,scrCathode,scrHalfSide)
  ];
  delete scr.representation;
  const triac=catalog.find(d=>d.id==='triac');
  const triacHalfWidth=8,triacHalfSide=2*triacHalfWidth/Math.sqrt(3);
  triac.shapes=[
    line(-56,-7,-22,-7,-22,10,-triacHalfWidth,10),
    line(-triacHalfWidth,-10,-triacHalfWidth,10),line(triacHalfWidth,-10,triacHalfWidth,10),line(triacHalfWidth,0,56,0),
    line(-triacHalfWidth,-10-triacHalfSide,triacHalfWidth,-10,-triacHalfWidth,-10+triacHalfSide,-triacHalfWidth,-10-triacHalfSide),
    line(triacHalfWidth,10-triacHalfSide,-triacHalfWidth,10,triacHalfWidth,10+triacHalfSide,triacHalfWidth,10-triacHalfSide),
    line(-56,7,-40,7,-40,24,-triacHalfWidth-14*Math.sqrt(3),24,-triacHalfWidth,10)
  ];
  delete triac.representation;
  const bell=catalog.find(d=>d.id==='doorbell');
  bell.name='Звонок электрический';
  // ГОСТ 2.741-68, таблица 4, п. 1; ГОСТ 2.747-68, п. 50, R4.
  const bellRadius=16;
  bell.shapes=[{kind:'arc',x:0,y:-12,w:bellRadius,h:bellRadius},
    line(-56,0,-bellRadius,0,-bellRadius,-12),line(56,0,bellRadius,0,bellRadius,-12)];
  delete bell.representation;
  const thermocouple=catalog.find(d=>d.id==='thermocouple');
  thermocouple.prefix='BK';
  thermocouple.shapes=[
    line(-56,0,-12,0,-12,10,0,22),line(56,0,12,0,12,10,0,22),
    circle(0,22,1),line(-24,7,-16,7),line(-20,3,-20,11)
  ];
  delete thermocouple.representation;
  const wattmeter=catalog.find(d=>d.id==='wattInput');
  // ГОСТ 2.729-68: distinct orthogonal winding axes, with no junction at their intersection.
  wattmeter.shapes=[
    circle(0,0,19),
    line(-56,-7,-27,-7,-27,0,27,0,27,-7,56,-7),
    line(-56,7,-36,7,-36,-27,0,-27,0,27,36,27,36,7,56,7),
    ...[[-23,0],[23,0],[0,-23],[0,23]].map(([x,y])=>circle(x,y,1)),
    ...[[-53,-11,'I+'],[42,-11,'I−'],[-53,19,'U+'],[42,19,'U−']].map(([x,y,label])=>({...text(x,y,label),size:8}))
  ];
  delete wattmeter.representation;
  wattmeter.catalogPreview=[-62,-34,124,68];
  const shunt=catalog.find(d=>d.id==='shunt');
  shunt.name='Шунт измерительный';
  // Measurement leads continue the short sides of the resistor body.
  shunt.shapes=[
    rect(-20,-15,40,16),
    line(-56,-7,-20,-7),line(20,-7,56,-7),
    line(-20,1,-20,7,-56,7),line(20,1,20,7,56,7)
  ];
  delete shunt.representation;
  // Preserve the original B, C and E electrical anchors.
  for(const [id,outgoing] of [['npn',true],['pnp',false]]){
    const d=catalog.find(entry=>entry.id===id);
    const [{x:bx,y:by},{x:cx,y:cy},{x:ex,y:ey}]=d.pins;
    const slope=Math.sqrt(3),base=-9,branchEnd=3;
    const emitterHeight=x=>6+(x-base)/slope;
    const tipX=outgoing?2:-6,tipY=emitterHeight(tipX),direction=outgoing?1:-1;
    const arrowX=tipX-direction*3*slope,arrowY=tipY-direction*3;
    d.shapes=[
      line(bx,by,base,0),line(base,-12,base,12),
      line(base,-6,branchEnd,-emitterHeight(branchEnd),24,-emitterHeight(branchEnd),24,cy,cx,cy),
      line(base,6,branchEnd,emitterHeight(branchEnd),24,emitterHeight(branchEnd),24,ey,ex,ey),
      line(arrowX-1.5,arrowY+1.5*slope,tipX,tipY,arrowX+1.5,arrowY-1.5*slope)
    ];
    delete d.representation;
  }
  for(const [id,pChannel] of [['nmos',false],['pmos',true]]){
    const d=catalog.find(entry=>entry.id===id);
    const tip=pChannel?-3:5,tail=pChannel?3:-1;
    d.name='Полевой транзистор с изолированным затвором, обогащённый, '+(pChannel?'P':'N')+'-канал';
    d.shapes=[
      line(-56,0,-25,0,-25,11,-13,11,-13,-14),
      line(5,-15,5,-8),line(5,-3,5,3),line(5,8,5,15),
      line(5,-12,23,-12,23,-7,56,-7),
      line(5,12,23,12,23,7,56,7),
      line(23,12,23,0,tip,0),line(tail,-3,tip,0,tail,3)
    ];
    delete d.representation;
  }
  const actuators=[
    ['emergency','Аварийная кнопка с грибовидным приводом',nc,[line(-16,-25,16,-25),line(-16,-25,-11,-31,11,-31,16,-25)]],
    ['roller','Концевой выключатель с роликом',no,[line(0,-12,-10,-24,9,-24),circle(13,-24,4)]],
    ['plunger','Концевой выключатель с толкателем',nc,[line(0,-10,0,-29),rect(-5,-29,10,5)]],
    ['pedal','Педальный выключатель',no,[line(0,-12,0,-20,-17,-16),line(-17,-16,16,-28)]],
    ['keySwitch','Ключевой выключатель',no,[line(0,-12,0,-25,13,-25,13,-20),circle(-5,-25,5)]],
    ['pull','Тросовый аварийный выключатель',nc,[line(0,-12,0,-25,15,-25),circle(18,-25,3)]],
    ['float','Поплавковый выключатель',no,[line(0,-12,0,-21,13,-25),circle(19,-25,6)]],
    ['reed','Герконовый выключатель',no,[rect(-22,-18,44,28)]],
    ['selector','Выключатель с поворотной рукояткой, замыкающий контакт',no,[line(0,-12,0,-21),circle(0,-26,5),line(0,-26,7,-32)]]
  ];
  actuators.forEach(([id,name,contacts,actuator])=>add(id,name,({emergency:'SB',selector:'SA',keySwitch:'SA',pedal:'SA',float:'SL'})[id]??'SQ','Кнопки и выключатели',[...contacts,...actuator]));
  for(const poles of [2,3,4]){
    const rows=Array.from({length:poles},(_,i)=>i*14-(poles-1)*7);
    add('contactor'+poles,'Контактор силовой · '+poles+' пол.','KM','Промышленная автоматика',[
      ...rows.flatMap(y=>[line(-40,y,-14,y,12,y-6),line(16,y,40,y),circle(14,y,2)]),
      ...Array.from({length:Math.ceil((rows.at(-1)-rows[0]+18)/4)},(_,i)=>{
        const y=rows[0]-3+i*4;
        return line(0,y,0,Math.min(y+2,rows.at(-1)+15));
      }),rect(-12,rows.at(-1)+15,24,12),
      line(-40,rows.at(-1)+21,-12,rows.at(-1)+21),line(12,rows.at(-1)+21,40,rows.at(-1)+21)
    ],pins(...rows.flatMap((y,i)=>[[-40,y,'L'+(i+1)],[40,y,'T'+(i+1)]]),[-40,rows.at(-1)+21,'A1'],[40,rows.at(-1)+21,'A2']));
  }
  add('capPolar','Конденсатор электролитический поляризованный','C','Радиоэлектроника',[
    line(-40,0,-3,0),line(3,0,40,0),line(-3,-12,-3,12),line(3,-12,3,12),
    line(-16,-11,-8,-11),line(-12,-15,-12,-7)
  ],pins([-40,0,'+'],[40,0,'−']));
  add('crystal','Кварцевый резонатор','ZQ','Радиоэлектроника',[line(-40,0,-12,0),line(12,0,40,0),line(-12,-12,-12,12),line(12,-12,12,12),rect(-6,-9,12,18)]);
  const dependentResistor=[line(-40,0,-20,0),rect(-20,-8,40,16),line(20,0,40,0),line(-16,12,-8,12,16,-12)];
  add('ptc','Терморезистор с положительным температурным коэффициентом сопротивления','RK','Радиоэлектроника',
    [...dependentResistor,text(15,-11,'t°+')]);
  add('ntc','Терморезистор с отрицательным температурным коэффициентом сопротивления','RK','Радиоэлектроника',
    [...dependentResistor,text(15,-11,'t°−')]);
  add('varistor','Варистор','RU','Радиоэлектроника',[...dependentResistor,text(15,-11,'U')]);
  const logicFunctions=[
    ['and','И','&',false,[3,4,8]],
    ['nand','И-НЕ','&',true,[2,3,4,8]],
    ['or','ИЛИ','≥1',false,[2,3,4,8]],
    ['nor','ИЛИ-НЕ','≥1',true,[2,3,4,8]],
    ['xor','Исключающее ИЛИ','EXOR',false,[2]],
    ['xnor','Исключающее ИЛИ-НЕ','EXOR',true,[2]],
    ['not','НЕ','1',true,[1]],
    ['buffer','Повторитель','1',false,[1]],
    ['majority','«не менее двух из трёх»','≥2',false,[3]]
  ];
  for(const [family,label,operation,inverted,inputCounts] of logicFunctions){
    for(const count of inputCounts){
      const rows=Array.from({length:count},(_,i)=>(i-(count-1)/2)*12);
      const name=family==='buffer'?'Логический повторитель':`Логический элемент ${label}, входов: ${count}`;
      const contacts=pins(...rows.map((y,i)=>[-40,y,'X'+(i+1)]),[40,0,'Y']);
      const def=symbol('logic-'+family+'-'+count,name,'DD','Цифровая электроника',
        logicGateShapes({line,rect,circle,text},contacts,operation,inverted),contacts);
      def.subcategory='Логические элементы';
      catalog.push(def);
    }
  }
  for(const common of ['anode','cathode']){
    for(const count of [2,3]){
      const leftCommon=common==='anode';
      const rows=Array.from({length:count},(_,i)=>(i-(count-1)/2)*22);
      const busX=leftCommon?-26:26;
      const commonLeadX=leftCommon?-44:44;
      const separateLeadX=-commonLeadX;
      const cathode=6,halfSide=7,anode=cathode-halfSide*Math.sqrt(3);
      const def=symbol(`diode-array-${common}-${count}`,`Диодная сборка с общим ${leftCommon?'анодом':'катодом'}, диодов: ${count}`,'VD','Силовая электроника',[
        rect(-34,rows[0]-11,68,rows.at(-1)-rows[0]+22),
        line(commonLeadX,0,busX,0),line(busX,rows[0],busX,rows.at(-1)),
        ...(count===2?[circle(busX,0,1.8)]:[]),
        ...rows.flatMap(y=>[
          line(leftCommon?busX:separateLeadX,y,anode,y),
          line(anode,y-halfSide,cathode,y,anode,y+halfSide,anode,y-halfSide),
          line(cathode,y-halfSide,cathode,y+halfSide),
          line(cathode,y,leftCommon?separateLeadX:busX,y),
          circle(busX,y,1.8)
        ])
      ],pins([commonLeadX,0,leftCommon?'А':'К'],...rows.map((y,i)=>[separateLeadX,y,(leftCommon?'К':'А')+(i+1)])));
      def.subcategory='Диодные сборки';
      catalog.push(def);
    }
  }
  return catalog;
}

export function logicGateShapes({line,rect,circle,text},contacts,operation,inverted=false){
  // ГОСТ 2.743-91, пп. 2.1.1–2.1.8 and table 19. Existing adjacent input leads
  // are at least 2M apart. Keep their sheet anchors and place the contour on the grid.
  const module=6;
  const inputs=contacts.slice(0,-1);
  const output=contacts.at(-1);
  const extent=Math.max(...contacts.map(({y})=>Math.abs(y)));
  const halfHeight=Math.max(3,Math.ceil(extent/module)+2)*module;
  const halfWidth=Math.max(3,operation.length)*module;
  const markerRadius=module/2;
  return [
    rect(-halfWidth,-halfHeight,2*halfWidth,2*halfHeight),
    {...text(0,-halfHeight+3*module,operation),anchor:'middle'},
    ...inputs.map(({x,y})=>line(x,y,-halfWidth,y)),
    ...(inverted?[circle(halfWidth+markerRadius,output.y,markerRadius)]:[]),
    line(halfWidth+(inverted?2*markerRadius:0),output.y,output.x,output.y)
  ];
}

export function magneticSymbols({line,rect,pins,symbol}){
  const arc=(x,y,w,h)=>({kind:'arc',x,y,w,h});
  const winding=(y=0)=>[-21,-7,7,21].map(x=>arc(x,y,7,7));
  const leads=y=>[line(-44,y,-28,y),line(28,y,44,y)];
  const core=(y,dashed=false)=>dashed
    ?[-24,-12,0,12,24].map(x=>line(x-3,y,x+3,y))
    :[line(-28,y,28,y)];
  const adjustment=[line(-19,16,19,-23),line(11,-20,19,-23,17,-15)];
  const coil=(id,name,extra=[],contacts=pins([-44,0,'1'],[44,0,'2']))=>
    symbol(id,name,'L','Электроснабжение',[...winding(),...leads(0),...extra],contacts);
  const transformer=(id,name,extra=[],taps=[])=>{
    const upper=winding(-13).map(({x,y,w,h})=>({
      kind:'path',points:Array.from({length:13},(_,i)=>{
        const angle=Math.PI*i/12;
        return {x:x-w*Math.cos(angle),y:y+h*Math.sin(angle)};
      })
    }));
    return symbol(id,name,'T','Трансформаторы',[
      ...upper,...winding(13),...leads(-13),...leads(13),...extra
    ],pins([-44,-13,'1'],[44,-13,'2'],[-44,13,'3'],[44,13,'4'],...taps));
  };
  return [
    coil('inductor-tapped','Катушка индуктивности с одним отводом',[line(0,0,0,-25)],pins([-44,0,'1'],[44,0,'2'],[0,-25,'Отвод'])),
    coil('inductor-powder-core','Катушка индуктивности с магнитодиэлектрическим магнитопроводом',core(-13,true)),
    coil('inductor-tunable-core','Подстраиваемая катушка с магнитодиэлектрическим магнитопроводом',[...core(-13,true),...adjustment]),
    coil('inductor-tunable-copper','Подстраиваемая катушка с медным сердечником',[
      ...adjustment,{kind:'text',x:18,y:-12,text:'Cu',size:8}
    ]),
    coil('choke-ferromagnetic','Дроссель с ферромагнитным магнитопроводом',core(-13)),
    symbol('reactor-power','Реактор для схем электроснабжения','L','Электроснабжение',[
      arc(0,0,19,19),line(-44,0,-19,0),line(19,0,44,0),line(-14,0,14,0)
    ],pins([-44,0,'1'],[44,0,'2'])),
    transformer('transformer-air-fixed','Трансформатор без магнитопровода с постоянной связью'),
    transformer('transformer-air-variable','Трансформатор без магнитопровода с переменной связью',adjustment),
    transformer('transformer-powder-core','Трансформатор с магнитодиэлектрическим магнитопроводом',core(0,true)),
    transformer('transformer-screened','Однофазный трансформатор с ферромагнитным магнитопроводом и межобмоточным экраном',[
      line(-28,-3,28,-3),line(-28,0,38,0)
    ],[[38,0,'Экран']]),
    ...[false,true].map(opposed=>symbol(opposed?'relay-coil-opposed':'relay-coil-dual',
      opposed?'Катушка реле с двумя встречными обмотками':'Катушка реле с двумя независимыми обмотками',
      'KA','Промышленная автоматика',[
        rect(-24,-16,48,32),
        ...[-12,12].flatMap(x=>[line(x,-36,x,-16),line(x,16,x,36)]),
        line(-19,7,-5,-7),opposed?line(5,-7,19,7):line(5,7,19,-7)
      ],pins([-12,-36,'1'],[-12,36,'2'],[12,-36,'3'],[12,36,'4'])))
  ];
}

export function cabinetSymbols({line,rect,circle,text,pins,symbol}){
  const switchgear='Коммутационные аппараты', protection='Защитные аппараты', automation='Промышленная автоматика';
  const records=[];
  const switches='https://download.se.com/files?p_Doc_Ref=ACTI9_3_01_2021';
  const fuseSwitches='https://www.eaton.com/content/dam/eaton/products/electrical-circuit-protection/circuit-breakers/xpole-rccb/eaton-xpole-catalog-en-be-lr.pdf';
  const rcbo='https://www.se.com/uk/en/download/document/D384245/';
  const contacts='https://www.se.com/us/en/faqs/FA321024/';
  const contactors='https://productinfo.se.com/nadigest/5c51d645347bdf0001f1f280/Master/17718_MAIN%20%28bookmap%29_0000058904.xml/$/_17718008_72604';
  const accessories='https://download.se.com/files?p_Doc_Ref=CA909006NL&p_File_Ext=.PDF';
  const add=(id,name,prefix,category,subcategory,mark,left,right,reference,url)=>{
    const side=(labels,x)=>labels.split(' ').filter(Boolean).map((label,i,all)=>[x,(i-(all.length-1)/2)*11,label]);
    const terminals=[...side(left,-57),...side(right,57)];
    const half=Math.max(18,...terminals.map(([,y])=>Math.abs(y)+16));
    const def=symbol('cabinet-'+id,name,prefix,category,[
      rect(-41,-half,82,2*half),
      {...text(0,-half+10,mark),anchor:'middle',size:8},
      ...terminals.flatMap(([x,y,label])=>[
        line(x,y,Math.sign(x)*41,y),
        {...text(Math.sign(x)*38,y+3,label),anchor:x<0?'start':'end',size:8}
      ])
    ],pins(...terminals));
    def.subcategory=subcategory;
    def.catalogReference={reference,url};
    records.push(def);
    return def;
  };
  const drawCabinetContacts=(def,types,mainContacts=false)=>{
    const count=types.length;
    const bladeStart=-7,bladeEnd=3;
    const rise=(bladeEnd-bladeStart)/Math.sqrt(3);
    const blades=def.pins.slice(0,count).map(({y})=>y);
    def.shapes=blades.flatMap((y,i)=>{
      const left=def.pins[i],right=def.pins[i+count];
      const moving=line(left.x,y,bladeStart,y,bladeEnd,y-rise);
      const fixed=types[i]==='C'
        ?[line(bladeEnd,y-rise-2,bladeEnd,y,right.x,y)]
        :mainContacts
          ?[circle(bladeEnd+4,y,2),line(bladeEnd+6,y,right.x,y)]
          :[line(bladeEnd+3,y-2,bladeEnd+3,y+2),line(bladeEnd+3,y,right.x,y)];
      return [moving,...fixed,
        {...text(left.x+3,y-2,left.label),size:8},
        {...text(right.x-3,y-2,right.label),anchor:'end',size:8}
      ];
    });
    // Indicate simultaneous actuation without electrically joining the poles.
    for(const y of blades.slice(0,-1)){
      def.shapes.push(line(bladeStart,y,bladeStart,y+3),line(bladeStart,y+5,bladeStart,y+7),line(bladeStart,y+9,bladeStart,y+11));
    }
  };
  const poles=(count,out=false)=>Array.from({length:count},(_,i)=>(out?2:1)+i*2).join(' ');
  for(const count of [1,2,3,4]){
    add('isw-'+count,'Выключатель-разъединитель, '+count+'P','QS',switchgear,'Выключатели-разъединители','iSW '+count+'P',poles(count),poles(count,true),'Acti 9 · iSW',switches);
  }
  for(const [id,count,neutral] of [['1p',1,false],['1pn',1,true],['2p',2,false],['3p',3,false],['3pn',3,true]]){
    add('fuse-isolator-'+id,'Выключатель-разъединитель с предохранителями, '+id.toUpperCase().replace('PN','P+N'),'QS',protection,'Предохранители','QS/FU',poles(count)+(neutral?' N↑':''),poles(count,true)+(neutral?' N↓':''),'Eaton xPole · Switch-Disconnector-Fuse D0',fuseSwitches);
  }
  for(const count of [2,3,4]){
    add('rcbo-'+count,'Автоматический выключатель дифференциального тока, '+count+'P','QF',protection,'АВДТ','IΔ / I>',poles(count),poles(count,true),'Acti9 iC60 RCBO · D384245',rcbo);
  }
  add('rccb-4','Выключатель дифференциального тока без защиты от сверхтока, 4P','QF',protection,'УЗО','IΔ','L1 L2 L3 N↑','T1 T2 T3 N↓','Acti 9 · iID, 4P','https://shop.se.com/pro/om/en/category/acti-9-residual-current-devices-rcds-381/');
  const ladnPairs={
    LADN13:[53,61,71,81],LADN22:[53,83,61,71],LADN40:[53,63,73,83],
    LADN04:[51,61,71,81],LADN31:[53,73,83,61]
  };
  const contactLabels=(types,side)=>types.map((type,i)=>String((i+1)*10+(type==='O'?(side?4:3):(side?2:1)))).join(' ');
  for(const [model,types] of [['LADN13','OCCC'],['LADN22','OOCC'],['LADN40','OOOO'],['LADN04','CCCC'],['LADN31','OOOC'],['ZBE203','OO'],['ZBE204','CC'],['ZBE205','OC']]){
    const isButton=model.startsWith('ZBE');
    const label=[...types].filter(t=>t==='O').length+' НО / '+[...types].filter(t=>t==='C').length+' НЗ';
    const def=add(model.toLowerCase(),(isButton?'Контактный блок кнопочного поста, ':'Блок вспомогательных контактов контактора, ')+label,
      isButton?'SB':'KM',automation,isButton?'Кнопочные посты':'Вспомогательные контакты',label,model==='ZBE205'?'NO1 11':ladnPairs[model]?.join(' ')??contactLabels([...types],false),model==='ZBE205'?'NO2 12':ladnPairs[model]?.map(n=>n+1).join(' ')??contactLabels([...types],true),model,isButton?contacts:model==='LADN22'?'https://www.se.com/us/en/faqs/FA116636/':'https://download.se.com/files?p_Doc_Ref=044493501A64');
    drawCabinetContacts(def,types);
  }
  for(const [id,name,mark,left,right] of [
    ['of','Контакт положения автоматического выключателя','OF','C','NC NO'],
    ['sd','Контакт сигнализации аварийного отключения','SD','C','NC NO'],
    ['of-sd','Блок контактов положения и аварийного отключения','OF/SD','OF:C SD:C','OF:NC OF:NO SD:NC SD:NO'],
    ['mx','Независимый расцепитель','MX','U1','U2'],
    ['mn','Расцепитель минимального напряжения','MN','U1','U2']
  ])add(id,name,id==='mx'||id==='mn'?'Y':'QF',protection,'Аксессуары выключателей',mark,left,right,'Acti 9 · электрические аксессуары',accessories);
  const phaseRelays='https://download.se.com/files?p_Doc_Ref=PKR6406600';
  const voltageRelays='https://download.se.com/files?p_Doc_Ref=S1A19591';
  for(const [id,name,mark,left,right,model,url] of [
    ['phase-order','Реле контроля чередования и обрыва фаз','SEQ','L1 L2 L3','11 12 14','RM17TG00',phaseRelays],
    ['phase-window','Трёхфазное реле контроля напряжения с двумя перекидными контактами','3~ U','L1 L2 L3','11 12 14 21 22 24','RM35TF30',phaseRelays],
    ['overvoltage','Реле контроля напряжения, режим максимального напряжения','U>','A1 A2','11 12 14','RM17UAS14/15/16',voltageRelays],
    ['undervoltage','Реле контроля напряжения, режим минимального напряжения','U<','A1 A2','11 12 14','RM17UAS14/15/16',voltageRelays]
  ])add(id,name,'KV',automation,'Реле контроля',mark,left,right,'Schneider Electric · '+model+', схема подключения',url);
  const surge='https://www.dehn-international.com/en-INT/store/f/295255/dehnguard-modular-7f1140c5';
  for(const [id,topology,left,right] of [
    ['tt-single','1+1','L N','PE'],
    ['tt-three','3+1','L1 L2 L3 N','PE'],
    ['tn-three','4+0','L1 L2 L3 N','PE'],
    ['tt-three-remote','3+1 с сигнальным контактом','L1 L2 L3 N','PE C NC NO']
  ])add('spd-'+id,'Устройство защиты от импульсных перенапряжений, '+topology,'FV',protection,'УЗИП','SPD '+topology.split(' ')[0],left,right,'DEHNguard modular · топологии TT/TN',surge);
  const tesys='https://download.se.com/files?p_Doc_Ref=S1A72877';
  add('starter-direct','Пускатель прямого пуска двигателя','KM',automation,'Пускатели','DOL','L1 L2 L3 A1 A2','T1 T2 T3 95 96','TeSys Deca · силовые и управляющие выводы',tesys);
  add('starter-reversing','Реверсивный пускатель двигателя с блокировкой','KM',automation,'Пускатели','REV','L1 L2 L3 F1 F2 R1 R2','T1 T2 T3','TeSys Deca · LC2D',tesys);
  add('thermal-dual-signal','Тепловое реле перегрузки с двумя сигнальными контактами','KK',protection,'Тепловые реле','OL','L1 L2 L3 95 97','T1 T2 T3 96 98','TeSys LRD · FA107663','https://www.se.com/be/en/faqs/FA107663/');
  add('selector-two','Кнопочный пост с двухпозиционным переключателем и отдельными контактами','SA',switchgear,'Переключатели','0–1','I1 I2','O1 O2','Harmony XB4/XB5 · варианты контактных блоков',contacts);
  add('selector-three','Трёхпозиционный переключатель с отдельными контактами положения','SA',switchgear,'Переключатели','I–0–II','I1 I2 I3','O1 O2 O3','Harmony XB4/XB5 · FA139903','https://www.se.com/ie/en/faqs/FA139903/');
  for(const count of [1,2,3]){
    const def=add('main-contact-'+count,'Группа главных замыкающих контактов, '+count+'P','KM',automation,'Главные контакты','MAIN '+count+'P',poles(count),poles(count,true),'TeSys Deca · главные контакты',tesys);
    drawCabinetContacts(def,'O'.repeat(count),true);
  }
  return records;
}
export function extendedSymbols({line,rect,text,pins,symbol}){
  const records=[];
  // The labels describe electrical interfaces. They are not physical terminal numbers unless stated.
  const block=(id,name,prefix,category,subcategory,mark,inputs,outputs,reference)=>{
    const left=inputs.trim().split(/\s+/).filter(Boolean);
    const right=outputs.trim().split(/\s+/).filter(Boolean);
    const halfHeight=Math.max(20,Math.max(left.length,right.length)*6+9);
    const halfWidth=Math.max(42,mark.length*2.8,(Math.max(0,...left.map(s=>s.length))+Math.max(0,...right.map(s=>s.length)))*3+12);
    const shapes=[rect(-halfWidth,-halfHeight,2*halfWidth,2*halfHeight),{...text(0,-halfHeight+9,mark),anchor:'middle',size:8}];
    const terminals=[];
    for(const [side,labels] of [[-1,left],[1,right]]){
      labels.forEach((label,index)=>{
        const x=side*halfWidth;
        const y=(index-(labels.length-1)/2)*12+4;
        shapes.push(line(x,y,x+16*side,y),{...text(x-3*side,y+3,label),anchor:side<0?'start':'end',size:8});
        terminals.push([x+16*side,y,label]);
      });
    }
    const def=symbol('ext-'+id,name,prefix,category,shapes,pins(...terminals));
    records.push({...def,subcategory,representation:'functional',catalogPreview:[-halfWidth-20,-halfHeight-4,halfWidth*2+40,halfHeight*2+8],...
      (reference?{catalogReference:reference}:{})});
  };
  const group=(category,subcategory,prefix,rows)=>{
    for(const row of rows.trim().split('\n')){
      const [id,name,mark,left,right]=row.trim().split('|');
      block(id,name,id.startsWith('ct-')?'TA':id.startsWith('vt-')?'TV':/^(contactor-|starter-)/.test(id)?'KM':id==='home-bell-transformer'?'T':prefix,category,subcategory,mark,left,right);
    }
  };
  const numbered=(prefix,count)=>Array.from({length:count},(_,i)=>prefix+(i+1)).join(' ');
  const automation='Промышленная автоматика';
  const power='Электроснабжение';
  const machines='Электрические машины';
  const wiring='Измерения и соединения';
  const switching='Коммутационные аппараты';
  const protection='Защитные аппараты';
  const home='Бытовая электрика';
  const radio='Радиоэлектроника';
  const electronics='Силовая электроника';
  const digital='Цифровая электроника';
  const siemensWiring={
    url:'https://cache.industry.siemens.com/dl/files/302/109977302/att_1307432/v1/s71200_system_manual_en-US.pdf'
  };
  const plcWiringExamples={
    'di-dc-8':'SM 1221, 6ES7221-1BF32-0XB0, табл. A-113',
    'di-dc-16':'SM 1221, 6ES7221-1BH32-0XB0, табл. A-114',
    'dq-source-8':'SM 1222, 6ES7222-1BF32-0XB0, табл. A-121',
    'dq-relay-8':'SM 1222, 6ES7222-1HF32-0XB0, табл. A-120',
    'ai-ui-4':'SM 1231, 6ES7231-4HD32-0XB0, табл. A-149',
    'ai-ui-8':'SM 1231, 6ES7231-4HF32-0XB0, табл. A-150',
    'ai-tc-4':'SM 1231, 6ES7231-5QD32-0XB0, табл. A-175'
  };
  const plcSource={reference:'Siemens · S7-1200, сигнальные модули',url:'https://docs.tia.siemens.cloud/r/simatic_s7_1200_manual_collection_enus_20/ordering-information/signal-modules-sms-signal-boards-sbs-and-battery-boards-bbs'};
  for(const [id,name,mark,counts,kind,reference] of [
    ['di-dc','Модуль дискретного ввода 24 В DC','DI DC',[8,16],'in',plcSource],
    ['di-ac','Модуль дискретного ввода 120/230 В AC','DI AC',[8],'in'],
    ['dq-source','Модуль дискретного вывода с подачей тока','DQ SRC',[8,16],'out',plcSource],
    ['dq-sink','Модуль дискретного вывода с отводом тока','DQ SNK',[8,16],'out'],
    ['dq-relay','Модуль релейных выходов','DQ RLY',[8,16],'relay',plcSource],
    ['ai-ui','Модуль аналогового ввода напряжения или тока','AI U/I',[4,8],'pair',plcSource],
    ['ai-tc','Модуль ввода термопар','AI TC',[4,8],'pair',plcSource],
    ['ai-rtd','Модуль ввода термометров сопротивления','AI RTD',[4,8],'rtd',plcSource],
    ['aq-ui','Модуль аналогового вывода напряжения или тока','AQ U/I',[2,4],'analog-out',plcSource]
  ]){
    for(const count of counts){
      const channel=numbered(kind==='in'?'I':'Q',count);
      const pairs=Array.from({length:count},(_,i)=>'CH'+(i+1)+'+ CH'+(i+1)+'−').join(' ');
      const rtd=Array.from({length:count},(_,i)=>'CH'+(i+1)+'+ CH'+(i+1)+'− CH'+(i+1)+'S').join(' ');
      const banks=numbered('COM',Math.ceil(count/4));
      const ports={
        in:[channel,banks],out:['L+ M '+banks,channel],relay:[banks,channel],
        pair:[pairs,'L+ M'],rtd:[rtd,'L+ M'],'analog-out':['L+ M',pairs]
      };
      const wiringExample=plcWiringExamples[id+'-'+count];
      const wiringReference=wiringExample
        ?{...siemensWiring,reference:'Siemens · пример исполнения '+wiringExample+' (V4.7, 12/2024)'}
        :reference;
      block('plc-'+id+'-'+count,name+', '+count+' каналов','A',automation,'Модули ПЛК',mark,...ports[kind],wiringReference);
    }
  }
  group(automation,'Контроллеры и сеть','A',`
    io-link-master|Мастер IO-Link, функциональное представление четырёх портов класса A|IO-LINK|L+ M ETH|C/Q1 C/Q2 C/Q3 C/Q4
    as-i-master|Мастер шины AS-Interface|AS-i|L+ M ETH|ASi+ ASi−
    pn-remote|Интерфейс удалённого ввода-вывода PROFINET|PN I/O|L+ M|PN1 PN2
    pb-remote|Интерфейс удалённого ввода-вывода PROFIBUS DP|DP I/O|L+ M|A B SH
    can-remote|Интерфейс удалённого ввода-вывода CANopen|CANopen|L+ M|CAN-H CAN-L GND
    modbus-gw|Шлюз Modbus TCP — Modbus RTU|MODBUS|L+ M ETH|D+ D− COM
    pn-switch|Управляемый промышленный коммутатор PROFINET, 4 порта|PN SW|L+ M|P1 P2 P3 P4
    fiber-media|Преобразователь среды Ethernet, медь — оптоволокно|ETH/FO|L+ M RJ45|TX RX
    hmi-eth|Операторская панель с интерфейсом Ethernet|HMI|L+ M|ETH
    plc-pto|Модуль импульсного управления движением, два канала|PTO|L+ M|PUL1 DIR1 PUL2 DIR2
    plc-hsc|Модуль высокоскоростного счёта с входами A/B/Z|HSC|A B Z GATE|L+ M
    plc-strain|Весовой модуль ПЛК для шестипроводного моста|WEIGH|EX+ EX− SEN+ SEN−|SIG+ SIG−
    plc-ssi|Модуль ПЛК для абсолютного энкодера SSI|SSI|L+ M DATA+ DATA−|CLK+ CLK−
    plc-safety-in|Модуль безопасного дискретного ввода, два двухканальных контура|F-DI|I1A I1B I2A I2B|VS1 VS2 M
    plc-safety-out|Модуль безопасного дискретного вывода с переключением двух полюсов|F-DQ|L+ M|Q1P Q1M Q2P Q2M
    plc-splitter|Распределитель последовательной сети RS-485 с изоляцией ветвей|RS-485|L+ M A B|A1 B1 A2 B2
  `);
  records.find(d=>d.id==='ext-io-link-master').catalogReference={
    reference:'ifm · пример AL1100, сигналы C/Q, схемы питания и физических разъёмов X01–X04',
    url:'https://media.ifm.com/dam/8eabb332-e850-4c1a-9579-7397b7b521e54/Original/AL1100-01_EN-GB.pdf'
  };
  group(automation,'Датчики и обратная связь','B',`
    inductive-two|Индуктивный выключатель двухпроводный AC|IND 2~|L|LOAD
    inductive-namur|Индуктивный датчик с интерфейсом NAMUR|NAMUR|+|−
    inductive-complement|Индуктивный датчик с комплементарными выходами PNP|IND PNP|L+ M|NO NC
    cap-level|Ёмкостный сигнализатор уровня с релейным выходом|CAP LEVEL|L+ M|C NO NC
    cap-analog|Ёмкостный датчик перемещения с выходом напряжения|CAP U|L+ M|Uout
    optical-through-tx|Излучатель барьерного фотоэлектрического датчика|OPT TX|L+ M|TEST
    optical-through-rx|Приёмник барьерного фотоэлектрического датчика|OPT RX|L+ M|Q
    optical-retro|Рефлекторный фотоэлектрический датчик с дискретным выходом|RETRO|L+ M|Q
    optical-diffuse|Диффузный фотоэлектрический датчик с подавлением фона|BGS|L+ M TEACH|Q
    optical-fork|Щелевой фотоэлектрический датчик|FORK|L+ M|Q
    optical-color|Датчик цвета с отдельным входом обучения|RGB|L+ M TEACH|Q1 Q2 Q3
    optical-curtain|Приёмник световой завесы с двумя выходами OSSD|OSSD|L+ M RESET EDM|OSSD1 OSSD2
    ultra-distance|Ультразвуковой датчик расстояния с аналоговым выходом|US DIST|L+ M SYNC|Iout
    laser-distance|Лазерный датчик расстояния с аналоговым и дискретным выходами|LASER|L+ M LASER-OFF|Uout Q
    pressure-switch|Реле давления с переключающим контактом|PRESS SW|C|NO NC
    differential-pressure|Преобразователь перепада давления, 4–20 мА|Δp|+|−
    vacuum-switch|Вакуумный выключатель с выходом PNP|VAC|L+ M|Q
    flow-pulse|Датчик расхода с импульсным выходом|FLOW|L+ M|PULSE
    flow-four-wire|Расходомер с токовым и импульсным выходами|FLOW I/P|L+ M|I+ I− PULSE COM
    radar-level|Радарный уровнемер с двухпроводным токовым выходом|RADAR|+|−
    tuning-fork|Вибрационный сигнализатор уровня с переключающим контактом|LEVEL|L+ M|C NO NC
    conductivity-level|Реле контроля уровня электропроводной жидкости по трём электродам|COND|L N E0 E1 E2|C NO NC
    humidity|Преобразователь относительной влажности с выходом 0–10 В|RH|L+ M|Uout
    temp-hum|Комбинированный преобразователь температуры и влажности|T/RH|L+ M|T RH
    vibration|Преобразователь виброскорости с токовым выходом|VIB|+|−
    hall-current|Датчик тока Холла с двухполярным питанием|I HALL|+V 0V −V|OUT
    rpm-probe|Индуктивный датчик частоты вращения с пассивным выходом|RPM|S+|S−
    thermistor-motor|Цепочка термисторов PTC для контроля нагрева двигателя|PTC M|T1|T2
    rtd4|Термометр сопротивления, четырёхпроводное подключение|RTD 4|I+ S+|I− S−
    load-cell6|Тензометрический датчик силы, шестипроводное подключение|BRIDGE|EX+ EX− SEN+ SEN−|SIG+ SIG−
    encoder-line|Инкрементальный энкодер с дифференциальными выходами A/B/Z|ABZ|L+ M|A+ A− B+ B− Z+ Z−
    encoder-ssi|Абсолютный энкодер SSI|SSI|L+ M CLK+ CLK−|DATA+ DATA−
    encoder-resolver-interface|Преобразователь сигналов резольвера в квадратурные импульсы|RDC|EX+ EX− SIN+ SIN− COS+ COS−|A B Z
    limit-positive|Концевой выключатель с принудительным размыканием|LIMIT|11|12
    limit-dual|Концевой выключатель с независимыми НЗ и НО контактами|LIMIT|11 23|12 24
    rope-reset|Тросовый аварийный выключатель с ручным возвратом|ROPE|11 21 33|12 22 34
    guard-rfid|Бесконтактный датчик защитной двери с кодированием RFID|GUARD|L+ M|OSSD1 OSSD2
    guard-lock|Выключатель защитного ограждения с электромагнитной блокировкой|LOCK|A1 A2 11 21|12 22
  `);
  group(automation,'Реле времени','KT',`
    delay-power-co|Реле времени с задержкой включения от питания и переключающим контактом|TON|A1 A2 C|NO NC
    delay-trigger-co|Реле времени с задержкой включения по управляющему входу|TON|A1 A2 S C|NO NC
    delay-trigger-off|Реле времени с задержкой отключения по управляющему входу|TOFF|A1 A2 S C|NO NC
    delay-power-off|Реле времени с задержкой отключения после снятия питания|TRUE OFF|A1 A2 C|NO NC
    interval-power|Реле времени с интервальным включением от питания|INTERVAL|A1 A2 C|NO NC
    interval-trigger|Реле времени с интервальным включением по управляющему входу|INTERVAL|A1 A2 S C|NO NC
    cyc-on|Циклическое реле времени с началом с импульса|FLASH ON|A1 A2 C|NO NC
    cyc-off|Циклическое реле времени с началом с паузы|FLASH OFF|A1 A2 C|NO NC
    pulse-edge|Реле формирования одиночного импульса по фронту|ONE SHOT|A1 A2 S C|NO NC
    delay-star-delta|Реле времени пуска звезда — треугольник|Y/Δ|A1 A2 C|Y Δ
    delay-reset|Реле времени с входом сброса и двумя выходными группами|T/RESET|A1 A2 S RESET C1 C2|NO1 NC1 NO2 NC2
    calendar-week|Недельное программируемое реле времени|7d|L N C|NO NC
    calendar-astro|Астрономическое реле времени|ASTRO|L N C|NO NC
  `);
  group(automation,'Контроль и безопасность','K',`
    safety-estop|Реле аварийного останова с контролируемым ручным пуском|E-STOP|A1 A2 S11 S12 S21 S22 RESET EDM|13 14 23 24
    safety-twohand|Реле двуручного управления|2 HAND|A1 A2 CH1 CH2 EDM|13 14 23 24
    safety-speed|Реле безопасного контроля нулевой скорости|ZERO SPEED|A1 A2 S1 S2 RESET|13 14 23 24
    safety-extension|Модуль расширения безопасных контактов|SAFE OUT|A1 A2 EDM1 EDM2|13 14 23 24 33 34
    relay-current-ac|Реле контроля переменного тока измерительным входом|I AC|A1 A2 Iin Icom C|NO NC
    relay-current-dc|Реле контроля постоянного тока с внешним шунтом|I DC|A1 A2 SH+ SH− C|NO NC
    relay-leakage|Реле дифференциального тока с внешним тороидом|IΔ|A1 A2 S1 S2 C|NO NC
    relay-neutral|Реле контроля обрыва нейтрали и асимметрии фаз|3~ N|L1 L2 L3 N C|NO NC
    relay-insulation-it|Устройство контроля изоляции сети IT|IMD|A1 A2 L1 L2 PE C|NO NC
    relay-thermistor|Реле защиты двигателя по термисторам PTC|PTC|A1 A2 T1 T2 RESET C|NO NC
    relay-power|Реле контроля активной мощности двигателя|P|L1 L2 L3 S1 S2 C|NO NC
    relay-power-factor|Реле контроля коэффициента мощности|cos φ|L1 L2 L3 S1 S2 C|NO NC
    relay-pump-alternate|Реле чередования двух насосов|PUMP|L N START BOOST FAULT|Q1 Q2
    relay-latch-two-coil|Бистабильное реле с обмотками установки и сброса|SET/RESET|SET+ SET− RESET+ RESET− C|NO NC
    relay-latch-polar|Бистабильное поляризованное реле с одной обмоткой|LATCH|A1 A2 C|NO NC
    relay-reed|Герконовое реле с замыкающим контактом|REED|A1 A2 13|14
    relay-diode|Промежуточное DC-реле с защитным диодом обмотки|DC + D|A1+ A2− C|NO NC
    relay-force|Реле с принудительно направляемыми контактами|FORCE|A1 A2 13 23 31|14 24 32
  `);
  group(power,'Ввод и распределение','A',`
    ats-open-2|Переключатель ввода резерва с разрывом перед замыканием, двухполюсный|ATS 2P|L1 N1 L2 N2|L N
    ats-open-4|Переключатель ввода резерва с разрывом перед замыканием, четырёхполюсный|ATS 4P|A1 B1 C1 N1 A2 B2 C2 N2|L1 L2 L3 N
    ats-controller|Контроллер автоматического ввода резерва с пуском генератора|ATS CTRL|A1 A2 S1 S2 FB1 FB2|K1 K2 GEN
    bus-section|Контроллер секционного выключателя|BUS TIE|A1 A2 UA UB POS|OPEN CLOSE
    pfc-controller|Регулятор реактивной мощности, шесть ступеней|PFC 6|L1 L2 S1 S2 COM|K1 K2 K3 K4 K5 K6
    generator-sync|Устройство автоматической синхронизации генератора|SYNC|UG1 UG2 UB1 UB2 INH|RAISE LOWER CLOSE
    shore-transfer|Переключатель берегового и бортового питания с коммутируемой нейтралью|SHORE|LS NS LG NG|L N
    ups-bypass|Внешний сервисный байпас ИБП, однофазный|BYPASS|LIN NIN LUPS NUPS|L N
    psu-dual|Двухполярный источник питания|±DC|L N PE|+V 0V −V
    psu-redundancy|Модуль резервирования двух источников постоянного тока|ORING|IN1+ IN1− IN2+ IN2−|OUT+ OUT−
    psu-buffer|Буферный модуль питания постоянного тока|BUFFER|IN+ IN−|OUT+ OUT− READY
    dc-ups-battery|Модуль бесперебойного питания DC с внешней батареей|DC UPS|IN+ IN− BAT+ BAT−|OUT+ OUT−
    current-share|Контроллер параллельных источников с выравниванием тока|SHARE|S1 S2|BAL1 BAL2
    battery-balance|Балансир двух последовательно включённых аккумуляторов|BAL|B+ MID|B−
    battery-bms|Система управления четырьмя ячейками с раздельными портами заряда и нагрузки|BMS 4S|B0 B1 B2 B3 B4|P− C−
    pv-string|Фотоэлектрическая цепочка модулей|PV|+|−
    pv-combiner|Щит объединения двух фотоэлектрических цепочек|PV BOX|PV1+ PV1− PV2+ PV2−|OUT+ OUT− PE
    pv-mppt|Контроллер заряда с отслеживанием точки максимальной мощности|MPPT|PV+ PV− BAT+ BAT−|LOAD+ LOAD−
    evse-controller|Контроллер зарядной станции с линиями CP и PP|EVSE|L+ M CP PP|K LOCK
    insulation-locator|Локатор повреждения изоляции с двумя входами трансформаторов|IFL|L+ M|CT1+ CT1− CT2+ CT2−
  `);
  group(protection,'Защита цепей и двигателей','Q',`
    fuse-striker|Плавкий предохранитель с отдельным контактом сигнализации бойка|FUSE AUX|L C|T NO NC
    fuse-pv|Двухполюсный держатель фотоэлектрических предохранителей|gPV|PV+ PV−|OUT+ OUT−
    breaker-motor|Автоматический выключатель защиты двигателя с контактом срабатывания|MPCB|L1 L2 L3 C|T1 T2 T3 NO NC
    breaker-dc-bipolar|Двухполюсный автоматический выключатель DC для двух проводников|2P DC|+ −|OUT+ OUT−
    breaker-electronic|Электронный автоматический выключатель DC с дистанционным сбросом|ECB|L+ M RESET|Q STATUS
    breaker-undervoltage-release|Дистанционный расцепитель минимального напряжения с задержкой|UVR T|U1|U2
    breaker-remote|Моторный привод автоматического выключателя с контролем положения|MOTOR OP|L+ M OPEN CLOSE|OF-C OF-NC OF-NO
    arc-fault|Устройство защиты от дугового пробоя с защитой от сверхтока|AFDD/MCB|L N|Lout Nout
    arc-sensor|Датчик дуговой вспышки с оптическим чувствительным элементом|ARC|OPT|SIG+ SIG−
    arc-trip|Устройство дуговой защиты с блокировкой по току|ARC TRIP|L+ M OPT CT|TRIP ALARM
    spd-data|Устройство защиты от импульсных перенапряжений симметричной сигнальной линии|SPD DATA|A B|Aout Bout PE
    spd-coax|Коаксиальное устройство защиты от импульсных перенапряжений|SPD COAX|RF-IN|RF-OUT PE
    spd-pv|Устройство защиты от импульсных перенапряжений фотоэлектрической цепи DC|SPD PV|PV+ PV−|PE
    spd-signal-loop|Устройство защиты от импульсных перенапряжений двухпроводной токовой петли|SPD LOOP|I+ I−|OUT+ OUT− PE
    disconnect-battery|Двухполюсный выключатель-разъединитель аккумуляторной цепи|DC ISO|B+ B−|LOAD+ LOAD−
    grounding-switch|Трёхполюсный заземлитель|ES|L1 L2 L3|PE
  `);
  group(switching,'Силовая коммутация','Q',`
    transfer-manual-2|Ручной переключатель двух источников I–0–II, двухполюсный|I-0-II 2P|A1 N1 A2 N2|L N
    transfer-manual-4|Ручной переключатель двух источников I–0–II, четырёхполюсный|I-0-II 4P|A1 B1 C1 N1 A2 B2 C2 N2|L1 L2 L3 N
    contactor-2nc|Контактор с двумя главными размыкающими контактами|KM 2NC|A1 A2 L1 L2|T1 T2
    contactor-2no2nc|Модульный контактор с двумя НО и двумя НЗ главными контактами|2NO/2NC|A1 A2 L1 L2 L3 L4|T1 T2 T3 T4
    contactor-cap|Контактор для конденсаторной батареи с предварительным включением резисторов|AC-6b|A1 A2 L1 L2 L3|T1 T2 T3
    contactor-dc-polar|Однополюсный поляризованный контактор постоянного тока|KM DC|A1 A2 B+|LOAD+
    contactor-vacuum|Трёхполюсный вакуумный контактор|VAC KM|A1 A2 L1 L2 L3|T1 T2 T3
    starter-star-delta|Пускатель звезда — треугольник с шестью выводами двигателя|Y/Δ|L1 L2 L3 START STOP|U1 V1 W1 U2 V2 W2
    starter-autotransformer|Автотрансформаторный пускатель трёхфазного двигателя|AT START|L1 L2 L3 START STOP|U V W
    starter-two-speed|Пускатель двухскоростного двигателя с обмоткой Даландера|DAHLANDER|L1 L2 L3 LOW HIGH|1U 1V 1W 2U 2V 2W
    starter-brake-dc|Пускатель с торможением подачей постоянного тока|DC BRAKE|L1 L2 L3 RUN BRAKE|U V W
    manual-star-delta|Ручной кулачковый переключатель 0–звезда–треугольник|0-Y-Δ|L1 L2 L3|U1 V1 W1 U2 V2 W2
    manual-reverse|Кулачковый реверсивный переключатель трёхфазного двигателя|F-0-R|L1 L2 L3|U V W
    manual-voltage|Селектор вольтметра для измерения линейных и фазных напряжений|V SEL|L1 L2 L3 N|V1 V2
    manual-ammeter|Селектор амперметра с замыканием вторичных цепей трансформаторов тока|A SEL|S1A S2A S1B S2B S1C S2C|A1 A2
  `);
  group(machines,'Электродвигатели','M',`
    induction-wound|Асинхронный двигатель с фазным ротором|M 3~ WR|U V W|K L M
    induction-dahlander|Двухскоростной двигатель с обмоткой Даландера|M 2SPD|1U 1V 1W|2U 2V 2W
    induction-two-windings|Двухскоростной асинхронный двигатель с двумя независимыми обмотками, соединёнными в звезду|M 2W|1U 1V 1W|2U 2V 2W
    motor-brake|Трёхфазный двигатель с отдельно питаемым электромагнитным тормозом|M BR|U V W|BR1 BR2
    motor-thermo|Трёхфазный двигатель со встроенной цепочкой термисторов|M PTC|U V W|T1 T2
    motor-split-phase|Однофазный двигатель с отдельной пусковой обмоткой|M SPLIT|U1 U2|Z1 Z2
    motor-shaded|Однофазный двигатель с экранированными полюсами|M SHADED|L|N
    motor-universal|Коллекторный двигатель универсального тока с раздельными выводами обмоток|M UNIV|A1 A2|F1 F2
    motor-pm-feedback|Синхронный серводвигатель с цифровым абсолютным энкодером|M SERVO|U V W PE|ENC-P ENC-M DATA+ DATA−
    step-unipolar|Шаговый двигатель с двумя обмотками со средними точками|M STEP 6|A1 A0 A2|B1 B0 B2
    step-four-phase|Двухфазный униполярный шаговый двигатель с общей средней точкой обмоток, 5 выводов|M STEP 5|COM A B|C D
    motor-reluctance|Трёхфазный синхронный реактивный двигатель|M SynRM|U V W|PE
    motor-srm|Трёхфазный вентильно-реактивный двигатель с независимыми фазами|M SRM|A+ B+ C+|A− B− C−
    linear-motor|Трёхфазный линейный двигатель с датчиком температуры|M LINEAR|U V W|T1 T2
  `);
  group(machines,'Генераторы','G',`
    gen-pm|Трёхфазный генератор с возбуждением от постоянных магнитов|G PM|PE|U V W
    gen-sync-field|Синхронный генератор с доступной обмоткой возбуждения|G FIELD|F+ F−|U V W N
    gen-induction|Асинхронный генератор с внешней батареей конденсаторов|G IND|C1 C2 C3|U V W
    gen-dc-separate|Генератор постоянного тока независимого возбуждения|G DC|F1 F2|A1 A2
    gen-dc-compound|Генератор постоянного тока смешанного возбуждения|G COMP|F1 F2 S1 S2|A1 A2
    tach-dc|Тахогенератор постоянного тока|TG DC|+|−
    tach-ac|Тахогенератор переменного тока с обмоткой возбуждения|TG AC|EX1 EX2|OUT1 OUT2
  `);
  group('Трансформаторы','Измерительные и специальные трансформаторы','T',`
    ct-double-secondary|Трансформатор тока с двумя вторичными обмотками|CT 2S|P1 P2|1S1 1S2 2S1 2S2
    ct-tap|Трансформатор тока с отводом вторичной обмотки|CT TAP|P1 P2|S1 S2 S3
    ct-window|Трансформатор тока с проходным отверстием без первичных клемм|CT WINDOW||S1 S2
    ct-zero-sequence|Трансформатор тока нулевой последовательности, проходной|CBCT||S1 S2
    vt-dual-secondary|Трансформатор напряжения с двумя вторичными обмотками|VT 2S|A X|1a 1x 2a 2x
    vt-three-open-delta|Трёхфазная группа трансформаторов напряжения с разомкнутым треугольником|VT 3U0|A B C N|a b c n da dn
    vt-capacitive|Ёмкостный трансформатор напряжения|CVT|HV EARTH|a n
    transformer-dual-primary|Однофазный трансформатор с двумя независимыми первичными обмотками|T 2PRI|P1 P2 P3 P4|S1 S2
    transformer-dyn|Трёхфазный трансформатор треугольник — звезда с нейтралью|D/yn|U V W|u v w n
    transformer-ynd|Трёхфазный трансформатор звезда с нейтралью — треугольник|YN/d|U V W N|u v w
    transformer-yny|Трёхфазный трансформатор звезда — звезда с выведенными нейтралями|YN/yn|U V W N|u v w n
    transformer-dd|Трёхфазный трансформатор треугольник — треугольник|D/d|U V W|u v w
    transformer-zigzag|Заземляющий трансформатор с обмоткой зигзаг|ZN|U V W|N
    transformer-rectifier|Трансформатор для двенадцатипульсного выпрямителя с двумя вторичными группами|12P T|U V W|u1 v1 w1 u2 v2 w2
    transformer-pulse|Импульсный трансформатор управления с двумя вторичными обмотками|PULSE T|P1 P2|S1 S2 S3 S4
  `);

  // Winding arcs follow ГОСТ 2.723-68, table 2, items 18 and 19.
  const windingRow=(y,openingUp,left=-28,right=28)=>Array.from({length:4},(_,j)=>{
    const radius=(right-left)/8,x=left+(2*j+1)*radius;
    return line(...Array.from({length:17},(_,i)=>{
    const angle=i*Math.PI/16;
    return [x-radius*Math.cos(angle),y+(openingUp?-1:1)*radius*Math.sin(angle)];
    }).flat());
  });
  for(const [id,name,levels,tap] of [
    ['transformer-midtap','Однофазный трансформатор с отводом от средней точки вторичной обмотки',[-14,14],true],
    ['transformer-three-windings','Однофазный трёхобмоточный трансформатор с ферромагнитным магнитопроводом',[-14,14,36],false]
  ]){
    const leads=levels.flatMap(y=>[line(-44,y,-28,y),line(28,y,44,y)]);
    const terminals=levels.flatMap((y,i)=>[[-44,y,(i+1)+'A'],[44,y,(i+1)+'B']]);
    const shapes=tap?[...levels.flatMap((y,i)=>windingRow(y,i!==0)),...leads,line(-28,0,28,0)]:[
      ...windingRow(-14,false),...leads.slice(0,2),line(-28,-2,28,-2),
      ...windingRow(14,true,-28,-5),...windingRow(14,true,5,28),
      line(-44,14,-28,14),line(44,14,34,14,34,3,-5,3,-5,14),
      line(-44,36,5,36,5,14),line(44,36,28,36,28,14)
    ];
    if(tap){
      shapes.push(line(0,14,0,30));
      terminals.push([0,30,'2M']);
    }
    const def=symbol('ext-'+id,name,'T','Трансформаторы',shapes,pins(...terminals));
    records.push({...def,subcategory:'Однофазные трансформаторы'});
  }
  group(automation,'Электроприводы','U',`
    vfd-sto|Частотный преобразователь с двухканальным отключением момента STO|VFD STO|L1 L2 L3 PE STO1 STO2 STO-C|U V W
    vfd-brake|Частотный преобразователь с выводами тормозного резистора|VFD BR|L1 L2 L3 PE RUN|U V W R+ R−
    vfd-dc-bus|Инвертор электропривода с входом общей шины DC|DC BUS|DC+ DC− PE RUN|U V W
    vfd-regenerative|Рекуперативный частотный преобразователь с активным сетевым выпрямителем|VFD AFE|L1 L2 L3 PE ENABLE|U V W
    vfd-multimotor|Выходной модуль переключения двух двигателей|2M SEL|U V W SEL FB|U1 V1 W1 U2 V2 W2
    vfd-sine-filter|Трёхфазный синусный фильтр выхода преобразователя|SIN FILTER|U V W PE|Uout Vout Wout
    vfd-dvdt|Трёхфазный фильтр ограничения скорости нарастания напряжения|dV/dt|U V W PE|Uout Vout Wout
    vfd-line-reactor|Трёхфазный сетевой дроссель преобразователя|LINE L|L1 L2 L3|T1 T2 T3
    servo-step-dir|Сервопривод с импульсным заданием и дифференциальной обратной связью|SERVO|L1 L2 L3 PUL+ PUL− DIR+ DIR−|U V W ENC
    brake-chopper|Внешний тормозной прерыватель шины DC|BR CHOP|DC+ DC− ENABLE|R+ R−
    drive-brake-supply|Выпрямитель электромагнитного тормоза с разрывом цепи постоянного тока|BR RECT|L N SW1 SW2|BR+ BR−
  `);
  group(wiring,'Измерительные приборы','P',`
    meter-energy-1|Однофазный счётчик электроэнергии прямого включения|kWh 1~|LIN NIN|LOUT NOUT
    meter-energy-3|Трёхфазный счётчик электроэнергии прямого включения|kWh 3~|L1 L2 L3 N|T1 T2 T3 Nout
    meter-energy-ct|Трёхфазный счётчик электроэнергии трансформаторного включения|kWh CT|L1 L2 L3 N|I1+ I1− I2+ I2− I3+ I3−
    meter-loop-display|Индикатор технологического параметра с питанием от токовой петли|4–20 mA|I+|I−
    meter-rtd-display|Панельный измеритель температуры с трёхпроводным входом|RTD|L+ M|I+ S+ S−
    meter-tc-display|Панельный измеритель температуры с входом термопары|TC|L+ M|TC+ TC−
    meter-power-quality|Анализатор качества электроэнергии с четырьмя токовыми каналами|PQA|L1 L2 L3 N|I1 I2 I3 IN
    meter-phase-sequence|Указатель чередования фаз|SEQ|L1 L2 L3|
    meter-transducer-i|Измерительный преобразователь переменного тока в токовый сигнал|I/I|A1 A2 S1 S2|OUT+ OUT−
    meter-transducer-u|Измерительный преобразователь переменного напряжения в токовый сигнал|U/I|A1 A2 L N|OUT+ OUT−
    meter-signal-split|Разветвитель токового сигнала с двумя гальванически развязанными выходами|I SPLIT|A1 A2 IN+ IN−|O1+ O1− O2+ O2−
    meter-rogowski|Интегратор катушки Роговского|ROGOWSKI|L+ M COIL+ COIL−|OUT+ OUT−
  `);
  group(home,'Установочные изделия','S',`
    home-cross|Выключатель промежуточный на два направления|CROSS|1 2|3 4
    home-2gang-spdt|Двухклавишный проходной выключатель|2 SPDT|C1 C2|1A 1B 2A 2B
    home-2pole|Двухполюсный выключатель бытовой нагрузки|DPST|L N|Lout Nout
    home-shutter|Выключатель привода жалюзи с механической блокировкой|UP/DOWN|L|UP DOWN
    home-shutter-relay|Релейный модуль привода жалюзи с входами местного управления|SHUTTER|L N S-UP S-DOWN|UP DOWN
    home-dimmer-neutral|Диммер освещения с подключением нейтрали и внешней кнопки|DIM|L N S|LOAD
    home-light-stair|Автомат лестничного освещения с отдельным входом кнопок|STAIR|L N S|LOAD
    home-fan-humidity|Контроллер вентилятора по влажности с входом принудительного пуска|RH/FAN|L N BOOST|LOAD
    home-heating-floor|Терморегулятор пола с выносным датчиком|FLOOR|L N NTC1 NTC2|HEAT-L HEAT-N
    home-water-shutoff|Контроллер защиты от протечек с двумя датчиками и выходом клапана|WATER|L+ M S1 S2|OPEN CLOSE
    home-bell-transformer|Трансформатор дверного звонка с двумя отводами вторичной обмотки|BELL T|L N|0 8V 12V
    home-load-priority|Реле приоритета бытовой нагрузки с отдельной измерительной цепью|PRIORITY|L N S1 S2|C NO NC
  `);
  const m12Source={reference:'Phoenix Contact · схемы контактов M12',url:'https://www.phoenixcontact.com/assets/cd775643-fe46-4e0f-a056-4a5f638ee9bb/epaper/1371434_EN_Produktliste_Railwa.pdf'};
  for(const [code,counts,reference] of [['A',[3,4,5,8,12],m12Source],['B',[5]],['D',[4],m12Source],['X',[8]],['K',[5]],['L',[4,5]],['S',[4]],['T',[4]]]){
    for(const count of counts){
      const contacts=numbered('',count).replace(/\b5$/,['K','S'].includes(code)?'PE':'5');
      const labels=code==='A'&&count===3?'1 4 3':code==='S'?'1 2 3 PE':code==='L'&&count===5?'1 2 3 4 FE':contacts;
      block('m12-'+code.toLowerCase()+'-'+count,'Соединитель M12, кодировка '+code+', '+count+' контактов','X',wiring,'Круглые соединители','M12 '+code,labels,'',reference);
    }
  }
  const dsubSource={reference:'Amphenol · D-Sub Product Presentation, с. 3, конфигурации контактов',url:'https://cdn.amphenol-cs.com/media/wysiwyg/files/documentation/customerpresentation/d_sub_productpresentation.pdf#page=3'};
  for(const [format,pinCounts] of [['D-Sub',[9,15,25,37,50]],['HD D-Sub',[15,26,44,62,78]]]){
    for(const count of pinCounts){
      // Split the contact field for legibility. This is a schematic, not a mating-face layout.
      const terminals=numbered('',count).split(' ');
      const firstBank=Math.ceil(count/2);
      block(format.toLowerCase().replace(' ','-')+'-'+count,'Соединитель '+format+', '+count+' контактов','X',wiring,'Многоконтактные соединители',format,
        terminals.slice(0,firstBank).join(' '),terminals.slice(firstBank).join(' '),dsubSource);
    }
  }
  group(wiring,'Клеммы и разъёмы','X',`
    term-pe|Клемма защитного проводника с соединением с монтажной рейкой|PE|PE-IN|PE-OUT RAIL
    term-shield|Клемма экрана кабеля с подключением к монтажной рейке|SH|SH|RAIL
    term-double|Двухъярусная проходная клемма с независимыми ярусами|2 LVL|1A 2A|1B 2B
    term-triple|Трёхъярусная проходная клемма с независимыми ярусами|3 LVL|1A 2A 3A|1B 2B 3B
    term-test|Размыкаемая измерительная клемма с двумя контрольными гнёздами|TEST|IN T1|OUT T2
    term-ct|Испытательная клеммная сборка с шунтированием вторичной цепи трансформатора тока|CT TEST|S1 S2|I+ I−
    term-neutral|Разъединительная клемма нейтрали с подключением к шине N|N ISO|N|N-BUS
    term-diode|Клемма со встроенным развязывающим диодом|D TERM|A|K
    term-iec-p1|Соединитель промышленный IEC 60309, 2P+PE|2P+PE|L N PE|
    term-iec-p3|Соединитель промышленный IEC 60309, 3P+PE|3P+PE|L1 L2 L3 PE|
    term-iec-p3n|Соединитель промышленный IEC 60309, 3P+N+PE|3P+N+PE|L1 L2 L3 N PE|
    term-ethercat-p|Соединитель EtherCAT P с передачей питания по парам данных|ECP|P1 P2 P3 P4 SH|
    term-usb-c-usb2|Функциональный блок USB 2.0 через USB Type-C|USB-C|VBUS GND D+ D− CC1 CC2 SH|
    term-speakon-4|Четырёхконтактный соединитель акустической нагрузки|SPK 4|1+ 1− 2+ 2−|
    term-triax|Триаксиальный соединитель с двумя экранами|TRIAX|SIG GUARD SH|
  `);
  group(electronics,'Преобразователи и полупроводниковые модули','U',`
    bridge-controlled-1|Однофазный полностью управляемый тиристорный мост|SCR 1~|L N G1 G2 G3 G4|DC+ DC−
    bridge-controlled-3|Трёхфазный полностью управляемый тиристорный мост|SCR 3~|L1 L2 L3 G1 G2 G3 G4 G5 G6|DC+ DC−
    bridge-semicontrolled-1|Однофазный полууправляемый тиристорно-диодный мост|SCR/D 1~|L N G1 G2|DC+ DC−
    bridge-igbt-half|Полумостовой модуль IGBT|IGBT HB|DC+ DC− GH GL|AC
    bridge-mosfet-full|Н-мост MOSFET с раздельным управлением плечами|MOS H|DC+ DC− GHA GLA GHB GLB|A B
    bridge-sic-3|Трёхфазный мост SiC MOSFET с раздельным управлением ключами|SiC 3~|DC+ DC− GUH GUL GVH GVL GWH GWL|U V W
    gate-high-low|Драйвер затворов верхнего и нижнего ключей полумоста|HB DRV|VCC GND HIN LIN VB VS|HO LO
    gate-isolated|Изолированный драйвер IGBT с защитой по насыщению|DESAT|VDD1 GND1 IN VDD2 GND2 DESAT|OUT FAULT
    gate-gan|Драйвер GaN с раздельными выходами включения и выключения|GaN|VDD GND IN|OUT-H OUT-L
    dc-sepic|Преобразователь DC–DC топологии SEPIC|SEPIC|IN+ IN− EN|OUT+ OUT−
    dc-cuk|Инвертирующий преобразователь DC–DC топологии Чука|ĆUK|IN+ IN− EN|OUT− COM
    dc-flyback|Изолированный обратноходовой преобразователь|FLYBACK|IN+ IN− EN|OUT+ OUT−
    dc-forward|Изолированный прямоходовой преобразователь|FORWARD|IN+ IN− EN|OUT+ OUT−
    dc-bidir|Двунаправленный преобразователь между двумя шинами DC|BIDIR|BUS1+ BUS1− DIR EN|BUS2+ BUS2−
    electronic-fuse|Электронный предохранитель с измерением тока и сигналом отказа|eFuse|IN GND EN|OUT IMON FAULT
    crowbar|Устройство шунтирующей защиты от перенапряжения на тиристоре|CROWBAR|SENSE|+ −
  `);
  group(radio,'Аналоговые микросхемы','DA',`
    instrument-amp|Инструментальный усилитель с выводами задания усиления|INA|IN+ IN− V+ V− RG1 RG2 REF|OUT
    transimpedance|Трансимпедансный усилитель фотодиода|TIA|IPD REF V+ V−|OUT
    current-sense-high|Усилитель измерения тока по высокопотенциальному шунту|CSA|SH+ SH− VDD GND REF|OUT
    diff-line-receiver|Дифференциальный аналоговый линейный приёмник|DIFF RX|IN+ IN− V+ V−|OUT
    comparator-open|Компаратор с выходом с открытым коллектором|CMP OC|IN+ IN− VCC GND|OUT
    voltage-ref-series|Последовательный источник опорного напряжения|VREF|VIN GND|VOUT
    voltage-ref-shunt|Регулируемый параллельный источник опорного напряжения|SH REF|A REF|K
    sample-hold|Устройство выборки и хранения аналогового сигнала|S/H|IN HOLD V+ V−|OUT
    analog-switch-spdt|Аналоговый переключатель с одним перекидным каналом|ASW|SEL VDD GND COM|NO NC
    analog-switch-bilateral|Двунаправленный аналоговый ключ|ASW|EN VDD GND A|B
    analog-mux-diff|Дифференциальный аналоговый мультиплексор 4:1|AMUX|A0 A1 EN I0+ I0− I1+ I1− I2+ I2− I3+ I3−|OUT+ OUT−
    vco|Генератор, управляемый напряжением|VCO|CTRL VDD GND|CLK
    pll|Схема фазовой автоподстройки частоты с внешним фильтром|PLL|REF FB VDD GND|CP VCO
    voltage-freq|Преобразователь напряжения в частоту|V/F|VIN VDD GND|FOUT
    freq-voltage|Преобразователь частоты в напряжение|F/V|FIN VDD GND|VOUT
    optocoupler-logic|Высокоскоростной оптрон с логическим выходом|OPTO LOGIC|A K|VDD GND OUT
    optotriac-zero|Оптосимистор с включением при переходе через ноль|OPTO ZC|A K|MT1 MT2
    optotriac-random|Оптосимистор без контроля перехода через ноль|OPTO RANDOM|A K|MT1 MT2
  `);
  for(const bits of [2,3,4]){
    const lines=2**bits;
    const address=numbered('A',bits);
    const output=numbered('Y',lines);
    block('decoder-'+lines,'Дешифратор '+bits+' → '+lines+' с входом разрешения','DD',digital,'Дешифраторы','DEC',address+' EN',output);
    block('encoder-'+lines,'Приоритетный шифратор '+lines+' → '+bits,'DD',digital,'Шифраторы','PRI ENC',numbered('I',lines),'VALID '+numbered('Q',bits));
    block('demux-'+lines,'Цифровой демультиплексор 1:'+lines,'DD',digital,'Мультиплексоры','DEMUX',address+' D EN',output);
    block('mux-'+lines,'Цифровой мультиплексор '+lines+':1 с входом разрешения','DD',digital,'Мультиплексоры','MUX',address+' EN '+numbered('D',lines),'Y');
  }
  for(const width of [4,8,16]){
    const input=numbered('D',width);
    const output=numbered('Q',width);
    for(const [id,name,mark,left,right] of [
      ['latch','Прозрачная защёлка с трёхстабильными выходами','LATCH','LE OE '+input,output],
      ['register','Регистр с записью по фронту тактового сигнала','REG','CLK CLR '+input,output],
      ['buffer','Буфер шины с трёхстабильными выходами','BUF','OE '+input,output],
      ['transceiver','Двунаправленный шинный формирователь','BUS','DIR OE '+numbered('A',width),numbered('B',width)]
    ]){
      block(id+'-'+width,name+', '+width+' бит','DD',digital,'Шинная логика и регистры',mark,left,right);
    }
  }
  group(digital,'Счётчики и преобразователи кода','DD',`
    counter-decade|Десятичный счётчик с выходами BCD|BCD|CLK CLR|Q0 Q1 Q2 Q3
    counter-up-down|Четырёхразрядный реверсивный счётчик с параллельной загрузкой|UP/DN|UP DOWN LOAD D0 D1 D2 D3|Q0 Q1 Q2 Q3 CARRY BORROW
    counter-johnson|Десятичный счётчик Джонсона с дешифрированными выходами|JOHNSON|CLK EN CLR|Q0 Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q8 Q9
    latch-7seg|Дешифратор BCD в семисегментный код с защёлкой|BCD/7SEG|D0 D1 D2 D3 LE BL|a b c d e f g
    gray-binary|Преобразователь четырёхразрядного кода Грея в двоичный код|GRAY/BIN|G0 G1 G2 G3|B0 B1 B2 B3
    parity-8|Генератор чётности для восьмиразрядного слова|PARITY|D0 D1 D2 D3 D4 D5 D6 D7|ODD EVEN
    register-sipo|Восьмиразрядный сдвиговый регистр с последовательным входом|SIPO|SER CLK CLR|Q0 Q1 Q2 Q3 Q4 Q5 Q6 Q7
    register-piso|Восьмиразрядный сдвиговый регистр с параллельным входом|PISO|D0 D1 D2 D3 D4 D5 D6 D7 LOAD CLK|SER
  `);
  return records;
}
