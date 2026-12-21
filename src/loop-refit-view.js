import {audioPreparationJobs} from './audio-jobs.js';
export function openLoopRefit({trigger,family='binary',bars=1,prepare,apply,preview,original,valid}){
 const dialog=document.createElement('dialog');dialog.className='track-action-dialog audio-processing-dialog loop-refit-dialog';
 dialog.setAttribute('aria-label','Refit saved Loop take');
 dialog.innerHTML='<h2>Refit saved take</h2><p>Creates a new result from original material. A single Replace take is supported; other takes stay unchanged.</p><label>New length <select data-refit-bars></select></label><div class="shared-edit-history"><button data-refit-original>Preview original</button><button data-refit-preview>Preview fitted</button><button data-refit-apply>Apply refit</button><button data-refit-cancel>Cancel</button></div><output role="status" data-refit-status>Boundary fitting; no internal timing correction.</output>';
 const select=dialog.querySelector('select'),status=dialog.querySelector('output'),controller=new AbortController(),job={label:'Loop refit'},lengths=family==='ternary'?[1,3,6,12]:[1,2,4,8,16];let candidate=null,busy=false,stopPreview=()=>{},generation=0;
 for(const length of lengths)select.add(new Option(`${length} ${length===1?'bar':'bars'}`,String(length)));select.value=String(lengths.includes(bars)?bars:1);
 const controls=()=>{select.disabled=busy;for(const button of dialog.querySelectorAll('button:not([data-refit-cancel])'))button.disabled=busy};
 const ready=async()=>{if(!valid()||controller.signal.aborted)throw new Error('The saved take or project changed.');const chosen=Number(select.value),revision=generation;if(!candidate||candidate.bars!==chosen){const buffer=await prepare(chosen,controller.signal);if(revision!==generation||!valid()||controller.signal.aborted)throw new Error('Refit cancelled.');candidate={bars:chosen,buffer}}return candidate};
 const play=async buffer=>{stopPreview();if(controller.signal.aborted||!valid())return;const stop=await preview(buffer);if(controller.signal.aborted||!valid())stop();else stopPreview=stop};
 const run=async work=>{if(busy)return;busy=true;controls();try{await work()}catch(error){if(!controller.signal.aborted)status.textContent=error.message}finally{busy=false;controls()}};
 select.onchange=()=>{generation++;candidate=null;stopPreview();status.textContent='Original is preserved; preview the new length.'};
 dialog.querySelector('[data-refit-original]').onclick=()=>run(async()=>{await play(await original(controller.signal))});
 dialog.querySelector('[data-refit-preview]').onclick=()=>run(async()=>{const result=await ready();await play(result.buffer);status.textContent=`Previewing ${result.bars} bars`});
 dialog.querySelector('[data-refit-apply]').onclick=()=>run(async()=>{const result=await ready();await apply(result.bars,result.buffer,controller.signal);if(!controller.signal.aborted)dialog.close()});
 dialog.querySelector('[data-refit-cancel]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{controller.abort();generation++;candidate=null;stopPreview();audioPreparationJobs.delete(job);dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
 document.body.append(dialog);audioPreparationJobs.add(job);dialog.showModal();return()=>dialog.close();
}
