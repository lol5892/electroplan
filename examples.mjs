import {component,id,point,project} from './model.mjs';
import {definitions} from './symbols.mjs';

// Net names exist only while constructing a template. Saved projects use pin IDs.
const demos=[
  ['Две нагрузки последовательно','24 В, два резистора по 100 Ом. На каждом 12 В, ток 0,12 А.',[
    ['battery','P','N'],['resistor','P','M'],['resistor','M','N']]],
  ['Две нагрузки параллельно','На каждой ветви 24 В и 0,24 А. Источник отдаёт 0,48 А.',[
    ['battery','P','N'],['resistor','P','N'],['resistor','P','N']]],
  ['Пуск и стоп с самоподхватом','Удерживайте «Пуск» до включения катушки. После отпускания катушка удерживается вспомогательным контактом. «Стоп» снимает питание.',[
    ['battery','P','N'],['stop','P','A'],['start','A','B'],['coil','B','N'],['no','A','B',3]]],
  ['Взаимная блокировка катушек','Включите один выключатель. Вторая катушка блокируется НЗ-контактом первой. Здесь моделируется цепь управления.',[
    ['battery','P','N'],['switch','P','A'],['nc','A','B',6],['coil','B','N'],['switch','P','C'],['nc','C','D',3],['coil','D','N']]],
  ['Задержка включения','Замкните выключатель. Через 1 с модельного времени включится лампа.',[
    ['battery','P','N'],['switch','P','A'],['timer','A','N'],['no','P','B',2],['lamp','B','N']]],
  ['Замыкание источника','Замкните выключатель для проверки диагностики короткого замыкания.',[
    ['battery','P','N'],['switch','P','N']]],
  ['Сигнальная лампа с выключателем','При включении выключателя на лампе 24 В. Лампа моделируется сопротивлением 100 Ом.',[
    ['battery','P','N'],['switch','P','L'],['lamp','L','N']]],
  ['Управление контактором','Выключатель подаёт питание на катушку. Вспомогательный контакт включает лампу.',[
    ['battery','P','N'],['switch','P','A'],['coil','A','N'],['no','P','B',2],['lamp','B','N']]],
  ['Управление концевым выключателем','Роликовый концевой выключатель замыкает цепь сигнальной лампы.',[
    ['battery','P','N'],['roller','P','L'],['lamp','L','N']]],
  ['Аварийная остановка','Зафиксированный аварийный выключатель размыкает питание катушки и гасит лампу.',[
    ['battery','P','N'],['emergency','P','A'],['coil','A','N'],['no','P','B',2],['lamp','B','N']]],
  ['Пуск и стоп без самоподхвата','Катушка включена только пока удерживается Пуск и замкнута цепь Стоп.',[
    ['battery','P','N'],['stop','P','A'],['start','A','B'],['coil','B','N']]],
  ['Задержка отключения','После размыкания выключателя лампа горит ещё 1 с модельного времени.',[
    ['battery','P','N'],['switch','P','A'],['timer','A','N',null,'off'],['no','P','B',2],['lamp','B','N']]]
];
export const demoDescriptions=new Map(demos.map(([name,description])=>[name,description]));
export function makeDemo(name){
  const def=demos.find(row=>row[0]===name);
  if(!def)return;
  const p=project(name),s=p.pages[0],symbols=definitions(p),nets=new Map();
  for(const [i,[type,a,b,,timerMode]] of def[2].entries()){
    const o=component(symbols.get(type),point(120+i%3*200,100+Math.floor(i/3)*130),p.pages);
    if(timerMode)o.timerMode=timerMode;
    s.items.push(o);
    for(const [n,net] of [a,b].entries()){
      const end={item:o.id,pin:String(n+1)};
      if(nets.has(net)){
        const origin=nets.get(net);
        s.wires.push({id:id(),a:origin.end,b:end,via:[point(origin.x,origin.y),point(origin.x,origin.lane),point(o.x+(n?60:-60),origin.lane),point(o.x+(n?60:-60),o.y)],color:'#293b54',width:2});
      }else nets.set(net,{end,x:o.x+(n?60:-60),y:o.y,lane:35+nets.size*10});
    }
  }
  def[2].forEach((row,i)=>{if(Number.isInteger(row[3]))s.items[i].coilId=s.items[row[3]].id;});
  return p;
}
