import {art,nailPath,swatchNail} from './polish.js';
import {fingers,nailHeight} from './recipe.js';

const lights={
  Studio: {tint:[1,.98,.97],dir:[-.48,-.36,.8],ambient:.58,power:.57,shine:1,blur:1,back:'#f3e5dd'},
  Sunlight:{tint:[1.09,1.02,.91],dir:[-.54,-.56,.63],ambient:.52,power:.92,shine:1.6,blur:2.3,back:'#ffebd1'},
  Shade:{tint:[.86,.94,1.06],dir:[.26,-.45,.86],ambient:.55,power:.38,shine:.42,blur:.23,back:'#dae0ea'},
  Warm:{tint:[1.14,.92,.71],dir:[.48,-.45,.75],ambient:.48,power:.64,shine:1,blur:.85,back:'#efcaa7'}
};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const norm=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
const radians=d=>d*Math.PI/180;
const side=480;
// Bake pigment and artwork once. The optical effects depend on view and light.
function pigment(d){
  const map=document.createElement('canvas');
  map.width=384;map.height=640;
  const c=map.getContext('2d');
  c.translate(192,640);c.scale(-3.84,-6.4);
  c.clip(nailPath(d.shape));art(c,d,true);
  return c.getImageData(0,0,map.width,map.height).data;
}
// Ray cast an orthographic view of a doubly curved nail. In local coordinates
// the surface is z = .17 - ax² - by². The nearer root is the visible surface.
export function surface(yaw,pitch,w,h){
  const ca=Math.cos(radians(yaw)),sa=Math.sin(radians(yaw)),cb=Math.cos(radians(pitch)),sb=Math.sin(radians(pitch));
  // Scale the transverse arch with nail width. Keep the lengthwise arch shallow.
  const a=.36/w,b=.065/(h*h),dx=-sa*cb,dy=sb,dz=ca*cb,A=a*dx*dx+b*dy*dy;
  const out={};
  return (s,t)=>{
    const x0=ca*s+sa*sb*t,y0=cb*t,z0=sa*s-ca*sb*t;
    const B=2*(a*x0*dx+b*y0*dy)+dz,C=a*x0*x0+b*y0*y0+z0-.17,det=B*B-4*A*C;
    if(det<0)return;
    const z=A<1e-9?-C/B:(Math.sqrt(det)-B)/(2*A);
    const x=x0+dx*z,y=y0+dy*z;
    if(Math.abs(x)>=w||Math.abs(y)>=h)return;
    const u=2*a*x,v=2*b*y,len=norm(u,v,1);
    out.u=.5+x/(2*w);out.v=.5+y/(2*h);
    out.x=(ca*u+sa)/len;out.y=(cb*v-sb*(ca-sa*u))/len;out.z=(sb*v+cb*(ca-sa*u))/len;
    return out;
  };
}
function render(canvas,d,tex,yaw,pitch,light,shadow){
  const w=d.width/200,h=nailHeight(d)/2,scale=side*.415/Math.max(h,.76);
  const {dir:[lx,ly,lz],tint,ambient,power,shine,blur,back}=lights[light];
  const intersect=surface(yaw,pitch,w,h);
  const matte=d.finish==='Matte',satin=d.finish==='Satin',metal=d.finish==='Chrome';
  const reflective=d.texture==='Shimmer'||d.finish==='Glitter'||d.art==='Flakes';
  const focus=(matte?9:satin?32:metal?85:210)*blur;
  const opacity=d.opacity/100,base=[237,184,166];
  const layer=document.createElement('canvas');
  layer.width=layer.height=side;
  const ctx=layer.getContext('2d'),frame=ctx.createImageData(side,side),rgba=frame.data;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const s=(x-side/2)/scale,t=(y-side/2)/scale;
    const p=intersect(s,t);if(!p)continue;
    const k=(Math.floor(p.v*640)*384+Math.floor(p.u*384))*4;
    if(!tex[k+3])continue;
    const off=(y*side+x)*4;
    const dot=Math.max(0,lx*p.x+ly*p.y+lz*p.z);
    const lit=shadow?clamp(.5-(t-s*.48-.13)*(light==='Sunlight'?36:6),0,1):1;
    const diffuse=(ambient+lit*dot*power)*(.63+.37*p.z)*(1-.21*Math.pow(Math.abs(p.v*2-1),5));
    const rx=2*p.z*p.x,ry=2*p.z*p.y,rz=2*p.z*p.z-1;
    const falloff=light==='Studio'? .29:1;
    const distance=(rx-lx)**2+(ry-ly)**2*falloff+(rz-lz)**2*.32;
    let spec=(Math.exp(-distance*focus*.24)+Math.exp(-distance*focus*.025)*.24)*(matte?.13:satin?.37:.9);
    if(light==='Studio'&&!matte){
      // A softbox and a smaller edge strip travel across the curved surface.
      spec*=.78+.18*Math.cos((ry+.32)*10);
      spec+=.19*Math.exp(-((rx-.75)**2)*180-((ry+.1)**2)*7)*Math.max(0,rz);
    }
    if(metal)spec+=.6*Math.pow(.5+.5*Math.cos((ry+rx*.38)*8),3);
    if(d.texture==='Cat eye')spec+=.65*Math.exp(-((rx*.7+ry+.14)**2)*17);
    if(reflective){
      const phase=Math.sin(k*2.017)*997+rx*7+ry*4;
      if(Math.sin(phase)>.987)spec+=Math.max(0,Math.cos(phase*29))*(light==='Sunlight'?1.2:.65);
    }
    spec=lit*spec*shine+Math.pow(1-p.z,4)*.28;
    for(let i=0;i<3;i++){
      const pigment=tex[k+i]*opacity+base[i]*(1-opacity);
      const iridescence=d.texture==='Aurora'?33*(1+Math.cos(rx*4+ry*2+i*2.1)):0;
      rgba[off+i]=((pigment+iridescence)*diffuse+250*spec)*tint[i];
    }
    rgba[off+3]=tex[k+3];
  }
  ctx.putImageData(frame,0,0);
  const c=canvas.getContext('2d');
  c.clearRect(0,0,side,side);
  const rim=document.createElement('canvas');rim.width=rim.height=side;
  const r=rim.getContext('2d');r.drawImage(layer,0,0);r.globalCompositeOperation='source-atop';
  r.fillStyle='#2d07177d';r.fillRect(0,0,side,side);
  for(let i=9;i>0;i--)c.drawImage(rim,-i*Math.sin(radians(yaw)),i*Math.sin(radians(pitch))*Math.cos(radians(yaw)));
  c.drawImage(layer,0,0);
  canvas.parentElement.style.background='radial-gradient(ellipse at 40% 20%, #fff9, transparent 75%), '+back;
  canvas.style.filter='drop-shadow('+(-lx*18)+'px '+(-ly*28)+'px '+(light==='Sunlight'?3:12)+'px #35132738)';
}
export function lightStudy(open,set,selected){
  let index=Math.max(0,selected<0?1:selected),light='Studio',texture,drag,frame;
  open('Light & angle',`<div class="material"><canvas id="model" width="${side}" height="${side}" role="img" aria-label="Drag to rotate the 3D nail sample"></canvas>
    <span>Drag to rotate</span></div>
    <div id="views" class="options"><button class="choice">Front view</button><button class="choice">Three-quarter</button><button class="choice">Side view</button></div>
    <div class="ranges pair"><label>Turn <output></output><input id="turn" aria-label="Turn" type="range" min="-76" max="76" value="-3"></label><label>Tilt <output></output><input id="tilt" aria-label="Tilt" type="range" min="-48" max="48" value="8"></label></div>
    <div class="label light-label"><h3>Lighting</h3><label><input id="shadow" type="checkbox"> Cast shadow</label></div>
    <div class="options" id="lights">${Object.keys(lights).map(l=>'<button class="choice">'+l+'</button>').join('')}</div>
    <div class="options" id="studies">${fingers.map(f=>'<button class="choice"><canvas></canvas>'+f+'</button>').join('')}</div>
    <p class="note" id="material-note"></p>`,'study');
  const q=s=>document.querySelector('#body '+s);
  const c=q('#model'),turn=q('#turn'),tilt=q('#tilt');
  function update(){
    for(const input of [turn,tilt])input.previousElementSibling.value=input.value+'°';
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{if(c.isConnected)render(c,set[index],texture,+turn.value,+tilt.value,light,q('#shadow').checked)});
  }
  function select(i){
    index=i;texture=pigment(set[i]);
    [...q('#studies').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const d=set[i];
    q('#material-note').textContent=d.length+' '+d.shape.toLowerCase()+' · '+d.finish+' · '+d.art+'. Simulated polish on a curved 3D sample. Actual color and fit will vary.';
    update();
  }
  [...q('#studies').children].forEach((b,i)=>{swatchNail(b.firstChild,set[i]);b.onclick=()=>select(i)});
  [...q('#lights').children].forEach(b=>{
    b.setAttribute('aria-pressed',light===b.textContent);
    b.onclick=()=>{light=b.textContent;for(const other of b.parentElement.children)other.setAttribute('aria-pressed',other===b);update()};
  });
  turn.oninput=tilt.oninput=q('#shadow').onchange=update;
  [...q('#views').children].forEach((b,i)=>{
    b.onclick=()=>{turn.value=[0,45,76][i];tilt.value=0;update()};
  });
  c.onpointerdown=e=>{drag=[e.clientX,e.clientY,+turn.value,+tilt.value];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{
    if(!drag)return;
    turn.value=drag[2]+(e.clientX-drag[0])*.55;tilt.value=drag[3]-(e.clientY-drag[1])*.5;update();
  };
  c.onlostpointercapture=()=>drag=null;
  select(index);
}
