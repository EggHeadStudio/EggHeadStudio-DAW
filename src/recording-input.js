import {readLatencyPreferences,saveLatencyPreferences} from './recording-latency.js';
import {enhanceParameter} from './ui-controls.js';
import {normalizeInputProcessing} from './recording-processing.js';
export const RECORDING_PROFILES=Object.freeze(['raw','smart','speaker']);
const STORE='ehs-recording-input-v1';
let lastInputInfo=null;
export function normalizeRecordingInput(value={}){
 return{profile:RECORDING_PROFILES.includes(value?.profile)?value.profile:'raw',noiseSuppression:value?.noiseSuppression===true,autoGainControl:value?.autoGainControl===true,...normalizeInputProcessing(value),deviceId:typeof value?.deviceId==='string'?value.deviceId:''};
}
export function recordingProcessingSettings(settings=readRecordingInput()){return normalizeInputProcessing(settings.profile==='raw'?{}:settings)}
export function readRecordingInput(){try{return normalizeRecordingInput(JSON.parse(localStorage.getItem(STORE)||'{}'))}catch{return normalizeRecordingInput()}}
export function recordingInputConstraints(value,supported={},deviceId=''){
 const settings=normalizeRecordingInput(value),audio={channelCount:1};
 // Raw requests Off even when capability reporting is absent, preserving the existing path.
 for(const [key,enabled]of Object.entries({echoCancellation:settings.profile==='speaker',noiseSuppression:settings.profile!=='raw'&&settings.noiseSuppression,autoGainControl:settings.profile!=='raw'&&settings.autoGainControl}))audio[key]=enabled?supported[key]===true:false;
 if(deviceId)audio.deviceId={exact:deviceId};return audio;
}
export function describeRecordingInput(requested,actual={}){
 const states=['echoCancellation','noiseSuppression','autoGainControl'].map(key=>({key,requested:requested[key],actual:typeof actual[key]==='boolean'?actual[key]:null}));
 return{states,rawConfirmed:states.every(state=>state.actual===false),sampleRate:actual.sampleRate??null,channelCount:actual.channelCount??null,deviceId:actual.deviceId||'',latency:actual.latency??null};
}
export async function acquireRecordingInput(deviceId=''){
 const settings=readRecordingInput(),audio=recordingInputConstraints(settings,navigator.mediaDevices.getSupportedConstraints?.()||{},deviceId||settings.deviceId),stream=await navigator.mediaDevices.getUserMedia({audio});
 const info={profile:settings.profile,processing:recordingProcessingSettings(settings),...describeRecordingInput(audio,stream.getAudioTracks()[0]?.getSettings?.()||{})};lastInputInfo=info;
 // The stream owns the observation. No global stream references or extra capture graph.
 Object.defineProperty(stream,'ehsInputInfo',{value:info});
 for(const output of globalThis.document?.querySelectorAll('[data-recording-input-status]')||[])output.textContent=inputStatus(info);
 return stream;
}
function inputStatus(info){return`${info.profile==='speaker'?'Experimental Speaker':info.profile==='smart'?'Smart Recording':'Studio / Raw'} · ${info.states.map(state=>`${{echoCancellation:'Echo reduction',noiseSuppression:'Noise suppression',autoGainControl:'Auto gain'}[state.key]}: ${state.actual===null?'unconfirmed':state.actual?'active':'off'}`).join(' · ')}${info.sampleRate?` · ${info.sampleRate} Hz`:''}${info.levelStatus?` · ${info.levelStatus}`:''}`;}
export function recordingInputMarkup({showOffset=true}={}){
 const settings=readRecordingInput(),latency=readLatencyPreferences();
 return`<details class="recording-input-settings"><summary>Microphone profile <span data-recording-profile-name>${settings.profile==='raw'?'Studio / Raw':settings.profile==='smart'?'Smart microphone':'Speaker (experimental)'}</span></summary><div class="recording-options"><label>Profile <select data-recording-profile><option value="raw" ${settings.profile==='raw'?'selected':''}>Studio / Raw</option><option value="smart" ${settings.profile==='smart'?'selected':''}>Smart microphone</option><option value="speaker" ${settings.profile==='speaker'?'selected':''}>Speaker (experimental)</option></select></label><label>Microphone <select data-recording-device><option value="">Default input</option></select></label><label>Input gain (digital, applied after capture)<input data-recording-gain type="range" min="-24" max="24" step=".1" value="${settings.gainDb}"></label><label><input data-recording-normalize type="checkbox" ${settings.normalize?'checked':''}> Smart Level / normalize after capture</label><label>Noise suppression <input data-recording-noise type="checkbox" ${settings.noiseSuppression?'checked':''}></label><label>Browser automatic gain <input data-recording-agc type="checkbox" ${settings.autoGainControl?'checked':''}></label>${showOffset?`<label>Recording alignment (ms)<input data-recording-offset type="number" min="-2000" max="2000" step="1" value="${latency.offsetMs}"></label>`:''}<label>Listening route<select data-recording-output-route>${[['system','System output'],['wired','Wired headphones'],['speakers','Speakers'],['bluetooth','Bluetooth']].map(([value,label])=>`<option value="${value}" ${latency.outputRoute===value?'selected':''}>${label}</option>`).join('')}</select></label><small>Match your current listening route; this does not switch devices. Positive alignment moves new microphone takes earlier.</small><button type="button" data-recording-input-reset>Reset to Raw</button></div><output data-recording-input-status role="status">${lastInputInfo?'Last capture: '+inputStatus(lastInputInfo):'Microphone settings appear when recording starts.'}</output><p class="hint">Applies to the next take. Raw preserves the input; Smart Level creates a level-adjusted copy and keeps the original. Input gain does not change your hardware microphone gain.</p></details>`;
}
export function mountRecordingInputControls(root){
 for(const panel of root.querySelectorAll('.recording-input-settings')){
  const profile=panel.querySelector('[data-recording-profile]'),noise=panel.querySelector('[data-recording-noise]'),agc=panel.querySelector('[data-recording-agc]'),gain=panel.querySelector('[data-recording-gain]'),normalize=panel.querySelector('[data-recording-normalize]'),device=panel.querySelector('[data-recording-device]'),offset=panel.querySelector('[data-recording-offset]'),route=panel.querySelector('[data-recording-output-route]');
  const gainControl=enhanceParameter(gain,{name:'Recording input gain',unit:'dB',reset:0,rotary:true});
  const sync=()=>{noise.disabled=agc.disabled=normalize.disabled=gain.disabled=profile.value==='raw';gainControl?.setDisabled(profile.value==='raw');gainControl?.sync?.()};sync();
  const persist=()=>{
   const settings=normalizeRecordingInput({profile:profile.value,noiseSuppression:noise.checked,autoGainControl:agc.checked,gainDb:Number(gain.value),normalize:normalize.checked,deviceId:device.value});localStorage.setItem(STORE,JSON.stringify(settings));saveLatencyPreferences({offsetMs:offset?Number(offset.value):readLatencyPreferences().offsetMs,outputRoute:route.value});
   for(const candidate of root.querySelectorAll('.recording-input-settings')){
    const shared=readLatencyPreferences(),otherOffset=candidate.querySelector('[data-recording-offset]');if(otherOffset)otherOffset.value=shared.offsetMs;candidate.querySelector('[data-recording-output-route]').value=shared.outputRoute;
    const otherProfile=candidate.querySelector('[data-recording-profile]');otherProfile.value=settings.profile;candidate.querySelector('[data-recording-profile-name]').textContent=settings.profile==='raw'?'Studio / Raw':settings.profile==='smart'?'Smart microphone':'Speaker (experimental)';
    for(const [selector,key,checked]of [['[data-recording-gain]','gainDb',false],['[data-recording-device]','deviceId',false],['[data-recording-normalize]','normalize',true],['[data-recording-noise]','noiseSuppression',true],['[data-recording-agc]','autoGainControl',true]]){const input=candidate.querySelector(selector);input[checked?'checked':'value']=settings[key]}
    for(const selector of ['[data-recording-noise]','[data-recording-agc]','[data-recording-normalize]'])candidate.querySelector(selector).disabled=otherProfile.disabled||settings.profile==='raw';candidate.querySelector('[data-recording-gain]').parameterControl?.setDisabled(otherProfile.disabled||settings.profile==='raw');candidate.querySelector('output').textContent='Saved for the next capture; active capture is unchanged.';
   }
  };
  for(const input of [profile,noise,agc,gain,normalize,device,offset,route].filter(Boolean))input.onchange=()=>{try{persist()}catch(error){console.error('Recording preferences could not be saved.',error);panel.querySelector('[data-recording-input-status]').textContent='Recording preferences could not be saved. Check your browser storage.'}};
  void navigator.mediaDevices?.enumerateDevices?.().then(devices=>{if(!panel.isConnected)return;for(const [i,item]of devices.filter(item=>item.kind==='audioinput'&&item.deviceId).entries()){const option=document.createElement('option');option.value=item.deviceId;option.textContent=item.label||`Microphone ${i+1}`;device.append(option)}device.value=readRecordingInput().deviceId}).catch(()=>{});
  panel.querySelector('[data-recording-input-reset]').onclick=()=>{profile.value='raw';noise.checked=agc.checked=normalize.checked=false;gain.value='0';persist()};
 }
}

export function updateRecordingInputControls(root,{busy=false}={}){
 for(const panel of root.querySelectorAll('.recording-input-settings')){const profile=panel.querySelector('[data-recording-profile]');profile.disabled=busy;for(const selector of ['[data-recording-noise]','[data-recording-agc]','[data-recording-gain]','[data-recording-normalize]'])panel.querySelector(selector).disabled=busy||profile.value==='raw';panel.querySelector('[data-recording-gain]').parameterControl?.setDisabled(busy||profile.value==='raw');panel.querySelector('[data-recording-device]').disabled=busy;const offset=panel.querySelector('[data-recording-offset]');if(offset)offset.disabled=busy;panel.querySelector('[data-recording-output-route]').disabled=busy;panel.querySelector('[data-recording-input-reset]').disabled=busy}
}

export function reportRecordingProcessing(plan){
 if(!plan||!lastInputInfo)return;
 const db=value=>value>0?`${(20*Math.log10(value)).toFixed(1)} dBFS`:'silence';
 lastInputInfo.levelStatus=`Input peak ${db(plan.input.peak)}, RMS ${db(plan.input.rms)}${plan.input.clipped?' (clipped input)':''}; digital gain ${plan.appliedGainDb.toFixed(1)} dB; saved ${plan.gainDb!==0||plan.normalize?'4x true-peak estimate':'sample peak'} ${db(plan.outputTruePeak)}. ${plan.reason}. Original retained.`;
 for(const output of globalThis.document?.querySelectorAll('[data-recording-input-status]')||[])output.textContent=inputStatus(lastInputInfo);
}
