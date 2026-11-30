import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {lessons} from '../curriculum.js';
const root=new URL('../',import.meta.url);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function wrap(text,max=27){
  const lines=[''];for(const word of text.split(' ')){
    if((lines.at(-1)+' '+word).trim().length>max)lines.push(word);
    else lines[lines.length-1]=(lines.at(-1)+' '+word).trim();
  }return lines;
}
// Exact, labelled concept illustrations are vector assets, not empty art slots.
// Lines connect related concepts without asserting a universal temporal order.
const motifs={
 '01':'<rect x="-45" y="-30" width="90" height="65" rx="9"/><path d="M-25-10h50M-25 5h34M-25 20h42"/>',
 '02':'<path d="M-42-22h84v55h-84zM-18-22v-12h36v12M-42 2h84M-4-7h8v18h-8z"/>',
 '03':'<path d="M0-25Q-25-42-48-27v64Q-25 22 0 36Q25 22 48 37v-64Q25-42 0-25v61M-35-12h22M13-12h22M-35 3h22M13 3h22"/>',
 '04':'<path d="M0-36v72M-45-17h90M-32-17l-16 31h32zM32-17l-16 31h32zM-25 36h50"/>',
 '05':'<circle cx="0" cy="0" r="17"/><circle cx="-43" cy="-25" r="11"/><circle cx="43" cy="-25" r="11"/><circle cx="0" cy="40" r="11"/><path d="M-15-8l-18-11M15-8l18-11M0 17v12"/>',
 '06':'<rect x="-43" y="-32" width="86" height="24" rx="5"/><rect x="-43" y="-1" width="86" height="24" rx="5"/><path d="M-28-20h5M-28 11h5M8-20h20M8 11h20M0 23v15M-20 38h40"/>',
 '07':'<path d="M0-40l38 14v26Q35 28 0 43Q-35 28-38 0v-26zM-16 0l11 12 24-28"/>',
 '08':'<path d="M-46 30a46 46 0 1 1 92 0M0 30l25-39M-29 9l5 5M-8-8l2 8M24-2l-4 6"/><circle cx="0" cy="30" r="6"/>',
 '09':'<rect x="-37" y="-43" width="74" height="88" rx="5"/><path d="M-22-25h44M-22-10h44M-22 5l6 6 10-13M3 8h19M-22 27h44"/>'
};
for(const l of lessons.filter(l=>l.art.endsWith('.svg'))){
  const labels=l.map.slice(0,3);
  const nodes=labels.map((label,i)=>{
    const x=230+i*410,lines=wrap(label);
    return `<g transform="translate(${x} 290)"><circle r="81" fill="${i===1?'#f3d4c2':'#d2dec9'}" stroke="#c7c6b1"/><g fill="none" stroke="#425a3c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${motifs[l.stageId]}</g><rect x="-174" y="105" width="348" height="110" rx="16" fill="#fffdf7" stroke="#ded5c4"/><text y="${146-(lines.length-1)*14}" text-anchor="middle" fill="#292820" font-family="Georgia,serif" font-size="25">${lines.map((line,j)=>`<tspan x="0" dy="${j?31:0}">${esc(line)}</tspan>`).join('')}</text></g>`;
  }).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="620" viewBox="0 0 1280 620" role="img" aria-labelledby="title description"><title id="title">${esc(l.title)}</title><desc id="description">${esc(l.map.join('; '))}. ${esc(l.analogy)}</desc><rect width="1280" height="620" rx="22" fill="#fbf5e8"/><path d="M80 140Q400 95 610 137T1190 124" fill="none" stroke="#e7dec8" stroke-width="2"/><text x="75" y="82" fill="#71695d" font-family="system-ui,sans-serif" font-size="17" letter-spacing="3">FORGEPATH · ${esc(l.topicId)}</text><path d="M310 290h250M720 290h250" stroke="#a8b69a" stroke-width="3" stroke-dasharray="7 8" fill="none"/>${nodes}<text x="640" y="567" text-anchor="middle" fill="#71695d" font-family="system-ui,sans-serif" font-size="17">${esc(l.stageTitle)}</text></svg>`;
  await fs.writeFile(new URL(l.art.slice(1),root),svg);
  const mobileNodes=labels.map((label,i)=>{
    const y=155+i*230,lines=wrap(label,19);
    return `<g transform="translate(0 ${y})"><circle cx="106" r="70" fill="${i===1?'#f3d4c2':'#d2dec9'}" stroke="#c7c6b1"/><g transform="translate(106 0)" fill="none" stroke="#425a3c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${motifs[l.stageId]}</g><rect x="205" y="-79" width="407" height="158" rx="16" fill="#fffdf7" stroke="#ded5c4"/><text x="408" y="${10-(lines.length-1)*18}" text-anchor="middle" fill="#292820" font-family="Georgia,serif" font-size="32">${lines.map((line,j)=>`<tspan x="408" dy="${j?38:0}">${esc(line)}</tspan>`).join('')}</text></g>`;
  }).join('');
  const mobileSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="800" viewBox="0 0 640 800" role="img" aria-labelledby="title description"><title id="title">${esc(l.title)}</title><desc id="description">${esc(l.map.join('; '))}</desc><rect width="640" height="800" rx="22" fill="#fbf5e8"/><text x="35" y="48" fill="#71695d" font-family="system-ui,sans-serif" font-size="23" letter-spacing="2">CONCEPTS · ${esc(l.topicId)}</text><path d="M106 225v90M106 455v90" stroke="#a8b69a" stroke-width="3" stroke-dasharray="7 8"/>${mobileNodes}</svg>`;
  await fs.writeFile(new URL(l.artMobile.slice(1),root),mobileSvg);
}
const contentFiles=(await fs.readdir(new URL('content/',root))).filter(f=>f.endsWith('.js')).map(f=>'/content/'+f);
const assets=['/','/index.html','/style.css','/app.js','/explanation-view.js','/progress.js','/runner.js','/curriculum.js','/roadmap.js','/manifest.webmanifest','/icon.svg','/favicon.ico','/apple-touch-icon.png','/asset-manifest.json',...contentFiles,...lessons.flatMap(l=>[l.art,...l.artMobile?[l.artMobile]:[]])];
await fs.writeFile(new URL('asset-manifest.json',root),JSON.stringify([...new Set(assets)],null,2)+'\n');
console.log(`Prepared ${lessons.length} chapter illustrations and ${new Set(assets).size} offline asset entries in ${fileURLToPath(root)}`);
