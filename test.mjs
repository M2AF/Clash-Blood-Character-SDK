import png from './vendor/pngjs/lib/png.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {inflateRawSync} from 'node:zlib';
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'ClashSDK-'));
const cli=fileURLToPath(new URL('clash.mjs',import.meta.url));
function run(ok,...args){
 const result=spawnSync(process.execPath,[cli,...args],{cwd:folder,encoding:'utf8'});
 assert.equal(result.status,ok?0:1,args.join(' ')+' '+result.stderr);
 return result;
}
const p=n=>path.join(folder,n);
try{
 run(true,'new','copy');
 run(false,'new','copy');
 run(true,'check','copy');
 run(true,'pack','copy');
 const file='build/clash.relay-v1.clashfighter';
 const good=fs.readFileSync(p(file));
 const zip=fs.readFileSync(p('build/clash.relay-v1.zip'));
 assert.deepEqual(inflateRawSync(zip.subarray(30+zip.readUInt16LE(26))),good);
 run(true,'inspect',file);
 assert.equal(good[223],0);
 run(false,'new','badstyle','unknown');
 for(const [i,style] of ['wind','brawler','sword','shooter'].entries()){
  run(true,'new',style,style);
  const path=style+'/fighter.json',f=JSON.parse(fs.readFileSync(p(path)));
  assert.equal(f.kit,style+'-v1');
  run(true,'pack',style,'packs');
  const name='packs/'+f.id+'-v1.clashfighter';
  const data=fs.readFileSync(p(name));
  assert.equal(data[223],i);
  assert.equal(data.subarray(224,252).some(Boolean),false);
  assert(run(true,'inspect',name).stdout.includes(f.kit));
  Object.assign(f,{name:'Changed',author:'Example',id:'test.changed'});
  fs.writeFileSync(p(path),JSON.stringify(f));
  run(false,'release',style,'starter-copy');
 }
 run(true,'split','copy/poses.png','frames');
 run(true,'join','frames','rebuilt.png');
 run(true,'prepare','copy/fighter.json','frames','fitted');
 run(true,'prepare','copy/fighter.json','copy/poses.png','atlas');
 run(true,'check','fitted');
 run(false,'prepare','copy/fighter.json','frames','fitted');
 run(false,'release','copy','rejected');
 const obj=JSON.parse(fs.readFileSync(p('fitted/fighter.json')));
 Object.assign(obj,{name:'Example',id:'test.example',author:'Example'});
 fs.writeFileSync(p('fitted/fighter.json'),JSON.stringify(obj));
 assert.match(run(false,'release','fitted','rejected').stderr,/Exact Relay art/);
 assert(!fs.existsSync(p('rejected')));
 run(false,'submit','copy','invalid');
 // Synthetic test tiles exercise the format. No character art is submitted.
 const fixture=new png.PNG({width:1152,height:1152,fill:true});
 for(let n=0;n<36;n++)for(let y=68;y<=165;y++)for(let x=60;x<=120+n;x++){
  const pos=((Math.floor(n/6)*192+y)*1152+(n%6)*192+x)*4;
  fixture.data.writeUInt32BE(0x6677aaff,pos);
 }
 fs.writeFileSync(p('fitted/poses.png'),png.PNG.sync.write(fixture));
 run(true,'release','fitted','out');
 run(true,'submit','fitted','submission');
 run(false,'submit','fitted','submission');
 const target='submission/community/fighters/test.example';
 assert.deepEqual(fs.readdirSync(p(target)).sort(),['fighter.json','poses.png']);
 assert(fs.readFileSync(p('submission/PR.md'),'utf8').includes('test.example'));
 run(true,'review',target);
 run(true,'pack',target,'rebuilt');
 assert.deepEqual(fs.readFileSync(p('out/test.example-v1.clashfighter')),fs.readFileSync(p('rebuilt/test.example-v1.clashfighter')));
 fs.writeFileSync(p(target+'/extra.txt'),'');
 run(false,'review',target);
 fs.unlinkSync(p(target+'/extra.txt'));
 fs.renameSync(p(target),p('wrong.id'));
 run(false,'review','wrong.id');
 fs.copyFileSync(p('rebuilt.png'),p('copy/poses.png'));
 run(true,'pack','copy','second');
 assert.deepEqual(fs.readFileSync(p(file.replace('build','second'))),good);
 const json=p('copy/fighter.json'),sample=JSON.parse(fs.readFileSync(json));
 for(const mutate of [o=>o.kit='unknown',o=>o.id='../unsafe',o=>o.version=0,o=>o.clips.run[1]=36,o=>o.damage.jab=121,o=>o.tuning.jump=89,o=>o.script='file',o=>o.name='Too long for the HUD',o=>delete o.clips.guard]){
  const obj=structuredClone(sample);mutate(obj);fs.writeFileSync(json,JSON.stringify(obj));run(false,'check','copy');
 }
 for(const bad of [good.subarray(0,300),Buffer.concat([good,Buffer.alloc(1)]),Buffer.from(good)]){
  bad[257]^=1;fs.writeFileSync(p('bad'),bad);run(false,'inspect','bad');
 }
 fs.writeFileSync(p('Clash.exe'),'');
 run(true,'install',file,'.','1');
 run(false,'install',file,'.','2');
 run(false,'install',file,'.','13');
 console.log('PASS: character build, ZIP, pose round trip, manifest failures, corruption, install and PR checks');
}finally{fs.rmSync(folder,{recursive:true,force:true})}
