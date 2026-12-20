import test from 'node:test';
import assert from 'node:assert/strict';
import {editLoopLayer} from '../src/loop-layer-actions.js';
import {ArrangementHistory} from '../src/arrangement.js';
import {removeLoopTake} from '../src/loop-studio.js';
import {LoopInstrumentCapture} from '../src/loop-studio.js';
import {PerformanceInputEventStream} from '../src/performance-input-events.js';
import {disposeLoopCaptures} from '../src/loop-layer-actions.js';

test('capture disposal releases just its owning entry and metronome',()=>{
 const calls=[],captures=new Map([['a',{dispose:()=>calls.push('dispose'),metronomeStop:()=>calls.push('click')}],['b',{dispose:()=>calls.push('other')}]]);
 disposeLoopCaptures(captures,'a');assert.deepEqual(calls,['click','dispose']);assert.deepEqual([...captures.keys()],['b']);
 disposeLoopCaptures(captures,'a');assert.equal(calls.length,2);
});
test('project reset releases all Loop event subscriptions without changing project material',()=>{
 const events=new PerformanceInputEventStream(),track={id:'a',sampler:{},clips:[],patterns:[]},project={tracks:[track]},before=structuredClone(project);
 const captures=new Map(['a','b'].map(id=>[id,new LoopInstrumentCapture({project,track,bars:1,bpm:120,idFactory:()=>id,events})]));
 assert.equal(events.listeners.size,2);disposeLoopCaptures(captures);assert.equal(captures.size,0);assert.equal(events.listeners.size,0);assert.deepEqual(project,before);
});
test('a detached view callback cannot prevent Loop subscription teardown',()=>{
 const events=new PerformanceInputEventStream(),track={id:'a',sampler:{},clips:[],patterns:[]};
 const capture=new LoopInstrumentCapture({project:{tracks:[track]},track,bars:1,bpm:120,idFactory:()=>'',events,onChange:()=>{throw Error('detached view')}});
 assert.throws(()=>capture.dispose(),/detached view/);assert.equal(events.listeners.size,0);
});

const fixture=()=>({loop:true,loopStart:0,loopEnd:4,masterFx:{effects:[]},tracks:[{id:'a',clips:[{id:'loop',loopStudio:true,patternId:'shared'},{id:'private',loopStudio:true,patternId:'private'},{id:'copy',patternId:'shared',asset:'pcm'}],patterns:[{id:'shared',notes:[{id:'n'}]},{id:'private',notes:[]}]},{id:'b',clips:[{id:'other',loopStudio:true,asset:'pcm'}]}],loopStudio:{version:1,layers:[{trackId:'a',bars:3,phaseBars:1},{trackId:'b',bars:4,phaseBars:2}],backing:{trackIds:['a','b']}}});
for(const action of ['clear','remove'])test(`${action} owns only Loop material, preserves shared pattern, project track and backing`,()=>{
 const project=fixture(),other=structuredClone(project.tracks[1]),backing=structuredClone(project.loopStudio.backing);
 assert.equal(editLoopLayer(project,'a',action),true);
 assert.equal(project.tracks.length,2);assert.deepEqual(project.tracks[0].clips,[{id:'copy',patternId:'shared',asset:'pcm'}]);
 assert.deepEqual(project.tracks[0].patterns,[{id:'shared',notes:[{id:'n'}]}]);assert.deepEqual(project.tracks[1],other);assert.deepEqual(project.loopStudio.backing,backing);
 assert.equal(project.loopStudio.layers.some(layer=>layer.trackId==='a'),action==='clear');
});
test('layer order preserves exact phase, material and references; stale actions are inert',()=>{
 const project=fixture(),tracks=structuredClone(project.tracks),before=structuredClone(project);
 assert.equal(editLoopLayer(project,'a','earlier'),false);assert.equal(editLoopLayer(project,'missing','remove'),false);assert.deepEqual(project,before);
 assert.equal(editLoopLayer(project,'a','later'),true);assert.deepEqual(project.tracks,tracks);assert.deepEqual(project.loopStudio.layers,[before.loopStudio.layers[1],before.loopStudio.layers[0]]);
});
test('structural history restores a removed layer and its exact material atomically',()=>{
 const project=fixture(),before=structuredClone(project),history=new ArrangementHistory();
 history.checkpoint(project.tracks,project,true);editLoopLayer(project,'a','remove');const after=structuredClone(project);
 assert.equal(history.undo(project.tracks,project),true);assert.deepEqual(project,before);
 assert.equal(history.redo(project.tracks,project),true);assert.deepEqual(project,after);
});
test('removing a saved instrument take isolates a pattern also referenced by Arrangement',()=>{
 const track={clips:[{id:'loop',loopStudio:true,patternId:'shared'},{id:'arr',patternId:'shared'}],patterns:[{id:'shared',notes:[{id:'n',takeId:'take'},{id:'keep',takeId:'other'}]}]};
 const original=structuredClone(track.patterns[0]);
 assert.equal(removeLoopTake(track,'take',()=> 'independent'),1);
 assert.deepEqual(track.patterns[0],original);assert.equal(track.clips[1].patternId,'shared');assert.equal(track.clips[0].patternId,'independent');
 assert.deepEqual(track.patterns[1].notes,[{id:'keep',takeId:'other'}]);
});
