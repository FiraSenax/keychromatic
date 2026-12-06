// Catalog additions. Only checked-in names from the reviewed inventory can
// resolve files, and the original compressed bytes stay out of the index.
const {catalog:imprints,imprint,emblem}=require('./imprints.cjs');
const {plates, prompt, placement}=require('../assets/illustrations.json');
const thumbnails=require('../assets/thumbnails.json');
const fs=require('node:fs');
const path=require('node:path');
const featured=['hibiskus','biss','chrom','nachtflug','vinyl','meer','graefin','pfau','samt','buehne','kette','berge'];
const rank=id=>featured.indexOf(id)<0?100:featured.indexOf(id);
const basic=(label,category)=>({label,category,tags:[label,category,category==='Metal'?'heavy metal':category==='Vampir & Goth'?'vampire goth blut':category==='Florales'?'blumen':'atelier'],
 background:'#200f20',textColor:'#ffffff',palette:['#fff5ed','#e887ab','#9bbbd2','#2c182e'],typography:'Atelier Pinsel',
 motifRule:'Keep the writing field quiet and focal details above or below the ring.',mood:category});
const editions=[
 ...[...plates].sort((a,b)=>rank(a.id)-rank(b.id)).map(({id,label,category,brief})=>({
 ...basic(label,category),id:'atelier-'+id,edition:'illustration',plate:id,imagegenPrompt:prompt.replace('{brief}',brief)+placement})),
 ...imprints.map(([id,label,,category])=>({...basic(label,category),edition:'imprint',ink:id,id:'druck-'+id,
 imagegenPrompt:'Bold miniature silhouette of '+label+' in black on white, above the left ring exclusion. Plain center and strong edges, no typography, hardware or religious motifs.'})),
];
function plateData(id){
 if(!/^[a-z][a-z0-9-]{0,40}$/.test(id)||!plates.some(p=>p.id===id))throw Error('Unknown plate');
 return 'data:image/jpeg;base64,'+fs.readFileSync(path.join(__dirname,'../assets/plates',id+'.jpg')).toString('base64');
}
function artwork(style,width,height,options){
 const {id,label,palette,plate,ink,edition}=style, laser=options.ink===true;
 if(laser&&!ink)throw Error('Choose a druck-* silhouette for --ink.');
 const out={id,label,edition,palette:[...palette],textColor:laser?'#000000':'#ffffff',defs:'',body:''};
 if(plate){
  if(options.browser)out.thumbnail=thumbnails[plate];
  else out.body='<image width="'+width+'" height="'+height+'" preserveAspectRatio="none" href="'+(options.thumbnail?thumbnails[plate]:plateData(plate))+'"/>';
 }else{
  const sized=mono=>'<g transform="scale('+(width/32)+' '+(height/17)+')">'+imprint(ink,mono)+'</g>';
  out.body=sized(laser);
  if(options.browser){out.laserBody=sized(true);out.emblem=emblem(ink);}
 }
 return out;
}
module.exports={editions,artwork,plateData};
