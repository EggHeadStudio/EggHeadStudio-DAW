import test from 'node:test';
import assert from 'node:assert/strict';
import {readLatencyPreferences,saveLatencyPreferences,recordingRoute,recordingRouteStamp,latencyRouteKey,calibrationMatches,saveRouteCalibration,readRouteCalibration,resetRouteCalibration,describeRecordingLatency,applyLoopRecordingLatency} from '../src/recording-latency.js';
import {scheduleClipSource} from '../src/audio.js';
const memory=()=>{const values=new Map();return{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}};
const measurement={roundTripSeconds:.12,correlation:.99};
test('shared recording preferences reject invalid offsets and do not invent hardware timing',()=>{
 const storage=memory();assert.deepEqual(readLatencyPreferences(storage),{offsetMs:0,outputRoute:'system'});
 assert.equal(describeRecordingLatency({storage}).classification,'unavailable');
 saveLatencyPreferences({offsetMs:-15,outputRoute:'bluetooth'},storage);
 const value=describeRecordingLatency({storage});assert.equal(value.classification,'manual');assert.equal(value.totalSeconds,-.015);assert.equal(value.reported.baseLatency,null);assert.equal(value.reported.outputLatency,null);
 for(const offsetMs of [NaN,Infinity,-2001,2001])assert.throws(()=>saveLatencyPreferences({offsetMs,outputRoute:'system'},storage));
 assert.throws(()=>saveLatencyPreferences({offsetMs:0,outputRoute:'unknown'},storage));
});
test('estimated timing distinguishes browser output from unknown microphone latency',()=>{
 const value=describeRecordingLatency({context:{sampleRate:48000,baseLatency:.01,outputLatency:.02},lookaheadSeconds:.005,storage:memory()});
 assert.equal(value.classification,'estimated');assert.equal(value.inputLatencyMeasured,false);assert.ok(Math.abs(value.seconds-.035)<1e-12);
});
test('measured round trip replaces reported paths and adds DSP lookahead exactly once',()=>{
 const storage=memory(),context={sampleRate:48000,baseLatency:.01,outputLatency:.02};
 const route=recordingRoute(context,'mic');saveRouteCalibration(measurement,route,storage);
 const value=describeRecordingLatency({context,inputDeviceId:'mic',lookaheadSeconds:.005,offsetMs:10,storage});
 assert.equal(value.classification,'measured');assert.ok(Math.abs(value.seconds-.125)<1e-12);assert.ok(Math.abs(value.totalSeconds-.135)<1e-12);
});
for(const [field,value]of [['inputDeviceId','other'],['outputDeviceId','other'],['sampleRate',96000],['profile','speaker'],['outputRoute','bluetooth']])test(`calibration is not reused after a ${field} change`,()=>{
 const storage=memory(),route=recordingRoute({sampleRate:48000},'mic'),saved=saveRouteCalibration(measurement,route,storage);
 assert.equal(calibrationMatches(saved,{...route,[field]:value}),false);assert.equal(readRouteCalibration({...route,[field]:value},storage),null);
});
test('unobservable system-default output requires the same browser session',()=>{
 const storage=memory(),route=recordingRoute({sampleRate:48000},'mic'),saved=saveRouteCalibration(measurement,route,storage);
 assert.equal(calibrationMatches(saved,route,{session:'another-session',generation:saved.generation}),false);
 const explicit={...route,outputDeviceId:'wired-output'},stable=saveRouteCalibration(measurement,explicit,storage);
 assert.equal(calibrationMatches(stable,explicit,{session:'another-session',generation:stable.generation}),true);
});
test('output route change invalidates an in-progress calibration stamp',()=>{
 const storage=memory(),context=new EventTarget();Object.assign(context,{sampleRate:48000,baseLatency:.01});
 const route=describeRecordingLatency({context,inputDeviceId:'mic',storage}).route,stamp=recordingRouteStamp(route);context.dispatchEvent(new Event('sinkchange'));
 assert.throws(()=>saveRouteCalibration(measurement,route,storage,stamp),/devices changed/);
});
test('reset removes only this route calibration and retains other device measurements',()=>{
 const storage=memory(),a=recordingRoute({sampleRate:48000},'a'),b=recordingRoute({sampleRate:48000},'b');saveRouteCalibration(measurement,a,storage);saveRouteCalibration(measurement,b,storage);resetRouteCalibration(a,storage);assert.equal(readRouteCalibration(a,storage),null);assert.ok(readRouteCalibration(b,storage));
});
for(const sampleRate of [44100,48000,96000])for(const offsetMs of [-125,0,125])test(`Loop placement preserves source PCM at ${sampleRate} Hz / ${offsetMs} ms`,()=>{
 const buffer=Float32Array.from({length:sampleRate},(_,i)=>Math.sin(i/17)),original=buffer.slice(),clip={start:0,end:1,loop:true,recording:{frames:sampleRate,startFrame:0}},latency=describeRecordingLatency({context:{sampleRate},offsetMs,storage:memory()});
 applyLoopRecordingLatency(clip,latency,sampleRate);assert.deepEqual(buffer,original);assert.equal(clip.recording.frames,sampleRate);assert.equal(clip.recording.startFrame,0);assert.ok(clip.loopOffset>=0&&clip.loopOffset<1);assert.equal(Math.round(clip.loopOffset*sampleRate),((Math.round(offsetMs/1000*sampleRate)%sampleRate)+sampleRate)%sampleRate);
 let offset;const param={setValueAtTime(){},linearRampToValueAtTime(){}};scheduleClipSource({}, {start(_when,at){offset=at},stop(){}},{gain:param},clip,0,0,1,120);assert.equal(offset,clip.loopOffset);
});
test('legacy stored measurements are retained but are not silently reused without route identity',()=>{
 const storage=memory();storage.setItem('ehs-recording-calibration',JSON.stringify({'mic@48000':measurement}));assert.equal(describeRecordingLatency({context:{sampleRate:48000},inputDeviceId:'mic',storage}).classification,'unavailable');assert.ok(storage.getItem('ehs-recording-calibration'));
});
