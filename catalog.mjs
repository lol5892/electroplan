export function additionalSymbols({line,rect,circle,text,pins,symbol,no,nc,leads}) {
  const catalog=[];
  const add=(id,name,prefix,group,shapes,contacts)=>catalog.push(symbol(id,name,prefix,group,shapes,contacts));
  const block=(id,name,prefix,group,label,left,right)=>{
    const side=(names,x)=>names.map((name,i)=>[x,(i-(names.length-1)/2)*14,name]);
    const contacts=[...side(left,-56),...side(right,56)];
    const height=Math.max(left.length,right.length,2)*14+10;
    add(id,name,prefix,group,[rect(-41,-height/2,82,height),text(-12,-height/2+9,label),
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
      ['pnpSensor','Датчик приближения PNP','B','PNP','BN BU','BK'],
      ['npnSensor','Датчик приближения NPN','B','NPN','BN BU','BK'],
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
      ['ups','Источник бесперебойного питания','U','UPS','L N PE BAT+ BAT−','L N PE'],
      ['rectifier','Однофазный диодный мост','VD','BR','~ ~','+ −'],
      ['rectifier3','Трёхфазный выпрямитель','VD','BR','L1 L2 L3','+ −'],
      ['inverter','Инвертор постоянного напряжения','U','INV','DC+ DC−','L N'],
      ['buck','Понижающий преобразователь','U','BUCK','VIN GND','VOUT GND'],
      ['boost','Повышающий преобразователь','U','BOOST','VIN GND','VOUT GND'],
      ['dcIso','Изолированный преобразователь DC/DC','U','DC/DC','IN+ IN−','OUT+ OUT−'],
      ['psu1','Блок питания 230 В → 24 В','G','PSU','L N PE','+24 0V'],
      ['psu3','Трёхфазный блок питания','G','PSU','L1 L2 L3 PE','+24 0V'],
      ['spd','Устройство защиты от импульсных перенапряжений','FV','SPD','L N','PE'],
      ['rcbo','Дифференциальный автомат','QF','RCBO','L N','L′ N′'],
      ['phaseMeter','Трёхфазный счётчик прямого включения','PI','kWh','L1 L2 L3 N','L1′ L2′ L3′ N′'],
      ['ct','Трансформатор тока','TA','CT','P1 P2','S1 S2'],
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
      ['insulation','Мегаомметр','PR','MΩ','LINE EARTH','GUARD'],
      ['wattInput','Ваттметр с раздельными цепями тока и напряжения','PW','W','I+ U+','I− U−'],
      ['shunt','Шунт с измерительными выводами','RS','SH','I+ S+','I− S−'],
      ['loopMeter','Измеритель тока петли','PA','mA','+LOOP','−LOOP'],
      ['usb','Разъём USB 2.0','XS','USB','VBUS D− D+ GND','SH'],
      ['ethernet','Разъём Ethernet RJ45','XS','RJ45','1 2 3 4 5 6 7 8','SH'],
      ['coax','Коаксиальный разъём','XS','COAX','SIG','SH'],
      ['xlr','Микрофонный разъём XLR','XS','XLR','GND HOT COLD',''],
      ['jack','Стереоразъём TRS','XS','TRS','TIP RING SLEEVE',''],
      ['fibre','Оптический приёмопередатчик','U','FIB','TXD RXD VCC GND','TX RX']
    ]
  };
  for(const [group,entries] of Object.entries(groups))for(const [id,name,prefix,label,left,right] of entries){
    block(id,name,prefix,group,label,left.split(' ').filter(Boolean),right.split(' ').filter(Boolean));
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
    ['selector','Переключатель с поворотной рукояткой',no,[line(0,-12,0,-21),circle(0,-26,5),line(0,-26,7,-32)]]
  ];
  actuators.forEach(([id,name,contacts,actuator])=>add(id,name,'SQ','Кнопки и выключатели',[...contacts,...actuator]));
  for(const poles of [2,3,4]){
    const rows=Array.from({length:poles},(_,i)=>i*14-(poles-1)*7);
    add('contactor'+poles,'Контактор силовой · '+poles+' пол.','KM','Промышленная автоматика',[
      ...rows.flatMap(y=>[line(-40,y,-14,y,12,y-6),line(14,y,40,y)]),
      line(0,rows[0]-3,0,rows.at(-1)+15),rect(-12,rows.at(-1)+15,24,12),
      line(-40,rows.at(-1)+21,-12,rows.at(-1)+21),line(12,rows.at(-1)+21,40,rows.at(-1)+21)
    ],pins(...rows.flatMap((y,i)=>[[-40,y,'L'+(i+1)],[40,y,'T'+(i+1)]]),[-40,rows.at(-1)+21,'A1'],[40,rows.at(-1)+21,'A2']));
  }
  add('capPolar','Конденсатор полярный','C','Радиоэлектроника',[line(-40,0,-5,0),line(5,0,40,0),line(-5,-13,-5,13),line(7,-13,5,-7,5,7,7,13),line(-18,-14,-8,-14),line(-13,-19,-13,-9)],pins([-40,0,'+'],[40,0,'−']));
  add('crystal','Кварцевый резонатор','ZQ','Радиоэлектроника',[line(-40,0,-12,0),line(12,0,40,0),line(-12,-12,-12,12),line(12,-12,12,12),rect(-6,-9,12,18)]);
  add('ptc','Позистор','RK','Радиоэлектроника',[...leads,rect(-18,-7,36,14),line(-12,13,-6,13,12,-13),text(13,-10,'+t')]);
  add('ntc','Термистор NTC','RK','Радиоэлектроника',[...leads,rect(-18,-7,36,14),line(-12,13,-6,13,12,-13),text(13,-10,'−t')]);
  add('varistor','Варистор','RU','Радиоэлектроника',[...leads,rect(-18,-7,36,14),line(-12,13,-6,13,12,-13),text(13,-10,'U')]);
  const logicFunctions=[
    ['and','И','&',false,[3,4,8]],
    ['nand','И-НЕ','&',true,[2,3,4,8]],
    ['or','ИЛИ','≥1',false,[2,3,4,8]],
    ['nor','ИЛИ-НЕ','≥1',true,[2,3,4,8]],
    ['xor','Исключающее ИЛИ','=1',false,[2]],
    ['xnor','Исключающее ИЛИ-НЕ','=1',true,[2]],
    ['not','НЕ','1',true,[1]],
    ['buffer','Буфер','1',false,[1]],
    ['majority','Большинство','≥2',false,[3]]
  ];
  for(const [family,label,operation,inverted,inputCounts] of logicFunctions){
    for(const count of inputCounts){
      const rows=Array.from({length:count},(_,i)=>(i-(count-1)/2)*12);
      const halfHeight=Math.max(16,rows.at(-1)+9);
      const def=symbol('logic-'+family+'-'+count,`Логический элемент ${label}, входов: ${count}`,'DD','Цифровая электроника',[
        rect(-20,-halfHeight,40,halfHeight*2),
        {...text(0,-halfHeight+14,operation),anchor:'middle'},
        ...rows.map(y=>line(-40,y,-20,y)),
        ...(inverted?[circle(24,0,4)]:[]),
        line(inverted?28:20,0,40,0)
      ],pins(...rows.map((y,i)=>[-40,y,'X'+(i+1)]),[40,0,'Y']));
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
      const def=symbol(`diode-array-${common}-${count}`,`Диодная сборка с общим ${leftCommon?'анодом':'катодом'}, диодов: ${count}`,'VD','Силовая электроника',[
        line(commonLeadX,0,busX,0),line(busX,rows[0],busX,rows.at(-1)),
        ...rows.flatMap(y=>[
          line(leftCommon?busX:separateLeadX,y,-9,y),
          line(-9,y-7,6,y,-9,y+7,-9,y-7),
          line(6,y-7,6,y+7),
          line(6,y,leftCommon?separateLeadX:busX,y),
          circle(busX,y,1.8)
        ])
      ],pins([commonLeadX,0,leftCommon?'А':'К'],...rows.map((y,i)=>[separateLeadX,y,(leftCommon?'К':'А')+(i+1)])));
      def.subcategory='Диодные сборки';
      catalog.push(def);
    }
  }
  return catalog;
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
    transformer('transformer-powder-core','Трансформатор с магнитодиэлектрическим магнитопроводом',core(4,true)),
    transformer('transformer-screened','Однофазный трансформатор с межобмоточным экраном',[
      line(-28,0,38,0)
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

export function cabinetSymbols({line,rect,text,pins,symbol}){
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
  const contactLabels=(types,side)=>types.map((type,i)=>String((i+1)*10+(type==='O'?(side?4:3):(side?2:1)))).join(' ');
  for(const [model,types] of [['LADN13','OCCC'],['LADN22','OOCC'],['LADN40','OOOO'],['LADN04','CCCC'],['LADN31','OOOC'],['ZBE203','OO'],['ZBE204','CC'],['ZBE205','OC']]){
    const isButton=model.startsWith('ZBE');
    const label=[...types].filter(t=>t==='O').length+' НО / '+[...types].filter(t=>t==='C').length+' НЗ';
    add(model.toLowerCase(),(isButton?'Контактный блок кнопочного поста, ':'Блок вспомогательных контактов контактора, ')+label,
      isButton?'SB':'KM',automation,isButton?'Кнопочные посты':'Вспомогательные контакты',label,contactLabels([...types],false),contactLabels([...types],true),model,isButton?contacts:contactors);
  }
  for(const [id,name,mark,left,right] of [
    ['of','Контакт положения автоматического выключателя','OF','C','NC NO'],
    ['sd','Контакт сигнализации аварийного отключения','SD','C','NC NO'],
    ['of-sd','Блок контактов положения и аварийного отключения','OF/SD','OF:C SD:C','OF:NC OF:NO SD:NC SD:NO'],
    ['mx','Независимый расцепитель','MX','U1','U2'],
    ['mn','Расцепитель минимального напряжения','MN','U1','U2']
  ])add(id,name,id==='mx'||id==='mn'?'Y':'QF',protection,'Аксессуары выключателей',mark,left,right,'Acti 9 · электрические аксессуары',accessories);
  const monitoring='https://download.se.com/files?p_Doc_Ref=NRNT_NRNT7_E173076_Control';
  for(const [id,name,mark,left,right] of [
    ['phase-order','Реле контроля чередования и обрыва фаз','SEQ','L1 L2 L3','C NC NO'],
    ['phase-window','Трёхфазное реле контроля напряжения','3~ U','L1 L2 L3','C1 NC1 NO1 C2 NC2 NO2'],
    ['overvoltage','Реле максимального напряжения','U>','U1 U2','C NC NO'],
    ['undervoltage','Реле минимального напряжения','U<','U1 U2','C NC NO']
  ])add(id,name,'KV',automation,'Реле контроля',mark,left,right,'Harmony · семейства реле контроля',monitoring);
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
    add('main-contact-'+count,'Группа главных замыкающих контактов, '+count+'P','KM',automation,'Главные контакты','MAIN '+count+'P',poles(count),poles(count,true),'TeSys Deca · главные контакты',tesys);
  }
  return records;
}
