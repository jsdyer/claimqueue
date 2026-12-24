export function period(months,key,ytd){
 const year=key.slice(0,4),rows=ytd?Array.from({length:+key.slice(5)},(_,i)=>months[year+'-'+String(i+1).padStart(2,'0')]):[months[key]];
 const sum=i=>rows.every(r=>r?.[i]!=null)?rows.reduce((s,v)=>s+v[i],0):null;
 return [sum(0),sum(1),months[key]?.[2]??null]
}
export function prev(k){return (+k.slice(0,4)-1)+k.slice(4)}
export function percent(v,base){return v==null||!base?null:100*v/base}
export function compare(a,b){if(a==null||b==null||!b)return 'No comparable figure';return (a>b?'+':'')+(100*(a-b)/b).toFixed(1)+'%'}
