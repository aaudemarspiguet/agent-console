const fs=require('fs');
const bot=(n,st,x,y,s)=>{let b=fs.readFileSync(`clean/bot${n}-${st}.svg`,'utf8').replace(/<\?xml[^>]*>/,'');
 return b.replace(/^<svg([^>]*)>/,(m,a)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24" overflow="visible">`);};
const W=1024;
const slab=`<defs><linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24262B"/><stop offset="1" stop-color="#121317"/></linearGradient>
<filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<rect width="1024" height="1024" fill="url(#sl)"/><rect width="1024" height="1024" fill="#fff" filter="url(#noise)"/>`;
// a glass key in a well: x,y,size, colour, glow level
const key=(id,x,y,s,col,lvl)=>{const r=s*0.17,cr=r*0.77,i=s*0.04,ib=s*0.08;return `
<defs><radialGradient id="g${id}" cx="0.5" cy="0.62" r="0.65"><stop offset="0.25" stop-color="${col}" stop-opacity="${lvl}"/><stop offset="0.75" stop-color="${col}" stop-opacity="${lvl*0.6}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
<linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
<filter id="b${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s*0.07}"/></filter></defs>
<rect x="${x-s*0.035}" y="${y-s*0.035}" width="${s*1.07}" height="${s*1.07}" rx="${r+s*0.035}" fill="#55575D"/>
<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="#060607"/>
<rect x="${x+i}" y="${y+i}" width="${s-2*i}" height="${s-i-ib}" rx="${cr}" fill="${col}" opacity="${lvl*0.9}" filter="url(#b${id})"/>
<rect x="${x+i}" y="${y+i}" width="${s-2*i}" height="${s-i-ib}" rx="${cr}" fill="#3C3C40"/>
<rect x="${x+i}" y="${y+i}" width="${s-2*i}" height="${s-i-ib}" rx="${cr}" fill="url(#g${id})"/>
<rect x="${x+i}" y="${y+i}" width="${s-2*i}" height="${s-i-ib}" rx="${cr}" fill="#2A2A2F" opacity=".12"/>
<rect x="${x+i}" y="${y+i}" width="${s-2*i}" height="${s-i-ib}" rx="${cr}" fill="url(#t${id})" stroke="#fff" stroke-opacity=".14" stroke-width="${s*0.006}"/>`;};
const svg=b=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">${b}</svg>`;
module.exports={bot,slab,key,svg};
