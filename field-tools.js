'use strict';
(()=> {
 const $=id=>document.getElementById(id), KEY='yolta.v1.', OFFICIAL='https://www.resmigazete.gov.tr/eskiler/2024/08/20240811-4.htm', AMEND='https://www.resmigazete.gov.tr/eskiler/2026/09/20260916-5.pdf';
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch{return false}};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const toast=s=>{const t=$('toast');if(t){t.textContent=s;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}};
 const num=(v,d=1)=>Number.isFinite(Number(v))?Number(v).toFixed(d):'—';
 const dist=(a,b,c,d)=>{const r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h))};
 function coords(){const p=read('point',null);return p&&Number.isFinite(+p.lat)&&Number.isFinite(+(p.lon??p.lng))?{lat:+p.lat,lon:+(p.lon??p.lng)}:null}
 function scoreHour(w,m,i){const wind=+(w.wind_speed_10m?.[i]??99),gust=+(w.wind_gusts_10m?.[i]??wind),rain=+(w.precipitation_probability?.[i]??0),wave=+(m.wave_height?.[i]??0.8),period=+(m.wave_period?.[i]??0),current=+(m.ocean_current_velocity?.[i]??0);
  let score=100-Math.max(0,wind-8)*3.1-Math.max(0,gust-15)*1.5-Math.max(0,wave-0.4)*22-rain*.22-Math.max(0,current-2)*2;
  if(wind<2)score-=4;if(period>0&&period<3)score-=5;
  return {score:Math.max(0,Math.min(100,Math.round(score))),wind,gust,rain,wave,period,current,time:w.time?.[i]};
 }
 let lastForecast=null,alarmTimer=null,alarmFired='';
 async function getForecast(){
  const p=coords();if(!p){$('fish-score').textContent='Konum seç';$('good-hours').textContent='Önce haritada veya hava ekranında konum seç.';return null}
  $('fish-score').textContent='…';$('good-hours').textContent='Hava ve deniz tahmini alınıyor…';
  const base='latitude='+p.lat+'&longitude='+p.lon+'&timezone=auto&forecast_days=2';
  const urls=[
   'https://api.open-meteo.com/v1/forecast?'+base+'&hourly=wind_speed_10m,wind_gusts_10m,precipitation_probability',
   'https://marine-api.open-meteo.com/v1/marine?'+base+'&hourly=wave_height,wave_period,ocean_current_velocity&cell_selection=sea'
  ];
  try{
   const [wr,mr]=await Promise.all(urls.map(async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(14000)});if(!r.ok)throw Error('Tahmin servisi HTTP '+r.status);return r.json()}));
   if(!wr.hourly?.time?.length)throw Error('Saatlik hava verisi yok');
   const now=Date.now(), rows=wr.hourly.time.map((t,i)=>({ ...scoreHour(wr.hourly,mr.hourly||{},i),time:t})).filter(x=>Date.parse(x.time)>=now-3600000).slice(0,24);
   lastForecast={rows,p,at:Date.now()};const best=[...rows].sort((a,b)=>b.score-a.score).slice(0,3).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
   const current=rows[0]||{score:0,wind:0,wave:0,rain:0};
   $('fish-score').textContent=current.score+'/100';
   $('fish-score-note').textContent='Şu an · rüzgâr '+num(current.wind)+' km/sa · dalga '+num(current.wave)+' m · yağış olasılığı %'+num(current.rain,0);
   $('good-hours').innerHTML=best.length?best.map(x=>'<div class="field-row"><b>'+new Date(x.time).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+'</b><span>'+x.score+'/100 · rüzgâr '+num(x.wind)+' · dalga '+num(x.wave)+' m</span></div>').join(''):'Uygun saat bulunamadı.';
   $('score-source').textContent='Open-Meteo hava + Marine API · tahmin modeli, garanti değildir. Son güncelleme: '+new Date().toLocaleTimeString('tr-TR');
   renderAnalytics();return lastForecast;
  }catch(e){$('fish-score').textContent='—';$('fish-score-note').textContent=e.message;$('good-hours').textContent='Tahmin alınamadı. Konumu ve internet bağlantısını kontrol et.';return null}
 }
 const protectedSpecies=['Akdeniz foku','Akdeniz mercanı','Alakır alası','Altı yarıklı bozcamgöz','Balina köpek balığı','Batman bantlı çöpçü balığı','Beyaz çalı','Beyaz deniz dalı','Beyaz yüzgeçli köpekbalığı','Büyük beyaz köpekbalığı','Büyük camgöz','Camgöz','Çekiç köpekbalığı','Çivili köpekbalığı','Denizatı','Deniz alası','Deniz çayırları','Deniz kaplumbağaları','Deniz kulağı','Dikburun harharyas','Dikenli keler','Domuz köpekbalığı','İpeksi köpekbalığı','İri gözlü sapan köpekbalığı','Kazikkuyruk','Keler','Kemane','Kırmızı mercan','Kırmızı yıldız','Kum köpekbalığı','Lekeli keler','Leopar sazani','Mahmuzlu camgöz','Mantalar','Mavi köpekbalığı','Maya','Mersin balıkları','Mersin morinası','Minare','Mor deniz dalı','Mühreler','Orfoz','Pina','Sapan köpekbalığı','Sarı deniz dalı','Sivriburun harharyas','Siyah mercan','Ticari deniz süngerleri','Yağ balığı','Yağlı balık','Yılan balığı','Yunus ve Balinalar'];
 const legalRows=[['İstavrit (karagöz)','12 cm','Deniz','2026/26 ile önceki 13 cm limit 12 cm olarak değiştirildi'],['Lagos (Epinephelus aeneus)','50 cm','Deniz','1 Haziran–31 Ağustos av dönemi; 1 adet'],['Lagos (Epinephelus spp.)','Boy limiti belirtilmemiş','Deniz','1 Haziran–31 Ağustos av dönemi; 1 adet'],['Dil','—','Deniz','Av yasağı: 1 Şubat–14 Mart (2026/26 değişikliği)']];
 function renderLegal(){
  const q=($('legal-search').value||'').trim().toLocaleLowerCase('tr-TR');
  const overrides=new Set(legalRows.map(x=>x[0].split(' (')[0].toLocaleLowerCase('tr-TR')));
  const catalog=(window.YOLTA_FISH_RULES||[]).filter(f=>f.size&&!f.protected&&!overrides.has(String(f.name).toLocaleLowerCase('tr-TR'))).map(f=>[f.name,f.size,f.type==='fresh'?'İçsu':'Deniz','YOLTA tür rehberi kaydı; ilgili il/bölge ve son tebliğ çizelgesiyle doğrula'+(f.close?.length?' · Mevsimsel kapalı dönem tanımlı':'')]);
  const rows=[...legalRows,...catalog].filter(x=>x.join(' ').toLocaleLowerCase('tr-TR').includes(q));
  $('legal-list').innerHTML=rows.map(x=>'<div class="field-row legal-row"><b>'+esc(x[0])+'</b><span><strong>'+esc(x[1])+'</strong> · '+esc(x[2])+'<small>'+esc(x[3])+'</small></span></div>').join('')||'Eşleşme yok.';
  $('protected-list').innerHTML=protectedSpecies.filter(x=>!q||x.toLocaleLowerCase('tr-TR').includes(q)).map(x=>'<span class="legal-chip">'+esc(x)+'</span>').join('');
 }
 async function radar(){
  let p=coords();
  if(!p&&navigator.geolocation){
   $('radar-list').textContent='Konum izni bekleniyor…';
   try{const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:12000,maximumAge:300000}));p={lat:pos.coords.latitude,lon:pos.coords.longitude};save('point',p)}catch{}
  }
  if(!p){$('radar-list').textContent='Radar için konum gerekli. Haritada bir noktaya dokun veya konum izni ver.';return}
  $('radar-list').textContent='Yakın çevrede kayıtlı kıyı yapıları aranıyor…';
  try{
   const r=await fetch('/api/radar?lat='+encodeURIComponent(p.lat)+'&lon='+encodeURIComponent(p.lon),{cache:'no-store',signal:AbortSignal.timeout(28000)});
   const data=await r.json().catch(()=>({error:'Sunucudan geçersiz yanıt alındı.'}));if(!r.ok)throw Error(data.error||'Harita servisi HTTP '+r.status);
   const list=(data.elements||[]).map(x=>{const lat=x.lat??x.center?.lat,lon=x.lon??x.center?.lon;if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;const d=dist(p.lat,p.lon,lat,lon);const t=x.tags||{},label=t.name||({pier:'İskele',jetty:'Mahmuz',breakwater:'Dalgakıran',groyne:'Mahmuz',reef:'Resif',rock:'Kayalık',marina:'Marina'}[t.man_made]||({reef:'Resif',rock:'Kayalık',marina:'Marina'}[t.natural||t.leisure])||'Kıyı yapısı');return {lat,lon,d,label}}).filter(Boolean).sort((a,b)=>a.d-b.d).slice(0,12);
   $('radar-list').innerHTML=list.length?list.map(x=>'<div class="field-row"><span><b>'+esc(x.label)+'</b><small>'+num(x.d,2)+' km · OpenStreetMap kaydı</small></span><button type="button" class="secondary" data-radar-lat="'+x.lat+'" data-radar-lon="'+x.lon+'">Haritada aç</button></div>').join(''):'8 km çevresinde kayıtlı kıyı yapısı bulunamadı. Bu, yapı olmadığı anlamına gelmez; harita verisi eksik olabilir.';
  }catch(e){$('radar-list').textContent='Radar verisi alınamadı: '+e.message}
 }
 $('radar-list').addEventListener('click',e=>{const b=e.target.closest('[data-radar-lat]');if(!b)return;const p={lat:+b.dataset.radarLat,lon:+b.dataset.radarLon};save('point',p);if(typeof window.screen==='function')window.screen('map');document.querySelector('[data-screen="map"]')?.click();setTimeout(()=>{if(window.YOLTA_MAP_GOTO)window.YOLTA_MAP_GOTO(p.lat,p.lon)},300)});
 function renderAnalytics(){
  const a=read('catches',[]),weights=a.map(x=>Number(x.weight)).filter(x=>Number.isFinite(x)&&x>0),baits={};
  a.forEach(x=>{const b=(x.bait||'Belirtilmedi').trim();baits[b]=(baits[b]||0)+1});
  const top=Object.entries(baits).sort((x,y)=>y[1]-x[1])[0];
  const avg=a.length?weights.length?weights.reduce((s,x)=>s+x,0)/weights.length:0:0;
  $('analytics-body').innerHTML='<div class="field-stats"><div><b>'+a.length+'</b><small>Toplam kayıt</small></div><div><b>'+new Set(a.map(x=>String(x.date||'').slice(0,10))).size+'</b><small>Av günü</small></div><div><b>'+num(avg,2)+' kg</b><small>Ortalama ağırlık</small></div><div><b>'+ (weights.length?num(Math.max(...weights),2)+' kg':'—')+'</b><small>En ağır balık</small></div></div><p class="sub">En sık kullanılan yem: <b>'+esc(top?top[0]+' ('+top[1]+')':'Henüz veri yok')+'</b></p>';
 }
 const combos={
  'Levrek':['2.40–2.70 m ML/M spin kamış','2500–3000 boy makine','PE 0.6–1.0 örgü + 0.26–0.33 mm fluorocarbon','9–14 cm minnow / silikon','Köpüklü kıyı, dere ağzı; yasal alan ve hava kontrolü'],
  'Lüfer':['2.70 m M spin kamış','3000–4000 boy makine','PE 0.8–1.2 + uygun lider','Metal jig / kaşık / minnow','Sürü ve akıntı hattı; kıyı güvenliği'],
  'Çipura':['3.60–4.20 m surf kamış veya uygun LRF','4000–6000 makine','0.18–0.25 mm ana hat','Bölgeye uygun dip takımı','Dip yapısı ve yem; yerel kuralları kontrol et'],
  'İstavrit':['2.00–2.40 m LRF kamış','1000–2500 makine','PE 0.2–0.6','Mikro jig / küçük çapari','Sürü derinliği; güncel 12 cm asgari boy'],
  'Sazan':['3.60 m 2.75–3.5 lb sazan kamışı','5000–10000 makine','0.28–0.35 mm mono veya uygun örgü','Mısır / boili / PVA (yerel kurala uygun)','Dip yapısı; içsu kapalı sezon ve il kararları'],
  'Turna':['1.98–2.40 m H spin kamış','3000–4000 makine','PE 1.0–1.5 + tel lider','Kaşık / jerkbait / silikon','Sazlık kenarı; kapalı sezon ve boy kontrolü'],
  'Sudak':['2.10–2.40 m ML/M kamış','2500–3000 makine','PE 0.6–1.0 + fluorocarbon','8–12 cm silikon / jig','Derin kırımlar; kapalı sezon ve boy kontrolü']
 };
 function tackle(){const species=$('tackle-species').value,water=$('tackle-water').value,style=$('tackle-style').value,items=combos[species]||combos.Levrek;$('tackle-result').innerHTML='<b>'+esc(species)+' · '+esc(water)+' · '+esc(style)+'</b><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><small>Bu başlangıç setidir; hedef balık, avlak, yerel mevzuat ve takımın gerçek atar/çekeri ile uyarlamalısın.</small>';save('tackleLast',{species,water,style,items})}
 async function identify(){
  const file=$('fish-photo-identify').files?.[0];if(!file)return toast('Önce balık fotoğrafı seç.');
  if(!file.type.startsWith('image/'))return toast('Görsel dosyası seçmelisin.');
  $('identify-result').textContent='Fotoğraf küçültülüyor ve analiz ediliyor…';$('identify-button').disabled=true;
  try{
   const imageUrl=URL.createObjectURL(file),img=new Image();
   try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Fotoğraf açılamadı.'));img.src=imageUrl})}
   finally{URL.revokeObjectURL(imageUrl)}
   const scale=Math.min(1,1024/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round((img.naturalWidth||img.width)*scale));canvas.height=Math.max(1,Math.round((img.naturalHeight||img.height)*scale));
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Tarayıcı fotoğraf işleme alanı oluşturamadı.');ctx.drawImage(img,0,0,canvas.width,canvas.height);
   let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.65));if(!blob)throw Error('Fotoğraf işlenemedi.');
   if(blob.size>700000)blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.42));
   if(!blob||blob.size>700000)throw Error('Fotoğraf çok büyük. Daha küçük bir fotoğraf seç.');
   const base64=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(String(fr.result).split(',')[1]);fr.onerror=reject;fr.readAsDataURL(blob)});
   const response=await fetch((window.YOLTA_API_BASE_URL||location.origin)+'/api/identify-fish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mimeType:'image/jpeg',image:base64}),signal:AbortSignal.timeout(30000)});
   const d=await response.json().catch(()=>({error:'Sunucudan geçersiz yanıt alındı.'}));if(!response.ok)throw Error(d.error||'Tanıma servisi kullanılamıyor.');
   $('identify-result').innerHTML='<h3>'+esc(d.commonName)+' <small>('+esc(d.scientificName)+')</small></h3><p><b>Güven:</b> %'+d.confidence+'</p><p>'+esc(d.visualEvidence)+'</p><p><b>Benzer türler:</b> '+esc((d.lookalikes||[]).join(', ')||'—')+'</p><p class="sub">'+esc(d.caution)+'</p><p class="sub">Bu bir yapay zekâ tahminidir; tür ve yasal durum için uzman/ resmî kaynakla doğrula.</p>';
  }catch(e){$('identify-result').textContent='Tanıma başarısız: '+e.message}finally{$('identify-button').disabled=false}
 }
 async function enableAlarm(){
  if(!('Notification'in window))return toast('Bu tarayıcı bildirimleri desteklemiyor.');
  let permission=Notification.permission;if(permission==='default')permission=await Notification.requestPermission();
  if(permission!=='granted')return toast('Bildirim izni verilmedi.');
  const time=$('alarm-time').value||'06:00',threshold=Number($('alarm-threshold').value)||70;
  if(!save('smartAlarm',{time,threshold,enabled:true}))return toast('Alarm cihazda saklanamadı.');
  startAlarm();toast('Akıllı alarm kuruldu. Uygulama açıkken iyi saatleri kontrol eder.');
 }
 function startAlarm(){
  clearInterval(alarmTimer);const cfg=read('smartAlarm',null);if(!cfg?.enabled)return;
  alarmTimer=setInterval(async()=>{
   const now=new Date(),key=now.toISOString().slice(0,10)+' '+cfg.time;
   if(now.toTimeString().slice(0,5)!==cfg.time||alarmFired===key)return;
   const f=lastForecast||await getForecast();const row=f?.rows?.find(x=>Math.abs(Date.parse(x.time)-now.getTime())<3600000);
   if(row&&row.score>=cfg.threshold){alarmFired=key;const reg=await navigator.serviceWorker?.ready.catch(()=>null);if(reg?.showNotification)reg.showNotification('YOLTA · Av saati geldi',{body:'Av yapılabilirlik skoru '+row.score+'/100. Rüzgâr '+num(row.wind)+' km/sa, dalga '+num(row.wave)+' m.',icon:'./icons/icon-192.png',tag:'yolta-smart-fishing'});else if(Notification.permission==='granted')new Notification('YOLTA · Av saati geldi',{body:'Skor '+row.score+'/100'});}
  },30000);
 }
 $('score-refresh').addEventListener('click',getForecast);$('radar-refresh').addEventListener('click',radar);$('legal-search').addEventListener('input',renderLegal);$('identify-button').addEventListener('click',identify);$('tackle-build').addEventListener('click',tackle);$('alarm-enable').addEventListener('click',enableAlarm);$('alarm-disable').addEventListener('click',()=>{save('smartAlarm',{enabled:false});clearInterval(alarmTimer);toast('Akıllı alarm kapatıldı.')});
 document.querySelectorAll('[data-go="hub"]').forEach(b=>b.addEventListener('click',()=>{renderLegal();renderAnalytics();getForecast();radar()}));
 window.addEventListener('yolta:screen',e=>{const id=e.detail;if(id==='score')getForecast();if(id==='legal')renderLegal();if(id==='radar')radar();if(id==='analytics')renderAnalytics()});
 window.addEventListener('yolta:catches-updated',renderAnalytics);
 window.addEventListener('storage',e=>{if(e.key===KEY+'point'){getForecast();radar()}});
 renderLegal();renderAnalytics();if(read('smartAlarm',null)?.enabled)startAlarm();
})();
