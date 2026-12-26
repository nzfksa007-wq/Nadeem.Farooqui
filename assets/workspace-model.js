'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./report-model.js'));else root.SCMWorkspace=factory(root.InventoryDemo);})(typeof window!=='undefined'?window:this,function(inventory){
 const groups=['Mechanical','Electrical','Consumables'],views=['inventory','planning','warehouse','logistics'];
 const groupOptions=[{value:'all',label:'All materials'},...groups.map(g=>({value:g,label:g}))];
 const demand={Mechanical:[55,62,58,70,74,81],Electrical:[34,40,38,45,47,52],Consumables:[100,115,110,130,125,145]};
 const tasks=[
 {id:'W01',stage:'Receive',name:'Delivery count check',status:'Needs review',detail:'The illustrative delivery count needs to be checked against its receipt documents.',action:'Confirm the SKU, quantity and discrepancy before the receipt moves forward.',owner:'Receiving / inventory owner'},
 {id:'W02',stage:'Receive',name:'Receipt record',status:'Ready',detail:'The example receipt and its system record have been checked.',action:'Keep the receipt evidence available for the next handover.',owner:'Receiving owner'},
 {id:'W03',stage:'Store',name:'Location confirmation',status:'Needs review',detail:'The example put-away location needs confirmation against the record.',action:'Verify the physical bin and the recorded location before picking.',owner:'Storage / inventory owner'},
 {id:'W04',stage:'Pick',name:'Order quantity check',status:'Needs review',detail:'The illustrative picked quantity needs a final order check.',action:'Confirm the item and quantity, then document any exception.',owner:'Picking / order owner'},
 {id:'W05',stage:'Pick',name:'Item verification',status:'Ready',detail:'The example item check is complete.',action:'Maintain traceability through packing and dispatch.',owner:'Picking owner'},
 {id:'W06',stage:'Dispatch',name:'Dispatch readiness',status:'Ready',detail:'The example order and dispatch documents are ready for the release check.',action:'Confirm the release owner and the receiving handover.',owner:'Dispatch owner'}];
 const shipments=[
 {id:'L01',name:'S01 · Branch A delivery',status:'Needs review',complete:1,detail:'Material is ready; the example dispatch documents need attention.',action:'Confirm the required documents with the dispatch owner before release.',owner:'Warehouse / document owner'},
 {id:'L02',name:'S02 · Site delivery',status:'In transit',complete:4,detail:'The example shipment has been dispatched and receipt confirmation is the next milestone.',action:'Follow delivery status with the transport and receiving contacts.',owner:'Transport / receiving contact'},
 {id:'L03',name:'S03 · Branch B delivery',status:'Delivered',complete:5,detail:'All five milestones are complete in this illustrative record.',action:'Confirm that receipt evidence and any remaining exception are closed or assigned.',owner:'Receiving / follow-up owner'},
 {id:'L04',name:'S04 · Service delivery',status:'Ready to dispatch',complete:3,detail:'Material, documents and transport are confirmed in this example.',action:'Confirm release readiness and communicate the dispatch handover.',owner:'Dispatch owner'},
 {id:'L05',name:'S05 · Project delivery',status:'Needs review',complete:2,detail:'Material and documents are ready; transport confirmation is outstanding.',action:'Validate transport capacity and timing with the responsible contact.',owner:'Transport coordination owner'}];
 const flag=status=>status==='Out of stock'?'critical':status==='Needs review'||status==='Below minimum'||status==='Inactive 180+ days'?'review':status==='In transit'?'progress':status==='Delivered'?'closed':'ready';
 const priority=r=>r.stock===0?0:r.stock<r.min?1:r.days>180&&r.stock>0?2:3;
 const metric=(label,value,unit='')=>({label,value,unit});
 const record=(id,title,status,detail,action,owner,caseUrl)=>({id,title,status,detail,action,owner,caseUrl,flag:flag(status)});
 function view(name,filter='all',selectedId){
  if(!views.includes(name))name='inventory';let options,filterLabel,title,subtitle,metrics,charts,records;
  if(name==='inventory'||name==='planning'){
   options=groupOptions;filterLabel='Material group';if(!options.some(o=>o.value===filter))filter='all';const data=inventory.select(filter),m=inventory.metrics(data);
   if(name==='inventory'){
    title='Inventory health';subtitle='Explore stock position, value and inactive exposure.';
    metrics=[metric('Materials',m.count,'sample records'),metric('Below minimum',m.gaps,'review signals'),metric('Stock value',m.value,'illustrative SAR'),metric('Inactive value',m.aged,'180+ days · SAR')];
    charts=[{kind:'stack',title:'Stock position',unit:'materials',items:inventory.bars(data,'availability').map((r,i)=>({...r,color:[2,1,0][i],selectId:inventory.ordered(data,'availability').find(x=>i===0?x.stock===0:i===1?x.stock>0&&x.stock<x.min:x.stock>=x.min)?.id}))},{kind:'donut',title:'Value concentration',unit:'SAR',items:groups.filter(g=>filter==='all'||g===filter).map((g,i)=>({label:g,value:data.filter(r=>r.group===g).reduce((s,r)=>s+r.stock*r.cost,0),color:i,filter:g}))}];
    records=inventory.ordered(data,'availability').sort((a,b)=>priority(a)-priority(b)||(priority(a)===2?b.stock*b.cost-a.stock*a.cost:0)).map(r=>{const status=inventory.signal(r),gap=Math.max(r.min-r.stock,0),aged=r.days>180&&r.stock>0;return record(r.id,r.name,status,'Stock '+r.stock+' / minimum '+r.min+'. Last movement: '+r.days+' illustrative days ago.',gap?'Validate demand, lead time and open replenishment before addressing the '+gap+'-unit gap.':aged?'Check future need and criticality before proposing transfer, return or disposition.':'Maintain the count and transaction checks; review exceptions as they arise.','Inventory / replenishment owner',aged?'case-study-3.html':'case-study-1.html');});
   }else{
    title='Planning & replenishment';subtitle='Connect demand patterns with the material review queue.';const selectedGroups=filter==='all'?groups:[filter],series=[0,1,2,3,4,5].map(i=>selectedGroups.reduce((sum,g)=>sum+demand[g][i],0)),gaps=inventory.ordered(data,'availability').filter(r=>r.stock<r.min);
    metrics=[metric('Materials',data.length,'sample records'),metric('Stock gaps',gaps.length,'items below minimum'),metric('Shortfall',gaps.reduce((s,r)=>s+r.min-r.stock,0),'illustrative units'),metric('June demand',series[5],'separate demo series')];
    charts=[{kind:'line',title:'Demand pattern',unit:'illustrative units',labels:['Jan','Feb','Mar','Apr','May','Jun'],values:series},{kind:'bars',title:'Replenishment gaps',unit:'units below minimum',items:gaps.map((r,i)=>({label:r.name,value:r.min-r.stock,color:i%3,selectId:r.id}))}];
    records=gaps.map(r=>record(r.id,r.name,r.stock===0?'Out of stock':'Below minimum','The example has '+r.stock+' units against a minimum of '+r.min+'.','Check demand and lead time, validate the requirement and follow the outstanding replenishment action.','Planning / replenishment owner','case-study-2.html'));
   }
  }else if(name==='warehouse'){
   options=[{value:'all',label:'All stages'},...['Receive','Store','Pick','Dispatch'].map(s=>({value:s,label:s}))];filterLabel='Process stage';if(!options.some(o=>o.value===filter))filter='all';const data=tasks.filter(r=>filter==='all'||r.stage===filter),review=data.filter(r=>r.status==='Needs review').length;
   title='Warehouse readiness';subtitle='Check the link between material, records and the next handover.';
   metrics=[metric('Checks',data.length,'illustrative tasks'),metric('Need review',review,'open checks'),metric('Ready',data.length-review,'sample checks'),metric('Stages',new Set(data.map(r=>r.stage)).size,'in this view')];
   charts=[{kind:'flow',title:'Work by process stage',items:['Receive','Store','Pick','Dispatch'].map((s,i)=>({label:s,value:data.filter(r=>r.stage===s).length,color:i%3,filter:s}))},{kind:'stack',title:'Readiness balance',unit:'checks',items:[{label:'Needs review',value:review,color:1,selectId:data.find(r=>r.status==='Needs review')?.id},{label:'Ready',value:data.length-review,color:0,selectId:data.find(r=>r.status==='Ready')?.id}]}];
   records=[...data].sort((a,b)=>(a.status==='Needs review'?0:1)-(b.status==='Needs review'?0:1)).map(r=>record(r.id,r.name,r.status,r.stage+' · '+r.detail,r.action,r.owner,'case-study-4.html'));
  }else{
   const statuses=['Needs review','In transit','Ready to dispatch','Delivered'];options=[{value:'all',label:'All shipments'},...statuses.map(s=>({value:s,label:s}))];filterLabel='Shipment status';if(!options.some(o=>o.value===filter))filter='all';const data=shipments.filter(r=>filter==='all'||r.status===filter);
   title='Logistics visibility';subtitle='Follow readiness, dispatch and the receiving handover.';
   metrics=[metric('Shipments',data.length,'illustrative records'),metric('Readiness review',data.filter(r=>r.status==='Needs review').length,'require attention'),metric('In transit',data.filter(r=>r.status==='In transit').length,'awaiting receipt'),metric('Delivered',data.filter(r=>r.status==='Delivered').length,'closure review')];
   records=[...data].sort((a,b)=>statuses.indexOf(a.status)-statuses.indexOf(b.status)).map(r=>({...record(r.id,r.name,r.status,r.detail,r.action,r.owner,'case-study-5.html'),complete:r.complete}));
   const selected=records.find(r=>r.id===selectedId)||records[0];
   charts=[{kind:'bars',title:'Shipment status',unit:'shipments',items:statuses.map((s,i)=>({label:s,value:data.filter(r=>r.status===s).length,color:i%3,filter:s}))},{kind:'milestones',title:'Selected shipment milestones',selectedName:selected?.title||'No shipment selected',complete:selected?.complete||0,labels:['Ready','Docs','Transport','Dispatch','Receipt']}];
  }
  const selected=records.find(r=>r.id===selectedId)||records[0]||null;
  return {name,filter,filterLabel,options,title,subtitle,metrics,charts,records,selected};
 }
 return {views,view};
});