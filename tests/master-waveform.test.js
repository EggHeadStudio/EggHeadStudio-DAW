import test from 'node:test';
import assert from 'node:assert/strict';
import {createMasterRangeRenderPlan,createMasterWaveformPeaks,createTrackWaveformProject,cropMasterAudioBuffer,fitMasterRange,masterRangeInSeconds} from '../src/master-waveform.js';
import {playheadHeightToMaster} from '../src/timeline.js';

function buffer(channels,sampleRate){
 const length=channels[0].length;
 return{length,sampleRate,numberOfChannels:channels.length,getChannelData:index=>channels[index]};
}

test('master waveform keeps measured stereo peaks in bounded time bins',()=>{
 const output=buffer([
  Float32Array.from([-.8,-.2,.1,.4,-.3,.7,.2,0]),
  Float32Array.from([.6,.2,-.4,-.1,.5,-.7,.3,.1])
 ],8);
 const peaks=createMasterWaveformPeaks(output,{samplesPerSecond:2});
 assert.equal(peaks.duration,1);
 assert.equal(peaks.channels.length,2);
 const rounded=values=>[...values].map(value=>Number(value.toFixed(1)));
 assert.deepEqual(rounded(peaks.channels[0].minimum),[-.8,-.3]);
 assert.deepEqual(rounded(peaks.channels[0].maximum),[.4,.7]);
 assert.deepEqual(rounded(peaks.channels[1].minimum),[-.4,-.7]);
 assert.deepEqual(rounded(peaks.channels[1].maximum),[.6,.5]);
});

test('master waveform limits peak storage for long rendered projects',()=>{
 const output=buffer([new Float32Array(48000),new Float32Array(48000)],48000);
 const peaks=createMasterWaveformPeaks(output,{samplesPerSecond:1000,maxSamples:128});
 assert.equal(peaks.channels[0].minimum.length,128);
});

test('master waveform rejects invalid audio buffers and resolution',()=>{
 assert.throws(()=>createMasterWaveformPeaks(null),TypeError);
 const output=buffer([new Float32Array([0])],1);
 assert.throws(()=>createMasterWaveformPeaks(output,{samplesPerSecond:0}),RangeError);
});

test('isolated track waveform renders muted tracks without changing project mute or solo state',()=>{
 const project={tracks:[
  {id:'muted-audio',mute:true,solo:false,clips:[]},
  {id:'other',mute:false,solo:true,clips:[]}
 ]};
 const isolated=createTrackWaveformProject(project,'muted-audio');
 assert.deepEqual(isolated.tracks.map(({mute,solo})=>({mute,solo})),[
  {mute:false,solo:true},
  {mute:true,solo:false}
 ]);
 assert.deepEqual(project.tracks.map(({mute,solo})=>({mute,solo})),[
  {mute:true,solo:false},
  {mute:false,solo:true}
 ]);
 assert.throws(()=>createTrackWaveformProject(project,'missing'),RangeError);
});

test('master export ranges enforce a one-beat minimum and convert using tempo',()=>{
 assert.deepEqual(fitMasterRange({startBeat:2,endBeat:2.5},0),{startBeat:2,endBeat:3});
 assert.deepEqual(masterRangeInSeconds({startBeat:4,endBeat:8},120),{start:2,end:4});
 assert.throws(()=>masterRangeInSeconds({startBeat:0,endBeat:.5},120),RangeError);
});

test('master range render contains only selected clip intersections and appends the existing effect tail',()=>{
 const project={bpm:120,masterRange:{startBeat:2,endBeat:6},tracks:[
  {id:'a',volume:1,pan:0,mute:false,solo:false,fx:{effects:[]},clips:[{id:'left',asset:'a',bar:0,start:0,end:2,rate:1},{id:'loop',asset:'a',bar:1,start:1,end:2,rate:1,loop:true,duration:3}]},
  {id:'b',volume:1,pan:0,mute:false,solo:false,fx:{effects:[{type:'reverb',enabled:true,params:{decay:2}}]},clips:[{id:'right',asset:'b',bar:1,start:2,end:4,rate:1}]}
 ]},plan=createMasterRangeRenderPlan(project,new Map(),{startBeat:2,endBeat:6},(()=>{let i=0;return()=>`range-${++i}`})());
 assert.deepEqual(plan.project.tracks[0].clips.map(clip=>({id:clip.id,bar:clip.bar,start:clip.start,end:clip.end})),[
  {id:'range-1',bar:0,start:1,end:2},
  {id:'range-2',bar:.5,start:1,end:2}
 ]);
 assert.equal(plan.project.tracks[0].clips[1].loop,true);
 assert.equal(plan.project.tracks[0].clips[1].duration,1);
 assert.equal(plan.project.tracks[1].clips[0].bar,.5);
 assert.equal(plan.durationSeconds,2);
 assert.ok(plan.tailSeconds>=3);
 assert.ok(plan.renderDurationSeconds>=plan.durationSeconds+plan.tailSeconds);
 assert.equal(plan.cropRange.startBeat,0);
 assert.equal(plan.cropRange.endBeat,4+plan.tailSeconds*2);
 assert.equal(plan.project.masterRange,undefined);
 assert.equal(project.tracks[0].clips[0].id,'left');
});

test('master crop returns exactly the selected stereo audio frames and pads beyond the render',()=>{
 const output=buffer([Float32Array.from([0,1,2,3,4,5,6,7]),Float32Array.from([10,11,12,13,14,15,16,17])],4);
 const crop=cropMasterAudioBuffer(output,{startBeat:1,endBeat:3},60,(channels,length,sampleRate)=>buffer(Array.from({length:channels},()=>new Float32Array(length)),sampleRate));
 assert.equal(crop.length,8);
 assert.deepEqual([...crop.getChannelData(0)],[4,5,6,7,0,0,0,0]);
 assert.deepEqual([...crop.getChannelData(1)],[14,15,16,17,0,0,0,0]);
});

test('playhead extent ends at the Master row bottom for any track count',()=>{
 assert.equal(playheadHeightToMaster(318,84,72),330);
 assert.equal(playheadHeightToMaster(566,84,72),578);
 assert.equal(playheadHeightToMaster(40,24,72),0);
 assert.throws(()=>playheadHeightToMaster(-1,84,72),RangeError);
});
