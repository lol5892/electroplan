import {cp,mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const source=new URL('../public/',import.meta.url),target=new URL('../dist/',import.meta.url);
await mkdir(target,{recursive:true});
await cp(source,target,{recursive:true});
const hash=createHash('sha256');
for(const f of (await readdir(source)).sort())hash.update(await readFile(new URL(f,source)));
const sw=new URL('sw.js',target);
const integrity={};
for(const f of await readdir(source)){
  if(f!=='sw.js')integrity['./'+f]='sha256-'+createHash('sha256').update(await readFile(new URL(f,source))).digest('base64');
}
await writeFile(sw,(await readFile(sw,'utf8')).replace(/electroplan-\d+/,'electroplan-'+hash.digest('hex').slice(0,12)).replace('const integrity={};','const integrity='+JSON.stringify(integrity)+';'));
await writeFile(new URL('.nojekyll',target),'');
console.log('Готово: dist/');
