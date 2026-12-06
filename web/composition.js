// Each row starts with the engraving. The first colour design is its default counterpart.
const families = [
  'hibiskus atelier-hibiskus neon-bloom','fang atelier-biss atelier-graefin',
  'schadel atelier-chrom heavy-metal','flug atelier-nachtflug atelier-fledermaus',
  'vinyl atelier-vinyl','welle atelier-meer ocean-depths','feder atelier-pfau','rose atelier-samt',
  'puls atelier-buehne rave-pulse acid-wave midnight-equalizer','kette atelier-kette industrial-steel',
  'grat atelier-berge alpine-dawn','blute atelier-mohn atelier-iris atelier-pfingstrose atelier-magnolie atelier-dahlie atelier-orchidee pixel-garden sakura-mist',
  'lotus atelier-lotus','falter atelier-falter','fisch atelier-karpfen koi-current','qualle atelier-quallen',
  'kolibri atelier-kolibri','fuchs atelier-fuchs','sonne atelier-duene desert-dunes sunset-bands solar-flare',
  'stiel atelier-tang botanical-ink jungle-survival','stadt atelier-regen atelier-beton urban-hunt',
  'kristall atelier-opal atelier-achat prism-fragments stone-veins frost-crystal',
  'seide atelier-seide atelier-marmor liquid-color aurora-flow color-ribbons','koralle atelier-koralle',
  'gitarre atelier-verstarker','planet atelier-orbit atelier-nebula cosmic-orbit celestial-quest',
  'coupe atelier-rennbahn night-escape','facher atelier-faltschicht paper-layers geometric-pop',
  'rabe atelier-rabe','spitze atelier-spitze','tropfen atelier-karmin','flamme atelier-kessel molten-forge',
  'drums atelier-schall','kuerbis pumpkin-patch','geist ghost-parade halloween-haunt','drache dragon-scale epic-realm',
  'wald enchanted-forest','leitung cyber-circuit digital-rain glitch-signal signal-paths terminal-green retro-arcade',
  'bogen contour-lines deco-arcs laser-tunnel stealth-topography','blitz electric-storm pursuit-alert',
  'mond gothic-night','dorn ancient-runes','pur noir-signature',
];
const toLaser = new Map(), toUV = new Map();
for (const row of families) {
  const [key,...ids]=row.split(' '), laser='druck-'+key;
  for(const id of ids)toLaser.set(id,laser);
  toUV.set(laser,ids[0]);
}
export function pairedStyleId(id, mode) {
  if(mode==='uv') return toUV.get(id) || id;
  return id.startsWith('druck-')?id:toLaser.get(id);
}
export function identity() { return {x:0,y:0,scale:1,rotation:0}; }
export function freshPlacement(){return {art:identity(),text:identity(),mark:identity()};}
export function changed(p){return Boolean(p)&&(p.x!==0||p.y!==0||p.scale!==1||p.rotation!==0);}
export function frame(cx,cy,width,height,angle,p){
  return {cx:cx+p.x,cy:cy+p.y,width:width*p.scale,height:height*p.scale,angle:angle+p.rotation};
}
export function bounds(box){
  const theta=box.angle*Math.PI/180, c=Math.abs(Math.cos(theta)),s=Math.abs(Math.sin(theta));
  const width=c*box.width+s*box.height,height=s*box.width+c*box.height;
  return {x:box.cx-width/2,y:box.cy-height/2,width,height};
}
// Conservative clearance check against the oriented selection rectangle.
export function touchesMask(box,profile,front){
  if(!box)return false;
  const {cx,cy,angle,width,height}=box, a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=width/2,h=height/2;
  for(const dx of [-w,w])for(const dy of [-h,h]){
    const x=cx+c*dx-s*dy, y=cy+s*dx+c*dy;
    if(Math.hypot(Math.max(0,1-x,x-31),Math.max(0,1-y,y-16))>1)return true;
  }
  for(const hole of [profile.hole,...front?[profile.contact]:[]]){
    const x=hole.x-cx,y=hole.y-cy;
    if(Math.hypot(Math.max(0,Math.abs(c*x+s*y)-w),Math.max(0,Math.abs(-s*x+c*y)-h))<=hole.radius)return true;
  }
  if(front)for(const r of profile.extraExclusions){
    const dx=r.x+r.width/2-cx,dy=r.y+r.height/2-cy;
    if([[1,0],[0,1],[c,s],[-s,c]].every(([x,y])=>Math.abs(dx*x+dy*y)<=w*Math.abs(c*x+s*y)+h*Math.abs(-s*x+c*y)+r.width/2*Math.abs(x)+r.height/2*Math.abs(y)))return true;
  }
  return false;
}
// Closed centre lines in millimetres, innermost contours before the outside edge.
export function cutPaths(profile,front){
  const f=n=>+n.toFixed(4);
  const circle=({x,y,radius:r})=>'M'+f(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z';
  const round=({x=0,y=0,width:w,height:h,cornerRadius:r})=>{
    const arc=(dx,dy)=>'a'+r+' '+r+' 0 0 1 '+dx+' '+dy;
    return 'M'+f(x+r)+' '+y+'h'+f(w-2*r)+arc(r,r)+'v'+f(h-2*r)+arc(-r,r)+'h'+f(2*r-w)+arc(-r,-r)+'v'+f(2*r-h)+arc(r,-r)+'Z';
  };
  return [['ring',circle(profile.hole)],...front?[['contact',circle(profile.contact)],...profile.extraExclusions.map((r,i)=>['window-'+(i+1),round(r)])]:[],['outer',round(profile.panel)]];
}
export function stickerSvg(profile,front,image='',weight=0.05){
  if(image&&!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(image))throw Error('Invalid PNG');
  const layer=(id,body)=>'<g id="'+id+'" inkscape:groupmode="layer" inkscape:label="'+id+'">'+body+'</g>';
  const paths=cutPaths(profile,front).map(([id,d])=>'<path id="'+id+'" d="'+d+'" fill="none" stroke="#ff174c" stroke-width="'+(weight===0.15?0.15:0.05)+'"/>').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="32mm" height="17mm" viewBox="0 0 32 17">'
    +(image?layer('Print','<image x="0" y="0" width="32" height="17" preserveAspectRatio="none" xlink:href="'+image+'"/>'):'')+layer('Cut',paths)+'</svg>';
}
