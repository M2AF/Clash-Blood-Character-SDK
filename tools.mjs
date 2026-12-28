import {deflateRawSync} from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import png from './vendor/pngjs/lib/png.js';
import crc from './vendor/pngjs/lib/crc.js';

// Minimal deterministic ZIP with exactly one fixed, flat member.
export function share(data){
 const name=Buffer.from('fighter.clashfighter'), packed=deflateRawSync(data,{level:9});
 const h=Buffer.alloc(30),d=Buffer.alloc(46),end=Buffer.alloc(22);
 h.writeUInt32LE(0x04034b50); h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);
 h.writeUInt16LE(33,12);h.writeUInt32LE(crc.crc32(data)>>>0,14);
 h.writeUInt32LE(packed.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(name.length,26);
 d.writeUInt32LE(0x02014b50);d.writeUInt16LE(20,4);h.copy(d,6,4,30);
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);
 end.writeUInt32LE(d.length+name.length,12);end.writeUInt32LE(h.length+name.length+packed.length,16);
 return Buffer.concat([h,name,packed,d,name,end]);
}
export function poseFiles(cmd,input,out,names){
 if(!input||!out||fs.existsSync(out))throw Error('Supply input and a fresh output path');
 const split=cmd==='split';
 function load(p,n){
  const raw=fs.readFileSync(p);
  if(raw.length>8388608||raw.readUInt32BE(16)!==n||raw.readUInt32BE(20)!==n)throw Error('Expected '+n+' square PNG at '+p);
  const img=png.PNG.sync.read(raw);
  if(img.width!==n||img.height!==n)throw Error('Wrong size '+p);
  return img;
 }
 const sheet=split?load(input,1152):new png.PNG({width:1152,height:1152});
 if(split)fs.mkdirSync(out,{recursive:true});
 for(let i=0;i<36;i++){
  const filename=path.join(split?out:input,String(i).padStart(2,'0')+'-'+names[i]+'.png');
  const tile=split?new png.PNG({width:192,height:192}):load(filename,192);
  const x=i%6*192,y=Math.floor(i/6)*192;
  for(let r=0;r<192;r++){
   const a=((y+r)*1152+x)*4,b=r*192*4;
   if(split)sheet.data.copy(tile.data,b,a,a+768);else tile.data.copy(sheet.data,a,b,b+768);
  }
  if(split)fs.writeFileSync(filename,png.PNG.sync.write(tile),{flag:'wx'});
 }
 if(!split)fs.writeFileSync(out,png.PNG.sync.write(sheet),{flag:'wx'});
}
