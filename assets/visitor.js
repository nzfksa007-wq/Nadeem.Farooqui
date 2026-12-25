'use strict';
(() => {
 const priorities = {
  hire: {label:'FOR RECRUITERS & HIRING MANAGERS', title:'Practical leadership, from stock to dispatch.',copy:'21+ years across Saudi Arabia and the UAE, including warehouse supervision, inventory controls and six years in outbound logistics coordination. Immediately available in Riyadh.', items:['Warehouse, inventory, logistics and operations roles','SAP MM/WM, Excel and Power BI','Hands-on team supervision and cross-functional coordination'],link:'about.html#career',action:'Explore the career timeline',type:'Employment opportunity'},
  inventory: {label:'FOR INVENTORY TEAMS',title:'Bring stock records and physical reality closer.',copy:'Explore cycle counting, SAP reconciliation and replenishment reviews that make inventory exceptions easier to investigate.',items:['Identify recurring stock variances','Connect receipts, issues and location records','Review safety stock and inactive materials'],link:'case-study-1.html',action:'Explore inventory controls',type:'Inventory control'},
  flow: {label:'FOR WAREHOUSE & OPERATIONS TEAMS',title:'Follow the work, then improve the handover.',copy:'Look at receiving, location control, picking and dispatch together. Clear responsibilities and timely records help the whole operation.',items:['Review material and document readiness','Clarify SOPs, work allocation and exceptions','Make dispatch handovers traceable'],link:'case-study-4.html',action:'Explore warehouse execution',type:'Warehouse operations'},
  reporting: {label:'FOR DECISION MAKERS',title:'Turn daily records into clear priorities.',copy:'Use Excel and Power BI to focus attention on stock risks, replenishment exceptions and warehouse KPIs.',items:['Agree the decision before building the report','Check data definitions and record quality','Keep exceptions, owners and actions visible'],link:'services.html',action:'Explore reporting support',type:'Dashboards and reporting'}
 };
 const explorer=document.querySelector('[data-priority-explorer]');
 let selected='hire';
 if(explorer){
  explorer.querySelectorAll('[data-priority]').forEach(button=>button.addEventListener('click',()=>{
   selected=button.dataset.priority; const p=priorities[selected]; if(!p)return;
   explorer.querySelectorAll('[data-priority]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   explorer.querySelector('[data-focus-label]').textContent=p.label;
   explorer.querySelector('[data-focus-title]').textContent=p.title;
   explorer.querySelector('[data-focus-copy]').textContent=p.copy;
   const list=explorer.querySelector('[data-focus-list]');list.replaceChildren(...p.items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   const link=explorer.querySelector('[data-focus-link]');link.href=p.link;link.textContent=p.action;
  }));
  explorer.querySelector('[data-start-inquiry]').addEventListener('click',()=>{
   const type=document.getElementById('inquiry-type');if(type)type.value=priorities[selected].type;
   document.getElementById('contact').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   document.getElementById('name').focus({preventScroll:true});
  });
 }
 const form=document.getElementById('contact-form'), preview=document.getElementById('inquiry-preview');
 if(form&&preview){
  const draft=document.getElementById('inquiry-draft'), status=document.getElementById('draft-status');
  const email=document.getElementById('open-email'),whatsapp=document.getElementById('open-whatsapp');
  let subject='Role or project inquiry';
  const updateLinks=()=>{email.href='mailto:nadeem.farooqui1@outlook.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft.value);whatsapp.href='https://wa.me/966565706773?text='+encodeURIComponent(draft.value);};
  form.addEventListener('submit',event=>{
   event.preventDefault(); if(!form.reportValidity())return;
   const data=new FormData(form), name=String(data.get('name')||'').trim(),challenge=String(data.get('challenge')||'').trim();
   if(!name||!challenge){document.getElementById('form-note').textContent='Please enter your name and a short outline using more than spaces.';return;}
   const type=String(data.get('type')||'Role or project'),region=String(data.get('region')||'');
   subject=type+' — '+region;
   draft.value='Hello Nadeem,\n\nMy name is '+name+'. I would like to discuss: '+type+'.\nLocation: '+region+'\n\n'+challenge+'\n\nPlease let me know a convenient next step.\n\nRegards,\n'+name;
   preview.hidden=false;updateLinks();document.getElementById('form-note').textContent='Draft ready. Review it below, then choose a channel. Nothing has been sent.';draft.focus();
  });
  draft.addEventListener('input',updateLinks);
  document.getElementById('copy-inquiry').addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(draft.value);status.textContent='Draft copied. Paste it into your preferred messaging app.';}
   catch{draft.focus();draft.select();status.textContent='Select and copy the draft using your keyboard or device menu.';}
  });
 }
 document.querySelectorAll('[data-case-filter]').forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.caseFilter;let count=0;
  document.querySelectorAll('[data-case-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelectorAll('[data-case-category]').forEach(card=>{card.hidden=filter!=='all'&&card.dataset.caseCategory!==filter;if(!card.hidden)count++;});
  document.getElementById('case-filter-status').textContent='Showing '+count+' of 5 studies';
 }));
 document.querySelectorAll('[data-case-explorer]').forEach(group=>{
  const select=index=>{group.querySelectorAll('[data-case-step]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.caseStep===index)));group.querySelectorAll('[data-case-panel]').forEach(p=>p.hidden=p.dataset.casePanel!==index);};
  group.querySelectorAll('[data-case-step]').forEach(button=>button.addEventListener('click',()=>select(button.dataset.caseStep)));
  select('0');
 });
})();