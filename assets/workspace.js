'use strict';
(() => {
 const api=window.SCMWorkspace,root=document.querySelector('[data-scm-workspace]');if(!api||!root)return;
 const state={view:'inventory',filters:{inventory:'all',planning:'all',warehouse:'all',logistics:'all'},selected:{}},colors=['#276f78','#b1833c','#a96549','#17374d'];
 const el=id=>document.getElementById(id),esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;"),fmt=value=>typeof value==='number'?new Intl.NumberFormat('en',{maximumFractionDigits:0}).format(value):value;
 const unit=(name,n)=>n===1?({materials:'material',shipments:'shipment',checks:'check'}[name]||name.replace(/^units /,'unit ')):name;
 const svg=(title,content)=>'<svg viewBox="0 0 400 180" class="ws-svg" role="group" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title>'+content+'</svg>';
 const text=(x,y,value,extra='')=>'<text x="'+x+'" y="'+y+'" '+extra+'>'+esc(value)+'</text>';
 const actionAttrs=item=>item.filter?' tabindex="0" role="button" data-ws-filter="'+esc(item.filter)+'"':item.selectId?' tabindex="0" role="button" data-ws-record="'+esc(item.selectId)+'"':'';
 const mark=(tag,attrs,item,label)=>'<'+tag+' '+attrs+actionAttrs(item)+' aria-label="'+esc(label)+'"><title>'+esc(label)+'</title></'+tag+'>';
 function chart(c){
  let graphic='',headers=[],rows=[];
  if(c.kind==='stack'){
   const total=c.items.reduce((s,r)=>s+r.value,0);let offset=18;
   c.items.forEach((r,i)=>{const width=total?r.value/total*364:0;if(width>0)graphic+=mark('rect','x="'+offset+'" y="37" width="'+width+'" height="38" rx="0" fill="'+colors[r.color??i]+'"',r,r.label+': '+r.value+' '+unit(c.unit,r.value));offset+=width;const x=18+i*125;graphic+='<rect x="'+x+'" y="107" width="9" height="9" fill="'+colors[r.color??i]+'"/>'+text(x+15,115,r.label,'class="ws-legend-label"')+text(x+15,139,fmt(r.value),'class="ws-chart-value"');});
   graphic=svg(c.title,graphic);headers=['Stock / check status',c.unit];rows=c.items.map(r=>[r.label,r.value]);
  }else if(c.kind==='donut'){
   const total=c.items.reduce((s,r)=>s+r.value,0),circ=2*Math.PI*48;let offset=0;
   c.items.forEach((r,i)=>{const length=total?r.value/total*circ:0;graphic+=mark('circle','cx="99" cy="82" r="48" fill="none" stroke="'+colors[r.color??i]+'" stroke-width="22" stroke-dasharray="'+length+' '+Math.max(circ-length,0)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 99 82)"',r,r.label+': SAR '+fmt(r.value));offset+=length;graphic+='<rect x="200" y="'+(29+i*42)+'" width="8" height="8" fill="'+colors[r.color??i]+'"/>'+text(216,37+i*42,r.label,'class="ws-legend-label"')+text(216,55+i*42,'SAR '+fmt(r.value),'class="ws-small-label"');});
   graphic+=text(99,78,'SAR','text-anchor="middle" class="ws-small-label"')+text(99,101,fmt(total),'text-anchor="middle" class="ws-chart-value"');graphic=svg(c.title,graphic);headers=['Material group','Illustrative SAR'];rows=c.items.map(r=>[r.label,fmt(r.value)]);
  }else if(c.kind==='line'){
   const max=Math.max(50,Math.ceil(Math.max(...c.values,0)/50)*50),points=c.values.map((v,i)=>[42+i*63,130-v/max*105]);
   [0,.5,1].forEach(f=>{const y=130-f*105;graphic+='<line x1="42" x2="357" y1="'+y+'" y2="'+y+'" class="ws-gridline"/>'+text(34,y+4,fmt(max*f),'text-anchor="end" class="ws-small-label"');});
   graphic+='<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#276f78" stroke-width="3"/>';
   points.forEach(([x,y],i)=>{graphic+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#b1833c"><title>'+esc(c.labels[i]+': '+c.values[i]+' units')+'</title></circle>'+text(x,154,c.labels[i],'text-anchor="middle" class="ws-small-label"');});graphic=svg(c.title,graphic);headers=['Illustrative month','Demand units'];rows=c.labels.map((m,i)=>[m,c.values[i]]);
  }else if(c.kind==='bars'){
   const max=Math.max(...c.items.map(r=>r.value),1),gap=Math.min(31,135/Math.max(c.items.length,1));
   c.items.forEach((r,i)=>{const y=23+i*gap;graphic+=text(130,y+12,r.label,'text-anchor="end" class="ws-small-label"');if(r.value>0)graphic+=mark('rect','x="141" y="'+y+'" width="'+(r.value/max*190)+'" height="16" fill="'+colors[r.color??i%3]+'"',r,r.label+': '+r.value+' '+unit(c.unit,r.value));graphic+=text(343,y+12,fmt(r.value),'class="ws-small-label"');});graphic=svg(c.title,graphic);headers=['Item / status',c.unit];rows=c.items.map(r=>[r.label,r.value]);
  }else if(c.kind==='flow'){
   graphic='<div class="ws-flow" role="group" aria-label="Filter by warehouse process stage">'+c.items.map(r=>'<button type="button" data-ws-filter="'+esc(r.filter)+'"><span>'+esc(r.label)+'</span><strong>'+r.value+'</strong><small>checks</small></button>').join('')+'</div>';headers=['Process stage','Checks'];rows=c.items.map(r=>[r.label,r.value]);
  }else{
   graphic='<div class="ws-shipment-name">'+esc(c.selectedName)+'</div><ol class="ws-milestone-rail" aria-label="Selected shipment milestone sequence">'+c.labels.map((label,i)=>'<li class="'+(i<c.complete?'is-complete':i===c.complete?'is-next':'')+'"><span aria-hidden="true">'+(i<c.complete?'✓':i+1)+'</span><strong>'+esc(label)+'</strong><small>'+(i<c.complete?'Complete':i===c.complete?'Next':'Pending')+'</small></li>').join('')+'</ol><p class="ws-rail-note">'+c.complete+' of 5 milestones complete · sequence, not elapsed time</p>';headers=['Milestone','Example status'];rows=c.labels.map((l,i)=>[l,i<c.complete?'Complete':i===c.complete?'Next checkpoint':'Pending']);
  }
  return '<article class="ws-chart"><h4>'+esc(c.title)+'</h4><div class="ws-plot">'+graphic+'</div><details class="ws-chart-data"><summary>View chart data</summary><div class="ws-data-scroll"><table><caption class="sr-only">'+esc(c.title)+' — illustrative data</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details></article>';
 }
 function render(focusId){
  const data=api.view(state.view,state.filters[state.view],state.selected[state.view]);state.filters[state.view]=data.filter;state.selected[state.view]=data.selected?.id||null;
  root.querySelectorAll('[data-ws-view]').forEach(tab=>{const active=tab.dataset.wsView===state.view;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
  el('workspace-panel').setAttribute('aria-labelledby','ws-tab-'+state.view);el('workspace-title').textContent=data.title;el('workspace-subtitle').textContent=data.subtitle;el('workspace-filter-label').textContent=data.filterLabel;
  el('workspace-filter').replaceChildren(...data.options.map(option=>{const node=document.createElement('option');node.value=option.value;node.textContent=option.label;return node;}));el('workspace-filter').value=data.filter;
  el('workspace-metrics').innerHTML=data.metrics.map(m=>'<article><span>'+esc(m.label)+'</span><strong>'+esc(fmt(m.value))+'</strong><small>'+esc(m.unit)+'</small></article>').join('');
  el('workspace-charts').innerHTML=data.charts.map(chart).join('');
  let shown=data.records.slice(0,8);if(data.selected&&!shown.some(r=>r.id===data.selected.id)&&shown.length){shown=[...shown.slice(0,7),data.selected];}el('workspace-queue-count').textContent=shown.length+' of '+data.records.length+' sample items';
  el('workspace-queue').innerHTML=shown.length?shown.map(r=>'<button type="button" class="ws-record" data-ws-record="'+esc(r.id)+'" aria-pressed="'+String(r.id===data.selected?.id)+'" aria-label="'+esc(r.title+' — '+r.status)+'"><strong>'+esc(r.title)+'</strong><span class="ws-status ws-'+r.flag+'">'+esc(r.status)+'</span></button>').join(''):'<p class="ws-empty">No sample items in this view. Reset the filter to explore the full set.</p>';
  const r=data.selected;el('workspace-detail').innerHTML=r?'<p class="ws-detail-kicker">SELECTED ITEM / '+esc(r.id)+'</p><h4>'+esc(r.title)+'</h4><p>'+esc(r.detail)+'</p><dl><div><dt>Suggested next action</dt><dd>'+esc(r.action)+'</dd></div><div><dt>Coordinate with</dt><dd>'+esc(r.owner)+'</dd></div></dl><a class="under-link" href="'+esc(r.caseUrl)+'">Explore the related case study →</a>':'<h4>Choose an item to explore.</h4><p>The review queue connects a signal with its next action and owner.</p>';
  el('workspace-status').textContent=data.title+', '+data.options.find(o=>o.value===data.filter).label+'. '+data.records.length+' sample items.'+(r?' Selected '+r.title+'.':'');
  root.querySelectorAll('[data-ws-record],[data-ws-filter]').forEach(node=>{const activate=()=>{if(node.dataset.wsRecord){state.selected[state.view]=node.dataset.wsRecord;render(node.dataset.wsRecord);}else{const value=node.dataset.wsFilter;state.filters[state.view]=state.filters[state.view]===value?'all':value;state.selected[state.view]=null;render();}};node.addEventListener('click',activate);if(node.namespaceURI==='http://www.w3.org/2000/svg')node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}});});
  if(focusId){const node=[...el('workspace-queue').querySelectorAll('[data-ws-record]')].find(button=>button.dataset.wsRecord===focusId);if(node)node.focus({preventScroll:true});}
 }
 const tabs=[...root.querySelectorAll('[data-ws-view]')];
 tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>{state.view=tab.dataset.wsView;render();});tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();state.view=tabs[next].dataset.wsView;render();tabs[next].focus();});});
 el('workspace-filter').addEventListener('change',event=>{state.filters[state.view]=event.target.value;state.selected[state.view]=null;render();});
 el('workspace-reset').addEventListener('click',()=>{state.filters[state.view]='all';state.selected[state.view]=null;render();});render();
})();