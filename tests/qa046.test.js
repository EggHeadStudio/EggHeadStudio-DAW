import test from 'node:test';
import assert from 'node:assert/strict';
import {planInputProcessing,applyInputProcessing,originalAudioRegion} from '../src/recording-processing.js';
import {inferSmartLoop,fitSmartNotes} from '../src/smart-loop.js';
import {LoopInstrumentCapture,refitSmartInstrument,finishSmartCapturesBeforeStop,createLoopPlaybackProject} from '../src/loop-studio.js';
import {loopClipOccurrences} from '../src/audio.js';
import {createProjectTrack} from '../src/project-state.js';
import {patternForClip} from '../src/instrument-clips.js';
import {duplicateLoopLayer,duplicateLoopTake} from '../src/loop-duplicate.js';
import {correctRhythmicTiming} from '../src/rhythmic-sync.js';
import {normalizeProjectSchema} from '../src/project-state.js';
import {encodeWavAsync} from '../src/export-dsp.js';
import {ArrangementHistory} from '../src/arrangement.js';
const buffer=(channels,length,rate)=>{const data=Array.from({length:channels},()=>new Float32Array(length));return{length,sampleRate:rate,numberOfChannels:channels,duration:length/rate,getChannelData:c=>data[c]}};
let n=0;const id=()=>`qa046-${++n}`;
for(const frequency of [80,440,8000])for(const amplitude of [.005,.18,.98])test(`Input gain ${frequency} Hz / ${amplitude} retains original and protects peaks`,async()=>{
 const source=buffer(1,48000,48000),pcm=source.getChannelData(0);for(let i=0;i<pcm.length;i++)pcm[i]=amplitude*Math.sin(2*Math.PI*frequency*i/48000);const original=pcm.slice();
 const raw=planInputProcessing([pcm],48000,{});assert.equal(raw.gain,1);assert.equal(await applyInputProcessing(source,raw,buffer),source);
 const plan=planInputProcessing([pcm],48000,{gainDb:12}),processed=await applyInputProcessing(source,plan,buffer);assert.deepEqual(pcm,original);assert.ok(plan.outputPeak<=10**(-1/20)+1e-9);assert.equal(processed.length,source.length);
 for(let i=0;i<pcm.length;i++)assert.ok(Math.abs(processed.getChannelData(0)[i]-pcm[i]*plan.gain)<1e-7);
 console.log(JSON.stringify({kind:'qa046-gain',frequency,amplitude,inputRms:plan.input.rms,outputRms:plan.outputRms,appliedGainDb:plan.appliedGainDb,outputPeak:plan.outputPeak,originalMaximumError:0}));
});
test('Smart Level bounds low-signal normalization and skips silence/stationary noise',()=>{
 const tone=Float32Array.from({length:48000},(_,i)=>.001*Math.sin(i*.1)),plan=planInputProcessing([tone],48000,{normalize:true});assert.equal(plan.appliedGainDb,24);
 const silence=new Float32Array(48000);assert.equal(planInputProcessing([silence],48000,{normalize:true}).gain,1);
 let seed=5;const noise=Float32Array.from({length:48000},()=>{seed=(1664525*seed+1013904223)>>>0;return((seed/4294967296)**5-.1666667)*.001});assert.ok(planInputProcessing([noise],48000,{normalize:true}).appliedGainDb<=0);
});
for(const type of ['sampler','drumRack'])for(const [actual,bars]of [[1.13,1],[2.08,2],[3.15,4],[1.04,1]])test(`Smart ${type} ${actual} -> ${bars} bars with recoverable editable events`,()=>{
 const track=createProjectTrack({type,name:type,color:'#77bdb2'},id(),{instrumentClipModel:true}),project={bpm:120,tracks:[track],loopStudio:{version:1,layers:[{trackId:track.id,bars:1,phaseBars:0}]}},events={subscribe:fn=>{events.send=fn;return()=>{}}};
 const capture=new LoopInstrumentCapture({project,track,bars:1,bpm:120,idFactory:id,events,mode:'smart',overdub:false});capture.start(2);
 const event={trackId:track.id,kind:type==='sampler'?'note':'pad',pointerId:1,midi:60,padId:type==='drumRack'?track.drumRack.pads[0].id:undefined,velocity:.7};events.send({...event,type:'noteOn',audioTime:2.037});events.send({...event,type:'noteOff',audioTime:2.437});
 events.send({...event,pointerId:2,type:'noteOn',audioTime:2+actual*2-.05});const take=capture.finish(2+actual*2,48000),clip=track.clips.find(c=>c.id===take.clipId),pattern=patternForClip(track,clip);
 assert.equal(capture.bars,bars);assert.equal(clip.instrumentCaptures[0].frames,Math.round(actual*2*48000));assert.ok(pattern.notes.length>=2);assert.equal(clip.instrumentCaptures[0].originalNotes[0].beat,(2.037-2)*120/60);assert.equal(pattern.lengthBeats,bars*4);assert.ok(pattern.notes.every(note=>note.beat<bars*4&&note.durationBeats>0));
 const original=structuredClone(clip.instrumentCaptures[0].originalNotes);refitSmartInstrument(track,clip,2,id);assert.deepEqual(clip.instrumentCaptures[0].originalNotes,original);assert.equal(patternForClip(track,clip).lengthBeats,8);
 const copied=duplicateLoopTake(track,take.takeId,id);assert.notEqual(copied.id,clip.id);const layer=duplicateLoopLayer(project,track.id,id);assert.ok(layer.clips.every(c=>c.loopStudio));assert.ok(layer.patterns.every(p=>!track.patterns.some(q=>q.id===p.id)));capture.dispose();
});
test('Smart event seam fitting preserves full held-note duration and wraps late onsets',()=>{const notes=fitSmartNotes([{id:'original',beat:4.2,durationBeats:8.5,midi:60,velocity:.7}],1,id);assert.ok(Math.abs(notes.reduce((sum,n)=>sum+n.durationBeats,0)-8.5)<1e-9);assert.ok(notes.every(note=>note.beat>=0&&note.beat+note.durationBeats<=4+1e-9))});
test('Rhythmic correction moves actual PCM onsets, preserves stereo/pitch segments and original',()=>{
 const rate=48000,source=new Float32Array(rate*5),times=[.03,.47,1.035,1.475,2.025,2.47,3.03,3.48,4.025],expected=times.map(t=>Math.round(t/.5)*.5);
 for(const t of times){const start=Math.round(t*rate);for(let i=0;i<rate*.12;i++)source[start+i]+=.65*Math.sin(2*Math.PI*1000*i/rate)*Math.exp(-i/(rate*.022))}
 const right=Float32Array.from(source,x=>x*.5),original=source.slice(),result=correctRhythmicTiming([source,right],rate,120,{strength:100});assert.equal(result.applied,true);
 const observed=expected.map(t=>{const from=Math.max(0,Math.round((t-.05)*rate)),end=Math.min(result.channels[0].length,Math.round((t+.05)*rate));for(let i=from;i<end;i++)if(Math.abs(result.channels[0][i])>.03)return i/rate;return NaN}),before=times.reduce((sum,t,i)=>sum+Math.abs(t-expected[i]),0)/times.length,after=observed.reduce((sum,t,i)=>sum+Math.abs(t-expected[i]),0)/times.length;
 assert.ok(observed.every((t,i)=>Math.abs(t-expected[i])<=.005),JSON.stringify({observed,expected}));assert.ok(after<before*.3);assert.deepEqual(source,original);for(let i=0;i<source.length;i++)assert.ok(Math.abs(result.channels[1][i]-result.channels[0][i]*.5)<=1e-6);
 const zero=correctRhythmicTiming([source],rate,120,{strength:0});assert.deepEqual(zero.channels[0],source);
 console.log(JSON.stringify({kind:'qa046-rhythmic-sync',beforeMeanMs:before*1000,afterMeanMs:after*1000,observed,expected,frames:result.targetFrames,originalMaximumError:0}));
});
test('Sustained/ambiguous material is never forced to the rhythmic grid',()=>{const tone=Float32Array.from({length:48000},(_,i)=>.2*Math.sin(i*.1)),result=correctRhythmicTiming([tone],48000,120);assert.equal(result.applied,false);assert.deepEqual(result.channels[0],tone)});

test('Smart original event metadata validates Drum pad-only events and rejects malformed restores before mutation',()=>{
 const track=createProjectTrack({type:'drumRack',name:'Drums',color:'#77bdb2'},id(),{instrumentClipModel:true}),project={bpm:120,tracks:[track]},events={subscribe:fn=>{events.send=fn;return()=>{}}},capture=new LoopInstrumentCapture({project,track,bars:1,bpm:120,idFactory:id,events,mode:'smart',overdub:false});
 capture.start(1);events.send({type:'noteOn',kind:'pad',trackId:track.id,padId:track.drumRack.pads[0].id,pointerId:1,audioTime:1.04,velocity:.8});capture.finish(3.08,48000);capture.dispose();
 normalizeProjectSchema(project);const bad=structuredClone(project);bad.tracks[0].clips[0].instrumentCaptures[0].originalNotes[0].durationBeats=Infinity;assert.throws(()=>normalizeProjectSchema(bad),/original instrument event/);
 const badGain=structuredClone(project);badGain.tracks[0].clips[0].audioProcessing={version:1,kind:'recording-input',originalAssetId:'a',processedAssetId:'b',targetFrames:48000,input:{gain:Infinity,appliedGainDb:12}};assert.throws(()=>normalizeProjectSchema(badGain),/input processing/);
});
test('Smart empty take can be independently duplicated without losing original capture metadata',()=>{
 const track=createProjectTrack({type:'sampler',name:'Keys',color:'#77bdb2'},id(),{instrumentClipModel:true}),project={bpm:120,tracks:[track]},capture=new LoopInstrumentCapture({project,track,bars:1,bpm:120,idFactory:id,mode:'smart',overdub:false});capture.start(1);const take=capture.finish(3.08);capture.dispose();const duplicate=duplicateLoopTake(track,take.takeId,id);assert.notEqual(duplicate.instrumentCaptures[0].takeId,take.takeId);assert.deepEqual(duplicate.instrumentCaptures[0].originalNotes,[]);normalizeProjectSchema(project);
});
test('WAV preparation observes an already aborted processing owner',async()=>{const controller=new AbortController();controller.abort();await assert.rejects(encodeWavAsync([new Float32Array(48000)],48000,{signal:controller.signal}),{name:'AbortError'})});
test('Audio Sample refit regions retain exact original stereo frames and reject invalid bounds',()=>{const source=buffer(2,100,48000);source.getChannelData(0).set(Array.from({length:100},(_,i)=>i/100));source.getChannelData(1).set(Array.from({length:100},(_,i)=>-i/100));const region=originalAudioRegion(source,{startFrame:13,endFrame:87},buffer);assert.equal(region.length,74);for(let c=0;c<2;c++)assert.deepEqual(region.getChannelData(c),source.getChannelData(c).slice(13,87));assert.equal(originalAudioRegion(source,{startFrame:0,endFrame:100},buffer),source);assert.throws(()=>originalAudioRegion(source,{startFrame:0,endFrame:101},buffer),/outside/)});
test('Structural refit history restores period and isolates nested original-event metadata across Undo/Redo',()=>{const project={tracks:[{id:'owner',clips:[{id:'take',instrumentCaptures:[{bars:1,originalNotes:[{beat:.1}]}]}]}],loopStudio:{layers:[{trackId:'owner',bars:1}]}},history=new ArrangementHistory();history.checkpoint(project.tracks,project,true);project.tracks[0].clips[0].instrumentCaptures[0].bars=2;project.loopStudio.layers[0].bars=2;assert.equal(history.undo(project.tracks,project),true);assert.equal(project.loopStudio.layers[0].bars,1);assert.equal(project.tracks[0].clips[0].instrumentCaptures[0].bars,1);history.redo(project.tracks,project);assert.equal(project.loopStudio.layers[0].bars,2);assert.equal(project.tracks[0].clips[0].instrumentCaptures[0].bars,2)});
test('Transport Stop finalizes Smart captures without changing Fixed capture policy',()=>{const calls=[],captures=new Map([['smart',{mode:'smart',startTime:1,track:{id:'smart'}}],['fixed',{mode:'fixed',startTime:1,track:{id:'fixed'}}],['done',{mode:'smart',startTime:null,track:{id:'done'}}]]);assert.equal(finishSmartCapturesBeforeStop(captures,id=>{calls.push(id);captures.delete(id)}),1);assert.deepEqual(calls,['smart']);assert.ok(captures.has('fixed'));assert.ok(captures.has('done'))});
test('Free phase repeats immediately after a long-session Stop without mutating persisted admission',()=>{const clip={id:'free',asset:'pcm',loopStudio:true,loop:true,bar:0,start:0,end:.72,freeDurationSeconds:.72,freePhaseSeconds:13.37},project={bpm:120,tracks:[{id:'owner',clips:[clip]}],loopStudio:{layers:[{trackId:'owner',bars:1,phaseBars:0}]}},playback=createLoopPlaybackProject(project,{continuous:true}),fitted=playback.tracks[0].clips[0],events=loopClipOccurrences(fitted,0,12,120,{enabled:true});assert.equal(clip.freePhaseSeconds,13.37);assert.ok(fitted.freePhaseSeconds>=0&&fitted.freePhaseSeconds<.72);assert.equal(events.length,17);assert.ok(events.slice(1).every((item,i)=>Math.abs(item.at-events[i].at-.72)<1e-12))});
