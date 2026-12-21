import {analyzeAudioTiming} from './audio-timing-analysis.js';
self.onmessage=({data})=>{try{self.postMessage({result:analyzeAudioTiming(data.channels,data.sampleRate,data.bpm)})}catch(error){self.postMessage({error:error.message})}};
