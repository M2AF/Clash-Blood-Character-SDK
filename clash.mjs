// Authoring only. No JavaScript, PNG decoder, or executable scripts in a fighter.
import fs from 'node:fs';
import os from 'node:os';
import {prepare,audit} from './prepare.mjs';
import {spawnSync} from 'node:child_process';
import {share,poseFiles} from './tools.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import png from './vendor/pngjs/lib/png.js';
import {createHash} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url));
const fields='format id name author version color kit tuning damage clips'.split(' ');
const tuning='weight run jump gravity air gustSpeed dashSpeed recovery hover'.split(' ');
const attacks='jab upTilt downTilt forwardTilt dash upSmash downSmash forwardSmash upAir downAir forwardAir backAir neutralAir upSpecial downSpecial sideSpecial neutralSpecial'.split(' ');
const clips='idle run jump light heavy special guard hurt upAir ledge victory forwardAir downSpecial gust dive rise reflect'.split(' ');
const poseNames='idle inhale ready duck shield crouch run1 run2 run3 run4 run5 run6 tuck leap fall dive ledge hurt jabPrep jab recover windup smash followThrough upperPrep uppercut knee kick sweep plunge gather shoot pound victory lunge rise'.split(' ');
const magic=Buffer.from('CLASHF01'), bytes=1152*1152*4+256;
function check(ok,msg){if(!ok)throw Error(msg)}
function keys(o,names,label){
 check(o && typeof o==='object'&&!Array.isArray(o),label+' must be an object');
 for(const k of names)check(Object.hasOwn(o,k),label+' missing '+k);
 for(const k of Object.keys(o))check(names.includes(k),label+' unknown key '+k);
}
function integer(x,min,max,label){check(Number.isInteger(x)&&x>=min&&x<=max,label+' must be an integer '+min+'..'+max);return x}
function file(p,max){const s=fs.statSync(p);check(s.isFile()&&s.size<=max,'Invalid or oversized file '+p);return fs.readFileSync(p)}
const kits=['wind-v1','brawler-v1','sword-v1','shooter-v1'];
const templates=['Relay','Brawler','Sword','Shooter'];
function header(o){
 keys(o,fields,'fighter');
 check(o.format===1&&kits.includes(o.kit),'Expected format 1 and kit '+kits.join(', '));
 const h=Buffer.alloc(256);magic.copy(h);h[223]=kits.indexOf(o.kit);
 for(const [k,pos,re] of [['id',8,/^[a-z][a-z0-9.-]{2,30}$/],['name',40,/^[A-Za-z0-9][ A-Za-z0-9-]{0,11}$/],['author',56,/^[A-Za-z0-9][ A-Za-z0-9_.-]{0,30}$/]]){
  check(typeof o[k]==='string'&&re.test(o[k]),k+' must match '+re);h.write(o[k],pos);
 }
 h.writeUInt32LE(integer(o.version,1,2147483647,'version'),88);
 check(typeof o.color==='string'&&/^#[0-9a-fA-F]{6}$/.test(o.color),'color must be #RRGGBB');
 h.write(o.color.slice(1),92,'hex');
 let offset=95;
 for(const [section,list,min,max] of [['tuning',tuning,90,110],['damage',attacks,80,120]]){
  keys(o[section],list,section);
  for(const k of list)h[offset++]=integer(o[section][k],min,max,section+'.'+k);
 }
 keys(o.clips,clips,'clips');
 for(const k of clips){
  const seq=o.clips[k];check(Array.isArray(seq)&&seq.length===6,k+' needs six frame indices');
  for(const n of seq)h[offset++]=integer(n,0,35,k);
 }
 return h;
}
function crc(b){
 let c=0xffffffff;
 const table=Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);return v});
 for(let i=0;i<b.length;i++)if(i<252||i>=256)c=table[(c^b[i])&255]^(c>>>8);
 return (~c)>>>0;
}
function pixels(data,manifest){
 const report=[];
 for(let i=0;i<36;i++){
  let left=192,top=192,right=-1,bottom=-1,area=0;
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){
   const at=((Math.floor(i/6)*192+y)*1152+(i%6)*192+x)*4;
   if(data[at+3]<96)continue;
   area++;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  const label='pose '+i+' ('+poseNames[i]+')';
  check(area>=400,label+' is empty or too small');
  check(left>=2&&right<=189&&top>=2&&bottom<=189,label+' touches a cell edge');
  check(bottom>=159&&bottom<=171,label+' bottom y='+bottom+', align to 165 (+/-6)');
  if(manifest.clips.idle.includes(i))check(top>=45&&top<=90&&left>=32&&right<=159,label+' idle must fit the portrait frame');
  report.push({i,pose:poseNames[i],left,top,right,bottom,area});
 }
 return report;
}
function compile(dir){
 const obj=JSON.parse(file(path.join(dir,'fighter.json'),32768));
 const h=header(obj);
 const raw=file(path.join(dir,'poses.png'),8388608);
 check(raw.length>=33&&raw.readUInt32BE(16)===1152&&raw.readUInt32BE(20)===1152&&raw[24]===8&&raw[25]===6&&raw[28]===0,'poses.png must be 1152x1152, 8-bit RGBA, non-interlaced');
 const img=png.PNG.sync.read(raw);
 check(img.width===1152&&img.height===1152&&img.data.length===bytes-256,'Bad decoded sheet');
 const report=pixels(img.data,obj);
 const bin=Buffer.concat([h,img.data]);bin.writeUInt32LE(crc(bin),252);
 return {obj,report,bin};
}
function verify(bin){
 check(bin.length===bytes&&bin.subarray(0,8).equals(magic),'Bad package size or version');
 check(bin.readUInt32LE(252)===crc(bin),'Checksum mismatch');
 const text=(at,len)=>bin.subarray(at,at+len).toString('latin1').split('\0')[0];
 let offset=95;
 const values=(list,n)=>Object.fromEntries(list.map(k=>[k,n===1?bin[offset++]:Array.from(bin.subarray(offset,(offset+=n)))]));
 const obj={format:1,kit:kits[bin[223]],id:text(8,32),name:text(40,16),author:text(56,32),version:bin.readUInt32LE(88),color:'#'+bin.subarray(92,95).toString('hex'),tuning:values(tuning,1),damage:values(attacks,1),clips:values(clips,6)};
 check(header(obj).subarray(0,252).equals(bin.subarray(0,252)),'Noncanonical header');
 pixels(bin.subarray(256),obj);return obj;
}
function creatorCheck(obj,bin){
 for(const template of templates){
   const dir=path.join(root,template),starter=compile(dir);
   audit(obj,bin,starter.bin,poseNames,prepare(path.join(dir,'poses.png'),poseNames,starter.obj.clips),template);
  }
  console.log('Creator preflight passed for '+obj.kit);
}
function PR(cmd,input,dest){
 check(input,'Supply a fighter directory');
 if(cmd==='review'){
  check(!fs.lstatSync(input).isSymbolicLink(),'Expected a regular directory');
  check(fs.readdirSync(input).sort().join('/')==='fighter.json/poses.png','Only fighter.json and poses.png belong in the submission');
 }
 for(const name of ['fighter.json','poses.png'])check(fs.lstatSync(path.join(input,name)).isFile(),'Expected regular file '+name);
 const {bin,obj}=compile(input);
 verify(bin);
 check(!obj.id.endsWith('.')&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])([.]|$)/.test(obj.id),'Choose a portable folder ID');
 if(cmd==='review')check(path.basename(path.resolve(input))===obj.id,'Directory name must equal fighter ID');
 creatorCheck(obj,bin);
 const hash=createHash('sha256').update(bin).digest('hex');
 if(cmd==='review'){console.log('PASS',obj.id,hash);return}
 check(dest&&!fs.existsSync(dest),'Specify a new output directory');
 const rel='community/fighters/'+obj.id;
 const folder=path.join(dest,rel);
 fs.mkdirSync(folder,{recursive:true});
 fs.writeFileSync(path.join(folder,'fighter.json'),JSON.stringify(obj,null,2)+'\n',{flag:'wx'});
 fs.writeFileSync(path.join(folder,'poses.png'),png.PNG.sync.write({width:1152,height:1152,data:bin.subarray(256)}),{flag:'wx'});
 check(compile(folder).bin.equals(bin),'Submission does not reproduce the validated package');
 const body=[
  '# Add '+obj.name+' (v'+obj.version+')','',
  'Creator: '+obj.author,'','Fighter ID: `'+obj.id+'`','',
  'Kit: `'+obj.kit+'` � Format: `CLASHF01`','',
  'Rebuilt package SHA-256: `'+hash+'`','',
  '## Design','Describe play style, strengths, weaknesses and tuning changes.','',
  '## Art and credit','List artists, tools, AI assistance if any, and permissions for contributed material.','',
  '## Checks','- [x] SDK submission checks passed.',
  '- [ ] I have permission to contribute this work for use and distribution in Clash.',
  '- [ ] I reviewed sprite poses, timing and hitboxes in Practice.',
  '- [ ] I tested a mirror match and a built-in opponent.',
  '','Game build and test results (include anything untested):','',
  'Attach a gameplay screenshot or clip here.',''
 ];
 fs.writeFileSync(path.join(dest,'PR.md'),body.join('\n'),{flag:'wx'});
 console.log('Copy only '+rel+' into the game fork. Edit PR.md separately for the pull request body.');
}
function run([cmd,input,dest,slot]){
 if(cmd==='submit'||cmd==='review'){PR(cmd,input,dest);return}
 if(cmd==='prepare'){
  check(input&&dest&&slot&&!fs.existsSync(slot),'Supply manifest, artwork and a new output folder');
  const obj=JSON.parse(file(input,32768));header(obj);
  const raw=prepare(dest,poseNames,obj.clips);
  pixels(png.PNG.sync.read(raw).data,obj);
  fs.mkdirSync(slot,{recursive:true});
  fs.writeFileSync(path.join(slot,'fighter.json'),JSON.stringify(obj,null,2),{flag:'wx'});
  fs.writeFileSync(path.join(slot,'poses.png'),raw,{flag:'wx'});
  console.log('Prepared '+slot+' using one shared scale. Inspect poses.png before release.');
  return;
 }
 if(cmd==='split'||cmd==='join'){poseFiles(cmd,input,dest,poseNames);return}
 if(cmd==='playtest'){
  const {bin}=compile(input);verify(bin);
  const exe=path.resolve(dest||'','Clash.exe');
  check(dest&&fs.existsSync(exe),'Specify the trusted game directory containing Clash.exe');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ClashTest-'));
  const file=path.join(dir,'preview.clashfighter');
  try{
   fs.writeFileSync(file,bin);
   const result=spawnSync(exe,[],{cwd:path.dirname(exe),stdio:'inherit',env:{...process.env,CLASH_PREVIEW_FILE:file}});
   if(result.error)throw result.error;
   check(result.status===0,'Clash exited with code '+result.status);
  }finally{fs.rmSync(file,{force:true});fs.rmdirSync(dir)}
  return;
 }
 if(cmd==='kits'){for(const [i,k] of kits.entries())console.log(k,templates[i]);return}
 if(cmd==='new'){
  check(input&&!fs.existsSync(input),'Choose a new directory');
  const key=(dest||'wind').toLowerCase().replace(/-v1$/,'')+'-v1';
  check(kits.includes(key),'Choose wind, brawler, sword or shooter');
  const template=templates[kits.indexOf(key)];
  fs.cpSync(path.join(root,template),input,{recursive:true,errorOnExist:true,force:false});
  console.log('Copied '+template+' ('+key+'). Change id, name and author before sharing.');return;
 }
 if(cmd==='check'||cmd==='pack'||cmd==='release'){
  const {bin,obj,report}=compile(input);verify(bin);
  console.log('PASS',obj.name,obj.kit,'36 poses, 102 mapped frames, 26 tuning values');
  if(cmd==='release')creatorCheck(obj,bin);
  if(cmd==='pack'||cmd==='release'){
   const output=dest||'build';fs.mkdirSync(output,{recursive:true});
   const base=path.join(output,obj.id+'-v'+obj.version);
   fs.writeFileSync(base+'.clashfighter',bin);fs.writeFileSync(base+'.report.json',JSON.stringify({sha256:createHash('sha256').update(bin).digest('hex'),poses:report},null,2));
   fs.writeFileSync(base+'.zip',share(bin));
   console.log(base+'.clashfighter',base+'.zip');
  }
  return;
 }
 if(cmd==='inspect'||cmd==='install'){
  const bin=file(input,bytes); const obj=verify(bin);
  console.log(obj.id,obj.name,obj.kit,'by',obj.author,'v'+obj.version,createHash('sha256').update(bin).digest('hex'));
  if(cmd==='install'){
   check(fs.existsSync(path.join(dest,'Clash.exe')),'Choose the folder containing Clash.exe');
   const dir=path.join(dest,'fighters');fs.mkdirSync(dir,{recursive:true});
   const index=integer(Number(slot),1,12,'slot');
   for(let i=1;i<=12;i++){
    const p=path.join(dir,String(i).padStart(2,'0')+'.clashfighter');
    if(fs.existsSync(p))check(!file(p,bytes).subarray(8,40).equals(bin.subarray(8,40)),'Duplicate ID in '+p);
   }
   const target=path.join(dir,String(index).padStart(2,'0')+'.clashfighter');
   fs.writeFileSync(target,bin,{flag:'wx'});console.log('Installed',target,'Restart Clash and choose Community.');
  }
  return;
 }
 throw Error('node clash.mjs submit DIR NEW_OUT | review FIGHTER_DIR | prepare JSON RAW NEW_DIR | release DIR [OUT] | kits | new DIR [STYLE] | split SHEET DIR | join DIR SHEET | check DIR | playtest DIR GAME_DIR | pack DIR [OUT] | inspect FILE | install FILE GAME_DIR SLOT');
}
try{run(process.argv.slice(2))}catch(e){console.error('ERROR:',e.message);process.exitCode=1}
