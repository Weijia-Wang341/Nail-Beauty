import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {colors,options,parseRequest,matchLooks,gallery} from './dist/library.js';
import {palette} from './dist/details.js';
import {surface} from './dist/light.js';
import {valid,complete,cleanNail,gem,history,changeNails,geometry,initial} from './dist/recipe.js';
import {hands,key} from './dist/polish.js';
assert.equal(new Set(colors.map(x=>x[1])).size,colors.length);
for(const [name,hex] of colors){
  assert.match(hex,/^#[0-9a-f]{6}$/);
  assert(name);
}
for(const {d,hand} of gallery){
  assert(hands[hand]);assert(valid(d));
  for(const prop of Object.keys(options))assert(options[prop].includes(d[prop]));
  assert(colors.some(c=>c[1]===d.color));
}
const request='Short oval burgundy French tips for a dinner date';
assert.deepEqual(parseRequest(request).result,{length:'Short',shape:'Oval',art:'French',color:'#650d23'});
assert.equal(parseRequest('soft pink ombre nails').result.art,'Ombré');
assert.equal(parseRequest('no art').result.art,'Solid');
for(const level of [50,135,210]){
  const profile={ratio:1.24,level};
  for(const mood of ['Any','Minimal','Romantic','Playful','Bold']){
    const matches=matchLooks(profile,mood,request,'#ffbbaa');
    assert(matches.length>0);
    assert.equal(new Set(matches.map(m=>key(m.d))).size,matches.length);
    for(const {d} of matches){
      assert.equal(d.color,'#ffbbaa');
      assert.equal(d.shape,'Oval');
      assert.equal(d.art,'French');
      assert.equal(d.length,'Short');
    }
  }
}
assert.equal(parseRequest('jelly round').result.opacity,72);
assert.equal(parseRequest('cat eye squoval').result.texture,'Cat eye');
assert.equal(parseRequest('cat eye squoval').result.shape,'Squoval');
assert.equal(key(complete(initial)),key(initial));
const edits=history(initial);
const mixed=changeNails(edits.set,3,{gems:[gem('Star')],note:'Fine line',texture:'Aurora',art:'Flakes'});
edits.commit(mixed);
assert.equal(edits.set[1].gems.length,0);
assert.equal(edits.set[3].note,'Fine line');
assert.notEqual(key(edits.set),key(initial));
assert.equal(key(JSON.parse(JSON.stringify(edits.set))),key(mixed));
edits.undo();assert.equal(key(edits.set),key(initial));
edits.redo();assert.equal(key(edits.set),key(mixed));
edits.commit(changeNails(edits.set,-1,{color:'#bbaacc'}));
assert(edits.set.every(n=>n.color==='#bbaacc'));
assert.equal(edits.set[3].gems[0].kind,'Star');
edits.undo();edits.commit(initial);assert(!edits.canRedo);
assert(!valid([initial,initial]));
assert(!valid({...initial,shape:'Invalid'}));
assert(!valid({...initial,color:'<script>'}));
assert.equal(cleanNail({...initial,width:500,gems:[null]}).width,120);
assert.deepEqual(geometry('deep'),[4,3,2,1]);
assert.deepEqual(palette([30,20,40,255,30,20,40,255,190,16,15,255]),['#be100f','#1e1428']);
const front=surface(0,0,.5,.85);
assert.deepEqual(front(0,0),{u:.5,v:.5,x:0,y:0,z:1});
assert.equal(front(.51,0),undefined);
for(const yaw of [-76,-25,0,25,76])for(const pitch of [-48,0,48]){
  const p=surface(yaw,pitch,.5,.85)(0,0);
  assert(p&&p.z>0&&Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-6);
}
assert(WebAssembly.validate(readFileSync('dist/vision/wasm/vision_wasm_internal.wasm')));
assert.equal(readFileSync('dist/assets/hand_landmarker.task').length,7819105);
console.log('Catalog, requests, saved sets, history, color sampling, 3D geometry and model asset checks passed.');
