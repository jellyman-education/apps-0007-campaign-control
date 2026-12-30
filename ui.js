const M=CampaignModel,$=id=>document.getElementById(id);
let rows=[],filtered=[],source='Sample data',request=0;
const num=n=>n===null?'N/A':n.toLocaleString('en-AU',{maximumFractionDigits:2,minimumFractionDigits:2});
const cash=n=>n===null?'N/A':'$'+num(n), ratio=n=>n===null?'N/A':num(n)+'×',pct=n=>n===null?'N/A':num(n*100)+'%';
function status(s,error=false){$('status').textContent=s;$('status').className=error?'error':''}
function node(tag,text,cls){let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function install(r,name){rows=r;source=name;$('channel').replaceChildren(new Option('All channels',''));[...new Set(rows.map(r=>r.channel))].sort().forEach(ch=>$('channel').add(new Option(ch,ch)));$('start').value='';$('end').value='';render()}
function render(){
 const start=$('start').value,end=$('end').value;let invalid=start&&end&&start>end;filtered=invalid?[]:M.filter(rows,{channel:$('channel').value,start,end});let a=M.aggregate(filtered);
 status(invalid?'Start date must be before or equal to end date.':source+' · '+filtered.length+' of '+rows.length+' records'+(!filtered.length?' · No matching records':''),!!invalid);$('export').disabled=!!invalid;
 $('cards').replaceChildren();for(const [label,val] of [['Spend',cash(a.spend)],['Revenue',cash(a.revenue)],['ROAS',ratio(a.roas)],['CPA',cash(a.cpa)],['Impressions',a.impressions.toLocaleString()],['Clicks',a.clicks.toLocaleString()],['CTR',pct(a.ctr)],['Conversion rate',pct(a.cvr)]]){let card=node('div',undefined,'panel metric');card.append(node('span',label),node('strong',val));$('cards').append(card)}
 let groups=[...new Set(filtered.map(r=>r.channel))].map(ch=>[ch,M.aggregate(filtered.filter(r=>r.channel===ch))]).sort((a,b)=>b[1].revenue-a[1].revenue),max=Math.max(1,...groups.map(g=>g[1].revenue));
 $('bars').replaceChildren();$('summary').replaceChildren();$('records').replaceChildren();$('count').textContent='('+filtered.length+')';
 if(!groups.length)$('bars').append(node('p','No matching records.'));
 function record(parent,values){let tr=node('tr');values.forEach(v=>tr.append(node('td',v)));parent.append(tr)}
 for(const [ch,v] of groups){let wrap=node('div',undefined,'barrow'),label=node('div',undefined,'barlabel'),bar=node('div',undefined,'bar'),fill=node('i');label.append(node('span',ch),node('strong',cash(v.revenue)));fill.style.width=100*v.revenue/max+'%';bar.append(fill);wrap.append(label,bar);$('bars').append(wrap);record($('summary'),[ch,cash(v.spend),ratio(v.roas),cash(v.cpa)])}
 for(const r of filtered)record($('records'),M.HEAD.map(k=>r[k]));
}
$('file').addEventListener('change',async e=>{let f=e.target.files[0];if(!f)return;let id=++request;try{if(f.size>2_000_000)throw Error('Maximum file size is 2 MB');let parsed=M.parse(await f.text());if(id===request)install(parsed,f.name)}catch(err){if(id===request)status('Upload rejected: '+err.message+' — previous data retained.',true)}finally{e.target.value=''}});
$('demo').addEventListener('click',()=>{request++;install(M.parse(SAMPLE_CSV),'Sample data')});
['channel','start','end'].forEach(id=>$(id).addEventListener('change',render));
$('export').addEventListener('click',()=>{let url=URL.createObjectURL(new Blob([M.encode(filtered)],{type:'text/csv;charset=utf-8'}));let a=node('a');a.href=url;a.download='campaign-filtered.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
install(M.parse(SAMPLE_CSV),'Sample data');
