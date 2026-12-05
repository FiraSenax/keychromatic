#!/usr/bin/env node
'use strict';

// Original local-only ComfyUI bridge. MIT. No cloud API or model weights bundled.
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');

const PNG_SIGNATURE = Buffer.from([137,80,78,71,13,10,26,10]);
const DEFAULT_ORIGIN = 'https://firasenax.github.io';
const SIZE = Object.freeze({ width: 1024, height: 544 });
const MAX_BODY_BYTES = 16 * 1024;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function localBase(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error('COMFYUI_URL must be an HTTP loopback URL.'); }
  if (url.protocol !== 'http:' || !['127.0.0.1','localhost','[::1]'].includes(url.hostname) ||
      url.username || url.password || url.search || url.hash || !['','/'].includes(url.pathname)) {
    throw new Error('COMFYUI_URL is restricted to http://127.0.0.1, http://localhost or http://[::1], without a path or credentials.');
  }
  if (url.hostname === 'localhost') url.hostname = '127.0.0.1';
  return url.origin;
}

function integer(value, fallback, min, max, label) {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) throw new Error(`${label} must be an integer from ${min} to ${max}.`);
  return parsed;
}

function parseOrigins(values) {
  const origins = new Set([DEFAULT_ORIGIN]);
  for (const value of values || []) {
    if (!value) continue;
    let url;
    try { url = new URL(value); } catch { throw new Error('Allowed origins must be explicit HTTP(S) origins.'); }
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.origin !== value) {
      throw new Error('Allowed origins must be explicit HTTP(S) origins without a path, wildcard or credentials.');
    }
    origins.add(url.origin);
  }
  return origins;
}

function validPng(buffer) {
  return buffer.length >= 24 && buffer.subarray(0,8).equals(PNG_SIGNATURE) &&
    buffer.toString('ascii',12,16) === 'IHDR' &&
    buffer.readUInt32BE(16) === SIZE.width && buffer.readUInt32BE(20) === SIZE.height;
}

function normalizeRequest(value) {
  if (!value || Array.isArray(value) || typeof value !== 'object') throw new HttpError(400,'A JSON object is required.');
  const allowed = new Set(['prompt','styleId','mode','aspectRatio','model','seed']);
  if (Object.keys(value).some(key => !allowed.has(key))) throw new HttpError(400,'Unsupported generation option. Custom workflows and URLs are not accepted.');
  if (typeof value.prompt !== 'string' || !value.prompt.trim() || value.prompt.length > 4000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value.prompt)) {
    throw new HttpError(400,'The prompt must contain 1–4000 characters.');
  }
  if (value.aspectRatio !== undefined && value.aspectRatio !== '32:17') throw new HttpError(400,'This designer uses the fixed 32:17 artwork ratio.');
  const mode = value.mode === undefined ? 'uv' : value.mode;
  if (!['uv','laser'].includes(mode)) throw new HttpError(400,'Mode must be uv or laser.');
  if (value.styleId !== undefined && (typeof value.styleId !== 'string' || !/^[a-z0-9-]{1,80}$/.test(value.styleId))) throw new HttpError(400,'Invalid style ID.');
  if (value.model !== undefined && (typeof value.model !== 'string' || value.model.length > 512 || /[\u0000-\u001F]/.test(value.model))) throw new HttpError(400,'Invalid model selection.');
  let seed;
  try { seed = integer(value.seed, crypto.randomInt(0,0x100000000), 0, 0xffffffff, 'Seed'); }
  catch(error) { throw new HttpError(400,error.message); }
  return { prompt:value.prompt.trim(), styleId:value.styleId || null, mode, model:value.model || null, seed };
}

function buildWorkflow(request, model, jobId) {
  const treatment = request.mode === 'laser'
    ? 'Original high-contrast illustration with clear bold forms, usable as a monochrome engraving background.'
    : 'Original richly colored illustration with strong separation and clear shapes, suitable for a tiny UV-printed object.';
  const positive = `${request.prompt}\n${treatment} Wide landscape composition, aspect ratio 32:17. Background artwork only. Keep the central-right area relatively calm for a separately printed name. Edge-to-edge art. No lettering, no typography, no product photograph, no security key, no holes, no contact circles, no dimensions, no frame or hardware silhouette. Use original motifs without logos or recognizable franchise characters.`;
  const negative = 'text, letters, words, numbers, watermark, signature, brand logo, copyrighted character, screenshot, user interface, security key, USB plug, keyring hole, touch contact, product mockup, dimension line, border, low resolution, blurry';
  return {
    '3':{class_type:'KSampler',inputs:{seed:request.seed,steps:24,cfg:6.5,sampler_name:'euler',scheduler:'normal',denoise:1,model:['4',0],positive:['6',0],negative:['7',0],latent_image:['5',0]}},
    '4':{class_type:'CheckpointLoaderSimple',inputs:{ckpt_name:model}},
    '5':{class_type:'EmptyLatentImage',inputs:{width:SIZE.width,height:SIZE.height,batch_size:1}},
    '6':{class_type:'CLIPTextEncode',inputs:{text:positive,clip:['4',1]}},
    '7':{class_type:'CLIPTextEncode',inputs:{text:negative,clip:['4',1]}},
    '8':{class_type:'VAEDecode',inputs:{samples:['3',0],vae:['4',2]}},
    '9':{class_type:'SaveImage',inputs:{filename_prefix:`yubikey-designer/${jobId}`,images:['8',0]}},
  };
}

async function boundedBody(response, limit) {
  const length = Number(response.headers.get('content-length'));
  if (Number.isFinite(length) && length > limit) { await response.body?.cancel(); throw new HttpError(502,'Local backend response exceeds the size limit.'); }
  const chunks = []; let size = 0;
  if (!response.body) return Buffer.alloc(0);
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw new HttpError(502,'Local backend response exceeds the size limit.');
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks,size);
}

async function readJsonBody(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) throw new HttpError(415,'Use application/json.');
  if (Number(req.headers['content-length']) > MAX_BODY_BYTES) throw new HttpError(413,'Request is too large.');
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413,'Request is too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks,size).toString('utf8')); }
  catch { throw new HttpError(400,'Invalid JSON.'); }
}

function json(res, status, value) {
  if (res.destroyed || res.writableEnded) return;
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(value));
}

function createBridge(options = {}) {
  const root = path.resolve(options.root || path.join(__dirname,'..'));
  const base = localBase(options.comfyUrl || process.env.COMFYUI_URL || 'http://127.0.0.1:8188');
  const port = integer(options.port ?? process.env.YUBIKEY_LOCAL_PORT, 8787, options.allowEphemeralPort ? 0 : 1,65535,'Port');
  const generationTimeoutMs = integer(options.generationTimeoutMs ?? process.env.YUBIKEY_AI_TIMEOUT_MS,300000,100,3600000,'AI timeout');
  const backendTimeoutMs = integer(options.backendTimeoutMs,10000,50,60000,'Backend request timeout');
  const pollMs = integer(options.pollMs,1000,10,10000,'Poll interval');
  const origins = parseOrigins(options.allowedOrigins || (process.env.YUBIKEY_ALLOWED_ORIGINS || '').split(',').map(s=>s.trim()));
  const token = options.token || process.env.YUBIKEY_LOCAL_AI_TOKEN || crypto.randomBytes(24).toString('base64url');
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{24,256}$/.test(token)) throw new Error('Local connection code must be 24–256 URL-safe characters.');
  const tokenBytes = Buffer.from(token);
  let activeJob = false;
  let boundPort = port;
  const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf','.md':'text/markdown; charset=utf-8'};

  async function backend(route, { method='GET', value, signal, bytes=false } = {}) {
    const timeout = AbortSignal.timeout(backendTimeoutMs);
    const combined = signal ? AbortSignal.any([signal,timeout]) : timeout;
    let response;
    try {
      response = await fetch(`${base}${route}`,{method,redirect:'error',signal:combined,headers:value===undefined?{}:{'Content-Type':'application/json'},body:value===undefined?undefined:JSON.stringify(value)});
    } catch(error) {
      if (signal?.aborted) throw error;
      throw new HttpError(503,'Local ComfyUI is not responding. Start it on the configured loopback address.');
    }
    const buffer = await boundedBody(response,bytes?MAX_IMAGE_BYTES:2*1024*1024);
    if (!response.ok) throw new HttpError(502,`ComfyUI rejected the request (HTTP ${response.status}). Check the selected checkpoint and the ComfyUI console.`);
    if (bytes) return buffer;
    try { return JSON.parse(buffer.toString('utf8')); }
    catch { throw new HttpError(502,'ComfyUI returned an invalid response.'); }
  }

  async function checkpoints(signal) {
    const data = await backend('/object_info/CheckpointLoaderSimple',{signal});
    const list = data?.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0];
    if (!Array.isArray(list)) throw new HttpError(502,'ComfyUI does not expose the standard CheckpointLoaderSimple node.');
    const models = list.filter(name=>typeof name==='string' && name.length>0 && name.length<=512 && !/[\u0000-\u001F]/.test(name));
    return [...new Set(models)];
  }

  function authorize(req, res) {
    let host;
    try { host = new URL(`http://${req.headers.host || ''}`); } catch { throw new HttpError(403,'Invalid local host.'); }
    if (!['127.0.0.1','localhost','[::1]'].includes(host.hostname) || Number(host.port || 80)!==boundPort) throw new HttpError(403,'Only the local bridge host is accepted.');
    const origin = req.headers.origin;
    if (origin && !origins.has(origin) && ![`http://127.0.0.1:${boundPort}`,`http://localhost:${boundPort}`,`http://[::1]:${boundPort}`].includes(origin)) throw new HttpError(403,'This page origin is not allowed. Add your exact Pages origin to YUBIKEY_ALLOWED_ORIGINS.');
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin',origin);
      res.setHeader('Vary','Origin');
    }
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    return origin;
  }

  function authenticate(req) {
    const supplied = Buffer.from((req.headers.authorization || '').startsWith('Bearer ') ? req.headers.authorization.slice(7) : '');
    if (supplied.length!==tokenBytes.length || !crypto.timingSafeEqual(supplied,tokenBytes)) throw new HttpError(401,'Enter the local connection code shown by npm run local.');
  }

  async function serveStatic(req,res,url) {
    let name;
    try { name = decodeURIComponent(url.pathname); } catch { throw new HttpError(400,'Invalid file path.'); }
    if (name==='/' || name==='/index.html') name='/index.html';
    const ext = path.extname(name).toLowerCase();
    const allowed = name==='/index.html' || name==='/LICENSE' || name==='/README.md' ||
      name==='/docs/guide.html' || name==='/docs/local-ai.html' ||
      (/^\/web\//.test(name) && ['.js','.css','.json','.svg','.png','.webp','.woff2','.ttf'].includes(ext)) ||
      (/^\/assets\//.test(name) && ['.svg','.png','.webp','.woff2','.ttf'].includes(ext)) ||
      (/^\/docs\//.test(name) && ['.md','.svg','.png','.webp'].includes(ext));
    if (!allowed || name.includes('\\') || name.split('/').some(part=>part.startsWith('.'))) throw new HttpError(404,'File not found.');
    const filename = path.resolve(root,`.${name}`);
    let real;
    try { real = await fsp.realpath(filename); } catch { throw new HttpError(404,'File not found.'); }
    const realRoot = await fsp.realpath(root);
    if (!real.startsWith(realRoot+path.sep)) throw new HttpError(404,'File not found.');
    const stat = await fsp.stat(real);
    if (!stat.isFile() || stat.size > 25*1024*1024) throw new HttpError(404,'File not found.');
    res.writeHead(200,{'Content-Type':mime[ext] || 'text/plain; charset=utf-8','Content-Length':stat.size,'Cache-Control':'no-cache'});
    if (req.method==='HEAD') { res.end(); return; }
    fs.createReadStream(real).on('error',()=>res.destroy()).pipe(res);
  }

  async function generate(req,res) {
    const input = normalizeRequest(await readJsonBody(req));
    if (activeJob) throw new HttpError(429,'A local generation is already running. Wait for it or cancel that request.');
    activeJob = true;
    const clientAbort = new AbortController();
    const onClose = ()=>{ if (!res.writableEnded) clientAbort.abort(); };
    res.on('close',onClose);
    const deadline = AbortSignal.timeout(generationTimeoutMs);
    const signal = AbortSignal.any([clientAbort.signal,deadline]);
    let promptId = null;
    try {
      const models = await checkpoints(signal);
      if (!models.length) throw new HttpError(409,'No checkpoint is installed in local ComfyUI. Install a compatible SDXL or SD 1.5 checkpoint first.');
      const model = input.model || options.defaultModel || process.env.COMFYUI_MODEL || models[0];
      if (!models.includes(model)) throw new HttpError(400,'The selected checkpoint is not in this local ComfyUI instance. Connect again and choose an installed model.');
      const jobId = crypto.randomUUID();
      const workflow = buildWorkflow(input,model,jobId);
      const queued = await backend('/prompt',{method:'POST',value:{prompt:workflow,client_id:jobId},signal});
      if (queued.error || !/^[A-Za-z0-9_-]{1,128}$/.test(queued.prompt_id || '')) throw new HttpError(502,'ComfyUI did not accept the standard checkpoint workflow. Check model compatibility in the ComfyUI console.');
      promptId = queued.prompt_id;
      while (true) {
        signal.throwIfAborted();
        const history = await backend(`/history/${encodeURIComponent(promptId)}`,{signal});
        const entry = history?.[promptId];
        if (entry?.status?.status_str==='error') throw new HttpError(502,'Local ComfyUI generation failed. Check checkpoint compatibility, available GPU memory and the ComfyUI console.');
        const picture = entry?.outputs?.['9']?.images?.[0];
        if (picture) {
          if (typeof picture.filename!=='string' || !picture.filename || /[\\/\u0000-\u001F]/.test(picture.filename) || picture.filename.startsWith('.') ||
              (picture.type && picture.type!=='output') || typeof picture.subfolder!=='string' || /[\\\u0000-\u001F]/.test(picture.subfolder) || picture.subfolder.split('/').some(part=>part==='..' || part.startsWith('.'))) {
            throw new HttpError(502,'ComfyUI returned an invalid output-image reference.');
          }
          const query = new URLSearchParams({filename:picture.filename,subfolder:picture.subfolder,type:'output'});
          const buffer = await backend(`/view?${query}`,{bytes:true,signal});
          if (!validPng(buffer)) throw new HttpError(502,'Expected a 1024 × 544 PNG from the fixed local workflow.');
          json(res,200,{imageDataUrl:`data:image/png;base64,${buffer.toString('base64')}`,prompt:input.prompt,seed:input.seed,model,width:SIZE.width,height:SIZE.height,backend:'local-comfyui'});
          return;
        }
        if (entry?.status?.completed) throw new HttpError(502,'ComfyUI finished without the expected background image.');
        await delay(pollMs,undefined,{signal});
      }
    } catch(error) {
      if (signal.aborted && promptId) {
        // Delete only our own pending job. Never interrupt another running ComfyUI workflow.
        try { await backend('/queue',{method:'POST',value:{delete:[promptId]}}); } catch { /* local backend may already be stopped */ }
      }
      if (clientAbort.signal.aborted) return;
      if (deadline.aborted) throw new HttpError(504,'Local generation timed out. A running ComfyUI job may continue; check its queue before retrying.');
      throw error;
    } finally {
      res.off('close',onClose);
      activeJob=false;
    }
  }

  const server = http.createServer(async(req,res)=>{
    try {
      authorize(req,res);
      const url = new URL(req.url,'http://127.0.0.1');
      if (req.method==='OPTIONS' && url.pathname.startsWith('/v1/')) {
        const requestedMethod = req.headers['access-control-request-method'];
        const requestedHeaders = (req.headers['access-control-request-headers'] || '').toLowerCase().split(',').map(v=>v.trim()).filter(Boolean);
        if (!['GET','POST'].includes(requestedMethod) || requestedHeaders.some(v=>!['authorization','content-type'].includes(v))) throw new HttpError(403,'Preflight method or headers not allowed.');
        res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600','Access-Control-Allow-Private-Network':'true','Cache-Control':'no-store'});res.end();return;
      }
      if (url.pathname.startsWith('/v1/')) {
        authenticate(req);
        if (req.method==='GET' && url.pathname==='/v1/health') {
          try {
            const models = await checkpoints();
            const requestedDefault=options.defaultModel || process.env.COMFYUI_MODEL;
            const defaultModel=models.includes(requestedDefault)?requestedDefault:models[0] || null;
            json(res,200,{ok:true,backend:'comfyui',available:models.length>0,models:models.map(id=>({id,name:id})),defaultModel,imageSize:SIZE,workflow:'standard-checkpoint-sdxl-sd15',error:models.length?null:'No local checkpoint found. Install a compatible SDXL or SD 1.5 checkpoint in ComfyUI.'});
          } catch(error) {
            json(res,200,{ok:true,backend:'comfyui',available:false,models:[],defaultModel:null,error:error.status?error.message:'Local ComfyUI is unavailable.'});
          }
          return;
        }
        if (req.method==='POST' && url.pathname==='/v1/generate') { await generate(req,res);return; }
        throw new HttpError(404,'API route not found.');
      }
      if (!['GET','HEAD'].includes(req.method)) throw new HttpError(405,'Method not allowed.');
      await serveStatic(req,res,url);
    } catch(error) { json(res,error.status || 500,{error:error.status?error.message:'The local bridge could not complete this request.'}); }
  });
  server.requestTimeout=Math.max(300000,generationTimeoutMs+30000);
  server.headersTimeout=10000;
  server.maxHeadersCount=40;
  server.on('clientError',(_error,socket)=>socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'));
  return {
    server, token, config:{root,base,port,generationTimeoutMs},
    listen:()=>new Promise((resolve,reject)=>{
      server.once('error',reject);
      server.listen(port,'127.0.0.1',()=>{server.off('error',reject);boundPort=server.address().port;resolve(`http://127.0.0.1:${boundPort}`);});
    }),
    close:()=>new Promise(resolve=>{server.close(resolve);server.closeIdleConnections();}),
  };
}

if (require.main===module) {
  try {
    const bridge=createBridge();
    bridge.listen().then(url=>{
      const locationLabel=fs.existsSync(path.join(bridge.config.root,'index.html'))?'Open the local designer':'Local bridge endpoint';
      process.stdout.write(`\nKeyChromatic Studio · local AI bridge\n${locationLabel}: ${url}\nLocal connection code: ${bridge.token}\nComfyUI backend: ${bridge.config.base}\nNo cloud API is used. Keep this terminal open.\n\n`);
    }).catch(error=>{process.stderr.write(`Local bridge could not start: ${error.message}\n`);process.exitCode=1;});
    for (const event of ['SIGINT','SIGTERM']) process.once(event,()=>{bridge.server.close();bridge.server.closeAllConnections();process.exitCode=0;});
  } catch(error) { process.stderr.write(error.message+'\n');process.exitCode=1; }
}

module.exports={createBridge,localBase,normalizeRequest,buildWorkflow,validPng,SIZE};
