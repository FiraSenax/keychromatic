#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const zlib=require('node:zlib');
const {setTimeout:delay}=require('node:timers/promises');
const {createBridge,localBase,normalizeRequest,buildWorkflow,SIZE}=require('./server.cjs');

function crc32(data) {
  let crc=0xffffffff;
  for (const byte of data) {crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  return (crc^0xffffffff)>>>0;
}
function chunk(type,data) {
  const name=Buffer.from(type);const length=Buffer.alloc(4);length.writeUInt32BE(data.length);
  const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(Buffer.concat([name,data])));
  return Buffer.concat([length,name,data,crc]);
}
function blankPng() {
  const header=Buffer.alloc(13);header.writeUInt32BE(SIZE.width);header.writeUInt32BE(SIZE.height,4);header[8]=8;header[9]=6;
  const data=zlib.deflateSync(Buffer.alloc((SIZE.width*4+1)*SIZE.height));
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',data),chunk('IEND',Buffer.alloc(0))]);
}
async function listen(server) {return await new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(`http://127.0.0.1:${server.address().port}`)));}
async function close(server) {server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}

async function main() {
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'yubikey-local-ai-test-'));
  let fakeMode='ready',captured=null,deleted=[],interrupts=0;
  const image=blankPng();
  const fake=http.createServer(async(req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1');
    const reply=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));};
    if(url.pathname==='/object_info/CheckpointLoaderSimple') {
      if(fakeMode==='backend-error') return reply({error:'fail'},500);
      return reply({CheckpointLoaderSimple:{input:{required:{ckpt_name:[fakeMode==='empty'?[]:['example-sdxl.safetensors']]}}}});
    }
    if(url.pathname==='/prompt') {let body='';for await(const c of req)body+=c;captured=JSON.parse(body);return reply({prompt_id:'test-job-123',number:0});}
    if(url.pathname==='/history/test-job-123') {
      if(fakeMode==='pending') return reply({});
      if(fakeMode==='execution-error') return reply({'test-job-123':{status:{status_str:'error',completed:false}}});
      return reply({'test-job-123':{status:{status_str:'success',completed:true},outputs:{'9':{images:[{filename:'test.png',subfolder:'yubikey-designer',type:'output'}]}}}});
    }
    if(url.pathname==='/view') {assert.equal(url.searchParams.get('type'),'output');res.writeHead(200,{'Content-Type':'image/png'});res.end(fakeMode==='invalid-image'?Buffer.from('bad'):image);return;}
    if(url.pathname==='/queue') {let body='';for await(const c of req)body+=c;deleted.push(JSON.parse(body));return reply({});}
    if(url.pathname==='/interrupt') {interrupts++;return reply({});}
    return reply({error:'unknown'},404);
  });
  const fakeUrl=await listen(fake);
  await fs.mkdir(path.join(tmp,'web'));
  await fs.mkdir(path.join(tmp,'docs'));
  await fs.writeFile(path.join(tmp,'index.html'),'<!doctype html><title>Local test</title>');
  await fs.writeFile(path.join(tmp,'web','app.js'),'export const example=true;');
  for (const name of ['guide.html','local-ai.html','unlisted.html']) await fs.writeFile(path.join(tmp,'docs',name),'<!doctype html><title>Help</title>');
  await fs.writeFile(path.join(tmp,'.env'),'SECRET');
  const outside=path.join(os.tmpdir(),`yubikey-external-${Date.now()}.js`);
  await fs.writeFile(outside,'OUTSIDE');
  await fs.symlink(outside,path.join(tmp,'web','escape.js'));
  const token='test-local-connection-code-0123456789';
  const bridge=createBridge({root:tmp,comfyUrl:fakeUrl,token,port:0,allowEphemeralPort:true,pollMs:10,generationTimeoutMs:160,backendTimeoutMs:1000});
  const base=await bridge.listen();
  const auth={Authorization:`Bearer ${token}`};
  const post=value=>fetch(base+'/v1/generate',{method:'POST',headers:{...auth,'Content-Type':'application/json',Origin:'https://firasenax.github.io'},body:JSON.stringify(value)});
  try {
    assert.throws(()=>localBase('https://api.example.com'),/restricted/);
    assert.throws(()=>localBase('http://127.0.0.1:8188/private'),/restricted/);
    assert.throws(()=>localBase('http://user:pass@127.0.0.1:8188'),/restricted/);
    assert.equal(localBase('http://localhost:8188/'),'http://127.0.0.1:8188');
    assert.throws(()=>normalizeRequest({prompt:'x',workflow:{}}),/Unsupported/);
    assert.throws(()=>normalizeRequest({prompt:'x',aspectRatio:'1:1'}),/fixed/);
    assert.throws(()=>normalizeRequest({prompt:'x',seed:-1}),/Seed/);
    assert.throws(()=>normalizeRequest({prompt:'x',mode:'cloud'}),/Mode/);
    const workflow=buildWorkflow(normalizeRequest({prompt:'Original flowers',seed:42}),'example-sdxl.safetensors','job-1');
    assert.deepEqual(new Set(Object.values(workflow).map(v=>v.class_type)),new Set(['KSampler','CheckpointLoaderSimple','EmptyLatentImage','CLIPTextEncode','VAEDecode','SaveImage']));
    assert.deepEqual(workflow['5'].inputs,{width:1024,height:544,batch_size:1});
    assert.equal(workflow['3'].inputs.seed,42);
    assert.match(workflow['6'].inputs.text,/Background artwork only/);
    assert.equal((await fetch(base+'/v1/health')).status,401);
    assert.equal((await fetch(base+'/v1/health',{headers:{Authorization:'Bearer incorrect'}})).status,401);
    assert.equal((await fetch(base+'/v1/health',{headers:{...auth,Origin:'https://evil.example'}})).status,403);
    const hostileHostStatus=await new Promise((resolve,reject)=>{
      const request=http.get(base+'/v1/health',{headers:{...auth,Host:'attacker.example'}},response=>{response.resume();resolve(response.statusCode);});
      request.on('error',reject);
    });
    assert.equal(hostileHostStatus,403);
    const preflight=await fetch(base+'/v1/generate',{method:'OPTIONS',headers:{Origin:'https://firasenax.github.io','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type','Access-Control-Request-Private-Network':'true'}});
    assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-origin'),'https://firasenax.github.io');assert.equal(preflight.headers.get('access-control-allow-private-network'),'true');
    const health=await (await fetch(base+'/v1/health',{headers:auth})).json();
    assert.equal(health.available,true);assert.equal(health.models[0].id,'example-sdxl.safetensors');
    assert(!JSON.stringify(health).includes(token));
    const page = await fetch(base+'/');
    assert.equal(page.status,200);
    assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    assert.equal(page.headers.get('referrer-policy'), 'no-referrer');
    await fs.writeFile(path.join(tmp,'web','draft.json'), '{}');
    assert.equal((await fetch(base+'/web/draft.json')).status,404);
    assert.equal((await fetch(base+'/web/app.js')).status,200);
    for (const name of ['guide.html','local-ai.html']) {
      const help=await fetch(base+'/docs/'+name);
      assert.equal(help.status,200);assert.match(help.headers.get('content-type'),/^text\/html/);
    }
    assert.equal((await fetch(base+'/docs/unlisted.html')).status,404);
    assert.equal((await fetch(base+'/.env')).status,404);
    assert.equal((await fetch(base+'/local-ai/server.cjs')).status,404);
    assert.equal((await fetch(base+'/web/escape.js')).status,404);
    assert.equal((await fetch(base+'/web/%2e%2e/.env')).status,404);
    assert.equal((await fetch(base+'/web/%2e%2e%2f.env')).status,404);
    assert.equal((await post({prompt:'x',model:'unknown.safetensors'})).status,400);
    assert.equal((await post({prompt:'x'.repeat(17000)})).status,413);
    const generated=await post({prompt:'Original neon flowers',styleId:'neon-bloom',mode:'uv',aspectRatio:'32:17',model:'example-sdxl.safetensors',seed:73});
    assert.equal(generated.status,200);const output=await generated.json();
    assert.equal(output.imageDataUrl,`data:image/png;base64,${image.toString('base64')}`);assert.equal(output.seed,73);
    assert.equal(captured.prompt['3'].inputs.seed,73);assert.equal(captured.prompt['4'].inputs.ckpt_name,'example-sdxl.safetensors');
    assert(!('extra_data' in captured),'No cloud API key or API node metadata');
    fakeMode='empty';assert.equal((await post({prompt:'x'})).status,409);
    fakeMode='backend-error';assert.equal((await (await fetch(base+'/v1/health',{headers:auth})).json()).available,false);
    fakeMode='execution-error';assert.equal((await post({prompt:'x'})).status,502);
    fakeMode='invalid-image';assert.equal((await post({prompt:'x'})).status,502);
    fakeMode='pending';
    const first=post({prompt:'x'});await delay(35);
    assert.equal((await post({prompt:'another'})).status,429);
    assert.equal((await first).status,504);assert.deepEqual(deleted.at(-1),{delete:['test-job-123']});assert.equal(interrupts,0);
    const abort=new AbortController();
    const canceled=fetch(base+'/v1/generate',{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({prompt:'cancel this job'}),signal:abort.signal}).catch(error=>error);
    await delay(35);abort.abort();await canceled;await delay(70);
    assert(deleted.length>=2,'Only the owned queued job is cleaned up on cancel');assert.equal(interrupts,0);
    fakeMode='ready';assert.equal((await post({prompt:'after cancel'})).status,200);
    const client=require(process.env.YUBIKEY_LOCAL_AI_CLIENT || '../scripts/local_ai.cjs');
    const savedToken=process.env.YUBIKEY_LOCAL_AI_TOKEN;
    try {
      process.env.YUBIKEY_LOCAL_AI_TOKEN=token;
      const localHealth=await client.run(client.parseArgs(['--health','--endpoint',base]));
      assert.equal(localHealth.available,true);
      assert.throws(()=>client.parseArgs(['--health','--endpoint','https://api.example.com']),/loopback/);
      const clientOutput=path.join(tmp,'private-jobs','background.png');
      const clientArgs=['--endpoint',base,'--prompt','Original flowers','--style','neon-bloom','--seed','21','--out',clientOutput];
      const clientResult=await client.run(client.parseArgs(clientArgs));
      assert.deepEqual(await fs.readFile(clientOutput),image);
      assert.equal(clientResult.seed,21);assert.equal(clientResult.kind,'local-ai-background-not-a-print-file');
      assert(!(await fs.readFile(clientOutput+'.json','utf8')).includes(token));
      assert.throws(()=>client.parseArgs(clientArgs),/already exists/);
      delete process.env.YUBIKEY_LOCAL_AI_TOKEN;
      await assert.rejects(client.run({health:true,endpoint:base}),/connection code/);
    } finally { if(savedToken===undefined)delete process.env.YUBIKEY_LOCAL_AI_TOKEN;else process.env.YUBIKEY_LOCAL_AI_TOKEN=savedToken; }
    console.log('PASS: loopback-only backend, auth/origin/host guards, safe static files, fixed local workflow, image retrieval, failures, timeout, cancellation and queue ownership.');
  } finally {
    bridge.server.closeAllConnections();await bridge.close();await close(fake);
    await fs.rm(tmp,{recursive:true,force:true});await fs.rm(outside,{force:true});
  }
}
main().catch(error=>{console.error(error.stack || error.message);process.exitCode=1;});
