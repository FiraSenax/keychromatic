import { t } from './i18n.js';
// Original cubic pen strokes for the KeyChromatic brush alphabet.
// A pair starts each stroke. The following triples of pairs are cubic segments.
// No operating-system font or network resource is involved.
const glyphs = {
a:[8,'0 10 1 8 3 4 5 5 2 3 -1 12 2 12 4 12 6 6 6 5 5 8 4 16 8 10'],
b:[8,'0 10 3 7 6 -2 3 -2 1 -2 0 8 1 12 4 5 6 3 6 7 6 10 4 13 2 12 4 9 6 12 8 10'],
c:[7,'0 10 1 7 3 4 5 5 6 6 4 8 4 6 4 4 1 6 1 10 1 14 5 13 7 10'],
d:[9,'0 10 1 8 3 4 5 5 2 3 -1 12 2 12 5 12 7 2 8 -2 7 0 3 17 9 10'],
e:[6,'0 10 3 9 6 6 4 5 2 4 -1 10 2 12 3 13 5 12 6 10'],
f:[6,'0 10 4 5 6 -2 4 -2 0 -2 0 19 2 17 6 15 3 11 2 10 4 12 5 11 6 10'],
g:[8,'0 10 1 8 3 4 5 5 2 3 -1 12 2 12 4 12 6 6 6 5 5 10 5 20 1 18 -1 17 6 13 8 10'],
h:[9,'0 10 3 6 5 -2 3 -2 0 -2 1 8 1 12 3 7 5 4 6 5 7 6 2 17 9 10'],
i:[4,'0 10 1 8 2 6 2 5 2 8 -1 16 4 10','2 1 2 1 2 1.4 2 1.6'],
j:[4,'0 10 1 8 2 7 2 5 2 12 1 20 -2 18 -3 16 2 13 4 10','2 1 2 1 2 1.4 2 1.6'],
k:[8,'0 10 3 6 5 -2 3 -2 0 -2 1 8 1 12','1 10 3 7 6 3 6 5 6 7 5 9 2 9 5 9 4 16 8 10'],
l:[5,'0 10 2 7 5 -2 3 -2 0 -2 -1 18 5 10'],
m:[13,'0 10 1 7 2 3 2 6 2 7 1 10 1 12 3 7 6 2 6 6 6 8 5 10 5 12 8 6 10 2 10 6 10 9 8 16 13 10'],
n:[9,'0 10 1 7 2 3 2 6 2 7 1 10 1 12 4 5 7 2 6 7 5 10 5 15 9 10'],
o:[8,'0 10 2 7 3 5 4 5 0 4 -1 14 3 12 6 11 6 4 4 5 3 7 5 12 8 10'],
p:[8,'0 10 1 7 2 5 2 5 2 8 1 15 0 17','2 10 4 4 6 4 6 6 7 10 4 13 2 12 4 11 6 12 8 10'],
q:[8,'0 10 2 7 3 4 5 5 1 3 -1 13 2 12 4 11 5 6 6 5 5 10 4 17 5 17 6 17 5 12 8 10'],
r:[7,'0 10 2 6 3 4 2 4 1 5 4 6 5 6 3 10 3 15 7 10'],
s:[7,'0 10 2 7 3 5 4 4 3 7 7 12 2 12 0 12 0 10 2 11 3 12 5 12 7 10'],
t:[5,'0 10 1 8 2 3 3 1 2 6 -1 17 5 10','-0.3 5 2 5 4 4 5 4'],
u:[9,'0 10 1 8 2 5 2 5 1 9 0 14 3 12 5 10 6 6 6 5 6 7 3 17 9 10'],
v:[8,'0 10 1 8 2 3 2 6 2 9 1 14 4 12 6 10 7 4 5 5 4 7 6 11 8 10'],
w:[12,'0 10 2 5 2 4 2 6 2 8 1 13 3 12 5 12 6 6 6 6 5 10 6 13 8 12 10 10 11 4 9 5 8 7 10 11 12 10'],
x:[8,'0 10 2 5 2 4 3 6 4 9 4 15 8 10','6 5 5 6 3 10 1 12'],
y:[8,'0 10 1 7 2 4 2 6 1 9 0 14 3 12 4 11 6 6 6 5 5 12 5 20 1 18 -1 16 5 14 8 10'],
z:[7,'0 10 3 6 1 5 5 5 5 6 3 9 1 11 7 9 6 17 2 18 -1 18 4 13 7 10'],
'ß':[9,'0 10 2 5 1 1 4 0 9 -2 6 5 4 6 6 8 9 11 5 12 3 13 3 10 4 11 6 12 8 11 9 10','2 3 2 5 1 11 0 13'],
A:[12,'-2 12 1 12 4 2 9 -1 8 3 5 18 12 10','0 9 3 8 6 7 9 7'],
B:[11,'-2 4 -1 0 7 -3 8 0 10 3 7 6 4 6 12 4 11 12 4 12 1 11 9 13 11 10','4 1 3 4 2 9 1 12'],
C:[11,'8 3 11 -2 6 -3 3 0 -1 4 -1 12 4 13 7 14 10 10 11 8'],
D:[12,'-2 4 0 -2 11 -4 10 3 11 10 6 15 2 12 1 11 8 14 12 10','4 1 3 4 2 10 1 12'],
E:[10,'7 2 10 -3 2 -2 2 2 2 5 6 5 5 5 -2 6 -1 13 4 13 6 13 9 12 10 10'],
F:[10,'-2 3 0 -1 6 1 10 -1','5 1 4 4 4 14 0 13','1 7 3 6 6 6 8 5'],
G:[12,'8 3 11 -2 5 -2 2 2 -3 10 3 16 8 7 9 6 6 18 2 17 -1 15 9 12 12 10'],
H:[13,'-2 3 1 -1 4 -2 3 2 3 6 2 11 1 13','10 -1 8 4 6 17 13 10','0 8 3 6 7 6 10 5'],
I:[7,'-1 2 1 1 4 0 6 -1','4 0 4 3 3 10 1 12','-1 13 1 11 5 12 7 10'],
J:[9,'0 3 1 0 6 0 8 -1','6 0 6 6 6 16 1 15 -3 13 -1 11 1 10'],
K:[13,'-2 3 1 -1 4 -2 3 2 3 6 2 11 1 13','10 -1 7 2 5 6 3 7 6 5 8 18 13 10'],
L:[10,'0 9 7 4 8 -3 5 -1 2 0 4 11 0 13 -2 12 1 11 3 12 6 13 8 14 10 10'],
M:[16,'-3 2 -1 0 3 -3 3 0 3 4 1 10 1 12 4 6 8 -3 8 0 8 4 6 10 6 11 9 5 14 -3 13 0 12 4 9 18 16 13'],
N:[13,'-2 4 0 0 3 -2 3 0 3 3 0 15 -1 12','3 0 6 3 5 9 8 12 9 9 10 0 13 -1'],
O:[13,'7 -1 -1 -1 -3 15 5 13 12 12 12 -2 7 -1 4 0 9 13 13 10'],
P:[11,'-2 4 0 -1 8 -3 9 1 10 4 6 9 3 7','4 1 4 6 2 11 1 13'],
Q:[13,'7 -1 -1 -1 -3 14 5 12 12 11 11 -2 7 -1','3 10 6 7 9 17 14 13'],
R:[12,'-2 4 0 -1 8 -3 9 0 10 4 6 6 3 7 7 6 7 17 12 11','4 1 3 6 1 11 1 13'],
S:[11,'8 2 11 -2 3 -3 2 1 1 4 11 7 7 11 3 15 -3 12 1 9'],
T:[10,'-2 3 0 -2 7 1 11 -1','5 1 4 4 2 16 7 12'],
U:[13,'-2 2 0 -1 3 -2 3 1 2 6 -1 16 5 12 8 9 9 2 10 -1 9 7 7 17 13 10'],
V:[12,'-2 2 1 -1 2 -1 2 2 2 7 1 10 4 13 7 10 12 1 10 -1'],
W:[17,'-2 2 1 -1 2 -1 2 2 2 6 1 11 3 13 5 12 7 7 8 3 8 7 8 15 11 12 14 9 16 2 14 -1'],
X:[12,'-2 2 2 -1 3 -2 4 2 6 6 6 16 12 11','10 -1 8 2 4 9 0 13'],
Y:[12,'-2 2 0 -2 3 -2 2 2 0 11 5 10 9 0 8 7 6 20 1 17 -1 15 9 12 12 10'],
Z:[12,'0 3 1 -1 5 1 10 0 9 3 3 8 0 13 4 10 8 15 12 10'],
'0':[8,'5 2 -1 2 -1 15 4 12 7 10 8 1 5 2'],
'1':[6,'0 5 2 4 3 3 4 2 3 5 2 10 2 12'],
'2':[8,'0 5 2 0 7 1 6 5 6 8 2 10 0 12 2 11 5 13 7 11'],
'3':[8,'0 4 3 0 7 2 5 5 4 6 2 7 2 7 9 5 6 15 0 11'],
'4':[8,'4 2 3 4 1 7 0 9 3 9 5 9 7 8','6 4 5 7 5 10 4 12'],
'5':[8,'7 2 5 2 3 2 2 2 2 4 1 6 1 7 9 4 5 15 0 11'],
'6':[8,'6 2 2 1 -2 15 3 12 7 12 7 5 2 7'],
'7':[8,'0 3 2 2 5 3 7 2 4 6 3 10 2 12'],
'8':[8,'4 7 -1 4 4 0 6 2 9 5 -2 9 1 12 4 15 8 10 4 7'],
'9':[8,'6 5 7 0 0 2 1 6 2 10 6 7 6 4 6 9 2 14 0 12'],
'#':[10,'3 4 3 6 2 9 2 11','7 4 7 6 6 9 6 11','0 7 2 7 6 6 9 6','0 10 3 10 7 9 9 9'],
'-':[6,'1 8 2 8 3 8 4 8'],'.':[4,'1 11 1 11 1 11.4 1 11.5'],
"'":[3,'1 1 2 2 1 3 0 4'], ' ':[4],
};
// Joined Latin digraphs. Preserve the original label in the outline metadata.
for(const [letter,a,b] of [['œ','o','e'],['Œ','O','E'],['æ','a','e'],['Æ','A','E']]){
  const offset=glyphs[a][0]-1.4;
  const shifted=glyphs[b].slice(1).map(stroke=>stroke.split(' ').map((v,i)=>i%2?Number(v):Number(v)+offset).join(' '));
  glyphs[letter]=[offset+glyphs[b][0],...glyphs[a].slice(1),...shifted];
}
glyphs['’'] = glyphs["'"];
const accents = {
 '\u0308':['-2 0 -2 0 -2 .3 -2 .5','1.4 0 1.4 0 1.4 .3 1.4 .5'],
 '\u0301':['-1 1 0 0 1 -1 2 -2'],
 '\u0300':['1 1 0 0 -1 -1 -2 -2'],
 '\u0302':['-2 1 -1 0 0 -1 0 -1 1 -1 1 0 2 1'],
 '\u0303':['-2 0 0 -2 1 2 3 0'],
 '\u030c':['-2 -1 -1 0 0 1 0 1 1 0 2 0 2 -1'],
 '\u030a':['0 -2 -2 -2 -2 1 0 1 2 1 2 -2 0 -2'],
 '\u0327':['0 1 2 2 1 3 -1 4'],
};
const P = Math.PI;
function pressurePolygon(data, dx, dy, thin) {
  const nums = data.split(' ').map(Number);
  const pts = [];
  const put = (x,y) => {
    x += dx + (12-y-dy)*.23; y += dy;
    const prev = pts.at(-1);
    if (!prev || Math.hypot(x-prev.x,y-prev.y) > .015) pts.push({x,y});
  };
  let [x,y] = nums; put(x,y);
  for (let j=2;j<nums.length;j+=6) {
    const [a,b,c,d,e,f] = nums.slice(j,j+6);
    for (let k=1;k<=18;k++) {
      const t=k/18,u=1-t;
      put(u**3*x+3*u*u*t*a+3*u*t*t*c+t**3*e,u**3*y+3*u*u*t*b+3*u*t*t*d+t**3*f);
    }
    x=e; y=f;
  }
  for (let j=0;j<pts.length;j++) {
    const a=pts[Math.max(j-1,0)], b=pts[Math.min(j+1,pts.length-1)], t=pts[j];
    t.angle=Math.atan2(b.y-a.y,b.x-a.x);
    t.r=(thin ? .44 : .54)+(thin ? .35 : .67)*Math.max(0,Math.sin(t.angle));
  }
  const out=[],offset=(p,angle)=>out.push([p.x+p.r*Math.cos(p.angle+angle),p.y+p.r*Math.sin(p.angle+angle)]);
  for(const p of pts) offset(p,-P/2);
  for(let k=1;k<=8;k++) offset(pts.at(-1),-P/2+P*k/8);
  for(let k=pts.length-2;k>=0;k--) offset(pts[k],P/2);
  for(let k=1;k<=8;k++) offset(pts[0],P/2+P*k/8);
  return out;
}
export function brushOutline(text) {
  if (!text || Array.from(text).length>120) return null;
  let x=0;
  const shapes=[];
  const groups=text.normalize('NFD').match(/[^\p{M}]\p{M}*/gu)||[];
  if (groups.join('')!==text.normalize('NFD')) return null;
  for(const group of groups) {
    const [key,...marks]=Array.from(group);
    if (!Object.hasOwn(glyphs,key) || marks.length>1 || (marks.length && !accents[marks[0]])) return null;
    const [advance,...paths]=glyphs[key];
    if (key==='i' && marks.length) paths.pop();
    for(const data of paths) shapes.push(pressurePolygon(data,x,0,key==='#'));
    for(const mark of marks) {
      const y=mark==='\u0327'?12:/[A-Zbdfhklt]/.test(key)?-5:1;
      for (const data of accents[mark]) shapes.push(pressurePolygon(data,x+advance*.5,y,true));
    }
    x+=advance;
  }
  if(!shapes.length)return null;
  let xmin=Infinity, xmax=-Infinity, ymin=Infinity,ymax=-Infinity;
  for(const shape of shapes)for(const [x,y]of shape){
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
  }
  const fixed=v=>Math.round(v*1000)/1000;
  const path=shapes.map(poly=>'M'+poly.map(([x,y])=>fixed(x-xmin)+','+fixed(y-ymin)).join(' ')+'Z').join('');
  return {text,width:xmax-xmin,height:ymax-ymin,path,fontFamily:'Atelier Pinsel',shaping:'original-brush'};
}

// Find opaque lettering and crop transparent margins before fitting the label.
// Called with unpacked RGBA on both platforms. Color is supplied by the renderer.
export function alphaBounds(data,width,height) {
  if(width*height>6000000 || data.length!==width*height*4) throw new Error(t('Ungültige Größe des Schriftzugs.'));
  let x0=width,y0=height,x1=-1,y1=-1,clear=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const a=data[4*(y*width+x)+3];
    if(a<16)clear++;
    if(a<128)continue;
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  if(clear<width*height*.03 || x1<=x0 || y1<=y0)throw new Error(t('Der Schriftzug braucht sichtbare Buchstaben auf transparentem Grund.'));
  return {left:x0,top:y0,width:x1-x0+1,height:y1-y0+1};
}

export function brushSupports(text) {
  const str=text.normalize('NFD'), groups=str.match(/[^\p{M}]\p{M}*/gu)||[];
  return groups.join('')===str && groups.every(group=>{
    const [key,...marks]=Array.from(group);
    return Object.hasOwn(glyphs,key) && marks.length<=1 && (!marks.length||!!accents[marks[0]]);
  });
}
