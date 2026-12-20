// Mode autonome : remplace les services de Claude quand la page est ouverte hors de Claude.
if(!window.claude){
const CLE='atelier_cle',cle=()=>{try{return localStorage.getItem(CLE)||''}catch{return''}};
const base=new Promise((ok,ko)=>{const r=indexedDB.open('atelier-resto',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('photos')};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const op=async(s,m,f)=>{const b=await base;return new Promise((ok,ko)=>{const t=b.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>ko(t.error)})};
const lis=async s=>{const b=await base;return new Promise((ok,ko)=>{const o={},c=b.transaction(s).objectStore(s).openCursor();c.onsuccess=()=>{const x=c.result;if(x){o[x.key]=x.value;x.continue()}else ok(o)};c.onerror=()=>ko(c.error)})};
const urls=new Map,pret=lis('photos').then(o=>{for(const k in o)urls.set(k,URL.createObjectURL(o[k]))}),ecoute=new Map;
const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v,metadata:{fromCache:false}});
const dis=async col=>{await pret;const o=await lis('docs'),L=Object.entries(o).filter(([k])=>k.startsWith(col+'/')).map(([k,v])=>snap(k.slice(col.length+1),v));for(const f of ecoute.get(col)||[])f({docs:L,metadata:{fromCache:false}})};
const db={doc:p=>({get:async()=>snap(p.split('/').pop(),await op('docs','readonly',s=>s.get(p))),set:async v=>{await op('docs','readwrite',s=>s.put(v,p));dis(p.split('/')[0])},delete:async()=>{await op('docs','readwrite',s=>s.delete(p));dis(p.split('/')[0])}}),collection:c=>({onSnapshot:(f,e)=>{ecoute.set(c,[...(ecoute.get(c)||[]),f]);dis(c).catch(x=>e?.(x))}})};
const assets={upload:async b=>{const id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);await op('photos','readwrite',s=>s.put(b,id));urls.set(id,URL.createObjectURL(b));return{id}},delete:async id=>{await op('photos','readwrite',s=>s.delete(id));URL.revokeObjectURL(urls.get(id));urls.delete(id)}};
const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);return{status:'saved'}}};
const b64=b=>new Promise((ok,ko)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=ko;r.readAsDataURL(b)});
const MOD={quick:'claude-haiku-5-5',default:'claude-sonnet-5-5',complex:'claude-opus-5-5'};
const extrait=t=>{const e=[t,t.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1]];for(const[a,b]of[['{','}'],['[',']']]){const i=t.indexOf(a),j=t.lastIndexOf(b);if(i>=0&&j>i)e.push(t.slice(i,j+1))}if(t.indexOf('[')>=0&&(t.indexOf('{')<0||t.indexOf('[')<t.indexOf('{')))e.reverse();for(const x of e)if(x)try{return JSON.parse(x)}catch{}throw{code:'invalid_json',message:'réponse illisible'}};
const sample={limits:async()=>({webSearch:!!cle(),images:{maxCount:4}}),json:async(q,o={})=>{if(!cle())throw{code:'cle_absente'};
 const content=[...(await Promise.all([...(o.images||[])].map(async b=>({type:'image',source:{type:'base64',media_type:b.type||'image/jpeg',data:await b64(b)}})))),{type:'text',text:q}],messages=[{role:'user',content}];let t='';
 for(let n=0;n<6;n++){let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:o.signal,headers:{'content-type':'application/json','x-api-key':cle(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:MOD[o.modelTier]||MOD.default,max_tokens:16000,messages,...(o.webSearch?{tools:[{type:'web_search_20250305',name:'web_search',max_uses:8}]}:{})})})}catch(e){throw{code:o.signal?.aborted?'cancelled':'reseau'}}
  const j=await r.json().catch(()=>({}));if(!r.ok){const m=j.error?.message||'';throw{code:r.status==401||r.status==403?'cle_refusee':/credit|billing/i.test(m)?'credit':r.status==429||r.status==529?'rate_limited':'api',message:m}}
  t+=(j.content||[]).filter(c=>c.type=='text').map(c=>c.text).join('');if(j.stop_reason=='pause_turn'){messages.push({role:'assistant',content:j.content});continue}break}
 return extrait(t)}};
window.atelierLocal={cle,poseCle:v=>{v?localStorage.setItem(CLE,v):localStorage.removeItem(CLE)},photo:id=>urls.get(id)||'',pret};
window.claude={use:async n=>({db,assets,downloads,sample})[n]||null};
}
