/* Original procedural recipes. MIT; no copied characters, logos or image assets. */
'use strict';

/** Render added artwork in the unchanged 32 × 17 artwork space. */
function renderExtraStyle(id,c){
 const {add,gradient,radial,random,n,p,bg}=c;
 const path=(d,color,width=.15,extra='')=>add(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`);
 const circle=(x,y,r,fill,extra='')=>add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`);
 const star=(x,y,r,color)=>path(`M${n(x-r)} ${n(y)}H${n(x+r)} M${n(x)} ${n(y-r)}V${n(y+r)}`,color,.13);
 const bat=(x,y,s,angle=0)=>add(`<path d="M-2.8 .7 Q-2-1.6-.7-.5 L-.5-1.1 0-.65 .5-1.1 .7-.5 Q2-1.6 2.8 .7 Q1.8 .1 1.2 1 Q.5 .4 0 1.4 Q-.5 .4-1.2 1 Q-1.8 .1-2.8 .7Z" transform="translate(${x} ${y}) rotate(${angle}) scale(${s})" fill="${p[1]}"/>`);
 const ghost=(x,y,s,angle=0)=>add(`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"><path d="M-1.2 1.4V-.2A1.2 1.3 0 0 1 1.2-.2V1.4L.6 1.1 0 1.5-.6 1.1Z" fill="${p[0]}"/><ellipse cx="-.43" cy="-.1" rx=".16" ry=".23" fill="${bg}"/><ellipse cx=".43" cy="-.1" rx=".16" ry=".23" fill="${bg}"/><ellipse cy=".55" rx=".17" ry=".2" fill="${bg}"/></g>`);
 const pumpkin=(x,y,s,face=false)=>{
  add(`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-.1-.8Q-.3-1.4.3-1.6L.5-1.3Q.1-1.25.25-.8" fill="${p[2]}"/><ellipse rx="1.7" ry="1.15" fill="${p[0]}"/><ellipse rx="1.1" ry="1.15" fill="none" stroke="${p[1]}" stroke-width=".13"/><ellipse rx=".45" ry="1.15" fill="none" stroke="${p[1]}" stroke-width=".13"/>${face?`<path d="M-1-.35-.5-.7-.25-.2Z M1-.35.5-.7.25-.2Z M-1 .35-.5 .65-.2 .35.2 .65.5 .35 1 .35Q.3 1-.4 .75Z" fill="${p[3]}"/>`:''}</g>`);
 };
 switch(id){
  case 'halloween-haunt':{
   add(`<ellipse cx="28" cy="1" rx="8" ry="5" fill="${radial('haunt-haze',p[0],.33)}"/>`);
   circle(29,1.6,2.4,p[0]);
   add(`<path d="M-.5 17V7L1 6V3L3 1 5 3V6L7 7V17Z M4.3 17V10L6.5 8 8 10V17Z" fill="${p[1]}"/><path d="M2 4H3.5V5.8H2Z M1 9H2V10.8H1Z M4 8H5V9.8H4Z M5.8 11H6.7V12.8H5.8Z" fill="${p[0]}"/>`);
   bat(14,1.6,.6,-8);bat(24,15.2,.7,12);bat(3.2,12.3,.4,-20);
   path('M7 17Q9 14 12 16T20 17',p[2],.4);pumpkin(30.2,15.1,1.3,true);break;
  }
  case 'pumpkin-patch':{
   path('M-1 5C8 3 7-1 16 1S27 5 33 .5 M-1 15C7 17 10 13 16 16S26 12 33 16',p[2],.35);
   path('M8 1.8C6.5 2 6.8 4 8.3 3.2C9.4 2.7 8.5 1.2 7.8 1.9 M24 15C22.5 13.7 24 12.8 24.7 14C25.2 15 23.8 16 23 15.6',p[2],.19);
   pumpkin(2.4,2.3,1.4,true);pumpkin(30.4,15.1,1.7,true);pumpkin(12.1,.4,.9);pumpkin(2.4,15.5,.9);pumpkin(29.8,1.4,.8);
   [[7,15],[17,.8],[26,1.5],[1,8.5]].forEach(([x,y])=>add(`<path d="M${x} ${y}q1.5-2 2.4-.7q-.8 1.6-2.4 .7Z" fill="${p[2]}"/>`));break;
  }
  case 'ghost-parade':{
   add(`<path d="M-2 15Q4 10 9 15T20 15T34 13" fill="none" stroke="${p[2]}" stroke-width="1.2" opacity=".35"/>`);
   ghost(2.5,2.4,1.45,-15);ghost(29.2,1.4,1.3,18);ghost(3,14.4,1.05,18);ghost(29.6,14.6,1.5,-12);
   [[9,1,1],[18,.7,.6],[10,15.5,.6],[23,16,.7],[1,8,.6],[31.1,8,.5]].forEach(([x,y,r])=>star(x,y,r,p[1]));
   circle(14,1.2,.25,p[3]);circle(23.4,2,.22,p[3]);circle(21.3,15.8,.22,p[3]);break;
  }
  case 'gothic-night':{
   for(const [x,flip] of [[.5,1],[31.5,-1]]){
    add(`<g transform="translate(${x} 0) scale(${flip} 1)"><path d="M0 17V4Q0 1 3-.8Q6 1 6 4V17 M1.2 17V4Q1.2 2.3 3 .6Q4.8 2.3 4.8 4V17" fill="none" stroke="${p[0]}" stroke-width=".22"/><circle cx="3" cy="4" r="1.2" fill="none" stroke="${p[0]}" stroke-width=".17"/><path d="M1.8 4H4.2 M3 2.8V5.2 M3 5.2V17" stroke="${p[0]}" stroke-width=".15"/></g>`);
   }
   circle(25.5,1.3,1.6,p[1]);
   path('M8 17Q11 12 15 16T25 15 M12 14.5L11.5 12.4 M17 16.4L18.6 14 M21 16L22 17.5',p[2],.26);
   for(const [x,y]of[[9,1.3],[15,1],[21,1.4]])star(x,y,.35,p[0]);break;
  }
  case 'heavy-metal':{
   const chrome=gradient('chrome',[p[0],p[3],p[0],p[2]],{x1:0,y1:0,x2:0,y2:17});
   add(`<path d="M-2 3L7-1 4 3 13 0 8 5-2 8Z M15 18L23 12 20 17 29 13 26 18Z M27-1L32 3 28 2 34 8 34-1Z" fill="${chrome}"/><path d="M-1 16L5 12 3 15 11 13 7 17Z M25 0L28 2 26 3 31 5" fill="${p[1]}"/>`);
   add(`<g transform="translate(29.1 13.7) scale(.9)"><path d="M-1.4 0V-.7Q-1.4-2 0-2Q1.4-2 1.4-.7V0L.8.5V1.2H-.8V.5Z" fill="${p[0]}"/><path d="M-1-.8-.3-.6-.6 0-1 0Z M1-.8.3-.6.6 0 1 0Z M0-.1-.2.4H.2Z" fill="${bg}"/><path d="M-.35.65V1.2 M.35.65V1.2" stroke="${bg}" stroke-width=".13"/></g>`);
   path('M10 1.1L13 2 17 .5 M1 9L3 10 1 11 M9 16.2L12 15.4 15 16.6',p[1],.22);break;
  }
  case 'molten-forge':{
   add(`<path d="M-1-1H33V3L29 1 27 3 22 1 18 2 12 .5 7 3 2 1-1 4Z M-1 18V13L3 15 7 13 12 16 16 14 21 16 26 13 29 15 33 12V18Z" fill="${p[3]}"/>`);
   const cracks=['M-1 3L4 2 6 4 10 2 14 3 17 0','M-1 12L4 14 6 12 9 15 12 14 16 17','M22 18L24 15 27 16 29 13 33 14','M29 0L28 3 31 5 29 8 33 9'];
   cracks.forEach(d=>{path(d,p[0],.8,'opacity=".5"');path(d,p[1],.3);path(d,p[2],.09);});
   for(let i=0;i<24;i++){let x=random()*32,y=i%2?14+random()*3:random()*3;circle(x,y,.07+random()*.12,p[i%3]);}break;
  }
  case 'industrial-steel':{
   const steel=gradient('steel',[p[0],p[2],p[0],p[3]],{x1:0,y1:0,x2:32,y2:17});
   add(`<path d="M-1-1H33V3L24 1H8L3 5H-1Z M-1 18V13H5L9 16H24L29 12H33V18Z" fill="${steel}"/>`);
   for(let i=0;i<17;i++)path(`M${i*2-3} 0l3 2 M${i*2} 17l-2-1.5`,p[3],.09,'opacity=".5"');
   for(const[x,y]of[[1.5,1.5],[8,1.3],[24,1.3],[30.5,1.5],[1.5,15.5],[8.5,15.5],[25,15.5],[30.5,15.5]]){circle(x,y,.45,p[3]);circle(x,y,.29,p[0]);path(`M${x-.16} ${y+.1}l.32-.2`,bg,.12);}
   for(let i=0;i<4;i++){add(`<path d="M${i*.9} 7l.5-.5v3l-.5.5Z M${32-i*.9} 8l-.5.5v3l.5-.5Z" fill="${i%2?p[1]:p[3]}"/>`);}break;
  }
  case 'electric-storm':{
   for(let i=0;i<8;i++)add(`<ellipse cx="${i*5-1}" cy="${i%2?.2:16.5}" rx="5" ry="3" fill="${radial('storm-'+i,p[1],.42)}"/>`);
   const bolts=['M4-1L2 3 5 2 1 7 3 6 0 12','M18-1L15 2 18 1.4 13 5','M30-1L27 3 30 2 27 7','M27 18L30 14 27 14.7 31 10','M9 18L12 14 10 14.2 14 11'];
   bolts.forEach((d,i)=>{path(d,p[1],.75,'opacity=".45"');path(d,i%2?p[0]:p[2],.22);});
   path('M3 3L7 4 9 2 M29 14L25 12 23 13 M15 2L12 .5',p[3],.14);break;
  }
  case 'rave-pulse':{
   for(const[x,y]of[[0,0],[32,17]])for(let r=1;r<=8;r+=1.3)circle(x,y,r,'none',`stroke="${p[Math.floor(r)%3]}" stroke-width="${r<4?.45:.2}"`);
   path('M-1 14H4L5 11 6 16 7 12 8 14H14L15 12 16 15 17 14H24L25 11 26 16 27 13 28 14H33',p[0],.3);
   path('M3-1L10 3 M16-1L22 2 M24-1L32 4 M-1 8L4 11',p[1],.35);
   add(`<path d="M10 0H13V1H10Z M21 16H24V17H21Z" fill="${p[2]}"/>`);break;
  }
  case 'acid-wave':{
   for(let i=0;i<7;i++){
    const y=-3+i*.85;
    path(`M-2 ${n(y)}C4 ${n(y+8)} 8 ${n(y-6)} 16 ${n(y+1)}S26 ${n(y-5)}34 ${n(y+3)}`,p[i%3],.52);
    path(`M-2 ${n(20-y)}C8 ${n(11-y)} 7 ${n(25-y)}17 ${n(17-y)}S26 ${n(22-y)}34 ${n(16-y)}`,p[(i+1)%3],.52);
   }
   [[2.3,8.3,1.1],[30.3,8,1.1],[27.5,2,.55],[7,15.5,.6]].forEach(([x,y,r])=>{circle(x,y,r,p[2]);circle(x+.2,y-.2,r*.35,bg);});break;
  }
  case 'laser-tunnel':{
   const van=[18,8.5];
   for(let i=0;i<10;i++){let x=-4+i*4.4;path(`M${x} 0L${van[0]} ${van[1]}L${x} 17`,p[i%2],.12,'opacity=".7"');}
   for(let i=0;i<5;i++){const inset=i*1.35;add(`<path d="M${n(inset)} ${n(inset*.65)}H${n(32-inset)}V${n(17-inset*.65)}H${n(inset)}Z" fill="none" stroke="${p[i%3]}" stroke-width="${i?.15:.4}"/>`);}
   path('M0 3L9 5 M32 14L24 11.6',p[2],.55);break;
  }
  case 'midnight-equalizer':{
   const ink=gradient('levels',[p[2],p[0],p[1]],{x1:0,y1:0,x2:32,y2:0});
   for(let i=0;i<32;i++){
    const h=.6+random()*3.8,x=i+.15;
    add(`<rect x="${n(x)}" y="${n(17-h)}" width=".65" height="${n(h)}" rx=".13" fill="${ink}"/><rect x="${n(x)}" y="0" width=".65" height="${n(h*.65)}" rx=".13" fill="${ink}" opacity=".8"/>`);
   }
   for(let i=0;i<5;i++)path(`M.8 ${5+i*.6}Q4 ${2+i*.9}7 ${5+i*.6} M25 ${12-i*.6}Q28 ${15-i*.9}31 ${12-i*.6}`,p[i%3],.12,'opacity=".65"');break;
  }
  case 'digital-rain':{
   for(let col=0;col<24;col++){
    const x=col*1.4-.1,start=-2+random()*5,steps=6+Math.floor(random()*8);
    for(let j=0;j<steps;j++){
     const y=start+j*1.1,t=(col+j)%5,color=j===steps-1?p[1]:p[0],opacity=.25+.7*(j+1)/steps;
     const glyph=['M0 0H.55V.65H0Z','M.25 0V.7 M0 .2H.55','M0 0H.55L0 .7H.55','M0 0V.7H.55 M0 .3H.45','M0 0H.55V.3H0V.7'][t];
     add(`<path d="${glyph}" transform="translate(${n(x)} ${n(y)})" fill="none" stroke="${color}" stroke-width=".12" opacity="${n(opacity)}"/>`);
    }
   }break;
  }
  case 'glitch-signal':{
   for(let i=0;i<36;i++){
    const x=random()*32,y=i%2?13+random()*4:random()*4,w=.6+random()*6,h=.1+random()*.55;
    add(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${p[i%4]}" opacity="${n(.45+random()*.5)}"/>`);
   }
   add(`<path d="M0 5H4V6H1V7H5V8H0Z M29 9H32V13H27V12H31V11H29Z" fill="${p[0]}" opacity=".7"/><path d="M.35 5.35H4.35V6.35H1.35V7.35H5.35V8.35H.35Z" fill="${p[1]}" opacity=".5"/>`);
   for(let y=.4;y<17;y+=.65)path(`M0 ${n(y)}H32`,p[3],.07,'opacity=".23"');break;
  }
  case 'terminal-green':{
   path('M1 4V1H10 M22 1H31V4 M1 13V16H10 M22 16H31V13',p[0],.2);
   for(let row=0;row<3;row++){
    const y=1.8+row*.7;
    path(`M2 ${n(y)}l.4.2-.4.2 M3 ${n(y+.2)}H${n(4.5+row*.9)}`,p[1],.12);
    path(`M20 ${n(14.3+row*.6)}H${n(23+row)} M${n(25-row*.4)} ${n(14.3+row*.6)}H29.5`,p[row%2],.12);
   }
   add(`<rect x="6.4" y="3.1" width=".6" height=".5" fill="${p[1]}"/><rect x="28.5" y="14.9" width=".6" height=".5" fill="${p[1]}"/>`);
   for(let i=0;i<6;i++)add(`<rect x="${2+i*1.1}" y="14.4" width=".7" height=".7" fill="${i<4?p[0]:p[3]}"/>`);
   circle(29,3,.6,'none',`stroke="${p[0]}" stroke-width=".15"`);break;
  }
  case 'cyber-circuit':{
   const hex=(x,y,r)=>`${n(x-r)} ${n(y)} ${n(x-r/2)} ${n(y-r*.866)} ${n(x+r/2)} ${n(y-r*.866)} ${n(x+r)} ${n(y)} ${n(x+r/2)} ${n(y+r*.866)} ${n(x-r/2)} ${n(y+r*.866)}`;
   for(let row=0;row<5;row++)for(let col=0;col<11;col++)if(col<2||col>8||row===0||row===4)add(`<polygon points="${hex(col*3.1+(row%2?1.55:0),row*3.6+1.3,1.7)}" fill="none" stroke="${p[(row+col)%3]}" stroke-width=".12" opacity=".65"/>`);
   add(`<rect x="1.5" y="1.4" width="3.6" height="3.2" rx=".3" fill="${p[3]}" stroke="${p[0]}" stroke-width=".2"/><rect x="26.5" y="12.4" width="3.6" height="3.2" rx=".3" fill="${p[3]}" stroke="${p[1]}" stroke-width=".2"/>`);
   for(let i=0;i<4;i++){path(`M${2+i*.8} .7V1.4 M${2+i*.8} 4.6V5.3 M${27+i*.8} 11.7V12.4 M${27+i*.8} 15.6V16.3`,p[0],.15);}
   path('M5.2 2.8H10L12 .8H21 M26.5 14H22L20 16H11',p[2],.2);break;
  }
  case 'epic-realm':{
   add(`<path d="M-1 7L4 0 7 4 12-.5 17 6 22 1 27 6 31 0 34 5V-1H-1Z" fill="${p[2]}" opacity=".65"/><path d="M-1 6L4 0 7 4 12-.5 17 6 M22 1L27 6 31 0 34 5" fill="none" stroke="${p[0]}" stroke-width=".2"/><path d="M2.4 2.3L4 0 5.4 1.9 4.3 1.5 3.9 2.8Z M10.5 1.6L12-.5 13.8 2.1 12 1.2Z" fill="${p[1]}"/>`);
   add(`<path d="M26 17V11.5H27V10H28V11.5H29V8.5L30 6.9 31 8.5V11.5H32V17Z" fill="${p[3]}"/><path d="M29.6 9.5H30.4V11H29.6Z M27 13H27.7V14H27Z" fill="${p[0]}"/>`);
   path('M0 16Q8 11 17 16T33 15',p[0],.23);path('M2 17Q11 13 21 17',p[1],.12);break;
  }
  case 'enchanted-forest':{
   add(`<ellipse cx="29" cy="2" rx="6" ry="5" fill="${radial('forest-light',p[1],.28)}"/>`);
   for(const[x,s]of[[0,1.2],[3,.9],[28,.8],[32,1.3]]){
    add(`<path d="M${x-.5} 17L${x-.25} 6 ${x-2} 1 ${x-.4} 3 ${x} -1 ${x+.4} 4 ${x+2.3} 1 ${x+.5} 7 ${x+1} 17Z" fill="${p[2]}"/>`);
    [[x,1.5,3.8*s],[x-1,4,2.5*s],[x+1.3,3,2.8*s]].forEach(([a,b,r])=>circle(a,b,r,p[0],'opacity=".7"'));
   }
   path('M0 17Q6 13 12 16T24 16T34 14',p[3],.7);
   [[6,3],[24,2],[9,15],[28,10],[2,11],[24,15]].forEach(([x,y],i)=>{circle(x,y,.17,p[1]);circle(x,y,.5,radial('firefly-'+i,p[1],.45));});break;
  }
  case 'dragon-scale':{
   const skin=gradient('skin',[p[0],bg,p[2]],{x1:0,y1:0,x2:32,y2:17});
   add(`<rect width="32" height="17" fill="${skin}"/>`);
   for(let row=-1;row<7;row++)for(let col=-1;col<12;col++){
    const x=col*3.2+(row%2?1.6:0),y=row*2.7;
    add(`<path d="M${n(x-1.6)} ${n(y)}Q${n(x)} ${n(y-1.1)} ${n(x+1.6)} ${n(y)}Q${n(x+1.3)} ${n(y+2.2)} ${n(x)} ${n(y+2.7)}Q${n(x-1.3)} ${n(y+2.2)} ${n(x-1.6)} ${n(y)}Z" fill="${(row+col)%3===0?p[2]:p[0]}" fill-opacity=".35" stroke="${p[1]}" stroke-width=".11" stroke-opacity=".65"/>`);
   }
   path('M1 1L5 4 M3.1 .7L7.1 3.7 M28 13.4L31 16.4',p[3],.35);break;
  }
  case 'ancient-runes':{
   // These abstract angular marks are drawn here, not taken from a fictional script.
   const marks=['M-.5-.8L.5 0-.5.8V-.8','M0-.9V.9 M-.5-.4L0-.8.5-.4 M0 0L.5.4','M-.5-.8V.8L.5 0-.5-.8 M-.5 0H.5','M-.5-.8L.5.8 M.5-.8L-.5.8 M0-.8V.8'];
   for(let i=0;i<12;i++){
    const x=1.2+i*2.65;
    add(`<path d="${marks[i%4]}" transform="translate(${n(x)} 1.5)" fill="none" stroke="${p[i%3]}" stroke-width=".17" stroke-linecap="round"/><path d="${marks[(i+2)%4]}" transform="translate(${n(x)} 15.5) rotate(180)" fill="none" stroke="${p[(i+1)%3]}" stroke-width=".17" stroke-linecap="round"/>`);
   }
   path('M0 3.2H32 M0 13.8H32',p[0],.1,'opacity=".5"');
   for(const[x,y]of[[1,8.5],[31,8.5]]){circle(x,y,2,'none',`stroke="${p[1]}" stroke-width=".2"`);path(`M${x} ${y-1.5}L${x+1} ${y} ${x} ${y+1.5} ${x-1} ${y}Z`,p[1],.15);}break;
  }
  case 'celestial-quest':{
   const gold=gradient('gold',[p[2],p[0],p[2]],{x1:0,y1:0,x2:32,y2:0});
   circle(29.2,2,3,p[0]);circle(30.5,1.3,2.7,bg);
   path('M1 1L7 2.2 13 .7 18 2.4 24 1.2 M1 15.5L8 14.4 14 16 20 14.6 25 16',gold,.12);
   [[1,1],[7,2.2],[13,.7],[18,2.4],[24,1.2],[1,15.5],[8,14.4],[14,16],[20,14.6],[25,16]].forEach(([x,y],i)=>{circle(x,y,i%3?.18:.3,p[0]);if(i%3===0)star(x,y,.6,p[2]);});
   add(`<g transform="translate(30 14.2)"><path d="M0-2L.45-.5 2 0 .45.5 0 2-.45.5-2 0-.45-.5Z" fill="${p[0]}"/><circle r="1.3" fill="none" stroke="${p[2]}" stroke-width=".12"/></g>`);break;
  }
  case 'urban-hunt':{
   // Fictional street blocks and a route; no real location, show map or logo.
   const blocks=[[0,0,4,2.4],[4.8,0,6,1.5],[12,0,5,2.1],[18,0,3,3],[22,0,6,1.6],[29,0,3,4],[0,3.2,2.4,4],[0,8,2.6,5],[0,14,5,3],[6,14.5,5,2.5],[12,15,7,2],[20,14,4,3],[25,13.8,7,3.2],[30,5,2,7]];
   blocks.forEach(([x,y,w,h],i)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p[3]}" stroke="${p[2]}" stroke-width=".1" opacity="${i%2?.6:.9}"/>`));
   path('M1 5H3.5V2.8H13V1.3H22V3H28.6V12.5H24.6V15H16',p[0],.32,'stroke-dasharray=".7 .45"');
   circle(3.5,5,.65,'none',`stroke="${p[0]}" stroke-width=".22"`);circle(16,15,.5,p[1]);
   path('M.8 10V12H2.8 M29.2 5H31.2V7',p[1],.3);break;
  }
  case 'night-escape':{
   const city=gradient('city',[p[3],bg],{x1:0,y1:0,x2:0,y2:6});
   add(`<path d="M0 0H32V5H29V2H27V4H24V1H22V3H19V5H16V2H13V4H10V1H7V3H4V5H1Z" fill="${city}"/>`);
   for(let i=0;i<18;i++)add(`<rect x="${n(i*1.8+.4)}" y="${n(.7+(i%3)*.65)}" width=".35" height=".55" fill="${i%4?p[0]:p[1]}" opacity=".65"/>`);
   add(`<path d="M-1 17L9 12H23L33 17Z" fill="${p[3]}"/><path d="M2 17L12 12 M30 17L20 12" stroke="${p[0]}" stroke-width=".15"/><path d="M16 17V15.5 M16 14.8V14 M16 13.5V13.1" stroke="${p[2]}" stroke-width=".35"/>`);
   path('M0 13C9 10 18 16 32 12',p[1],.3);path('M0 14C10 10 17 17 32 13',p[0],.15);break;
  }
  case 'pursuit-alert':{
   add(`<path d="M-1-1H12L8 2.2H-1Z M20 18L24 14.8H33V18Z" fill="${p[0]}"/>`);
   for(let i=0;i<8;i++)add(`<path d="M${i*1.5-1} 0l1-1H${i*1.5+.7}l-2.3 2.3H${i*1.5-1.5}Z M${21+i*1.5} 17l2-2H${24+i*1.5}l-2 2Z" fill="${bg}"/>`);
   path('M1 8V4H5 M27 4H31V8 M1 10V14H5 M27 14H31V10',p[1],.35);
   circle(29,2.6,1.3,'none',`stroke="${p[0]}" stroke-width=".2"`);path('M29 1.7V2.7L29.6 3.1',p[1],.2);
   for(let i=0;i<12;i++)add(`<rect x="${9.5+i*1.05}" y="15.4" width=".55" height="${i%3===0?.8:.4}" fill="${p[i%2]}"/>`);break;
  }
  case 'jungle-survival':{
   path('M-1 15C7 12 3 7 9 3S20 4 24 0 M17 18C21 12 28 15 33 8',p[0],.15,'stroke-dasharray=".6 .5"');
   for(const[x,y,rot]of[[1,1,-25],[6,0,20],[0,12,-20],[28,17,20],[32,3,155],[30,14,160]]){
    let leaves='';for(let j=0;j<5;j++){let a=j*.8;leaves+=`<path d="M0 ${a}Q-2 ${a+.3}-1.9 ${a+1.3}Q-.5 ${a+.7}0 ${a+.4} M0 ${a}Q2 ${a+.3}1.9 ${a+1.3}Q.5 ${a+.7}0 ${a+.4}"/>`;}
    add(`<g transform="translate(${x} ${y}) rotate(${rot})" fill="${p[2]}" stroke="${p[0]}" stroke-width=".07">${leaves}<path d="M0-.3V5" fill="none" stroke-width=".18"/></g>`);
   }
   add(`<path d="M24 .5L24.8 2 24 3.5 23.2 2Z" fill="${p[1]}"/>`);circle(9,3,.45,'none',`stroke="${p[1]}" stroke-width=".16"`);break;
  }
  case 'stealth-topography':{
   for(let i=0;i<6;i++){
    const r=1+i*.7;add(`<ellipse cx="1" cy="3" rx="${n(r*1.5)}" ry="${n(r)}" fill="none" stroke="${p[2]}" stroke-width=".12"/><ellipse cx="31" cy="14" rx="${n(r*1.6)}" ry="${n(r)}" fill="none" stroke="${p[2]}" stroke-width=".12"/>`);
   }
   for(let x=2;x<32;x+=4)for(let y=1;y<17;y+=4)star(x,y,.17,p[3]);
   add(`<path d="M-1 12L5 13 8 17H-1Z M23-1L27 3 33 5V-1Z" fill="${p[0]}" opacity=".18"/>`);
   path('M3 15L7 13 11 15 15 13',p[1],.25,'stroke-dasharray=".5 .5"');
   circle(27,2,1.1,'none',`stroke="${p[1]}" stroke-width=".17"`);path('M27 .5V3.5 M25.5 2H28.5',p[1],.12);break;
  }
  case 'ocean-depths':{
   add(`<rect width="32" height="17" fill="${gradient('sea',[p[3],bg,p[0]],{x1:0,y1:0,x2:0,y2:17})}"/>`);
   for(let i=0;i<5;i++)path(`M-2 ${n(i*.55+1)}Q4 ${n(i*.55-1)}10 ${n(i*.55+1)}T22 ${n(i*.55+1)}T34 ${n(i*.55+1)}`,p[1],.13,'opacity=".6"');
   for(const[x,h]of[[.7,7],[2,5],[3.3,3],[29,4],[30.3,6],[31.5,8]])path(`M${x} 18Q${x-1.8} ${17-h*.5} ${x+.4} ${17-h}`,p[2],.36);
   for(const[x,y,r]of[[3,5,.45],[1,7,.2],[29,4,.35],[30,9,.5],[28.5,11,.2],[5,15,.28]])circle(x,y,r,'none',`stroke="${p[1]}" stroke-width=".11" opacity=".8"`);
   path('M8 17Q15 12 24 17',p[0],1.3);break;
  }
  case 'koi-current':{
   const koi=(x,y,s,angle,light)=>add(`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"><path d="M0-2.6C1.5-2.1 1.3 1 0 2.4C-1.3 1-1.5-2.1 0-2.6Z" fill="${light?p[0]:p[2]}"/><path d="M0 1.7L1.1 3.3 0 2.9-1.1 3.3Z M.6-.3L1.6 .7.6.4 M-.6-.3L-1.6 .7-.6.4" fill="${p[1]}"/><path d="M-.8-1.6Q.5-2.2.9-.8L.2-.3-.6-.7Z M-.5.6Q.5.1.7.7L0 1.5Z" fill="${light?p[1]:p[0]}"/><circle cx="-.38" cy="-1.9" r=".1" fill="${bg}"/><circle cx=".38" cy="-1.9" r=".1" fill="${bg}"/></g>`);
   for(let i=0;i<3;i++){add(`<ellipse cx="2" cy="4" rx="${3+i*.7}" ry="${1.4+i*.6}" fill="none" stroke="${p[3]}" stroke-width=".12"/><ellipse cx="29" cy="13.5" rx="${3+i*.7}" ry="${1.4+i*.6}" fill="none" stroke="${p[3]}" stroke-width=".12"/>`);}
   koi(3.1,3.4,1.0,28,true);koi(28.7,13.8,1.1,210,false);
   path('M8 .5Q17 5 26 .5 M7 16Q15 12 23 16',p[3],.15);break;
  }
  case 'sakura-mist':{
   path('M-1 16L4 12 3 7 6 3 12-1 M4 12L9 11 12 14 M6 3L3 1 M24 18L28 13 28 8 33 5',p[2],.35);
   for(const[x,y,s]of[[3,7,1],[6,3,.8],[9,1,.95],[4,12,1],[9,11,.8],[28,13,1.1],[30,7,.9],[27,16,.8]]){
    let petals='';for(let j=0;j<5;j++)petals+=`<path d="M0 .1Q-.7-.3-.5-.9L0-.7 .5-.9Q.7-.3 0 .1Z" transform="rotate(${j*72})" fill="${j%2?p[0]:p[1]}"/>`;
    add(`<g transform="translate(${x} ${y}) scale(${s})">${petals}<circle r=".14" fill="${p[3]}"/></g>`);
   }
   for(const[x,y]of[[16,1.5],[23,2],[18,15],[1,2],[30,2]])add(`<ellipse cx="${x}" cy="${y}" rx=".32" ry=".16" transform="rotate(-35 ${x} ${y})" fill="${p[0]}"/>`);break;
  }
  case 'alpine-dawn':{
   add(`<rect width="32" height="17" fill="${gradient('dawn',[p[2],bg,p[3]],{x1:0,y1:0,x2:0,y2:17})}"/>`);
   circle(27,1.5,2.3,p[1]);
   add(`<path d="M-2 5L4 0 10 6 17 1 23 6 28 2 34 7V17H-2Z" fill="${p[3]}"/><path d="M1 2.5L4 0 7.2 3.2 4.9 2.4 3.6 3 2.9 2Z M14.8 2.6L17 1 19.8 3.5 17.5 2.7 16.3 3Z" fill="${p[0]}"/><path d="M-1 17V13L5 10 11 14 17 12 22 15 29 10 33 13V17Z" fill="${bg}"/>`);
   for(const[x,y,h]of[[1,13,3],[3,15,3],[29,14,4],[31,13,4]])add(`<path d="M${x} ${y-h}L${x+1} ${y-1.3}H${x+.4}L${x+1.3} ${y}H${x-1.3}L${x-.4} ${y-1.3}H${x-1}Z" fill="${p[3]}"/>`);break;
  }
  case 'desert-dunes':{
   add(`<rect width="32" height="17" fill="${gradient('sand-sky',[p[2],bg,p[3]],{x1:0,y1:0,x2:0,y2:17})}"/>`);
   circle(29.8,1.6,3.4,p[1]);
   const curves=[['M-1 17V9Q7 3 15 10T33 7V17Z',p[3]],['M-1 17V13Q9 8 17 12T33 11V17Z',p[0]],['M-1 17V15Q6 11 15 15T33 13V17Z',p[2]],['M-1 17V16Q10 14 20 17T33 15V18Z',p[1]]];curves.forEach(([d,col])=>add(`<path d="${d}" fill="${col}"/>`));
   path('M1 15Q8 12.5 15 15.5 M22 14.1Q28 15 32 13.8',p[1],.13);
   add(`<path d="M3 8V4.5Q3 3.8 3.5 4.5V6 M3.5 6H4.2V4.7 M3 6.5H2.3V5.3" fill="none" stroke="${bg}" stroke-width=".4" stroke-linecap="round"/>`);break;
  }
  case 'frost-crystal':{
   const crystal=(x,y,s)=>{
    let branches='';for(let i=0;i<6;i++)branches+=`<path d="M0 0V-2.8 M0-1.3L-.6-1.9 M0-1.3L.6-1.9 M0-2.1L-.4-2.5 M0-2.1L.4-2.5" transform="rotate(${i*60})"/>`;
    add(`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${p[0]}" stroke-width=".12" stroke-linecap="round">${branches}</g>`);
   };
   add(`<path d="M0 0H32V2L28 1 25 3 23 1 18 2 15 .5 10 2 7 1 3 3 0 2Z M0 17H32V15L29 16 26 14 22 16 18 15 13 16 9 14 5 16 0 15Z" fill="${p[2]}" opacity=".45"/>`);
   crystal(2,2,1.3);crystal(29.8,14.3,1.3);crystal(27.5,1.3,.6);crystal(7,15,.6);
   [[13,1],[19,15.5],[1,10],[31,8],[22,1.3]].forEach(([x,y])=>star(x,y,.35,p[1]));break;
  }
  case 'solar-flare':{
   const solar=gradient('solar',[p[1],p[0],p[2]],{x1:0,y1:0,x2:32,y2:17});
   circle(-1,17,7.5,p[0]);circle(33,-1,6,p[1]);
   for(let i=0;i<9;i++){
    const a=-1.4+i*.2,x=-1+Math.cos(a)*7.5,y=17+Math.sin(a)*7.5;
    path(`M${n(x)} ${n(y)}Q${n(x+3)} ${n(y-5)} ${n(x+5)} ${n(y-1)}`,solar,.17+(i%3)*.08);
   }
   path('M20-1C16 6 27 5 22-1 M25-1C20 8 34 11 30 2 M-1 8C8 5 12 16 5 14',solar,.55);
   for(let i=0;i<18;i++){let x=random()*32,y=i%2?15+random()*2:random()*2;circle(x,y,.08+random()*.12,p[i%3]);}break;
  }
  case 'retro-arcade':{
   const pixel=(x,y,cells,color,u=.45)=>cells.forEach(([a,b])=>add(`<rect x="${n(x+a*u)}" y="${n(y+b*u)}" width="${n(u)}" height="${n(u)}" fill="${color}"/>`));
   const diamond=[[2,0],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[4,2],[1,3],[2,3],[3,3],[2,4]];
   pixel(1,1,diamond,p[0]);pixel(28.7,13.6,diamond,p[1]);
   for(let i=0;i<8;i++){const x=8+i*2.5,y=i%2?.7:1.6;pixel(x,y,[[0,0],[1,0],[0,1]],p[i%3],.4);}
   path('M-1 14L6 10 11 14 18 10 25 14 33 9',p[2],.2);
   for(let x=-2;x<35;x+=3)path(`M16 9L${x} 17`,p[1],.12,'opacity=".6"');
   for(const y of[13,14.5,16])path(`M0 ${y}H32`,p[1],.12,'opacity=".6"');
   add(`<path d="M0 5H2V6H3V7H2V8H0Z M31 5H32V9H30V8H29V7H31Z" fill="${p[0]}"/>`);break;
  }
  default:return false;
 }
 return true;
}
module.exports={renderExtraStyle};
