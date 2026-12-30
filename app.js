'use strict';
const $=id=>document.getElementById(id), STORE='olta.v2.';
const read=(k,d)=>{try{const v=localStorage.getItem(STORE+k);return v===null?d:JSON.parse(v)}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(STORE+k,JSON.stringify(v));return true}catch{toast('Telefon hafızası dolu olabilir.');return false}};
const toast=m=>{const e=$('toast');e.textContent=m;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),3000)};
const fmt=(n,d=1)=>Number.isFinite(Number(n))?Number(n).toFixed(d):'—';
const dirs=['K','KD','D','GD','G','GB','B','KB'],direction=d=>dirs[Math.round((Number(d)||0)/45)%8];
const localTime=t=>{const d=new Date(t);return Number.isNaN(d.getTime())?'—':d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})};
let map=null,marker=null,position=null,forecast=null,marine=null,requestNo=0;
let workerUrl=read('workerUrl',''),workerKey=read('workerKey','');
const species=[
 ['Lüfer','Deniz','İstavrit, zargana, kaşık ve uygun sahte yem.','At-çek veya yemli takım; akıntı ve avcı balık hareketini gözle.'],
 ['Levrek','Deniz','Silikon, minnow, karides veya uygun doğal yem.','Şafak, gün batımı ve köpüklü kıyı hatlarında kontrollü at-çek.'],
 ['Çipura','Deniz','Bölgeye uygun karides, mamun ve midye türü yem.','Dip takımı; kumluk ve taş-kum geçişlerini dene.'],
 ['İstavrit','Deniz','Çapari ve küçük silikonlar.','Sürü derinliğini bul; iğne ve bedenleri hafif tut.'],
 ['Palamut','Deniz','Kaşık, çapari ve uygun sahte yem.','Sürü hareketini takip et; yer ve yöntem yasaklarını kontrol et.'],
 ['Kefal','Deniz / İçsu','Ekmek, hamur veya mevzuata uygun yem.','Hafif şamandıralı takım; suya sessiz yaklaş.'],
 ['Alabalık','İçsu','Yapay sinek ve mevzuata uygun yapay yem.','Akarsuda sessiz ilerle; doğal yem ve takım kısıtlarını kontrol et.'],
 ['Sazan','İçsu','Boili, mısır veya hamur; yerel yasakları kontrol et.','Dip takımı; kapalı dönemleri ve avlak kısıtlarını kontrol et.'],
 ['Turna','İçsu','Büyük silikon, kaşık ve jerkbait.','Ot sınırları ve sazlık kenarlarını tara; iğneyi güvenli çıkar.'],
 ['Sudak','İçsu','Silikon shad ve dikey jig.','Dip yapısını tara; yavaş ve kontrollü sunum yap.']
];
const tackle={
 'Lüfer':'Dengeli spin kamışı, uygun ip/misina, lider ve bölgeye uygun sahte yem.',
 'Levrek':'Hassas uçlu spin takım, lider misina, minnow veya silikon.',
 'Çipura':'Hassas dip takımı, uygun ağırlık ve sağlam küçük iğne.',
 'İstavrit':'Hafif kamış, ince beden ve küçük çapari/silikon.',
 'Palamut':'Daha güçlü spin/tekne takımı, uygun lider ve kaşık/çapari.',
 'Kefal':'Hafif şamandıra takımı, ince beden ve küçük iğne.',
 'Alabalık':'Hafif spin veya fly takımı; içsu yem ve takım kurallarına uy.',
 'Sazan':'Güçlü dip takımı, güvenli kurşun düzeni ve kepçe.',
 'Turna':'Isırma lideri, güçlü takım ve uygun sahte.',
 'Sudak':'Orta-hafif spin takım, jighead ve silikon shad.'
};
function setTab(id){
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));
 document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+id));
 if(id==='map'&&map)setTimeout(()=>map.invalidateSize(),80);
 if(id==='guide')renderSpecies();if(id==='journal')renderJournal();if(id==='spots')renderSpots();
}
function initMap(){
 if(!window.L){$('map-status').textContent='Harita yüklenemedi. İnternet bağlantısını kontrol et.';return}
 map=L.map('map',{zoomControl:false,scrollWheelZoom:true}).setView([39,35],5);
 L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:20,attribution:'© OpenStreetMap contributors © CARTO'}).addTo(map);
 L.control.zoom({position:'topright'}).addTo(map);
 map.on('click',e=>selectPoint(e.latlng.lat,e.latlng.lng));
 const last=read('lastPosition',null);
 if(Array.isArray(last)&&last.length===2){position={lat:last[0],lon:last[1]};map.setView(last,11);putMarker(last[0],last[1]);loadForecast(last[0],last[1])}
}
function putMarker(lat,lon){if(!map)return;const pin=L.divIcon({className:'olta-map-pin',html:'<span></span>',iconSize:[24,24],iconAnchor:[12,12]});if(marker)marker.setLatLng([lat,lon]);else marker=L.marker([lat,lon],{icon:pin,keyboard:true,title:'Seçili avlak noktası'}).addTo(map)}
async function selectPoint(lat,lon){
 if(!Number.isFinite(lat)||!Number.isFinite(lon))return;
 position={lat,lon};write('lastPosition',[lat,lon]);putMarker(lat,lon);
 $('selected-location').textContent=lat.toFixed(4)+', '+lon.toFixed(4);
 await loadForecast(lat,lon);
}
function locate(){
 if(!navigator.geolocation){toast('Tarayıcı konum özelliğini desteklemiyor.');return}
 $('map-status').textContent='Konum izni bekleniyor…';
 navigator.geolocation.getCurrentPosition(p=>{const a=p.coords.latitude,o=p.coords.longitude;if(map)map.setView([a,o],13);selectPoint(a,o)},e=>{$('map-status').textContent=e.code===1?'Konum izni verilmedi. Haritadan nokta seçebilirsin.':'Konum alınamadı. Haritadan nokta seçebilirsin.'},{enableHighAccuracy:true,timeout:15000,maximumAge:300000});
}
async function jsonFetch(url){const r=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'});if(!r.ok)throw new Error('Veri servisi '+r.status+' yanıtı verdi.');return r.json()}
async function loadForecast(lat,lon){
 const id=++requestNo;$('map-status').textContent='Hava ve deniz verileri alınıyor…';$('forecast-updated').textContent='';
 const q='latitude='+encodeURIComponent(lat)+'&longitude='+encodeURIComponent(lon)+'&timezone=auto';
 const w='https://api.open-meteo.com/v1/forecast?'+q+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl&hourly=temperature_2m,precipitation_probability,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl&daily=sunrise,sunset&forecast_days=3';
 const m='https://marine-api.open-meteo.com/v1/marine?'+q+'&current=wave_height,wave_direction,wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction&hourly=wave_height,wave_direction,wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction&forecast_days=3&cell_selection=sea';
 const results=await Promise.allSettled([jsonFetch(w),jsonFetch(m)]);
 if(id!==requestNo)return;
 if(results[0].status==='rejected'){$('map-status').textContent='Hava verisi alınamadı. İnterneti kontrol et.';toast(results[0].reason.message);return}
 forecast=results[0].value;marine=results[1].status==='fulfilled'?results[1].value:{current:{},hourly:{}};
 renderConditions();
 $('map-status').textContent=results[1].status==='fulfilled'?'Hava ve deniz verileri güncellendi.':'Hava verisi geldi; bu noktada deniz modeli verisi bulunamadı.';
 $('forecast-updated').textContent='Sorgu: '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+' • Open-Meteo model tahmini, ölçüm istasyonu değildir.';
}
function renderConditions(){
 const c=forecast?.current||{},m=marine?.current||{};
 const vals=[['Rüzgâr',fmt(c.wind_speed_10m,0)+' km/sa',direction(c.wind_direction_10m)],['Hamle',fmt(c.wind_gusts_10m,0)+' km/sa',''],['Dalga',m.wave_height==null?'Veri yok':fmt(m.wave_height)+' m',direction(m.wave_direction)],['Dalga periyodu',m.wave_period==null?'Veri yok':fmt(m.wave_period)+' sn',''],['Akıntı',m.ocean_current_velocity==null?'Veri yok':fmt(m.ocean_current_velocity)+' km/sa',direction(m.ocean_current_direction)],['Deniz suyu',m.sea_surface_temperature==null?'Veri yok':fmt(m.sea_surface_temperature)+' °C',''],['Basınç',c.pressure_msl==null?'Veri yok':fmt(c.pressure_msl,0)+' hPa',''],['Hava',c.temperature_2m==null?'Veri yok':fmt(c.temperature_2m)+' °C','']];
 $('conditions').replaceChildren(...vals.map(v=>{const e=document.createElement('div');e.className='metric';const a=document.createElement('small'),b=document.createElement('strong'),d=document.createElement('span');a.textContent=v[0];b.textContent=v[1];d.textContent=v[2]?'Yön: '+v[2]:'';e.append(a,b,d);return e}));
 renderHourly();renderSafety();renderTackle();
}
function nearestHour(times){let best=0,dist=Infinity;times.forEach((t,i)=>{const d=Math.abs(new Date(t).getTime()-Date.now());if(d<dist){dist=d;best=i}});return best}
function moonPhase(date){const cycle=29.530588853,epoch=Date.UTC(2000,0,6,18,14),days=(date.getTime()-epoch)/86400000,age=((days%cycle)+cycle)%cycle;if(age<1.85||age>27.68)return 'Yeniay';if(age<5.54)return 'Hilal';if(age<9.23)return 'İlk dördün';if(age<12.92)return 'Şişkin ay';if(age<16.61)return 'Dolunay';if(age<20.30)return 'Küçülen şişkin ay';if(age<23.99)return 'Son dördün';return 'Küçülen hilal'}
function renderHourly(){
 const h=forecast?.hourly,m=marine?.hourly;if(!h?.time)return;
 const host=$('hourly');host.replaceChildren();const start=nearestHour(h.time),end=Math.min(start+24,h.time.length);
 for(let i=start;i<end;i++){const e=document.createElement('div');e.className='hour';const t=document.createElement('small');t.textContent=localTime(h.time[i]);const bar=document.createElement('div');bar.className='windbar';bar.style.height=Math.max(8,Math.min(70,Number(h.wind_speed_10m[i]||0)*2))+'px';const v=document.createElement('b');v.textContent=Math.round(h.wind_speed_10m[i]||0)+' km/sa';const wave=document.createElement('span');wave.textContent=m?.wave_height?.[i]==null?'Dalga —':'Dalga '+fmt(m.wave_height[i])+' m';const rain=document.createElement('span');rain.textContent=h.precipitation_probability?.[i]==null?'Yağış —':'Yağış '+Math.round(h.precipitation_probability[i])+'%';e.append(t,bar,v,wave,rain);host.append(e)}
 const sunrise=forecast.daily?.sunrise?.[0],sunset=forecast.daily?.sunset?.[0],moon=moonPhase(new Date());
 const calmer=[];for(let i=start;i<end;i++){const wind=Number(h.wind_speed_10m?.[i]||0),wave=Number(m?.wave_height?.[i]||0);calmer.push({time:h.time[i],score:wind+wave*10})}calmer.sort((a,b)=>a.score-b.score);
 $('sun-times').textContent='Gün doğumu '+(sunrise?localTime(sunrise):'—')+' • Gün batımı '+(sunset?localTime(sunset):'—')+' • Yaklaşık ay evresi: '+moon+'. Modelde daha sakin saat: '+(calmer[0]?localTime(calmer[0].time):'—')+'. Bu, balık aktivitesi tahmini değildir.';
}
function renderSafety(){
 const c=forecast?.current||{},m=marine?.current||[],alerts=[];
 if(Number(c.wind_gusts_10m)>45)alerts.push('Rüzgâr hamlesi çok kuvvetli görünüyor.');
 else if(Number(c.wind_speed_10m)>30)alerts.push('Rüzgâr belirgin şekilde kuvvetli.');
 if(Number(m.wave_height)>1.5)alerts.push('Modelde dalga yüksekliği artmış görünüyor.');
 $('safety').textContent=alerts.length?'Dikkat: '+alerts.join(' ')+' Kıyı ve mendirekte risk artabilir. Resmî uyarıları kontrol et; denize açılma kararını bu uygulamaya dayandırma.':'Seçili uyarı eşikleri aşılmadı. Bu, koşulların güvenli olduğu anlamına gelmez; resmî uyarıları kontrol et.';
 $('safety').classList.toggle('alert',alerts.length>0);
}
function renderTackle(){const target=$('target-fish').value;$('tackle-text').textContent=(tackle[target]||'Hedef türe uygun takım seç.')+' Yem: '+((species.find(s=>s[0]===target)||[])[2]||'Bölgeye uygun yem seç.')}
function renderSpecies(){
 const q=$('species-search').value.toLocaleLowerCase('tr-TR'),host=$('species-list');host.replaceChildren();
 species.filter(s=>(s[0]+' '+s[1]).toLocaleLowerCase('tr-TR').includes(q)).forEach(s=>{const e=document.createElement('article');e.className='list-card';const h=document.createElement('h3');h.textContent=s[0];const w=document.createElement('small');w.textContent=s[1];const p=document.createElement('p');p.textContent='Yem: '+s[2];const m=document.createElement('p');m.textContent='Yöntem: '+s[3];const warn=document.createElement('p');warn.className='notice';warn.textContent='Av dönemi, asgari boy ve adet sınırları tür/il/su kütlesine göre değişebilir. Resmî çizelgeyi kontrol et.';e.append(h,w,p,m,warn);host.append(e)});
}
function distanceKm(a,b,c,d){const r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,z=Math.sin(x/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)**2;return 6371*2*Math.atan2(Math.sqrt(z),Math.sqrt(1-z))}
function renderSpots(){
 const host=$('spot-list');host.replaceChildren();const spots=read('spots',[]),catches=read('journal',[]);
 if(!spots.length){host.textContent='Henüz kayıtlı mera yok.';return}
 spots.forEach((s,i)=>{const e=document.createElement('article');e.className='list-card';const h=document.createElement('h3');h.textContent=s.name;const p=document.createElement('p');p.textContent=s.note||'Not eklenmemiş.';const nearby=catches.filter(x=>x.lat!=null&&distanceKm(s.lat,s.lon,x.lat,x.lon)<0.5),counts={};nearby.forEach(x=>{counts[x.species]=(counts[x.species]||0)+1});const favourite=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];const stats=document.createElement('p');stats.textContent='Kayıtlı av: '+nearby.length+(favourite?' • En sık: '+favourite[0]:'');const c=document.createElement('small');c.textContent=s.lat.toFixed(4)+', '+s.lon.toFixed(4);const open=document.createElement('button');open.textContent='Haritada aç';open.onclick=()=>{setTab('map');if(map)map.setView([s.lat,s.lon],13);selectPoint(s.lat,s.lon)};const del=document.createElement('button');del.className='secondary';del.textContent='Sil';del.onclick=()=>{const a=read('spots',[]);a.splice(i,1);write('spots',a);renderSpots()};e.append(h,p,stats,c,open,del);host.append(e)});
}
function saveSpot(){
 if(!position){toast('Önce haritadan veya konum düğmesinden nokta seç.');return}
 const a=read('spots',[]);a.unshift({name:$('spot-name').value.trim()||'Adsız mera',note:$('spot-note').value.trim(),lat:position.lat,lon:position.lon,createdAt:new Date().toISOString()});
 if(write('spots',a)){$('spot-name').value='';$('spot-note').value='';renderSpots();toast('Mera kaydedildi.')}
}
function renderJournal(){
 const host=$('journal-list');host.replaceChildren();const entries=read('journal',[]);
 if(!entries.length){host.textContent='Henüz av kaydı yok.';return}
 entries.forEach((x,i)=>{const e=document.createElement('article');e.className='list-card';const h=document.createElement('h3');h.textContent=x.species;const p=document.createElement('p');p.textContent=[x.length&&x.length+' cm',x.weight&&x.weight+' kg',x.count&&x.count+' adet',x.bait&&'Yem: '+x.bait].filter(Boolean).join(' • ')||'Detay girilmedi.';const d=document.createElement('small');d.textContent=new Date(x.date).toLocaleString('tr-TR');const loc=document.createElement('p');loc.textContent=x.spotName?'Mera: '+x.spotName:(x.lat==null?'Konum eklenmedi.':'Konum: '+x.lat.toFixed(4)+', '+x.lon.toFixed(4));e.append(h,p,d,loc);if(x.photo){const img=document.createElement('img');img.src=x.photo;img.alt='Av fotoğrafı';img.className='catch-photo';e.append(img)}const del=document.createElement('button');del.className='secondary';del.textContent='Kaydı sil';del.onclick=()=>{const a=read('journal',[]);a.splice(i,1);write('journal',a);renderJournal()};e.append(del);host.append(e)});
}
function resizeImage(file,maxSide=720){return new Promise((resolve,reject)=>{if(!file.type.startsWith('image/'))return reject(Error('Dosya fotoğraf değil.'));const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);const k=Math.min(1,maxSide/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.72))};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Fotoğraf okunamadı.'))};img.src=url})}
async function addCatch(){
 const name=$('catch-species').value.trim();if(!name){toast('Balık türünü yaz.');return}
 const entry={species:name,length:$('catch-length').value,weight:$('catch-weight').value,count:$('catch-count').value,bait:$('catch-bait').value.trim(),date:new Date().toISOString(),lat:position?.lat??null,lon:position?.lon??null,conditions:forecast?.current?{wind:forecast.current.wind_speed_10m,wave:marine?.current?.wave_height}:null};
 const file=$('catch-photo').files?.[0];if(file){try{entry.photo=await resizeImage(file)}catch(e){toast(e.message)}}
 const nearest=read('spots',[]).map(s=>({s,d:position?distanceKm(s.lat,s.lon,position.lat,position.lon):Infinity})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<0.5)entry.spotName=nearest.s.name;const a=read('journal',[]);a.unshift(entry);if(write('journal',a)){['catch-species','catch-length','catch-weight','catch-count','catch-bait'].forEach(id=>$(id).value='');$('catch-photo').value='';renderJournal();toast('Av günlüğüne eklendi.')}
}
const checklistItems=['Olta ve yedek takım','Misina, lider ve iğne','Yem / sahte yem','Kepçe ve balık ölçüm cetveli','Kafa lambası ve yedek pil','Can yeleği (tekne/kayalık koşuluna göre)','Telefon şarjı ve su geçirmez kılıf','İlk yardım ve içme suyu','Avlak ve mevzuat kuralları kontrol edildi'];
function renderChecklist(){const host=$('checklist');host.replaceChildren();const saved=read('checklist',{});checklistItems.forEach((item,i)=>{const l=document.createElement('label');l.className='check-row';const c=document.createElement('input');c.type='checkbox';c.checked=!!saved[i];c.onchange=()=>{const a=read('checklist',{});a[i]=c.checked;write('checklist',a)};const s=document.createElement('span');s.textContent=item;l.append(c,s);host.append(l)})}
function exportData(){const data={version:2,exportedAt:new Date().toISOString(),spots:read('spots',[]),journal:read('journal',[]),checklist:read('checklist',{}),lastPosition:read('lastPosition',null)};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='olta-yedek-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url)}
function importData(file){if(!file)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.version!==2)throw Error('Yedek sürümü tanınmıyor.');['spots','journal','checklist','lastPosition'].forEach(k=>{if(d[k]!==undefined)write(k,d[k])});renderSpots();renderJournal();renderChecklist();toast('Yedek geri yüklendi.')}catch(e){toast('Yedek açılamadı: '+e.message)}};r.readAsText(file)}
function saveWorkerSettings(){workerUrl=$('worker-url').value.trim().replace(/\/+$/,'');workerKey=$('worker-key').value.trim();if(workerUrl&&!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(workerUrl)){toast('Worker adresi https:// ile başlamalı.');return}write('workerUrl',workerUrl);write('workerKey',workerKey);toast('Yapay zekâ ayarları kaydedildi.')}
async function askUsta(text,image){
 if(!workerUrl){toast('Önce Hazırlık bölümüne Worker adresini gir.');return}
 const box=document.createElement('article');box.className='chat-bubble';box.textContent='Usta yanıt hazırlıyor…';$('chat-messages').append(box);
 try{const r=await fetch(workerUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:workerKey,text,image,now:forecast?.current?JSON.stringify(forecast.current):'Anlık veri yok'})});if(!r.ok)throw Error(r.status===403?'Erişim kodu hatalı.':'Sunucu '+r.status+' yanıtı verdi.');const d=await r.json();box.textContent=d.answer||'Yanıt alınamadı.'}catch(e){box.textContent='Bağlantı kurulamadı: '+e.message}
}
function sendQuestion(){const t=$('question').value.trim();if(!t)return;const b=document.createElement('article');b.className='chat-bubble user';b.textContent=t;$('chat-messages').append(b);$('question').value='';askUsta(t,null)}
async function identifyFish(file){if(!file)return;try{const data=await resizeImage(file,900);$('chat-messages').append(Object.assign(document.createElement('p'),{textContent:'Fotoğraf gönderildi. Tür tahmini kesin teşhis değildir.'}));await askUsta('Fotoğraftaki balığı olası türleriyle tanımla. Emin değilsen belirt. Mevzuat boyu veya yasağı uydurma; resmî çizelgeyi kontrol etmem gerektiğini söyle.',data.split(',')[1])}catch(e){toast(e.message)}}
function registerSW(){if(!('serviceWorker'in navigator))return;navigator.serviceWorker.register('./sw.js').then(()=>$('offline-status').textContent='Temel ekran ve kayıtlar çevrimdışı kullanılabilir. Canlı veri ve harita karoları internet ister.').catch(()=>$('offline-status').textContent='Çevrimdışı önbellek kurulamadı.')}
function init(){
 initMap();$('target-fish').replaceChildren(...species.map(s=>{const o=document.createElement('option');o.value=s[0];o.textContent=s[0];return o}));renderTackle();renderSpecies();renderJournal();renderSpots();renderChecklist();
 $('worker-url').value=workerUrl;$('worker-key').value=workerKey;$('install-hint').textContent=(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)?'Olta ana ekranda uygulama olarak açık.':'iPhone: Safari paylaş menüsü → Ana Ekrana Ekle.';
 document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
 $('locate').onclick=locate;$('forecast-refresh').onclick=()=>{if(position)loadForecast(position.lat,position.lon);else toast('Önce haritadan veya konum düğmesinden nokta seç.')};$('save-spot').onclick=saveSpot;$('save-catch').onclick=addCatch;$('target-fish').onchange=renderTackle;$('species-search').oninput=renderSpecies;$('save-worker').onclick=saveWorkerSettings;$('send-question').onclick=sendQuestion;$('identify-photo').onchange=e=>identifyFish(e.target.files[0]);$('export-data').onclick=exportData;$('import-data').onchange=e=>importData(e.target.files[0]);$('spot-refresh').onclick=renderSpots;$('journal-refresh').onclick=renderJournal;registerSW();
}
document.addEventListener('DOMContentLoaded',init);
