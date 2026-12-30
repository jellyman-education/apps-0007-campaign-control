/* Pure data operations; browser and Node compatible. */
(function(root){
const HEAD=['date','channel','campaign','spend','impressions','clicks','conversions','revenue'];
function csvCells(text){
 text=String(text).replace(/^\uFEFF/,'');let out=[],row=[],field='',quoted=false,closed=false;
 for(let i=0;i<text.length;i++){let c=text[i];
 if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
 if(closed && ![',','\r','\n'].includes(c))throw Error('Unexpected character after quoted field');
 if(c==='"'){if(field||closed)throw Error('Unexpected quote');quoted=true}
 else if(c===','){row.push(field);field='';closed=false}
 else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);out.push(row);row=[];field='';closed=false}
 else field+=c;
 }
 if(quoted)throw Error('Unclosed quoted field');if(field||row.length||closed){row.push(field);out.push(row)}
 return out.filter(r=>r.some(v=>v.trim()!==''));
}
function parse(text){
 let a=csvCells(text);if(!a.length||a[0].join(',')!==HEAD.join(','))throw Error('Expected headers: '+HEAD.join(', '));
 return a.slice(1).map((r,i)=>{let fail=m=>{throw Error('Record '+(i+2)+': '+m)};
 if(r.length!==8)fail('Expected 8 fields');let [date,channel,campaign]=r.map(v=>v.trim());
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)fail('Invalid date');
 if(!channel||!campaign)fail('Missing channel or campaign');
 let n=r.slice(3).map(v=>v.trim()===''?NaN:Number(v));
 if(n.some(v=>!Number.isFinite(v)||v<0)||n.slice(1,4).some(v=>!Number.isInteger(v)))fail('Invalid numeric value');
 let [spend,impressions,clicks,conversions,revenue]=n;
 if(clicks>impressions||conversions>clicks)fail('Counts inconsistent');
 return {date,channel,campaign,spend,impressions,clicks,conversions,revenue};
 });
}
function filter(rows,{channel='',start='',end=''}={}){return rows.filter(r=>(!channel||r.channel===channel)&&(!start||r.date>=start)&&(!end||r.date<=end))}
function aggregate(rows){let t={spend:0,impressions:0,clicks:0,conversions:0,revenue:0};for(const r of rows)for(const k of Object.keys(t))t[k]+=r[k];
 let ratio=(n,d)=>d===0?null:n/d;return {...t,roas:ratio(t.revenue,t.spend),cpa:ratio(t.spend,t.conversions),ctr:ratio(t.clicks,t.impressions),cvr:ratio(t.conversions,t.clicks)}}
function encode(rows){const cell=(v,k)=>{let s=String(v);if(['channel','campaign'].includes(k)&&/^[\t\r\n ]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};return [HEAD.join(','),...rows.map(r=>HEAD.map(k=>cell(r[k],k)).join(','))].join('\n')}
const api={HEAD,parse,filter,aggregate,encode};if(typeof module!=='undefined')module.exports=api;else root.CampaignModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
