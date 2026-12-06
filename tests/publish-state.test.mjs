import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

for(const [mode, slug] of [
  ...['processing', 'already-accepted', 'mismatch'].map(mode => [mode, 'gpt-image']),
  ['selected', 'acemusic'],
  ...['veo', 'serp', 'seedream', 'wan'].map(slug => ['selected', slug]),
]){
  const { version } = JSON.parse(readFileSync(new URL(`../packages/${slug}/package.json`, import.meta.url)));
  test(`publisher ${mode} (${slug}): no repeated accepted write and exact integrity`,()=>{
    const dir=mkdtempSync(join(tmpdir(),'ace-publish-state-'));
    for(const sub of ['bin','package','archives'])mkdirSync(join(dir,sub));
    writeFileSync(join(dir,'package/package.json'),JSON.stringify({name:`@acedatacloud/ai-sdk-${slug}`,version}));
    const tar=join(dir,'archives',`acedatacloud-ai-sdk-${slug}-${version}.tgz`);execFileSync('tar',['-czf',tar,'-C',dir,'package']);
    if (mode === 'selected') writeFileSync(join(dir, 'archives/other.tgz'), 'must not be read');
    const integrity='sha512-'+createHash('sha512').update(readFileSync(tar)).digest('base64');
    writeFileSync(join(dir,'bin/npm'),`#!${process.execPath}\n`+String.raw`
      const fs=require('node:fs');const args=process.argv.slice(2);
      const file=process.env.STATE;const s=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{reads:0,writes:0};
      if(args[0]==='publish'){s.writes++;fs.writeFileSync(file,JSON.stringify(s));process.exit(0);}
      if (args[1] !== '@acedatacloud/ai-sdk-'+process.env.EXPECT_SLUG+'@'+process.env.EXPECT_VERSION) process.exit(2);
      s.reads++;fs.writeFileSync(file,JSON.stringify(s));
      if(process.env.MODE==='mismatch'){console.log(JSON.stringify({version:process.env.EXPECT_VERSION,'dist.integrity':'sha512-other'}));process.exit(0);}
      if(s.reads<=2){console.log(JSON.stringify({error:{code:'E404'}}));process.exit(1);}
      console.log(JSON.stringify({version:process.env.EXPECT_VERSION,'dist.integrity':process.env.INTEGRITY}));
    `,{mode:0o755});
    writeFileSync(join(dir,'clock.mjs'),'globalThis.setTimeout = callback => { queueMicrotask(callback); return 0; };');
    const selectArgs = mode === 'selected' ? [slug] : [];
    const r=spawnSync(process.execPath,['--import',join(dir,'clock.mjs'),resolve('scripts/publish-artifacts.mjs'),'archives',...selectArgs],{
      cwd:dir,encoding:'utf8',timeout:10000,env:{...process.env,PATH:join(dir,'bin')+':'+process.env.PATH,STATE:join(dir,'npm-state.json'),MODE:mode,EXPECT_VERSION:version,EXPECT_SLUG:slug,INTEGRITY:integrity,NPM_ALREADY_ACCEPTED:mode==='already-accepted'?'gpt-image':''},
    });
    const state=JSON.parse(readFileSync(join(dir,'npm-state.json')));
    assert.equal(state.writes,mode==='processing'||mode==='selected'?1:0,r.stderr);
    if(mode==='mismatch'){assert.notEqual(r.status,0);assert.match(r.stderr,/integrity differs/);}
    else {assert.equal(r.status,0,r.stderr);const report=JSON.parse(readFileSync(join(dir,'publication-state.json')));assert.equal(report.states[0].status,'PUBLIC_VERIFIED');}
  });
}
