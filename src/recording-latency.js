import {recordingCompensation,validCalibration} from './recording-model.js';

const PREFS='ehs-recording-latency-v1',CALIBRATIONS='ehs-recording-latency-calibrations-v2';
const sessionId=globalThis.crypto?.randomUUID?.()||String(Date.now());
let deviceGeneration=0;
const watchedContexts=new WeakSet();
globalThis.navigator?.mediaDevices?.addEventListener?.('devicechange',()=>{deviceGeneration++});
const read=(storage,key,fallback)=>{try{return JSON.parse(storage?.getItem(key)||'null')??fallback}catch{return fallback}};
const records=(storage,key)=>{const value=read(storage,key,{});return value&&typeof value==='object'&&!Array.isArray(value)?value:{}};
export const OUTPUT_ROUTES=Object.freeze(['system','wired','speakers','bluetooth']);
export function readLatencyPreferences(storage=globalThis.localStorage,fallbackOffset=0){
 const value=records(storage,PREFS);
 return{offsetMs:Number.isFinite(value.offsetMs)&&Math.abs(value.offsetMs)<=2000?value.offsetMs:Number.isFinite(fallbackOffset)&&Math.abs(fallbackOffset)<=2000?fallbackOffset:0,outputRoute:OUTPUT_ROUTES.includes(value.outputRoute)?value.outputRoute:'system'};
}
export function saveLatencyPreferences(value,storage=globalThis.localStorage){
 if(!Number.isFinite(value.offsetMs)||Math.abs(value.offsetMs)>2000||!OUTPUT_ROUTES.includes(value.outputRoute))throw new RangeError('Recording alignment must be between -2000 and 2000 ms.');
 storage?.setItem(PREFS,JSON.stringify({offsetMs:value.offsetMs,outputRoute:value.outputRoute}));
 return value;
}
export function recordingRoute(context,inputDeviceId='',{profile='raw',outputRoute='system'}={}){
 const sink=context?.sinkId;
 return{inputDeviceId:String(inputDeviceId||'default'),outputDeviceId:typeof sink==='string'&&sink?sink:'system-default',sampleRate:context?.sampleRate||0,profile,outputRoute};
}
export function recordingRouteStamp(route){return JSON.stringify([latencyRouteKey(route),sessionId,deviceGeneration])}
export function latencyRouteKey(route){return JSON.stringify([route.inputDeviceId,route.outputDeviceId,route.sampleRate,route.profile,route.outputRoute])}
export function calibrationMatches(value,route,{session=sessionId,generation=deviceGeneration}={}){
 return Boolean(validCalibration(value)&&value.routeKey===latencyRouteKey(route)&&value.generation===generation&&(route.outputDeviceId!=='system-default'||value.session===session));
}
export function readRouteCalibration(route,storage=globalThis.localStorage){
 const value=records(storage,CALIBRATIONS)[latencyRouteKey(route)];
 return calibrationMatches(value,route)?value:null;
}
export function saveRouteCalibration(measurement,route,storage=globalThis.localStorage,expectedStamp){
 if(expectedStamp&&expectedStamp!==recordingRouteStamp(route))throw new Error('Audio devices changed during calibration. Please calibrate again.');
 if(!validCalibration(measurement)||!route.sampleRate)throw new Error('A valid recording calibration and current device route are required.');
 const values=records(storage,CALIBRATIONS),value={roundTripSeconds:measurement.roundTripSeconds,correlation:measurement.correlation,routeKey:latencyRouteKey(route),session:sessionId,generation:deviceGeneration,measuredAt:new Date().toISOString()};
 values[value.routeKey]=value;storage?.setItem(CALIBRATIONS,JSON.stringify(values));return value;
}
export function resetRouteCalibration(route,storage=globalThis.localStorage){
 const values=records(storage,CALIBRATIONS);delete values[latencyRouteKey(route)];storage?.setItem(CALIBRATIONS,JSON.stringify(values));
}
export function describeRecordingLatency({context,inputDeviceId='',profile='raw',lookaheadSeconds=0,offsetMs,storage=globalThis.localStorage}={}){
 const preferences=readLatencyPreferences(storage),manualOffsetMs=offsetMs??preferences.offsetMs;
 if(!Number.isFinite(manualOffsetMs)||Math.abs(manualOffsetMs)>2000)throw new RangeError('Invalid manual recording alignment.');
 if(context?.addEventListener&&!watchedContexts.has(context)){watchedContexts.add(context);context.addEventListener('sinkchange',()=>{deviceGeneration++})}
 const route=recordingRoute(context,inputDeviceId,{profile,outputRoute:preferences.outputRoute}),calibration=readRouteCalibration(route,storage);
 const reported=name=>Number.isFinite(context?.[name])&&context[name]>=0?context[name]:null;
 const baseLatency=reported('baseLatency'),outputLatency=reported('outputLatency');
 const compensation=recordingCompensation({baseLatency:baseLatency??0,outputLatency:outputLatency??0,lookaheadSeconds,calibration});
 const classification=calibration?'measured':baseLatency!==null||outputLatency!==null?'estimated':manualOffsetMs?'manual':'unavailable';
 return{...compensation,classification,manualOffsetMs,totalSeconds:compensation.seconds+manualOffsetMs/1000,reported:{baseLatency,outputLatency},inputLatencyMeasured:Boolean(calibration),route,calibrationStatus:calibration?'current':'not-calibrated'};
}
export function recordingLatencyLabel(value){
 const ms=(value.totalSeconds*1000).toFixed(1),kind={measured:'Measured',estimated:'Estimated',manual:'Manual',unavailable:'Not measured'}[value.classification];
 return value.classification==='unavailable'?`Recording delay not measured. Manual alignment is available.`:`${kind} recording alignment: ${ms} ms${value.classification==='estimated'?' (microphone delay not measured)':''}.`;
}
export function applyLoopRecordingLatency(clip,value,sampleRate){
 const frames=Math.round((clip.end-clip.start)*sampleRate);
 if(!clip.loop||!Number.isSafeInteger(frames)||frames<1||!Number.isFinite(value.totalSeconds))throw new Error('Cannot align an invalid loop recording.');
 const shiftFrames=Math.round(value.totalSeconds*sampleRate);if(!Number.isSafeInteger(shiftFrames))throw new Error('Recording alignment exceeds safe frame limits.');
 const priorFrames=Math.round((clip.loopOffset||0)*sampleRate);
 clip.loopOffset=((priorFrames+shiftFrames)%frames+frames)%frames/sampleRate;
 if(clip.recording){clip.recording.offsetMs=value.manualOffsetMs;clip.recording.compensation={source:value.source,seconds:value.seconds,classification:value.classification,shiftFrames,sampleRate,routeKey:latencyRouteKey(value.route)}}
 return clip;
}
