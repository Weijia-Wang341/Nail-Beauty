import {cleanNail,accentFor,textures,charms,gem,labelOf,fingers} from './recipe.js';
import {options} from './library.js';
import {swatchNail,photos} from './polish.js';
import {sample,readImage} from './fit.js';

const q=s=>document.querySelector('#body '+s);
const choices=values=>values.map(v=>`<option>${v}</option>`).join('');
const slider=(prop,title,min,max)=>`<label>${title} <output></output><input type="range" min="${min}" max="${max}" id="set-${prop}" aria-label="${title}"></label>`;
const hex=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
export function palette(bytes){
  const bins=new Map();
  for(let i=0;i<bytes.length;i+=4){
    if(bytes[i+3]<200)continue;
    const r=bytes[i],g=bytes[i+1],b=bytes[i+2];
    const bin=(r>>5)*64+(g>>5)*8+(b>>5),p=bins.get(bin)||[0,0,0,0,0];
    p[0]+=r;p[1]+=g;p[2]+=b;p[3]++;p[4]+=1+(Math.max(r,g,b)-Math.min(r,g,b))/42;
    bins.set(bin,p);
  }
  const colors=[];
  for(const v of [...bins.values()].sort((a,b)=>b[4]-a[4])){
    const rgb=v.slice(0,3).map(t=>t/v[3]);
    if(colors.every(c=>Math.hypot(...c.map((x,i)=>x-rgb[i]))>43))colors.push(rgb);
    if(colors.length===7)break;
  }
  return colors.map(hex);
}
export function details(open,d,target,apply,match=false){
  const draft=cleanNail(d),changed=new Set();
  const edit=(field,v)=>{draft[field]=v;changed.add(field);preview()};
  const scope=labelOf(target);
  let active=draft.gems.length-1;
  const photo=`<div class="reference"><canvas id="photo" aria-label="Tap the photo to sample a color"></canvas>
    <label class="pick-file">Choose photo<input type="file" accept="image/png,image/jpeg,image/webp" id="source"></label></div>
    <p class="note" id="sampling">Tap a color in this sample or choose your own photo. Lighting affects the shade you pick.</p>
    <label class="assign">Apply color to<select id="destination">${choices(['Polish','Accent','Charm'])}</select></label>
    <div class="sample-colors"></div>`;
  const effects=`<div class="ranges pair">${slider('width','Width',70,120)}${slider('opacity','Opacity',20,100)}</div>
    <div class="label"><h3>Charms</h3><button class="more" id="clear">Remove all</button></div>
    <div class="row"><select aria-label="New charm" id="kind">${choices(charms)}</select><button class="choice" id="add-gem">+ Add charm</button></div>
    <div id="jewels" class="chips"></div>
    <div id="adjust-gem"><div class="row"><label class="assign">Tint <input type="color" id="j-color"></label><button class="more" id="remove-gem">Remove charm</button></div>
    <div class="ranges pair">${slider('x','Across',-32,32)}${slider('y','Height',12,85)}${slider('size','Size',10,55)}${slider('angle','Rotation',-180,180)}</div></div>
    <label class="note">Note for the nail artist<textarea id="nail-note" maxlength="100" placeholder="e.g. Keep the tip extra fine"></textarea></label>`;
  open(match?'Match a photo':'Effects & charms',`<div class="detail-layout"><div class="detail-preview"><canvas id="sample-nail"></canvas><b>${scope}</b><span id="chip-name"></span></div>
    <div class="detail-settings">${match?photo:''}
    <div class="pair fields"><label>Polish<input type="color" id="base"></label><label>Accent<input type="color" id="accent"></label>
    <label>Pattern<select id="design">${choices(options.art)}</select></label>
    <label>Texture<select id="texture">${choices(textures)}</select></label></div>
    ${match?'<label class="assign">Charm<select id="match-charm">'+choices(['Keep current',...charms,'Remove all'])+'</select></label>':effects}
    </div></div>
    <p class="note" id="change-info"></p>
    <button class="primary" id="commit">Apply to ${scope.toLowerCase()}</button>`,'details');
  function preview(){
    swatchNail(q('#sample-nail'),draft);
    q('#chip-name').textContent=draft.color.toUpperCase();
    q('#base').value=draft.color;
    q('#accent').value=accentFor(draft);
    const extra=target<0&&changed.has('gems')?' Applying will copy this charm arrangement to all five nails.':'';
    q('#change-info').textContent=(draft.art==='French'?'Polish sets the tip. Accent sets the base. ':['Solid'].includes(draft.art)&&draft.texture!=='Cat eye'?'Pick a pattern to see the accent. ':'')+extra;
    q('#change-info').hidden=!q('#change-info').textContent;
  }
  q('#base').oninput=e=>edit('color',e.target.value);
  q('#accent').oninput=e=>edit('accent',e.target.value);
  for(const [id,key] of [['design','art'],['texture','texture']]){
    q('#'+id).value=draft[key];
    q('#'+id).onchange=e=>edit(key,e.target.value);
  }
  q('#commit').onclick=()=>apply(Object.fromEntries([...changed].map(k=>[k,draft[k]])));
  preview();
  if(match){
    const c=q('#photo'),ctx=c.getContext('2d',{willReadFrequently:true});
    let charmColor;
    function setCharm(kind){
      const g=gem(kind);if(charmColor)g.color=charmColor;
      edit('gems',kind==='Keep current'?cleanNail(d).gems:kind==='Remove all'?[]:[g]);
      q('#match-charm').value=kind;
    }
    q('#match-charm').onchange=e=>setCharm(e.target.value);
    const use=color=>{
      const target=q('#destination').value;
      if(target==='Charm'){
        charmColor=color;setCharm(charms.includes(q('#match-charm').value)?q('#match-charm').value:'Crystal');
      }else edit(target==='Polish'?'color':'accent',color);
      q('#sampling').textContent=color.toUpperCase()+' selected for '+target.toLowerCase()+'. Tap again to change it.';
    };
    function show(image){
      const s=Math.min(1,1100/Math.max(image.width,image.height));
      c.width=Math.round(image.width*s);c.height=Math.round(image.height*s);
      ctx.drawImage(image,0,0,c.width,c.height);
      const small=document.createElement('canvas');small.width=small.height=110;
      const t=small.getContext('2d');t.drawImage(c,0,0,110,110);
      const colors=palette(t.getImageData(0,0,110,110).data);
      q('.sample-colors').replaceChildren(...colors.map(color=>{
        const b=document.createElement('button');b.className='swatch';b.style.setProperty('--color',color);
        b.title=color;b.setAttribute('aria-label','Sample '+color);b.onclick=()=>use(color);return b;
      }));
    }
    c.onclick=e=>{
      const r=c.getBoundingClientRect();
      use(hex(sample(c,(e.clientX-r.left)/r.width*c.width,(e.clientY-r.top)/r.height*c.height,3)));
    };
    let token=0;
    q('#source').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;
      const id=++token;
      try{
        const img=await readImage(file);
        if(c.isConnected&&id===token){show(img);q('#sampling').textContent='Tap the photo or a suggested swatch. Your photo stays on this device.'}
      }catch(err){if(c.isConnected&&id===token)q('#sampling').textContent=err.message}
    };
    if(photos.cherry?.naturalWidth)show(photos.cherry);
    else photos.cherry?.decode().then(()=>{if(c.isConnected&&!token)show(photos.cherry)});
    return;
  }
  function bind(k,v,fn,unit){
    const input=q('#set-'+k);
    input.value=v;
    function display(){input.previousElementSibling.value=input.value+unit}
    display();input.oninput=()=>{display();fn(+input.value)};
  }
  for(const k of ['width','opacity'])bind(k,draft[k],v=>edit(k,v),'%');
  q('#nail-note').value=draft.note;
  q('#nail-note').oninput=e=>edit('note',e.target.value);
  function list(){
    const g=draft.gems[active];
    q('#jewels').replaceChildren(...draft.gems.map(({kind},i)=>{
      const b=document.createElement('button');b.className='choice';b.textContent=(i+1)+' · '+kind;
      b.setAttribute('aria-pressed',i===active);b.onclick=()=>{active=i;list()};return b;
    }));
    q('#adjust-gem').hidden=q('#clear').disabled=q('#jewels').hidden=!g;
    q('#add-gem').disabled=draft.gems.length>=8;
    if(!g)return;
    const update=(k,v)=>{g[k]=v;edit('gems',draft.gems)};
    q('#j-color').value=g.color;q('#j-color').oninput=e=>update('color',e.target.value);
    for(const k of ['x','y','size','angle'])bind(k,k==='x'?-g.x:g[k],v=>update(k,k==='x'?-v:v),k==='angle'?'°':'');
  }
  function setGems(arr){active=arr.length-1;edit('gems',arr);list()}
  q('#clear').onclick=()=>setGems([]);
  q('#add-gem').onclick=()=>setGems([...draft.gems,gem(q('#kind').value,draft.gems.length)]);
  q('#remove-gem').onclick=()=>setGems(draft.gems.filter((_,i)=>i!==active));
  list();
}

export function salonCard(set){
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1660;
  const c=canvas.getContext('2d');
  c.fillStyle='#fffaf6';c.fillRect(0,0,1200,1660);
  function line(txt,x,y,size=27,color='#493638',font='DM'){
    c.font=size+'px '+font+', sans-serif';c.fillStyle=color;c.fillText(txt,x,y,1130-x);
  }
  line('Nail Muse',60,95,80,'#761c36','Instrument');line('SALON   /   DESIGN NOTES',780,84,23);
  set.forEach((d,i)=>{
    const y=150+i*284,n=document.createElement('canvas');swatchNail(n,d);
    c.fillStyle='#f4e5e0';c.fillRect(60,y,176,256);c.drawImage(n,60,y,176,256);
    line(fingers[i]+'   /   '+d.length+' '+d.shape.toLowerCase(),270,y+44,37,'#761c36');
    line([d.art,d.finish,d.texture,d.color.toUpperCase(),d.art==='Solid'&&d.texture!=='Cat eye'?'':(d.art==='French'?'base ':'accent ')+accentFor(d).toUpperCase()].filter(Boolean).join('   ·   '),270,y+92);
    line('Width '+d.width+'%   ·   Opacity '+d.opacity+'%'+(d.gems.length?'   ·   '+d.gems.length+(d.gems.length===1?' charm':' charms'):''),270,y+132);
    for(let j=0;j<2;j++)line(d.gems.slice(4*j,4*j+4).map(g=>g.kind+' '+g.color).join('   ·   '),270,y+169+j*33,23);
    line(d.note.replace(/\s+/g,' '),270,y+240,24);
  });
  line('Use the swatches as a guide. Confirm the polish and length in person.',60,1620,26);
  return canvas;
}
