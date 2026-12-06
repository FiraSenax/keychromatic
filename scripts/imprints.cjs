// Hand-drawn miniature silhouettes. The primary emblem occupies 8 x 4.8 mm
// above the ring in both profiles. Fillets avoid the rear writing area.
'use strict';
const p=d=>'<path fill-rule="evenodd" d="'+d+'"/>';
const c=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const line=(d,w=.42)=>'<path d="'+d+'" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
const ring=(x,y,r,w=.43)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="currentColor" stroke-width="'+w+'"/>';
const tr=(x,y,k,s,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+s+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const bat=p('M-4 -2 Q-2.5 -1.8 -0.52 0 L-.57 -1.5 0 -.96 .57 -1.5 .52 0 Q2.5 -1.8 4 -2 Q2.9 -.72 2.86 .65 Q1.65 .06 1.24 1.33 Q.45 .87 0 2.3 Q-.45 .87 -1.24 1.33 Q-1.65 .06 -2.86 .65 Q-2.9 -.72 -4 -2Z');
const drop=p('M0 -2.3 C-.43 -.87 -1.52 .35 -1.26 1.23 C-.92 2.66 1.19 2.65 1.32 1.22 C1.5 .24 .48 -.93 0 -2.3Z');
const moon=p('M.9 -2.13 A2.3 2.3 0 1 0 2.24 .91 A2.19 2.19 0 0 1 .9 -2.13Z');
const fang=p('M-3.7 -1.28 Q-1.52 -2.05 -.09 -1.55 Q1.48 -2.14 3.66 -1.27 L2.89 -.49 1.94 2.35 1.57 -.4 Q0 .15 -1.57 -.4 L-1.94 2.35 -2.84 -.53Z');
const raven=p('M-3.62 2.29 Q-2.12 1.34 -1.65 -.51 Q-1.1 -2.89 1.39 -1.72 Q3.37 -1.64 3.85 -.26 Q2.3 -.8 1.15 -.42 L2.63 -.18 1.13 .04 .36 1.47 .23 .81 -.94 2.2 -.66 1.17 -2.2 2.24 -1.75 1.25Z M.49 -1.12a.26 .26 0 1 0 .52 0a.26 .26 0 1 0 -.52 0Z');
const skull=p('M-2.29 -.28 C-2.81 -3.2 2.82 -3.2 2.26 -.27 L1.92 1.06 1.16 1.18 1.06 2.19 .52 2.27 .52 1.55 .22 1.55 .21 2.29 -.19 2.29 -.22 1.55 -.51 1.55 -.52 2.27 -1.06 2.19 -1.16 1.18 -1.93 1.06Z M-1.63 -.58 Q-.98 -.61 -.31 -.16 Q-.4 .6 -1.28 .48Z M1.63 -.58 Q.98 -.61 .31 -.16 Q.4 .6 1.28 .48Z M0 .18 l-.3 .84 h.6Z');
const thorn=p('M-3.93 1.97 L-2.41 .7 -2.67 -1.54 -1.4 .08 .14 -.53 1.05 -2.23 1.1 -.84 3.89 -1.51 1.12 -.06 1.53 1.51 .08 .34Z');
const moth=p('M0 -.31 Q-1.27 -1.58 -3.89 -1.71 Q-3.14 .81 -1.56 .55 Q-2.48 2.95 -.35 1.32 L0 2.05 .35 1.32 Q2.48 2.95 1.56 .55 Q3.14 .81 3.89 -1.71 Q1.27 -1.58 0 -.31Z M-2.75 -.92 l1.5 .89 -1.05 -.16Z M2.75 -.92 l-1.5 .89 1.05 -.16Z')+line('M0 0 L-.54 -1.48 M0 0 L.54 -1.48',.3);
const eye=p('M-3.9 0 Q0 -3.7 3.9 0 Q0 3.7 -3.9 0Z M-2.8 0 Q0 -2.49 2.8 0 Q0 2.49 -2.8 0Z')+p('M0 -1.3 Q1.28 0 0 1.35 Q-1.28 0 0 -1.3Z');
const chain=repeat(2,i=>tr(i*2.7-1.4,0,1,'<rect x="-1.9" y="-.86" width="3.8" height="1.72" rx=".85" fill="none" stroke="currentColor" stroke-width=".7"/>',-28));
const bolt=p('M.07 -2.35 L-2.18 .52 -.38 .34 -1.33 2.31 2.77 -.64 .74 -.46 2.16 -2.35Z');
const fire=p('M-1.75 2.18 Q-3.42 .93 -2.1 -1.06 Q-2.09 -.15 -1.32 .15 Q-1.33 -1.07 .26 -2.36 Q-.12 -1.17 1.12 .15 Q1.95 -.44 1.6 -1.27 Q3.19 .11 1.87 2.18 H.67 Q1.21 1.3 .02 .29 Q-1.19 1.33 -.75 2.18Z');
const pulse=repeat(13,i=>{let r=[.25,.57,1.16,.87,1.55,2.1,1.54,.72,1.2,.78,1.57,.7,.25][i];return line('M'+((i-6)*.63)+' '+-r+'v'+2*r,.4)});
const drum=ring(-1.2,.52,1.39)+ring(1.68,.52,1.18)+line('M-3.7 -1.93l2.32 .72 M3.68 -1.87l-2.18 .5 M-2.65 -1.49v2.98 M2.84 -1.56v2.77');
const vinyl=ring(0,0,1.83,.68)+ring(0,0,.92,.64)+c(0,0,.22);
const bloom=repeat(7,i=>tr(0,0,1,p('M-.12 -.57 C-1.25 -2.7 .94 -2.89 .14 -.57Z'),i*360/7))+c(0,0,.4);
const stem=line('M-3.76 1.56 L3.3 -1.24',.34)+repeat(4,i=>tr(-2.56+1.37*i,1.06-.54*i,1,p('M0 0 q-1.14 -.92 -.67 -1.75 Q.12 -1.3 0 0Z M.32 .04 q1.28 -.1 1.68 .67 Q.89 1.14 .32 .04Z')));
const lotus=p('M0 .6 Q-1.65 -.77 0 -2.34 Q1.65 -.77 0 .6Z M-.26 1.23 Q-2.87 1.29 -2.95 -1.6 Q-.83 -.9 -.26 1.23Z M.26 1.23 Q2.87 1.29 2.95 -1.6 Q.83 -.9 .26 1.23Z')+line('M-2.9 1.99H2.9',.36);
const mountain=p('M-4 1.96 L-.93 -2.32 .44 -.66 1.48 -1.6 4 1.96Z M-1.04 -1.45 L-2.42 .72 -.92 -.27 -.5 .03Z M1.44 -.71 l-.75 1.16 .99 -.45Z');
const wave=p('M-3.95 1.26 C-.6 1.17 -1.25 -2.78 1.67 -2.03 Q3.46 -1.31 1.95 -.57 Q.84 -1.22 .76 .15 Q1.08 1.72 3.95 1.14 Q-.18 3 -3.95 1.26Z');
const planet=ring(0,0,1.69,.53)+tr(0,0,1,'<ellipse rx="3.77" ry=".63" stroke="currentColor" stroke-width=".42" fill="none"/>',-21);
const forest=repeat(3,i=>tr((i-1)*2.56,.02,i===1?1:.69,p('M0 -2.28l1.21 2H.69l1.06 1.7H.28v.9h-.56v-.9h-1.47l1.06 -1.7h-.52Z')));
const fox=p('M-2.61 -2.28 L-.81 -.95 H.81 L2.61 -2.28 2.04 .24 0 2.25 -2.04 .24Z M-1.64 -.13 l1.02 .76 -.41 -.78Z M1.64 -.13 l-1.02 .76 .41 -.78Z');
const fish=p('M-3.82 -1.47 L-1.72 -.38 Q.29 -2.63 3.72 -.05 Q1.85 2.72 -1.68 .43 L-3.82 1.52 -3.31 0Z M2 -.32 a.24 .24 0 1 0 .48 0 a.24 .24 0 1 0 -.48 0Z');
const fan=repeat(9,i=>tr(0,1.8,1,line('M0 -.84V-3.71',.37),i*19-76));
const crystal=line('M0 2.1L-3.48 -.72l1.36 -1.09h4.24L3.48 -.72Z M-3.36 -.68H3.31 M0 1.97L-1.26 -.7l1.1 -1.09 M0 1.97L1.26 -.7 0 -1.79',.33);
const arc=repeat(4,i=>line('M'+(-.53-i*.89)+' 1.56a'+(.53+i*.89)+' '+(.53+i*.89)+' 0 0 1 '+(1.06+i*1.78)+' 0'));
// Second set of individually drawn emblems. Keep the recognisable feature
// inside the same space above the ring as the first edition.
const hibiscus=repeat(5,i=>tr(0,0,1,p('M0 -.22 C-1.28 -1.06 -1.02 -2.42 -.25 -2.04 C.6 -2.72 1.12 -1.59 .15 -.4Z'),i*72))+line('M.19 -.04 Q1.7 -.31 2.86 -1.15',.34)+c(3,-1.31,.36)+c(2.51,-1.68,.23)+c(3.35,-.81,.24);
const rose=p('M-2.31 -.44 L-1.52 -1.79 -.35 -1.67 .37 -2.16 1.83 -1.63 1.97 -.73 2.47 -.36 1.9 1.41 .42 2.14 -1.17 1.85 -2.16 .77Z M-1.59 -.59 L-.63 -1.2 .76 -1.12 1.45 -.18 .6 .93 -.68 .75 -.92 -.26 -.25 -.69 .46 -.42 .13 .01 -.36 -.03 -.17 .39 .51 .37 .85 -.24 .53 -.62 -.53 -.86 -1.13 -.39 -1.09 .64Z')+p('M-2.16 .85l-1.7 -.82q.3 1.42 1.98 1.62Z M1.98 .92l1.76 -1.16q-.11 1.71 -2.12 1.93Z');
const plume=tr(.3,-.22,1,p('M-1.92 1.08 Q-2.24 -.8 -.49 -1.73 Q1.46 -2.24 3.57 -1.92 Q3.01 .01 .85 1.03 Q-.88 1.71 -1.92 1.08Z M-.89 .38 Q-.99 -.64 1.71 -1.16 Q1.03 .63 -.89 .38Z')+c(.1,-.17,.28))+line('M-3.51 2.04L-.98 .45',.32);
const jelly=p('M-2.63 .03 Q-2.16 -2.64 .08 -2.16 Q1.94 -2.35 2.63 .03 Q1.57 .36 .88 .01 Q0 .53 -.64 .06 Q-1.43 .39 -2.63 .03Z M-1.8 -.52 Q-1.47 -1.69 -.73 -1.59 Q-1.3 -1.19 -1.4 -.51Z')+line('M-1.5 .42q.28 .62 -.58 1.37 M-.56 .42q-.51 1.3 .32 1.76 M.49 .48q.83 .61 .3 1.51 M1.45 .39q-.1 .86 .98 1.27',.4);
const hum=p('M-2.97 2.24 L-1.02 .58 Q-1.9 -.14 -3.47 -2.2 Q-1.02 -1.77 .27 -.22 Q.52 -1.6 1.79 -.74 L3.86 -.46 1.78 -.32 Q1.11 .02 .67 .82 Q-.25 1.73 -1.04 1.36Z M1.06 -.67 a.19 .19 0 1 0 .38 0 a.19 .19 0 1 0 -.38 0Z');
const coral=line('M0 2.06V-1.94 M-.13 1.41Q-2.11 1.21 -2.04 -1.31 M-2.01 .16Q-3.23 .09 -3.34 -.76 M-1.98 -.33l.87 -.72 M.08 .58Q2.09 .16 2.51 -1.62 M1.49 .05l-.24 -1.49 M2.05 -.31q1.19 .1 1.56 -.57 M.11 1.53Q2.3 1.79 3.14 .82',.48);
const guitar=tr(0,0,1,p('M-2.34 -1.13Q-1.65 -1.31 -.63 -1.15 Q-1.18 -.55 -.66 -.25L2.46 -.26l.38 -.25 .9 .2 -.09 .49 -.89 .14 -.26 -.18 -3.11 .14Q-.92 .87 -.45 1.21L-1.81 .91Q-3.61 2.04 -3.63 .25Q-3.65 -.72 -2.34 -1.13Z M-2.32 -.25l.3 -.04 .03 .86 -.35 .06Z'),-20);
const city=p('M-3.78 1.99V-.32h1.36v.71h.62V-1.37l1.24 -.76v2.6H0v-1.61h1.34v1.98h.49V-.57h1.63v2.56Z M-1.37 -.51h.38v.46h-.38Z M.43 -.54h.41v.43H.43Z M2.26 .32h.65v.35h-.65Z');
const coupe=p('M-3.63 .94l-.22 -1.06 1.7 -.22 1.58 -1.24h1.72l1.11 1.18 1.28 .27 .31 1.05h-.63a.97 .97 0 0 0 -1.93 0h-2.45a.97 .97 0 0 0 -1.94 0Z M-1.13 -.46l.83 -.73H.89l.59 .73Z')+c(-2.16,1,.64)+c(2.25,1,.64);
const drape=repeat(3,i=>tr(0,-1.26+i*1.25,1,p('M-3.67 .51C-.79 1.19 -1.51 -1.74 3.61 -.43C.03 -1.08 -.06 2.03 -3.67 .51Z')));
const lace=repeat(3,i=>tr(i*2.51-2.53,0,i===1?1:.72,p('M0 -1.81q.57 .87 1.42 1.81Q.6 .72 0 1.77q-.49 -.8 -1.46 -1.77Z M0 -.71l.52 .71 -.52 .67 -.51 -.67Z')))+c(-1.56,-1.59,.24)+c(1.48,1.65,.24);
const pumpkin=p('M0 -1.04 C-3.91 -2.58 -3.35 2.69 -.61 2.01 Q0 2.36 .54 2 C3.31 2.61 3.74 -2.53 .22 -1.09Z M-1.69 -.51l1.13 .51 -1.1 .28Z M1.63 -.52l-1.18 .51 1.13 .26Z M-1.66 .67l.98 .27 .35 -.26 .41 .41 1.37 -.45 Q0 2.18 -1.66 .67Z')+line('M-.04 -1.44q-.06 -.56 .61 -.73');
const spirit=p('M-3.09 1.93Q-1.94 .89 -1.75 -.53Q-1.67 -2.36 .36 -2.14Q2.31 -2.09 2.34 -.4V1.94l-1.07 -.59 -1.02 .8 -.93 -.64Z M-.54 -.56a.35 .46 0 1 0 .7 0a.35 .46 0 1 0 -.7 0Z M.83 -.61a.35 .46 0 1 0 .7 0a.35 .46 0 1 0 -.7 0Z');
const wyrm=p('M-3.65 2.18l1.19 -1.34 -1.03 .21 1.24 -1.13 -1.06 -.27 1.72 -.59 -.9 -1.2 2.06 .79 .66 -.67 1.21 1.34 2.32 .57 -.34 1.08 -1.25 -.37 -.31 .55 -.86 -.74 -1.72 .26 -.59 1.49Z M-.27 -.74l.85 .37 -.66 .27Z');
const trace=line('M-3.37 1.71l1.54 -1.59h2.67l1.3 -1.2 M-3.22 -.02l1.21 -1.2h.95 M-.75 1.51h2.04l1.18 -1.11',.46)+ring(2.55,-1.39,.52,.38)+ring(3.03,.08,.53,.38)+c(-.67,-1.19,.4);
const dawn=p('M-1.49 .63a1.5 1.5 0 0 1 3 0Z')+repeat(7,i=>tr(0,.61,1,line('M0 -2v-.63',.35),i*27-81))+line('M-3.37 1.02H3.37 M-1.26 1.82h2.55');
const catalog=[
 ['flug','Nachtschwarm',bat,'Vampir & Goth','swarm'],['fang','Fangpaar',fang,'Vampir & Goth','drip'],['rabe','Kolk',raven,'Vampir & Goth','thorn'],['mond','Sichelmond',moon,'Vampir & Goth','sky'],['tropfen','Roter Tropfen',drop,'Vampir & Goth','drip'],['dorn','Dornranke',thorn,'Vampir & Goth','thorn'],['falter','Nachtfalter',moth,'Vampir & Goth','sky'],['auge','Katzenblick',eye,'Vampir & Goth','deco'],
 ['schadel','Totenkopf',skull,'Metal','thorn'],['kette','Kettenzug',chain,'Metal','chain'],['blitz','Hochspannung',bolt,'Metal','speed'],['flamme','Glut',fire,'Metal','fire'],['puls','Verzerrung',pulse,'Metal','beat'],['drums','Bassdrums',drum,'Metal','beat'],['vinyl','Rillen',vinyl,'Nachtleben','deco'],
 ['blute','Marguerite',bloom,'Florales','leaf'],['stiel','Olivenzweig',stem,'Florales','leaf'],['lotus','Lotussiegel',lotus,'Florales','deco'],['grat','Felsgrat',mountain,'Fernweh','ridge'],['welle','Wellenkamm',wave,'Fernweh','tide'],['planet','Saturn',planet,'Kosmos','sky'],['wald','Tannenhain',forest,'Fernweh','ridge'],['fuchs','Rotfuchs',fox,'Fauna','ridge'],['fisch','Silberfisch',fish,'Fauna','tide'],['facher','Fächer',fan,'Grafik','deco'],['kristall','Facetten',crystal,'Grafik','deco'],['bogen','Torbogen',arc,'Grafik','tide'],
 ['hibiskus','Hibiskussiegel',hibiscus,'Florales','leaf'],['rose','Samtrose',rose,'Vampir & Goth','thorn'],['feder','Pfauenfeder',plume,'Fauna','deco'],['qualle','Schirmqualle',jelly,'Fauna','tide'],['kolibri','Kolibriflug',hum,'Fauna','leaf'],['koralle','Korallenzweig',coral,'Fauna','tide'],['gitarre','Stahlsaiten',guitar,'Metal','beat'],['stadt','Stadtsilhouette',city,'Nachtleben','speed'],['coupe','Nachtfahrt',coupe,'Nachtleben','speed'],['seide','Seidenfalten',drape,'Materialien','tide'],['spitze','Klöppelspitze',lace,'Vampir & Goth','deco'],['kuerbis','Kürbisgrinsen',pumpkin,'Halloween','thorn'],['geist','Spuk',spirit,'Halloween','sky'],['drache','Lindwurm',wyrm,'Fantasy','ridge'],['leitung','Leiterbahn',trace,'Digital','speed'],['sonne','Taganbruch',dawn,'Fernweh','ridge'],
 ['pur','Nur Schrift','','Grafik','none']
];
function border(kind){
 switch(kind){
  case 'swarm':return [[10,1,.41,-14],[14.5,2.6,.32,23],[27,14.8,.83,-9],[21.4,15.8,.4,-13],[31,12.4,.28,31],[3.7,14.3,.7,6]].map(([x,y,k,a])=>tr(x,y,k,bat,a)).join('');
  case 'drip':return p('M18 0 H32 V2.4 Q31.57 3.21 31.43 2.38 V1.33 Q31 .65 30.36 1.39 V3.67 Q30 4.56 29.48 3.62 L29.41 1.42 Q28.57 .63 27.93 1.23 V2.24 Q27.55 2.94 27.24 2.25 V1.17 Q26.58 .6 25.98 1.16 V3.21 Q25.59 3.84 25.31 3.17 V1.23 L24.3 .8Z')+tr(4.1,14.2,.79,drop)+tr(6.4,15.2,.39,drop)+line('M15 15.45h13',.29);
  case 'thorn':return [[9.7,1.15,.59,19],[29.3,2,.6,25],[3.6,14.3,.82,13],[9,14.8,.74,34],[24.4,15.75,.79,14],[29.4,14.92,.8,-4]].map(([x,y,k,a])=>tr(x,y,k,thorn,a)).join('');
  case 'chain':return repeat(4,i=>tr(14+i*5.2,1.3,.96,chain,20))+repeat(3,i=>tr(2+i*5,15.6,.94,chain,22));
  case 'sky':return tr(28,2,.61,moon)+[[12,1],[10,3],[15,2],[24,3],[30,4],[2,14],[6,15.5],[16,14],[29,15],[21,16]].map(([x,y],i)=>c(x,y,i%3 ? .22 : .34)).join('')+line('M23 15.6l3 -.6',.31);
  case 'speed':return repeat(7,i=>p('M'+(21+i*1.85)+' 0h.9l-3 3h-.9Z M'+(2+i*1.85)+' 14h.9l-3 3h-.9Z'));
  case 'fire':return repeat(8,i=>tr(1+i*4.29,16.44,i%2 ? .61 : .93,fire,13));
  case 'beat':return repeat(5,i=>tr(12+i*4.9,1.48,.61,pulse))+repeat(3,i=>tr(3+i*4.9,15.33,.65,pulse));
  case 'leaf':return [[28,2,1.24,14],[21,1.11,.81,22],[3,14.39,1.17,39],[10,15.9,.89,22],[30,15,.85,-19]].map(([x,y,k,a])=>tr(x,y,k,stem,a)).join('');
  case 'ridge':return p('M0 17v-1.1l3.2 -2.27 1.64 1.29 2.71 -1.81 3.73 2.91 4.65 -1.12 5.38 1.48 5.09 -2.5 1.47 .69 4.13 -2.31V17Z')+c(29.6,2.47,1.03);
  case 'tide':return repeat(3,i=>line('M-1 '+(14+i*.96)+'q3 -1.56 7 0t8 1t9 -.3t10 -.8',.32));
  case 'deco':return line('M11 1.15H30.78V4.3 M17 1.93H29.94V3.1 M1.17 12.61v3.15h19.64 M2 13.82v1.12h12.69',.28)+tr(29,15,.52,fan);
  default:return '';
 }
}
function imprint(id,laser){
 const [, ,symbol,category,kind]=catalog.find(([key])=>key===id);
 const bg=laser?'#ffffff':'#211825', color=laser?'#000000':({'Metal':'#f8b79c','Vampir & Goth':'#ff8389','Florales':'#eedc98','Fernweh':'#98e2cf'}[category]||'#bea4eb');
 return '<rect width="32" height="17" fill="'+bg+'"/><g color="'+color+'" fill="'+color+'">'+tr(4.28,2.7,.96,symbol)+border(kind)+'</g>';
}
const emblem=id=>catalog.find(item=>item[0]===id)?.[2] || "";
module.exports={catalog,imprint,emblem};
