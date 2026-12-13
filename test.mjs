import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {colors,options,parseRequest,matchLooks,gallery} from './dist/library.js';
import {hands,key} from './dist/polish.js';
assert.equal(new Set(colors.map(x=>x[1])).size,colors.length);
for(const [name,hex] of colors){
  assert.match(hex,/^#[0-9a-f]{6}$/);
  assert(name);
}
for(const {d,hand} of gallery){
  assert(hands[hand]);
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
assert(WebAssembly.validate(readFileSync('dist/vision/wasm/vision_wasm_internal.wasm')));
assert.equal(readFileSync('dist/assets/hand_landmarker.task').length,7819105);
console.log('Catalog, requests, overrides, deduplication and model asset checks passed.');
