export const RECORDING_PROFILES=Object.freeze(['raw','smart','speaker']);
const STORE='ehs-recording-input-v1';
let lastInputInfo=null;
export function normalizeRecordingInput(value={}){
 return{profile:RECORDING_PROFILES.includes(value?.profile)?value.profile:'raw',noiseSuppression:value?.noiseSuppression===true,autoGainControl:value?.autoGainControl===true};
}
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
 const settings=readRecordingInput(),audio=recordingInputConstraints(settings,navigator.mediaDevices.getSupportedConstraints?.()||{},deviceId),stream=await navigator.mediaDevices.getUserMedia({audio});
 const info={profile:settings.profile,...describeRecordingInput(audio,stream.getAudioTracks()[0]?.getSettings?.()||{})};lastInputInfo=info;
 // The stream owns the observation. No global stream references or extra capture graph.
 Object.defineProperty(stream,'ehsInputInfo',{value:info});
 for(const output of globalThis.document?.querySelectorAll('[data-recording-input-status]')||[])output.textContent=inputStatus(info);
 return stream;
}
function inputStatus(info){return`${info.profile==='speaker'?'Experimental Speaker':info.profile==='smart'?'Smart (browser processing)':'Studio / Raw'} · ${info.states.map(state=>`${{echoCancellation:'AEC',noiseSuppression:'Noise suppression',autoGainControl:'Auto gain'}[state.key]}: ${state.actual===null?'unconfirmed':state.actual?'active':'off'}`).join(' · ')}${info.sampleRate?` · ${info.sampleRate} Hz`:''}`;}
export function recordingInputMarkup(){
 const settings=readRecordingInput();
 return`<details class="recording-input-settings"><summary>Shared microphone profile</summary><div class="recording-options"><label>Profile <select data-recording-profile><option value="raw" ${settings.profile==='raw'?'selected':''}>Studio / Raw</option><option value="smart" ${settings.profile==='smart'?'selected':''}>Smart (browser options)</option><option value="speaker" ${settings.profile==='speaker'?'selected':''}>Speaker (experimental AEC)</option></select></label><label>Noise suppression <input data-recording-noise type="checkbox" ${settings.noiseSuppression?'checked':''}></label><label>Browser automatic gain <input data-recording-agc type="checkbox" ${settings.autoGainControl?'checked':''}></label><button type="button" data-recording-input-reset>Reset to Raw</button></div><output data-recording-input-status role="status">${lastInputInfo?'Last capture: '+inputStatus(lastInputInfo):'Actual processing is reported when the microphone opens.'}</output><p class="hint">Shared by all microphone studios; changes apply to the next capture. Studio / Raw requests all browser processing off. Speaker requests AEC; removal of acoustic backing is not guaranteed. Browser processing precedes available PCM. Monitoring is separate and off by default.</p></details>`;
}
export function mountRecordingInputControls(root){
 for(const panel of root.querySelectorAll('.recording-input-settings')){
  const profile=panel.querySelector('[data-recording-profile]'),noise=panel.querySelector('[data-recording-noise]'),agc=panel.querySelector('[data-recording-agc]');
  const sync=()=>{noise.disabled=agc.disabled=profile.value==='raw'};sync();
  for(const input of [profile,noise,agc])input.onchange=()=>{localStorage.setItem(STORE,JSON.stringify(normalizeRecordingInput({profile:profile.value,noiseSuppression:noise.checked,autoGainControl:agc.checked})));sync();panel.querySelector('output').textContent='Saved for the next capture; active capture is unchanged.'};
  panel.querySelector('[data-recording-input-reset]').onclick=()=>{profile.value='raw';noise.checked=agc.checked=false;profile.onchange()};
 }
}

export function updateRecordingInputControls(root,{busy=false}={}){
 for(const panel of root.querySelectorAll('.recording-input-settings')){const profile=panel.querySelector('[data-recording-profile]');profile.disabled=busy;for(const selector of ['[data-recording-noise]','[data-recording-agc]'])panel.querySelector(selector).disabled=busy||profile.value==='raw';panel.querySelector('[data-recording-input-reset]').disabled=busy}
}
