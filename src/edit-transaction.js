// Session-only, field-scoped transactions. Never snapshot unrelated capture data.
export function restoreEditValue(current,snapshot){
 if(Array.isArray(snapshot)){
  const target=Array.isArray(current)?current:[],previous=[...target];
  target.splice(0,target.length,...snapshot.map((value,index)=>restoreEditValue(value&&typeof value==='object'&&value.id!==undefined?previous.find(item=>item?.id===value.id):previous[index],value)));return target;
 }
 if(snapshot&&typeof snapshot==='object'){
  const target=current&&typeof current==='object'&&!Array.isArray(current)?current:{};
  for(const key of Object.keys(target))if(!Object.hasOwn(snapshot,key))delete target[key];
  for(const [key,value]of Object.entries(snapshot))Object.defineProperty(target,key,{value:restoreEditValue(Object.hasOwn(target,key)?target[key]:undefined,value),writable:true,enumerable:true,configurable:true});return target;
 }
 return snapshot;
}

export function beginEditTransaction({read,write,valid=()=>true,label='Edit'}){
 const before=structuredClone(read());let closed=false;
 return{
  cancel(){if(closed)return false;closed=true;if(!valid())return false;write(structuredClone(before));return true},
  commit(history){if(closed)return false;closed=true;if(!valid())return false;
   const after=structuredClone(read());if(JSON.stringify(before)===JSON.stringify(after))return false;
   history.pushEdit({label,apply(direction){if(!valid())return false;write(structuredClone(direction==='undo'?before:after));return true}});return true;
  }
 };
}

// Capture precedes authoritative controls; microtasks commit after their DSP updates.
// This also handles controls that stop propagation or publish directly from EQ callbacks.
export function bindEditTransactions(root,{resolve,history,onRestore=()=>{},onCommit=()=>{}}){
 const controller=new AbortController(),options={capture:true,signal:controller.signal};let active=null,wheelTimer=0;
 const commit=()=>{const changed=active?.transaction.commit(history);active=null;if(changed)onCommit()};
 const start=event=>{if(wheelTimer&&event.type!=='wheel'){clearTimeout(wheelTimer);wheelTimer=0;commit()}const scope=resolve(event.target);if(!scope)return;if(active?.key===scope.key)return;commit();active={key:scope.key,transaction:beginEditTransaction(scope)}};
 const cancel=()=>{clearTimeout(wheelTimer);wheelTimer=0;const edit=active;active=null;if(edit?.transaction.cancel())onRestore()};
 for(const name of ['pointerdown','keydown','beforeinput','focusin','click'])root.addEventListener(name,start,options);
 for(const name of ['change','pointerup','click','keyup'])root.addEventListener(name,()=>queueMicrotask(commit),options);
 root.addEventListener('wheel',event=>{start(event);clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{wheelTimer=0;commit()},180)},{...options,passive:true});
 root.addEventListener('pointercancel',cancel,options);root.addEventListener('lostpointercapture',()=>queueMicrotask(()=>{if(active)cancel()}),options);
 root.addEventListener('focusout',event=>{if(!root.contains(event.relatedTarget))commit()},{signal:controller.signal});
 return()=>{cancel();controller.abort()};
}
