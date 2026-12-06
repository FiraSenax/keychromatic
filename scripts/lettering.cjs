const fs = require('node:fs');
async function alphaOutline(sharp, file, text, black=false){
  if(fs.statSync(file).size>12000000)throw Error('Lettering must be a PNG up to 12 MB.');
  const image=sharp(file,{limitInputPixels:6000000}),meta=await image.metadata();
  if(meta.format!=='png'||!meta.hasAlpha)throw Error('Lettering must be a transparent PNG.');
  const {alphaBounds}=await import('../web/brush.js');
  const {data, info}=await image.toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const rect=alphaBounds(data,info.width,info.height);
  for(let i=0;i<data.length;i+=4){
    data.fill(black?0:255,i,i+3); data[i+3]=data[i+3]>=128?255:0;
  }
  const png=await sharp(data,{raw:info}).extract(rect).png().toBuffer();
  return {width:rect.width,height:rect.height,alphaPng:png.toString('base64'),text,fontFamily:'Custom lettering',shaping:'single-label-alpha'};
}
module.exports={alphaOutline};
