// Conexión con la base de la familia (Supabase). La clave es la pública: está hecha para ir en la página.
(()=>{
const URL_='https://qorewdygyejbbyuspqon.supabase.co',KEY='sb_publishable_4-MQeEpafNqEbBhJw2l7AQ_uC3vYkBa';
window.FOTOS=URL_+'/storage/v1/object/public/fotos/';
if(!window.supabase)return;
const sb=supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const T={gente:new Map,final:new Map,otros:new Map},oye={},mal={};let lista=false,leyendo=null,otra=false;
const error=e=>{const c=e?.code;return Object.assign(new Error(e?.message||'error'),{code:c==='42501'?'not_granted':c==='53400'?'quota_exceeded':c==='23514'?'invalid_argument':'unavailable'})};
const foto=c=>({docs:[...T[c]].map(([id,d])=>({id,data:()=>JSON.parse(d)})),metadata:{fromCache:false}});
const avisa=c=>oye[c]?.(foto(c));
const lee=()=>{if(leyendo){otra=true;return leyendo}
 return leyendo=(async()=>{const N={gente:new Map,final:new Map,otros:new Map};
  for(let i=0;;i+=1000){const{data,error:e}=await sb.from('casa_docs').select('col,id,data').order('col').order('id').range(i,i+999);if(e)throw error(e);for(const r of data)N[r.col]?.set(r.id,JSON.stringify(r.data));if(data.length<1000)break}
  const primera=!lista;lista=true;
  for(const c in T){const a=T[c],b=N[c],igual=a.size===b.size&&[...b].every(([k,v])=>a.get(k)===v);T[c]=b;if(primera||!igual)avisa(c)}
 })().finally(()=>{leyendo=null;if(otra){otra=false;pide()}})};
let tp;const pide=()=>{clearTimeout(tp);tp=setTimeout(()=>lee().catch(()=>{}),250)};
const arranca=async()=>{for(let k=0;!lista;k++)try{await lee()}catch{await new Promise(z=>setTimeout(z,Math.min(1500*(k+1),8000)))}
 sb.channel('casa').on('postgres_changes',{event:'*',schema:'public',table:'casa_docs'},pide).subscribe(s=>{if(s==='SUBSCRIBED')pide()});
 setInterval(()=>{if(!document.hidden)pide()},25000);addEventListener('online',pide);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pide()})};
const db={collection:c=>({onSnapshot:f=>{oye[c]=f;if(lista)f(foto(c));return()=>{delete oye[c]}},
 doc:id=>({
  set:async d=>{const{error:e}=await sb.from('casa_docs').upsert({col:c,id,data:d},{onConflict:'col,id'});if(e)throw error(e);T[c].set(id,JSON.stringify(d));avisa(c);pide()},
  delete:async()=>{const{error:e}=await sb.from('casa_docs').delete().eq('col',c).eq('id',id);if(e)throw error(e);T[c].delete(id);avisa(c);pide()}})})};
const uid=()=>crypto.randomUUID?.()||([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,x=>(x^crypto.getRandomValues(new Uint8Array(1))[0]&15>>x/4).toString(16));
const assets={upload:async b=>{const id=uid(),{error:e}=await sb.storage.from('fotos').upload(id+'.jpg',b,{contentType:'image/jpeg',cacheControl:'31536000'});if(e)throw Object.assign(new Error(e.message),{code:/size|large/i.test(e.message)?'too_large':/security/i.test(e.message)?'quota_or_state':'unavailable'});return{id}},
 delete:async()=>{}};// las fotos borradas quedan guardadas, por si hay que recuperarlas
window.claude={use:async n=>{if(n==='db'){if(!db.on){db.on=1;setTimeout(arranca)}return db}if(n==='assets')return assets;return{isOwner:async()=>false}}};
})();
