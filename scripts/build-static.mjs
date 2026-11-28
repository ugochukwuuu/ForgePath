import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'dist');
const assets=JSON.parse(await fs.readFile(path.join(root,'asset-manifest.json'),'utf8'));
// Publish only the app's declared assets, plus its service worker.
// Authoring notes, reference solutions and the local server stay out of the site.
await fs.mkdir(output,{recursive:true});
const files=new Set([...assets.filter(file=>file!=='/'),'/sw.js']);
for(const file of files){
  const relative=file.replace(/^\//,'');
  const target=path.resolve(output,relative);
  if(!target.startsWith(output+path.sep))throw Error('Invalid asset path: '+file);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.copyFile(path.join(root,relative),target);
}
console.log(`Static site prepared: ${files.size} files in dist/`);
