import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioEngine} from '../src/audio.js';
import {OutputClick} from '../src/output-click.js';

const track=(id,bars)=>({id,clips:[{id:`clip-${id}`,asset:id,loopStudio:true,loopBars:bars,bar:0,start:0,end:1}],patterns:[]});
const project=()=>({loopStudioPlayback:true,bpm:120,loop:true,loopStart:0,loopEnd:12,tracks:[track('keep',3),track('remove',4)]});
function engineFixture(){
 const engine=new AudioEngine(),ranges=[];engine.ctx={currentTime:10,sampleRate:48000};engine.playing=true;
 engine.scheduleAhead=()=>{};engine.scheduleRange=(...args)=>ranges.push(args);engine.updatePlayback(project(),new Map(),0);
 engine.startedAt=1;engine.offset=0;engine.scheduleTime=10.15;engine.schedulePosition=9.15;
 const source=id=>{const node={stops:0,stop(){this.stops++},disconnect(){}};engine.registerSource(node,[],id);return node};
 return{engine,ranges,keep:source('keep'),removed:source('remove')};
}
test('removing a playing Loop layer preserves unrelated sources and phase across common-cycle change',()=>{
 const {engine,keep,removed,ranges}=engineFixture(),next=project();next.loopEnd=3;next.tracks[1].clips=[];
 engine.updatePlayback(next,new Map());
 assert.equal(keep.stops,0);assert.equal(removed.stops,1);assert.equal(engine.position(),3);assert.ok(Math.abs(engine.schedulePosition-3.15)<1e-8);
 assert.ok(ranges.every(range=>range[0].tracks.every(track=>track.id==='remove')));
});
test('reordering and saving mixer-only changes do not restart any Loop source',()=>{
 const {engine,keep,removed,ranges}=engineFixture(),next=project();next.tracks.reverse();next.tracks[0].volume=.25;
 engine.updatePlayback(next,new Map());assert.equal(keep.stops,0);assert.equal(removed.stops,0);assert.ok(ranges.every(range=>range[0].tracks.length===0));
});
test('derived instrument horizon does not turn an unrelated layer into an edited source',()=>{
 const {engine,keep}=engineFixture(),next=project();
 // Establish an instrument projection, then change only its global horizon.
 next.tracks[0].clips[0]={id:'inst',kind:'instrument',loopStudio:true,loopBars:3,patternId:'p',durationBeats:48};
 engine.updatePlayback(next,new Map());keep.stops=0;
 const voice={stops:0,stop(){this.stops++},disconnect(){}};engine.registerSource(voice,[],'keep');
 const resized=structuredClone(next);resized.loopEnd=3;resized.tracks[0].clips[0].durationBeats=12;resized.tracks[1].clips=[];
 engine.updatePlayback(resized,new Map());assert.equal(voice.stops,0);
});
test('output click uses adjacent engine windows without duplicate beats and cancels all nodes',()=>{
 const starts=[],nodes=[],node=()=>({frequency:{setValueAtTime(){}},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return this},start(at){starts.push(at)},stop(){},disconnect(){this.disconnected=true}});
 const context={sampleRate:48000,currentTime:0,state:'running',destination:{},createOscillator(){const n=node();nodes.push(n);return n},createGain:node};
 const click=new OutputClick(context);click.configure(true,.15);click.schedule(0,.6,10,120);click.schedule(.6,1.1,10.6,120);click.schedule(0,.6,10,120);
 assert.deepEqual(starts,[10,10.5,11]);assert.equal(click.nodes.size,3);click.configure(false,.15);assert.equal(click.nodes.size,0);assert.ok(nodes.every(n=>n.disconnected));
 click.configure(true,0);click.schedule(1.1,2,11.1,120);assert.equal(starts.length,3);assert.throws(()=>click.configure(true,1),/Click level/);
});

test('a delayed ended callback cannot delete a replacement click at the same sample frame',()=>{
 const node=()=>({frequency:{setValueAtTime(){}},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return this},start(){},stop(){},disconnect(){}});
 const click=new OutputClick({sampleRate:48000,currentTime:0,state:'running',destination:{},createOscillator:node,createGain:node});
 click.configure(true,.15);click.schedule(0,.1,10,120);const ended=click.nodes.get(480000).oscillator.onended;
 click.configure(true,.2);click.schedule(0,.1,10,120);const replacement=click.nodes.get(480000);ended();assert.equal(click.nodes.get(480000),replacement);click.cancel();
});

for(const transition of ['tempo','seek'])test(`Loop ${transition} reset cancels click lookahead before scheduling replacement windows`,()=>{
 const {engine}=engineFixture();let cancellations=0;engine.outputClick={cancel(){cancellations++}};
 const next=project();if(transition==='tempo')next.bpm=100;
 engine.updatePlayback(next,new Map(),transition==='seek'?2:undefined);assert.equal(cancellations,1);
});
