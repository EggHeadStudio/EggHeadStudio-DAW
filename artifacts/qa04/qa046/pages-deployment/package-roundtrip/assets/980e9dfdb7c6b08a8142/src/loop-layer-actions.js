/** Loop membership owns Loop clips, never the project track or shared PCM assets. */
export function disposeLoopCaptures(captures,trackId){
 for(const id of trackId===undefined?[...captures.keys()]:[trackId]){
  const capture=captures.get(id);if(!capture)continue;
  captures.delete(id);clearTimeout(capture.finishTimer);
  try{capture.metronomeStop?.()}finally{capture.dispose()}
 }
}

export function editLoopLayer(project,trackId,action){
 const layers=project.loopStudio?.layers,index=layers?.findIndex(layer=>layer.trackId===trackId)??-1;
 const track=project.tracks.find(track=>track.id===trackId);
 if(index<0||!track)return false;
 if(action==='earlier'||action==='later'){
  const target=index+(action==='earlier'?-1:1);
  if(target<0||target>=layers.length)return false;
  [layers[index],layers[target]]=[layers[target],layers[index]];return true;
 }
 if(!['clear','remove'].includes(action))return false;
 const removedPatterns=new Set((track.clips||[]).filter(clip=>clip.loopStudio&&clip.patternId).map(clip=>clip.patternId));
 track.clips=(track.clips||[]).filter(clip=>!clip.loopStudio);
 const referenced=new Set(track.clips.map(clip=>clip.patternId).filter(Boolean));
 if(track.patterns)track.patterns=track.patterns.filter(pattern=>!removedPatterns.has(pattern.id)||referenced.has(pattern.id));
 if(action==='remove')layers.splice(index,1);
 return true;
}

export function openLoopLayerMenu(trigger,{name,index,count,onAction}){
 const dialog=document.createElement('dialog');dialog.className='track-action-dialog loop-layer-dialog';
 const heading=document.createElement('h2');heading.id='loop-layer-dialog-title';heading.textContent=name;
 dialog.setAttribute('aria-labelledby',heading.id);dialog.append(heading);
 const hint=document.createElement('p');hint.textContent='Layer actions keep the project track, Arrangement copies and shared samples.';dialog.append(hint);
 for(const [action,label,disabled]of [['edit','Rename / track settings',false],['duplicate','Duplicate layer (independent)',false],['earlier','Move earlier',index===0],['later','Move later',index===count-1],['clear','Clear Loop material…',false],['remove','Remove layer…',false],['cancel','Cancel',false]]){
  const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.loopLayerAction=action;button.disabled=disabled;
  button.onclick=()=>{dialog.close();if(action!=='cancel')onAction(action)};dialog.append(button);
 }
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus()},{once:true});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()}});
 document.body.append(dialog);dialog.showModal();
}

/** Async confirmation keeps the shared scheduler running while the musician decides. */
export function confirmLoopLayerEdit(name,action,returnFocus){
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog');dialog.className='track-action-dialog loop-layer-confirm';
  const title=document.createElement('h2');title.id='loop-confirm-title';title.textContent=action==='remove'?'Remove layer?':action==='take'?'Remove saved take?':'Clear Loop material?';dialog.setAttribute('aria-labelledby',title.id);
  const text=document.createElement('p');text.textContent=`${name}: project track, Arrangement copies and shared samples are kept. Undo edit restores this change.`;
  const cancel=document.createElement('button');cancel.type='button';cancel.dataset.loopConfirmCancel='';cancel.textContent='Cancel';
  const accept=document.createElement('button');accept.type='button';accept.dataset.loopConfirmAccept='';accept.textContent=action==='remove'?'Remove layer':action==='take'?'Remove take':'Clear Loop material';
  let approved=false;cancel.onclick=()=>dialog.close();accept.onclick=()=>{approved=true;dialog.close()};
  dialog.addEventListener('close',()=>{dialog.remove();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});resolve(approved)},{once:true});
  dialog.append(title,text,cancel,accept);document.body.append(dialog);dialog.showModal();cancel.focus();
 });
}
