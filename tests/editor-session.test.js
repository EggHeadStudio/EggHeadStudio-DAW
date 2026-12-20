import test from 'node:test';
import assert from 'node:assert/strict';
import {EditorSession} from '../src/editor-session.js';

test('editor state retains surviving track/pattern IDs and prunes removed owners',()=>{
 const session=new EditorSession(),history=session.map(),selection=session.map();
 for(const id of ['track','legacy','pattern','removed'])history.set(id,{undo:[id]});
 selection.set('track',3);selection.set('deleted-track',7);
 session.retain({tracks:[{id:'track',pattern:{id:'legacy'},patterns:[{id:'pattern'}]}]});
 assert.deepEqual([...history.keys()],['track','legacy','pattern']);
 assert.deepEqual([...selection],[['track',3]]);
});
test('project replacement clears history even when incoming project reuses stable IDs',()=>{
 const session=new EditorSession(),history=session.map();history.set('same-id',{undo:['old project']});
 session.clear();session.retain({tracks:[{id:'same-id'}]});assert.equal(history.size,0);
});
test('repeated creation/deletion does not retain editor owners',()=>{
 const session=new EditorSession(),states=session.map();
 for(let cycle=0;cycle<1000;cycle++){
  states.set(`track-${cycle}`,{notes:new Float32Array(100)});
  session.retain({tracks:[{id:`track-${cycle}`}]});assert.equal(states.size,1);
  session.retain({tracks:[]});assert.equal(states.size,0);
 }
});

import {RecordingStudio} from '../src/recording-studio.js';
test('project replacement resets idle Recording UI preferences and routing selection',()=>{
 const studio=new RecordingStudio({});studio.selection.set('old',{enabled:true,volume:.2});studio.armed=true;studio.monitoring=true;studio.trackId='old';studio.punch.enabled=true;studio.target={id:'old'};studio.timing={startFrame:123};studio.capture={state:'complete'};
 assert.equal(studio.resetSession(),true);assert.equal(studio.selection.size,0);assert.equal(studio.armed,false);assert.equal(studio.monitoring,false);assert.equal(studio.trackId,null);assert.equal(studio.punch.enabled,false);assert.equal(studio.target,null);assert.equal(studio.timing,null);assert.equal(studio.capture,null);
});
test('Recording session reset cannot discard active or buffered recovery state',()=>{
 for(const state of ['requesting','recording','finalizing','unsaved']){
  const studio=new RecordingStudio({});studio.state=state;studio.pending={pcm:'retained'};studio.selection.set('keep',{volume:1});
  assert.equal(studio.resetSession(),false);assert.equal(studio.pending.pcm,'retained');assert.equal(studio.selection.size,1);
 }
});
