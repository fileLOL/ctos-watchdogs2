const $=s=>document.querySelector(s);
const log=(msg)=>{const li=document.createElement('li');const t=document.createElement('time');t.textContent=new Date().toLocaleTimeString('es-ES',{hour12:false});li.append(t,document.createTextNode(msg));$('#logs').prepend(li);};
const toast=(s)=>{const el=$('#toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)};
const uid=()=>Math.random().toString(36).slice(2,9);
function tick(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString('es-ES',{hour12:false});$('#timeBig').textContent=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});$('#dateText').textContent=d.toLocaleDateString('es-ES',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).toUpperCase()}
tick();setInterval(tick,1000);
$('#deviceModel').textContent=/Android/i.test(navigator.userAgent)?'ANDROID // '+(navigator.userAgent.match(/Android [\d.]+/)||['ANDROID'])[0]:'WEB CLIENT';
function net(){const ok=navigator.onLine;$('#network').textContent=ok?'CONNECTED':'OFFLINE';$('#deviceStatus').textContent=ok?'ONLINE':'OFFLINE';$('#netBar').style.width=ok?'100%':'12%'}
net();addEventListener('online',net);addEventListener('offline',net);
if(navigator.getBattery){navigator.getBattery().then(b=>{const draw=()=>{$('#battery').textContent=Math.round(b.level*100)+'%';$('#charging').textContent=b.charging?'CHARGING':'ON BATTERY'};draw();b.addEventListener('levelchange',draw);b.addEventListener('chargingchange',draw)}).catch(()=>{})}
let lastPosition=null;
function locate(){if(!navigator.geolocation){toast('GPS no disponible en aquest navegador');return}toast('Sol·licitant permís d\'ubicació...');navigator.geolocation.getCurrentPosition(async p=>{lastPosition=p;const lat=p.coords.latitude,lon=p.coords.longitude;$('#coords').textContent=lat.toFixed(5)+' / '+lon.toFixed(5);$('#accuracy').textContent='ACCURACY ±'+Math.round(p.coords.accuracy)+' M';$('#weatherDesc').textContent='Ubicació detectada';log('GPS FIX '+lat.toFixed(3)+', '+lon.toFixed(3));await weather(lat,lon);},e=>{toast(e.code===1?'Permís d\'ubicació denegat':'No s\'ha pogut obtenir GPS');log('GPS ERROR '+e.message)},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})}
async function weather(lat,lon){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`);if(!r.ok)throw Error('API');const j=await r.json(),c=j.current;$('#temp').textContent=Math.round(c.temperature_2m)+'°';$('#humidity').textContent=c.relative_humidity_2m+'%';$('#wind').textContent=Math.round(c.wind_speed_10m)+' km/h';const desc={0:'CEL CLAR',1:'MAJORITÀRIAMENT CLAR',2:'PARCIALMENT NÚVOL',3:'NÚVOL',45:'BOIRA',48:'BOIRA',51:'PLUJA LLEUGERA',61:'PLUJA',63:'PLUJA MODERADA',65:'PLUJA INTENSA',71:'NEU',80:'RUixats',95:'TEMPESTA'};$('#weatherDesc').textContent=desc[c.weather_code]||'CONDICIONS VARIABLES';$('#weatherIcon').textContent=c.weather_code===0?'☀':c.weather_code>=61?'☂':'☁';log('WEATHER DATA UPDATED')}catch(e){$('#weatherDesc').textContent='No s\'ha pogut carregar el temps';toast('Error consultant meteorologia')}}
$('#locBtn').onclick=locate;$('#weatherBtn').onclick=locate;
function openMap(){const p=lastPosition;open(p?`https://www.openstreetmap.org/?mlat=${p.coords.latitude}&mlon=${p.coords.longitude}#map=16/${p.coords.latitude}/${p.coords.longitude}`:'https://www.openstreetmap.org/#map=13/41.387/2.17','_blank','noopener');log('MAP MODULE OPENED')}
$('#openMap').onclick=openMap;

async function doShare(){if(navigator.share){try{await navigator.share({title:'CTOS Barcelona',text:'Panell CTOS al meu dispositiu.',url:location.href})}catch(e){}}else{try{await navigator.clipboard.writeText(location.href);toast('Enllaç copiat')}catch(e){toast('Compartir no disponible')}}}
function doVibrate(){if(navigator.vibrate){navigator.vibrate([80,40,80]);toast('HAPTIC PULSE')}else toast('Vibració no compatible')}
async function doContacts(){if('contacts'in navigator&&'ContactsManager'in window){try{const c=await navigator.contacts.select(['name','tel'],{multiple:true});toast(c.map(x=>x.name?.[0]||'Contacte').join(', ')||'Sense selecció');log('CONTACTS SELECTED '+c.length)}catch(e){toast('Selector cancel·lat o no compatible')}}else toast('Selector de contactes no disponible en aquest navegador.')}
function promptAndGo(prefix,label,clean){const n=prompt(label);if(!n)return;location.href=prefix+(clean?n.replace(/[^\d+]/g,''):encodeURIComponent(n))}
const internalActions={
  locate:()=>locate(), map:()=>openMap(), scan:()=>{$('#scannerPanel').scrollIntoView({behavior:'smooth'});$('#scanBtn').click();},
  share:()=>doShare(), vibrate:()=>doVibrate(), contacts:()=>doContacts(),
  phone:()=>promptAndGo('tel:','Número a trucar:',true), sms:()=>{const n=prompt('Número de destí (opcional):')||'';location.href='sms:'+(n?n.replace(/[^\d+]/g,''):'');}, email:()=>location.href='mailto:'
};

document.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{const a=b.dataset.action;log('MODULE '+a.toUpperCase());const fn=internalActions[a]; if(fn) await fn();});

/* Launcher */
const LAUNCHER_KEY='ctos-launcher-v1';
const templates={
  personal:{label:'Personal',items:[
    {icon:'☎',label:'Telèfon',type:'internal',value:'phone'},
    {icon:'✉',label:'Missatges',type:'internal',value:'sms'},
    {icon:'✦',label:'WhatsApp',type:'url',value:'https://wa.me/'},
    {icon:'@',label:'Gmail',type:'url',value:'https://mail.google.com/'},
    {icon:'⌖',label:'Maps',type:'url',value:'https://www.google.com/maps'},
    {icon:'◎',label:'Càmera/QR',type:'internal',value:'scan'},
    {icon:'☀',label:'Meteo/GPS',type:'internal',value:'locate'},
    {icon:'↗',label:'Compartir',type:'internal',value:'share'}
  ]},
  professional:{label:'Professional',items:[
    {icon:'@',label:'Correu',type:'mailto',value:''},
    {icon:'▦',label:'Calendar',type:'url',value:'https://calendar.google.com/'},
    {icon:'◫',label:'Drive',type:'url',value:'https://drive.google.com/'},
    {icon:'▶',label:'Meet',type:'url',value:'https://meet.google.com/'},
    {icon:'in',label:'LinkedIn',type:'url',value:'https://www.linkedin.com/'},
    {icon:'☁',label:'OneDrive',type:'url',value:'https://onedrive.live.com/'},
    {icon:'⌂',label:'Slack',type:'url',value:'https://app.slack.com/'},
    {icon:'↗',label:'Compartir',type:'internal',value:'share'}
  ]},
  creator:{label:'Creador',items:[
    {icon:'◉',label:'Instagram',type:'url',value:'https://www.instagram.com/'},
    {icon:'▶',label:'YouTube',type:'url',value:'https://www.youtube.com/'},
    {icon:'♪',label:'TikTok',type:'url',value:'https://www.tiktok.com/'},
    {icon:'X',label:'X',type:'url',value:'https://x.com/'},
    {icon:'✎',label:'Canva',type:'url',value:'https://www.canva.com/'},
    {icon:'◎',label:'Escàner',type:'internal',value:'scan'},
    {icon:'↗',label:'Compartir',type:'internal',value:'share'},
    {icon:'⚡',label:'Haptic',type:'internal',value:'vibrate'}
  ]},
  traveler:{label:'Viatger',items:[
    {icon:'⌖',label:'Maps',type:'url',value:'https://www.google.com/maps'},
    {icon:'☀',label:'Meteo/GPS',type:'internal',value:'locate'},
    {icon:'文',label:'Translate',type:'url',value:'https://translate.google.com/'},
    {icon:'✈',label:'Booking',type:'url',value:'https://www.booking.com/'},
    {icon:'◈',label:'TripAdvisor',type:'url',value:'https://www.tripadvisor.com/'},
    {icon:'🚆',label:'Transport',type:'url',value:'https://www.google.com/maps/dir/'},
    {icon:'☎',label:'Trucar',type:'internal',value:'phone'},
    {icon:'↗',label:'Compartir',type:'internal',value:'share'}
  ]},
  device:{label:'Utilitats dispositiu',items:[
    {icon:'☎',label:'Trucar',type:'internal',value:'phone'},
    {icon:'✉',label:'SMS',type:'internal',value:'sms'},
    {icon:'@',label:'Correu',type:'internal',value:'email'},
    {icon:'☺',label:'Contactes',type:'internal',value:'contacts'},
    {icon:'⌖',label:'Ubicació',type:'internal',value:'locate'},
    {icon:'◎',label:'Escàner',type:'internal',value:'scan'},
    {icon:'⚡',label:'Vibració',type:'internal',value:'vibrate'},
    {icon:'↗',label:'Compartir',type:'internal',value:'share'}
  ]}
};
function defaultLauncher(){return {profile:'personal',items:templates.personal.items.map(i=>({id:uid(),...i}))}}
function loadLauncher(){try{const s=JSON.parse(localStorage.getItem(LAUNCHER_KEY)||'null'); if(s&&Array.isArray(s.items)&&s.profile) return s;}catch(e){} return defaultLauncher();}
let launcher=loadLauncher();
function saveLauncher(){localStorage.setItem(LAUNCHER_KEY,JSON.stringify(launcher));}
function profileLabel(p){return (templates[p]?.label||p||'').toUpperCase();}
function typeLabel(t){return ({url:'WEB',tel:'TEL',sms:'SMS',mailto:'MAIL',internal:'FUNC'})[t]||t;}

function runLauncherItem(item){
  log('LAUNCH '+item.label);
  if(item.type==='internal'){const fn=internalActions[item.value]; if(fn) return fn(); toast('Funció interna no disponible'); return;}
  if(item.type==='tel'){const v=(item.value||'').replace(/[^\d+]/g,''); if(!v){return internalActions.phone();} location.href='tel:'+v; return;}
  if(item.type==='sms'){const v=(item.value||'').replace(/[^\d+]/g,''); location.href='sms:'+v; return;}
  if(item.type==='mailto'){location.href='mailto:'+(item.value||''); return;}
  if(item.type==='url'){let v=(item.value||'').trim(); if(!v){toast('Aquest accés no té URL');return;} if(!/^https?:\/\//i.test(v)){toast('Només es permeten URLs https://');return;} open(v,'_blank','noopener'); return;}
  toast('Tipus d\'accés no suportat');
}

function renderLauncher(){
  $('#launcherProfileLabel').textContent=profileLabel(launcher.profile);
  $('#launcherProfile').value=launcher.profile;
  const grid=$('#launcherGrid'); grid.innerHTML='';
  launcher.items.forEach(item=>{
    const b=document.createElement('button'); b.className='tool';
    b.innerHTML=`<span>${esc(item.icon||'◆')}</span><b>${esc(item.label||'App')}</b><small>${esc(typeLabel(item.type))}</small>`;
    b.onclick=()=>runLauncherItem(item);
    b.oncontextmenu=(e)=>{e.preventDefault(); openEditor(item.id);};
    grid.appendChild(b);
  });
  const list=$('#launcherList'); list.innerHTML='';
  launcher.items.forEach(item=>{
    const li=document.createElement('li');
    li.innerHTML=`<div class="launcher-meta"><span class="ico">${esc(item.icon||'◆')}</span><div style="min-width:0"><span class="name">${esc(item.label||'')}</span><span class="dest">${esc((item.type==='internal'?('funció: '+item.value):(item.value||'(sense valor)')))}</span></div></div><div class="row-actions"><button data-edit="${item.id}">EDITA</button><button class="danger" data-del="${item.id}">ESBORRA</button></div>`;
    list.appendChild(li);
  });
  list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(b.dataset.edit));
  list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>deleteLauncherItem(b.dataset.del));
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

function openEditor(id){
  const item=launcher.items.find(x=>x.id===id);
  $('#launcherConfig').hidden=false;
  $('#launcherEditor').hidden=false;
  $('#editId').value=item?.id||'';
  $('#editLabel').value=item?.label||'';
  $('#editIcon').value=item?.icon||'';
  $('#editType').value=item?.type||'url';
  $('#editInternal').value=(item?.type==='internal'?item.value:'locate');
  $('#editValue').value=(item?.type==='internal'?'':(item?.value||''));
  syncEditorFields();
  if(item) $('#editLabel').focus();
}
function syncEditorFields(){const t=$('#editType').value; $('#internalWrap').hidden=t!=='internal'; $('#valueWrap').hidden=t==='internal'; $('#editValue').placeholder = t==='tel' ? '+34123456789' : t==='sms' ? '+34123456789' : t==='mailto' ? 'nom@domini.cat' : 'https://...';}
$('#editType').onchange=syncEditorFields;

$('#launcherConfigBtn').onclick=()=>{$('#launcherConfig').hidden=!$('#launcherConfig').hidden;};
$('#addLauncherBtn').onclick=()=>openEditor(null);
$('#cancelEditBtn').onclick=()=>{$('#launcherEditor').hidden=true;};

$('#saveLauncherBtn').onclick=()=>{
  const id=$('#editId').value || uid();
  const label=$('#editLabel').value.trim().slice(0,18);
  const icon=$('#editIcon').value.trim().slice(0,4) || '◆';
  const type=$('#editType').value;
  const value = type==='internal' ? $('#editInternal').value : $('#editValue').value.trim();
  if(!label){toast('Posa una etiqueta');return;}
  if(type==='url' && value && !/^https?:\/\//i.test(value)){toast('La URL ha de començar per https://');return;}
  if((type==='tel'||type==='sms') && value && !/^[+\d\s()-]{3,}$/.test(value)){toast('Número no vàlid');return;}
  if(type==='mailto' && value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)){toast('Correu no vàlid');return;}
  const next={id,label,icon,type,value};
  const i=launcher.items.findIndex(x=>x.id===id);
  if(i>=0) launcher.items[i]=next; else launcher.items.push(next);
  saveLauncher(); renderLauncher(); $('#launcherEditor').hidden=true; toast('Icona guardada'); log('LAUNCHER ITEM SAVED');
};

function deleteLauncherItem(id){if(!confirm('Esborrar aquesta icona?'))return; launcher.items=launcher.items.filter(x=>x.id!==id); saveLauncher(); renderLauncher(); toast('Icona esborrada');}

$('#applyTemplateBtn').onclick=()=>{
  const p=$('#launcherProfile').value; const tpl=templates[p]; if(!tpl) return;
  if(!confirm(`Aplicar la plantilla "${tpl.label}"? Això substituirà les icones actuals del llançador.`)) return;
  launcher={profile:p,items:tpl.items.map(i=>({id:uid(),...i}))};
  saveLauncher(); renderLauncher(); $('#launcherEditor').hidden=true; toast('Plantilla aplicada: '+tpl.label); log('LAUNCHER TEMPLATE '+p.toUpperCase());
};
$('#resetLauncherBtn').onclick=()=>{
  const p=$('#launcherProfile').value; const tpl=templates[p]; if(!tpl) return;
  if(!confirm(`Restablir el perfil "${tpl.label}" a la plantilla original?`)) return;
  launcher={profile:p,items:tpl.items.map(i=>({id:uid(),...i}))};
  saveLauncher(); renderLauncher(); $('#launcherEditor').hidden=true; toast('Perfil restablert');
};
$('#launcherProfile').onchange=()=>{ // preview label only; actual apply via button
  $('#launcherProfileLabel').textContent=profileLabel($('#launcherProfile').value);
};

renderLauncher();

/* Scanner */
let stream=null,scanLoop=null;
$('#scanBtn').onclick=async()=>{if(!('BarcodeDetector'in window)){toast('Aquest navegador no suporta BarcodeDetector. Prova Chrome actualitzat.');return}try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});const v=$('#video');v.srcObject=stream;v.style.display='block';await v.play();$('#stopScan').hidden=false;$('#scanBtn').textContent='ESCANEJANT...';const detector=new BarcodeDetector({formats:['qr_code','ean_13','ean_8','code_128','upc_a']});const loop=async()=>{if(!stream)return;try{const codes=await detector.detect(v);if(codes.length){const val=codes[0].rawValue;$('#scanResult').textContent=val;log('CODE DETECTED '+val.slice(0,60));toast('Codi detectat');if(/^https?:\/\//i.test(val)&&confirm('Obrir aquest enllaç?\n'+val))open(val,'_blank','noopener');stopScan();return}}catch(e){}scanLoop=requestAnimationFrame(loop)};loop();log('CAMERA SCANNER STARTED')}catch(e){toast('No s\'ha pogut obrir la càmera: '+e.message)}};
function stopScan(){if(scanLoop)cancelAnimationFrame(scanLoop);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('#video').style.display='none';$('#stopScan').hidden=true;$('#scanBtn').innerHTML='INICIAR ESCANER <span>⌁</span>'}
$('#stopScan').onclick=stopScan;
$('#clearLogs').onclick=()=>{$('#logs').innerHTML='';log('LOG CLEARED')};
const saved=JSON.parse(localStorage.getItem('ctos-profile')||'{}');$('#alias').value=saved.alias||'';$('#city').value=saved.city||'Barcelona';
$('#saveProfile').onclick=()=>{localStorage.setItem('ctos-profile',JSON.stringify({alias:$('#alias').value,city:$('#city').value}));toast('Perfil guardat en aquest dispositiu');log('LOCAL PROFILE UPDATED')};
let installPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').hidden=false});$('#installBtn').onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').hidden=true};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').then(()=>log('PWA SERVICE WORKER READY')).catch(()=>{});
log('CTOS BOOT COMPLETE');
