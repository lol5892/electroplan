import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
createServer(async (req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    const file=path==='/'?'index.html':path.slice(1);
    if (!/^[\w./-]+$/.test(file)||file.includes('..')) throw Error();
    res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream'}).end(await readFile(new URL('../public/'+file,import.meta.url)));
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
}).listen(4173,'127.0.0.1',()=>console.log('http://localhost:4173'));
