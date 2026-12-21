// Track menus keep stable IDs. All mutations are delegated to the existing app actions.
export function mountTrackActions(root,{tracks,edit,mixer,effects,move,remove,duplicate}){
  for(const label of root.querySelectorAll('.track-label[data-track]')){
    const track=tracks[Number(label.dataset.track)];
    const trigger=document.createElement('button');trigger.type='button';trigger.textContent='⋯';
    trigger.dataset.trackMenu=track.id;trigger.className='track-menu-trigger';
    trigger.setAttribute('aria-label',`Actions for ${track.name}`);trigger.setAttribute('aria-haspopup','dialog');
    label.querySelector('.track-title-line').append(trigger);
    const open=()=>{
      if(root.querySelector('.track-action-dialog[open]'))return;
      const dialog=document.createElement('dialog');dialog.className='track-action-dialog';
      const heading=document.createElement('h2');heading.id='track-action-title';heading.textContent=track.name;
      dialog.setAttribute('aria-labelledby',heading.id);dialog.append(heading);
      const close=()=>{dialog.close();dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})};
      const action=(name,callback,disabled=false)=>{
        const button=document.createElement('button');button.type='button';button.textContent=name;button.disabled=disabled;
        button.onclick=()=>{close();callback(track.id)};dialog.append(button);return button;
      };
      action('Rename / track color',edit);
      action('Open Mixer',mixer);action('Track effects',effects);
      const pattern=label.querySelector('[data-new-pattern]');if(pattern)action('New pattern',()=>pattern.click());
      const expand=label.querySelector('.track-layout-controls button');if(expand)action('Expand / compact track',()=>expand.click());
      const index=tracks.findIndex(item=>item.id===track.id);
      action('Move earlier',id=>move(id,-1),index===0);action('Move later',id=>move(id,1),index===tracks.length-1);
      action('Delete track…',remove).className='danger';
      if(duplicate)action('Duplicate track',duplicate);
      action('Cancel',()=>{});
      dialog.oncancel=event=>{event.preventDefault();close()};
      // Touch release can retarget its compatibility click into the newly opened dialog.
      dialog.addEventListener('click',event=>{if(suppressClick){suppressClick=false;event.preventDefault();event.stopImmediatePropagation()}},true);
      dialog.onclick=event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close()}};
      root.append(dialog);dialog.showModal();
    };
    trigger.onclick=event=>{event.stopPropagation();open()};
    label.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation();clearTimeout(timer);if(event.pointerType==='touch'){longPressReady=true;return}open()});
    label.addEventListener('keydown',event=>{
      if(event.key==='ContextMenu'||event.shiftKey&&event.key==='F10'){event.preventDefault();event.stopPropagation();open()}
    });
    let timer=0,origin=null,suppressClick=false,longPressReady=false;
    const cancel=()=>{clearTimeout(timer);origin=null;longPressReady=false};
    label.addEventListener('pointerdown',event=>{
      cancel();if(event.pointerType!=='touch'||event.target.closest('button:not(.track-select),input,select'))return;
      origin={x:event.clientX,y:event.clientY,id:event.pointerId};
      timer=setTimeout(()=>{if(label.isConnected&&origin)longPressReady=true},550);
    });
    label.addEventListener('pointermove',event=>{if(origin&&(event.pointerId!==origin.id||Math.hypot(event.clientX-origin.x,event.clientY-origin.y)>8))cancel()});
    label.addEventListener('pointerup',event=>{if(longPressReady){event.preventDefault();suppressClick=true;setTimeout(()=>{if(label.isConnected)open();setTimeout(()=>{suppressClick=false},500)},0)}cancel()});
    for(const name of ['pointercancel','lostpointercapture','pointerleave'])label.addEventListener(name,cancel);
    label.addEventListener('click',event=>{if(suppressClick){suppressClick=false;event.preventDefault();event.stopImmediatePropagation()}},true);
  }
}
