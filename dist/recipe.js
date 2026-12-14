import {options} from './library.js';

export const fingers=['Thumb','Index','Middle','Ring','Pinky'];
export const textures=['Plain','Jelly','Ceramic','Cat eye','Shimmer','Aurora'];
export const charms=['Crystal','Pearl','Heart','Star','Bow','Bar'];
export const initial={color:'#650d23',shape:'Almond',length:'Medium',finish:'Glossy',art:'Solid'};
export const isHex=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const clamp=(v,min,max,fallback)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
export function cleanNail(d){
  if(!d||!isHex(d.color)||Object.keys(options).some(k=>!options[k].includes(d[k])))return null;
  const nail={color:d.color,shape:d.shape,length:d.length,finish:d.finish,art:d.art,
    accent:isHex(d.accent)?d.accent:null,texture:textures.includes(d.texture)?d.texture:'Plain',
    opacity:clamp(d.opacity,20,100,100),width:clamp(d.width,70,120,100),
    note:typeof d.note==='string'?d.note.slice(0,100):'',gems:[]};
  if(Array.isArray(d.gems))nail.gems=d.gems.filter(g=>g&&charms.includes(g.kind)&&isHex(g.color)).slice(0,8).map(g=>({
    kind:g.kind,color:g.color,x:clamp(g.x,-32,32,0),y:clamp(g.y,12,85,40),
    size:clamp(g.size,10,55,24),angle:clamp(g.angle,-180,180,0)
  }));
  return nail;
}
export const complete=d=>fingers.map((_,i)=>cleanNail(Array.isArray(d)?d[i]:d));
export const valid=d=>(!Array.isArray(d)||d.length===5)&&complete(d).every(Boolean);
export const key=d=>JSON.stringify(complete(d));
export const uniform=d=>d.every(n=>JSON.stringify(n)===JSON.stringify(d[0]));
export const labelOf=i=>i<0?'All nails':fingers[i];
export const geometry=id=>id==='deep'?[4,3,2,1]:[1,2,3,4];
export const changeNails=(nails,index,patch)=>nails.map((n,i)=>index<0||index===i?cleanNail({...n,...patch}):n);
export const accentFor=d=>d.accent||({French:'#e8afa1','Ombré':'#efc5b7',Aura:'#ffd5e6',Marble:'#ffe4d5',Flakes:'#f4da9c'}[d.art]||'#fff5eb');
export const gem=(kind,i=0)=>({kind,color:({Pearl:'#fbeedb',Star:'#ebbd63',Heart:'#e85875',Bar:'#ffcd73',Bow:'#f2aec7'})[kind]||'#deefff',x:[0,-17,17][i%3],y:[32,51,67,23][i%4],size:kind==='Bar'?48:28,angle:0});
export const nailHeight=d=>({Short:1.15,Natural:1.33,Medium:1.7,Long:2.1})[d.length];

export function history(start) {
  let current=complete(start);
  const back=[],ahead=[];
  return {
    get set(){return current},
    get canUndo(){return !!back.length},
    get canRedo(){return !!ahead.length},
    commit(next){
      if(!valid(next))return;
      const clean=complete(next);
      if(JSON.stringify(current)===JSON.stringify(clean))return;
      back.push(current);if(back.length>60)back.shift();
      current=clean;ahead.length=0;
    },
    undo(){if(back.length){ahead.push(current);current=back.pop()}},
    redo(){if(ahead.length){back.push(current);current=ahead.pop()}}
  };
}
