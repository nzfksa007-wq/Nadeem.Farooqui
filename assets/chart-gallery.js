'use strict';
(() => {
 const gallery=document.querySelector('[data-chart-gallery]'),model=window.InventoryDemo;
 if(!gallery||!model)return;
 const colors=['#276f78','#d1ab65','#a96549'],fmt=n=>new Intl.NumberFormat('en',{maximumFractionDigits:0}).format(n);
 const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
 const txt=(x,y,value,extra='')=>'<text x="'+x+'" y="'+y+'" '+extra+'>'+esc(value)+'</text>';
 const grid=(max,label='',right=false)=>[0,.5,1].map(v=>{const y=195-v*165;return '<line x1="45" x2="350" y1="'+y+'" y2="'+y+'" class="chart-gridline"/>'+txt(37,y+4,fmt(max*v), 'text-anchor="end" class="axis-label"');}).join('')+(label?txt(45,15,label,'class="axis-label"'):'')+(right?[0,.5,1].map(v=>txt(358,199-v*165,Math.round(v*100)+'%','class="axis-label"')).join(''):'');
 const mark=(tag,attrs,detail)=>'<'+tag+' '+attrs+' tabindex="0" role="button" aria-pressed="false" aria-label="'+esc(detail)+'" data-detail="'+esc(detail)+'"><title>'+esc(detail)+'</title></'+tag+'>';
 function draw(id,title,content,headers,rows){
  document.getElementById('gallery-'+id).innerHTML='<svg viewBox="0 0 410 255" role="group" aria-label="'+esc(title)+'" class="gallery-svg"><title>'+esc(title)+'</title>'+content+'</svg>';
  document.getElementById('gallery-data-'+id).innerHTML='<table><caption class="sr-only">'+esc(title)+' — illustrative data</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const card=document.querySelector('[data-gallery-card="'+id+'"]'),status=card.querySelector('[data-chart-status]');status.textContent='Select a chart mark to explore a value.';
  card.querySelectorAll('[data-detail]').forEach(node=>{const show=()=>{status.textContent=node.dataset.detail;};node.addEventListener('pointerenter',show);node.addEventListener('focus',show);node.addEventListener('click',()=>{card.querySelectorAll('[data-detail]').forEach(n=>n.setAttribute('aria-pressed',String(n===node)));show();});node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();node.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});});
 }
 const groupSelect=document.getElementById('gallery-group');
 const demand={Mechanical:[55,62,58,70,74,81],Electrical:[34,40,38,45,47,52],Consumables:[100,115,110,130,125,145]};
 const movement={Mechanical:[40,25,-18,2,-1],Electrical:[35,20,-14,4,-2],Consumables:[45,20,-16,6,-1]};
 function render(){
  const data=model.select(groupSelect.value),groups=['Mechanical','Electrical','Consumables'].filter(g=>groupSelect.value==='all'||g===groupSelect.value),ageNames=['0–90 days','91–180 days','181+ days'];
  const byAge=r=>r.days<=90?0:r.days<=180?1:2;
  // Stacked columns: units, split by inactivity bands.
  const stacks=groups.map(group=>{const amounts=[0,0,0];data.filter(r=>r.group===group).forEach(r=>amounts[byAge(r)]+=r.stock);return {group,amounts};});
  const stackMax=Math.max(50,Math.ceil(Math.max(...stacks.map(s=>s.amounts.reduce((a,b)=>a+b,0)),0)/50)*50);
  let stackSvg=grid(stackMax,'Units'),stackRows=[];
  stacks.forEach((s,i)=>{const width=groups.length===1?70:52,x=45+(i+.5)*305/groups.length-width/2;let base=0;s.amounts.forEach((amount,j)=>{const height=amount/stackMax*165,y=195-(base+amount)/stackMax*165;stackSvg+=mark('rect','x="'+x+'" y="'+y+'" width="'+width+'" height="'+Math.max(height,.5)+'" fill="'+colors[j]+'"',s.group+', '+ageNames[j]+': '+amount+' stock units');stackRows.push([s.group,ageNames[j],amount]);base+=amount;});stackSvg+=txt(x+width/2,216,s.group,'text-anchor="middle" class="category-label"');});
  ageNames.forEach((label,i)=>{stackSvg+='<rect x="'+(45+i*106)+'" y="237" width="8" height="8" fill="'+colors[i]+'"/>'+txt(58+i*106,244,label,'class="legend-label"');});
  draw('stack','Inventory units by inactivity — illustrative',stackSvg,['Group','Inactivity','Stock units'],stackRows);
  // Donut: value shares, with a full-circle path when a single group is selected.
  const shares=groups.map(group=>({group,value:data.filter(r=>r.group===group).reduce((sum,r)=>sum+r.stock*r.cost,0)})),total=shares.reduce((sum,s)=>sum+s.value,0),circ=2*Math.PI*70;
  let donutSvg='',offset=0;
  shares.forEach((s,i)=>{const length=total?s.value/total*circ:0,detail=s.group+': SAR '+fmt(s.value)+' ('+(total?s.value/total*100:0).toFixed(1)+'%)';donutSvg+=mark('circle','cx="125" cy="119" r="70" fill="none" stroke="'+colors[i]+'" stroke-width="28" stroke-dasharray="'+length+' '+(circ-length)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 125 119)"',detail);offset+=length;donutSvg+='<rect x="240" y="'+(61+i*53)+'" width="9" height="9" fill="'+colors[i]+'"/>'+txt(255,69+i*53,s.group,'class="category-label"')+txt(255,87+i*53,'SAR '+fmt(s.value),'class="axis-label"');});
  donutSvg+=txt(125,115,'SAR','text-anchor="middle" class="donut-unit"')+txt(125,141,fmt(total),'text-anchor="middle" class="donut-total"');
  draw('donut','Inventory value concentration — illustrative',donutSvg,['Group','Value SAR','Share'],shares.map(s=>[s.group,fmt(s.value),(total?s.value/total*100:0).toFixed(1)+'%']));
  // Line: a separate illustrative monthly demand series.
  const months=['Jan','Feb','Mar','Apr','May','Jun'],series=months.map((_,i)=>groups.reduce((sum,g)=>sum+demand[g][i],0)),lineMax=Math.max(50,Math.ceil(Math.max(...series,0)/50)*50),points=series.map((value,i)=>[45+i*61,195-value/lineMax*165]);
  let lineSvg=grid(lineMax,'Demand units')+'<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#276f78" stroke-width="3" stroke-linejoin="round"/>';
  points.forEach(([x,y],i)=>{lineSvg+=mark('circle','cx="'+x+'" cy="'+y+'" r="6" fill="#d1ab65" stroke="#15364b" stroke-width="1.5"',months[i]+': '+series[i]+' illustrative demand units')+txt(x,218,months[i],'text-anchor="middle" class="category-label"');});
  draw('line','January–June demand trend — separate illustrative series',lineSvg,['Month','Demand units'],months.map((m,i)=>[m,series[i]]));
  // Heatmap: counts by age and stock value; zero-stock materials are excluded.
  const heat=Array.from({length:3},()=>[0,0,0]);data.filter(r=>r.stock>0).forEach(r=>{const value=r.stock*r.cost;heat[byAge(r)][value<500?0:value<=2000?1:2]++;});
  const heatMax=Math.max(...heat.flat(),1),values=['Low','Medium','High'];let heatSvg='',heatRows=[];
  values.forEach((v,i)=>heatSvg+=txt(137+i*87,30,v,'text-anchor="middle" class="category-label"'));
  heat.forEach((row,r)=>{heatSvg+=txt(84,70+r*55,ageNames[r],'text-anchor="end" class="axis-label"');row.forEach((count,c)=>{const x=98+c*87,y=42+r*55,light=94-count/heatMax*61,detail=ageNames[r]+', '+values[c].toLowerCase()+' stock value: '+count+' stocked materials';heatSvg+=mark('rect','x="'+x+'" y="'+y+'" width="78" height="46" rx="3" fill="hsl(188 36% '+light+'%)"',detail)+txt(x+39,y+29,count,'text-anchor="middle" class="heat-count" style="fill:'+(light<50?'#ffffff':'#173247')+'"');heatRows.push([ageNames[r],values[c],count]);});});
  heatSvg+=txt(98,225,'Cell value = number of stocked materials','class="axis-label"');
  draw('heat','Inactivity and stock value — illustrative material counts',heatSvg,['Inactivity','Value band','Materials'],heatRows);
  // Waterfall: opening plus five explicitly signed movements reconciles to closing.
  const movements=Array.from({length:5},(_,i)=>groups.reduce((sum,g)=>sum+movement[g][i],0)),closing=movements.reduce((sum,value)=>sum+value,0),labels=['Opening','Receipts','Issues','Returns','Adjust.','Closing'];
  let running=movements[0];const steps=[{start:0,end:running,change:running}];movements.slice(1).forEach(change=>{const start=running;running+=change;steps.push({start,end:running,change});});steps.push({start:0,end:closing,change:closing});
  const waterMax=Math.max(50,Math.ceil(Math.max(...steps.flatMap(s=>[s.start,s.end]),0)/50)*50);let waterSvg=grid(waterMax,'Stock units');
  steps.forEach((s,i)=>{const x=53+i*51,y=195-Math.max(s.start,s.end)/waterMax*165,height=Math.abs(s.end-s.start)/waterMax*165,detail=labels[i]+': '+(i>0&&i<5&&s.change>0?'+':'')+s.change+' units';waterSvg+=mark('rect','x="'+x+'" y="'+y+'" width="33" height="'+Math.max(height,1)+'" fill="'+(i===0||i===5?'#17374d':s.change>=0?'#276f78':'#a96549')+'"',detail)+txt(x+16.5,y-7,(i>0&&i<5&&s.change>0?'+':'')+s.change,'text-anchor="middle" class="axis-label"')+txt(x+16.5,218,labels[i],'text-anchor="middle" class="small-category"');if(i<5){const cy=195-s.end/waterMax*165;waterSvg+='<line x1="'+(x+33)+'" x2="'+(x+51)+'" y1="'+cy+'" y2="'+cy+'" stroke="#9a9d97" stroke-dasharray="3 3"/>';}});
  draw('waterfall','Stock movement bridge — separate illustrative example',waterSvg,['Step','Movement / total units','Running / closing units'],steps.map((s,i)=>[labels[i],(i>0&&i<5&&s.change>0?'+':'')+s.change,s.end]));
  // Pareto: top stocked materials, with cumulative share of all selected stock value.
  const ranked=[...data].filter(r=>r.stock*r.cost>0).sort((a,b)=>b.stock*b.cost-a.stock*a.cost).slice(0,6),paretoMax=Math.max(1000,Math.ceil(Math.max(...ranked.map(r=>r.stock*r.cost),0)/1000)*1000);
  let paretoSvg=grid(paretoMax,'SAR',true),cumulative=0,paretoPoints=[],paretoRows=[];
  ranked.forEach((r,i)=>{const value=r.stock*r.cost,x=45+(i+.5)*305/Math.max(ranked.length,1),height=value/paretoMax*165;cumulative+=value;const percent=total?cumulative/total*100:0;paretoPoints.push([x,195-percent/100*165]);paretoSvg+=mark('rect','x="'+(x-16)+'" y="'+(195-height)+'" width="32" height="'+Math.max(height,1)+'" fill="#276f78"',r.name+': SAR '+fmt(value)+', cumulative '+percent.toFixed(1)+'% of selected stock value')+txt(x,218,r.id,'text-anchor="middle" class="category-label"');paretoRows.push([r.id+' · '+r.name,fmt(value),percent.toFixed(1)+'%']);});
  paretoSvg+='<polyline points="'+paretoPoints.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#a96549" stroke-width="2.5"/>'+paretoPoints.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#a96549"/>').join('')+txt(45,245,'Bars: value  /  Line: cumulative share','class="legend-label"');
  draw('pareto','Material stock value and cumulative share — illustrative',paretoSvg,['Material','Value SAR','Cumulative share of selected value'],paretoRows);
 }
 groupSelect.addEventListener('change',render);render();
})();