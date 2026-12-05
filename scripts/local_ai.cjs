#!/usr/bin/env node
'use strict';

// Original local-only AI client for agent workflows. MIT.
const fs=require('node:fs');
const path=require('node:path');
const {resolveOutputDirectory}=require('./render.cjs');

function parseArgs(argv) {
  const options={endpoint:'http://127.0.0.1:8787',mode:'uv'};
  const names=new Map([['--endpoint','endpoint'],['--prompt','prompt'],['--prompt-file','promptFile'],['--style','styleId'],['--mode','mode'],['--model','model'],['--seed','seed'],['--out','out']]);
  const seen=new Set();
  for(let i=0;i<argv.length;i++) {
    const arg=argv[i];
    if(arg==='--help'){options.help=true;continue;}
    if(arg==='--health'){options.health=true;continue;}
    const key=names.get(arg);
    if(!key)throw new Error(`Unknown option ${arg}.`);
    if(seen.has(arg) || i+1===argv.length)throw new Error(`Supply ${arg} exactly once with its value.`);
    seen.add(arg);options[key]=argv[++i];
  }
  if(options.help)return options;
  let endpoint;
  try{endpoint=new URL(options.endpoint);}catch{throw new Error('Use an HTTP loopback endpoint.');}
  if(endpoint.protocol!=='http:' || !['127.0.0.1','localhost','[::1]'].includes(endpoint.hostname) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash || !['','/'].includes(endpoint.pathname))throw new Error('The local AI client only connects to an HTTP loopback endpoint without a path or credentials.');
  if(endpoint.hostname==='localhost')endpoint.hostname='127.0.0.1';
  options.endpoint=endpoint.origin;
  if(options.health) {
    if(['prompt','promptFile','out','model','seed','styleId'].some(key=>options[key]!==undefined))throw new Error('--health cannot be combined with generation arguments.');
    return options;
  }
  if(Boolean(options.prompt)===Boolean(options.promptFile))throw new Error('Supply exactly one of --prompt or --prompt-file.');
  if(options.promptFile){
    const stat=fs.statSync(options.promptFile);if(!stat.isFile() || stat.size>16*1024)throw new Error('Prompt file must be a UTF-8 text file smaller than 16 KiB.');
    options.prompt=fs.readFileSync(options.promptFile,'utf8');
  }
  if(!options.prompt.trim() || options.prompt.length>4000)throw new Error('Prompt must contain 1–4000 characters.');
  if(!['uv','laser'].includes(options.mode))throw new Error('--mode must be uv or laser.');
  if(options.seed!==undefined){if(!/^\d+$/.test(options.seed))throw new Error('--seed must be an integer from 0 to 4294967295.');options.seed=Number(options.seed);if(!Number.isSafeInteger(options.seed)||options.seed>0xffffffff)throw new Error('--seed must be an integer from 0 to 4294967295.');}
  if(!options.out || path.extname(options.out).toLowerCase()!=='.png')throw new Error('--out must name a new PNG outside the skill directory.');
  const parent=resolveOutputDirectory(path.dirname(path.resolve(options.out)));
  options.out=path.join(parent,path.basename(options.out));
  if(fs.existsSync(options.out) || fs.existsSync(options.out+'.json'))throw new Error('Output already exists. Choose a new PNG filename.');
  return options;
}

async function run(options) {
  const token=process.env.YUBIKEY_LOCAL_AI_TOKEN;
  if(!token || !/^[A-Za-z0-9_-]{24,256}$/.test(token))throw new Error('Set YUBIKEY_LOCAL_AI_TOKEN to the local connection code shown by npm run local. This is not a cloud API key.');
  const url=options.endpoint+(options.health?'/v1/health':'/v1/generate');
  const body=options.health?undefined:JSON.stringify({prompt:options.prompt,styleId:options.styleId,mode:options.mode,model:options.model,seed:options.seed,aspectRatio:'32:17'});
  let response;
  try{response=await fetch(url,{method:options.health?'GET':'POST',redirect:'error',headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},body,signal:AbortSignal.timeout(options.health?15000:3600000)});}
  catch(error){throw new Error(error.name==='TimeoutError'?'Local AI request timed out. Check ComfyUI before retrying.':'The local AI bridge is unavailable. Start npm run local and check the endpoint.');}
  const chunks=[];let size=0;
  for await(const chunk of response.body){size+=chunk.length;if(size>30*1024*1024)throw new Error('Local AI response exceeds the size limit.');chunks.push(Buffer.from(chunk));}
  let result;
  try{result=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new Error('The local AI bridge returned invalid JSON.');}
  if(!response.ok)throw new Error(typeof result.error==='string'?result.error:`Local AI returned HTTP ${response.status}.`);
  if(options.health)return result;
  const match=typeof result.imageDataUrl==='string' && result.imageDataUrl.match(/^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/);
  if(!match)throw new Error('Expected an embedded PNG from the local bridge. External image URLs are not accepted.');
  const png=Buffer.from(match[1],'base64');
  if(png.length<24 || !png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || png.toString('ascii',12,16)!=='IHDR' || png.readUInt32BE(16)!==1024 || png.readUInt32BE(20)!==544)throw new Error('Expected a 1024 × 544 PNG in the fixed 32:17 ratio.');
  const note={schemaVersion:1,kind:'local-ai-background-not-a-print-file',backend:'local-comfyui',model:result.model,seed:result.seed,prompt:options.prompt,styleId:options.styleId || null,mode:options.mode,aspectRatio:'32:17',dimensionsPx:[1024,544],nextStep:'Apply exact name, geometry and ink-layer masks with scripts/render.cjs --art. This background is not a production file.'};
  fs.mkdirSync(path.dirname(options.out),{recursive:true});
  fs.writeFileSync(options.out,png,{flag:'wx'});
  try{fs.writeFileSync(options.out+'.json',JSON.stringify(note,null,2)+'\n',{flag:'wx'});}
  catch(error){fs.unlinkSync(options.out);throw error;}
  return {file:options.out,provenance:options.out+'.json',...note};
}

const HELP=`Usage: node scripts/local_ai.cjs --health
       node scripts/local_ai.cjs --prompt-file /private/brief.txt --out /private/background.png

--endpoint URL       Local bridge, default http://127.0.0.1:8787; loopback only.
--prompt TEXT        Original background brief, or use --prompt-file.
--prompt-file FILE   UTF-8 brief, at most 4000 characters.
--style ID           Optional catalog style ID for provenance.
--mode uv|laser      Background direction; default uv.
--model NAME         Installed ComfyUI checkpoint selected from --health.
--seed N             Optional reproducible integer 0–4294967295.
--out FILE.png       New private background outside the skill directory.

Set YUBIKEY_LOCAL_AI_TOKEN to the local connection code. No cloud API is used.
Generated art is a background, not a print file. Apply exact name and masks
with scripts/render.cjs --art before printing.\n`;
if(require.main===module){(async()=>{const options=parseArgs(process.argv.slice(2));if(options.help){process.stdout.write(HELP);return;}process.stdout.write(JSON.stringify(await run(options),null,2)+'\n');})().catch(error=>{process.stderr.write(error.message+'\n');process.exitCode=1;});}
module.exports={parseArgs,run};
