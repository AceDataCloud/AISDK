// Public npm installation and integrity readback, no secrets/MCP/model calls.
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const services=JSON.parse(readFileSync(new URL('../services.json',import.meta.url),'utf8'));
const requested=process.env.SELECTED_SERVICES?.split(',').map(slug=>slug.trim()).filter(Boolean);
const slugs=requested?.length ? [...new Set(requested)] : ['suno','seedance','happyhorse','gpt-image','nano-banana'];
const entries=slugs.map(slug=>{
 if(!services.some(service=>service.id===slug))throw new Error('Unknown package to install: '+slug);
 const manifest=JSON.parse(readFileSync(new URL(`../packages/${slug}/package.json`,import.meta.url),'utf8'));
 if(manifest.private || manifest.name!=='@acedatacloud/ai-sdk-'+slug)throw new Error('Unexpected public package: '+slug);
 return manifest;
});
const dir=mkdtempSync(join(tmpdir(),'ace-public-install-'));
writeFileSync(join(dir,'package.json'),'{"private":true,"type":"module"}\n');
execFileSync('npm',['install','--ignore-scripts','--no-audit','--no-fund','--registry=https://registry.npmjs.org',...entries.map(p=>p.name+'@'+p.version),'ai@7.0.143','zod@4.1.8'],{cwd:dir,stdio:'inherit'});
const lock=JSON.parse(readFileSync(join(dir,'package-lock.json')));
const packages=[];
for(const {name,version} of entries){
 const info=JSON.parse(execFileSync('npm',['view',name+'@'+version,'version','dist.integrity','dist.tarball','--registry=https://registry.npmjs.org','--json'],{encoding:'utf8'}));
 const installed=lock.packages['node_modules/'+name];
 if(info.version!==version||installed.version!==version||info['dist.integrity']!==installed.integrity)throw new Error('Public package integrity mismatch');
 packages.push({name,version:info.version,integrity:installed.integrity,tarball:info['dist.tarball']});
}
execFileSync(process.execPath,['--input-type=module','-e',`import assert from 'node:assert/strict';
for(const slug of ${JSON.stringify(slugs)}){const m=await import('@acedatacloud/ai-sdk-'+slug);assert.equal(Object.keys(m).length,1);assert.equal(typeof Object.values(m)[0],'function');}
console.log('Public npm package imports passed. Connections and tool calls: 0.');`],{cwd:dir,stdio:'inherit'});
mkdirSync('artifacts',{recursive:true});
writeFileSync('artifacts/public-install.json',JSON.stringify({asOf:new Date().toISOString(),packages,source:'official registry ordinary install, no scripts',status:'PASS',toolCalls:0,paidRequests:0},null,2)+'\n');
