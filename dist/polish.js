import {initial,key,complete,geometry,accentFor,nailHeight} from './recipe.js';
export {key,initial};
// Nail positions are measured from the center of the cuticle. Angles run
// clockwise from the positive Y axis, lengths are for the natural nail.
export const hands = {
  natural: [[245,714,87,35,94],[332,924,87,31,105],[506,998,86,33,94],[756,935,65,30,75]],
  light: [[212,721,90,28,119],[327,923,92,25,123],[507,967,89,27,118],[747,926,70,26,101]],
  deep: [[434,912,76,-37,104],[709,972,92,-35,121],[898,928,90,-32,121],[990,726,86,-30,113]]
};
export const photos = {};
export function loadPhoto(name) {
  if(!photos[name]) {
    const img = new Image();
    img.src = 'assets/'+name+'.jpg';
    photos[name]=img;
  }
  return photos[name].decode();
}
const contours = {
  Almond:'C52 60 24 100 0 100 C-24 100 -52 60 -50 29',
  Oval:'C52 73 39 100 0 100 C-39 100 -52 73 -50 29',
  Square:'L49 95 Q49 100 41 100 L-41 100 Q-49 100 -49 95 L-50 29',
  Round:'L50 65 C50 112 -50 112 -50 65 L-50 29',
  Coffin:'C50 55 37 83 32 97 Q31 100 27 100 H-27 Q-31 100 -32 97 C-37 83 -50 55 -50 29',
  Squoval:'L49 77 Q49 100 20 100 H-20 Q-49 100 -49 77 L-50 29',
  Stiletto:'C50 51 14 92 1 100 H-1 C-14 92 -50 51 -50 29'
};
const paths = new Map();
export function nailPath(shape) {
  if (!paths.has(shape)) paths.set(shape,new Path2D('M-50 29 C-50 6 -30 0 0 0 S50 6 50 29 '+contours[shape]+' Z'));
  return paths.get(shape);
}
function g(c,vertical,colors) {
  const gr=vertical?c.createLinearGradient(0,0,0,100):c.createLinearGradient(-50,0,50,0);
  colors.forEach((col,i)=>gr.addColorStop(i/(colors.length-1),col));
  return gr;
}
function ellipse(c,x,y,w,h,color,angle=0) {
  c.fillStyle=color;
  c.beginPath(); c.ellipse(x,y,w,h,angle,0,Math.PI*2); c.fill();
}
function glow(c,x,y,w,h,color,angle=0) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(w,h);
  const gr=c.createRadialGradient(0,0,0,0,0,1);
  gr.addColorStop(0,color); gr.addColorStop(1,'#ffffff00');
  c.fillStyle=gr; c.fillRect(-1,-1,2,2); c.restore();
}
function flower(c,x,y,r,color) {
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*.4;
    ellipse(c,x+r*Math.cos(a),y+r*.56*Math.sin(a),r*.86,r*.4,color,a);
  }
  ellipse(c,x,y,r*.53,r*.32,'#e7af45');
}
function jewel(c,g){
  c.save();
  c.translate(g.x,g.y);
  c.scale(-g.size/100,-g.size/100/nailHeightSafe(c));
  c.rotate(g.angle*Math.PI/180);
  const outline={
    Heart:'M0 45 C-96 -10 -30 -66 0 -29 C30 -66 96 -10 0 45',
    Star:'M0 -56 L12 -14 52 -2 12 10 0 56 -12 10 -52 -2 -12 -14Z',
    Bow:'M0 0 Q-66 -63 -51 0 Q-55 56 0 4 Q55 56 51 0 Q66 -63 0 0',
    Bar:'M-46 -6 H46 Q52 0 46 6 H-46 Q-52 0 -46 -6',
    Crystal:'M-50 0L-34 -35 0 -50 35 -35 50 0 34 35 0 50 -35 35Z'
  }[g.kind];
  const path=new Path2D(outline||'');if(!outline)path.arc(0,0,46,0,Math.PI*2);
  const gr=c.createRadialGradient(-17,-21,1,0,0,56);
  ['#fff',g.color,'#361428',g.color].forEach((v,i)=>gr.addColorStop([0,.56,.88,1][i],v));
  c.fillStyle=gr;c.shadowColor='#280d1688';c.shadowBlur=3;c.shadowOffsetY=2;c.fill(path);
  c.shadowColor='transparent';c.strokeStyle='#fff7d8c9';c.lineWidth=3;c.stroke(path);
  if(g.kind==='Crystal')for(let i=0;i<8;i++){
    c.rotate(Math.PI/4);c.fillStyle=i%2?'#ffffff99':'#300d352b';c.fill(new Path2D('M0 -48 L16 -13 -16 -13Z'));
  }
  if(g.kind==='Bow')ellipse(c,0,0,10,12,'#ffe7c5');
  c.restore();
}
function nailHeightSafe(c){
  const t=c.getTransform();
  return Math.hypot(t.c,t.d)/Math.hypot(t.a,t.b);
}
export function art(c,d,flat=false) {
  const a=accentFor(d);
  const fill = color=>{c.fillStyle=color;c.fillRect(-52,-2,104,104)};
  if (d.art==='French') {
    fill(a);
    c.fillStyle=d.color;
    c.fill(new Path2D('M-55 43 Q0 115 55 43 V102 H-55 Z'));
  } else {
    fill(d.color);
    if(d.art==='Ombré') fill(g(c,true,[a,a+'bc',a+'1c',a+'00']));
    if(d.art==='Floral') { flower(c,-24,34,12,a);flower(c,13,58,14,a);flower(c,-12,78,6,a) }
    if(d.art==='Dots') for(let y=0;y<6;y++)for(let x=0;x<4;x++)ellipse(c,-48+x*29+14*(y%2),10+y*16,5.2,3.2,a);
    if(d.art==='Swirl') {
      c.lineWidth=8; c.strokeStyle=a;c.stroke(new Path2D('M60 9 C-95 50 60 54 -38 92'));
      c.lineWidth=3; c.strokeStyle='#ffcf73';c.stroke(new Path2D('M60 14 C-75 50 74 59 -28 97'));
    }
    if(d.art==='Hearts') {
      c.fillStyle=a;
      c.fill(new Path2D('M0 65 Q-45 47 -23 41 Q-10 37 0 45 Q10 37 23 41 Q45 47 0 65'));
    }
    if(d.art==='Aura') glow(c,0,45,50,49,a);
    if(d.art==='Gold tips') {
      c.fillStyle=g(c,false,['#9e5a1d','#fff3ae',d.accent||'#c48422','#fff4ab']);
      c.fill(new Path2D('M-52 53 Q0 118 52 53 V102 H-52 Z'));
    }
  }
  if(d.art==='Marble'){
    for(let i=0;i<4;i++){
      c.save();c.translate(i*34-40,0);
      for(const w of [17,6,1.5]){
        c.strokeStyle=a+(w>6?'1c':w>2?'47':'d9');c.lineWidth=w;
        c.stroke(new Path2D('M-30 105 C-36 85 2 75 -6 62 S28 32 9 19 L22 -5 M-3 55 Q-5 43 -24 49'));
      }
      c.restore();
    }
  }
  if(d.texture==='Jelly')fill(g(c,false,['#6d0a2011','#fff3ee5c','#79112b22']));
  if(d.texture==='Ceramic')fill(g(c,true,['#fff7f264','#fff8ed20','#fff8f642']));
  if(!flat&&d.texture==='Cat eye')glow(c,0,48,80,8,a+'d1',-.5);
  if(!flat&&d.texture==='Aurora')fill(g(c,false,['#ffb4ec77','#8fffee40','#fff57a70','#a591ff87']));
  if(d.art==='Flakes'||d.texture==='Shimmer'){
    let seed=17;
    const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    const flake=d.art==='Flakes';
    for(let i=0;i<(flake?44:650);i++){
      c.save();c.translate(rand()*100-50,rand()*100);c.rotate(rand()*6);
      c.fillStyle=flake?a+(i%2?'bb':'68'):'#fff4dc66';
      if(flake)c.fill(new Path2D('M-4 1L0 -2L3 -1L1 2Z'));else c.fillRect(-.7,-.4,1.4,.8);
      c.restore();
    }
  }
  if(!flat&&d.finish==='Chrome')fill(g(c,true,['#ffffffe0','#fff0de66','#15000f66','#fff9ebdd','#ffffff30','#29001388','#fffacd55','#fff9edbd']));
  if(d.finish==='Glitter'){
    let seed=141;
    const rng=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<520;i++){
      const r=rng()*1.6;
      ellipse(c,rng()*100-50,rng()*100,r,.6*r,rng()>.5?'#fff7e8cc':'#3c140d4d');
    }
    for(let i=0;i<9;i++)glow(c,rng()*90-45,12+rng()*78,6,3,'#ffffff');
  }
  if(flat){for(const gem of d.gems||[])jewel(c,gem);return}
  // The sidewalls darken toward the cuticle. Specular reflections sit on top of the art.
  fill(g(c,false,['#23070180','#1000033b','#38030010','#f77a7212','#fff4ea18','#fff4ea05','#3c070425','#3b030680']));
  fill(g(c,true,['#22000126','#00000000','#ffebd504','#1700001d']));
  if(d.finish==='Matte')glow(c,14,39,29,62,'#ffffff3b');
  else if(d.finish==='Satin')glow(c,-16,41,28,57,'#fff9e87e',-.04);
  else {
    glow(c,-21,38,13,48,'#ffffff26',-.05);
    glow(c,-21,26,6,17,'#ffffff9d',-.026);
    ellipse(c,-21,25,2.8,12,'#ffffffdd',-.026);
    glow(c,-20,52,4.8,23,'#ffffffc9',-.09);
    ellipse(c,-20,49,1.7,11,'#ffffff94',-.09);
    glow(c,-39,44,3,28,'#ffffff4c',-.02);
    glow(c,9,6,18,1.7,'#ffffff5f',.045);
  }
  for(const gem of d.gems||[])jewel(c,gem);
}
export function paintNail(c,p,d,icon=false) {
  const [x,y,size,angle,len]=p;
  const w=size*(d.width??100)/100;
  const extra = {Short:.045,Natural:.23,Medium:.62,Long:1.09}[d.length];
  const h = icon?len : len+size*extra;
  c.save();
  c.translate(x,y); c.rotate(angle*Math.PI/180); c.scale(w/100,h/100);
  const path=nailPath(d.shape);
  c.fillStyle=d.color;
  const px = c.getTransform();
  const unit = Math.hypot(px.a,px.b);
  c.shadowColor=icon?'#5c1a1447':'#32130370';
  c.shadowOffsetY=unit*(icon?4:6);c.shadowOffsetX=unit*-1;c.shadowBlur=unit*(icon?9:8);
  c.fill(path);
  c.shadowColor='transparent';
  c.clip(path);
  art(c,d);
  if((d.opacity??100)<100){
    c.fillStyle='rgba(239,187,169,'+(1-d.opacity/100)+')';
    c.fill(path);
  }
  c.lineWidth=2; c.strokeStyle='#3a150724'; c.stroke(path);
  c.restore();
}
export function draw(canvas,hand,d,before=false,width=1254) {
  const photo = hand.photo || photos[hand.id];
  const set=complete(d);
  const cherry = n=>hand.id==='natural'&&!before&&photos.cherry?.naturalWidth&&key({...n,note:''})===key(initial);
  const real=set.slice(1).every(cherry);
  const img = real?photos.cherry:photo;
  if(!img||!(img.naturalWidth||img.width))return;
  const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
  // Leave enough room for the longest extension. Keep this frame constant
  // during comparisons so the underlying fingers do not appear to move.
  let left=0,right=0,top=0,bottom=0;
  if(hand.photo)for(const [x,y,size,angle,len] of hand.nails){
    const dx=-Math.sin(angle*Math.PI/180),dy=Math.cos(angle*Math.PI/180);
    const tx=x+dx*(len+1.09*size),ty=y+dy*(len+1.09*size);
    const margin=size*.65;
    left=Math.max(left,Math.ceil(margin-tx));
    right=Math.max(right,Math.ceil(tx+margin-w));
    top=Math.max(top,Math.ceil(margin-ty));
    bottom=Math.max(bottom,Math.ceil(ty+margin-h));
  }
  const scale=width/(w+left+right);
  canvas.width=width; canvas.height=Math.round((h+top+bottom)*scale);
  const c=canvas.getContext('2d');
  c.scale(scale,scale);c.translate(left,top);
  if(top||left||right||bottom){
    // Stretch only the outermost pixels into the additional background.
    const cols=[[0,1,-left,left],[0,w,0,w],[w-1,1,w,right]];
    const rows=[[0,1,-top,top],[0,h,0,h],[h-1,1,h,bottom]];
    for(const [sx,sw,x,dw] of cols)for(const [sy,sh,y,dh] of rows){
      if(dw&&dh&&(x||y))c.drawImage(img,sx,sy,sw,sh,x,y,dw,dh);
    }
  }
  c.drawImage(img,0,0);
  if(before||real)return;
  const positions=hand.nails||hands[hand.id];
  const settings=positions.map((p,i)=>set[p[5]??geometry(hand.id)[i]]);
  // Retain the original photographed polish on untouched sample fingers.
  // Composite all sample patches before layering any neighboring extensions.
  positions.forEach(([x,y,w,angle,len],i)=>{
    if(!cherry(settings[i]))return;
    const a=angle*Math.PI/180,mid=(len+.62*w)/2;
    c.save();c.beginPath();
    c.ellipse(x-Math.sin(a)*mid,y+Math.cos(a)*mid,w*.85,mid+w*.57,a,0,2*Math.PI);
    c.clip();c.drawImage(photos.cherry,0,0);c.restore();
  });
  positions.forEach((nail,i)=>{
    const n=settings[i];
    if(cherry(n))return;
    if(n.opacity===100)return paintNail(c,nail,n);
    // Composite the complete lacquer layer once so bare nail texture shows through.
    const layer=document.createElement('canvas'),span=Math.ceil((nail[4]+nail[2]*2)*scale);
    layer.width=layer.height=2*span;
    const ctx=layer.getContext('2d');
    ctx.translate(span,span);ctx.scale(scale,scale);
    paintNail(ctx,[0,0,...nail.slice(2)],{...n,opacity:100});
    c.save();c.globalAlpha=n.opacity/100;c.translate(nail[0],nail[1]);c.scale(1/scale,1/scale);
    c.drawImage(layer,-span,-span);c.restore();
  });
}
export function mini(canvas,d) {
  canvas.width=140; canvas.height=196;
  paintNail(canvas.getContext('2d'),[70,180,100,180,({Square:143,Oval:153,Almond:161,Coffin:162,Stiletto:172})[d.shape]||155],d,true);
}

export function swatchNail(canvas,d){
  canvas.width=330;canvas.height=480;
  const h=nailHeight(d)*200;
  paintNail(canvas.getContext('2d'),[165,240+h/2,200,180,h],d,true);
}
