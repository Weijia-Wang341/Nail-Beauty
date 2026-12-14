import {valid,complete,uniform,labelOf,fingers,geometry,changeNails,history} from './recipe.js';
import {details,salonCard} from './details.js';
import {lightStudy} from './light.js';
import {initial, photos, hands, loadPhoto, draw, key, mini} from './polish.js';
import {colors, options, gallery, colorName, matchLooks} from './library.js';
import {icon} from './icons.js';
import {readImage, sample, handInfo, detect, editFit} from './fit.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const modal=$('#modal'), body=$('#body'), output=$('#result');
const edits=history(initial);
let selected=-1,design=edits.set[1], hand={id:'natural'}, before=false, filter='All', lastUpload=null;
let saved=[],timer, fitSession=0;
const storageKey='nail-muse-v1';
try {
  const stored=JSON.parse(localStorage.getItem(storageKey));
  if(Array.isArray(stored))saved=stored.filter(valid).map(complete);
} catch {}
function notify(message){
  clearTimeout(timer);
  $('#toast').textContent=message;
  timer=setTimeout(()=>$('#toast').textContent='',3200);
}
function open(title,html,className=''){
  modal.className=className;
  $('#dialog-title').textContent=title;
  body.innerHTML=html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function close(){modal.close()}
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) close();
});
modal.addEventListener('close',()=>{fitSession++;body.replaceChildren()});
function name(d) {
  if(Array.isArray(d))return uniform(d)?name(d[0]):'Custom set';
  return colorName(d.color)+' · '+d.art;
}
function description(d){
  if(Array.isArray(d))return uniform(d)?description(d[0]):'Mixed shades and details';
  return [d.length,d.shape,d.finish].join(' · ')}
function isSaved(d){return saved.some(x=>key(x)===key(d))}
function toggle(d){
  const removing=isSaved(d);
  if(removing)saved=saved.filter(x=>key(x)!==key(d));
  else saved.unshift(complete(d));
  try{localStorage.setItem(storageKey,JSON.stringify(saved));if(!modal.open)notify(removing?'Removed from saved looks':'Look saved on this device')}
  catch {notify('Saved looks are available for this session only.')}
  updateSaved();
}
function updateSaved(){
  $('#count').textContent=saved.length;
  $('#count').hidden=!saved.length;
  const like=isSaved(edits.set);
  $('.save').setAttribute('aria-pressed',like);
  $('.save span').textContent=like?'Saved':'Save look';
  $$('.card [data-look]').forEach(btn=>{
    const flag=saved.some(x=>key(x)===btn.dataset.look);
    btn.classList.toggle('liked',flag);btn.setAttribute('aria-pressed',flag);
    btn.setAttribute('aria-label',flag?'Remove from saved looks':'Save look');
  });
}
function swatch([label,hex]){
  return `<button title="${label}" aria-label="${label}" aria-pressed="${selected<0?edits.set.every(n=>n.color===hex):hex===design.color}" style="--color:${hex}" data-color="${hex}" class="swatch"></button>`;
}
function choice(prop,v,i,withArt=false) {
  const matches=selected<0?edits.set.every(n=>n[prop]===v):v===design[prop];
  const thumb=(prop==='shape'||withArt)?'<canvas aria-hidden="true"></canvas>':'';
  return `<button class="choice" data-prop="${prop}" data-value="${v}" aria-pressed="${matches}">${thumb}${prop==='finish'?'<b class="finish f'+i+'"></b>':''}${v}</button>`;
}
function showControls(){
  $('[data-act=undo]').disabled=!edits.canUndo;
  $('[data-act=redo]').disabled=!edits.canRedo;
  $('#scope').replaceChildren(...['All nails',...fingers].map((name,i)=>{
    const b=document.createElement('button');
    b.textContent=name;b.setAttribute('aria-pressed',i-1===selected);
    if(i)b.style.setProperty('--shade',edits.set[i-1].color);
    b.onclick=()=>{selected=i-1;refresh('#scope [aria-pressed=true]')};
    return b;
  }));
  const visibleFingers=hand.nails?.map(n=>n[5])||geometry(hand.id);
  $('#unseen').hidden=selected<0||visibleFingers.includes(selected);
  $('#unseen').textContent=labelOf(selected)+' is outside this photo · View in 3D';
  const visible=colors.slice(0,9);
  if(!visible.some(c=>c[1]===design.color)) visible[8]=[colorName(design.color),design.color];
  $('#palette').innerHTML=visible.map(swatch).join('')+'<button class="swatch pick" data-act="custom" title="Custom color" aria-label="Custom color">'+icon('plus')+'</button>';
  $('#color-name').textContent=selected<0&&edits.set.some(n=>n.color!==design.color)?'Mixed':colorName(design.color);
  for (const [prop,values] of Object.entries(options)){
    const list=prop==='art'||prop==='shape'?values.slice(0,5):values.slice();
    if(!list.includes(design[prop]))list[list.length-1]=design[prop];
    const el=$('#'+prop);
    el.innerHTML=list.map((v,i)=>choice(prop,v,i)).join('');
    if(prop==='shape')el.querySelectorAll('canvas').forEach((canvas,i)=>mini(canvas,{...initial,shape:list[i],color:'#ecb7a6'}));
  }
}
function preview(){
  draw(output,hand,edits.set,before,hand.photo?hand.photo.width:1254);
  output.setAttribute('aria-label',before?'Original hand':name(edits.set)+' · '+description(edits.set));
  $('.compare').setAttribute('aria-pressed',before);
  $('.compare span').textContent=before?'Show look':'Compare';
  $('#preview').classList.toggle('custom',!!hand.photo);
  $('#preview').classList.toggle('mirrored',hand.id==='deep');
  $('.adjust').hidden=!hand.photo;
  $('#hand-name').textContent=hand.photo?'My hand':'Sample hand';
  $('#upload-text').textContent=hand.photo?'Change photo':'Upload your hand photo';
}
function commit(next,focus){edits.commit(next);refresh(focus)}
function patch(changes,focus){commit(changeNails(edits.set,selected,changes),focus)}
function refresh(focus){
  design=edits.set[selected<0?1:selected];
  before=false; preview();showControls();updateSaved();
  if(focus)$(focus)?.focus({preventScroll:true});
}
function showColors(custom=false){
  open(custom?'Custom color':'All colors',`${custom?'':'<div class="palette">'+colors.map(swatch).join('')+'</div>'}
    <label class="field" for="picker">Choose a custom shade</label>
    <div class="row"><input id="picker" type="color" value="${design.color}"><button data-act="applyColor" class="primary">Apply color</button></div>`);
}
function showShapes(){
  open('Nail shape','<div class="options designs">'+options.shape.map(v=>choice('shape',v,0)).join('')+'</div>');
  $('.designs canvas').forEach((c,i)=>mini(c,{...design,shape:options.shape[i]}));
}
function showArt(){
  open('Nail art','<div class="options designs">'+options.art.map(v=>choice('art',v,0,true)).join('')+'</div>');
  $$('.designs canvas').forEach((c,i)=>mini(c,{...design,art:options.art[i]}));
}
function handPicker(){
  const item=(id,src,label)=>`<button class="sample" data-hand="${id}" aria-pressed="${id===hand.id}"><img alt="" src="${src}">${label}</button>`;
  open('Choose a hand',`<div class="row">${['light','natural','deep'].map((id,i)=>item(id,'assets/'+id+'.jpg',['Light','Medium','Deep'][i])).join('')}</div>
    ${lastUpload?'<div class="row"><button class="choice" data-hand="mine">Use my photo</button><button class="choice" data-act="forget">Remove my photo</button></div>':''}
    <button class="primary" data-act="upload">${icon('upload')} Upload your hand photo</button>`);
}
function upload(){
  open('Try it on your hand',`<div class="guide"><img src="assets/guide.jpg" alt="Example showing a whole hand with fingers slightly apart"><p>Photograph the back of one hand in even light. Spread your fingers slightly and keep your wrist in the frame.</p></div>
    <p>Start with short, bare nails for a closer fit. You can adjust the placement on the next screen.</p>
    <button class="primary" data-act="browse">${icon('upload')} Choose a photo</button>
    <button class="outline camera" data-act="camera">Take a photo</button>
    <button class="subtle" data-act="demo">Test detection with the example photo</button>
    <p class="note">JPG, PNG or WebP · Up to 20 MB. The hand detector runs on this device. Closing or refreshing the page clears your photo.</p>`);
}
function exportMenu(){
  open('Export your look',`<button class="primary" data-act="download">${icon('download')}Download hand preview</button>
    <button class="outline" data-act="salon">${icon('download')}Download salon card</button>
    <p class="note">The salon card includes all five swatches and any notes you added in Effects &amp; charms. Your hand photo stays out of the card.</p>`);
}
function download(card=false){
  const c=card?salonCard(edits.set):document.createElement('canvas');
  if(!card)draw(c,hand,edits.set,false,hand.photo?.width||1254);
  c.toBlob(blob=>{
    if(!blob)return notify('Could not create the preview.');
    const link=document.createElement('a'), url=URL.createObjectURL(blob);
    link.href=url;link.download=card?'Nail-Muse-Salon.jpg':'Nail-Muse-'+colorName(design.color).replaceAll(' ','-')+'.jpg';
    link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  },'image/jpeg',.96);
}
function expand(){
  open('Your preview',`<canvas id="big"></canvas><div class="row"><button class="outline" id="big-compare">${icon('compare')}Compare</button><button class="primary" data-act="download">${icon('download')}Download</button></div>`,'zoom');
  let old=false;
  const render=()=>draw($('#big'),hand,edits.set,old);
  render();
  $('#big-compare').onclick=e=>{old=!old;render();e.currentTarget.innerHTML=icon('compare')+(old?'Show look':'Compare')};
}
function apply(d){
  close();selected=-1;commit(d);
  if(location.hash!=='#studio')location.hash='studio';
  window.scrollTo({top:0,behavior:'smooth'});
}
function showLooks(container,looks,book=false){
  container.replaceChildren();
  for (const look of looks){
    const d=look.d;
    const card=document.createElement('div');
    card.className='card';
    card.innerHTML=`<button title="Try this look"><div class="pic"><canvas></canvas></div><strong>${look.name}</strong><small>${book?description(d):colorName(d.color)+' · '+d.art}</small></button><button class="floating circle" data-look>${icon('heart')}</button>`;
    card.lastElementChild.dataset.look=key(d);
    card.firstElementChild.onclick=()=>apply(d);
    card.lastElementChild.onclick=()=>{toggle(d);if(book)showSaved()};
    container.append(card);
    loadPhoto(look.hand).then(()=>draw(card.querySelector('canvas'),{id:look.hand},d,false,550));
  }
  updateSaved();
}
function showSaved(){
  open('Saved looks',saved.length?`<p class="note">Choose a look to try it on your current hand. This browser saves the design and salon notes. It leaves out your hand photo.</p><div class="grid"></div>`:
    `<p>Tap the heart on any look to keep it here for your next manicure.</p><button class="primary" data-act="moreLooks">Explore inspiration</button>`);
  if(saved.length)showLooks($('#body .grid'),saved.map(d=>({name:name(d),d,hand:'natural'})),true);
}
function route(){
  const full=location.hash==='#inspiration';
  $('#studio').hidden=full;
  $('#inspiration').classList.toggle('full',full);
  $('#collection-title').innerHTML=full?'Nail <em>inspiration</em>':'Featured <em>looks</em>';
  $('[data-act="moreLooks"]').hidden=full;
  $('#collections').innerHTML=full?'<div class="chips">'+['All','Minimal','Romantic','Playful','Bold'].map(v=>`<button class="choice" data-filter="${v}" aria-pressed="${filter===v}">${v}</button>`).join('')+'</div>':'';
  $('nav [aria-current]')?.removeAttribute('aria-current');
  $(full?'#inspo-link':'#studio-link').setAttribute('aria-current','page');
  showLooks($('#looks'),full?gallery.filter(l=>filter==='All'||filter===l.mood):gallery.slice(0,4));
}
function help(){
  const step=(ic,title,text)=>`<div class="help">${icon(ic)}<div><h3>${title}</h3><p>${text}</p></div></div>`;
  open('How it works',step('hand','Choose a hand','Use a sample or upload one photo. AI estimates the position of each fingertip. Check the fit and move, rotate or resize each nail before trying a look.')
    +step('sparkles','Try a design','Choose your own details or use the stylist. It matches your preferences and the proportions and colors in the photo to a curated set of looks.')
    +step('compare','Check the difference','Tap Compare to switch between the original and the manicure. Previews are 2D estimates. Lighting, screen settings and existing polish can change how the color looks.')
    +step('cube','Check the finish','Open 3D view to turn a single nail in sunlight or shade. The sample uses your design on a simulated curve. The hand preview stays in 2D.')
    +step('heart','Keep your favorites','Save a design on this device or download a preview to show your nail artist.')
    +'<button class="primary" data-act="toStudio">Open studio</button>');
}
function startFit(photo,nails,msg){
  open('Check the fit','');
  editFit(body,photo,nails,edits.set,msg,result=>{
    lastUpload={id:'mine',photo,nails:result};
    hand=lastUpload;close();refresh();
  });
}
async function processUpload(file){
  const token=++fitSession;
  open('Finding your nails','<p>Checking fingertip positions on this device. Loading the detector may take a moment the first time.</p><button class="outline" id="skip">Place nails manually</button>');
  try{
    const photo=await readImage(file);
    if(token!==fitSession||!modal.open)return;
    $('#skip').onclick=()=>{fitSession++;startFit(photo,[],'Tap the center of each nail to place it.')};
    let nails=[];
    try {nails=await detect(photo)}catch(e){console.warn('Local hand detection unavailable.',e)}
    if(token!==fitSession||!modal.open)return;
    startFit(photo,nails,nails.length?'Drag each nail into place. Tap a missing nail to add it.':'No automatic fit found. Tap the center of each nail to place it.');
  }catch(e){if(token===fitSession)open('Try another photo','<p>Choose a readable JPG, PNG or WebP up to 20 MB.</p><button class="primary" data-act="browse">Choose photo</button>')}
}
$('#camera').onchange=$('#file').onchange=e=>{if(e.target.files[0])processUpload(e.target.files[0]);e.target.value=''};
let preferences={mood:'Any',text:'',ref:null};
function stylist(){
  const moods=['Any','Minimal','Romantic','Playful','Bold'];
  open('AI stylist',`<p>Choose a mood or describe your manicure. We’ll match your ideas to our studio designs using the skin tone and nail proportions in this photo.</p>
    <div class="chips">${moods.map(m=>`<button class="choice" data-mood="${m}" aria-pressed="${m===preferences.mood}">${m}</button>`).join('')}</div>
    <div><label for="brief" class="field">What do you have in mind?</label><textarea id="brief" maxlength="450" placeholder="Short oval nails with burgundy French tips for a dinner date"></textarea></div>
    <div id="reference-area"></div>
    <button class="primary" data-act="recommend">${icon('sparkles')}Find my match</button>
    <p class="note">AI finds fingertips in uploaded photos. The stylist uses keywords and studio rules to suggest a look.</p>`);
  $('#brief').value=preferences.text;
  $('#brief').oninput=e=>preferences.text=e.target.value;
  $$('.chips [data-mood]').forEach(b=>b.onclick=()=>{
    preferences.mood=b.dataset.mood;
    $$('.chips [data-mood]').forEach(el=>el.setAttribute('aria-pressed',el===b));
  });
  refButton();
}
function refButton(){
  $('#reference-area').innerHTML=preferences.ref?
    `<div class="row"><button class="outline" data-act="ref"><span class="finish" style="background:${preferences.ref}"></span>${preferences.ref}</button><button class="choice" data-act="removeRef">Remove shade</button></div>`:
    `<button class="more" data-act="ref">${icon('plus')}Pick a color from a reference photo</button>`;
}
$('#reference').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try{
    const c=await readImage(file);
    if(!$('#reference-area'))return;
    c.id='refPhoto';
    $('#reference-area').replaceChildren(c);
    $('#reference-area').insertAdjacentHTML('beforeend','<p class="note">Tap the shade you want in this photo.</p>');
    c.onclick=ev=>{
      const r=c.getBoundingClientRect();
      preferences.ref='#'+sample(c,(ev.clientX-r.left)*c.width/r.width,(ev.clientY-r.top)*c.height/r.height,2).map(v=>v.toString(16).padStart(2,'0')).join('');
      refButton();
    };
  }catch(err){$('#reference-area').textContent=err.message;setTimeout(()=>{if($('#reference-area'))refButton()},2700)}
};
function recommend(){
  const list=matchLooks(handInfo(hand,photos,hands),preferences.mood,preferences.text,preferences.ref);
  let idx=0;
  function offer(){
    const {d,reason}=list[idx];
    open('Your match',`<div id="suggestion"><canvas></canvas><h3>${name(d)}<br><span class="subtle">${description(d)}</span></h3><p>${reason}</p></div>
      <div class="row">${list.length>1?'<button class="outline" id="another">Another look</button>':''}<button class="primary" id="try">Try this look</button></div>
      <button class="more" data-act="stylist">Edit preferences</button>`);
    draw($('#suggestion canvas'),hand,d,false,840);
    if($('#another'))$('#another').onclick=()=>{idx=(idx+1)%list.length;offer()};
    $('#try').onclick=()=>apply(d);
  }
  offer();
}
function editDetails(match){
  details(open,design,selected,changes=>{
    close();patch(changes);
    if(location.hash==='#inspiration')location.hash='studio';
  },match);
}
const actions={
  undo:()=>{edits.undo();refresh()},redo:()=>{edits.redo();refresh()},
  camera:()=>$('#camera').click(),study:()=>lightStudy(open,edits.set,selected),shapes:showShapes,
  effects:()=>editDetails(false),match:()=>editDetails(true),
  export:exportMenu,salon:()=>download(true),
  demo:async()=>{await loadPhoto('guide');if(modal.open&&$('.guide')){const r=await fetch(photos.guide.src);processUpload(await r.blob())}},
  close, help,hand:handPicker,upload,browse:()=>$('#file').click(),download,expand,
  compare:()=>{before=!before;preview()},
  adjust:()=>startFit(hand.photo,hand.nails,'Drag a nail to move it or select it to change its fit.'),
  forget:()=>{lastUpload=null;hand={id:'natural'};close();refresh();notify('Photo removed')},
  reset:()=>{selected=-1;edits.commit(initial);preferences={mood:'Any',text:'',ref:null};refresh();notify('Design reset')},
  colors:()=>showColors(),custom:()=>showColors(true),
  applyColor:()=>{const color=$('#picker').value;close();patch({color})},
  art:showArt, saved:showSaved,save:()=>toggle(edits.set),
  stylist,recommend,ref:()=>$('#reference').click(),removeRef:()=>{preferences.ref=null;refButton()},
  moreLooks:()=>{close();filter='All';location.hash='inspiration';route();window.scrollTo(0,0)},
  toStudio:()=>{close();location.hash='studio';window.scrollTo(0,0)}
};
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {act,prop,value,color,hand:id,filter:f}=b.dataset;
  if(act)actions[act]();
  if(prop||color){
    const wasDialog=modal.open;
    if(wasDialog)close();
    patch({[prop||'color']:value||color},wasDialog?null:color?'#palette [aria-pressed=true]':'#'+prop+' [aria-pressed=true]');
  }
  if(id){
    if(id!=='mine')await loadPhoto(id);
    hand=id==='mine'?lastUpload:{id};close();refresh();
  }
  if(f){filter=f;route()}
});
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
showControls();
route();
Promise.all([loadPhoto('cherry'),loadPhoto('natural')]).then(()=>refresh());
