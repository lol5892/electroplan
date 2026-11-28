const database=new Promise((resolve,reject)=>{
  const req=indexedDB.open('electroplan',1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('projects',{keyPath:'id'});req.result.createObjectStore('meta');};
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
});
async function operation(store,mode,act){
  const db=await database;
  return new Promise((resolve,reject)=>{
    const tr=db.transaction(store,mode),r=act(tr.objectStore(store));
    tr.oncomplete=()=>resolve(r.result);
    tr.onabort=()=>reject(tr.error??r.error);
    tr.onerror=()=>reject(tr.error??r.error);
  });
}
export const all=()=>operation('projects','readonly',s=>s.getAll());
export const save=p=>operation('projects','readwrite',s=>s.put(p));
export const remove=id=>operation('projects','readwrite',s=>s.delete(id));
export const get=k=>operation('meta','readonly',s=>s.get(k));
export const put=(k,v)=>operation('meta','readwrite',s=>s.put(v,k));
