/** One contextual inspector at a time; original controls stay in their owning layer. */
export function mountLoopTiles(root,{selectedId,onSelect,blocked,notify}){
 const toolbar=document.createElement('div');toolbar.className='loop-toolbar-disclosures';const grid=root.querySelector('.loop-card-grid');grid.before(toolbar);
 for(const selector of ['.loop-add-quick','.loop-add','.loop-global-input','.loop-click-settings','.loop-backing'])toolbar.append(root.querySelector(selector));
 const rows=[...root.querySelectorAll('[data-loop-track]')];
 let selected=rows.find(row=>row.dataset.loopTrack===selectedId)||rows[0];
 const mark=()=>{for(const row of rows){const active=row===selected;row.dataset.selected=String(active);row.querySelector('[data-loop-inspect]').setAttribute('aria-pressed',String(active))}};
 const close=()=>{for(const row of rows){row.querySelector('.loop-layer-inspector').open=false;row.querySelector('[data-loop-inspect]').setAttribute('aria-expanded','false')}root.querySelector('.loop-card-grid')?.classList.remove('has-inspector')};
 for(const row of rows){
  const trigger=row.querySelector('[data-loop-inspect]'),details=row.querySelector('.loop-layer-inspector');
  trigger.onclick=()=>{
   if(blocked()){notify('Finish or recover the active take before editing layer settings.');return}
   const wasOpen=details.open;close();selected=row;onSelect(row.dataset.loopTrack);mark();
   if(!wasOpen){details.open=true;trigger.setAttribute('aria-expanded','true');root.querySelector('.loop-card-grid').classList.add('has-inspector');details.querySelector('[data-loop-inspector-close]').focus({preventScroll:true})}
  };
  row.querySelector('[data-loop-inspector-close]').onclick=()=>{close();trigger.focus({preventScroll:true})};
  details.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();trigger.focus({preventScroll:true})}});
  // Keep the piano/pad launcher reachable after arming instrument capture.
  row.querySelectorAll('[data-loop-mic-record]').forEach(button=>button.addEventListener('click',close));
 }
 mark();
}
