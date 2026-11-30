import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon'};
http.createServer(async(req,res)=>{
  let pathname;
  try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
  catch {res.writeHead(400).end('Invalid URL');return;}
  const p=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  try{const data=await fs.readFile(p);res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream','Cache-Control':'no-cache'}).end(data)}catch{res.writeHead(404).end('Not found')}
}).listen(Number(process.env.PORT)||4173,'0.0.0.0',()=>console.log(`ForgePath: http://localhost:${Number(process.env.PORT)||4173}`));
