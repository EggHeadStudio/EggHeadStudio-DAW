/** Non-blocking confirmation: the production scheduler keeps its lookahead. */
export function confirmAction({title,message,acceptLabel='Remove',returnFocus}){
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog');dialog.className='track-action-dialog action-confirm';
  const heading=document.createElement('h2');heading.id=`confirm-${crypto.randomUUID()}`;heading.textContent=title;
  dialog.setAttribute('aria-labelledby',heading.id);
  const text=document.createElement('p');text.textContent=message;
  const cancel=document.createElement('button');cancel.type='button';cancel.dataset.actionCancel='';cancel.textContent='Cancel';
  const accept=document.createElement('button');accept.type='button';accept.dataset.actionAccept='';accept.textContent=acceptLabel;
  let approved=false;cancel.onclick=()=>dialog.close();accept.onclick=()=>{approved=true;dialog.close()};
  dialog.addEventListener('close',()=>{dialog.remove();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});resolve(approved)},{once:true});
  dialog.append(heading,text,cancel,accept);document.body.append(dialog);dialog.showModal();cancel.focus();
 });
}
