export function runningBuildIdentity(document,location){
  const version=document.querySelector('meta[name="ehs-build"]')?.content||null;
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  return{version,label:version?`${local?'Local build':'Build'} ${version.slice(0,10)}`:`${local?'Local source':'Source'} (unversioned)`,
    diagnostic:version||'Source application; no deterministic build metadata.'};
}

export function mountBuildIdentity(root){
  const identity=runningBuildIdentity(document,location),menu=root.querySelector('.project-menu .disclosure-body');
  if(!menu)return;
  const button=document.createElement('button');button.type='button';button.textContent='About EggHeadStudio';
  button.onclick=()=>{
    const dialog=document.createElement('dialog');dialog.className='app-about';
    const title=document.createElement('h2');title.id='appAboutTitle';title.textContent='EggHeadStudio DAW';dialog.setAttribute('aria-labelledby',title.id);
    const state=document.createElement('p');state.textContent='Owner-testing preview';
    const version=document.createElement('p');version.textContent=identity.label;version.title=identity.diagnostic;
    const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>dialog.close();
    dialog.append(title,state,version,close);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();menu.closest('details').querySelector('summary').focus()},{once:true});
    menu.closest('details').open=false;dialog.showModal();close.focus();
  };
  menu.append(button);
}
