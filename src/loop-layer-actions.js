/** Loop membership owns Loop clips, never the project track or shared PCM assets. */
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
 for(const [action,label,disabled]of [['edit','Rename / track settings',false],['earlier','Move earlier',index===0],['later','Move later',index===count-1],['clear','Clear Loop material…',false],['remove','Remove layer…',false],['cancel','Cancel',false]]){
  const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.loopLayerAction=action;button.disabled=disabled;
  button.onclick=()=>{dialog.close();if(action!=='cancel')onAction(action)};dialog.append(button);
 }
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus()},{once:true});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()}});
 document.body.append(dialog);dialog.showModal();
}
