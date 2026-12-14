import {fingers} from './recipe.js';
import {paintNail} from './polish.js';

export async function readImage(file){
  if(file.size>20*1024*1024)throw Error('Please choose a photo smaller than 20 MB.');
  if(!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type))throw Error('Choose a JPG, PNG or WebP image.');
  const url=URL.createObjectURL(file);
  try {
    const img=new Image();img.src=url;await img.decode();
    const c=document.createElement('canvas'),s=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
    c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);
    if(Math.min(c.width,c.height)<100)throw Error();
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
    return c;
  }catch {throw Error('This photo could not be read. Try a larger JPG, PNG or WebP image.')}
  finally {URL.revokeObjectURL(url)}
}
export function sample(c,x,y,r){
  x=Math.min(c.width-1,Math.max(0,Math.round(x)));y=Math.min(c.height-1,Math.max(0,Math.round(y)));
  const left=Math.max(x-r,0),top=Math.max(y-r,0);
  const bytes=c.getContext('2d').getImageData(left,top,Math.min(c.width,x+r+1)-left,Math.min(c.height,y+r+1)-top).data;
  const rgb=[0,0,0];
  for(let i=0;i<bytes.length;i+=4)for(let j=0;j<3;j++)rgb[j]+=bytes[i+j];
  return rgb.map(n=>Math.round(n*4/bytes.length));
}
export function handInfo(hand,photos,hands){
  const nails=hand.nails||hands[hand.id];
  let c=hand.photo;
  if(!c){
    c=document.createElement('canvas');c.width=c.height=1254;
    c.getContext('2d',{willReadFrequently:true}).drawImage(photos[hand.id],0,0);
  }
  let level=0,ratio=0;
  for(const [x,y,w,a,len] of nails){
    const theta=a*Math.PI/180;
    const [r,g,b]=sample(c,x+Math.sin(theta)*w*.6,y-Math.cos(theta)*w*.6,Math.round(w*.2));
    level+=(.299*r+.587*g+.114*b)/nails.length;
    ratio+=len/w/nails.length;
  }
  return {level,ratio,id:hand.id};
}
let detector;
async function init(){
  const {HandLandmarker}=await import('./vision/vision_bundle.mjs');
  const path=file=>new URL(file,import.meta.url).href;
  const base=path('vision/wasm/vision_wasm_internal');
  return HandLandmarker.createFromOptions({wasmLoaderPath:base+'.js',wasmBinaryPath:base+'.wasm'},{
    baseOptions:{modelAssetPath:path('assets/hand_landmarker.task')},
    runningMode:'IMAGE',numHands:1,minHandDetectionConfidence:.29,minHandPresenceConfidence:.33
  });
}
export async function detect(c) {
  const model=await (detector ||=init().catch(e=>{detector=null;throw e}));
  let marks=model.detect(c).landmarks[0];
  let pts, retry=false;
  if(marks)pts=marks.map(pt=>[pt.x*c.width,pt.y*c.height]);
  else {
    // Retry with margin around hands that touch the frame.
    retry=true;
    const buffer=document.createElement('canvas');
    buffer.width=buffer.height=896;
    const ctx=buffer.getContext('2d'),scale=620/Math.max(c.width,c.height);
    const left=(896-c.width*scale)/2,top=(896-c.height*scale)/2;
    ctx.fillStyle='#c9bdb2';ctx.fillRect(0,0,896,896);
    ctx.drawImage(c,left,top,c.width*scale,c.height*scale);
    marks=model.detect(buffer).landmarks[0];
    if(!marks){
      ctx.translate(896,896);ctx.rotate(Math.PI);
      ctx.drawImage(c,left,top,c.width*scale,c.height*scale);
      const flipped=model.detect(buffer).landmarks[0];
      marks=flipped?.map(({x,y})=>({x:1-x,y:1-y}));
    }
    if(!marks)return [];
    pts=marks.map(pt=>[(pt.x*896-left)/scale,(pt.y*896-top)/scale]);
  }
  const palm=Math.hypot(pts[5][0]-pts[17][0],pts[5][1]-pts[17][1]);
  const cropped=pts[0][0]<0||pts[0][0]>c.width||pts[0][1]<0||pts[0][1]>c.height;
  const nails=[4,8,12,16,20].flatMap((i,finger)=>{
    if((cropped||retry)&&i===4)return [];
    const [x,y]=pts[i], [jx,jy]=pts[i-1];
    if(x<0||y<0||x>c.width||y>c.height)return [];
    const dist=Math.hypot(x-jx,y-jy);
    if(dist<palm*.105)return [];
    const w=palm*[.183,.179,.194,.174,.146][finger];
    const len=Math.min(Math.max(.66*dist,w*1.09),w*1.31);
    const angle=Math.atan2(jx-x,y-jy);
    // The last landmark is typically inside the finger pad. Place the free
    // edge beyond it, accounting for perspective on a foreshortened thumb.
    const travel=len-w*(finger===0 ? .59 : .55);
    return [[x+Math.sin(angle)*travel,y-Math.cos(angle)*travel,w,angle*180/Math.PI,len,finger]];
  });
  return nails;
}
export function editFit(root,photo,preset,d,message,done){
  const nails=preset.map(p=>[...p]);
  let idx=nails.length-1,placing=!nails.length,drag=null;
  const unit=Math.min(photo.width,photo.height);
  const q=s=>root.querySelector(s);
  root.innerHTML=`<p class="note" id="fit-tip"></p>
    <canvas id="fit" aria-label="Tap the center of a nail to fit polish"></canvas>
    <div class="fit-actions"><button class="choice" id="add">+ Add nail</button><button class="choice" id="next">Next nail</button><button class="choice" id="remove">Remove nail</button></div>
    <label class="assign">Selected finger <select id="assign">${fingers.map((name,i)=>`<option value="${i}">${name}</option>`).join("")}</select></label>
    <div class="ranges"><label>Width<input type="range" id="width" min="0.01" max=".21" step=".001"></label>
    <label>Length<input id="size" type="range" min=".012" max=".3" step=".001"></label><label>Angle<input type="range" id="angle" min="-180" max="180" step="1"></label></div>
    <button class="primary" id="accept">Try on nails</button>`;
  const c=q('#fit'),ctx=c.getContext('2d');
  c.width=photo.width;c.height=photo.height;
  const center=([x,y,w,a,l])=>[x-Math.sin(a*Math.PI/180)*l*.5,y+Math.cos(a*Math.PI/180)*l*.5];
  const move=(p,x,y)=>{
    const a=p[3]*Math.PI/180;
    p[0]=x+Math.sin(a)*p[4]*.5;p[1]=y-Math.cos(a)*p[4]*.5;
  };
  function render(){
    ctx.drawImage(photo,0,0);
    nails.forEach((p,i)=>{
      ctx.globalAlpha=i===idx ? .78 : .58;
      paintNail(ctx,p,{...d[p[5]],width:100,opacity:100,gems:[],length:'Short',shape:'Oval',art:'Solid'});
      ctx.globalAlpha=1;
      if(i===idx){
        const [x,y]=center(p);
        ctx.beginPath();ctx.ellipse(x,y,p[2]*.62,p[4]*.62,p[3]*Math.PI/180,0,2*Math.PI);
        ctx.lineWidth=unit*.009;ctx.strokeStyle='#642036bb';ctx.stroke();
        ctx.lineWidth=unit*.005;ctx.strokeStyle='white';ctx.stroke();
      }
    });
    q('#fit-tip').textContent=placing?'Tap the center of a nail to place it. Use Angle to point it toward the fingertip.':message;
    q('#assign').disabled=!nails.length;
    q('#assign').value=nails[idx]?.[5]??'';
    q('#accept').disabled=q('#remove').disabled=!nails.length;
    q('#next').disabled=nails.length<2;
    q('#add').disabled=nails.length>=5;
    q('#add').setAttribute('aria-pressed',placing);
    for(const [id,k] of [['width',2],['size',4],['angle',3]]){
      const range=q('#'+id);
      range.disabled=!nails.length;
      if(nails.length)range.value=nails[idx][k]/(k===3?1:unit);
    }
  }
  for(const [id,k] of [['width',2],['size',4],['angle',3]]){
    q('#'+id).oninput=e=>{
      const p=nails[idx],pos=center(p);p[k]=Number(e.target.value)*(k===3?1:unit);
      move(p,...pos);render();
    };
  }
  const point=e=>{
    const b=c.getBoundingClientRect();
    return [(e.clientX-b.x)*c.width/b.width,(e.clientY-b.y)*c.height/b.height];
  };
  c.onpointerdown=e=>{
    const [x,y]=point(e);
    const distances=nails.map(p=>{const [px,py]=center(p);return Math.hypot(px-x,py-y)});
    const nearest=distances.indexOf(Math.min(...distances));
    if(placing||(!nails.length)||(distances[nearest]>nails[nearest][2]*1.5&&nails.length<5)){
      const p=idx<0?[0,0,.07*unit,180,.088*unit]:[...nails[idx]];
      p[5]=fingers.findIndex((_,i)=>!nails.some(n=>n[5]===i));
      move(p,x,y);idx=nails.push(p)-1;placing=false;
      message='Drag to move. Tap another bare nail to add it, or adjust the selected nail below.';
    }else{idx=nearest}
    const pos=center(nails[idx]);drag=[pos[0]-x,pos[1]-y];
    c.setPointerCapture(e.pointerId);
    render();
  };
  c.onpointermove=e=>{
    if(!drag)return;
    const [x,y]=point(e);
    move(nails[idx],Math.min(c.width,Math.max(x+drag[0],0)),Math.min(c.height,Math.max(y+drag[1],0)));
    render();
  };
  c.onpointerup=c.onpointercancel=()=>drag=null;
  q('#add').onclick=()=>{placing=!placing||!nails.length;render()};
  q('#next').onclick=()=>{idx=(idx+1)%nails.length;placing=false;render()};
  q('#remove').onclick=()=>{nails.splice(idx,1);idx=nails.length-1;placing=!nails.length;render()};
  q('#assign').onchange=e=>{
    const target=Number(e.target.value),other=nails.find(n=>n[5]===target);
    if(other)other[5]=nails[idx][5];
    nails[idx][5]=target;render();
  };
  q('#accept').onclick=()=>done(nails);
  render();
}
