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
export const initial = {color:'#650d23',shape:'Almond',length:'Medium',finish:'Glossy',art:'Solid'};
export const key = d => [d.color,d.shape,d.length,d.finish,d.art].join('|');
const contours = {
  Almond:'C52 60 24 100 0 100 C-24 100 -52 60 -50 29',
  Oval:'C52 73 39 100 0 100 C-39 100 -52 73 -50 29',
  Square:'L49 95 Q49 100 41 100 L-41 100 Q-49 100 -49 95 L-50 29',
  Round:'L50 65 C50 112 -50 112 -50 65 L-50 29',
  Coffin:'C50 55 37 83 32 97 Q31 100 27 100 H-27 Q-31 100 -32 97 C-37 83 -50 55 -50 29',
  Stiletto:'C50 51 14 92 1 100 H-1 C-14 92 -50 51 -50 29'
};
const paths = new Map();
function nailPath(shape) {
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
function flower(c,x,y,r) {
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*.4;
    ellipse(c,x+r*Math.cos(a),y+r*.56*Math.sin(a),r*.86,r*.4,'#fff5eb',a);
  }
  ellipse(c,x,y,r*.53,r*.32,'#e7af45');
}
function art(c,d) {
  const fill = color=>{c.fillStyle=color;c.fillRect(-52,-2,104,104)};
  if (d.art==='French') {
    fill('#e8afa1');
    c.fillStyle=d.color;
    c.fill(new Path2D('M-55 43 Q0 115 55 43 V102 H-55 Z'));
  } else {
    fill(d.color);
    if(d.art==='Ombré') fill(g(c,true,['#efc5b7','#efc5b7bc','#f5d3cf1c','#f5d3cf00']));
    if(d.art==='Floral') { flower(c,-24,34,12);flower(c,13,58,14);flower(c,-12,78,6) }
    if(d.art==='Dots') for(let y=0;y<6;y++)for(let x=0;x<4;x++)ellipse(c,-48+x*29+14*(y%2),10+y*16,5.2,3.2,'#fff5e9');
    if(d.art==='Swirl') {
      c.lineWidth=8; c.strokeStyle='#fff1dc';c.stroke(new Path2D('M60 9 C-95 50 60 54 -38 92'));
      c.lineWidth=3; c.strokeStyle='#ffcf73';c.stroke(new Path2D('M60 14 C-75 50 74 59 -28 97'));
    }
    if(d.art==='Hearts') {
      c.fillStyle='#fff4ed';
      c.fill(new Path2D('M0 65 Q-45 47 -23 41 Q-10 37 0 45 Q10 37 23 41 Q45 47 0 65'));
    }
    if(d.art==='Aura') glow(c,0,45,50,49,'#ffd5e6');
    if(d.art==='Gold tips') {
      c.fillStyle=g(c,false,['#9e5a1d','#fff3ae','#c48422','#fff4ab']);
      c.fill(new Path2D('M-52 53 Q0 118 52 53 V102 H-52 Z'));
    }
  }
  if(d.finish==='Chrome')fill(g(c,true,['#ffffffe0','#fff0de66','#15000f66','#fff9ebdd','#ffffff30','#29001388','#fffacd55','#fff9edbd']));
  if(d.finish==='Glitter'){
    let seed=141;
    const rng=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<520;i++){
      const r=rng()*1.6;
      ellipse(c,rng()*100-50,rng()*100,r,.6*r,rng()>.5?'#fff7e8cc':'#3c140d4d');
    }
    for(let i=0;i<9;i++)glow(c,rng()*90-45,12+rng()*78,6,3,'#ffffff');
  }
  // The sidewalls darken toward the cuticle. Specular reflections sit on top of the art.
  fill(g(c,false,['#23070180','#1000033b','#38030010','#f77a7212','#fff4ea18','#fff4ea05','#3c070425','#3b030680']));
  fill(g(c,true,['#22000126','#00000000','#ffebd504','#1700001d']));
  if(d.finish==='Matte')glow(c,14,39,29,62,'#ffffff3b');
  else {
    glow(c,-21,38,13,48,'#ffffff26',-.05);
    glow(c,-21,26,6,17,'#ffffff9d',-.026);
    ellipse(c,-21,25,2.8,12,'#ffffffdd',-.026);
    glow(c,-20,52,4.8,23,'#ffffffc9',-.09);
    ellipse(c,-20,49,1.7,11,'#ffffff94',-.09);
    glow(c,-39,44,3,28,'#ffffff4c',-.02);
    glow(c,9,6,18,1.7,'#ffffff5f',.045);
  }
}
export function paintNail(c,p,d,icon=false) {
  const [x,y,w,angle,len]=p;
  const extra = {Short:.045,Medium:.62,Long:1.09}[d.length];
  const h = icon?len : len+w*extra;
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
  c.lineWidth=2; c.strokeStyle='#3a150724'; c.stroke(path);
  c.restore();
}
export function draw(canvas,hand,d,before=false,width=1254) {
  const photo = hand.photo || photos[hand.id];
  const real = hand.id==='natural' && key(d)===key(initial) && !before;
  const img = real?photos.cherry:photo;
  const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
  // Leave enough room for the longest extension. Keep this frame constant
  // during comparisons so the underlying fingers do not appear to move.
  let left=0,right=0,top=0,bottom=0;
  if(hand.photo)for(const [x,y,size,angle,len] of hand.nails){
    const dx=-Math.sin(angle*Math.PI/180),dy=Math.cos(angle*Math.PI/180);
    const tx=x+dx*(len+1.09*size),ty=y+dy*(len+1.09*size);
    const margin=size*.56;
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
  if(!before && !real) for(const nail of (hand.nails || hands[hand.id])) paintNail(c,nail,d);
}
export function mini(canvas,d) {
  canvas.width=140; canvas.height=196;
  paintNail(canvas.getContext('2d'),[70,180,100,180,({Square:143,Oval:153,Almond:161,Coffin:162,Stiletto:172})[d.shape]||155],d,true);
}
