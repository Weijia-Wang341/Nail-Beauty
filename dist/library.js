// The studio palette and curated suggestions live here. Titles, example
// phrases, and the nail recipe for each look can be edited independently.
export const colors=[
 ['Ballet Pink','#f2cfcb'],['Rosewater','#e294a4'],['Café Crème','#bf8a70'],['Poppy Red','#c62a36'],['Black Cherry','#650d23'],
 ['Fig Jam','#88415a'],['Lavender Haze','#b4a6d3'],['Sea Glass','#8baba2'],['Midnight','#25202b'],
 ['Milk Bath','#fff6e9'],['Peach Veil','#edb4a1'],['Dusty Rose','#c77984'],['Peony','#eb617e'],['Watermelon','#ed4459'],
 ['Cinnamon','#a04b39'],['Mahogany','#663630'],['Espresso','#432325'],['Merlot','#42091b'],['Plum','#5a2941'],['Burnt Coral','#d85a3c'],['Tangerine','#fb8833'],
 ['Apricot','#ffc39d'],['Buttercream','#f4e294'],['Champagne','#dcb879'],['Honey','#d49636'],['Sage','#a5af91'],['Matcha','#73864b'],['Emerald','#195544'],
 ['Mint','#a3dcca'],['Sky Blue','#93bde0'],['Blue Hour','#526798'],['Ocean','#144069'],['Grape','#714b91'],['Silver','#b4b5c1'],['White','#fffefd'],
 ['Latte','#ae7865'],['Porcelain','#2851a2'],['Ruby','#af0c26'],['Peach Jelly','#ff905d'],['Glacier','#a6bee4']
];
export const options={
  shape:['Almond','Oval','Square','Coffin','Stiletto','Round','Squoval'],
  length:['Short','Natural','Medium','Long'],
  finish:['Glossy','Matte','Chrome','Glitter','Satin'],
  art:['Solid','French','Ombré','Floral','Swirl','Hearts','Dots','Aura','Gold tips','Marble','Flakes']
};
export const gallery=[
  ['Rose Glaze',1,'Oval','Medium','Chrome','Solid','light','Romantic','glazed donut silky reflective metallic shiny polished satin pearl iridescent'],
  ['Cocoa Tips',17,'Almond','Medium','Glossy','French','deep','Minimal','office daily brown natural french classic clean everyday simple subtle'],
  ['Cherry Crush',4,'Almond','Medium','Glossy','Solid','natural','Bold','red date formal dinner winter vampy sophisticated rich deep'],
  ['Daisy Chain',7,'Oval','Short','Glossy','Floral','light','Playful','garden pastel blossom daisy spring cute flowers summer floral'],
  ['Bridal Veil',9,'Oval','Medium','Glossy','French','natural','Minimal','bridal wedding bride ceremony classic elegant sheer milky clean tips'],
  ['Golden Hour',3,'Square','Medium','Glossy','Gold tips','deep','Bold','party festive holiday glam bright warm energetic luminous statement'],
  ['Lavender Mist',6,'Almond','Long','Glossy','Ombré','natural','Romantic','dreamy purple sweet feminine pastel gradient delicate soft lilac spring'],
  ['Matcha Swirl',26,'Coffin','Medium','Matte','Swirl','light','Playful','summer green graphic lines wavy squiggles retro funky artsy creative'],
  ['Midnight Sky',8,'Stiletto','Long','Glitter','Solid','deep','Bold','evening night out sparkle nightclub party black galaxy dramatic goth'],
  ['Bare Blush',0,'Oval','Short','Glossy','Solid','deep','Minimal','short natural neutral everyday work professional pale simple nude soft pink clean'],
  ['Sweetheart',5,'Almond','Medium','Glossy','Hearts','light','Romantic','cute heart love date valentine romantic rose pretty sweet'],
  ['Blue Aura',30,'Square','Medium','Glossy','Aura','natural','Playful','aura colorful airbrush blue beach vacation ocean cool trend']
].map(([name,index,shape,length,finish,art,hand,mood,terms])=>({name,d:{color:colors[index][1],shape,length,finish,art},hand,mood,terms}));
gallery.push(...[
  ['Latte Light','natural','Minimal','coffee latte velvet magnetic cat eye','#ae7865','Oval','Natural','Glossy','Solid','Cat eye','#fce2bd'],
  ['Porcelain Blue','deep','Minimal','blue french soft square clean','#2851a2','Squoval','Medium','Glossy','French','Plain','#f0dfdc'],
  ['Ruby Kiss','light','Romantic','love heart date red','#af0c26','Almond','Medium','Glossy','Hearts','Ceramic','#ffdedc'],
  ['Peach Jelly','natural','Romantic','jelly satin peach summer sheer','#ff905d','Round','Short','Satin','Ombré','Jelly','#f6d7d4'],
  ['Polar Lights','deep','Playful','holographic iridescent sparkle aurora ice','#a6bee4','Almond','Medium','Glossy','Flakes','Aurora','#f5f4fc'],
  ['Liquid Silver','light','Bold','metal silver mirror black dramatic','#25202b','Coffin','Long','Chrome','Solid','Plain','#dbd6dd']
].map(([name,hand,mood,terms,color,shape,length,finish,art,texture,accent])=>({
  name,hand,mood,terms,d:{color,shape,length,finish,art,texture,accent,
    opacity:texture==='Jelly'?75:100,gems:name==='Liquid Silver'?[{kind:'Bar',color:'#eeeef1',x:0,y:64,size:50,angle:20}]:[]}
})));
export const colorName=color=>colors.find(c=>c[1]===color)?.[0]||color.toUpperCase();
const aliases={red:3,burgundy:4,wine:4,cherry:4,pink:1,beige:2,brown:16,cream:9,nude:2,ivory:9,purple:32,lilac:6,lavender:6,green:26,teal:7,black:8,orange:21,peach:10,coral:20,blue:29,navy:31,yellow:23,gold:24,grey:33,gray:33,rose:12,white:34};
export function parseRequest(text) {
  const words=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z]+/).filter(Boolean);
  const result={};
  for(const [prop,values] of Object.entries(options)) {
    const value=values.find(v=>(' '+words.join(' ')+' ').includes(' '+v.toLowerCase().replace('é','e')+' '));
    if(value)result[prop]=value;
  }
  if(words.includes('flowers')||words.includes('daisies'))result.art='Floral';
  if(words.includes('sparkly')||words.includes('sparkle'))result.finish='Glitter';
  for(const tex of ['Jelly','Ceramic','Shimmer','Aurora','Cat eye'])if(words.join(' ').includes(tex.toLowerCase()))result.texture=tex;
  if(words.includes('mirror'))result.finish='Chrome';
  if(result.texture==='Jelly')result.opacity=72;
  const exact=colors.find(([name])=>text.toLowerCase().includes(name.toLowerCase()));
  const keyword=words.find(w=>Object.hasOwn(aliases,w));
  if(exact||keyword)result.color=(exact||colors[aliases[keyword]])[1];
  if(/(pale|nude|soft|light|baby) pink/i.test(text))result.color=colors[0][1];
  if(/(dark|deep|wine) red/i.test(text))result.color=colors[4][1];
  if(/(no|without) (art|pattern|design)|plain/i.test(text))result.art='Solid';
  return {words,result};
}
function brightness(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16));
  return .299*r+.587*g+.114*b;
}
export function matchLooks(handInfo, mood, text, reference) {
  const {words,result}=parseRequest(text);
  const {level,ratio}=handInfo;
  // Match the customer's words and mood to salon recipes. Keep explicit
  // shape, color, length, finish and art choices ahead of the fit heuristics.
  const ranked=gallery.map(item=>{
    const tags=(item.mood+' '+item.terms).toLowerCase().split(' ');
    let score=words.reduce((n,w)=>n+(tags.includes(w)?3:0),0);
    if(item.mood===mood)score+=7;
    if(result.art===item.d.art)score+=2;
    if(result.color===item.d.color)score+=2;
    if(ratio<1.3 && ['Almond','Oval'].includes(item.d.shape))score++;
    const d={...item.d,...result};
    if(reference) d.color=reference;
    const difference=Math.abs(brightness(d.color)-level);
    score+=mood==='Minimal'?2-difference/100:difference/90;
    const contrast=difference>75?'This shade stands out against your skin in the photo.':'This shade keeps the contrast with your hand soft.';
    const shape=['Oval','Almond','Stiletto','Round'].includes(d.shape)?
      (ratio<1.3?'A tapered tip gives shorter nail beds a longer silhouette.':'The taper follows the natural length of your nails.'):
      'The flatter tip emphasizes the width of the nail.';
    return {score,d,reason:contrast+' '+shape};
  });
  return ranked.sort((a,b)=>b.score-a.score).filter((x,i,a)=>a.findIndex(y=>JSON.stringify(x.d)===JSON.stringify(y.d))===i);
}
