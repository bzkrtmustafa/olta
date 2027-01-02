'use strict';const $=id=>document.getElementById(id),K='yolta.v1.';const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(K+k))??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v));return true}catch{toast('Cihaz hafızası dolu.');return false}};function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2400)}let point=read('point',null),forecast=null,marine=null,map=null,pin=null,seq=0,leafletLoading=null,tileLayer=null,tileFallbackUsed=false,mapMode='standard',imageryLayer=null,labelsLayer=null,standardLayer=null;const tips={levrek:'Levrek için minnow ve silikon sahteler; köpüklü kıyı hatları ve dere ağızları denenebilir.',lüfer:'Lüferde kaşık, minnow ve zargana benzeri sahteler yaygın tercihlerdir. Sürü hareketini takip et.',çipura:'Çipura için bölgeye uygun dip takımı, karides veya mamun değerlendirilebilir.',istavrit:'Küçük çapari veya mikro silikon kullan; sürünün derinliğini bul.',sazan:'Mısır, boili ve hamur denenebilir. İçsu yasaklarını kontrol et.',palamut:'Uygun kaşık, çapari ve hızlı sarımlı sahteler denenebilir.'};const fishCatalog=[
{type:'fresh',name:'Sazan',latin:'Cyprinus carpio',wiki:'Sazan',size:'40 cm',bag:'5 adet',adult:'35–60 cm',spawn:'Mayıs–Temmuz',food:'Dip omurgasızları, bitkiler, mısır ve hamur',bait:'Mısır, hamur, boili',habitat:'Göl, baraj ve yavaş akan nehir',regional:true},
{type:'fresh',name:'Turna',latin:'Esox lucius',wiki:'Turna balığı',size:'40 cm',bag:'5 adet',adult:'50–100 cm',spawn:'Şubat–Nisan',food:'Küçük balıklar',bait:'Kaşık, jerkbait, silikon',habitat:'Bitkili göl kıyıları ve yavaş sular',close:[['12-15','03-31']]},
{type:'fresh',name:'Sudak',latin:'Sander lucioperca',wiki:'Sudak',size:'26 cm',bag:'10 adet',adult:'40–70 cm',spawn:'Mart–Mayıs',food:'Küçük balıklar',bait:'Silikon, jig, minnow',habitat:'Derin göl ve barajlar',close:[['03-15','04-30']]},
{type:'fresh',name:'Tatlısu levreği',latin:'Perca fluviatilis',wiki:'Tatlı su levreği',size:'18 cm',bag:'5 kg toplam içsu limiti',adult:'15–35 cm',spawn:'Mart–Mayıs',food:'Küçük balıklar, larvalar ve böcekler',bait:'Mikro silikon, küçük kaşık',habitat:'Göl, baraj ve yavaş nehir',close:[['03-15','04-30']]},
{type:'fresh',name:'Tatlısu kefali',latin:'Squalius cephalus',wiki:'Tatlısu kefali',size:'20 cm',bag:'5 kg toplam içsu limiti',adult:'25–40 cm',spawn:'Mayıs–Haziran',food:'Böcek, bitki, küçük omurgasız',bait:'Ekmek, mısır, solucan, küçük minnow',habitat:'Akarsu, dere, göl ve baraj',regional:true},
{type:'fresh',name:'Yayın',latin:'Silurus glanis',wiki:'Yayın balığı',size:'90 cm',bag:'1 adet',adult:'80–150 cm',spawn:'Mayıs–Temmuz',food:'Balık ve su omurgasızları',bait:'Yasal doğal yem ve dip takımı',habitat:'Derin çukurlar, büyük nehirler ve barajlar',regional:true},
{type:'fresh',name:'Doğal alabalık',latin:'Salmo trutta',wiki:'Kahverengi alabalık',size:'25 cm',bag:'3 adet',adult:'20–40 cm',spawn:'Ekim–Ocak',food:'Böcekler, larvalar ve küçük balıklar',bait:'Yapay sinek ve küçük kaşık; akarsuda doğal yem yasak',habitat:'Soğuk, oksijenli akarsular',close:[['10-01','02-29']]},
{type:'fresh',name:'Gökkuşağı alabalığı',latin:'Oncorhynchus mykiss',wiki:'Gökkuşağı alabalığı',size:'Asgari boy yok',bag:'10 adet',adult:'30–50 cm',spawn:'Doğal ortamda ilkbahar; stoklarda değişken',food:'Böcek, larva ve küçük balık',bait:'Sinek, küçük kaşık, silikon',habitat:'Soğuk akarsu ve stoklanmış gölet',forest:true},
{type:'fresh',name:'Kadife',latin:'Tinca tinca',wiki:'Kadife balığı',size:'26 cm',bag:'10 adet',adult:'25–45 cm',spawn:'Mayıs–Temmuz',food:'Dip larvaları, küçük kabuklular ve bitkiler',bait:'Solucan, larva, bitkisel yem',habitat:'Sazlık ve çamurlu tabanlı göller',regional:true},
{type:'fresh',name:'İnci kefali',latin:'Alburnus tarichi',wiki:'İnci kefali',size:'18 cm',bag:'5 kg toplam içsu limiti',adult:'15–25 cm',spawn:'Mayıs–Temmuz',food:'Plankton, böcek ve küçük omurgasızlar',bait:'Türün avına ilişkin yerel kuralı kontrol et',habitat:'Van Gölü havzası ve bağlı akarsular',regional:true},
{type:'fresh',name:'Siraz',latin:'Capoeta tinca',wiki:'Capoeta tinca',size:'20 cm',bag:'5 kg toplam içsu limiti',adult:'20–35 cm',spawn:'Nisan–Haziran',food:'Alg, bitki ve dip canlıları',bait:'Hafif dip takımı',habitat:'Taşlı tabanlı akarsu ve göller',regional:true},
{type:'fresh',name:'Karabalık',latin:'Capoeta trutta',wiki:'Capoeta trutta',size:'22 cm',bag:'10 adet',adult:'25–40 cm',spawn:'Nisan–Haziran',food:'Alg ve dip omurgasızları',bait:'Hafif dip oltası',habitat:'Güneydoğu ve Doğu Anadolu akarsuları'},
{type:'fresh',name:'Fırat turnası',latin:'Luciobarbus esocinus',wiki:'Luciobarbus esocinus',size:'50 cm',bag:'1 adet',adult:'60–100 cm',spawn:'Mart–Mayıs',food:'Balık ve büyük su omurgasızları',bait:'Güçlü dip takımı',habitat:'Fırat-Dicle havzası'},
{type:'fresh',name:'Şabut',latin:'Arabibarbus grypus',wiki:'Şabut balığı',size:'45 cm',bag:'1 adet',adult:'50–90 cm',spawn:'Nisan–Haziran',food:'Böcek larvaları, küçük balıklar ve dip canlıları',bait:'Dip oltası',habitat:'Fırat-Dicle havzası'},
{type:'fresh',name:'Güneş levreği',latin:'Lepomis gibbosus',wiki:'Güneş levreği',size:'Boy limiti yok',bag:'Limit yok',adult:'10–25 cm',spawn:'Mayıs–Temmuz',food:'Böcek larvaları, küçük kabuklular ve balık yumurtaları',bait:'Ekolojik zararlı tür; canlı yem olarak kullanma ve başka suya taşıma',habitat:'Göl ve göletler',harmful:true},
{type:'fresh',name:'Tilapya azmanı',latin:'Tilapia',wiki:'Tilapia',size:'Boy limiti yok',bag:'Limit yok',adult:'20–40 cm',spawn:'Türe ve suya göre değişir',food:'Alg, plankton ve küçük omurgasızlar',bait:'Ekolojik zararlı tür; canlı yem olarak kullanma ve başka suya taşıma',habitat:'Sıcak içsular',harmful:true},
{type:'fresh',name:'Havuz balığı',latin:'Carassius spp.',wiki:'Havuz balığı',size:'Boy limiti yok',bag:'Limit yok',adult:'15–35 cm',spawn:'İlkbahar–yaz',food:'Bitki, plankton ve dip canlıları',bait:'Ekolojik zararlı tür; başka suya taşıma',habitat:'Göl, gölet ve durgun sular',harmful:true},
{type:'fresh',name:'Gambusia',latin:'Gambusia holbrooki',wiki:'Gambusia holbrooki',size:'Boy limiti yok',bag:'Limit yok',adult:'3–7 cm',spawn:'İlkbahar–yaz',food:'Küçük omurgasızlar ve larvalar',bait:'Ekolojik zararlı tür; başka suya taşıma',habitat:'Sığ ve sıcak içsular',harmful:true},
{type:'fresh',name:'Çizgili sazan (çakıl balığı)',latin:'Pseudorasbora parva',wiki:'Pseudorasbora parva',size:'Boy limiti yok',bag:'Limit yok',adult:'5–11 cm',spawn:'İlkbahar–yaz',food:'Böcekler, yumurta ve larvalar',bait:'Ekolojik zararlı tür; başka suya taşıma',habitat:'Göl, gölet ve akarsular',harmful:true},
{type:'sea',name:'Levrek',latin:'Dicentrarchus labrax',wiki:'Levrek (balık)',size:'25 cm',bag:'5 kg toplam deniz limiti',adult:'40–70 cm',spawn:'Aralık–Mart',food:'Karides, küçük balık ve yengeç',bait:'Minnow, silikon, karides',habitat:'Kıyı, lagün, dere ağızları ve kayalıklar'},
{type:'sea',name:'Lüfer',latin:'Pomatomus saltatrix',wiki:'Lüfer',size:'18 cm',bag:'5 kg toplam deniz limiti',adult:'25–50 cm',spawn:'Mayıs–Ağustos',food:'İstavrit, sardalya ve küçük balıklar',bait:'Zargana, kaşık, minnow',habitat:'Kıyı şeridi, boğazlar ve açık deniz'},
{type:'sea',name:'Çipura',latin:'Sparus aurata',wiki:'Çipura',size:'20 cm',bag:'5 kg toplam deniz limiti',adult:'25–40 cm',spawn:'Ekim–Aralık',food:'Midye, yengeç, karides ve mamun',bait:'Mamun, karides, midye',habitat:'Sığ kıyılar, kumluk ve deniz çayırları'},
{type:'sea',name:'İstavrit',latin:'Trachurus trachurus',wiki:'İstavrit',size:'12 cm',bag:'5 kg toplam deniz limiti',adult:'15–25 cm',spawn:'Nisan–Ağustos',food:'Plankton, küçük kabuklular ve larvalar',bait:'Çapari, küçük silikon',habitat:'Kıyıdan açık denize sürüler halinde'},
{type:'sea',name:'Palamut',latin:'Sarda sarda',wiki:'Palamut',size:'25 cm',bag:'5 kg toplam deniz limiti',adult:'40–65 cm',spawn:'Mayıs–Temmuz',food:'Hamsi, sardalya ve küçük pelajik balıklar',bait:'Kaşık, çapari, minnow',habitat:'Karadeniz, Marmara ve Ege göç yolları',close:[['04-01','08-14']]},
{type:'sea',name:'Barbunya',latin:'Mullus barbatus',wiki:'Barbunya (balık)',size:'12 cm',bag:'5 kg toplam deniz limiti',adult:'15–25 cm',spawn:'Mayıs–Ağustos',food:'Kum içindeki küçük omurgasızlar',bait:'Karides, mamun',habitat:'Kumlu ve çamurlu kıyı tabanları'},
{type:'sea',name:'Kalkan',latin:'Scophthalmus spp.',wiki:'Kalkan balığı',size:'45 cm',bag:'1 adet',adult:'40–70 cm',spawn:'Şubat–Nisan',food:'Küçük balık ve dip canlıları',bait:'Dip takımı',habitat:'Kumlu/çamurlu dip; Karadeniz ve Marmara',close:[['04-15','06-15']]},
{type:'sea',name:'Karagöz',latin:'Diplodus vulgaris',wiki:'Karagöz (balık)',size:'18 cm',bag:'5 kg toplam deniz limiti',adult:'20–30 cm',spawn:'Ekim–Ocak',food:'Midye ve küçük kabuklular',bait:'Mamun, karides, midye',habitat:'Kayalık kıyı ve iskele çevresi'},
{type:'sea',name:'Akya',latin:'Lichia amia',wiki:'Akya balığı',size:'40 cm',bag:'1 adet',adult:'60–100 cm',spawn:'Mayıs–Temmuz',food:'Kefal, zargana ve diğer balıklar',bait:'Büyük minnow, jig',habitat:'Açık kıyılar ve akıntı burunları',close:[['04-15','05-15']]},
{type:'sea',name:'Lagos (Eşkina türleri)',latin:'Epinephelus aeneus',wiki:'Lagos balığı',size:'50 cm',bag:'1 adet',adult:'50–80 cm',spawn:'İlkbahar–yaz',food:'Balık, karides ve yengeç',bait:'Yasal silikon ve dip takımı',habitat:'Kayalık ve resifli Akdeniz kıyıları',close:[['06-01','08-31']]},
{type:'sea',name:'Minekop',latin:'Umbrina cirrosa',wiki:'Minekop',size:'45 cm',bag:'5 kg toplam deniz limiti',adult:'40–70 cm',spawn:'Mayıs–Ağustos',food:'Karides, yengeç ve dip omurgasızları',bait:'Karides, mamun, surf takımı',habitat:'Kumluk kıyılar ve haliç ağızları'},
{type:'sea',name:'Sargos',latin:'Diplodus sargus',wiki:'Sargos',size:'21 cm',bag:'5 kg toplam deniz limiti',adult:'20–35 cm',spawn:'Mart–Mayıs',food:'Midye, yengeç ve deniz solucanı',bait:'Midye, mamun',habitat:'Kayalık kıyı ve deniz çayırları'},
{type:'sea',name:'Sinagrit',latin:'Dentex dentex',wiki:'Sinagrit',size:'35 cm',bag:'5 kg toplam deniz limiti',adult:'40–80 cm',spawn:'Mart–Haziran',food:'Balık, kalamar ve kabuklular',bait:'Jig ve dip takımı',habitat:'Derin kayalık ve resif kenarları'},
{type:'sea',name:'Tekir',latin:'Mullus surmuletus',wiki:'Tekir balığı',size:'12 cm',bag:'5 kg toplam deniz limiti',adult:'15–25 cm',spawn:'Nisan–Temmuz',food:'Dipteki küçük omurgasızlar',bait:'Karides, mamun',habitat:'Kumlu ve kayalık kıyı tabanları'},
{type:'sea',name:'Kılıç balığı',latin:'Xiphias gladius',wiki:'Kılıç balığı',size:'110 cm çatal boy',bag:'1 adet',adult:'150–250 cm',spawn:'İlkbahar–yaz',food:'Kalamar ve pelajik balıklar',bait:'Yalnızca yasal olta yöntemi',habitat:'Açık deniz',close:[['02-15','03-15'],['10-01','11-30']]},
{type:'sea',name:'Lambuka',latin:'Coryphaena hippurus',wiki:'Lambuka',size:'50 cm',bag:'1 adet',adult:'60–120 cm',spawn:'Yaz–sonbahar',food:'Küçük pelajik balıklar ve kalamar',bait:'Yapay yem ve jig',habitat:'Sıcak açık deniz',close:[['01-01','08-14']]},
{type:'sea',name:'Sarıkuyruk',latin:'Seriola dumerili',wiki:'Sarıkuyruk (balık)',size:'30 cm',bag:'1 adet',adult:'60–100 cm',spawn:'İlkbahar–yaz',food:'Küçük balık ve kalamar',bait:'Jig ve büyük silikon',habitat:'Açık kıyı ve resifler',close:[['04-15','05-15']]},
{type:'sea',name:'Mezgit',latin:'Merlangius merlangus',wiki:'Mezgit',size:'13 cm',bag:'5 kg toplam deniz limiti',adult:'20–35 cm',spawn:'Kış–ilkbahar',food:'Küçük balık, karides ve dip canlıları',bait:'Karides ve küçük yemli dip takımı',habitat:'Kumlu ve çamurlu dipler'},
{type:'sea',name:'Uskumru',latin:'Scomber scombrus',wiki:'Uskumru',size:'20 cm',bag:'5 kg toplam deniz limiti',adult:'25–40 cm',spawn:'Şubat–Mayıs',food:'Plankton ve küçük balıklar',bait:'Çapari ve küçük metal jig',habitat:'Açık deniz ve kıyı sürüleri'},
{type:'sea',name:'Orfoz',latin:'Epinephelus marginatus',wiki:'Orfoz',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'50–100 cm',spawn:'Yaz',food:'Balık, yengeç ve ahtapot',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kayalık ve resifli kıyılar',protected:true},
{type:'sea',name:'Mavi köpekbalığı',latin:'Prionace glauca',wiki:'Mavi köpekbalığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'200–300 cm',spawn:'Canlı doğurur; mevsim bölgeye göre',food:'Balık ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Büyük beyaz köpekbalığı',latin:'Carcharodon carcharias',wiki:'Büyük beyaz köpekbalığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'400–600 cm',spawn:'Canlı doğurur; dönem değişken',food:'Deniz memelileri, balık ve diğer canlılar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz ve kıyı açıkları',protected:true},
{type:'sea',name:'Balina köpekbalığı',latin:'Rhincodon typus',wiki:'Balina köpekbalığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'500–1.000 cm',spawn:'Yumurta-canlı doğum; biyolojisi az bilinir',food:'Plankton ve küçük sürü balıkları',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Sıcak açık deniz',protected:true},
{type:'sea',name:'Camgöz',latin:'Galeorhinus galeus',wiki:'Camgöz (köpekbalığı)',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'150–200 cm',spawn:'Canlı doğurur; ilkbahar-yaz',food:'Balık ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kıta sahanlığı ve kıyı açıkları',protected:true},
{type:'sea',name:'Çekiç köpekbalığı',latin:'Sphyrna zygaena',wiki:'Düz çekiçbaş köpekbalığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'250–350 cm',spawn:'Canlı doğurur; yaz',food:'Balık ve vatozlar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kıyı açıkları ve açık deniz',protected:true},
{type:'sea',name:'Denizatı',latin:'Hippocampus hippocampus',wiki:'Denizatı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'10–15 cm',spawn:'İlkbahar–yaz; erkek birey yavruları taşır',food:'Küçük kabuklular ve plankton',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Deniz çayırları ve sığ kıyılar',protected:true},
{type:'sea',name:'Mersin balığı',latin:'Acipenser spp.',wiki:'Mersin balıkları',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–300 cm (türe göre)',spawn:'İlkbahar; tür ve havzaya göre',food:'Dip omurgasızları ve küçük balıklar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Karadeniz havzası ve nehir ağızları',protected:true},
{type:'sea',name:'Mersin morinası',latin:'Huso huso',wiki:'Beluga mersin balığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'200–400 cm',spawn:'İlkbahar; nehirlerde',food:'Balık ve büyük su canlıları',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Karadeniz havzası',protected:true},
{type:'sea',name:'Yılan balığı',latin:'Anguilla anguilla',wiki:'Avrupa yılan balığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'40–100 cm',spawn:'Sargasso Denizi’nde ürer',food:'Balık, kabuklu ve su omurgasızları',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Nehir, lagün ve kıyı suları',protected:true},
{type:'sea',name:'Sivriburun harharyas',latin:'Isurus oxyrinchus',wiki:'Kısa yüzgeçli mako köpekbalığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'250–400 cm',spawn:'Canlı doğurur',food:'Pelajik balıklar ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Keler',latin:'Squatina squatina',wiki:'Melek köpekbalığı',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–180 cm',spawn:'Canlı doğurur',food:'Dip balıkları ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kumlu ve çamurlu deniz tabanı',protected:true},
{type:'sea',name:'Kemane',latin:'Glaucostegus cemiculus',wiki:'Blackchin guitarfish',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'150–250 cm',spawn:'Canlı doğurur',food:'Dip balıkları ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Sığ kumlu kıyılar',protected:true},
{type:'sea',name:'Mantalar',latin:'Mobulinae',wiki:'Mobula',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–500 cm disk genişliği',spawn:'Canlı doğurur; yavaş üreme',food:'Plankton ve küçük balıklar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz ve kıyı açıkları',protected:true},
{type:'sea',name:'İri gözlü sapan köpekbalığı',latin:'Alopias superciliosus',wiki:'Bigeye thresher',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'300–450 cm',spawn:'Canlı doğurur',food:'Pelajik balık ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Sapan köpekbalığı',latin:'Alopias vulpinus',wiki:'Thresher shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'300–600 cm',spawn:'Canlı doğurur',food:'Sürü balıkları ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kıyı açıkları ve açık deniz',protected:true},
{type:'sea',name:'Dikburun harharyas',latin:'Lamna nasus',wiki:'Porbeagle',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'150–250 cm',spawn:'Canlı doğurur',food:'Pelajik balık ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Soğuk/ılıman açık deniz',protected:true},
{type:'sea',name:'Uzun kemane',latin:'Rhinobatos rhinobatos',wiki:'Common guitarfish',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–150 cm',spawn:'Canlı doğurur',food:'Dip balıkları ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kumlu ve çamurlu dip',protected:true},
{type:'sea',name:'Kazıkkuyruk',latin:'Gymnura altavela',wiki:'Spiny butterfly ray',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–200 cm disk genişliği',spawn:'Canlı doğurur',food:'Küçük balık ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kumlu kıyı suları',protected:true}
,{type:'fresh',name:'Alakır alası',latin:'Salmo kottelati',wiki:'Salmo kottelati',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'Türüne göre değişir',spawn:'Sonbahar–kış',food:'Su böcekleri ve küçük omurgasızlar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Alakır havzası',protected:true},
{type:'fresh',name:'Deniz alası',latin:'Salmo labrax',wiki:'Salmo labrax',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'30–60 cm',spawn:'Sonbahar–kış',food:'Böcekler ve küçük balıklar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Karadeniz havzası akarsuları',protected:true},
{type:'fresh',name:'Batman bantlı çöpçü balığı',latin:'Paraschistura chrysicristinae',wiki:'Paraschistura chrysicristinae',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'Küçük boylu tür',spawn:'İlkbahar–yaz',food:'Dipteki küçük omurgasızlar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Batman havzası',protected:true},
{type:'fresh',name:'Leopar sazanı',latin:'Luciobarbus subquincunciatus',wiki:'Luciobarbus subquincunciatus',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'40–60 cm',spawn:'İlkbahar',food:'Dip omurgasızları ve bitkiler',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Fırat-Dicle havzası',protected:true},
{type:'fresh',name:'Yağ balığı',latin:'Pseudophoxinus spp.',wiki:'Pseudophoxinus',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'Türüne göre değişir',spawn:'İlkbahar–yaz',food:'Alg ve küçük omurgasızlar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Anadolu içsu havzaları',protected:true},
{type:'fresh',name:'Yağlı balık (Garra rufa)',latin:'Garra rufa',wiki:'Garra rufa',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'8–14 cm',spawn:'İlkbahar–yaz',food:'Alg ve küçük omurgasızlar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Güneydoğu Anadolu kaynak suları',protected:true},
{type:'sea',name:'Altı yarıklı bozcamgöz',latin:'Hexanchus griseus',wiki:'Bluntnose sixgill shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'300–500 cm',spawn:'Yavaş üreme; canlı doğurur',food:'Balık, köpekbalığı ve leş',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Derin deniz',protected:true},
{type:'sea',name:'Beyaz yüzgeçli köpekbalığı',latin:'Carcharhinus longimanus',wiki:'Oceanic whitetip shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'250–350 cm',spawn:'Canlı doğurur',food:'Pelajik balık ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Büyük camgöz',latin:'Cetorhinus maximus',wiki:'Basking shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'600–1.000 cm',spawn:'Yavaş üreme; canlı doğurur',food:'Plankton',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Çivili köpekbalığı',latin:'Echinorhinus brucus',wiki:'Bramble shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'250–300 cm',spawn:'Canlı doğurur',food:'Balık ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Derin deniz tabanı',protected:true},
{type:'sea',name:'Domuz köpekbalığı',latin:'Oxynotus centrina',wiki:'Angular roughshark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'50–150 cm',spawn:'Yumurtlayarak ürer',food:'Dip omurgasızları',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Derin ve çamurlu dipler',protected:true},
{type:'sea',name:'İpeksi köpekbalığı',latin:'Carcharhinus falciformis',wiki:'Silky shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'200–300 cm',spawn:'Canlı doğurur',food:'Pelajik balık ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Kum köpekbalığı',latin:'Carcharhinus plumbeus',wiki:'Sandbar shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'150–250 cm',spawn:'Canlı doğurur',food:'Balık ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kıyı açıkları ve kıta sahanlığı',protected:true},
{type:'sea',name:'Lekeli keler',latin:'Squatina oculata',wiki:'Smoothback angelshark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–150 cm',spawn:'Canlı doğurur',food:'Dip balıkları ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kumlu ve çamurlu dip',protected:true},
{type:'sea',name:'Dikenli keler',latin:'Squatina aculeata',wiki:'Sawback angelshark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'100–180 cm',spawn:'Canlı doğurur',food:'Dip balıkları ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kumlu ve çamurlu dip',protected:true},
{type:'sea',name:'Sivriburun harharyas',latin:'Isurus oxyrinchus',wiki:'Shortfin mako shark',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'250–400 cm',spawn:'Canlı doğurur',food:'Pelajik balıklar ve kalamar',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Açık deniz',protected:true},
{type:'sea',name:'Mahmuzlu camgöz',latin:'Squalus acanthias',wiki:'Spiny dogfish',size:'Avlanması tamamen yasak',bag:'Alıkonulamaz',adult:'80–120 cm',spawn:'Yavaş üreme; canlı doğurur',food:'Balık ve kabuklular',bait:'Avlanamaz; hedef tür yapılmamalı',habitat:'Kıyı açıkları ve derin dipler',protected:true}];window.YOLTA_FISH_RULES=fishCatalog.map(f=>({name:f.name,type:f.type,size:f.size,bag:f.bag,protected:!!f.protected,close:f.close||[],regional:!!f.regional}));let fishType='fresh',fishStatusFilter='all';function dateInRange(start,end,now){const md=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');return start<=end?md>=start&&md<=end:md>=start||md<=end}const regionGroups=[{names:'Adana Antalya Aydın Denizli Gaziantep Hatay İzmir Kilis Manisa Mersin Muğla Osmaniye'.split(' '),start:'03-01',end:'05-31'},{names:'Afyonkarahisar Aksaray Amasya Ankara Balıkesir Bartın Bilecik Bolu Burdur Bursa Çanakkale Çankırı Çorum Düzce Edirne Eskişehir Isparta İstanbul Karabük Karaman Kastamonu Kırıkkale Kırklareli Kırşehir Kocaeli Konya Kütahya Nevşehir Niğde Sakarya Tekirdağ Uşak Yalova Zonguldak'.split(' '),start:'03-15',end:'06-15'},{names:'Adıyaman Artvin Batman Bingöl Diyarbakır Elazığ Erzincan Giresun Gümüşhane Kahramanmaraş Kayseri Malatya Mardin Ordu Rize Samsun Siirt Sinop Sivas Şanlıurfa Şırnak Tokat Trabzon Tunceli Yozgat'.split(' '),start:'04-15',end:'07-15'},{names:'Ağrı Ardahan Bayburt Bitlis Erzurum Hakkari Iğdır Kars Muş Van'.split(' '),start:'05-15',end:'08-15'}];function fishNeedsProvince(f){return f.type==='fresh'&&f.regional&&!(f.name==='Tatlısu kefali'&&$('river-water')?.checked&&!$('forest-water')?.checked)&&!$('fish-province')?.value}function fishIsBanned(f){const now=new Date();if(f.protected)return true;if(f.harmful)return false;if(f.close?.some(([a,b])=>dateInRange(a,b,now)))return true;if(f.type==='fresh'&&f.regional&&!(f.name==='Tatlısu kefali'&&$('river-water')?.checked&&!$('forest-water')?.checked)){const province=$('fish-province')?.value;if(!province)return false;const group=regionGroups.find(g=>g.names.includes(province));return group?dateInRange(group.start,group.end,now):false}if(f.type==='fresh'&&f.forest&&$('forest-water')?.checked&&dateInRange('10-01','02-29',now))return true;return false}const fishImageCache=new Map();async function loadFishImage(f){
if(fishImageCache.has(f.latin))return fishImageCache.get(f.latin);
const task=(async()=>{
const bad=/cooked|fried|grilled|roasted|baked|smoked|fillet|recipe|dish|meal|market|restaurant|menu|sushi|sashimi|canned|fossil|skeleton|drawing|illustration|painting|taxidermy/i;
const preferred=/side.?view|lateral|profile|black.?background|isolated|specimen|underwater|swimming/i;
const candidates=[],seen=new Set();
const json=async url=>{try{const r=await fetch(url);return r.ok?await r.json():null}catch{return null}};
const addPages=pages=>{for(const p of Object.values(pages||{})){const image=p.imageinfo?.[0];if(!image?.thumburl||seen.has(image.thumburl))continue;const text=p.title+' '+(image.extmetadata?.ImageDescription?.value||'');if(bad.test(text))continue;seen.add(image.thumburl);candidates.push({...p,_text:text})}};
const fileInfo=async file=>{
if(!file||bad.test(file))return null;
const u=new URL('https://commons.wikimedia.org/w/api.php');
u.search=new URLSearchParams({action:'query',format:'json',origin:'*',titles:'File:'+file,prop:'imageinfo',iiprop:'url|extmetadata|size',iiurlwidth:'1000'}).toString();
const d=await json(u.toString()),p=Object.values(d?.query?.pages||{})[0],im=p?.imageinfo?.[0];
if(!im?.thumburl||bad.test(p.title+' '+(im.extmetadata?.ImageDescription?.value||'')))return null;
return{src:im.thumburl,page:'https://commons.wikimedia.org/wiki/'+encodeURIComponent(p.title).replace(/%3A/i,':'),title:p.title,credit:'Fotoğraf ve lisans bilgisi: Wikimedia Commons'};
};
// First use the lead photograph of the exact species article, but only when the file is hosted on Commons.
for(const lang of ['tr','en']){
for(const title of [...new Set([f.wiki,f.latin].filter(Boolean))]){
const u=new URL('https://'+lang+'.wikipedia.org/w/api.php');
u.search=new URLSearchParams({action:'query',format:'json',origin:'*',titles:title,prop:'pageimages',piprop:'name|thumbnail',pithumbsize:'1000'}).toString();
const d=await json(u.toString()),page=Object.values(d?.query?.pages||{})[0],file=page?.pageimage;
if(!file||bad.test(file))continue;
const image=await fileInfo(file);
if(image)return image;
}
}
// Then search the black-background collection and species-specific Commons results.
const category='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=categorymembers&gcmtitle=Category:Fish_on_black_background&gcmtype=file&gcmlimit=200&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1000';
const cat=await json(category);addPages(cat?.query?.pages);
const latin=f.latin.toLowerCase(),names=[f.name,f.wiki].filter(Boolean).map(x=>x.toLowerCase());
const terms=[f.latin+' fish side view black background',f.latin+' lateral view fish',f.wiki+' fish side view',f.name+' balığı yandan'];
for(const term of terms){
const u=new URL('https://commons.wikimedia.org/w/api.php');
u.search=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:'6',gsrlimit:'30',gsrsearch:term,prop:'imageinfo',iiprop:'url|extmetadata|size',iiurlwidth:'1000'}).toString();
const d=await json(u.toString());addPages(d?.query?.pages);
}
const verified=candidates.filter(p=>{const t=p._text.toLowerCase().replace(/_/g,' '),scientific=latin.replace(/_/g,' ');return t.includes(scientific)});
const named=candidates.filter(p=>{const t=p._text.toLowerCase();return names.some(n=>n.length>3&&t.includes(n))});
const pool=verified.length?verified:named;
pool.sort((x,y)=>{
const score=p=>{const t=p._text.toLowerCase(),wide=(p.imageinfo?.[0]?.width||0)>(p.imageinfo?.[0]?.height||0);return(t.includes(latin)?20:0)+(t.includes('black background')?6:0)+(preferred.test(t)?5:0)+(wide?2:0)};
return score(y)-score(x)
});
const p=pool[0];
if(!p)return null;
return{src:p.imageinfo[0].thumburl,page:'https://commons.wikimedia.org/wiki/'+encodeURIComponent(p.title).replace(/%3A/i,':'),title:p.title,credit:'Fotoğraf ve lisans bilgisi: Wikimedia Commons'};
})();
fishImageCache.set(f.latin,task);return task
}function renderFishCatalog(){const host=$('fish-list');if(!host)return;const q=$('fish-search').value.trim().toLocaleLowerCase('tr-TR');const items=fishCatalog.filter(f=>{const banned=fishIsBanned(f);return f.type===fishType&&(fishStatusFilter==='all'||(fishStatusFilter==='banned'&&banned)||(fishStatusFilter==='allowed'&&!banned&&!fishNeedsProvince(f)))&&(!q||(f.name+' '+f.latin).toLocaleLowerCase('tr-TR').includes(q))});host.replaceChildren();if(!items.length){const e=document.createElement('div');e.className='fish-empty';e.textContent='Bu filtre ve aramayla eşleşen tür bulunamadı.';host.append(e);return}items.forEach(f=>{const banned=fishIsBanned(f),card=document.createElement('article');card.className='fish-card';const photo=document.createElement('div');photo.className='fish-photo';photo.textContent='🐟';const info=document.createElement('div');info.className='fish-info';const title=document.createElement('h3');title.textContent=f.name;const latin=document.createElement('div');latin.className='fish-latin';latin.textContent=f.latin;const status=document.createElement('div');status.className='fish-status '+(banned?'banned':'allowed');status.textContent=banned?'Av yasağı var':fishNeedsProvince(f)?'İl seçimi gerekli':'Genel kurala göre serbest';const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Balık bilgileri';const facts=document.createElement('div');facts.className='fish-facts';const rows=[['Doğal besinleri',f.food],['Oltada tercih edilen yem',f.bait],['Yumurtlama dönemi',f.spawn],['Ortalama yetişkin boyu',f.adult],['Yasal asgari boy',f.size],['Alıkonulabilir miktar',f.bag],['Yaşam alanı',f.habitat]];rows.forEach(([k,v])=>{const p=document.createElement('div'),strong=document.createElement('b');strong.textContent=k+': ';p.append(strong,document.createTextNode(v));facts.append(p)});if(f.protected){const p=document.createElement('p');p.textContent='Bu tür tamamen koruma altındadır. Hedef alınamaz ve alıkonulamaz.';facts.append(p)}if(f.harmful){const p=document.createElement('p');p.textContent='Ekolojik açıdan zararlı türdür. Canlı yem olarak kullanılması ve başka içsuya taşınması yasaktır.';facts.append(p)}if(f.regional&&!$('fish-province').value){const p=document.createElement('p');p.textContent='Bölgesel içsu yasağı için avlanacağın ili seç. İl seçilmediğinde kapalı sezon ihtimali nedeniyle uyarı gösterilir.';facts.append(p)}summary.append();details.append(summary,facts);info.append(title,latin,status,details);card.append(photo,info);host.append(card);loadFishImage(f).then(data=>{if(!data||!photo.isConnected)return;const img=document.createElement('img');img.loading='lazy';img.alt=f.name+' — yandan doğal görünüm';img.src=data.src;img.onerror=()=>{img.remove();photo.textContent='🐟'};const credit=document.createElement('a');credit.className='fish-photo-credit';credit.href=data.page;credit.target='_blank';credit.rel='noopener';credit.textContent=data.credit||'Fotoğraf: Wikimedia Commons';photo.textContent='';photo.append(img,credit)});});}document.querySelectorAll('[data-fish-type]').forEach(btn=>btn.addEventListener('click',()=>{fishType=btn.dataset.fishType;document.querySelectorAll('[data-fish-type]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-selected',String(x===btn))});renderFishCatalog()}));document.querySelectorAll('[data-fish-status]').forEach(btn=>btn.addEventListener('click',()=>{fishStatusFilter=btn.dataset.fishStatus;document.querySelectorAll('[data-fish-status]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});renderFishCatalog()}));$('fish-search').addEventListener('input',renderFishCatalog);$('fish-province').addEventListener('change',renderFishCatalog);$('forest-water').addEventListener('change',renderFishCatalog);$('river-water').addEventListener('change',renderFishCatalog);function screen(id){document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id==='s-'+id));document.querySelectorAll('[data-screen]').forEach(x=>x.classList.toggle('active',x.dataset.screen===id));if(id==='map')setTimeout(initMap,100);if(id==='journal')renderCatches();if(id==='encyclopedia')renderFishCatalog();window.dispatchEvent(new CustomEvent('yolta:screen',{detail:id}))}document.querySelectorAll('[data-screen]').forEach(x=>x.onclick=()=>screen(x.dataset.screen));document.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>screen(x.dataset.go));$('today').textContent=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'short',weekday:'short'}).format(new Date());function mapStatus(message){const el=$('map-status');if(el)el.textContent=message}
function loadLeaflet(){if(window.L)return Promise.resolve();if(leafletLoading)return leafletLoading;mapStatus('Harita kütüphanesi yükleniyor…');leafletLoading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';script.onload=()=>window.L?resolve():reject(Error('Leaflet yüklenemedi'));script.onerror=()=>reject(Error('Harita kütüphanesine ulaşılamadı'));document.head.append(script)});return leafletLoading}
function setMapMode(mode){if(!map)return;mapMode=mode;const satellite=mode==='satellite';if(satellite){if(standardLayer&&map.hasLayer(standardLayer))map.removeLayer(standardLayer);if(imageryLayer&&!map.hasLayer(imageryLayer))imageryLayer.addTo(map);if(labelsLayer&&!map.hasLayer(labelsLayer))labelsLayer.addTo(map);$('map-style').textContent='▧';$('map-style').setAttribute('aria-label','Standart haritaya geç');$('map-mode-label').textContent='UYDU GÖRÜNÜMÜ'}else{if(imageryLayer&&map.hasLayer(imageryLayer))map.removeLayer(imageryLayer);if(labelsLayer&&map.hasLayer(labelsLayer))map.removeLayer(labelsLayer);if(standardLayer&&!map.hasLayer(standardLayer))standardLayer.addTo(map);$('map-style').textContent='◈';$('map-style').setAttribute('aria-label','Uydu görünümüne geç');$('map-mode-label').textContent='STANDART HARİTA'}mapStatus(satellite?'Uydu görüntüsü açık.':'Standart harita açık.')}
function initMap(){if(map){setTimeout(()=>map.invalidateSize(),80);if(typeof initAdvancedMapLayers==='function')initAdvancedMapLayers();return}if(!window.L){loadLeaflet().then(initMap).catch(()=>mapStatus('Harita servisi yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.'));return}const host=$('map');if(!host)return;mapStatus('Standart harita yükleniyor…');map=L.map(host,{zoomControl:false,scrollWheelZoom:true,tap:true}).setView([39,35],5);imageryLayer=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community'});labelsLayer=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,opacity:.95,attribution:'Labels © Esri, HERE, Garmin, © OpenStreetMap contributors'});standardLayer=L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:19,attribution:'© OpenStreetMap © CARTO'});imageryLayer.on('tileload',()=>mapStatus('Uydu görüntüsü hazır. Bir noktaya dokunarak mera seçebilirsin.'));let tileErrors=0;imageryLayer.on('tileerror',()=>{tileErrors++;if(tileErrors>=4&&!tileFallbackUsed){tileFallbackUsed=true;mapStatus('Uydu servisi yanıt vermedi; standart harita açılıyor…');setMapMode('standard')}});setMapMode('standard');map.on('click',e=>{const a=e.latlng.lat,b=e.latlng.lng;select(a,b);loadMapInsight(a,b);lakeProfile(a,b)});if(point){map.setView([point.lat,point.lon],11);marker(point.lat,point.lon)}requestAnimationFrame(()=>map.invalidateSize());setTimeout(()=>map&&map.invalidateSize(),350);if(typeof initAdvancedMapLayers==='function')initAdvancedMapLayers()}

let insightLayer=null,insightSeq=0;
const regionalFish={
'Marmara':['Levrek','Lüfer','Çipura','İstavrit','Palamut','Barbunya','Kalkan','Karagöz','Akya','Minekop','Sargos','Sinagrit','Tekir','Mezgit','Uskumru','Sarıkuyruk','Hamsi','Sardalya'],
'Karadeniz':['Levrek','Lüfer','İstavrit','Palamut','Barbunya','Kalkan','Mezgit','Uskumru','Hamsi','Sardalya'],
'Ege':['Levrek','Lüfer','Çipura','İstavrit','Palamut','Barbunya','Karagöz','Akya','Lagos (Eşkina türleri)','Minekop','Sargos','Sinagrit','Tekir','Sarıkuyruk','Mezgit','Uskumru','Lambuka','Sardalya'],
'Akdeniz':['Levrek','Çipura','Barbunya','Karagöz','Akya','Lagos (Eşkina türleri)','Minekop','Sargos','Sinagrit','Tekir','Sarıkuyruk','Lambuka','İstavrit','Sardalya']
};
// Aylar, Tarım ve Orman Bakanlığı mevsimlik balık rehberi ile bölgesel av dönemi raporlarının
// genel mevsimsel yoğunluk göstergeleridir; canlı balık tespiti veya av garantisi değildir.
const seaSeasonMonths={
'Hamsi':[11,12,1,2],'Kefal':[10,11,12,1,2,3,4],'Sardalya':[7,8,9],
'İstavrit':[10,11,12,1,2,3],'Lüfer':[9,10,11,12,1],'Palamut':[9,10,11,12],
'Uskumru':[9,10,11,4,5,6,7,8],'Levrek':[2,3,4,5],'Mezgit':[2,3,4,5],
'Barbunya':[5,8,9,10],'Tekir':[9,10,12],'Çipura':[7,8,9,10,11],
'Karagöz':[9,10,11,12,1,2,3,4],'Sargos':[9,10,11,3,4,5],
'Sinagrit':[6,7,8,9],'Minekop':[5,6,7,8,9,10,11],
'Kalkan':[2,3,4,5],'Kolyoz':[2,3,4,5,9,10,11],
'Palamut':[9,10,11,12],'Akya':[5,6,7,8,9],'Lagos (Eşkina türleri)':[4,5,6,7,8,9],
'Sarıkuyruk':[5,6,7,8,9,10],'Lambuka':[7,8,9,10,11]
};
const lakeCatalog=[
 {name:'Sapanca Gölü',aliases:['sapanca'],fish:['Sazan','Kızılgöz','Kızılkanat','Tahta balığı','Kadife','Eğrez','Kaya balığı','Tatlısu kefali','Alabalık','Tatlısu yılan balığı','Taş yiyen balık']},
 {name:'İznik Gölü',aliases:['iznik'],fish:['Yayın','Aynalı sazan','Tatlısu levreği','Gümüş balığı','Kızılkanat','İnci balığı','Noktalı inci balığı','Bıyıklı','Tatlısu kefali','Çöpçü balığı']},
 {name:'Eğirdir Gölü',aliases:['eğirdir','egirdir'],fish:['Sazan','Çim sazanı','Sudak','Eğrez','Gümüş balığı']},
 {name:'Beyşehir Gölü',aliases:['beyşehir','beysehir'],fish:['Sazan','Levrek','Kadife','Akbalık','Aynalı sazan','Beyşehir sirazı','Kababurun balığı','Beyşehir yağbalığı']},
 {name:'Manyas (Kuş) Gölü',aliases:['manyas','kuş gölü','kus golu'],fish:['Sazan','Yayın','Turna','Tatlısu kefali','Filise','Gümüş balığı','Havuz balığı','Tatlısu kolyosu','Kızılkanat','Kayabalığı']}
];
const monthNames=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
function seaRegion(a,b){
 if(a>=40.35&&a<=41.25&&b>=26.2&&b<=30.6)return 'Marmara';
 if(a>=41&&a<=47.5&&b>=27&&b<=42.5)return 'Karadeniz';
 if(a>=35.4&&a<=41&&b>=23&&b<=30)return 'Ege';
 if(a>=30&&a<=36.8&&b>=25&&b<=37.5)return 'Akdeniz';
 return null;
}
function mapInsightStatus(s){const el=$('map-insight-status');if(el)el.textContent=s}
function distanceKm(a,b,c,d){const r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,z=Math.sin(x/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)**2;return 6371*2*Math.asin(Math.sqrt(z))}
function safeText(tag,txt,cls){const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;return e}
function pointInRing(lat,lon,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const yi=ring[i].lat,xi=ring[i].lon,yj=ring[j].lat,xj=ring[j].lon;
  if(((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi))inside=!inside;
 }
 return inside;
}
function nearestCoastSide(lat,lon,ways){
 const scaleX=111320*Math.cos(lat*Math.PI/180),scaleY=111320;let best=null;
 for(const way of ways){const g=way.geometry||[];for(let i=1;i<g.length;i++){
  const p=g[i-1],q=g[i],ax=(p.lon-lon)*scaleX,ay=(p.lat-lat)*scaleY,bx=(q.lon-lon)*scaleX,by=(q.lat-lat)*scaleY;
  const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;if(!l2)continue;
  const t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l2)),px=ax+t*dx,py=ay+t*dy,dist=Math.hypot(px,py);
  if(!best||dist<best.dist){const cross=dx*(-ay)-dy*(-ax);best={dist,cross};}
 }}
 return best;
}
function pointToRingDistance(lat,lon,ring){
 const sx=111320*Math.cos(lat*Math.PI/180),sy=111320;let best=Infinity;
 for(let i=1;i<ring.length;i++){
  const p=ring[i-1],q=ring[i],ax=(p.lon-lon)*sx,ay=(p.lat-lat)*sy,bx=(q.lon-lon)*sx,by=(q.lat-lat)*sy,dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;
  const t=l2?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l2)):0;
  best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy));
 }
 return best;
}
const OVERPASS_ENDPOINTS=[
 'https://overpass-api.de/api/interpreter',
 'https://overpass.kumi.systems/api/interpreter',
 'https://overpass.private.coffee/api/interpreter'
];
async function queryOverpass(q){
 let lastError=null;
 for(const endpoint of OVERPASS_ENDPOINTS){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11000);
  try{
   const response=await fetch(endpoint+'?data='+encodeURIComponent(q),{signal:controller.signal});
   if(!response.ok)throw Error('Harita servisi HTTP '+response.status);
   const data=await response.json();
   if(!Array.isArray(data.elements))throw Error('Harita verisi geçersiz');
   return data;
  }catch(error){lastError=error;}
  finally{clearTimeout(timer);}
 }
 throw lastError||Error('Harita veri kaynaklarına ulaşılamadı');
}
function isLakeWaterTags(t){
 const w=(t.water||'').toLowerCase(),n=(t.name||t['name:tr']||'').toLocaleLowerCase('tr-TR');
 return ['lake','reservoir','pond'].includes(w)||t.landuse==='reservoir'||
  (t.natural==='water'&&!w&&!/(deniz|sea|ocean)/.test(n));
}
function isSeaWaterTags(t){
 const w=(t.water||'').toLowerCase(),n=(t.name||t['name:tr']||'').toLocaleLowerCase('tr-TR');
 return ['sea','ocean'].includes(w)||/(deniz|sea|ocean)/.test(n);
}
async function classifyWaterByReverseGeocode(lat,lon){
 const url='https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='+encodeURIComponent(lat)+'&lon='+encodeURIComponent(lon)+'&zoom=14&addressdetails=1';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000);
 try{
  const response=await fetch(url,{signal:controller.signal,headers:{'Accept':'application/json'}});
  if(!response.ok)throw Error('Konum servisi HTTP '+response.status);
  const data=await response.json(),category=(data.category||data.class||'').toLowerCase(),type=(data.type||'').toLowerCase();
  const address=data.address||{},label=[data.name,address.water,address.lake,address.reservoir,address.sea,address.ocean].filter(Boolean).join(' ').toLocaleLowerCase('tr-TR');
  if(/^(lake|reservoir|pond|water)$/.test(type)||address.lake||address.reservoir)
   return {type:'lake',name:data.name||address.lake||address.reservoir||null,confidence:'medium',source:'OpenStreetMap ters konum sorgusu'};
  if(/^(sea|ocean|bay|strait)$/.test(type)||address.sea||address.ocean||/(marmara|karadeniz|ege denizi|akdeniz|boğazı|bogazi)/.test(label))
   return {type:'sea',name:data.name||address.sea||address.ocean||null,confidence:'medium',source:'OpenStreetMap ters konum sorgusu'};
  if(category==='natural'&&type==='coastline')return {type:'unknown',confidence:'low',source:'Kıyı çizgisi bulundu; tarafı doğrulanamadı'};
  return null;
 }finally{clearTimeout(timer);}
}
async function findLake(lat,lon){try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&layer=natural&zoom=14&extratags=1&lat='+lat+'&lon='+lon,{signal:AbortSignal.timeout(7000)});if(!r.ok)return null;const d=await r.json(),name=d.name||'';if(!/^(water|lake|reservoir|pond)$/.test(d.type||'')||/^(river|canal|stream|lagoon_sea|sea|bay|strait)$/.test(d.extratags?.water||'')||/deniz/i.test(name))return null;return {type:'lake',name:name||null,confidence:'medium',source:'OpenStreetMap su alanı sorgusu'}}catch{return null}}
async function classifyMapWater(lat,lon){const lake=await findLake(lat,lon);if(lake)return lake;let result=null,failure=null;try{result=await classifyByMap(lat,lon)}catch(e){failure=e}
 if(result&&result.type!=='unknown')return result;
 try{const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();return r.json()};const q='latitude='+lat+'&longitude='+lon;const [h,m]=await Promise.all([get('https://api.open-meteo.com/v1/elevation?'+q),get('https://marine-api.open-meteo.com/v1/marine?'+q+'&current=wave_height')]);if(h.elevation?.[0]<=0&&m.current?.wave_height!=null)return {type:'sea',name:null,confidence:'low',source:'Yükseklik ve dalga verisine göre tahmin'}}catch{}
 if(result)return result;throw failure||Error('Su türü belirlenemedi')}
async function classifyByMap(lat,lon){
 if(window.YOLTA_AI_API_URL){try{const response=await fetch(window.YOLTA_AI_API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lat,lon})});if(!response.ok)throw Error('AI API HTTP '+response.status);const result=await response.json();if(['sea','lake'].includes(result.type))return {...result,ai:true};throw Error('AI API yanıtı geçersiz');}catch(error){console.warn('YOLTA AI sınıflandırması kullanılamadı; harita veri sınıflandırmasına geçiliyor.',error);}}
 const point=lat.toFixed(6)+','+lon.toFixed(6);
 // Keep area-membership requests small; the previous 100 km coastline request
 // returned too much geometry and frequently timed out on public Overpass servers.
 const areaQuery='[out:json][timeout:10];is_in('+point+')->.inside;(area.inside[natural=water];area.inside[water~"^(lake|reservoir|pond|sea|ocean)$"];);out tags;';
 let areaData=null,areaError=null;
 try{areaData=await queryOverpass(areaQuery);}catch(e){areaError=e;}
 if(areaData){
  const areas=(areaData.elements||[]).filter(x=>x.type==='area');
  const lake=areas.find(x=>isLakeWaterTags(x.tags||{}));
  if(lake)return {type:'lake',name:lake.tags.name||lake.tags['name:tr']||null,confidence:'high',source:'OpenStreetMap alan eşleşmesi'};
  const sea=areas.find(x=>isSeaWaterTags(x.tags||{}));
  if(sea)return {type:'sea',name:sea.tags.name||sea.tags['name:tr']||null,confidence:'high',source:'OpenStreetMap alan eşleşmesi'};
 }
 // Fallback: small lake shoreline search plus a bounded coastline search.
 const nearbyQuery='[out:json][timeout:18];(way(around:250,'+point+')[natural=water];way(around:250,'+point+')[landuse=reservoir];way(around:250,'+point+')[water~"^(lake|reservoir|pond)$"];way(around:30000,'+point+')[natural=coastline];);out geom tags;';
 let nearby;
 try{nearby=await queryOverpass(nearbyQuery);}
 catch(overpassError){
  try{const reverse=await classifyWaterByReverseGeocode(lat,lon);if(reverse)return reverse;}
  catch(reverseError){throw Error('Harita kaynaklarına erişilemedi: '+(reverseError.message||overpassError.message));}
  throw overpassError;
 }
 const ways=(nearby.elements||[]).filter(x=>x.type==='way'&&x.geometry?.length>1);
 for(const way of ways){
  const tags=way.tags||{},ring=way.geometry||{};
  if(!isLakeWaterTags(tags))continue;
  const closed=ring.length>3&&Math.abs(ring[0].lat-ring[ring.length-1].lat)<0.00001&&Math.abs(ring[0].lon-ring[ring.length-1].lon)<0.00001;
  if(closed&&(pointInRing(lat,lon,ring)||pointToRingDistance(lat,lon,ring)<=100))
   return {type:'lake',name:tags.name||tags['name:tr']||null,confidence:'high',source:'Göl kıyı geometrisi'};
 }
 const coast=ways.filter(x=>x.tags?.natural==='coastline');
 const nearest=nearestCoastSide(lat,lon,coast);
 if(nearest&&nearest.dist<=30000){
  // OSM coastline ways are oriented with water on their left-hand side.
  if(nearest.cross>0)return {type:'sea',name:null,distance:nearest.dist,confidence:nearest.dist<5000?'high':'medium',source:'Kıyı çizgisi yön analizi'};
  if(nearest.dist<5000)return {type:'land',distance:nearest.dist,confidence:'high',source:'Kıyı çizgisi yön analizi'};
 }
 // A successful but inconclusive response is not proof of land.
 if(!areaData&&areaError)throw areaError;
 return {type:'unknown',confidence:'low',source:'Yeterli harita kanıtı bulunamadı'};
}
function lakeForName(name){
 if(!name)return null;const n=name.toLocaleLowerCase('tr-TR');
 return lakeCatalog.find(l=>l.aliases.some(a=>n.includes(a)))||null;
}
function renderLakeFish(lake){
 const host=$('map-fish-list');host.replaceChildren();
 lake.fish.forEach(name=>{const d=document.createElement('div');d.className='map-fish-item';d.append(safeText('b',name),safeText('span','Bu gölde kayıtlı tür'));host.append(d)});
}
function renderSeaFish(region){
 const host=$('map-fish-list');host.replaceChildren();
 const month=new Date().getMonth()+1;
 const names=regionalFish[region]||[];
 const rows=names.map(name=>({name,months:seaSeasonMonths[name]||[]})).filter(x=>x.months.includes(month));
 if(!rows.length){host.append(safeText('p','Bu ay için bölgesel mevsim takviminde eşleşen tür bulunamadı.','map-insight-note'));return}
 rows.forEach(x=>{const d=document.createElement('div');d.className='map-fish-item';d.append(safeText('b',x.name),safeText('span','Mevsimsel dönem: '+x.months.map(m=>monthNames[m-1]).join(', ')));host.append(d)});
}
function scoreShoreFeature(tags){
 if(tags.man_made==='breakwater'||tags.man_made==='groyne')return {score:94,label:tags.man_made==='groyne'?'Mahmuz / akıntı kırılması':'Dalgakıran ucu',reason:'Akıntı ve yem balığı hareketi için yapı kaynaklı habitat çeşitliliği.'};
 if(tags.man_made==='pier'||tags.man_made==='jetty')return {score:87,label:'İskele / mendirek',reason:'Yapı çevresinde gölge, derinlik farkı ve küçük balık hareketi olabilir.'};
 if(tags.natural==='reef'||tags.natural==='rock')return {score:91,label:'Kayalık / resif',reason:'Sert zemin, saklanma alanı ve dip türleri için uygun habitat göstergesi.'};
 if(tags.leisure==='marina'||tags.harbour==='yes'||tags.landuse==='港')return {score:70,label:'Liman / marina çevresi',reason:'Yapısal habitat var; erişim ve av yasağı levhalarını mutlaka kontrol et.'};
 if(tags.waterway==='river'||tags.waterway==='stream')return {score:74,label:'Akarsu ağzı yakını',reason:'Tatlı ve tuzlu su geçişi yem balıklarını çekebilir; nokta ağız konumunu temsil etmeyebilir.'};
 return null;
}
async function loadMapInsight(a,b){
 const seqId=++insightSeq,panel=$('map-insight');if(!panel)return;
 panel.dataset.waterType='unknown';panel.hidden=false;mapInsightStatus('Dokunulan noktanın deniz, göl veya kara olduğu doğrulanıyor…');
 $('map-region').textContent='Su kütlesi kontrol ediliyor';$('map-hotspots').replaceChildren();
 if(insightLayer){map.removeLayer(insightLayer);insightLayer=null}
 try{
  const water=await classifyMapWater(a,b);if(seqId!==insightSeq)return;
  panel.dataset.waterType=water.type;
  if(water.type==='unknown'){
   panel.hidden=false;$('map-region').textContent='Su türü için yeterli harita kanıtı yok';
   $('map-fish-list').replaceChildren(safeText('p','Bu noktada deniz veya göl verisi henüz doğrulanamadı. Başka bir harita veri kaynağı denenebilir; doğrulanmayan balık türleri gösterilmiyor.','map-insight-note'));
   $('map-hotspots').replaceChildren();mapInsightStatus('Konum analizi tamamlandı ancak güvenilir su alanı eşleşmesi bulunamadı.');return;
  }
  if(water.type==='land'){
   panel.hidden=true;mapInsightStatus('Kara parçası: balık ve mera bilgisi gösterilmedi.');
   $('map-status').textContent='Kara alanı seçildi. Balık bilgisi için denize veya göle dokun.';
   return;
  }
  if(water.type==='lake'){
   const lake=lakeForName(water.name);
   $('map-region').textContent=(water.name||'Doğrulanmış göl')+' · Tatlı su gölü';
   if(lake){renderLakeFish(lake);mapInsightStatus('Göl türleri yayımlanmış göl faunası kayıtlarına dayanır. Her tür her noktada veya her mevsimde bulunmayabilir.');}
   else{$('map-fish-list').replaceChildren(safeText('p','Göl su kütlesi doğrulandı; ancak bu göl için güvenilir tür listesi henüz eklenmedi.','map-insight-note'));mapInsightStatus('Göl tanındı; doğrulanmamış türleri tahmin ederek göstermiyoruz.');}
   $('map-hotspots').replaceChildren(safeText('p','Göl içi kıyı merası önerileri bu sürümde gösterilmiyor.','map-insight-note'));
   return;
  }
  if(water.type!=='sea'){
   panel.hidden=true;mapInsightStatus('Su tipi kesinleştirilemedi; tahmini balık bilgisi gösterilmedi.');return;
  }
  const region=seaRegion(a,b);
  if(!region){$('map-region').textContent='Deniz · Bölge eşleşmesi yok';$('map-fish-list').replaceChildren(safeText('p','Deniz olduğu doğrulandı; ancak bu koordinat için bölgesel tür takvimi tanımlı değil.','map-insight-note'));mapInsightStatus('Bölgesel tür verisi bulunamadı.');return}
  $('map-region').textContent=region+' Denizi · Mevsim takvimi';
  renderSeaFish(region);
  mapInsightStatus(monthNames[new Date().getMonth()]+' ayı için mevsimsel yoğunluk listesi. Bölgesel değişkenlik gösterir; canlı balık tespiti veya av garantisi değildir.');
  const query='[out:json][timeout:18];(node(around:6500,'+a+','+b+')[man_made~"^(pier|jetty|breakwater|groyne)$"];way(around:6500,'+a+','+b+')[man_made~"^(pier|jetty|breakwater|groyne)$"];node(around:6500,'+a+','+b+')[natural~"^(reef|rock)$"];way(around:6500,'+a+','+b+')[natural~"^(reef|rock)$"];node(around:6500,'+a+','+b+')[leisure=marina];way(around:6500,'+a+','+b+')[leisure=marina];node(around:6500,'+a+','+b+')[harbour=yes];way(around:6500,'+a+','+b+')[harbour=yes];);out center tags;';
  let data;
  try{data=await queryOverpass(query);}
  catch(error){
   if(seqId!==insightSeq)return;
   $('map-hotspots').replaceChildren(safeText('p','Su alanı belirlendi; ancak yakın mera yapıları şu anda harita servisinden alınamadı.','map-insight-note'));
   mapInsightStatus('Su türü analizi tamamlandı. Mera noktaları servisi geçici olarak yanıt vermedi.');return;
  }
  if(seqId!==insightSeq)return;
  const candidates=(data.elements||[]).map(x=>{const lat=x.lat??x.center?.lat,lon=x.lon??x.center?.lon;if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;const feature=scoreShoreFeature(x.tags||{});if(!feature)return null;const distance=distanceKm(a,b,lat,lon);return {...feature,lat,lon,distance}}).filter(x=>x&&x.distance<6.5).sort((x,y)=>(y.score-y.distance*2)-(x.score-x.distance*2)).slice(0,5);
  insightLayer=L.layerGroup().addTo(map);const list=$('map-hotspots');list.replaceChildren();
  if(!candidates.length)list.append(safeText('p','Yakın çevrede OpenStreetMap üzerinde kayıtlı kıyı yapısı bulunamadı. Veri eksik olabilir.','map-insight-note'));
  candidates.forEach((p,i)=>{L.circleMarker([p.lat,p.lon],{radius:9,weight:2,color:'#fff',fillColor:'#ff9f1c',fillOpacity:.95}).addTo(insightLayer).bindTooltip('YOLTA önerisi · '+(i+1)+' · '+p.label);const item=document.createElement('button');item.type='button';item.className='map-hotspot';item.append(safeText('b',(i+1)+'. '+p.label),safeText('span',p.distance.toFixed(1)+' km · Habitat uyumu '+p.score+'/100'),safeText('small',p.reason));item.onclick=()=>{map.setView([p.lat,p.lon],15);select(p.lat,p.lon,false);$('map-coords').textContent='Önerilen nokta · '+p.lat.toFixed(4)+', '+p.lon.toFixed(4)};list.append(item)});
 }catch(e){if(seqId!==insightSeq)return;panel.hidden=false;panel.dataset.waterType='unknown';$('map-region').textContent='Su alanı doğrulanamadı';$('map-fish-list').replaceChildren(safeText('p','Harita veri servisine şu anda ulaşılamıyor. Balık türü tahmini yapılmadı. Haritada başka bir noktaya dokunarak yeniden deneyebilirsin.','map-insight-note'));$('map-hotspots').replaceChildren();mapInsightStatus('Bağlantı hatası: su kütlesi kontrolü tamamlanamadı.');$('map-status').textContent='Harita noktası seçildi; su verisi servisi yanıt vermedi.';}
}
function marker(a,b){if(!map)return;const i=L.divIcon({html:'<div style="width:18px;height:18px;border:4px solid white;background:#246bfd;border-radius:50%;box-shadow:0 2px 10px #1238"></div>',iconSize:[18,18],iconAnchor:[9,9]});if(pin)pin.setLatLng([a,b]);else pin=L.marker([a,b],{icon:i}).addTo(map)}async function select(a,b,load=true){point={lat:a,lon:b};write('point',point);$('point-label').textContent=a.toFixed(4)+', '+b.toFixed(4);$('location').textContent=$('home-location').textContent='Koordinatlar: '+a.toFixed(3)+', '+b.toFixed(3);marker(a,b);if(load)await getWeather(a,b)}function locate(){if(!navigator.geolocation)return toast('Konum desteklenmiyor.');navigator.geolocation.getCurrentPosition(p=>{const a=p.coords.latitude,b=p.coords.longitude;if(map)map.setView([a,b],12);select(a,b)},()=>toast('Konum alınamadı; haritadan nokta seç.'),{enableHighAccuracy:true,timeout:12000})}['locate','map-locate'].forEach(id=>$(id).onclick=locate);$('map-zoom-in').onclick=()=>map?map.zoomIn():toast('Harita henüz hazır değil.');$('map-style').onclick=()=>setMapMode(mapMode==='satellite'?'standard':'satellite');$('map-zoom-out').onclick=()=>map?map.zoomOut():toast('Harita henüz hazır değil.');async function json(u){const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Servis yanıtı '+r.status);return r.json()}async function getWeather(a,b){const id=++seq;forecast=null;marine=null;$('metrics').textContent='Veriler alınıyor…';$('hours').replaceChildren();$('temp').textContent='—°';$('humidity').textContent='Veri bekleniyor';$('wind').textContent='—';$('winddir').textContent='—';$('wave').textContent='—';$('current').textContent='—';const q='latitude='+a+'&longitude='+b+'&timezone=auto',urls=['https://api.open-meteo.com/v1/forecast?'+q+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl&hourly=temperature_2m,wind_speed_10m,precipitation_probability&forecast_days=2','https://marine-api.open-meteo.com/v1/marine?'+q+'&current=wave_height,wave_direction,wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction&hourly=wave_height&forecast_days=2&cell_selection=sea'];const r=await Promise.allSettled(urls.map(json));if(id!==seq)return;if(r[0].status!=='fulfilled'){forecast=null;marine=null;$('metrics').textContent='Hava tahmini alınamadı. İnternet bağlantını kontrol edip yeniden dene.';$('hours').replaceChildren();$('temp').textContent='—°';$('humidity').textContent='Veri alınamadı';$('wind').textContent='—';$('winddir').textContent='—';$('wave').textContent='—';$('current').textContent='—';toast('Hava tahmini alınamadı.');return}forecast=r[0].value;marine=r[1].status==='fulfilled'?r[1].value:null;renderWeather()}const n=(x,d=0)=>x==null?'—':Number(x).toFixed(d),dir=x=>['K','KD','D','GD','G','GB','B','KB'][Math.round((Number(x)||0)/45)%8],time=x=>new Date(x).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});function renderWeather(){const c=forecast.current,m=marine?.current||{};$('temp').textContent=n(c.temperature_2m)+'°';$('humidity').textContent='Nem %'+n(c.relative_humidity_2m);$('wind').textContent=n(c.wind_speed_10m)+' km/sa';$('winddir').textContent=dir(c.wind_direction_10m)+' yönü';$('wave').textContent=m.wave_height==null?'—':n(m.wave_height,1)+' m';$('current').textContent=m.ocean_current_velocity==null?'—':n(m.ocean_current_velocity,1)+' km/sa';const vals=[['Hava',n(c.temperature_2m,1)+' °C','Nem %'+n(c.relative_humidity_2m)],['Rüzgâr',n(c.wind_speed_10m)+' km/sa',dir(c.wind_direction_10m)],['Hamle',n(c.wind_gusts_10m)+' km/sa',''],['Basınç',n(c.pressure_msl)+' hPa',''],['Dalga',m.wave_height==null?'Veri yok':n(m.wave_height,1)+' m',dir(m.wave_direction)],['Periyot',m.wave_period==null?'Veri yok':n(m.wave_period,1)+' sn',''],['Akıntı',m.ocean_current_velocity==null?'Veri yok':n(m.ocean_current_velocity,1)+' km/sa',dir(m.ocean_current_direction)],['Deniz suyu',m.sea_surface_temperature==null?'Veri yok':n(m.sea_surface_temperature,1)+' °C','']];$('metrics').replaceChildren(...vals.map(v=>{const e=document.createElement('div');e.className='metric';e.innerHTML='<small></small><b></b><small></small>';e.children[0].textContent=v[0];e.children[1].textContent=v[1];e.children[2].textContent=v[2];return e}));const h=forecast.hourly,host=$('hours');host.replaceChildren();for(let i=0;i<Math.min(24,h.time.length);i+=2){const e=document.createElement('div');e.className='hour';e.innerHTML='<small></small><b></b><small></small>';e.children[0].textContent=time(h.time[i]);e.children[1].textContent=n(h.temperature_2m[i])+'°';e.children[2].textContent='Rüzgâr '+n(h.wind_speed_10m[i]);host.append(e)}}$('refresh-weather').onclick=()=>point?getWeather(point.lat,point.lon):toast('Önce konum seç.');$('refresh').onclick=()=>point?getWeather(point.lat,point.lon):toast('Konum seçerek başla.');$('save-spot').onclick=()=>{if(!point)return toast('Haritadan nokta seç.');const name=prompt('Mera adı:');if(name===null)return;const a=read('spots',[]);a.unshift({name:name.trim()||'Adsız mera',...point,date:new Date().toISOString()});write('spots',a);renderSpots();toast('Mera kaydedildi.')};function renderSpots(){const a=read('spots',[]),h=$('spots');h.replaceChildren();if(!a.length){h.textContent='Henüz mera eklemedin.';return}a.forEach((s,i)=>{const d=document.createElement('div');d.className='item';const t=document.createElement('b'),p=document.createElement('p'),b=document.createElement('button');t.textContent=s.name;p.textContent=s.lat.toFixed(4)+', '+s.lon.toFixed(4);b.className='secondary';b.textContent='Haritada aç';b.onclick=()=>{screen('map');setTimeout(()=>{initMap();map.setView([s.lat,s.lon],13);marker(s.lat,s.lon)},100)};d.append(t,p,b);h.append(d)})}async function addCatch(){const name=$('fish').value.trim();if(!name)return toast('Balık türünü yaz.');const x={name,length:$('length').value,weight:$('weight').value,bait:$('bait').value,note:$('note').value,date:new Date().toISOString(),point};const f=$('photo').files[0];if(f){try{x.photo=await compress(f)}catch{toast('Fotoğraf okunamadı.')}}const a=read('catches',[]);a.unshift(x);if(write('catches',a)){['fish','length','weight','bait','note','photo'].forEach(i=>$(i).value='');renderCatches();toast('Av günlüğüne kaydedildi.')}}function compress(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);const c=document.createElement('canvas'),k=Math.min(1,800/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};im.onerror=no;im.src=u})}function renderCatches(){const a=read('catches',[]),h=$('catches'),r=$('recent');h.replaceChildren();r.replaceChildren();if(!a.length){h.textContent='Henüz kayıt yok.';r.textContent='İlk avını günlüğe ekle.';return}a.forEach((x,i)=>{const d=document.createElement('div');d.className='item';const t=document.createElement('b'),p=document.createElement('p'),del=document.createElement('button');t.textContent=x.name;p.textContent=[x.length&&x.length+' cm',x.weight&&x.weight+' kg',x.bait].filter(Boolean).join(' · ');del.className='secondary';del.textContent='Sil';del.onclick=()=>{const z=read('catches',[]);z.splice(i,1);write('catches',z);renderCatches()};d.append(t,p,del);h.append(d);if(i===0){const q=document.createElement('div');q.className='item';q.textContent=x.name+' · '+new Date(x.date).toLocaleDateString('tr-TR');r.append(q)}});window.dispatchEvent(new Event('yolta:catches-updated'))}$('add').onclick=addCatch;$('backup').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,spots:read('spots',[]),catches:read('catches',[]),point:read('point',null),date:new Date().toISOString()},null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='yolta-yedek.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};$('restore').onclick=()=>$('restore-file').click();$('restore-file').onchange=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(file.size>15*1024*1024)return toast('Yedek dosyası 15 MB sınırını aşıyor.');try{const data=JSON.parse(await file.text());if(!data||!Array.isArray(data.spots)||!Array.isArray(data.catches)||data.spots.length>5000||data.catches.length>5000||!data.spots.every(x=>x&&typeof x.name==='string'&&Number.isFinite(Number(x.lat))&&Number.isFinite(Number(x.lon)))||!data.catches.every(x=>x&&typeof x.name==='string'))throw Error('invalid');if(!confirm('Mevcut mera ve av kayıtların yedekteki kayıtlarla değiştirilsin mi?'))return;const keys=['spots','catches','point'],previous=keys.map(k=>localStorage.getItem(K+k));try{localStorage.setItem(K+'spots',JSON.stringify(data.spots));localStorage.setItem(K+'catches',JSON.stringify(data.catches));if(data.point&&Number.isFinite(Number(data.point.lat))&&Number.isFinite(Number(data.point.lon)))localStorage.setItem(K+'point',JSON.stringify(data.point));else localStorage.removeItem(K+'point');point=read('point',null);renderSpots();renderCatches();toast('Yedek başarıyla geri yüklendi.')}catch(err){keys.forEach((k,i)=>previous[i]===null?localStorage.removeItem(K+k):localStorage.setItem(K+k,previous[i]));throw err}}catch(err){toast(err.message==='invalid'?'Yedek dosyası geçersiz veya desteklenmiyor.':'Yedek okunamadı; cihaz hafızası dolu olabilir.')}};function answer(q){const s=q.toLocaleLowerCase('tr-TR'),key=Object.keys(tips).find(k=>s.includes(k));if(key)return tips[key];if(/hava|rüzgâr|dalga|deniz/.test(s))return forecast?'Seçili noktada hava '+n(forecast.current.temperature_2m)+' °C, rüzgâr '+n(forecast.current.wind_speed_10m)+' km/sa. Dalga: '+(marine?.current?.wave_height==null?'veri yok':n(marine.current.wave_height,1)+' m')+'. Model tahminini yerel gözlem ve resmî uyarılarla birlikte değerlendir.':'Hava verisini yorumlamam için önce Hava sekmesinden konum seç.';if(/takım|kamış|misina|yem/.test(s))return'Hedef tür, kıyı/tekne yöntemi ve derinlik takım seçimini değiştirir. Hangi balığı hedefliyorsun?';return'Hedef balığını ve avlanma şeklini (kıyı, tekne, göl veya akarsu) yaz; yem, takım ve yöntem konusunda yardımcı olayım.'}function send(q){q=q.trim();if(!q)return;const h=$('chat'),u=document.createElement('div'),a=document.createElement('div');u.className='bubble me';u.textContent=q;a.className='bubble';a.textContent='Düşünüyorum…';h.append(u,a);$('question').value='';askAI(q,a)}async function askAI(q,a){const context=forecast?'Hava '+n(forecast.current.temperature_2m)+' °C, rüzgâr '+n(forecast.current.wind_speed_10m)+' km/sa, dalga '+(marine?.current?.wave_height??'bilinmiyor')+' m':'';try{const r=await fetch((window.YOLTA_API_BASE_URL||'')+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,context}),signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error();a.textContent=(await r.json()).answer}catch{a.textContent='(Yapay zekâya ulaşılamadı, hazır öneri) '+answer(q)}}$('ask').onclick=()=>send($('question').value);$('question').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(e.target.value)}};const guide=['Levrek','Lüfer','Çipura','İstavrit','Sazan','Palamut'];guide.forEach(k=>{const d=document.createElement('div');d.className='item';d.innerHTML='<b></b><p class="sub"></p>';d.children[0].textContent=k;d.children[1].textContent=tips[k.toLocaleLowerCase('tr-TR')];$('species').append(d)});renderSpots();renderCatches();if(point){$('location').textContent=$('home-location').textContent='Koordinatlar: '+point.lat.toFixed(3)+', '+point.lon.toFixed(3);getWeather(point.lat,point.lon)}else navigator.permissions?.query({name:'geolocation'}).then(p=>{if(p.state==='granted')locate()}).catch(()=>{});if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
const TERKOS={'Sudak':'Kışın derin kesimlerde, dibe yakın beklenir.','Turna':'Sazlık ve ot kenarlarında pusu kurar.','Yayın':'Soğukta yavaşlar; derin çukurlarda olur.','Sazan':'Soğukta derin, çamurlu dipte toplanır.','Kızılkanat':'Sazlık yanı sığ sular; güneşli öğle saatlerinde.','Çapak':'Açık ve derince kesimlerde, dipte.','Kadife':'Kışın çamurlu dipte hareketsize yakındır.'};
let lakeSeq=0;
async function lakeProfile(lat,lon){const id=++lakeSeq;$('lake-card')?.remove();const lake=await findLake(lat,lon);if(id!==lakeSeq||!lake)return;
 if(!(/terkos|durusu/i.test(lake.name||'')||(lat>41.28&&lat<41.36&&lon>28.50&&lon<28.66)))return;
 let temp='alınamadı';try{const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&daily=temperature_2m_mean&past_days=7&forecast_days=1&timezone=auto',{signal:AbortSignal.timeout(8000)});const v=(await r.json()).daily.temperature_2m_mean.filter(x=>x!=null);if(v.length)temp='yaklaşık '+Math.max(3,Math.round(v.reduce((x,y)=>x+y,0)/v.length))+' °C (ölçüm değil, son günlerin hava ortalamasından tahmin)'}catch{}
 if(id!==lakeSeq)return;const card=document.createElement('section');card.id='lake-card';card.className='map-insight';
 const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;e.style.margin='8px 0';card.append(e)};
 const month=new Date().getMonth()+1,winter=month===12||month<3;
 add('h3','Terkos (Durusu) Gölü');add('p','Su sıcaklığı: '+temp);add('p','Derinlik: gölün ortalaması 3,4 m, en derin yeri 11,5 m. Kıyıya özel derinlik verisi yok.');
 add('h4','Gölde bildirilen balıklar');
 for(const [name,where] of Object.entries(TERKOS)){const fish=fishCatalog.find(x=>x.name.startsWith(name));const banned=fish?.close?.some(c=>dateInRange(c[0],c[1],new Date()));add('p',name+(banned?' (av yasağı döneminde)':'')+(winter?' · '+where:'')+(fish?' Yem: '+fish.bait+'.':''))}
 add('p','Balık yerleri genel davranışa dayalı tahmindir. Göl İstanbul’un içme suyu kaynağıdır: gitmeden İSKİ koruma alanı ve av kurallarını kontrol et.');
 $('map-insight').after(card)}

// Public bridge for map actions originating in optional feature modules.
window.YOLTA_MAP_GOTO=(lat,lon)=>{const a=Number(lat),b=Number(lon);if(!Number.isFinite(a)||!Number.isFinite(b))return;if(map){map.setView([a,b],14);select(a,b)}else{point={lat:a,lon:b};write('point',point)}};
