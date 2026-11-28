import {calculate,dcModels} from './dc.mjs';

export const coilTypes=new Set(['coil','relay','timer']);
export const contactTypes=new Set(['no','nc']);
const auxiliary={emergency:'closed',roller:'switch',plunger:'switch',keySwitch:'switch',breaker1:'switch'};
export function modelFor(symbol){
  if(coilTypes.has(symbol))return 'coil';
  if(contactTypes.has(symbol))return 'contact';
  return auxiliary[symbol]??dcModels[symbol];
}

// One call advances virtual time once, even if contacts require several DC solves.
export function advance(sheet,values={},previous={},dt=0){
  const coils=sheet.items.filter(o=>coilTypes.has(o.symbol));
  const contacts=sheet.items.filter(o=>contactTypes.has(o.symbol));
  const coilIds=new Set(coils.map(o=>o.id));
  const missing=contacts.filter(o=>!coilIds.has(o.coilId));
  let active={...previous.active}, elapsed={...previous.elapsed};
  const seen=new Set();
  for(let iteration=0;iteration<48;iteration++){
    const state=coils.map(o=>active[o.id]?'1':'0').join('');
    const params={...values};
    const items=sheet.items.map(o=>{
      const m=modelFor(o.symbol);
      if(m==='coil'){params[o.id]=o.coilOhms??240;return {...o,symbol:'resistor'};}
      if(m==='contact'&&coilIds.has(o.coilId)){
        params[o.id]=Number(o.symbol==='nc'?!active[o.coilId]:!!active[o.coilId]);
        return {...o,symbol:'switch'};
      }
      if(auxiliary[o.symbol])return {...o,symbol:m==='closed'?'stop':'switch'};
      return o;
    });
    const r=calculate({...sheet,items},params);
    r.warnings.push(...missing.map(o=>o.ref+' — отсутствует связь с катушкой'));
    const readings=new Map(r.readings.map(t=>[t.id,t]));
    const next={};
    for(const coil of coils){
      const rated=coil.coilVolts??24,delay=coil.symbol==='timer'?(coil.delayMs??1000):0;
      const on=Number.isFinite(rated)&&rated>0&&Math.abs(readings.get(coil.id)?.u??0)>=rated*.999999;
      if(coil.symbol==='timer'&&coil.timerMode==='off'){
        elapsed[coil.id]=on?0:(previous.elapsed?.[coil.id]??0)+dt;
        next[coil.id]=on||Boolean(previous.active?.[coil.id]&&elapsed[coil.id]<delay);
      }else{
        elapsed[coil.id]=on?(previous.elapsed?.[coil.id]??0)+dt:0;
        next[coil.id]=on&&elapsed[coil.id]>=delay;
      }
    }
    if(r.errors.length||coils.every(o=>!!active[o.id]===next[o.id]))return {...r,active:next,elapsed};
    if(seen.has(state))return {...r,errors:[...r.errors,'Неустойчивое переключение контактов'],active:{},elapsed:{}};
    seen.add(state);active=next;
  }
  return {errors:['Превышен предел итераций автоматики'],unsupported:[],warnings:[],readings:[],active:{},elapsed:{}};
}
