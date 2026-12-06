/* KeyChromatic vector recipes and illustration catalog. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {renderExtraStyle}=require('./style_recipes.cjs');
const {editions,artwork}=require('./atelier.cjs');
const CATALOG=[...editions,...require('../assets/styles.json')];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const n=value=>Number(value.toFixed(4)).toString();
function listStyles(){return JSON.parse(JSON.stringify(CATALOG));}
function renderStyle(id,options={}){
 const style=CATALOG.find(s=>s.id===id);
 if(!style)throw new Error(`Unknown style ${JSON.stringify(id)}. Choose: ${CATALOG.map(s=>s.id).join(', ')}`);
 const width=options.width===undefined?32:Number(options.width),height=options.height===undefined?17:Number(options.height);
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||width>1000||height>1000)throw new Error('Artwork width/height must be finite positive numbers up to 1000.');
 const seed=options.seed===undefined?1:Number(options.seed);
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new Error('Artwork seed must be an integer from 0 to 4294967295.');
 if(style.edition)return artwork(style,width,height,options);
 if(options.ink)throw Error("Choose a druck-* silhouette for --ink.");
 let state=seed>>>0;
 for(const ch of id)state=(Math.imul(state,33)+ch.charCodeAt(0))>>>0;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const prefix=`yb-${id}-${seed}-${n(width).replace('.','p')}-${n(height).replace('.','p')}-`;
 const defs=[],parts=[],p=style.palette,bg=style.background;
 const gid=suffix=>prefix+suffix;
 const add=s=>parts.push(s);
 const gradient=(suffix,colors,coords={x1:0,y1:0,x2:32,y2:17})=>{
  const key=gid(suffix);defs.push(`<linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${coords.x1}" y1="${coords.y1}" x2="${coords.x2}" y2="${coords.y2}">${colors.map((c,i)=>`<stop offset="${n(i/(colors.length-1))}" stop-color="${c}"/>`).join('')}</linearGradient>`);return `url(#${key})`;
 };
 const radial=(suffix,color,opacity=.45)=>{
  const key=gid(suffix);defs.push(`<radialGradient id="${key}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);return `url(#${key})`;
 };
 let leafNo=0,flowerNo=0;
 function leaf(x,y,length,breadth,angle,a=p[2],b='#087B91'){
  const key=gid(`leaf-${leafNo++}`);
  defs.push(`<linearGradient id="${key}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`);
  let veins='';for(let i=1;i<=4;i++){const xx=-length*.4+i*length*.15,reach=breadth*(.65-Math.abs(i-2.5)*.11);veins+=`<path d="M ${n(xx)} 0 l ${n(length*.12)} ${n(reach)} M ${n(xx)} 0 l ${n(length*.12)} ${n(-reach)}"/>`;}
  add(`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})"><path d="M ${n(-length/2)} 0 Q 0 ${n(-breadth)} ${n(length/2)} 0 Q 0 ${n(breadth)} ${n(-length/2)} 0Z" fill="url(#${key})"/><g fill="none" stroke="#E4FFF8" stroke-width=".035" opacity=".35"><path d="M ${n(-length/2)} 0 H ${n(length/2)}"/>${veins}</g></g>`);
 }
 function flower(x,y,size,a,b,angle=0){
  const key=gid(`flower-${flowerNo++}`);
  defs.push(`<radialGradient id="${key}" cx="50%" cy="70%" r="78%"><stop offset="0" stop-color="${b}"/><stop offset=".52" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`);
  const petal='M0 .12 C-.18-.08-.79-.29-.78-.72 C-.77-1.08-.33-1.17-.08-.96 C.19-1.18.67-1.04.72-.71 C.79-.32.20-.06 0 .12Z';
  let petals='';
  for(let i=0;i<5;i++)petals+=`<g transform="rotate(${i*72})"><path d="${petal}" fill="url(#${key})"/><path d="M0 .08 Q-.16-.43-.38-.89 M0 .08 Q.20-.42.39-.89 M0 .08 Q.02-.47-.04-.91" fill="none" stroke="#FFF0F5" stroke-width=".012" opacity=".28"/></g>`;
  let pollen='';for(let i=0;i<5;i++){const a=i*1.2566;pollen+=`<circle cx="${n(.28+Math.cos(a)*.1)}" cy="${n(-.49+Math.sin(a)*.1)}" r=".047" fill="#FFD95D"/>`;}
  add(`<g transform="translate(${n(x)} ${n(y)}) rotate(${angle}) scale(${size})">${petals}<circle r=".16" fill="${b}"/><path d="M0 .03 Q.25-.10.28-.49" fill="none" stroke="#FFD064" stroke-width=".06" stroke-linecap="round"/>${pollen}</g>`);
 }
 add(`<rect width="32" height="17" fill="${bg}"/>`);
 switch(id){
  case 'neon-bloom':{
   add(`<ellipse cx="3" cy="16" rx="9" ry="7" fill="${radial('pink-haze',p[0],.22)}"/><ellipse cx="31" cy="0" rx="10" ry="8" fill="${radial('violet-haze',p[3],.22)}"/>`);
   [[1.1,3.8,5.4,1.2,-65],[3.3,1.1,4.6,1.0,-32],[17.7,.7,6.6,1.1,-15],[21.0,1.8,5.1,1.0,-39],[18.8,16.3,6.8,1.1,-18],[22.4,15.9,5.7,.9,-42],[30.8,11.8,4.7,.8,70]].forEach(v=>leaf(...v));
   flower(2.1,16.8,3.6,p[0],'#980649',18);flower(8.0,.6,2.7,'#FA479D','#A70A60',13);flower(33,-.7,3.5,p[1],'#E44304',-8);flower(32.8,17.4,3.6,p[3],'#43137B',9);flower(14.5,20.0,3.0,'#FFA93B','#D84C02',7);break;
  }
  case 'aurora-flow':{
   const ribbon=gradient('ribbon',[p[2],p[1],p[0],p[3]],{x1:0,y1:0,x2:32,y2:0});
   add(`<path d="M-2 5 C5-3 10 5 17 2 S28 5 34-1 M-2 14 C5 20 8 10 17 15 S25 12 34 15" fill="none" stroke="${ribbon}" stroke-width="2.0" opacity=".72"/><path d="M-2 4.7 C5-3.3 10 4.7 17 1.7 S28 4.7 34-1.3 M-2 13.7 C5 19.7 8 9.7 17 14.7 S25 11.7 34 14.7" fill="none" stroke="${ribbon}" stroke-width=".48"/><path d="M-2 4.55 C5-3.45 10 4.55 17 1.55 S28 4.55 34-1.45" fill="none" stroke="#E9FFFF" stroke-width=".09" opacity=".5"/>`);break;
  }
  case 'cosmic-orbit':{
   for(let i=0;i<12;i++){const x=random()*34-1,y=i%2?15+random()*3:random()*2-1;add(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(2+random()*4)}" ry="${n(1.4+random()*2)}" fill="${radial('cloud-'+i,p[i%2],.24)}"/>`);}
   for(let i=0;i<42;i++){const x=random()*32,y=random()*17;if(x>8.5&&x<30&&y>3&&y<14)continue;const r=.035+random()*.07;add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${i%4?p[2]:'#FFFFFF'}" opacity="${n(.4+random()*.6)}"/>`);}
   add(`<path d="M3 11 C-1 18 27 19 31 5" fill="none" stroke="${p[2]}" stroke-width=".12" opacity=".85"/><path d="M29 .8V2.6 M28.1 1.7H29.9" stroke="#FFF4CC" stroke-width=".1"/>`);break;
  }
  case 'prism-fragments':{
   const polygons=[['-1,-1 9,-1 4,6',p[0]],['-1,-1 4,6 -1,13',p[3]],['4,6 9,-1 16,0',p[1]],['25,-1 33,-1 29,7',p[2]],['29,7 33,-1 33,13',p[0]],['-1,13 5,11 10,18',p[1]],['5,11 17,18 10,18',p[2]],['22,18 33,11 33,18',p[0]],['22,18 26,12 33,11',p[3]]];
   polygons.forEach(([points,color],i)=>add(`<polygon points="${points}" fill="${color}" opacity="${i%2?.78:.95}"/>`));break;
  }
  case 'liquid-color':{
   const flow=gradient('flow',[p[0],p[1],p[2]],{x1:0,y1:0,x2:32,y2:5});
   add(`<path d="M-2-2H34V3 C28 5 27-1 23 2 S15 5 13 1 S3 7-2 4Z" fill="${flow}"/><path d="M-2 18V13 C4 8 5 20 12 14 S18 13 22 15 S29 10 34 14V18Z" fill="${flow}"/><path d="M-2 2 C6 8 6-1 13 1 S18 5 24 2 S28 5 34 2" fill="none" stroke="#FFE3C4" stroke-width=".18" opacity=".5"/><path d="M-2 14 C5 10 7 19 13 15 S20 15 24 15 S30 12 34 14" fill="none" stroke="${p[3]}" stroke-width=".8" opacity=".65"/>`);break;
  }
  case 'contour-lines':{
   for(let i=0;i<17;i++){const y=-4+i*1.45;add(`<path d="M-2 ${n(y)} C5 ${n(y-6)} 7 ${n(y+6)} 15 ${n(y+2)} S26 ${n(y-6)} 34 ${n(y+1)}" fill="none" stroke="${i%4?p[0]:p[1]}" stroke-width="${i%4?.09:.16}" opacity="${i%4?.48:.76}"/>`);}break;
  }
  case 'signal-paths':{
   const traces=['M0 2H5L7 4H12','M0 6H2L4 8V13H0','M0 15H7L9 13H14','M15 0V1.6H24L26 3H32','M32 6H30V2H27','M32 15H27L25 13H20','M10 17V15H16','M23 17V15H31'];
   const ends=[[12,4],[4,8],[14,13],[26,3],[27,2],[20,13],[16,15],[31,15]];
   traces.forEach((d,i)=>{add(`<path d="${d}" fill="none" stroke="${p[i%3]}" stroke-width=".17" stroke-linecap="round" stroke-linejoin="round"/>`);const[x,y]=ends[i];add(`<circle cx="${x}" cy="${y}" r=".28" fill="${bg}" stroke="${p[i%3]}" stroke-width=".13"/>`);});
   for(let i=0;i<12;i++)add(`<rect x="${n(.6+i*.55)}" y=".6" width=".2" height=".4" rx=".05" fill="${p[3]}"/>`);break;
  }
  case 'geometric-pop':{
   add(`<circle cx="1" cy="2" r="5.6" fill="${p[0]}"/><circle cx="31.5" cy=".3" r="5.2" fill="${p[1]}"/><path d="M-2 10H8A5 5 0 0 1-2 10Z" fill="${p[2]}"/><circle cx="31" cy="18" r="7" fill="none" stroke="${p[0]}" stroke-width="3.2"/><path d="M11-1H18V2.4H11Z" fill="${p[3]}" transform="rotate(-10 14 1)"/><path d="M9 17V14.6H17V17" fill="${p[1]}"/>`);break;
  }
  case 'paper-layers':{
   const colors=[p[2],p[1],p[0],p[3]];
   for(let i=0;i<4;i++){const y=4.2-i*.95;add(`<path d="M-1-1H33V${n(y)} C24 ${n(y-4)} 17 ${n(y+3)} 9 ${n(y-.4)} S2 ${n(y+1)}-1 ${n(y)}Z" fill="#000000" opacity=".11" transform="translate(0 .2)"/><path d="M-1-1H33V${n(y)} C24 ${n(y-4)} 17 ${n(y+3)} 9 ${n(y-.4)} S2 ${n(y+1)}-1 ${n(y)}Z" fill="${colors[i]}"/>`);}
   for(let i=0;i<3;i++){const y=13+i*1.05;add(`<path d="M-1 18V${n(y)} C7 ${n(y-4)} 13 ${n(y+2)} 21 ${n(y)} S29 ${n(y-3)}33 ${n(y)}V18Z" fill="${colors[2-i]}"/>`);}break;
  }
  case 'deco-arcs':{
   for(const [x,y,rot]of[[0,0,0],[32,17,180]])for(let i=0;i<6;i++)add(`<path d="M0 ${n(2+i*.9)} A${n(2+i*.9)} ${n(2+i*.9)} 0 0 0 ${n(2+i*.9)} 0" transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke="${p[0]}" stroke-width=".12" opacity="${n(.4+i*.1)}"/>`);
   add(`<path d="M.6 8.5L4 5.2 7.4 8.5 4 11.8Z" fill="none" stroke="${p[0]}" stroke-width=".16"/><path d="M10 1.2H23 M10 15.8H23" stroke="${p[2]}" stroke-width=".15"/><path d="M25 1.2H30.8V5 M1.2 12V15.8H6" fill="none" stroke="${p[0]}" stroke-width=".17"/>`);break;
  }
  case 'noir-signature':{
   add(`<path d="M-1 14 C5 10 10 18 17 14 S26 17 34 11 L34 12 C26 18 20 15 17 15 S7 12-1 16Z" fill="${p[0]}"/><path d="M-1 15 C6 12 9 17 16 15 S26 17 33 12" fill="none" stroke="${p[2]}" stroke-width=".14" opacity=".6"/><path d="M1 1.2H8 M1 1.8H4" stroke="${p[0]}" stroke-width=".18"/>`);break;
  }
  case 'sunset-bands':{
   add(`<rect width="32" height="17" fill="${gradient('sky',[bg,p[3],p[0],p[1]],{x1:0,y1:0,x2:0,y2:17})}"/><circle cx="29.7" cy="2.4" r="4.0" fill="${p[1]}" opacity=".9"/>`);
   [[12.2,p[2]],[13.2,p[3]],[14.5,bg],[16,p[1]]].forEach(([y,c],i)=>add(`<path d="M-1 18V${y} Q7 ${n(y-2+i*.2)}16 ${n(y+.6)} T33 ${n(y-.4)}V18Z" fill="${c}"/>`));break;
  }
  case 'botanical-ink':{
   add(`<path d="M-1 17Q4 10 2-1 M22 18Q29 15 33 8" fill="none" stroke="${p[1]}" stroke-width=".1" opacity=".65"/>`);
   [[1.3,3,3.2,.7,-30],[3.2,5.2,3.1,.7,35],[1.3,7.8,3.4,.8,-28],[2.2,10.5,3.6,.8,38],[.3,13.2,3.8,.85,-25],[25.4,16.7,3.7,.8,-55],[28,15.8,3.5,.75,12],[29.5,13.1,3.1,.65,-48],[31.5,11,3.3,.7,10]].forEach((v,i)=>leaf(...v,p[i%2],p[3]));
   for(const[x,y]of[[5.2,1.7],[29.6,16.2],[1,10.3]])add(`<circle cx="${x}" cy="${y}" r=".22" fill="${p[2]}"/>`);break;
  }
  case 'stone-veins':{
   const veins=['M-1 3L4 2.4 6 4.3 9 3.2 12-.5','M-1 3L3 5.2 2 7.5 5 8.4 4 11.2-1 13','M18 18L22 14.4 25 15.1 27 11.6 33 10','M27 11.6L29 8.6 27.7 5.2 33 2'];
   veins.forEach((d,i)=>add(`<path d="${d}" fill="none" stroke="${p[1]}" stroke-width="${i%2?.5:.8}" opacity=".25"/><path d="${d}" fill="none" stroke="${i%2?p[2]:p[0]}" stroke-width=".12" opacity=".67"/>`));
   add(`<path d="M4 2.4L6 1 5-.5 M25 15.1L27 17.7 M29 8.6L32 7.8" fill="none" stroke="${p[3]}" stroke-width=".14"/>`);break;
  }
  case 'pixel-garden':{
   const pixelFlower=(cx,cy,u,color)=>{const cells=[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]];cells.forEach(([x,y])=>add(`<rect x="${n(cx+(x-1.5)*u)}" y="${n(cy+(y-1.5)*u)}" width="${n(u*.91)}" height="${n(u*.91)}" fill="${(x===1||x===2)&&(y===1||y===2)?p[2]:color}"/>`));};
   pixelFlower(2.1,2.1,.85,p[0]);pixelFlower(31.3,15.6,.9,p[3]);pixelFlower(3.2,15.9,.85,p[3]);pixelFlower(30.8,.8,.8,p[0]);
   [[7,.6],[8.2,1.7],[13.2,.7],[14.4,1.8],[22.5,16],[23.7,14.9],[.6,9.5],[1.7,10.6],[30.5,8],[31.7,9.1]].forEach(([x,y])=>add(`<rect x="${x}" y="${y}" width=".7" height=".7" fill="${p[1]}"/>`));break;
  }
  case 'color-ribbons':{
   const ribbonPaths=['M-3 5L-1 9 12-1 7-1Z','M-3 10L-1 14 20-1 15-1Z','M11 18H17L34 7V2Z','M22 18H29L34 14V10Z'];
   ribbonPaths.forEach((d,i)=>add(`<path d="${d}" fill="${p[i]}"/>`));break;
  }
  default:
   if(!renderExtraStyle(id,{add,gradient,radial,random,n,p,bg}))throw new Error(`Catalog style has no artwork recipe: ${id}`);
 }
 // A soft field preserves legibility without changing the production contour.
 const quiet=gid('quiet');defs.push(`<radialGradient id="${quiet}"><stop offset="0" stop-color="${bg}" stop-opacity=".96"/><stop offset=".62" stop-color="${bg}" stop-opacity=".76"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>`);
 add(`<ellipse cx="19.4" cy="8.5" rx="12.1" ry="6.4" fill="url(#${quiet})"/>`);
 return {defs:defs.join(''),body:`<g transform="scale(${n(width/32)} ${n(height/17)})">${parts.join('')}</g>`,textColor:style.textColor,palette:[...style.palette],id:style.id,label:style.label};
}

function gallerySvg(seed=1){
 const width=1440,margin=48,gap=24,cardW=318,artH=cardW*17/32,rowH=235;
 const height=145+Math.ceil(CATALOG.length/4)*rowH+45;
 const defs=[],cards=[],examples=['Mira','Jonas','Luca','Robin'];
 CATALOG.forEach((style,index)=>{
  const art=renderStyle(style.id,{seed,thumbnail:true}),x=margin+(index%4)*(cardW+gap),y=145+Math.floor(index/4)*rowH;
  defs.push(art.defs);const clip=`gallery-card-${index}`;defs.push(`<clipPath id="${clip}"><path clip-rule="evenodd" d="M1 0H31Q32 0 32 1V16Q32 17 31 17H1Q0 17 0 16V1Q0 0 1 0Z M1 8.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z"/></clipPath>`);
  cards.push(`<g transform="translate(${x} ${y})"><g transform="scale(${n(cardW/32)})" clip-path="url(#${clip})">${art.body}<text x="19.4" y="9.8" text-anchor="middle" font-family="sans-serif" font-size="3.3" font-weight="700" fill="${art.textColor}">${examples[index%examples.length]}</text></g><text x="0" y="${n(artH+27)}" font-family="sans-serif" font-size="17" font-weight="700" fill="#18222E">${String(index+1).padStart(2,'0')} · ${esc(style.label)}</text><text x="0" y="${n(artH+48)}" font-family="sans-serif" font-size="12" fill="#65717E">${esc(style.id)}</text></g>`);
 });
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>Original YubiKey design style studies</title><desc>${CATALOG.length} studies showing the rear scan-v2 ring exclusion.</desc><defs>${defs.join('')}</defs><rect width="${width}" height="${height}" fill="#F3F4F6"/><text x="48" y="55" font-family="sans-serif" font-size="32" font-weight="700" fill="#18222E">${CATALOG.length} Original Design Styles</text><text x="48" y="91" font-family="sans-serif" font-size="17" font-weight="700" fill="#8A4054">SCAN-V2 · REAR STUDIES</text><text x="48" y="117" font-family="sans-serif" font-size="14" fill="#65717E">Select the model, side and lettering in the studio. Verify the profile against your key before production.</text>${cards.join('')}<text x="48" y="${height-20}" font-family="sans-serif" font-size="13" fill="#65717E">Generated paintings and original vector art. Color effects are printed illustrations.</text></svg>`;
}
module.exports={renderStyle,listStyles,gallerySvg};
if(require.main===module){
 try{
  const args=process.argv.slice(2);
  if(args.length===1&&args[0]==='--list'){process.stdout.write(JSON.stringify(listStyles(),null,2)+'\n');}
  else if(args.length===2&&args[0]==='--gallery'){const dest=path.resolve(args[1]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,gallerySvg(),'utf8');process.stdout.write(dest+'\n');}
  else{process.stderr.write('Usage: node scripts/styles.cjs --list\n       node scripts/styles.cjs --gallery /absolute/output.svg\n');process.exitCode=2;}
 }catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}
}
