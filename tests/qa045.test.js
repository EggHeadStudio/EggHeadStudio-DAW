import test from 'node:test';
import assert from 'node:assert/strict';
import {inferSmartLoop,prepareSmartLoop,smartLoopAdmissionFrame} from '../src/smart-loop.js';
import {beginEditTransaction,restoreEditValue,bindEditTransactions} from '../src/edit-transaction.js';
import {ArrangementHistory} from '../src/arrangement.js';
import {duplicateProjectTrack} from '../src/track-duplicate.js';
import {recordingInputConstraints,normalizeRecordingInput,describeRecordingInput} from '../src/recording-input.js';
import {analyzeAudioTiming} from '../src/audio-timing-analysis.js';
import {AudioEngine} from '../src/audio.js';
import {getProjectAssetIds} from '../src/portable-project.js';

const buffer=(channels,frames,rate)=>{const data=Array.from({length:channels},()=>new Float32Array(frames));return{length:frames,sampleRate:rate,duration:frames/rate,numberOfChannels:channels,getChannelData:channel=>data[channel]}};
for(const rate of [44100,48000,96000])for(const bpm of [40,120,240])test(`Smart required sequence ${rate} Hz ${bpm} BPM`,()=>{
 assert.deepEqual([1.13,2.08,3.15,1.04].map(bars=>inferSmartLoop({frames:Math.round(bars*240/bpm*rate),sampleRate:rate,bpm}).bars),[1,2,4,1]);
});
test('Smart length ties, very short, capacity and family validation',()=>{
 const choose=(bars,family='binary')=>inferSmartLoop({frames:Math.max(1,Math.round(bars*96000)),sampleRate:48000,bpm:120,family});
 assert.equal(choose(3).bars,2);assert.equal(choose(0).bars,1);assert.equal(choose(100).bars,16);assert.equal(choose(5.8,'ternary').bars,6);assert.equal(choose(20,'ternary').bars,12);
 assert.throws(()=>choose(1,'bogus'));assert.throws(()=>inferSmartLoop({frames:NaN,sampleRate:48000,bpm:120}));
});
for(const length of [48000,110000])test(`Smart derivative trims/pads, coherent stereo, originals unchanged (${length})`,async()=>{
 const original=buffer(2,length,48000);for(let i=0;i<length;i++){original.getChannelData(0)[i]=.2*Math.sin(i*.05);original.getChannelData(1)[i]=-original.getChannelData(0)[i]}
 const copy=original.getChannelData(0).slice(),plan=inferSmartLoop({frames:length,sampleRate:48000,bpm:120}),out=await prepareSmartLoop(original,plan,buffer);
 assert.equal(out.length,96000);assert.deepEqual(original.getChannelData(0),copy);assert.equal(out.getChannelData(0)[0],0);assert.equal(out.getChannelData(0).at(-1),0);
 for(let i=0;i<out.length;i++)assert.equal(out.getChannelData(0)[i]+out.getChannelData(1)[i],0);
 assert.equal(out.getChannelData(0)[1000],copy[1000]);if(length<out.length)assert.ok(out.getChannelData(0).subarray(length).every(sample=>sample===0));
});
test('Smart preparation cancellation leaves original intact',async()=>{const source=buffer(1,96000,48000),controller=new AbortController();controller.abort();await assert.rejects(prepareSmartLoop(source,{targetFrames:96000},buffer,{signal:controller.signal}),{name:'AbortError'});assert.equal(source.length,96000)});
test('Owner-scoped history groups updates without replacing concurrent captured clips',()=>{
 const history=new ArrangementHistory(),track={id:'a',volume:1,clips:[]},project={tracks:[track]};let current=project;
 const transaction=beginEditTransaction({valid:()=>current===project,read:()=>track.volume,write:value=>track.volume=value});
 for(let i=0;i<100;i++)track.volume=i/100;
 track.clips.push({id:'new-capture'});assert.equal(transaction.commit(history),true);assert.equal(history.undoStack.length,1);
 assert.equal(history.undo(project.tracks,project),true);assert.equal(track.volume,1);assert.equal(track.clips[0].id,'new-capture');assert.equal(history.redo(project.tracks,project),true);assert.equal(track.volume,.99);
 current={};assert.equal(history.undo(project.tracks,project),false);assert.equal(track.volume,.99);
});
test('Cancelled and unchanged transactions do not create history entries',()=>{let value=1;const history=new ArrangementHistory(),scope={read:()=>value,write:v=>value=v};const edit=beginEditTransaction(scope);value=2;edit.cancel();assert.equal(value,1);assert.equal(edit.commit(history),false);assert.equal(beginEditTransaction(scope).commit(history),false);assert.equal(history.undoStack.length,0)});
test('Track copy has independent patterns, notes, pads, FX and take identities, shared PCM, explicit membership',()=>{
 const source={id:'track',name:'Keys',sampler:{asset:'pcm'},drumRack:{selectedPadId:'pad',pads:[{id:'pad',asset:'pcm'}]},fx:{effects:[{id:'fx',params:{sidechain:{sourceTrackId:'external'}}}]},patterns:[{id:'pattern',notes:[{id:'note',takeId:'take'}]}],clips:[{id:'clip',asset:'pcm',patternId:'pattern',recording:{takeId:'take',groupId:'group'},loopStudio:true}]};
 const project={tracks:[source],loopStudio:{layers:[{trackId:'track',bars:1,phaseBars:0}],backing:{trackIds:['track']}}};let id=0;const copy=duplicateProjectTrack(project,'track',()=>`new-${++id}`);
 assert.notEqual(copy.id,source.id);assert.notEqual(copy.patterns[0].id,'pattern');assert.equal(copy.clips[0].patternId,copy.patterns[0].id);assert.equal(copy.clips[0].recording.takeId,copy.patterns[0].notes[0].takeId);assert.notEqual(copy.drumRack.pads[0].id,'pad');assert.equal(copy.drumRack.selectedPadId,copy.drumRack.pads[0].id);assert.equal(copy.fx.effects[0].params.sidechain.sourceTrackId,'external');assert.equal(copy.clips[0].asset,'pcm');assert.equal(project.loopStudio.layers[1].trackId,copy.id);assert.deepEqual(project.loopStudio.backing.trackIds,['track']);copy.patterns[0].notes[0].velocity=.1;assert.equal(source.patterns[0].notes[0].velocity,undefined);assert.throws(()=>duplicateProjectTrack(project,'master',()=>''));
});
test('Portable audio collection includes original and derived assets',()=>{assert.deepEqual([...getProjectAssetIds({tracks:[{clips:[{asset:'derived',audioProcessing:{originalAssetId:'original',processedAssetId:'derived'}}]}]})].sort(),['derived','original'])});
test('Recording profiles explicitly distinguish raw, requested and actual support',()=>{
 assert.equal(normalizeRecordingInput({profile:'bogus'}).profile,'raw');
 assert.deepEqual(recordingInputConstraints({profile:'raw',noiseSuppression:true},{echoCancellation:true,noiseSuppression:true,autoGainControl:true}),{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:false});
 const wanted=recordingInputConstraints({profile:'speaker'},{echoCancellation:true},'device');assert.equal(wanted.echoCancellation,true);assert.equal(wanted.noiseSuppression,false);assert.deepEqual(wanted.deviceId,{exact:'device'});
 assert.equal(recordingInputConstraints({profile:'speaker'},{}).echoCancellation,false);assert.equal(describeRecordingInput(wanted,{}).rawConfirmed,false);assert.equal(describeRecordingInput(wanted,{echoCancellation:false,noiseSuppression:false,autoGainControl:false}).rawConfirmed,true);
});
test('Experimental onset analysis finds known early/late impulses without changing audio',()=>{
 const pcm=new Float32Array(48000*4),frames=[2400,23520,48960,70800,96480,118800,145440,167040];
 for(const at of frames)for(let i=0;i<480;i++)pcm[at+i]=.4*Math.sin(i*.5);const original=pcm.slice();const result=analyzeAudioTiming([pcm],48000,120);
 assert.equal(result.onsets.length,frames.length);assert.equal(result.applied,false);assert.equal(result.tempoAmbiguous,true);assert.deepEqual(pcm,original);assert.ok(result.onsets.every((frame,index)=>Math.abs(frame-frames[index])<=480));
});
test('Silence and sustained tone receive no forced timing correction',()=>{for(const pcm of [new Float32Array(192000),Float32Array.from({length:192000},(_,i)=>.2*Math.sin(2*Math.PI*440*i/48000))]){const result=analyzeAudioTiming([pcm],48000,120);assert.equal(result.eligible,false);assert.equal(result.applied,false)}});
test('Scheduler starvation preserves sounding/held sources and deduplicates overlap recovery',()=>{
 const engine=new AudioEngine(),starts=[],stops=[],parameter={setValueAtTime(){},linearRampToValueAtTime(){}};
 const node=()=>({gain:parameter,connect(){return this},disconnect(){}});
 engine.ctx={currentTime:0,sampleRate:48000,createGain:node,createBufferSource(){return{playbackRate:{},connect(){return node()},start(...args){starts.push(args)},stop(...args){stops.push(args)},disconnect(){}}}};
 engine.playing=true;engine.startedAt=0;engine.offset=0;engine.scheduleTime=0;engine.schedulePosition=0;engine.scheduleInitial=true;
 engine.playbackProject={bpm:120,tracks:[{id:'a',clips:[{id:'clip',asset:'pcm',bar:0,start:0,end:4,gain:1}]}]};engine.playbackBuffers=new Map([['pcm',{}]]);engine.trackNodes.set('a',{input:{}});
 const held={stop(){throw new Error('Held voice was interrupted')},disconnect(){}};engine.registerSource(held,[],'live');
 engine.scheduleAhead();engine.ctx.currentTime=.4;engine.scheduleAhead();assert.equal(starts.length,1);assert.deepEqual(stops,[[4]]);assert.ok(engine.sources.includes(held));assert.equal(engine.timingDiagnostics.starvations,1);assert.ok(Math.abs(engine.timingDiagnostics.maxLatenessSeconds-.25)<1e-8);
});

test('Smart admission uses one audio-clock snapshot even across a context quantum',()=>{
 let reads=0;const engine=new AudioEngine();engine.playing=true;engine.startedAt=10;engine.offset=.25;engine.ctx={sampleRate:48000,get currentTime(){return 10+(reads++)*128/48000}};
 const audioTime=engine.ctx.currentTime,position=engine.positionAt(audioTime),frame=smartLoopAdmissionFrame({audioTime,position,bars:1,bpm:120,sampleRate:48000});
 assert.equal(reads,1);assert.equal(position,.25);assert.equal(frame,564000);assert.equal(Math.round((audioTime+2-position)*48000),frame);
});

test('Cancellation preserves effect, parameter and EQ-band identities for continued editing',()=>{
 const fx={effects:[{id:'eq',params:{bands:[{frequency:1000,gain:0}]}}]},effect=fx.effects[0],params=effect.params,band=params.bands[0];
 const transaction=beginEditTransaction({read:()=>fx,write:value=>restoreEditValue(fx,value)});band.frequency=2345;band.gain=9;transaction.cancel();
 assert.equal(fx.effects[0],effect);assert.equal(effect.params,params);assert.equal(params.bands[0],band);assert.equal(band.frequency,1000);assert.equal(band.gain,0);
 band.gain=2;assert.equal(fx.effects[0].params.bands[0].gain,2);
});

test('Direct EQ keyboard callbacks commit on keyup without a DOM change event',async()=>{
 let value=0;const root=new EventTarget(),history=new ArrangementHistory(),dispose=bindEditTransactions(root,{history,resolve:()=>({key:'eq',read:()=>value,write:v=>value=v})});
 root.dispatchEvent(new Event('keydown'));value=.5;root.dispatchEvent(new Event('keyup'));await Promise.resolve();assert.equal(history.undoStack.length,1);history.undo([]);assert.equal(value,0);dispose();
});
test('Wheel edits form one bounded transaction and dispose clears the timer',t=>{
 t.mock.timers.enable({apis:['setTimeout']});let value=0;const root=new EventTarget(),history=new ArrangementHistory(),dispose=bindEditTransactions(root,{history,resolve:()=>({key:'eq',read:()=>value,write:v=>value=v})});
 for(let i=1;i<=30;i++){root.dispatchEvent(new Event('wheel'));value=i;t.mock.timers.tick(2)}
 assert.equal(history.undoStack.length,0);t.mock.timers.tick(181);assert.equal(history.undoStack.length,1);history.undo([]);assert.equal(value,0);dispose();
});
