import {advance} from './automation.mjs';
let previous={};
self.onmessage=({data})=>{
  try { const result=advance(data.sheet,data.values,data.reset?{}:previous,data.dt);previous={active:result.active,elapsed:result.elapsed};self.postMessage(result); }
  catch(e){self.postMessage({readings:[],errors:[e.message],warnings:[],unsupported:[]});}
};
