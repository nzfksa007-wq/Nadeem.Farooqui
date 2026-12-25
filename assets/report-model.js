'use strict';
(function(root){
 const rows=[
 ['M01','Bearing kit','Mechanical',4,10,220,25],['M02','Drive belt','Mechanical',0,8,90,50],['M03','Guide roller','Mechanical',24,12,65,15],['M04','Coupling set','Mechanical',16,6,180,240],['M05','Seal pack','Mechanical',8,8,45,110],['M06','Bracket set','Mechanical',35,10,75,365],
 ['E01','Contactor','Electrical',3,6,340,40],['E02','Relay module','Electrical',20,8,120,30],['E03','Sensor unit','Electrical',0,5,210,90],['E04','Control board','Electrical',7,3,950,280],['E05','Terminal block','Electrical',60,20,25,12],['E06','Power supply','Electrical',12,4,480,190],
 ['C01','Fastener pack','Consumables',80,30,18,20],['C02','Cable ties','Consumables',10,25,12,15],['C03','Label roll','Consumables',6,6,55,70],['C04','Protective sleeve','Consumables',40,15,16,95],['C05','Lubricant cartridge','Consumables',18,8,40,220],['C06','Cleaning kit','Consumables',0,4,65,150]
 ].map(([id,name,group,stock,min,cost,days])=>({id,name,group,stock,min,cost,days}));
 const signal=r=>r.stock===0?'Out of stock':r.stock<r.min?'Below minimum':r.days>180?'Inactive 180+ days':'Within minimum';
 const select=group=>rows.filter(r=>group==='all'||r.group===group);
 const metrics=data=>({count:data.length,gaps:data.filter(r=>r.stock<r.min).length,value:data.reduce((sum,r)=>sum+r.stock*r.cost,0),aged:data.filter(r=>r.days>180).reduce((sum,r)=>sum+r.stock*r.cost,0)});
 const bars=(data,view)=>view==='value'?['Mechanical','Electrical','Consumables'].map(label=>({label,value:data.filter(r=>r.group===label).reduce((s,r)=>s+r.stock*r.cost,0)})):view==='age'?[{label:'0–90 days',value:data.filter(r=>r.days<=90&&r.stock>0).length},{label:'91–180 days',value:data.filter(r=>r.days>90&&r.days<=180&&r.stock>0).length},{label:'181+ days',value:data.filter(r=>r.days>180&&r.stock>0).length}]:[{label:'Out of stock',value:data.filter(r=>r.stock===0).length},{label:'Below minimum',value:data.filter(r=>r.stock>0&&r.stock<r.min).length},{label:'At / above minimum',value:data.filter(r=>r.stock>=r.min).length}];
 const ordered=(data,view)=>[...data].sort(view==='value'?(a,b)=>b.stock*b.cost-a.stock*a.cost:view==='age'?(a,b)=>b.days-a.days:(a,b)=>(a.stock===0?0:a.stock<a.min?1:2)-(b.stock===0?0:b.stock<b.min?1:2)||a.stock/a.min-b.stock/b.min);
 const api={rows,signal,select,metrics,bars,ordered};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.InventoryDemo=api;
})(typeof window!=='undefined'?window:this);