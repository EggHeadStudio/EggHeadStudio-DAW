import test from 'node:test';
import assert from 'node:assert/strict';
import {ArrangementHistory,duplicateClip,moveClipTo,resizeClipBoundary,splitClipAtTime} from '../src/arrangement.js';
import {deleteProjectTrack} from '../src/project-state.js';

test('structural history restores deleted tracks, order, patterns, effects, mixer and Loop/backing/sidechain references',()=>{
 const tracks=[{id:'one',name:'Audio',clips:[{id:'c',asset:'shared'}],volume:.42,pan:.2,fx:{effects:[]}},{id:'two',name:'Sampler',clips:[],patterns:[{id:'p',notes:[],lengthBeats:4}],sampler:{asset:'shared'},fx:{effects:[{params:{sidechain:{sourceTrackId:'one'}}}]}}];
 const project={tracks,loop:false,loopStart:0,loopEnd:4,loopStudio:{layers:[{trackId:'one',bars:1}],backing:{trackIds:['one','two']}},masterFx:{effects:[{params:{sidechain:{sourceTrackId:'one'}}}]}};
 const expected=structuredClone(project),history=new ArrangementHistory();history.checkpoint(tracks,project,true);
 assert.equal(deleteProjectTrack(project,0),true);assert.equal(tracks[0].fx.effects[0].params.sidechain.sourceTrackId,'');assert.equal(project.masterFx.effects[0].params.sidechain.sourceTrackId,'');
 assert.equal(tracks[0].sampler.asset,'shared');assert.deepEqual(project.loopStudio.backing.trackIds,['two']);
 const deleted=structuredClone(project);history.undo(tracks,project);assert.deepEqual(project,expected);
 history.redo(tracks,project);assert.deepEqual(project,deleted);history.undo(tracks,project);assert.deepEqual(project,expected);
});

test('structural reorder is one undo operation and clip history does not overwrite later mixer edits',()=>{
 const tracks=fixture(),project={tracks,loop:false,loopStart:0,loopEnd:4},history=new ArrangementHistory();
 history.checkpoint(tracks,project,true);tracks.reverse();history.undo(tracks,project);assert.equal(tracks[0].id,'audio');history.redo(tracks,project);assert.equal(tracks[0].id,'other');
 history.checkpoint(tracks,project);tracks[0].volume=.31;tracks[0].clips.push({id:'new'});history.undo(tracks,project);assert.equal(tracks[0].volume,.31);assert.equal(tracks[0].clips.length,0);
});

test('Master export range reset is undoable without aliasing the saved boundaries',()=>{
 const tracks=fixture(),project={tracks,masterRange:{startBeat:1,endBeat:8}},history=new ArrangementHistory();
 history.checkpoint(tracks,project);delete project.masterRange;history.undo(tracks,project);assert.deepEqual(project.masterRange,{startBeat:1,endBeat:8});
 project.masterRange.endBeat=12;history.redo(tracks,project);assert.equal(project.masterRange,undefined);history.undo(tracks,project);assert.equal(project.masterRange.endBeat,12);
});

const fixture=()=>[{id:'audio',clips:[{id:'clip',bar:0,start:0,end:4,rate:1,gain:1}]},{id:'other',clips:[]}];
const ids=(()=>{let next=0;return()=>`copy-${++next}`})();

test('split uses timeline time, playback rate, and preserves both source ranges',()=>{
  const tracks=fixture(),right=splitClipAtTime(tracks,'audio','clip',.5,120,ids);
  assert.ok(right);
  assert.equal(tracks[0].clips[0].end,.5);
  assert.equal(right.start,.5);
  assert.equal(right.bar,.25);
  assert.equal(right.end,4);
});

test('split and duplicate preserve loop source bounds while using timeline loop duration',()=>{
  const tracks=fixture(),clip=tracks[0].clips[0];
  clip.start=1;clip.end=2;clip.bar=1;clip.loop=true;clip.duration=8;
  const right=splitClipAtTime(tracks,'audio','clip',5,120,ids);
  assert.ok(right);
  assert.equal(clip.start,1);
  assert.equal(clip.end,2);
  assert.equal(clip.duration,3);
  assert.equal(right.start,1);
  assert.equal(right.end,2);
  assert.equal(right.duration,5);
  const copy=duplicateClip(tracks,'audio',right.id,120,ids);
  assert.equal(copy.bar,5);
  assert.equal(copy.duration,5);
});

test('move and duplicate keep clip data and place the copy after source duration',()=>{
  const tracks=fixture();
  assert.equal(moveClipTo(tracks,'clip','other',2),true);
  const copy=duplicateClip(tracks,'other','clip',120,ids);
  assert.equal(copy.bar,4);
  assert.equal(copy.start,0);
  assert.equal(tracks[0].clips.length,0);
  assert.equal(tracks[1].clips.length,2);
});

test('trim boundaries constrain source time and move the left edge on the timeline',()=>{
  const clip={bar:1,start:1,end:3,rate:2};
  assert.equal(resizeClipBoundary(clip,'start',2,5,120),true);
  assert.equal(clip.start,2);
  assert.equal(clip.bar,1.25);
  assert.equal(resizeClipBoundary(clip,'end',8,5,120),true);
  assert.equal(clip.end,5);
});

test('arrangement history restores clip edits and supports redo',()=>{
  const tracks=fixture(),history=new ArrangementHistory();
  history.checkpoint(tracks);
  tracks[0].clips[0].bar=3;
  assert.equal(history.undo(tracks),true);
  assert.equal(tracks[0].clips[0].bar,0);
  assert.equal(history.redo(tracks),true);
  assert.equal(tracks[0].clips[0].bar,3);
});
