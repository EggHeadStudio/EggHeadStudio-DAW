import {analyzeAudioTiming} from './audio-timing-analysis.js';
import {correctRhythmicTiming} from './rhythmic-sync.js';
self.onmessage=({data})=>{try{const result=data.operation==='rhythmic-sync'?correctRhythmicTiming(data.channels,data.sampleRate,data.bpm,data.settings):analyzeAudioTiming(data.channels,data.sampleRate,data.bpm);self.postMessage({result},result.channels?.map(channel=>channel.buffer)||[])}catch(error){self.postMessage({error:error.message})}};
