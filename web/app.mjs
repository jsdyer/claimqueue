import {make,el,select,start,failed,exportCSV,fmt} from './common.mjs';
import {period,prev,percent,compare} from './model.mjs';
const month=k=>new Date(k+'-01T00:00:00Z').toLocaleDateString('en-CA',{month:'short',year:'numeric',timeZone:'UTC'});
const labels=['Accepted','Rejected','Abandoned','Withdrawn and other'];
start((data,last,link,params,edition)=>{
 const {months,years}=data,keys=Object.keys(months).sort(),order=keys.slice().reverse(),ys=Object.keys(years).sort().reverse();
 const val=k=>el(k).value;
 const sync=()=>link(Object.fromEntries(['month','basis','period','country'].map(k=>[k,val(k)])));
 select('month',order.map(k=>[k,month(k)]),params.get('month'));el('basis').value=params.get('basis')==='ytd'?'ytd':'month';
 select('period',ys.map(y=>[y,y+' through '+month(years[y].end.slice(0,7))]),params.get('period'));
 el('source1').href=data.source;
 function draw(){
  const k=val('month'),year=val('basis')==='ytd',v=period(months,k,year),base=period(months,prev(k),year);
  const delta=v[1]==null||v[0]==null?null:v[1]-v[0];
  el('summary').textContent=(year?'January through ':'')+month(k)+' · '+(delta==null?'Incomplete period':delta===0?'Intake matched finalizations':fmt(Math.abs(delta))+(delta>0?' more cases finalized than received':' more cases received than finalized'));
  el('numbers').replaceChildren(...['Received','Finalized','Pending at end'].map((l,i)=>{const b=make('div');b.append(make('span',l,'eyebrow'),make('b',fmt(v[i]),'big'),make('small',compare(v[i],base[i])+(base[i]?' vs '+prev(k).slice(0,4):'')));return b}));
  const end=Math.min(keys.length,Math.max(25,keys.indexOf(k)+1)),view=keys.slice(Math.max(0,end-25),end),peak=Math.max(1,...view.flatMap(x=>months[x].slice(0,2)));
  const chart=el('chart');chart.replaceChildren();el('begin').textContent=month(view[0]);el('finish').textContent=month(view.at(-1));el('peak').textContent='Top '+fmt(peak);
  for(const x of view){const r=months[x],b=make('button');b.setAttribute('aria-pressed',x===k);b.title=month(x)+' · '+fmt(r[0])+' received, '+fmt(r[1])+' finalized';b.setAttribute('aria-label',b.title);
   for(const v of r.slice(0,2)){const i=make('i');i.style.height=(v||0)/peak*98+'%';b.append(i)}
   b.onclick=()=>{el('month').value=x;draw();chart.querySelector('[aria-pressed=true]').focus({preventScroll:true})};chart.append(b)}
  el('caption').textContent='Pending at the end of '+month(k)+' · '+fmt(v[2])+(base[2]!=null?' compared with '+fmt(base[2])+' in '+month(prev(k))+'.':' cases. The earlier month is outside this edition.')+' Finalizations include withdrawals and other outcomes.';sync()
 }
 function countries(c){
  const names=Object.keys(years[val('period')].rows).sort().filter(n=>n!=='Total');
  select('country',[['Total','All countries'],...names.map(n=>[n,n])],c);detail()
 }
 function detail(){
  const report=years[val('period')],row=report.rows[val('country')],out=el('outcome');
  out.replaceChildren(make('h3',fmt(row[5])+' finalized · '+fmt(row[0])+' referred · '+fmt(row[6])+' pending'));
  labels.forEach((label,i)=>{
   const n=row[i+1],v=percent(n,row[5]),bar=make('div',null,'band'),track=make('div'),fill=make('i');fill.style.width=(v??0)+'%';track.append(fill);
   bar.append(make('span',label),track,make('b',fmt(n)+(v!=null?' · '+v.toFixed(1)+'%':'')));out.append(bar)
  });
  el('note').textContent='January 1 through '+report.end+' · Shares of all finalizations. Dashes indicate unavailable or suppressed cells. The monthly table covers additional proceedings.';el('source2').href=report.url;sync()
 }
 el('month').onchange=el('basis').onchange=draw;el('period').onchange=()=>countries(val('country'));el('country').onchange=detail;
 el('rows').replaceChildren(...order.map(k=>{const tr=make('tr');tr.append(make('th',month(k)),...months[k].map(n=>make('td',fmt(n))));return tr}));
 const revised=last?keys.filter(k=>last.months[k]&&String(last.months[k])!==String(months[k])):[];
 el('changes').textContent=last?(revised.length?'Changed monthly values since the previous capture for '+revised.join(', '):'No previously observed monthly values changed.'):'First capture. Future editions retain earlier figures.';
 el('csv').onclick=()=>exportCSV('refugee-claims-'+edition.edition,[['Month','Intake','Finalizations','Pending','Source'],...keys.map(k=>[k,...months[k],data.source])]);
 el('countries').onclick=()=>{let y=years[val('period')];exportCSV('outcomes-'+y.end,[['Through','Country of alleged persecution','Referred',...labels,'Finalized','Pending','Source'],...Object.entries(y.rows).map(([k,v])=>[y.end,k,...v,y.url])])};
 draw();countries(params.get('country'))
}).catch(failed)
