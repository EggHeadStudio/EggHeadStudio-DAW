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
function inputStatus(info){return`${info.profile==='speaker'?'Experimental Speaker':info.profile==='smart'?'Smart Recording':'Studio / Raw'} · ${info.states.map(state=>`${{echoCancellation:'AEC',noiseSuppression:'Noise suppression',autoGainControl:'Auto gain'}[state.key]}: ${state.actual===null?'unconfirmed':state.actual?'active':'off'}`).join(' · ')}${info.sampleRate?` · ${info.sampleRate} Hz`:''}${info.levelStatus?` · ${info.levelStatus}`:''}`;}
export function recordingInputMarkup(){
 const settings=readRecordingInput();
 return`<details class="recording-input-settings"><summary>Microphone profile <span data-recording-profile-name>${settings.profile==='raw'?'Studio / Raw':settings.profile==='smart'?'Smart microphone':'Speaker (experimental)'}</span></summary><div class="recording-options"><label>Profile <select data-recording-profile><option value="raw" ${settings.profile==='raw'?'selected':''}>Studio / Raw</option><option value="smart" ${settings.profile==='smart'?'selected':''}>Smart microphone</option><option value="speaker" ${settings.profile==='speaker'?'selected':''}>Speaker (experimental AEC)</option></select></label><label>Microphone <select data-recording-device><option value="">Default input</option></select></label><label>Input gain (digital, applied after capture)<input data-recording-gain type="range" min="-24" max="24" step=".1" value="${settings.gainDb}"></label><label><input data-recording-normalize type="checkbox" ${settings.normalize?'checked':''}> Smart Level / normalize after capture</label><label>Noise suppression <input data-recording-noise type="checkbox" ${settings.noiseSuppression?'checked':''}></label><label>Browser automatic gain <input data-recording-agc type="checkbox" ${settings.autoGainControl?'checked':''}></label><button type="button" data-recording-input-reset>Reset to Raw</button></div><output data-recording-input-status role="status">${lastInputInfo?'Last capture: '+inputStatus(lastInputInfo):'Actual processing is reported when the microphone opens.'}</output><p class="hint">Next capture only. Raw stays unity. Digital gain preserves the original and uses a separate, peak-protected version; Smart Level skips silence/stationary noise and limits boost to +24 dB. It cannot change hardware gain. Browser AEC/NS/AGC precedes available PCM. Monitoring stays separate.</p></details>`;
}
export function mountRecordingInputControls(root){
 for(const panel of root.querySelectorAll('.recording-input-settings')){
  const profile=panel.querySelector('[data-recording-profile]'),noise=panel.querySelector('[data-recording-noise]'),agc=panel.querySelector('[data-recording-agc]'),gain=panel.querySelector('[data-recording-gain]'),normalize=panel.querySelector('[data-recording-normalize]'),device=panel.querySelector('[data-recording-device]');
  const gainControl=enhanceParameter(gain,{name:'Recording input gain',unit:'dB',reset:0,rotary:true});
  const sync=()=>{noise.disabled=agc.disabled=normalize.disabled=gain.disabled=profile.value==='raw';gainControl?.setDisabled(profile.value==='raw');gainControl?.sync?.()};sync();
  const persist=()=>{
   const settings=normalizeRecordingInput({profile:profile.value,noiseSuppression:noise.checked,autoGainControl:agc.checked,gainDb:Number(gain.value),normalize:normalize.checked,deviceId:device.value});localStorage.setItem(STORE,JSON.stringify(settings));
   for(const candidate of root.querySelectorAll('.recording-input-settings')){
    const otherProfile=candidate.querySelector('[data-recording-profile]');otherProfile.value=settings.profile;candidate.querySelector('[data-recording-profile-name]').textContent=settings.profile==='raw'?'Studio / Raw':settings.profile==='smart'?'Smart microphone':'Speaker (experimental)';
    for(const [selector,key,checked]of [['[data-recording-gain]','gainDb',false],['[data-recording-device]','deviceId',false],['[data-recording-normalize]','normalize',true],['[data-recording-noise]','noiseSuppression',true],['[data-recording-agc]','autoGainControl',true]]){const input=candidate.querySelector(selector);input[checked?'checked':'value']=settings[key]}
    for(const selector of ['[data-recording-noise]','[data-recording-agc]','[data-recording-normalize]'])candidate.querySelector(selector).disabled=otherProfile.disabled||settings.profile==='raw';candidate.querySelector('[data-recording-gain]').parameterControl?.setDisabled(otherProfile.disabled||settings.profile==='raw');candidate.querySelector('output').textContent='Saved for the next capture; active capture is unchanged.';
   }
  };
  for(const input of [profile,noise,agc,gain,normalize,device])input.onchange=persist;
  void navigator.mediaDevices?.enumerateDevices?.().then(devices=>{if(!panel.isConnected)return;for(const [i,item]of devices.filter(item=>item.kind==='audioinput'&&item.deviceId).entries()){const option=document.createElement('option');option.value=item.deviceId;option.textContent=item.label||`Microphone ${i+1}`;device.append(option)}device.value=readRecordingInput().deviceId}).catch(()=>{});
  panel.querySelector('[data-recording-input-reset]').onclick=()=>{profile.value='raw';noise.checked=agc.checked=normalize.checked=false;gain.value='0';persist()};
 }
}

export function updateRecordingInputControls(root,{busy=false}={}){
 for(const panel of root.querySelectorAll('.recording-input-settings')){const profile=panel.querySelector('[data-recording-profile]');profile.disabled=busy;for(const selector of ['[data-recording-noise]','[data-recording-agc]','[data-recording-gain]','[data-recording-normalize]'])panel.querySelector(selector).disabled=busy||profile.value==='raw';panel.querySelector('[data-recording-gain]').parameterControl?.setDisabled(busy||profile.value==='raw');panel.querySelector('[data-recording-device]').disabled=busy;panel.querySelector('[data-recording-input-reset]').disabled=busy}
}

export function reportRecordingProcessing(plan){
 if(!plan||!lastInputInfo)return;
 const db=value=>value>0?`${(20*Math.log10(value)).toFixed(1)} dBFS`:'silence';
 lastInputInfo.levelStatus=`Input peak ${db(plan.input.peak)}, RMS ${db(plan.input.rms)}${plan.input.clipped?' (clipped input)':''}; digital gain ${plan.appliedGainDb.toFixed(1)} dB; saved ${plan.gainDb!==0||plan.normalize?'4x true-peak estimate':'sample peak'} ${db(plan.outputTruePeak)}. ${plan.reason}. Original retained.`;
 for(const output of globalThis.document?.querySelectorAll('[data-recording-input-status]')||[])output.textContent=inputStatus(lastInputInfo);
}
