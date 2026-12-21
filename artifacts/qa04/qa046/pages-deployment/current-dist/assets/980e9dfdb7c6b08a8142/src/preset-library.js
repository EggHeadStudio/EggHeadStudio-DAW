import {confirmAction} from './confirm-action.js';

export function editPresetLibrary(collection,{action,index,name,protectedNames=[]}){
 const next=structuredClone(collection),array=Array.isArray(next),entries=array?next:Object.entries(next).map(([name,value])=>({name,value})),entry=entries[index];
 if(!entry)throw Error('Choose a user preset.');
 // The collection contains user entries only; legacy user/factory name collisions remain removable.
 name=String(name||'').trim();
 if(action!=='remove'){
  if(!name||name.length>120)throw Error('Enter a preset name of 1–120 characters.');
  if(protectedNames.includes(name)||entries.some((other,i)=>i!==index&&other.name===name)||action==='duplicate'&&entry.name===name)throw Error('That preset name is already in use.');
 }
 if(array){
  if(action==='remove')next.splice(index,1);
  else if(action==='rename')next[index].name=name;
  else if(action==='duplicate')next.push({...structuredClone(entry),name});
  else throw Error('Unsupported preset action.');
 }else{
  if(action==='remove')delete next[entry.name];
  else if(action==='rename'){delete next[entry.name];Object.defineProperty(next,name,{value:entry.value,enumerable:true,writable:true,configurable:true})}
  else if(action==='duplicate')Object.defineProperty(next,name,{value:structuredClone(entry.value),enumerable:true,writable:true,configurable:true});
  else throw Error('Unsupported preset action.');
 }
 return next;
}

/** Local preset management never removes an applied device or changes its DSP. */
export function managePresetLibrary({key,array=false,protectedNames=[],returnFocus,onClose=()=>{},notify=()=>{}}){
 const dialog=document.createElement('dialog');dialog.className='track-action-dialog preset-library';
 const title=document.createElement('h2');title.id='preset-library-title';title.textContent='User presets';dialog.setAttribute('aria-labelledby',title.id);
 const select=document.createElement('select');select.setAttribute('aria-label','User preset');select.dataset.presetLibrarySelect='';
 const name=document.createElement('input');name.setAttribute('aria-label','Preset name');name.maxLength=120;name.dataset.presetLibraryName='';
 const status=document.createElement('p');status.role='status';
 const undo=[],redo=[],read=()=>JSON.parse(localStorage.getItem(key)||(array?'[]':'{}'));
 let current,revision;
 const buttons=[];
 const refresh=()=>{
  current=read();revision=JSON.stringify(current);const names=array?current.map(p=>p.name):Object.keys(current);
  select.replaceChildren(...names.map((label,index)=>new Option(label,String(index))));name.value=names[0]||'';
  for(const button of buttons)button.disabled=!names.length;
  undoButton.disabled=!undo.length;redoButton.disabled=!redo.length;
  if(!names.length)status.textContent='Save a user preset from the device first. Factory presets remain available.';
 };
 const write=(next,from,to)=>{localStorage.setItem(key,JSON.stringify(next));undo.push({before:current,after:next});if(undo.length>32)undo.shift();redo.length=0;refresh();status.textContent=to?`Saved ${to}.`:`Removed ${from}. Applied device settings are kept.`};
 for(const [action,label]of [['rename','Rename'],['duplicate','Duplicate'],['remove','Remove…']]){
  const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.presetLibraryAction=action;
  button.onclick=async()=>{
   try{
    const snapshot=revision,index=Number(select.value),from=(array?current[index]?.name:Object.keys(current)[index]),to=name.value;
    if(action==='remove'&&!await confirmAction({title:'Remove user preset?',message:`Remove ${from} from this browser's preset library? Applied device settings and source audio are kept.`,returnFocus:button,acceptLabel:'Remove preset'}))return;
    if(!dialog.isConnected||JSON.stringify(read())!==snapshot)throw Error('The preset library changed. Select the preset again.');
    write(editPresetLibrary(current,{action,index,name:to,protectedNames}),from,action==='remove'?null:to);
   }catch(error){status.textContent=error.message}
  };buttons.push(button);
 }
 const history=(from,to,field)=>{if(!from.length)return;try{const item=from.at(-1),expected=field==='before'?item.after:item.before;if(JSON.stringify(read())!==JSON.stringify(expected))throw Error('The preset library changed outside this dialog. Reopen it before editing.');localStorage.setItem(key,JSON.stringify(item[field]));from.pop();to.push(item);refresh();status.textContent='Preset library history restored.'}catch(error){status.textContent=error.message}};
 const undoButton=document.createElement('button');undoButton.type='button';undoButton.textContent='Undo';undoButton.onclick=()=>history(undo,redo,'before');
 const redoButton=document.createElement('button');redoButton.type='button';redoButton.textContent='Redo';redoButton.onclick=()=>history(redo,undo,'after');
 const done=document.createElement('button');done.type='button';done.textContent='Done';done.onclick=()=>dialog.close();
 select.onchange=()=>{name.value=(array?current[Number(select.value)]?.name:Object.keys(current)[Number(select.value)])||''};
 dialog.addEventListener('close',()=>{dialog.remove();onClose();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})},{once:true});
 dialog.append(title,select,name,...buttons,undoButton,redoButton,status,done);
 try{refresh();document.body.append(dialog);dialog.showModal();(select.options.length?select:done).focus()}catch(error){dialog.remove();notify(`Could not open preset library: ${error.message}`)}
}
