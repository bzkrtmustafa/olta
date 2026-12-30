// Cloudflare Worker (ücretsiz plan). Bağlantı: Workers AI, adı AI. Secret: APP_KEY
const ORIGIN='https://SENIN-SITEN.pages.dev';
export default {
 async fetch(req,env){
  const origin=req.headers.get('Origin');
  const headers={
   'Access-Control-Allow-Origin':ORIGIN,
   'Access-Control-Allow-Methods':'POST, OPTIONS',
   'Access-Control-Allow-Headers':'Content-Type',
   'Vary':'Origin'
  };
  const out=(data,status=200)=>Response.json(data,{status,headers});
  if(origin!==ORIGIN)return out({},404);
  // Tarayıcı, JSON POST isteğinden önce CORS preflight OPTIONS gönderir.
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return out({},405);
  let body;
  try{body=await req.json()}catch{return out({error:'Geçersiz JSON'},400)}
  const {key,text,image,now}=body;
  if(!env.APP_KEY||key!==env.APP_KEY)return out({},403);
  const q=String(text||'').slice(0,1000);
  const content=image
   ?[{type:'text',text:q},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+image}}]
   :q;
  try{
   const r=await env.AI.run('@cf/meta/llama-4-scout-17b-16e-instruct',{
    max_tokens:600,
    messages:[
     {role:'system',content:'Türkiye kıyılarında olta balıkçılığı ustasısın. Kısa, Türkçe yanıt ver. Emin olmadığını söyle; yasal boy ve yasaklarda güncel tebliği doğrulat. Anlık koşullar: '+String(now||'').slice(0,300)},
     {role:'user',content}
    ]
   });
   return out({answer:r.response});
  }catch{return out({error:'Yapay zekâ servisi şu anda yanıt veremiyor.'},502)}
 }
};
