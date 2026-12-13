// Cloudflare Pages Function: public read-only API, no caching of checkout prices.
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, max-age=0','Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
export async function onRequestGet({env}){
  const target=String(env.SHEETS_API_URL||'').trim();
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(target))return reply({ok:false,error:'API de Google Sheets no configurada'},503);
  try{
    const r=await fetch(target,{redirect:'follow',cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error('upstream');const data=await r.json();
    if(data.ok!==true||!Array.isArray(data.menu?.categorias)||!data.config)throw Error('invalid data');
    return reply(data);
  }catch(e){return reply({ok:false,error:'Carta temporalmente no disponible'},503);}
}
export function onRequestOptions(){return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}})}
