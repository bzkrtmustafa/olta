// Cloudflare Worker (ücretsiz plan). Bağlantı: Workers AI, adı AI. Secret: APP_KEY (senin şifren)
const ORIGIN='https://SENIN-SITEN.pages.dev';
export default{async fetch(req,env){
 const h={'Access-Control-Allow-Origin':ORIGIN};
 const out=(d,s=200)=>Response.json(d,{status:s,headers:h});
 if(req.method!='POST'||req.headers.get('Origin')!==ORIGIN)return out({},404);
 const {key,text,image,now}=await req.json();
 if(!env.APP_KEY||key!==env.APP_KEY)return out({},403);
 const q=String(text).slice(0,1000);
 const content=image?[{type:'text',text:q},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+image}}]:q;
 try{
  const r=await env.AI.run('@cf/meta/llama-4-scout-17b-16e-instruct',{max_tokens:600,messages:[
   {role:'system',content:'Türkiye kıyılarında olta balıkçılığı ustasısın. Kısa, Türkçe yanıt ver. Emin olmadığını söyle; yasal boy ve yasaklarda güncel tebliği doğrulat. Anlık koşullar: '+String(now).slice(0,300)},
   {role:'user',content}]});
  return out({answer:r.response});
 }catch{return out({},502)}
}}
