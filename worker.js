// Cloudflare Worker — Workers AI binding adı: AI. Secret: APP_KEY.
// ORIGIN değerini Pages sitenin tam kökeniyle değiştir (sonunda / olmadan).
const ORIGIN='https://SENIN-SITEN.pages.dev';
export default {
 async fetch(req,env){
  const origin=req.headers.get('Origin');
  const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
  const out=(data,status=200)=>Response.json(data,{status,headers});
  if(origin!==ORIGIN)return out({},404);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return out({error:'Method not allowed'},405);
  let body;try{body=await req.json()}catch{return out({error:'Invalid JSON'},400)}
  const {key,text,image,now}=body||{};
  if(!env.APP_KEY||key!==env.APP_KEY)return out({error:'Unauthorized'},403);
  const prompt=String(text||'').slice(0,1200);
  const content=image?[{type:'text',text:prompt},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+String(image).slice(0,1800000)}}]:prompt;
  try{
   const result=await env.AI.run('@cf/meta/llama-4-scout-17b-16e-instruct',{max_tokens:600,messages:[
    {role:'system',content:'Türkiye kıyılarında ve içsularında amatör balıkçılık yardımcısısın. Türkçe, kısa ve anlaşılır yanıt ver. Fotoğraf teşhisi kesin değildir. Mevzuat boyu, adet, dönem veya koordinat bilgisi uydurma; güncel Resmî Gazete ve Bakanlık kaynaklarına yönlendir. Can güvenliği veya seyir garantisi verme. Anlık model verileri: '+String(now||'yok').slice(0,300)},
    {role:'user',content}
   ]});
   return out({answer:result.response||'Yanıt üretilemedi.'});
  }catch{return out({error:'AI service unavailable'},502)}
 }
};
