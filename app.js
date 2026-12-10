const $=s=>document.querySelector(s);
const log=(msg)=>{const li=document.createElement('li');const t=document.createElement('time');t.textContent=new Date().toLocaleTimeString('es-ES',{hour12:false});li.append(t,document.createTextNode(msg));$('#logs').prepend(li);};
const toast=(s)=>{const el=$('#toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)};
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tick(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString('es-ES',{hour12:false});$('#timeBig').textContent=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});$('#dateText').textContent=d.toLocaleDateString('es-ES',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).toUpperCase()}
tick();setInterval(tick,1000);
$('#deviceModel').textContent=/Android/i.test(navigator.userAgent)?'ANDROID // '+(navigator.userAgent.match(/Android [\d.]+/)||['ANDROID'])[0]:'WEB CLIENT';
function net(){const ok=navigator.onLine;$('#network').textContent=ok?'CONNECTED':'OFFLINE';$('#deviceStatus').textContent=ok?'ONLINE':'OFFLINE';$('#netBar').style.width=ok?'100%':'12%'}
net();addEventListener('online',net);addEventListener('offline',net);
if(navigator.getBattery){navigator.getBattery().then(b=>{const draw=()=>{$('#battery').textContent=Math.round(b.level*100)+'%';$('#charging').textContent=b.charging?'CHARGING':'ON BATTERY'};draw();b.addEventListener('levelchange',draw);b.addEventListener('chargingchange',draw)}).catch(()=>{})}
let lastPosition=null;
function locate(){if(!navigator.geolocation){toast('GPS no disponible en aquest navegador');return}toast("Sol·licitant permís d'ubicació...");navigator.geolocation.getCurrentPosition(async p=>{lastPosition=p;const lat=p.coords.latitude,lon=p.coords.longitude;$('#coords').textContent=lat.toFixed(5)+' / '+lon.toFixed(5);$('#accuracy').textContent='ACCURACY ±'+Math.round(p.coords.accuracy)+' M';$('#weatherDesc').textContent='Ubicació detectada';log('GPS FIX '+lat.toFixed(3)+', '+lon.toFixed(3));await weather(lat,lon);},e=>{toast(e.code===1?"Permís d'ubicació denegat":"No s'ha pogut obtenir GPS");log('GPS ERROR '+e.message)},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})}
async function weather(lat,lon){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`);if(!r.ok)throw Error('API');const j=await r.json(),c=j.current;$('#temp').textContent=Math.round(c.temperature_2m)+'°';$('#humidity').textContent=c.relative_humidity_2m+'%';$('#wind').textContent=Math.round(c.wind_speed_10m)+' km/h';const desc={0:'CEL CLAR',1:'MAJORITÀRIAMENT CLAR',2:'PARCIALMENT NÚVOL',3:'NÚVOL',45:'BOIRA',48:'BOIRA',51:'PLUJA LLEUGERA',61:'PLUJA',63:'PLUJA MODERADA',65:'PLUJA INTENSA',71:'NEU',80:'RUIXATS',95:'TEMPESTA'};$('#weatherDesc').textContent=desc[c.weather_code]||'CONDICIONS VARIABLES';$('#weatherIcon').textContent=c.weather_code===0?'☀':c.weather_code>=61?'☂':'☁';log('WEATHER DATA UPDATED')}catch(e){$('#weatherDesc').textContent="No s'ha pogut carregar el temps";toast('Error consultant meteorologia')}}
$('#locBtn').onclick=locate;$('#weatherBtn').onclick=locate;
function openMap(){const p=lastPosition;open(p?`https://www.openstreetmap.org/?mlat=${p.coords.latitude}&mlon=${p.coords.longitude}#map=16/${p.coords.latitude}/${p.coords.longitude}`:'https://www.openstreetmap.org/#map=13/41.387/2.17','_blank','noopener');log('MAP MODULE OPENED')}
$('#openMap').onclick=openMap;
async function doShare(){if(navigator.share){try{await navigator.share({title:'CTOS Barcelona',text:'Panell CTOS al meu dispositiu.',url:location.href})}catch(e){}}else{try{await navigator.clipboard.writeText(location.href);toast('Enllaç copiat')}catch(e){toast('Compartir no disponible')}}}
function doVibrate(){if(navigator.vibrate){navigator.vibrate([80,40,80]);toast('HAPTIC PULSE')}else toast('Vibració no compatible')}
async function doContacts(){if('contacts'in navigator&&'ContactsManager'in window){try{const c=await navigator.contacts.select(['name','tel'],{multiple:true});toast(c.map(x=>x.name?.[0]||'Contacte').join(', ')||'Sense selecció');log('CONTACTS SELECTED '+c.length)}catch(e){toast('Selector cancel·lat o no compatible')}}else toast('Selector de contactes no disponible en aquest navegador.')}
function promptAndGo(prefix,label,clean){const n=prompt(label);if(!n)return;location.href=prefix+(clean?n.replace(/[^\d+]/g,''):encodeURIComponent(n))}
const internalActions={
  locate:()=>locate(), map:()=>openMap(), scan:()=>{$('#scannerPanel').scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>$('#scanBtn').click(),350);},
  share:()=>doShare(), vibrate:()=>doVibrate(), contacts:()=>doContacts(),
  phone:()=>promptAndGo('tel:','Número a trucar:',true), sms:()=>{const n=prompt('Número de destí (opcional):')||'';location.href='sms:'+(n?n.replace(/[^\d+]/g,''):'');}, email:()=>location.href='mailto:'
};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{const a=b.dataset.action;log('MODULE '+a.toUpperCase());const fn=internalActions[a]; if(fn) await fn();});

/* ===== APP CATALOG ===== */
const CATEGORIES=['Comunicació','Xarxes','Google','Microsoft','Productivitat','Multimèdia','Viatges','Compres','Menjar','Finances','Notícies','Utilitats','Salut','Esport','Desenvolupament','Catalunya','IA','Jocs','Android Apps'];
const APP_CATALOG=[
  {cat:'Comunicació',icon:'✆',label:'Telèfon',type:'internal',value:'phone'},{cat:'Comunicació',icon:'✉',label:'SMS',type:'internal',value:'sms'},{cat:'Comunicació',icon:'@',label:'Correu',type:'internal',value:'email'},{cat:'Comunicació',icon:'☺',label:'Contactes',type:'internal',value:'contacts'},
  {cat:'Comunicació',icon:'✦',label:'WhatsApp',type:'scheme',value:'whatsapp://send',package:'com.whatsapp',fallback:'https://wa.me/'},{cat:'Comunicació',icon:'✈',label:'Telegram',type:'scheme',value:'tg://',package:'org.telegram.messenger',fallback:'https://web.telegram.org/'},{cat:'Comunicació',icon:'◈',label:'Signal',type:'scheme',value:'sgnl://',package:'org.thoughtcrime.securesms',fallback:'https://signal.org/'},{cat:'Comunicació',icon:'💬',label:'Messenger',type:'scheme',value:'fb-messenger://',package:'com.facebook.orca',fallback:'https://www.messenger.com/'},
  {cat:'Comunicació',icon:'☏',label:'Discord',type:'url',value:'https://discord.com/app'},{cat:'Comunicació',icon:'⌂',label:'Slack',type:'url',value:'https://app.slack.com/'},{cat:'Comunicació',icon:'👥',label:'Teams',type:'url',value:'https://teams.microsoft.com/'},{cat:'Comunicació',icon:'📹',label:'Zoom',type:'url',value:'https://app.zoom.us/'},
  {cat:'Comunicació',icon:'📞',label:'Google Meet',type:'url',value:'https://meet.google.com/'},{cat:'Comunicació',icon:'🟢',label:'Skype',type:'url',value:'https://web.skype.com/'},{cat:'Comunicació',icon:'🧵',label:'Threads',type:'url',value:'https://www.threads.net/'},{cat:'Comunicació',icon:'📮',label:'Gmail',type:'url',value:'https://mail.google.com/'},
  {cat:'Comunicació',icon:'📧',label:'Outlook',type:'url',value:'https://outlook.live.com/'},{cat:'Comunicació',icon:'🔒',label:'Proton Mail',type:'url',value:'https://mail.proton.me/'},{cat:'Comunicació',icon:'📨',label:'Yahoo Mail',type:'url',value:'https://mail.yahoo.com/'},{cat:'Comunicació',icon:'📬',label:'Tutanota',type:'url',value:'https://app.tuta.com/'},

  {cat:'Xarxes',icon:'◉',label:'Instagram',type:'scheme',value:'instagram://app',package:'com.instagram.android',fallback:'https://www.instagram.com/'},{cat:'Xarxes',icon:'f',label:'Facebook',type:'scheme',value:'fb://facewebmodal/f?href=https://www.facebook.com/',package:'com.facebook.katana',fallback:'https://www.facebook.com/'},{cat:'Xarxes',icon:'X',label:'X / Twitter',type:'scheme',value:'twitter://',package:'com.twitter.android',fallback:'https://x.com/'},{cat:'Xarxes',icon:'in',label:'LinkedIn',type:'scheme',value:'linkedin://',package:'com.linkedin.android',fallback:'https://www.linkedin.com/'},
  {cat:'Xarxes',icon:'▶',label:'YouTube',type:'scheme',value:'vnd.youtube://',package:'com.google.android.youtube',fallback:'https://www.youtube.com/'},{cat:'Xarxes',icon:'♪',label:'TikTok',type:'scheme',value:'snssdk1233://',package:'com.zhiliaoapp.musically',fallback:'https://www.tiktok.com/'},{cat:'Xarxes',icon:'📌',label:'Pinterest',type:'scheme',value:'pinterest://',package:'com.pinterest',fallback:'https://www.pinterest.com/'},{cat:'Xarxes',icon:'👻',label:'Snapchat',type:'scheme',value:'snapchat://',package:'com.snapchat.android',fallback:'https://www.snapchat.com/'},
  {cat:'Xarxes',icon:'🦋',label:'Bluesky',type:'url',value:'https://bsky.app/'},{cat:'Xarxes',icon:'🐘',label:'Mastodon',type:'url',value:'https://mastodon.social/'},{cat:'Xarxes',icon:'🤖',label:'Reddit',type:'url',value:'https://www.reddit.com/'},{cat:'Xarxes',icon:'📺',label:'Twitch',type:'url',value:'https://www.twitch.tv/'},
  {cat:'Xarxes',icon:'🎮',label:'Kick',type:'url',value:'https://kick.com/'},{cat:'Xarxes',icon:'📷',label:'BeReal',type:'url',value:'https://bereal.com/'},{cat:'Xarxes',icon:'💼',label:'Glassdoor',type:'url',value:'https://www.glassdoor.com/'},{cat:'Xarxes',icon:'🌐',label:'Tumblr',type:'url',value:'https://www.tumblr.com/'},

  {cat:'Google',icon:'G',label:'Google',type:'url',value:'https://www.google.com/'},{cat:'Google',icon:'▦',label:'Calendar',type:'url',value:'https://calendar.google.com/'},{cat:'Google',icon:'◫',label:'Drive',type:'url',value:'https://drive.google.com/'},{cat:'Google',icon:'📄',label:'Docs',type:'url',value:'https://docs.google.com/'},
  {cat:'Google',icon:'📊',label:'Sheets',type:'url',value:'https://sheets.google.com/'},{cat:'Google',icon:'📽',label:'Slides',type:'url',value:'https://slides.google.com/'},{cat:'Google',icon:'🖼',label:'Photos',type:'url',value:'https://photos.google.com/'},{cat:'Google',icon:'⌖',label:'Google Maps',type:'scheme',value:'geo:0,0?q=Barcelona',package:'com.google.android.apps.maps',fallback:'https://www.google.com/maps'},
  {cat:'Google',icon:'📰',label:'Google News',type:'url',value:'https://news.google.com/'},{cat:'Google',icon:'文',label:'Translate',type:'url',value:'https://translate.google.com/'},{cat:'Google',icon:'🔑',label:'Passwords',type:'url',value:'https://passwords.google.com/'},{cat:'Google',icon:'🛡',label:'My Account',type:'url',value:'https://myaccount.google.com/'},
  {cat:'Google',icon:'🎵',label:'YouTube Music',type:'url',value:'https://music.youtube.com/'},{cat:'Google',icon:'🏪',label:'Play Store',type:'url',value:'https://play.google.com/'},{cat:'Google',icon:'📓',label:'Keep',type:'url',value:'https://keep.google.com/'},{cat:'Google',icon:'📋',label:'Forms',type:'url',value:'https://forms.google.com/'},
  {cat:'Google',icon:'🔎',label:'Google Lens',type:'url',value:'https://lens.google.com/'},{cat:'Google',icon:'🏠',label:'Google Home',type:'url',value:'https://home.google.com/'},{cat:'Google',icon:'💳',label:'Google Wallet',type:'url',value:'https://wallet.google.com/'},{cat:'Google',icon:'🤖',label:'Gemini',type:'url',value:'https://gemini.google.com/'},
  {cat:'Google',icon:'🧭',label:'Chrome Web Store',type:'url',value:'https://chromewebstore.google.com/'},{cat:'Google',icon:'🎓',label:'Classroom',type:'url',value:'https://classroom.google.com/'},{cat:'Google',icon:'📹',label:'YouTube Studio',type:'url',value:'https://studio.youtube.com/'},{cat:'Google',icon:'📢',label:'Google Ads',type:'url',value:'https://ads.google.com/'},

  {cat:'Microsoft',icon:'M',label:'Microsoft 365',type:'url',value:'https://www.microsoft365.com/'},{cat:'Microsoft',icon:'☁',label:'OneDrive',type:'url',value:'https://onedrive.live.com/'},{cat:'Microsoft',icon:'W',label:'Word',type:'url',value:'https://www.office.com/launch/word'},{cat:'Microsoft',icon:'Xl',label:'Excel',type:'url',value:'https://www.office.com/launch/excel'},
  {cat:'Microsoft',icon:'P',label:'PowerPoint',type:'url',value:'https://www.office.com/launch/powerpoint'},{cat:'Microsoft',icon:'N',label:'OneNote',type:'url',value:'https://www.onenote.com/'},{cat:'Microsoft',icon:'📋',label:'To Do',type:'url',value:'https://to-do.live.com/'},{cat:'Microsoft',icon:'🤖',label:'Copilot',type:'url',value:'https://copilot.microsoft.com/'},
  {cat:'Microsoft',icon:'🔗',label:'SharePoint',type:'url',value:'https://www.office.com/launch/sharepoint'},{cat:'Microsoft',icon:'👥',label:'Teams Web',type:'url',value:'https://teams.microsoft.com/'},

  {cat:'Productivitat',icon:'✎',label:'Canva',type:'url',value:'https://www.canva.com/'},{cat:'Productivitat',icon:'📝',label:'Notion',type:'url',value:'https://www.notion.so/'},{cat:'Productivitat',icon:'📐',label:'Figma',type:'url',value:'https://www.figma.com/'},{cat:'Productivitat',icon:'📋',label:'Trello',type:'url',value:'https://trello.com/'},
  {cat:'Productivitat',icon:'🧩',label:'Asana',type:'url',value:'https://app.asana.com/'},{cat:'Productivitat',icon:'📌',label:'ClickUp',type:'url',value:'https://app.clickup.com/'},{cat:'Productivitat',icon:'📦',label:'Dropbox',type:'url',value:'https://www.dropbox.com/'},{cat:'Productivitat',icon:'🗂',label:'Box',type:'url',value:'https://app.box.com/'},
  {cat:'Productivitat',icon:'🖨',label:'Adobe Acrobat',type:'url',value:'https://acrobat.adobe.com/'},{cat:'Productivitat',icon:'✍',label:'DocuSign',type:'url',value:'https://app.docusign.com/'},{cat:'Productivitat',icon:'📅',label:'Calendly',type:'url',value:'https://calendly.com/'},{cat:'Productivitat',icon:'🔗',label:'Bitly',type:'url',value:'https://bitly.com/'},
  {cat:'Productivitat',icon:'📑',label:'Miro',type:'url',value:'https://miro.com/'},{cat:'Productivitat',icon:'🗃',label:'Airtable',type:'url',value:'https://airtable.com/'},{cat:'Productivitat',icon:'🧾',label:'Evernote',type:'url',value:'https://www.evernote.com/'},{cat:'Productivitat',icon:'📖',label:'Obsidian Publish',type:'url',value:'https://publish.obsidian.md/'},

  {cat:'Multimèdia',icon:'🎧',label:'Spotify',type:'scheme',value:'spotify://',package:'com.spotify.music',fallback:'https://open.spotify.com/'},{cat:'Multimèdia',icon:'🍎',label:'Apple Music',type:'url',value:'https://music.apple.com/'},{cat:'Multimèdia',icon:'☁',label:'SoundCloud',type:'url',value:'https://soundcloud.com/'},{cat:'Multimèdia',icon:'🎬',label:'Netflix',type:'url',value:'https://www.netflix.com/'},
  {cat:'Multimèdia',icon:'🏰',label:'Disney+',type:'url',value:'https://www.disneyplus.com/'},{cat:'Multimèdia',icon:'📦',label:'Prime Video',type:'url',value:'https://www.primevideo.com/'},{cat:'Multimèdia',icon:'🎞',label:'HBO Max',type:'url',value:'https://www.max.com/'},{cat:'Multimèdia',icon:'🎥',label:'Filmin',type:'url',value:'https://www.filmin.es/'},
  {cat:'Multimèdia',icon:'📻',label:'TVC Play',type:'url',value:'https://www.3cat.cat/3cat/directes/tv3/'},{cat:'Multimèdia',icon:'📡',label:'RTVE Play',type:'url',value:'https://www.rtve.es/play/'},{cat:'Multimèdia',icon:'🎙',label:'Podcasts Google',type:'url',value:'https://podcasts.google.com/'},{cat:'Multimèdia',icon:'📸',label:'Google Fotos',type:'url',value:'https://photos.google.com/'},
  {cat:'Multimèdia',icon:'📺',label:'Movistar+',type:'url',value:'https://ver.movistarplus.es/'},{cat:'Multimèdia',icon:'🎵',label:'Deezer',type:'url',value:'https://www.deezer.com/'},{cat:'Multimèdia',icon:'📻',label:'iVoox',type:'url',value:'https://www.ivoox.com/'},{cat:'Multimèdia',icon:'🎤',label:'Karaoke YouTube',type:'url',value:'https://www.youtube.com/results?search_query=karaoke'},

  {cat:'Viatges',icon:'⌖',label:'Google Maps',type:'scheme',value:'geo:0,0?q=Barcelona',package:'com.google.android.apps.maps',fallback:'https://www.google.com/maps'},{cat:'Viatges',icon:'🗺',label:'Waze',type:'scheme',value:'waze://',package:'com.waze',fallback:'https://www.waze.com/live-map'},{cat:'Viatges',icon:'🚕',label:'Uber',type:'scheme',value:'uber://',package:'com.ubercab',fallback:'https://m.uber.com/'},{cat:'Viatges',icon:'🚗',label:'Cabify',type:'scheme',value:'cabify://',package:'com.cabify.rider',fallback:'https://cabify.com/'},
  {cat:'Viatges',icon:'✈',label:'Booking',type:'url',value:'https://www.booking.com/'},{cat:'Viatges',icon:'🏠',label:'Airbnb',type:'url',value:'https://www.airbnb.com/'},{cat:'Viatges',icon:'🏨',label:'Hotels',type:'url',value:'https://www.hotels.com/'},{cat:'Viatges',icon:'🌍',label:'Tripadvisor',type:'url',value:'https://www.tripadvisor.com/'},
  {cat:'Viatges',icon:'🚆',label:'Renfe',type:'url',value:'https://www.renfe.com/'},{cat:'Viatges',icon:'🚄',label:'Omio',type:'url',value:'https://www.omio.com/'},{cat:'Viatges',icon:'🚌',label:'TMB Barcelona',type:'url',value:'https://www.tmb.cat/'},{cat:'Viatges',icon:'🚇',label:'Google Transit',type:'url',value:'https://www.google.com/maps/dir/?travelmode=transit'},
  {cat:'Viatges',icon:'🅿',label:'Parkimeter',type:'url',value:'https://parkimeter.es/'},{cat:'Viatges',icon:'⛽',label:'Gasolineras',type:'url',value:'https://www.google.com/maps/search/gasolinera+cerca'},{cat:'Viatges',icon:'☀',label:'Meteo/GPS',type:'internal',value:'locate'},{cat:'Viatges',icon:'📍',label:'Obrir Mapa',type:'internal',value:'map'},
  {cat:'Viatges',icon:'🛫',label:'Skyscanner',type:'url',value:'https://www.skyscanner.es/'},{cat:'Viatges',icon:'🚲',label:'Bicing',type:'url',value:'https://www.bicing.barcelona/'},

  {cat:'Compres',icon:'🛒',label:'Amazon',type:'scheme',value:'com.amazon.mobile.shopping://',package:'com.amazon.mShop.android.shopping',fallback:'https://www.amazon.es/'},{cat:'Compres',icon:'🛍',label:'AliExpress',type:'url',value:'https://www.aliexpress.com/'},{cat:'Compres',icon:'🏷',label:'Wallapop',type:'url',value:'https://es.wallapop.com/'},{cat:'Compres',icon:'👗',label:'Shein',type:'url',value:'https://www.shein.com/'},
  {cat:'Compres',icon:'🍔',label:'Glovo',type:'url',value:'https://glovoapp.com/'},{cat:'Compres',icon:'🥡',label:'Uber Eats',type:'url',value:'https://www.ubereats.com/'},{cat:'Compres',icon:'🍕',label:'Just Eat',type:'url',value:'https://www.just-eat.es/'},{cat:'Compres',icon:'🛒',label:'Mercadona',type:'url',value:'https://tienda.mercadona.es/'},
  {cat:'Compres',icon:'🏬',label:'El Corte Inglés',type:'url',value:'https://www.elcorteingles.es/'},{cat:'Compres',icon:'📦',label:'eBay',type:'url',value:'https://www.ebay.es/'},{cat:'Compres',icon:'👟',label:'Zalando',type:'url',value:'https://www.zalando.es/'},{cat:'Compres',icon:'🔧',label:'Leroy Merlin',type:'url',value:'https://www.leroymerlin.es/'},
  {cat:'Compres',icon:'🍏',label:'Carrefour',type:'url',value:'https://www.carrefour.es/'},{cat:'Compres',icon:'🏪',label:'Ikea',type:'url',value:'https://www.ikea.com/es/'},{cat:'Compres',icon:'💻',label:'PcComponentes',type:'url',value:'https://www.pccomponentes.com/'},{cat:'Compres',icon:'🎁',label:'Decathlon',type:'url',value:'https://www.decathlon.es/'},

  {cat:'Finances',icon:'🏦',label:'CaixaBank',type:'url',value:'https://www.caixabank.es/'},{cat:'Finances',icon:'🏦',label:'BBVA',type:'url',value:'https://www.bbva.es/'},{cat:'Finances',icon:'🏦',label:'Santander',type:'url',value:'https://www.bancosantander.es/'},{cat:'Finances',icon:'🏦',label:'Sabadell',type:'url',value:'https://www.bancsabadell.com/'},
  {cat:'Finances',icon:'💳',label:'PayPal',type:'url',value:'https://www.paypal.com/'},{cat:'Finances',icon:'📈',label:'Revolut',type:'url',value:'https://www.revolut.com/'},{cat:'Finances',icon:'💶',label:'Wise',type:'url',value:'https://wise.com/'},{cat:'Finances',icon:'₿',label:'Binance',type:'url',value:'https://www.binance.com/'},
  {cat:'Finances',icon:'📊',label:'Coinbase',type:'url',value:'https://www.coinbase.com/'},{cat:'Finances',icon:'💹',label:'TradingView',type:'url',value:'https://www.tradingview.com/'},{cat:'Finances',icon:'🧾',label:'Bizum info',type:'url',value:'https://bizum.es/'},{cat:'Finances',icon:'🏦',label:'ING',type:'url',value:'https://www.ing.es/'},

  {cat:'Notícies',icon:'📰',label:'Google News',type:'url',value:'https://news.google.com/'},{cat:'Notícies',icon:'🗞',label:'El País',type:'url',value:'https://elpais.com/'},{cat:'Notícies',icon:'🗞',label:'La Vanguardia',type:'url',value:'https://www.lavanguardia.com/'},{cat:'Notícies',icon:'🗞',label:'El Periódico',type:'url',value:'https://www.elperiodico.com/'},
  {cat:'Notícies',icon:'📻',label:'RAC1',type:'url',value:'https://www.rac1.cat/'},{cat:'Notícies',icon:'📺',label:'3Cat',type:'url',value:'https://www.3cat.cat/'},{cat:'Notícies',icon:'🗞',label:'Ara',type:'url',value:'https://www.ara.cat/'},{cat:'Notícies',icon:'🌐',label:'BBC',type:'url',value:'https://www.bbc.com/'},{cat:'Notícies',icon:'🗞',label:'Reuters',type:'url',value:'https://www.reuters.com/'},{cat:'Notícies',icon:'🗞',label:'The Guardian',type:'url',value:'https://www.theguardian.com/'},

  {cat:'Utilitats',icon:'⌖',label:'Ubicació',type:'internal',value:'locate'},{cat:'Utilitats',icon:'◎',label:'Escàner QR',type:'internal',value:'scan'},{cat:'Utilitats',icon:'↗',label:'Compartir',type:'internal',value:'share'},{cat:'Utilitats',icon:'⚡',label:'Vibració',type:'internal',value:'vibrate'},
  {cat:'Utilitats',icon:'🗺',label:'Mapa',type:'internal',value:'map'},{cat:'Utilitats',icon:'☁',label:'El Temps',type:'url',value:'https://www.eltiempo.es/'},{cat:'Utilitats',icon:'🔍',label:'Google Search',type:'url',value:'https://www.google.com/'},{cat:'Utilitats',icon:'🧮',label:'Calculadora',type:'url',value:'https://www.google.com/search?q=calculadora'},
  {cat:'Utilitats',icon:'⏱',label:'Cronòmetre',type:'url',value:'https://www.google.com/search?q=cronometre'},{cat:'Utilitats',icon:'📏',label:'Conversor',type:'url',value:'https://www.google.com/search?q=conversor+unitats'},{cat:'Utilitats',icon:'🔐',label:'Bitwarden',type:'url',value:'https://vault.bitwarden.com/'},{cat:'Utilitats',icon:'📝',label:'Google Keep',type:'url',value:'https://keep.google.com/'},
  {cat:'Utilitats',icon:'📁',label:'Drive Files',type:'url',value:'https://drive.google.com/'},{cat:'Utilitats',icon:'⚙',label:'Speedtest',type:'url',value:'https://www.speedtest.net/'},{cat:'Utilitats',icon:'📶',label:'Fast.com',type:'url',value:'https://fast.com/'},{cat:'Utilitats',icon:'🔦',label:'Pantalla blanca',type:'url',value:'https://www.google.com/search?q=white+screen'},

  {cat:'Salut',icon:'💪',label:'Google Fit',type:'url',value:'https://www.google.com/fit/'},{cat:'Salut',icon:'🧘',label:'Calm',type:'url',value:'https://www.calm.com/'},{cat:'Salut',icon:'🏥',label:'La Meva Salut',type:'url',value:'https://lamevasalut.gencat.cat/'},{cat:'Salut',icon:'💊',label:'Farmàcies',type:'url',value:'https://www.google.com/maps/search/farmacia+cerca'},
  {cat:'Salut',icon:'🥗',label:'MyFitnessPal',type:'url',value:'https://www.myfitnesspal.com/'},{cat:'Salut',icon:'🚴',label:'Strava',type:'url',value:'https://www.strava.com/'},{cat:'Salut',icon:'😴',label:'Sleep',type:'url',value:'https://www.google.com/search?q=sleep+sounds'},{cat:'Salut',icon:'🫀',label:'Salut Google',type:'url',value:'https://health.google/'},

  {cat:'Desenvolupament',icon:'🐙',label:'GitHub',type:'url',value:'https://github.com/'},{cat:'Desenvolupament',icon:'🧪',label:'GitLab',type:'url',value:'https://gitlab.com/'},{cat:'Desenvolupament',icon:'▲',label:'Vercel',type:'url',value:'https://vercel.com/'},{cat:'Desenvolupament',icon:'☁',label:'Cloudflare',type:'url',value:'https://dash.cloudflare.com/'},
  {cat:'Desenvolupament',icon:'📚',label:'Stack Overflow',type:'url',value:'https://stackoverflow.com/'},{cat:'Desenvolupament',icon:'📦',label:'npm',type:'url',value:'https://www.npmjs.com/'},{cat:'Desenvolupament',icon:'🤗',label:'Hugging Face',type:'url',value:'https://huggingface.co/'},{cat:'Desenvolupament',icon:'🧠',label:'ChatGPT',type:'url',value:'https://chatgpt.com/'},
  {cat:'Desenvolupament',icon:'⌨',label:'CodePen',type:'url',value:'https://codepen.io/'},{cat:'Desenvolupament',icon:'⚡',label:'JSFiddle',type:'url',value:'https://jsfiddle.net/'},{cat:'Desenvolupament',icon:'🔧',label:'DevTools Docs',type:'url',value:'https://developer.chrome.com/docs/devtools'},{cat:'Desenvolupament',icon:'🌐',label:'MDN',type:'url',value:'https://developer.mozilla.org/'},

  {cat:'Catalunya',icon:'🏛',label:'Gencat',type:'url',value:'https://web.gencat.cat/'},{cat:'Catalunya',icon:'🏙',label:'Ajuntament BCN',type:'url',value:'https://ajuntament.barcelona.cat/'},{cat:'Catalunya',icon:'🚇',label:'TMB',type:'url',value:'https://www.tmb.cat/'},{cat:'Catalunya',icon:'🚆',label:'FGC',type:'url',value:'https://www.fgc.cat/'},
  {cat:'Catalunya',icon:'📺',label:'3Cat',type:'url',value:'https://www.3cat.cat/'},{cat:'Catalunya',icon:'📻',label:'Catalunya Ràdio',type:'url',value:'https://www.3cat.cat/3cat/directes/catalunya-radio/'},{cat:'Catalunya',icon:'🅿',label:'Àrea Verda BCN',type:'url',value:'https://areaverda.bcn.cat/'},{cat:'Catalunya',icon:'📄',label:'Tràmits Gencat',type:'url',value:'https://tramits.gencat.cat/'},
  {cat:'Catalunya',icon:'🚌',label:'Rodalies',type:'url',value:'https://rodalies.gencat.cat/'},{cat:'Catalunya',icon:'🏥',label:'CatSalut',type:'url',value:'https://catsalut.gencat.cat/'},{cat:'Catalunya',icon:'🎓',label:'Educació Gencat',type:'url',value:'https://educacio.gencat.cat/'},{cat:'Catalunya',icon:'📮',label:'La Meva Carpeta',type:'url',value:'https://lamevacarpeta.gencat.cat/'},

  {cat:'IA',icon:'🤖',label:'ChatGPT',type:'url',value:'https://chatgpt.com/'},{cat:'IA',icon:'✨',label:'Gemini',type:'url',value:'https://gemini.google.com/'},{cat:'IA',icon:'🧠',label:'Claude',type:'url',value:'https://claude.ai/'},{cat:'IA',icon:'🔎',label:'Perplexity',type:'url',value:'https://www.perplexity.ai/'},
  {cat:'IA',icon:'🎨',label:'Copilot',type:'url',value:'https://copilot.microsoft.com/'},{cat:'IA',icon:'🖼',label:'Leonardo AI',type:'url',value:'https://leonardo.ai/'},{cat:'IA',icon:'🎬',label:'Runway',type:'url',value:'https://runwayml.com/'},{cat:'IA',icon:'🔊',label:'ElevenLabs',type:'url',value:'https://elevenlabs.io/'},
  {cat:'IA',icon:'✍',label:'Poe',type:'url',value:'https://poe.com/'},{cat:'IA',icon:'🌞',label:'Mistral',type:'url',value:'https://chat.mistral.ai/'},{cat:'IA',icon:'🔬',label:'DeepSeek',type:'url',value:'https://chat.deepseek.com/'},{cat:'IA',icon:'🧩',label:'HuggingChat',type:'url',value:'https://huggingface.co/chat/'},

  {cat:'Jocs',icon:'🎮',label:'Twitch',type:'url',value:'https://www.twitch.tv/'},{cat:'Jocs',icon:'🕹',label:'Steam',type:'url',value:'https://store.steampowered.com/'},{cat:'Jocs',icon:'🎯',label:'Epic Games',type:'url',value:'https://store.epicgames.com/'},{cat:'Jocs',icon:'👾',label:'Xbox Cloud',type:'url',value:'https://www.xbox.com/play'},
  {cat:'Jocs',icon:'♟',label:'Chess.com',type:'url',value:'https://www.chess.com/'},{cat:'Jocs',icon:'🧩',label:'Lichess',type:'url',value:'https://lichess.org/'},{cat:'Jocs',icon:'🎲',label:'Board Game Arena',type:'url',value:'https://boardgamearena.com/'},{cat:'Jocs',icon:'🟩',label:'Wordle',type:'url',value:'https://www.nytimes.com/games/wordle/index.html'},
  {cat:'Android Apps',icon:'📞',label:'Telèfon (app)',type:'intent',value:'',package:'com.google.android.dialer',fallback:''},
  {cat:'Android Apps',icon:'💬',label:'Missatges (app)',type:'intent',value:'',package:'com.google.android.apps.messaging',fallback:''},
  {cat:'Android Apps',icon:'📷',label:'Càmera (app)',type:'intent',value:'',package:'com.google.android.GoogleCamera',fallback:''},
  {cat:'Android Apps',icon:'🖼',label:'Fotos (app)',type:'intent',value:'',package:'com.google.android.apps.photos',fallback:'https://photos.google.com/'},
  {cat:'Android Apps',icon:'⚙',label:'Ajustos (app)',type:'intent',value:'intent:#Intent;action=android.settings.SETTINGS;end',package:'com.android.settings',fallback:''},
  {cat:'Android Apps',icon:'🕐',label:'Rellotge (app)',type:'intent',value:'',package:'com.google.android.deskclock',fallback:''},
  {cat:'Android Apps',icon:'📅',label:'Calendari (app)',type:'intent',value:'',package:'com.google.android.calendar',fallback:'https://calendar.google.com/'},
  {cat:'Android Apps',icon:'🧮',label:'Calculadora (app)',type:'intent',value:'',package:'com.google.android.calculator',fallback:''},
  {cat:'Android Apps',icon:'📁',label:'Fitxers (app)',type:'intent',value:'',package:'com.google.android.documentsui',fallback:''},
  {cat:'Android Apps',icon:'▶',label:'YouTube (app)',type:'scheme',value:'vnd.youtube://',package:'com.google.android.youtube',fallback:'https://www.youtube.com/'},
  {cat:'Android Apps',icon:'🎧',label:'Spotify (app)',type:'scheme',value:'spotify://',package:'com.spotify.music',fallback:'https://open.spotify.com/'},
  {cat:'Android Apps',icon:'✦',label:'WhatsApp (app)',type:'scheme',value:'whatsapp://send',package:'com.whatsapp',fallback:'https://wa.me/'},
  {cat:'Android Apps',icon:'◉',label:'Instagram (app)',type:'scheme',value:'instagram://app',package:'com.instagram.android',fallback:'https://www.instagram.com/'},
  {cat:'Android Apps',icon:'📍',label:'Maps (app)',type:'scheme',value:'geo:0,0?q=Barcelona',package:'com.google.android.apps.maps',fallback:'https://www.google.com/maps'},
  {cat:'Android Apps',icon:'🛒',label:'Play Store (app)',type:'scheme',value:'market://search?q=',package:'com.android.vending',fallback:'https://play.google.com/'},
  {cat:'Android Apps',icon:'📧',label:'Gmail (app)',type:'scheme',value:'googlegmail://',package:'com.google.android.gm',fallback:'https://mail.google.com/'},
  {cat:'Android Apps',icon:'🌐',label:'Chrome (app)',type:'intent',value:'',package:'com.android.chrome',fallback:'https://www.google.com/'},
  {cat:'Android Apps',icon:'🎵',label:'YouTube Music (app)',type:'scheme',value:'youtubemusic://',package:'com.google.android.apps.youtube.music',fallback:'https://music.youtube.com/'},
  {cat:'Android Apps',icon:'☁',label:'Drive (app)',type:'intent',value:'',package:'com.google.android.apps.docs',fallback:'https://drive.google.com/'},
  {cat:'Android Apps',icon:'📺',label:'Netflix (app)',type:'scheme',value:'nflx://',package:'com.netflix.mediaclient',fallback:'https://www.netflix.com/'},
  {cat:'Android Apps',icon:'📘',label:'Facebook (app)',type:'scheme',value:'fb://',package:'com.facebook.katana',fallback:'https://www.facebook.com/'},
  {cat:'Android Apps',icon:'💬',label:'Telegram (app)',type:'scheme',value:'tg://',package:'org.telegram.messenger',fallback:'https://web.telegram.org/'},
  {cat:'Android Apps',icon:'🎮',label:'Discord (app)',type:'scheme',value:'discord://',package:'com.discord',fallback:'https://discord.com/app'},
  {cat:'Android Apps',icon:'🗺',label:'Waze (app)',type:'scheme',value:'waze://',package:'com.waze',fallback:'https://www.waze.com/'},
  {cat:'Android Apps',icon:'🏦',label:'CaixaBank (app)',type:'intent',value:'',package:'es.lacaixa.mobile.android.newwapicon',fallback:'https://www.caixabank.es/'},
  {cat:'Android Apps',icon:'🏦',label:'BBVA (app)',type:'intent',value:'',package:'com.bbva.bbvacontigo',fallback:'https://www.bbva.es/'},
  {cat:'Android Apps',icon:'📦',label:'Amazon (app)',type:'scheme',value:'com.amazon.mobile.shopping://',package:'com.amazon.mShop.android.shopping',fallback:'https://www.amazon.es/'},
  {cat:'Android Apps',icon:'🎵',label:'TikTok (app)',type:'scheme',value:'snssdk1233://',package:'com.zhiliaoapp.musically',fallback:'https://www.tiktok.com/'},
  {cat:'Android Apps',icon:'🐦',label:'X (app)',type:'scheme',value:'twitter://',package:'com.twitter.android',fallback:'https://x.com/'},
  {cat:'Android Apps',icon:'💼',label:'LinkedIn (app)',type:'scheme',value:'linkedin://',package:'com.linkedin.android',fallback:'https://www.linkedin.com/'},
  {cat:'Android Apps',icon:'📧',label:'Outlook (app)',type:'intent',value:'',package:'com.microsoft.office.outlook',fallback:'https://outlook.live.com/'},
  {cat:'Android Apps',icon:'👥',label:'Teams (app)',type:'intent',value:'',package:'com.microsoft.teams',fallback:'https://teams.microsoft.com/'},
  {cat:'Android Apps',icon:'📹',label:'Zoom (app)',type:'intent',value:'',package:'us.zoom.videomeetings',fallback:'https://app.zoom.us/'},
  {cat:'Android Apps',icon:'📌',label:'Pinterest (app)',type:'scheme',value:'pinterest://',package:'com.pinterest',fallback:'https://www.pinterest.com/'},
  {cat:'Android Apps',icon:'🤖',label:'Reddit (app)',type:'scheme',value:'reddit://',package:'com.reddit.frontpage',fallback:'https://www.reddit.com/'},
  {cat:'Android Apps',icon:'👻',label:'Snapchat (app)',type:'scheme',value:'snapchat://',package:'com.snapchat.android',fallback:'https://www.snapchat.com/'},
  {cat:'Android Apps',icon:'🧵',label:'Threads (app)',type:'scheme',value:'barcelona://',package:'com.instagram.barcelona',fallback:'https://www.threads.net/'},
  {cat:'Android Apps',icon:'🎬',label:'CapCut (app)',type:'intent',value:'',package:'com.lemon.lvoverseas',fallback:'https://www.capcut.com/'},
  {cat:'Android Apps',icon:'🛍',label:'AliExpress (app)',type:'intent',value:'',package:'com.alibaba.aliexpresshd',fallback:'https://www.aliexpress.com/'},
  {cat:'Android Apps',icon:'🏷',label:'Wallapop (app)',type:'intent',value:'',package:'com.wallapop',fallback:'https://es.wallapop.com/'},
  {cat:'Android Apps',icon:'🍔',label:'Glovo (app)',type:'intent',value:'',package:'com.glovo',fallback:'https://glovoapp.com/'},
  {cat:'Android Apps',icon:'🚕',label:'Uber (app)',type:'scheme',value:'uber://',package:'com.ubercab',fallback:'https://m.uber.com/'},
  {cat:'Android Apps',icon:'🏠',label:'Airbnb (app)',type:'intent',value:'',package:'com.airbnb.android',fallback:'https://www.airbnb.com/'},
  {cat:'Android Apps',icon:'💳',label:'PayPal (app)',type:'intent',value:'',package:'com.paypal.android.p2pmobile',fallback:'https://www.paypal.com/'},
  {cat:'Android Apps',icon:'📈',label:'Revolut (app)',type:'intent',value:'',package:'com.revolut.revolut',fallback:'https://www.revolut.com/'},
  {cat:'Android Apps',icon:'🏦',label:'ING (app)',type:'intent',value:'',package:'www.ingdirect.nativeframe',fallback:'https://www.ing.es/'},
  {cat:'Android Apps',icon:'🏦',label:'Santander (app)',type:'intent',value:'',package:'es.bancosantander.apps',fallback:'https://www.bancosantander.es/'},
  {cat:'Android Apps',icon:'🎵',label:'Shazam (app)',type:'intent',value:'',package:'com.shazam.android',fallback:'https://www.shazam.com/'},
  {cat:'Android Apps',icon:'🗒',label:'Notes/Keep (app)',type:'intent',value:'',package:'com.google.android.keep',fallback:'https://keep.google.com/'},
  {cat:'Menjar',icon:'🍔',label:'Glovo (app)',type:'intent',value:'',package:'com.glovo',fallback:'https://glovoapp.com/'},
  {cat:'Menjar',icon:'🥡',label:'Uber Eats',type:'intent',value:'',package:'com.ubercab.eats',fallback:'https://www.ubereats.com/'},
  {cat:'Menjar',icon:'🍕',label:'Just Eat (app)',type:'intent',value:'',package:'com.justeat.app.es',fallback:'https://www.just-eat.es/'},
  {cat:'Menjar',icon:'🛵',label:'Deliveroo',type:'url',value:'https://deliveroo.es/'},

  {cat:'Finances',icon:'💸',label:'Revolut (app)',type:'intent',value:'',package:'com.revolut.revolut',fallback:'https://www.revolut.com/'},
  {cat:'Finances',icon:'💳',label:'PayPal (app)',type:'intent',value:'',package:'com.paypal.android.p2pmobile',fallback:'https://www.paypal.com/'},
  {cat:'Finances',icon:'📊',label:'Google Finance',type:'url',value:'https://www.google.com/finance/'},
  {cat:'Finances',icon:'🏦',label:'N26',type:'intent',value:'',package:'de.number26.android',fallback:'https://n26.com/'},
  {cat:'Finances',icon:'🪙',label:'Crypto.com',type:'url',value:'https://crypto.com/'},
  {cat:'Finances',icon:'📈',label:'eToro',type:'url',value:'https://www.etoro.com/'},
  {cat:'Finances',icon:'🏦',label:'ING (app)',type:'intent',value:'',package:'www.ingdirect.nativeframe',fallback:'https://www.ing.es/'},

  {cat:'Esport',icon:'⚽',label:'Marca',type:'url',value:'https://www.marca.com/'},
  {cat:'Esport',icon:'🏀',label:'AS',type:'url',value:'https://as.com/'},
  {cat:'Esport',icon:'🏟',label:'Mundo Deportivo',type:'url',value:'https://www.mundodeportivo.com/'},
  {cat:'Esport',icon:'📺',label:'DAZN',type:'url',value:'https://www.dazn.com/'},
  {cat:'Esport',icon:'🏆',label:'LaLiga',type:'url',value:'https://www.laliga.com/'},
  {cat:'Esport',icon:'🥅',label:'OneFootball',type:'intent',value:'',package:'de.motain.iliga',fallback:'https://onefootball.com/'},
  {cat:'Esport',icon:'📊',label:'FotMob',type:'intent',value:'',package:'com.mobilefootie.wc2010',fallback:'https://www.fotmob.com/'},
  {cat:'Esport',icon:'🏎',label:'F1',type:'url',value:'https://www.formula1.com/'},
  {cat:'Esport',icon:'🏀',label:'NBA',type:'url',value:'https://www.nba.com/'},
  {cat:'Esport',icon:'🚴',label:'Strava (app)',type:'intent',value:'',package:'com.strava',fallback:'https://www.strava.com/'},
  {cat:'Esport',icon:'🏋',label:'Nike Training',type:'url',value:'https://www.nike.com/ntc-app'},
  {cat:'Esport',icon:'💪',label:'Adidas Training',type:'url',value:'https://www.runtastic.com/'},

  {cat:'IA',icon:'🧠',label:'ChatGPT (app)',type:'intent',value:'',package:'com.openai.chatgpt',fallback:'https://chatgpt.com/'},
  {cat:'IA',icon:'✨',label:'Gemini (app)',type:'intent',value:'',package:'com.google.android.apps.bard',fallback:'https://gemini.google.com/'},
  {cat:'IA',icon:'🔎',label:'Perplexity (app)',type:'intent',value:'',package:'ai.perplexity.app.android',fallback:'https://www.perplexity.ai/'},
  {cat:'IA',icon:'🤖',label:'Copilot (app)',type:'intent',value:'',package:'com.microsoft.copilot',fallback:'https://copilot.microsoft.com/'},
  {cat:'IA',icon:'🎙',label:'NotebookLM',type:'url',value:'https://notebooklm.google.com/'},

  {cat:'Jocs',icon:'🧱',label:'Minecraft',type:'intent',value:'',package:'com.mojang.minecraftpe',fallback:'https://www.minecraft.net/'},
  {cat:'Jocs',icon:'👑',label:'Clash Royale',type:'intent',value:'',package:'com.supercell.clashroyale',fallback:'https://supercell.com/en/games/clashroyale/'},
  {cat:'Jocs',icon:'⭐',label:'Brawl Stars',type:'intent',value:'',package:'com.supercell.brawlstars',fallback:'https://supercell.com/en/games/brawlstars/'},
  {cat:'Jocs',icon:'🍬',label:'Candy Crush',type:'intent',value:'',package:'com.king.candycrushsaga',fallback:'https://www.king.com/game/candycrush'},
  {cat:'Jocs',icon:'🚗',label:'Asphalt 9',type:'intent',value:'',package:'com.gameloft.android.ANMP.GloftA9HM',fallback:'https://asphaltlegends.com/'},
  {cat:'Jocs',icon:'🏃',label:'Subway Surfers',type:'intent',value:'',package:'com.kiloo.subwaysurf',fallback:'https://play.google.com/store/apps/details?id=com.kiloo.subwaysurf'},

  {cat:'Salut',icon:'🧠',label:'Headspace',type:'url',value:'https://www.headspace.com/'},
  {cat:'Salut',icon:'👟',label:'Nike Run Club',type:'url',value:'https://www.nike.com/nrc-app'},
  {cat:'Salut',icon:'💤',label:'Sleep Cycle',type:'url',value:'https://www.sleepcycle.com/'},

  {cat:'Utilitats',icon:'☀',label:'AccuWeather',type:'url',value:'https://www.accuweather.com/'},
  {cat:'Utilitats',icon:'🗓',label:'Google Tasks',type:'url',value:'https://tasks.google.com/'},
  {cat:'Utilitats',icon:'🔑',label:'1Password',type:'url',value:'https://1password.com/'},
  {cat:'Utilitats',icon:'🌐',label:'Traductor DeepL',type:'url',value:'https://www.deepl.com/translator'},
  {cat:'Utilitats',icon:'📶',label:'Fast Speed Test',type:'url',value:'https://fast.com/'}

];

const TEMPLATES = {
  personal: {label:'Personal', picks:['Telèfon','SMS','WhatsApp','Gmail','Google Maps','Instagram','YouTube','Meteo/GPS','Escàner QR','Compartir']},
  professional: {label:'Professional', picks:['Gmail','Outlook','Calendar','Drive','Meet','LinkedIn','Slack','Teams','Notion','Compartir']},
  creator: {label:'Creador', picks:['Instagram','YouTube','TikTok','X / Twitter','Canva','Twitch','Spotify','Escàner QR','Compartir','Vibració']},
  traveler: {label:'Viatger', picks:['Google Maps','Meteo/GPS','Translate','Booking','Airbnb','Uber','Renfe','TMB Barcelona','Compartir','Telèfon']},
  device: {label:'Utilitats dispositiu', picks:['Telèfon','SMS','Correu','Contactes','Ubicació','Escàner QR','Vibració','Compartir','Mapa','Google Search']},
  gamer: {label:'Gamer', picks:['Twitch','Discord','YouTube','Steam','Epic Games','Xbox Cloud','Chess.com','Reddit','Spotify','Compartir']},
  student: {label:'Estudiant', picks:['Gmail','Calendar','Drive','Docs','Notion','Translate','YouTube','ChatGPT','GitHub','Google Maps']},
  catalunya: {label:'Catalunya/BCN', picks:['TMB','Gencat','Ajuntament BCN','3Cat','La Meva Salut','Àrea Verda BCN','Renfe','Google Maps','Meteo/GPS','WhatsApp']},
  mostused: {label:'Més usades (Android)', picks:['WhatsApp (app)','Instagram (app)','TikTok (app)','YouTube (app)','Gmail (app)','Google Maps','Spotify (app)','Chrome (app)','Telegram (app)','Fotos (app)']},
  finances: {label:'Finances', picks:['CaixaBank','BBVA','Revolut (app)','PayPal (app)','Binance','TradingView','Google Finance','Wise','Bizum info','Amazon']},
  esports: {label:'Esport', picks:['Marca','AS','Mundo Deportivo','DAZN','OneFootball','FotMob','Strava (app)','LaLiga','YouTube','Compartir']},
  ia: {label:'IA', picks:['ChatGPT','Gemini','Claude','Perplexity','Copilot','ChatGPT (app)','Gemini (app)','HuggingChat','DeepSeek','Mistral']},
  menjar: {label:'Menjar', picks:['Glovo (app)','Uber Eats','Just Eat (app)','Google Maps','WhatsApp','Compartir','Amazon','PayPal (app)','Revolut (app)','Telèfon']},
  jocs: {label:'Jocs', picks:['Twitch','Discord','YouTube','Minecraft','Clash Royale','Brawl Stars','Candy Crush','Chess.com','Steam','Compartir']}
};
function catalogByLabel(name){return APP_CATALOG.find(a=>a.label===name)}
function buildTemplate(key){const t=TEMPLATES[key]; if(!t) return defaultLauncher(); const items=t.picks.map(n=>{const a=catalogByLabel(n); return a?{id:uid(),icon:a.icon,label:a.label,type:a.type,value:a.value,cat:a.cat,color:a.color||''}:{id:uid(),icon:'◆',label:n,type:'url',value:'https://',cat:''}}); return {profile:key,items}; }
function defaultLauncher(){return buildTemplate('personal');}

/* ===== STATE ===== */
const LAUNCHER_KEY='ctos-launcher-v2';
function loadLauncher(){try{const s=JSON.parse(localStorage.getItem(LAUNCHER_KEY)||'null'); if(s&&Array.isArray(s.items)&&s.profile) return migrate(s);}catch(e){} 
  try{const v1=JSON.parse(localStorage.getItem('ctos-launcher-v1')||'null'); if(v1&&Array.isArray(v1.items)) return migrate({profile:v1.profile||'personal',items:v1.items});}catch(e){}
  return defaultLauncher();}
function migrate(s){s.items=s.items.map(it=>({id:it.id||uid(),icon:it.icon||'◆',label:it.label||'App',type:it.type||'url',value:it.value||'',cat:it.cat||'',color:it.color||'',package:it.package||'',fallback:it.fallback||''})); if(!TEMPLATES[s.profile]) s.profile='personal'; return s;}
let launcher=loadLauncher();
function saveLauncher(){localStorage.setItem(LAUNCHER_KEY,JSON.stringify(launcher));}
function profileLabel(p){return (TEMPLATES[p]?.label||p||'').toUpperCase();}
function typeLabel(t){return ({url:'WEB',tel:'TEL',sms:'SMS',mailto:'MAIL',internal:'FUNC',scheme:'APP',intent:'INTENT'})[t]||t;}

function isSafeSchemeUrl(v){
  if(!v) return false;
  if(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(v)) {
    const lower=v.toLowerCase();
    return !lower.startsWith('javascript:') && !lower.startsWith('data:') && !lower.startsWith('vbscript:');
  }
  return false;
}
function buildIntentUrl(pkg, schemeUrl, fallback){
  const safePkg=(pkg||'').trim();
  let path='';
  let scheme='';
  if(schemeUrl){
    const m=schemeUrl.match(/^([a-zA-Z][a-zA-Z0-9+.\-]*):\/\/?(.*)$/);
    if(m){ scheme=m[1]; path=m[2] ? '//'+m[2] : ''; }
    else { const m2=schemeUrl.match(/^([a-zA-Z][a-zA-Z0-9+.\-]*):(.*)$/); if(m2){ scheme=m2[1]; path=m2[2]; } }
  }
  let intent='intent:'+path+'#Intent;';
  if(scheme) intent += 'scheme='+scheme+';';
  if(safePkg) intent += 'package='+encodeURIComponent(safePkg)+';';
  if(!scheme && safePkg) intent += 'action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;';
  if(fallback && /^https?:\/\//i.test(fallback)) intent += 'S.browser_fallback_url='+encodeURIComponent(fallback)+';';
  intent += 'end';
  return intent;
}
function runLauncherItem(item){
  log('LAUNCH '+item.label);
  if(item.type==='internal'){const fn=internalActions[item.value]; if(fn) return fn(); toast('Funció interna no disponible'); return;}
  if(item.type==='tel'){const v=(item.value||'').replace(/[^\d+]/g,''); if(!v){return internalActions.phone();} location.href='tel:'+v; return;}
  if(item.type==='sms'){const v=(item.value||'').replace(/[^\d+]/g,''); location.href='sms:'+v; return;}
  if(item.type==='mailto'){location.href='mailto:'+(item.value||''); return;}
  if(item.type==='url'){
    let v=(item.value||'').trim(); if(!v){toast('Aquest accés no té URL');return;}
    if(!/^https?:\/\//i.test(v)){toast('URL web no vàlida (usa https:// o tipus "App/esquema")');return;}
    open(v,'_blank','noopener'); return;
  }
  if(item.type==='scheme'){
    let v=(item.value||'').trim();
    if(!v && item.package && /Android/i.test(navigator.userAgent)){
      location.href = buildIntentUrl(item.package, '', item.fallback||('https://play.google.com/store/apps/details?id='+encodeURIComponent(item.package)));
      return;
    }
    if(!v){toast("Falta l'esquema o el paquet Android");return;}
    if(!isSafeSchemeUrl(v)){toast('Esquema no vàlid');return;}
    // try opening app scheme; for Android package fallback build intent when package provided
    if(item.package && /Android/i.test(navigator.userAgent)){
      location.href = buildIntentUrl(item.package, v, item.fallback||('https://play.google.com/store/apps/details?id='+encodeURIComponent(item.package)));
      return;
    }
    location.href = v;
    // fallback to web after short delay when possible
    if(item.fallback && /^https?:\/\//i.test(item.fallback)){
      setTimeout(()=>{ if(document.hasFocus()) open(item.fallback,'_blank','noopener'); }, 1200);
    }
    return;
  }
  if(item.type==='intent'){
    let v=(item.value||'').trim();
    if(item.package && !v){ v = buildIntentUrl(item.package, item.scheme||'', item.fallback||('https://play.google.com/store/apps/details?id='+encodeURIComponent(item.package))); }
    if(!v){toast('Falta intent:// o paquet Android');return;}
    if(!/^intent:/i.test(v)){toast('Un intent ha de començar per intent://');return;}
    location.href = v; return;
  }
  toast("Tipus d'accés no suportat");
}

function renderLauncher(){
  $('#launcherProfileLabel').textContent=profileLabel(launcher.profile);
  $('#launcherProfile').value=launcher.profile;
  const grid=$('#launcherGrid'); grid.innerHTML='';
  launcher.items.forEach(item=>{
    const b=document.createElement('button'); b.className='tool'; if(item.color) b.style.borderColor=item.color;
    b.innerHTML=`<span style="${item.color?`color:${esc(item.color)}`:''}">${esc(item.icon||'◆')}</span><b>${esc(item.label||'App')}</b><small>${esc(item.cat||typeLabel(item.type))}</small>`;
    b.onclick=()=>runLauncherItem(item);
    b.title=(item.value||item.package||item.type);
    grid.appendChild(b);
  });
  renderLauncherList();
  renderCatalog();
}
function renderLauncherList(){
  const list=$('#launcherList'); list.innerHTML='';
  launcher.items.forEach((item,idx)=>{
    const li=document.createElement('li');
    const dest = item.type==='internal' ? ('funció: '+item.value) : (item.value || item.package || '(sense valor)');
    li.innerHTML=`<div class="launcher-meta"><span class="ico" style="${item.color?`color:${esc(item.color)}`:''}">${esc(item.icon||'◆')}</span><div style="min-width:0"><span class="name">${esc(item.label||'')}</span><span class="dest">${esc(dest)} ${item.package?('· pkg:'+esc(item.package)):''} ${item.cat?('· '+esc(item.cat)):''}</span></div></div><div class="row-actions"><button data-up="${idx}">▲</button><button data-down="${idx}">▼</button><button data-dup="${idx}">DUP</button><button data-edit="${item.id}">EDITA</button><button class="danger" data-del="${item.id}">×</button></div>`;
    list.appendChild(li);
  });
  list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(b.dataset.edit));
  list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>deleteLauncherItem(b.dataset.del));
  list.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>moveItem(+b.dataset.up,-1));
  list.querySelectorAll('[data-down]').forEach(b=>b.onclick=()=>moveItem(+b.dataset.down,1));
  list.querySelectorAll('[data-dup]').forEach(b=>b.onclick=()=>{const it=launcher.items[+b.dataset.dup]; if(!it)return; launcher.items.splice(+b.dataset.dup+1,0,{...it,id:uid(),label:it.label+' (còpia)'}); saveLauncher(); renderLauncher();});
}
function moveItem(i,dir){const j=i+dir; if(j<0||j>=launcher.items.length) return; const [it]=launcher.items.splice(i,1); launcher.items.splice(j,0,it); saveLauncher(); renderLauncher();}

/* ===== CATALOG ===== */
let catalogFilter={q:'',cat:'all'};
function renderCatalog(){
  const wrap=$('#catalogResults'); if(!wrap) return;
  const q=catalogFilter.q.toLowerCase().trim(); const cat=catalogFilter.cat;
  const items=APP_CATALOG.filter(a=>(cat==='all'||a.cat===cat) && (!q || (a.label+' '+a.cat+' '+a.value).toLowerCase().includes(q)));
  $('#catalogCount').textContent=items.length+' / '+APP_CATALOG.length+' apps';
  wrap.innerHTML='';
  items.forEach(a=>{
    const b=document.createElement('button'); b.className='catalog-item';
    b.innerHTML=`<span class="ci">${esc(a.icon)}</span><span class="cn">${esc(a.label)}</span><span class="cc">${esc(a.cat)}</span>`;
    b.onclick=()=>{ addFromCatalog(a); };
    wrap.appendChild(b);
  });
}
function addFromCatalog(a){
  if(launcher.items.some(i=>i.label===a.label && i.value===a.value)){toast('Ja existeix: '+a.label); return;}
  launcher.items.push({id:uid(),icon:a.icon,label:a.label,type:a.type,value:a.value,cat:a.cat,color:'',package:a.package||'',fallback:a.fallback||''});
  saveLauncher(); renderLauncher(); toast('Afegit: '+a.label); log('LAUNCHER ADD '+a.label);
}

/* ===== EDITOR ===== */
function openEditor(id){
  const item=launcher.items.find(x=>x.id===id);
  $('#launcherConfig').hidden=false; $('#launcherEditor').hidden=false;
  $('#editId').value=item?.id||''; $('#editLabel').value=item?.label||''; $('#editIcon').value=item?.icon||'';
  $('#editType').value=item?.type||'url'; $('#editInternal').value=(item?.type==='internal'?item.value:'locate');
  $('#editValue').value=(item?.type==='internal'?'':(item?.value||'')); $('#editCat').value=item?.cat||''; $('#editColor').value=item?.color||'#22dce8';
  $('#editPackage').value=item?.package||''; $('#editFallback').value=item?.fallback||'';
  syncEditorFields(); $('#editLabel').focus();
}
function syncEditorFields(){
  const t=$('#editType').value;
  $('#internalWrap').hidden=t!=='internal';
  $('#valueWrap').hidden=t==='internal';
  $('#pkgWrap').hidden=!(t==='scheme'||t==='intent');
  $('#fallbackWrap').hidden=!(t==='scheme'||t==='intent');
  $('#editValue').placeholder = t==='tel' ? '+34123456789' : t==='sms' ? '+34123456789' : t==='mailto' ? 'nom@domini.cat' : t==='scheme' ? 'whatsapp://send?text=hola / spotify: / geo:0,0?q=Barcelona' : t==='intent' ? 'intent://...#Intent;scheme=https;package=com.android.chrome;end' : 'https://...';
}
$('#editType').onchange=syncEditorFields;
$('#launcherConfigBtn').onclick=()=>{$('#launcherConfig').hidden=!$('#launcherConfig').hidden;};
$('#addLauncherBtn').onclick=()=>openEditor(null);
$('#cancelEditBtn').onclick=()=>{$('#launcherEditor').hidden=true;};
$('#saveLauncherBtn').onclick=()=>{
  const id=$('#editId').value || uid();
  const label=$('#editLabel').value.trim().slice(0,22);
  const icon=$('#editIcon').value.trim().slice(0,4) || '◆';
  const type=$('#editType').value;
  const value = type==='internal' ? $('#editInternal').value : $('#editValue').value.trim();
  const cat=$('#editCat').value.trim().slice(0,20);
  const color=$('#editColor').value;
  const pkg=($('#editPackage')?.value||'').trim();
  const fallback=($('#editFallback')?.value||'').trim();
  if(!label){toast('Posa una etiqueta');return;}
  if(type==='url' && value && !/^https?:\/\//i.test(value)){toast('La URL ha de començar per https://');return;}
  if(type==='scheme' && value && !isSafeSchemeUrl(value)){toast('Esquema no vàlid (ex: whatsapp://, spotify:, geo:)');return;}
  if(type==='scheme' && !value && !pkg){toast('Posa un esquema o un paquet Android');return;}
  if(type==='intent' && value && !/^intent:/i.test(value)){toast('Intent no vàlid (ha de començar per intent://)');return;}
  if(type==='intent' && !value && !pkg){toast('Posa un intent:// o un paquet Android');return;}
  if((type==='scheme'||type==='intent') && pkg && !/^[A-Za-z0-9_.]+$/.test(pkg)){toast('Paquet Android no vàlid (ex: com.whatsapp)');return;}
  if((type==='tel'||type==='sms') && value && !/^[+\d\s()-]{3,}$/.test(value)){toast('Número no vàlid');return;}
  if(type==='mailto' && value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)){toast('Correu no vàlid');return;}
  if(fallback && !/^https?:\/\//i.test(fallback)){toast('Fallback ha de ser https://');return;}
  const next={id,label,icon,type,value,cat,color,package:pkg,fallback};
  const i=launcher.items.findIndex(x=>x.id===id);
  if(i>=0) launcher.items[i]=next; else launcher.items.push(next);
  saveLauncher(); renderLauncher(); $('#launcherEditor').hidden=true; toast('Icona guardada'); log('LAUNCHER ITEM SAVED');
};
function deleteLauncherItem(id){if(!confirm('Esborrar aquesta icona?'))return; launcher.items=launcher.items.filter(x=>x.id!==id); saveLauncher(); renderLauncher(); toast('Icona esborrada');}

$('#applyTemplateBtn').onclick=()=>{
  const p=$('#launcherProfile').value; const tpl=TEMPLATES[p]; if(!tpl) return;
  if(!confirm(`Aplicar la plantilla "${tpl.label}"? Substituirà les icones actuals.`)) return;
  launcher=buildTemplate(p); saveLauncher(); renderLauncher(); $('#launcherEditor').hidden=true; toast('Plantilla aplicada: '+tpl.label); log('LAUNCHER TEMPLATE '+p.toUpperCase());
};
$('#resetLauncherBtn').onclick=()=>{
  const p=$('#launcherProfile').value; const tpl=TEMPLATES[p]; if(!tpl) return;
  if(!confirm(`Restablir "${tpl.label}" a la plantilla original?`)) return;
  launcher=buildTemplate(p); saveLauncher(); renderLauncher(); $('#launcherEditor').hidden=true; toast('Perfil restablert');
};
$('#launcherProfile').onchange=()=>{ $('#launcherProfileLabel').textContent=profileLabel($('#launcherProfile').value); };

$('#catalogSearch').oninput=(e)=>{catalogFilter.q=e.target.value; renderCatalog();};
$('#catalogCat').onchange=(e)=>{catalogFilter.cat=e.target.value; renderCatalog();};
$('#exportLauncherBtn').onclick=()=>{const blob=new Blob([JSON.stringify(launcher,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ctos-launcher.json'; a.click(); URL.revokeObjectURL(a.href); toast('Configuració exportada');};
$('#importLauncherBtn').onclick=()=>$('#importLauncherFile').click();
$('#importLauncherFile').onchange=async(e)=>{const f=e.target.files[0]; if(!f) return; try{const s=JSON.parse(await f.text()); if(!Array.isArray(s.items)) throw 0; launcher=migrate({profile:s.profile||'personal',items:s.items}); saveLauncher(); renderLauncher(); toast('Configuració importada'); log('LAUNCHER IMPORTED');}catch(err){toast('Fitxer JSON no vàlid')} e.target.value='';};
$('#clearLauncherBtn').onclick=()=>{if(!confirm('Esborrar totes les icones del llançador?'))return; launcher.items=[]; saveLauncher(); renderLauncher(); toast('Llançador buit');};
$('#openPackageBtn').onclick=()=>{
  const pkg=($('#quickPackage').value||'').trim();
  if(!/^[A-Za-z0-9_.]+$/.test(pkg)){toast('Paquet no vàlid (ex: com.whatsapp)');return;}
  const url=buildIntentUrl(pkg,'','https://play.google.com/store/apps/details?id='+encodeURIComponent(pkg));
  log('OPEN PACKAGE '+pkg); location.href=url;
};
document.querySelectorAll('[data-pkg]').forEach(b=>b.onclick=()=>{ $('#quickPackage').value=b.dataset.pkg; toast('Paquet: '+b.dataset.pkg); });

function initLauncherUI(){
  const sel=$('#launcherProfile'); sel.innerHTML=''; Object.keys(TEMPLATES).forEach(k=>{const o=document.createElement('option'); o.value=k; o.textContent=TEMPLATES[k].label; sel.appendChild(o);});
  const cat=$('#catalogCat'); cat.innerHTML='<option value="all">Totes les categories</option>'; CATEGORIES.forEach(c=>{const o=document.createElement('option'); o.value=c; o.textContent=c; cat.appendChild(o);});
  renderLauncher();
}
initLauncherUI();

/* Scanner */
let stream=null,scanLoop=null;
$('#scanBtn').onclick=async()=>{if(!('BarcodeDetector'in window)){toast('Aquest navegador no suporta BarcodeDetector. Prova Chrome actualitzat.');return}try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});const v=$('#video');v.srcObject=stream;v.style.display='block';await v.play();$('#stopScan').hidden=false;$('#scanBtn').textContent='ESCANEJANT...';const detector=new BarcodeDetector({formats:['qr_code','ean_13','ean_8','code_128','upc_a']});const loop=async()=>{if(!stream)return;try{const codes=await detector.detect(v);if(codes.length){const val=codes[0].rawValue;$('#scanResult').textContent=val;log('CODE DETECTED '+val.slice(0,60));toast('Codi detectat');if(/^https?:\/\//i.test(val)&&confirm('Obrir aquest enllaç?\n'+val))open(val,'_blank','noopener');stopScan();return}}catch(e){}scanLoop=requestAnimationFrame(loop)};loop();log('CAMERA SCANNER STARTED')}catch(e){toast("No s'ha pogut obrir la càmera: "+e.message)}};
function stopScan(){if(scanLoop)cancelAnimationFrame(scanLoop);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('#video').style.display='none';$('#stopScan').hidden=true;$('#scanBtn').innerHTML='INICIAR ESCANER <span>⌁</span>'}
$('#stopScan').onclick=stopScan;
$('#clearLogs').onclick=()=>{$('#logs').innerHTML='';log('LOG CLEARED')};
const saved=JSON.parse(localStorage.getItem('ctos-profile')||'{}');$('#alias').value=saved.alias||'';$('#city').value=saved.city||'Barcelona';
$('#saveProfile').onclick=()=>{localStorage.setItem('ctos-profile',JSON.stringify({alias:$('#alias').value,city:$('#city').value}));toast('Perfil guardat en aquest dispositiu');log('LOCAL PROFILE UPDATED')};
let installPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').hidden=false});$('#installBtn').onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').hidden=true};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').then(()=>log('PWA SERVICE WORKER READY')).catch(()=>{});
log('CTOS BOOT COMPLETE');
