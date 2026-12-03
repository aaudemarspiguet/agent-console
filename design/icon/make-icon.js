const fs=require('fs');const {bot,svg}=require('./lib.js');
const ground=`<defs><linearGradient id="ow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#ECEAE4"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#ow)"/>`;
const pips=list=>list.map(([n,st,cx,cy,s])=>bot(n,st,cx-s/2,cy-s/2,s)).join('');
// Blue pip in front as the main one, orange and pink smaller behind it (owner's pick, 2026-12-03)
const icon=svg(ground+pips([[1,'done',262,580,330],[2,'done',762,580,330],[3,'run',512,500,600]]));
fs.writeFileSync('pipdeck-icon.svg',icon);
