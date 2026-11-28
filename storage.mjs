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

export async function migrateProjects(){
  const db=await database;
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['projects','meta'],'readwrite');
    const projects=tx.objectStore('projects'),meta=tx.objectStore('meta');
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error??Error('Project migration was interrupted'));
    const marker=meta.get('migration-layout-v1');
    marker.onsuccess=()=>{
      if(marker.result)return;
      const request=projects.getAll();
      request.onsuccess=()=>{
        const originals=request.result;
        const changed=originals.filter(p=>p.version===1&&p.pages.some(s=>s.layout===undefined));
        if(changed.length)meta.put(changed,'backup-before-layout-v1');
        for(const p of changed){
          projects.put({...p,pages:p.pages.map(s=>s.layout===undefined?{...s,layout:'vertical'}:s)});
        }
        meta.put(true,'migration-layout-v1');
      };
    };
  });
}
