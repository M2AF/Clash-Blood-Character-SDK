// Mechanical registration of finished artwork. Preserve lateral motion and
// use one scale across the set. Never redraw, stretch or fill a missing pose.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import png from './vendor/pngjs/lib/png.js';
const {PNG}=png;
function load(file,limit){
 const size=fs.statSync(file).size;
 if(size<33||size>64*1024*1024)throw Error('Bad source size: '+file);
 const raw=fs.readFileSync(file);
 const w=raw.readUInt32BE(16),h=raw.readUInt32BE(20);
 if(w<96||w>limit||h!==w||raw[24]!==8||raw[25]!==6)throw Error('Expected square 8-bit RGBA PNG up to '+limit+'px: '+file);
 const image=PNG.sync.read(raw);
 if(image.width!==w||image.height!==h)throw Error('Invalid dimensions');
 return image;
}
// Locate slightly displaced gutters without cutting through opaque artwork.
function gutter(img,j,vertical=false,lo=0,hi=img.width){
 const w=img.width,nominal=Math.round(j*w/6);
 if(j===0||j===6)return nominal;
 for(let r=0;r<=Math.floor(w/48);r++)for(const pos of [nominal-r,nominal+r]){
  let empty=true;
  for(let n=lo;n<hi;n++){
   const k=4*(vertical?n*w+pos:pos*w+n)+3;
   if(img.data[k]>=96||img.data[k-(vertical?4:4*w)]>=96){empty=false;break}
  }
  if(empty)return pos;
 }
 return nominal;
}
export function prepare(src,names,clips){
 const folder=fs.statSync(src).isDirectory();
 const atlas=folder?null:load(src,6144);
 const poses=[],errors=[];
 for(let i=0;i<36;i++){
  const label=String(i).padStart(2,'0')+'-'+names[i];
  const img=atlas??load(path.join(src,label+'.png'),1024);
  const w=img.width;
  const col=i%6,row=Math.floor(i/6);
  const y0=folder?0:gutter(img,row),y1=folder?w:gutter(img,row+1);
  const x0=folder?0:gutter(img,col,true,y0,y1),x1=folder?w:gutter(img,col+1,true,y0,y1);
  const cx=folder?w/2:(col+0.5)*w/6;
  let left=x1,right=x0,top=y1,bottom=y0,count=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   if(img.data[4*(y*w+x)+3]<96)continue;
   left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);count++;
  }
  if(!count)errors.push(label+' is empty');
  else if(left===x0||top===y0||right===x1-1||bottom===y1-1)errors.push(label+' needs transparent gutters');
  if(folder&&i&&poses[0].img.width!==w)errors.push(label+' has a different canvas size');
  poses.push({img,x0,y0,x1,y1,cx,left,right,top,bottom});
 }
 if(errors.length)throw Error(errors.join('\n'));
 const idle=clips.idle.map(i=>poses[i]);
 const shift=idle.reduce((a,p)=>a+(p.left+p.right+1)/2-p.cx,0)/idle.length;
 const height=p=>p.bottom+1-p.top;
 const reach=p=>Math.max(p.cx+shift-p.left,p.right+1-p.cx-shift);
 const scale=Math.min(105/height(idle[0]),...poses.map(p=>Math.min(162/height(p),92/reach(p))),...idle.map(p=>Math.min(118/height(p),62/reach(p))));
 if(idle.some(p=>height(p)*scale<78))throw Error('Idle is too small compared to other poses. Check stray pixels and consistent character sizes.');
 const dst=new PNG({width:1152,height:1152,fill:true});
 for(const [i,p] of poses.entries()){
  const {img,x0,y0,x1,y1,cx,bottom}=p;
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){
   const sx=cx+shift+(x-96)/scale,sy=bottom+1+(y-166)/scale;
   const ex=sx+1/scale,ey=sy+1/scale;
   let r=0,g=0,b=0,a=0;
   for(let v=Math.max(y0,Math.floor(sy));v<Math.min(y1,ey);v++){
    for(let u=Math.max(x0,Math.floor(sx));u<Math.min(x1,ex);u++){
     const k=4*(v*img.width+u);
     const weight=(Math.min(u+1,ex)-Math.max(u,sx))*(Math.min(v+1,ey)-Math.max(v,sy))*img.data[k+3];
     a+=weight;r+=weight*img.data[k];g+=weight*img.data[k+1];b+=weight*img.data[k+2];
    }
   }
   const d=4*((Math.floor(i/6)*192+y)*1152+i%6*192+x);
   if(a*scale*scale>=16){dst.data[d]=Math.round(r/a);dst.data[d+1]=Math.round(g/a);dst.data[d+2]=Math.round(b/a);dst.data[d+3]=Math.round(a*scale*scale)}
  }
 }
 return PNG.sync.write(dst);
}
function hashes(buf){
 return Array.from({length:36},(_,i)=>{
  const hash=createHash('sha256');
  for(let y=0;y<192;y++){
   const k=4*((Math.floor(i/6)*192+y)*1152+i%6*192);
   const line=Buffer.from(buf.subarray(k,k+768));
   for(let x=0;x<768;x+=4)if(line[x+3]<16)line.fill(0,x,x+4);
   hash.update(line);
  }
  return hash.digest('hex');
 });
}
export function audit(obj,bin,starter,names,preparedStarter){
 const errors=[],tiles=hashes(bin.subarray(256)),original=new Set([...hashes(starter.subarray(256)),...hashes(PNG.sync.read(preparedStarter).data)]);
 if(obj.id==='clash.relay'||obj.author==='Clash SDK'||obj.name==='Relay')errors.push('Change the starter ID, name and author.');
 const copies=tiles.flatMap((h,i)=>original.has(h)?[names[i]]:[]);
 if(copies.length)errors.push('Exact Relay art remains: '+copies.join(', '));
 const used=new Set(Object.values(obj.clips).flat().map(i=>tiles[i]));
 if(used.size<30)errors.push('Only '+used.size+' distinct poses used. Aim for 30 or more.');
 for(const [name,seq] of Object.entries(obj.clips)){
  const min=name==='run'?4:2;
  if(new Set(seq.map(i=>tiles[i])).size<min)errors.push(name+' needs '+min+' visually distinct source files.');
 }
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Creator preflight passed for '+used.size+' distinct mapped poses. Review movement and art in-game.');
}
