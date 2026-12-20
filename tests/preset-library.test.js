import test from 'node:test';
import assert from 'node:assert/strict';
import {editPresetLibrary} from '../src/preset-library.js';
for(const array of [false,true])test(`preset lifecycle preserves DSP data and original collection (${array?'effect chain':'mastering'})`,()=>{
 const value={gain:-3,bands:[{q:2}]},original=array?[{name:'Mine',effects:[value]}]:{Mine:value},snapshot=structuredClone(original);
 const renamed=editPresetLibrary(original,{action:'rename',index:0,name:'Renamed'});
 const duplicated=editPresetLibrary(renamed,{action:'duplicate',index:0,name:'Copy'});
 const removed=editPresetLibrary(duplicated,{action:'remove',index:0});
 assert.deepEqual(original,snapshot);assert.equal(array?removed[0].name:Object.keys(removed)[0],'Copy');
 assert.deepEqual(array?removed[0].effects:[removed.Copy],[value]);
});
test('factory destination names, collisions, empty names and stale indices are protected',()=>{
 for(const name of ['Factory','Other',''])assert.throws(()=>editPresetLibrary({Mine:{},Other:{}},{action:'rename',index:0,name,protectedNames:['Factory']}));
 assert.deepEqual(editPresetLibrary({Factory:{}},{action:'remove',index:0,protectedNames:['Factory']}),{});
 assert.throws(()=>editPresetLibrary([],{action:'remove',index:0}));
});
test('preset names cannot alter the collection prototype',()=>{
 const next=editPresetLibrary({Mine:{gain:1}},{action:'rename',index:0,name:'__proto__'});
 assert.equal(Object.getPrototypeOf(next),Object.prototype);assert.equal(Object.hasOwn(next,'__proto__'),true);assert.equal(next.__proto__.gain,1);
});

import {MASTERING_PRESETS} from '../src/mastering.js';
test('removing a legacy user preset with a factory name preserves the factory library',()=>{
 const name=Object.keys(MASTERING_PRESETS)[0],before=JSON.stringify(MASTERING_PRESETS);
 const user={[name]:{outputGainDb:-3}};
 assert.deepEqual(editPresetLibrary(user,{action:'remove',index:0,protectedNames:Object.keys(MASTERING_PRESETS)}),{});
 assert.equal(JSON.stringify(MASTERING_PRESETS),before);assert.equal(user[name].outputGainDb,-3);
});
