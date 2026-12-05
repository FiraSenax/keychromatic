// Compare a Pages deployment with a freshly reproduced build. No GitHub token is used.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {setTimeout: delay} = require('node:timers/promises');
const {files} = require('./site-policy.cjs');
const {verify, readRegular, manifestName} = require('./site-integrity.cjs');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, '_site');

async function matches(url, expected) {
  const result = await fetch(url, {
    redirect:'error', credentials:'omit', cache:'no-store',
    signal:AbortSignal.timeout(10000),
  });
  if (!result.ok) {
    await result.body?.cancel();
    throw new Error(url.pathname + ' returned HTTP ' + result.status);
  }
  let offset = 0;
  for await (const chunk of result.body) {
    if (!expected.subarray(offset, offset+chunk.length).equals(chunk)) {
      throw new Error(url.pathname + ' content differs');
    }
    offset += chunk.length;
  }
  assert.equal(offset, expected.length, url.pathname + ' length differs');
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  assert.match(repository, /^[a-z0-9-]+\/[a-z0-9_.-]+$/i);
  const [owner, repo] = repository.split('/');
  const base = new URL('https://' + owner.toLowerCase() + '.github.io/' + repo + '/');
  if (process.env.PAGE_URL) assert.equal(new URL(process.env.PAGE_URL).href, base.href);
  const digest = verify(root, dir, repository);
  if (process.env.EXPECTED_DIGEST) assert.equal(digest, process.env.EXPECTED_DIGEST);
  const names = [manifestName, '', ...files];
  // Retry a complete comparison during CDN propagation, including the root URL.
  const until = Date.now() + 150000;
  for (;;) {
    try {
      for (let i = 0; i < names.length; i += 4) {
        await Promise.all(names.slice(i,i+4).map(name =>
          matches(new URL(name,base), readRegular(dir, name || 'index.html'))));
      }
      console.log('Verified ' + base.href + ' and ' + files.length + ' files. SHA256SUMS digest ' + digest);
      return;
    } catch (err) {
      if (Date.now() > until) throw err;
      console.log(err.message + '. Waiting for Pages propagation.');
      await delay(5000);
    }
  }
}

main().catch(err => { console.error(err.message); process.exitCode = 1; });
