import {enhanceParameter} from './ui-controls.js';
import {DEFAULT_MASTERING_SETTINGS} from './mastering.js';
import {mountDeviceShell} from './device-ui.js';

function stage(parent,key,title){
  const section=document.createElement('section');section.className='workflow-stage';section.dataset.workflowStage=key;
  section.id=`workflow-${key}`;section.setAttribute('aria-label',title);
  const heading=document.createElement('h3');heading.textContent=title;heading.tabIndex=-1;section.append(heading);parent.append(section);
  return section;
}

function workflowNav(studio,entries){
  const nav=document.createElement('nav');nav.className='workflow-nav';nav.setAttribute('aria-label','Production workflow');
  for(const [key,title]of entries){
    const button=document.createElement('button');button.textContent=title;button.type='button';
    button.onclick=()=>{
      const target=studio.querySelector(`#workflow-${key}`);
      if(target?.tagName==='DETAILS')target.open=true;
      const heading=target?.querySelector('h3,summary');heading?.focus({preventScroll:true});target?.scrollIntoView({block:'start'});
    };
    nav.append(button);
  }
  studio.querySelector('.section-title').after(nav);
}

export function organizeSampleStudio(root){
  const studio=root.querySelector('.sample-studio'),wave=studio.querySelector('.wave-panel');
  const entries=[['capture','1 Record / Import'],['edit','2 Edit'],['process','3 Process'],['preview','4 Preview'],['save','5 Save']];
  const stages=new Map(entries.map(([key,title])=>[key,stage(studio,key,title)]));
  stages.get('capture').append(studio.querySelector('.record-controls'));
  const edit=stages.get('edit');
  for(const selector of ['.sample-wave-toolbar','#waveViewport','.wave-ruler','.sample-edit-grid','.sample-tools'])edit.append(wave.querySelector(selector));
  const process=stages.get('process'),gain=root.querySelector('#editGain').closest('label'),target=root.querySelector('#normalizeTarget').closest('label'),normalize=root.querySelector('#normalize');
  process.append(gain,target,normalize,wave.querySelector('.sample-processing'),wave.querySelector('.sample-fx'));
  process.hidden=root.querySelector('#sampleWave').dataset.length==='0';
  stages.get('preview').append(wave.querySelector('.sample-playback'));
  const save=stages.get('save');save.append(wave.querySelector('.record-controls'));
  const format=document.createElement('p');format.className='hint';format.textContent='Output: lossless 32-bit float WAV. Save creates a new library asset; the original is unchanged. Use Export Studio for song WAV/MP3.';
  save.append(format);
  for(const node of [...wave.children])edit.append(node);
  wave.remove();workflowNav(studio,entries);
  // Keep the existing preview transport beside the waveform while editing.
  const preview=stages.get('preview');preview.classList.add('sample-preview-dock');
  edit.before(preview);
  if(Number(root.querySelector('#sampleWave').dataset.length)>0&&root.querySelector('#finishRecord').disabled){
    const capture=stages.get('capture'),disclosure=document.createElement('details');disclosure.className='sample-capture-options';
    disclosure.innerHTML='<summary>Record / import another sample</summary>';capture.firstElementChild.remove();
    disclosure.append(...capture.childNodes);capture.append(disclosure);
  }
  const layout=document.createElement('div');layout.className='sample-production-layout';
  const surface=document.createElement('div');surface.className='sample-edit-surface';
  const inspector=document.createElement('aside');inspector.className='sample-production-inspector';inspector.setAttribute('aria-label','Sample processing and save');
  stages.get('capture').after(layout);layout.append(surface,inspector);surface.append(preview,edit);inspector.append(save,process);save.querySelector('h3').textContent='Save / assign';process.querySelector('h3').textContent='Processing';
}

export function organizeRecordingStudio(root,{advancedOpen=false,takeEditOpen=new Set()}={}){
  const studio=root.querySelector('.recording-studio'),options=studio.querySelector('.recording-options');
  const backing=studio.querySelector('.recording-backing');backing.id='workflow-backing';
  backing.open=false;
  const backingSummary=backing.querySelector('summary');
  backingSummary.textContent='Backing tracks · choose tracks & levels';
  const advanced=document.createElement('details');advanced.className='recording-advanced';
  advanced.open=advancedOpen;
  advanced.innerHTML='<summary>Advanced recording settings</summary><div class="recording-options"></div>';
  const body=advanced.querySelector('.recording-options');
  for(const id of ['recordingOffset','recordingMonitor','recordingClickVolume','recordingPosition'])body.append(root.querySelector(`#${id}`).closest('label'));
  body.append(root.querySelector('#monitorStatus'),root.querySelector('#compensationHint'));
  advanced.append(root.querySelector('.recording-punch'),root.querySelector('.recording-calibration'));
  options.after(advanced);
  const controls=root.querySelector('.recording-controls');controls.id='workflow-record';
  options.before(backing);backing.after(options);options.after(controls);
  controls.after(root.querySelector('.recording-wave-panel'));
  const heading=document.createElement('h3');heading.textContent='Select backing, arm an Audio track, then Record';heading.className='workflow-instruction';backing.before(heading);
  const recovery=document.createElement('div');recovery.className='recording-recovery';recovery.setAttribute('aria-label','Unsaved take recovery');
  recovery.setAttribute('role','group');
  recovery.append(root.querySelector('#retryRecordingSave'),root.querySelector('#downloadBufferedTake'));
  const safety=document.createElement('section');safety.className='recording-safety-dock';safety.setAttribute('aria-label','Recording and recovery controls');controls.before(safety);safety.append(controls,recovery);
  const notification=document.createElement('p');notification.dataset.recordingNotification='';notification.className='recording-notification';notification.setAttribute('role','status');safety.append(notification);
  const instruction=document.createElement('p');instruction.className='hint';instruction.textContent='Review takes below, then use Open in Arrangement or Sample Studio to continue editing.';
  root.querySelector('.recording-takes').before(instruction);
  const takes=root.querySelector('.recording-takes'),review=document.createElement('aside');review.className='recording-review';review.setAttribute('aria-label','Take review');
  const reviewTitle=document.createElement('h3');reviewTitle.textContent='Take review';review.append(reviewTitle,instruction,takes);
  const capture=document.createElement('section');capture.className='recording-capture-stage';capture.setAttribute('aria-label','Recording workspace');
  const layout=document.createElement('div');layout.className='recording-production-layout';studio.querySelector('.section-title').after(layout);layout.append(capture,review);
  for(const node of [...studio.children])if(node!==layout&&!node.classList.contains('section-title'))capture.append(node);
  const oldTakeHeading=[...capture.querySelectorAll(':scope>h3')].find(el=>el.textContent==='Takes');
  if(oldTakeHeading){const help=document.createElement('details');help.innerHTML='<summary>About takes</summary>';if(oldTakeHeading.nextElementSibling?.classList.contains('hint'))help.append(oldTakeHeading.nextElementSibling);review.append(help);oldTakeHeading.remove()}
  const longHelp=capture.querySelector(':scope>.hint');
  if(longHelp){const help=document.createElement('details');help.className='recording-session-guide';help.innerHTML='<summary>Input / monitoring help</summary>';help.append(longHelp);advanced.after(help);const concise=document.createElement('p');concise.className='hint';concise.textContent='Use headphones. Monitoring starts off; only the microphone is recorded.';backing.before(concise)}
  heading.remove();
  for(const take of takes.querySelectorAll('article')){
   const edit=document.createElement('details');edit.open=takeEditOpen.has(take.dataset.take);edit.className='take-edit-controls';edit.innerHTML='<summary>Edit / remove take</summary>';
   for(const control of take.querySelectorAll('[data-take-value],[data-mute-take],[data-delete-take]'))edit.append(control.closest('label')||control);
   take.append(edit);
  }
}

export function organizeInstrumentStudio(root,{revealNotes=false}={}){
  const context=root.querySelector('.pattern-controls');
  if(context?.querySelector('#patternName')){
    const settings=document.createElement('details');settings.className='pattern-metadata';
    settings.innerHTML='<summary>Pattern settings</summary><div></div>';
    for(const id of ['patternName','patternLength','editorUnlink']){
      const field=root.querySelector(`#${id}`);settings.lastChild.append(field.closest('label')||field);
    }
    context.append(settings);
    const linkState=context.querySelector(':scope>span');if(linkState)settings.lastChild.prepend(linkState);
  }
  const toolbar=root.querySelector('.piano-toolbar');
  if(toolbar){
    const groups=[['Note setup',['pianoGrid','noteLength','noteVelocity']],['View',['timeZoom','keyZoom']],['Note editing',['undoNotes','redoNotes','copyNotes','pasteNotes','duplicateNotes','quantizeNotes','deleteNote']]];
    for(const [name,ids]of groups){
      const group=document.createElement('div');group.className='piano-tool-group';group.setAttribute('role','group');group.setAttribute('aria-label',name);
      for(const id of ids){const input=root.querySelector(`#${id}`);group.append(input.closest('label')||input)}
      toolbar.append(group);
    }
    const hint=document.createElement('p');hint.className='hint';hint.textContent='Tap a row to create a note. Drag a note to move/pitch; drag its right edge to resize. Scroll the grid to navigate; edit velocity below.';
    toolbar.before(hint);
    const settings=root.querySelector('.sampler-settings');
    if(settings){const details=document.createElement('details');details.className='source-configuration';details.innerHTML='<summary>Sample configuration: root, region & envelope</summary>';settings.before(details);details.append(settings)}
    const editor=document.createElement('section');editor.className='piano-editor';editor.setAttribute('aria-label','Piano Roll editor');
    toolbar.before(editor);editor.append(toolbar,root.querySelector('#pianoScroll'),root.querySelector('#velocityPanel'));
    editor.hidden=root.querySelector('#pianoScroll').hidden;
    const locate=document.createElement('button');locate.type='button';locate.id='showPatternNotes';locate.textContent='Show notes';
    const focusNotes=()=>{
      const scroller=root.querySelector('#pianoScroll'),note=root.querySelector('.piano-note');
      const lane=note?.closest('.piano-lane')||root.querySelector('.piano-lane[data-midi="60"]');
      if(lane)scroller.scrollTop=Math.max(0,lane.offsetTop-scroller.clientHeight/2);
      if(note)scroller.scrollLeft=Math.max(0,parseFloat(note.style.left)-50);
    };
    locate.onclick=focusNotes;toolbar.append(locate);
    const editing=toolbar.querySelector('[aria-label="Note editing"]'),view=toolbar.querySelector('[aria-label="View"]');
    const extra=document.createElement('details');extra.className='piano-secondary-tools';extra.innerHTML='<summary>Edit / zoom</summary><div></div>';
    // History remains in the first toolbar row. The original controls retain all bindings.
    toolbar.prepend(root.querySelector('#undoNotes'),root.querySelector('#redoNotes'));
    extra.lastChild.append(editing,view);toolbar.append(extra);
    for(const id of ['noteLength','noteVelocity']){const field=root.querySelector(`#${id}`);extra.lastChild.prepend(field.closest('label'))}
    if(revealNotes)requestAnimationFrame(()=>{if(root.querySelector('#showPatternNotes')===locate)focusNotes()});
    const source=root.querySelector('.sample-source'),fx=root.querySelector('.sampler-fx');
    if(source){
      const sourceTools=document.createElement('details');sourceTools.className='instrument-source-tools';
      const summary=document.createElement('summary');summary.textContent=`Sample source · ${source.querySelector('strong').textContent}`;
      sourceTools.append(summary);source.before(sourceTools);sourceTools.append(source);
      sourceTools.open=Boolean(root.querySelector('#clearSamplerSample')?.disabled);
      editor.after(sourceTools);
    }
    if(fx){
      const disclosure=document.createElement('details');disclosure.className='instrument-tone-tools';
      disclosure.innerHTML='<summary>Instrument tone · filter & delay</summary>';fx.before(disclosure);disclosure.append(fx);editor.after(disclosure);
    }
    // The musical editor comes directly after the pattern context.
    const context=root.querySelector('.pattern-controls');if(context)context.after(editor);
  }
  const rack=root.querySelector('.drum-rack-studio');
  if(rack){
    const tools=rack.querySelector('.drum-tools');tools.setAttribute('role','group');tools.setAttribute('aria-label','Pattern and step editing');
    const heading=document.createElement('p');heading.className='workflow-instruction';heading.textContent='Select Pad > Choose Sample > Edit Steps > Preview';
    rack.querySelector('.drum-pad-grid').before(heading);
    const inspector=rack.querySelector('.selected-pad-editor');inspector.setAttribute('aria-label','Selected pad inspector');
    const steps=rack.querySelector('.step-scroll'),stepHeading=steps.previousElementSibling;
    const sequencer=document.createElement('section');sequencer.className='sequencer-workspace';sequencer.setAttribute('aria-label','Step Sequencer');
    inspector.before(sequencer);sequencer.append(stepHeading,tools,steps);
    const patternContext=rack.querySelector('.pattern-controls');if(patternContext)patternContext.after(sequencer);
    const more=document.createElement('details');more.className='drum-secondary-tools';more.innerHTML='<summary>Step editing</summary><div></div>';
    for(const id of ['rackVelocity','rackApplyVelocity','rackDuplicate','rackClear']){const field=root.querySelector(`#${id}`);more.lastChild.append(field.closest('label')||field)}
    tools.append(more);
    const disclosure=document.createElement('details');disclosure.className='pad-inspector-disclosure';
    const summary=document.createElement('summary');summary.textContent=inspector.querySelector('h3').textContent+' · settings';
    disclosure.append(summary);inspector.before(disclosure);disclosure.append(inspector);
    const playing=document.createElement('section');playing.className='drum-playing-surface';playing.setAttribute('aria-label','Drum pads');
    const layout=document.createElement('div');layout.className='drum-instrument-layout';
    rack.querySelector('.drum-pad-grid').before(layout);layout.append(playing,disclosure);playing.append(rack.querySelector('.drum-pad-grid'),rack.querySelector('.drum-pad-actions'));
    if(!matchMedia('(max-width:850px)').matches)disclosure.open=true;
    // The existing grid and step rows still reference the same stable pad notes.
    for(const row of rack.querySelectorAll('.step-row')){
      const id=row.dataset.stepRow,pad=rack.querySelector(`[data-pad-id="${CSS.escape(id)}"] .pad-selected`);
      row.classList.toggle('selected-pad-row',Boolean(pad));
    }
  }
}

let selectedMasterDevice='eq';
export function organizeMasteringStudio(root,settings,focusKey){
  const studio=root.querySelector('.mastering-studio'),chain=root.querySelector('.master-advanced');
  const input=stage(chain,'master-input','Input');
  input.append(root.querySelector('[data-master-param=inputGainDb]').closest('label'));
  const output=[...root.querySelectorAll('.master-module')].find(module=>module.querySelector('header')?.textContent.trim()==='Output');
  // Keep the output-stage binding, not its duplicate toolbar editor.
  root.querySelector('.mastering-toolbar [data-master-param=outputGainDb]').closest('label').remove();
  output.querySelector('.hint').textContent='Output gain precedes the fixed final limiter. Audio format and release settings are in Export Studio.';
  const map=new Map([['eq','masterEqEnabled'],['saturation','masterSatEnabled'],['imager','masterImagerEnabled'],['multiband','masterMultibandEnabled'],['limiter','masterLimiterEnabled']].map(([key,id])=>[key,root.querySelector(`#${id}`).closest('.master-module')]));
  const modules=document.createElement('div');modules.className='workflow-master-chain device-chain-scroll';chain.append(modules);
  input.classList.add('master-module','effect-device','master-input-device');input.dataset.masterStage='input';modules.append(input);
  for(const key of [...settings.chainOrder,'output','limiter']){
    const module=key==='output'?output:map.get(key);module.dataset.masterStage=key;modules.append(module);
    const header=module.querySelector('header');
    const enabled=header.querySelector('input[type=checkbox]');
    if(enabled)enabled.dataset.effectEnabled='true';
    const index=settings.chainOrder.indexOf(key);
    if(index>=0){
      const actions=[...root.querySelectorAll('.master-chain-order li')][index].querySelectorAll('button');
      for(const [direction,original]of [...actions].entries()){
        const button=document.createElement('button');button.type='button';button.textContent=direction?'Later':'Earlier';
        button.disabled=original.disabled;button.setAttribute('aria-label',original.getAttribute('aria-label'));button.dataset.workflowMasterMove=`${key}-${direction}`;
        button.dataset[direction?'effectDown':'effectUp']='true';
        button.onclick=()=>original.click();header.append(button);
      }
    }
    module.classList.add('effect-device');
    const title={eq:'Master Parametric EQ',saturation:'Master Saturation',imager:'Master Stereo Image',multiband:'Master Multiband',output:'Master Output',limiter:'Master Limiter'}[key];
    mountDeviceShell(module,{id:`master-${key}`,type:key==='imager'?'utility':key,title});
  }
  const choice=document.createElement('select');choice.className='master-device-choice';choice.setAttribute('aria-label','Master device');
  for(const module of modules.children){const option=document.createElement('option');option.value=module.dataset.masterStage;option.textContent={input:'Input',eq:'Parametric EQ',saturation:'Saturation',imager:'Stereo image',multiband:'Multiband',output:'Output',limiter:'Limiter'}[module.dataset.masterStage]||module.dataset.masterStage;choice.append(option)}
  choice.value=selectedMasterDevice;
  const selectDevice=()=>{selectedMasterDevice=choice.value;for(const module of modules.children)module.classList.toggle('master-device-selected',module.dataset.masterStage===selectedMasterDevice)};
  choice.onchange=selectDevice;selectDevice();modules.before(choice);
  root.querySelector('.master-module-grid').remove();
  root.querySelector('.master-chain-order ol').hidden=true;
  const analysis=stage(studio,'master-analysis','Analysis & audition');
  analysis.append(root.querySelector('.master-monitor-panel'),root.querySelector('.master-meters'));chain.after(analysis);
  for(const input of root.querySelectorAll('[data-master-param]')){
    if(input.dataset.masterParam.startsWith('eq.'))continue;
    const path=input.dataset.masterParam,defaults=path.split('.').reduce((value,key)=>value?.[key],DEFAULT_MASTERING_SETTINGS);
    const milliseconds=/^multiband\.bands\.\d+\.(attack|release)$/.test(path),reset=Number(defaults)*(milliseconds?1000:1);
    const name=input.closest('label').firstChild.textContent.trim();
    enhanceParameter(input,{name:`Master ${path}: ${name}`,reset,rotary:true,unit:milliseconds||path.endsWith('lookaheadMs')?'ms':path.endsWith('.release')?'s':path.startsWith('multiband.crossovers.')?'Hz':/Gain|threshold|ceiling|knee|makeup/.test(path)?'dB':'',scale:/(attack|release|crossovers)/.test(path)&&Number(input.min)>0?'log':'linear',format:path.endsWith('mix')||path.endsWith('width')?'percent':path.endsWith('ratio')?'ratio':'number'});
  }
  if(focusKey)[...root.querySelectorAll('[data-workflow-master-move]')].find(button=>button.dataset.workflowMasterMove===focusKey)?.focus();
}

export function organizeExportStudio(root){
  const studio=root.querySelector('.export-studio'),audio=studio.querySelector('.export-layout');audio.id='workflow-audio';
  audio.querySelector('h3').textContent='Audio Export';
  const release=studio.querySelector('details');release.id='workflow-release';release.querySelector('summary').textContent='Release Information & Artwork';
  const pack=studio.querySelector('.release-package-card');pack.id='workflow-package';
  const hint=document.createElement('p');hint.className='hint';hint.textContent='For an editable project with embedded samples, use Project > Save .EHS. A release ZIP contains deliverables, not an editable project.';
  pack.append(hint);
  workflowNav(studio,[['audio','Audio Export'],['release','Release Information'],['package','Release Package']]);
}
