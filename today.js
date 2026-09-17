(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const data = window.CAMPUS_TODAY;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL = value => { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
function store(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; } }
const iconPaths = {
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 food:'<path d="M4 3v6c0 3 6 3 6 0V3M7 3v18M20 3c-4 2-5 5-5 9h5M20 3v18"/>',
 play:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 6 4-6 4z"/>',
 triangle:'<path d="m8 4 12 8L8 20z"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 history:'<path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7M12 7v5l3 2"/>',
 sliders:'<path d="M4 6h5m4 0h7M4 12h9m4 0h3M4 18h3m4 0h9"/><circle cx="11" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
 spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4M18 4h4"/>',
 'arrow-up':'<path d="M6 18 18 6M6 6h12v12"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 book:'<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zM12 5v15"/>',
 bus:'<rect x="5" y="3" width="14" height="17" rx="3"/><path d="M5 11h14M8 20v2m8-2v2M8 7h8"/><circle cx="8.5" cy="16" r=".6"/><circle cx="15.5" cy="16" r=".6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18M8 15h2m4 0h2m-8 3h2"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5M5.6 6a8 8 0 0 1 13.6 2M4.8 16a8 8 0 0 0 13.6 2"/>',
 headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="4" height="9" rx="2"/><rect x="17" y="12" width="4" height="9" rx="2"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.grid}</svg>`;
function icons(root = document) { root.querySelectorAll('[data-icon]').forEach(e => {e.innerHTML = icon(e.dataset.icon);}); }
let settings = read('campuslive-today-settings',{});
if (!settings || typeof settings !== 'object' || Array.isArray(settings)) settings = {};
let provider = data.providers.find(p => p.id === settings.provider) || data.providers[0];
let favoriteValues = read('campuslive-today-food',[]);
const favoriteFoods = new Set(Array.isArray(favoriteValues) ? favoriteValues : []);
let savedStories = read('campuslive-today-stories',[]);
if (!Array.isArray(savedStories)) savedStories = [];
savedStories = savedStories.filter(s => s && typeof s.id === 'string' && typeof s.title === 'string' && safeURL(s.url));
let news = data.news;
let foodFilter = 'All', feedFilter = 'All', foodMode = 'dishes';
const allMedia = () => [...news,...data.media];
const ext = 'target="_blank" rel="noopener noreferrer"';

function toast(message) {
 const e = $('#modern-toast');e.textContent = message;e.hidden = false;
 clearTimeout(toast.timer);toast.timer = setTimeout(() => e.hidden = true,3500);
}
function updateCount(){ $('#saved-count').textContent = favoriteFoods.size + savedStories.length; }
function saveButton(id,kind,label) {
 const saved = kind === 'food' ? favoriteFoods.has(id) : savedStories.some(s => s.id === id);
 return `<button class="bookmark" data-save-${kind}="${esc(id)}" aria-pressed="${saved}" aria-label="${saved?'Unsave':'Save'} ${esc(label)}">${icon('bookmark')}</button>`;
}
function prettyDate(date) { if (!date) return ''; const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(date)?date+'T12:00:00Z':date);return isNaN(d) ? '' : d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/New_York'}); }
function mediaCard(item) {
 const type = item.type === 'Read' ? 'book' : item.type === 'Watch' ? 'play' : 'headphones';
 const image = safeURL(item.image);
 const imageHTML = image ? `<img src="${esc(image)}" alt="" loading="lazy" decoding="async">` : item.art === 'radio' ? '<span class="radio-ring"></span><span class="radio-station">91.1 FM<small>THE RADIO VOICE OF UMASS</small></span>' : item.art === 'podcast' ? '<strong>Press play.<br>Stay curious.</strong><span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>' : `<span>${item.source === 'UVC-TV 19' ? 'UVC-TV<br>Made on campus.' : 'The Daily<br>Collegian.'}</span>`;
 const body = `${imageHTML}<span class="media-type">${icon(type)}${esc(item.label || item.type)}</span>${item.type === 'Watch' && item.embed ? `<span class="play-circle">${icon('triangle')}</span>` : ''}`;
 const art = image ? '' : `${item.art || 'story'}-art`;
 const action = item.action || (item.type === 'Watch' ? 'Watch video' : 'Read the story');
 const visual = item.embed ? `<button class="media-visual ${art}" data-play="${esc(item.id)}" aria-label="${esc(action+': '+item.title)}">${body}</button>` : `<a class="media-visual ${art}" href="${esc(safeURL(item.url))}" ${ext} aria-label="${esc(item.title)}">${body}</a>`;
 const actionHTML = item.embed ? `<button class="media-action" data-play="${esc(item.id)}">${action} <span>↗</span></button>` : `<a class="media-action" href="${esc(safeURL(item.url))}" ${ext}>${action} <span>↗</span></a>`;
 return `<article class="media-card">${visual}<div class="media-body"><div class="media-source"><span>${esc(item.source)}</span>${item.date && !isNaN(new Date(item.date)) ? `<time datetime="${esc(new Date(item.date).toISOString())}">${prettyDate(item.date)}</time>` : ''}</div><h3>${esc(item.title)}</h3>${item.description ? `<p>${esc(item.description)}</p>`:''}<div class="media-bottom">${actionHTML}${saveButton(item.id,'story',item.title)}</div></div></article>`;
}
function foodCard(r) {
 const map = 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.name+' '+(r.area === 'Campus'?'UMass Amherst':r.area === 'Hadley'?'Hadley MA':'Amherst MA'));
 return `<article class="restaurant"><div class="restaurant-top"><span class="food-avatar" aria-hidden="true">${esc(r.name.replace(/^The /,'').charAt(0))}</span>${saveButton(r.id,'food',r.name)}</div><h3>${esc(r.name)}</h3><p class="restaurant-type">${esc(r.cuisine)}</p><p class="restaurant-location">${esc(r.location)}</p><div class="restaurant-actions"><a class="menu-link" href="${esc(r.menu)}" ${ext}>${esc(r.menuLabel)} <span aria-hidden="true">↗</span><span class="sr-only"> for ${esc(r.name)}</span></a><a class="map-link" href="${esc(map)}" ${ext} aria-label="Find ${esc(r.name)} on a map">${icon('pin')}</a></div></article>`;
}
function dishCard(d) {
 const r=data.restaurants.find(r=>r.id===d.venue);
 return `<article class="dish-card"><div class="dish-art" data-cuisine="${esc(d.category)}"><span aria-hidden="true">${d.emoji}</span><small>${esc(d.category)}</small></div><div class="dish-body"><p class="dish-venue">${esc(r.name)} · ${esc(r.area)}</p><h3>${esc(d.name)}</h3><p>${esc(d.description)}</p><a class="dish-order" href="${esc(d.order)}" ${ext}>${d.direct?'Choose & order':'Open ordering menu'} <span>↗</span><span class="sr-only"> ${esc(d.name)} from ${esc(r.name)}</span></a><small>${d.direct?'Opens this dish':'Find this dish on the menu'} · delivery options at checkout</small></div></article>`;
}
function foodTerms(q){
 const aliases={noodle:'noodles',vegetarian:'veggie',vegetables:'veggie',pizzas:'pizza',burritos:'burrito',tacos:'taco'};
 return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w&&!['i','want','a','an','the','some','something','with','for','and','please','food','feel','like','eat','me','get'].includes(w)).map(w=>aliases[w]||w);
}
function renderHome() {
 const featured = [news[0],data.media[0],data.media[1]].filter(Boolean);
 $('#home-media').innerHTML = featured.map(mediaCard).join('');
 $('#home-food').innerHTML = data.dishes.slice(0,3).map(dishCard).join('');
 $('#hall-links').innerHTML = data.halls.map(h=>`<a href="${esc(h.url)}" ${ext}>${h.name} ↗</a>`).join('');
}
function renderFood() {
 $$('[data-food-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.foodMode===foodMode));
 $('#food-search').placeholder=foodMode==='dishes'?'Try pizza, ramen, or veggie':'Restaurant, cuisine, or neighborhood';
 $('#food-list').classList.toggle('dish-grid',foodMode==='dishes');
 if(foodMode==='dishes'){
  const categories=['All',...new Set(data.dishes.map(d=>d.category)),'Veggie'];
  $('#food-filters').innerHTML=categories.map(f=>`<button data-food-filter="${esc(f)}" aria-pressed="${foodFilter===f}">${esc(f)}</button>`).join('');
  const terms=foodTerms($('#food-search').value),area=$('#food-area').value;
  const rows=data.dishes.filter(d=>{
   const r=data.restaurants.find(r=>r.id===d.venue),hay=(d.name+' '+d.description+' '+d.tags+' '+d.category+' '+r.name).toLowerCase();
   return (area==='all'||r.area===area)&&(foodFilter==='All'||d.category===foodFilter||(foodFilter==='Veggie'&&d.tags.includes('veggie')))&&terms.every(t=>hay.includes(t));
  });
  $('#food-count').textContent=`${rows.length} ${rows.length===1?'dish':'dishes'}${terms.length?' matching your craving':' to get you started'} · curated picks`;
  $('#food-list').innerHTML=rows.length?rows.map(dishCard).join(''):`<div class="empty-state">${icon('food')}<h3>Let’s widen the menu.</h3><p>No featured dishes match that craving yet. Try a simpler search, or explore all 94 restaurant menus.</p><button class="primary-button" data-clear-food>Show all dishes</button> <button class="subtle-button" data-food-mode="restaurants">Explore restaurant menus ↗</button></div>`;
  return;
 }
 const categories=['All','Pizza','Quick bites','Asian','Mexican','Coffee & treats','Sit-down','On campus','Saved'];
 $('#food-filters').innerHTML = categories.map(f=>`<button data-food-filter="${esc(f)}" aria-pressed="${foodFilter===f}">${esc(f)}</button>`).join('');
 const q=$('#food-search').value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(), area=$('#food-area').value;
 const rows=data.restaurants.filter(r=>(foodFilter==='All'||(foodFilter==='Saved'?favoriteFoods.has(r.id):r.category===foodFilter))&&(area==='all'||r.area===area)&&`${r.name} ${r.cuisine} ${r.location}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q));
 $('#food-count').textContent=`${rows.length} ${rows.length===1?'place':'places'} to find your next meal`;
 $('#food-list').innerHTML=rows.length?rows.map(foodCard).join(''):`<div class="empty-state">${icon('search')}<h3>${foodFilter==='Saved'?'Your go-to spots belong here.':'No matches this time.'}</h3><p>${foodFilter==='Saved'?'Tap a bookmark on any restaurant to save it.':'Try another name, cuisine, or area.'}</p><button class="primary-button" data-clear-food>Show all restaurants</button></div>`;
}
function renderFeed() {
 $('#feed-filters').innerHTML=['All','Read','Watch','Listen'].map(f=>`<button data-feed-filter="${f}" aria-pressed="${feedFilter===f}">${f}</button>`).join('');
 const mixed=[news[0],data.media[0],data.media[2],news[1],data.media[1],data.media[3],...news.slice(2),data.media[4]].filter(Boolean);
 $('#feed-list').innerHTML=mixed.filter(r=>feedFilter==='All'||r.type===feedFilter).map(mediaCard).join('');
}
function renderSaved() {
 const foods=data.restaurants.filter(r=>favoriteFoods.has(r.id));
 $('#saved-list').innerHTML=foods.length||savedStories.length?`${foods.length?`<section class="saved-section"><h2>Your food spots</h2><div class="food-list">${foods.map(foodCard).join('')}</div></section>`:''}${savedStories.length?`<section class="saved-section"><h2>Your reading & listening list</h2><div class="feed-grid">${savedStories.map(mediaCard).join('')}</div></section>`:''}`:`<div class="empty-state">${icon('bookmark')}<h2>Keep the good stuff close.</h2><p>Found your new lunch spot or a story for later? Tap its bookmark and it’ll be right here.</p><a class="primary-button" href="#food">Find a food spot</a></div>`;
}
function renderAll(){renderHome();renderFood();renderFeed();renderSaved();updateCount();}
function renderProvider(){
 $('#providers').innerHTML=data.providers.map(p=>`<button type="button" class="provider" data-provider="${p.id}" aria-pressed="${provider.id===p.id}"><span aria-hidden="true">${p.mark}</span>${p.name}</button>`).join('');
 const hasPrompt=Boolean($('#ai-prompt').value.trim());
 $('#ai-submit').innerHTML=`${hasPrompt?'Copy & open':'Open'} ${provider.name} ${icon('arrow-up')}`;
 $('#ai-note').textContent=hasPrompt?'We copy your prompt. Paste it in '+provider.name+'.':'Opens '+provider.name+'. Your account, your choice.';
}
function route(focus=false){
 const view=['home','food','feed','saved'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
 $$('.view').forEach(s=>s.hidden=s.id!==view+'-view');
 $$('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===view);if(a.dataset.nav===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const titles={home:`Hey, ${typeof settings.name==='string'&&settings.name.trim()?settings.name.trim():'UMass'}`,food:'Good food is closer than you think',feed:'A little more campus',saved:'All your good finds'};
 const subtitles={home:'Your day starts here.',food:'The food finder, brought up to date.',feed:'Stories, screens, sounds. Made around you.',saved:'The things you want to come back to.'};
 $('#page-title').innerHTML=esc(titles[view])+'<span>.</span>';
 $('#page-subtitle').textContent=subtitles[view];
 document.title=(view==='home'?'CampusLIVE Today':{food:'Food Finder',feed:'Campus Feed',saved:'Saved for Later'}[view])+' — UMass Amherst';
 if(focus){window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});}
}
function showContent(title,body){$('#content-title').textContent=title;$('#content-body').innerHTML=body;$('#content-dialog').showModal();}
function showMedia(id){
 const item=allMedia().concat(savedStories).find(m=>m.id===id);if(!item?.embed)return;
 // Only the three intentionally integrated media providers may run inside this page.
 const url=safeURL(item.embed), host=new URL(url).hostname;
 if(!['www.youtube-nocookie.com','open.spotify.com','fastcast4u.com'].includes(host))return;
 const cls=host.includes('youtube')?'video-embed':'';
 showContent(item.title,`<iframe class="${cls}" src="${esc(url)}" title="${esc(item.title)}" height="${host.includes('spotify')?'352':'330'}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p>${esc(item.source)}${item.date?' · '+prettyDate(item.date):''}</p><p><a href="${esc(item.url)}" ${ext}>${host.includes('spotify')?'Open in Spotify':host.includes('youtube')?'Watch at the source':'Open WMUA’s listening page'} ↗</a></p>`);
}
async function loadNews(){
 const button=$('#refresh-feed');button.disabled=true;
 $('#feed-status').textContent='Checking the Collegian for new stories…';
 try {
  const response=await fetch('api/feed',{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Unavailable');
  const payload=await response.json();
  if(!Array.isArray(payload.items)||!payload.items.length)throw new Error('Empty feed');
  const clean=payload.items.filter(r=>r&&r.type==='Read'&&typeof r.title==='string'&&safeURL(r.url)&&new URL(r.url).hostname==='dailycollegian.com'&&!isNaN(new Date(r.date)));
  if(!clean.length)throw new Error('No valid stories');
  news=clean.slice(0,6).map(r=>({...r,image:safeURL(r.image)||data.news.find(n=>n.id===r.id)?.image||''}));
  const time=new Date(payload.fetchedAt);
  $('#feed-status').textContent=`News checked ${isNaN(time)?'just now':time.toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})} ET. Video and audio are a curated mix; dates appear on individual stories.`;
  renderHome();renderFeed();
 }catch{
  $('#feed-status').textContent='Live news is unavailable right now. Showing our September 17, 2026 snapshot. Videos, podcasts, and source links are still available.';
 }finally{button.disabled=false;}
}

$('#ai-prompt').addEventListener('input',renderProvider);
$('#ai-form').addEventListener('submit',e=>{
 e.preventDefault();const prompt=$('#ai-prompt').value.trim();
 if(!prompt){window.open(provider.url,'_blank','noopener,noreferrer');return;}
 if(navigator.clipboard?.writeText){
  navigator.clipboard.writeText(prompt).then(()=>toast('Prompt copied. Paste it into '+provider.name+'.')).catch(()=>showCopyFallback(prompt));
  window.open(provider.url,'_blank','noopener,noreferrer');
 }else showCopyFallback(prompt);
});
function showCopyFallback(prompt){
 showContent('Take your prompt with you',`<p>Select and copy your prompt, then paste it into ${provider.name}.</p><textarea readonly aria-label="Your prompt">${esc(prompt)}</textarea><p><a href="${provider.url}" ${ext}>Open ${provider.name} ↗</a></p>`);
 $('#content-body textarea').select();
}
$('#food-search').addEventListener('input',renderFood);
$('#food-area').addEventListener('change',renderFood);
$('#refresh-feed').addEventListener('click',loadNews);
$('#settings-form').addEventListener('submit',e=>{
 e.preventDefault();settings={name:$('#preferred-name').value.trim().slice(0,35),provider:$('#preferred-ai').value};
 provider=data.providers.find(p=>p.id===settings.provider)||data.providers[0];
 const persisted=store('campuslive-today-settings',settings);renderProvider();route();$('#settings-dialog').close();toast(persisted?'Your homepage, your way.':'Updated for this visit. Browser storage is unavailable.');
});
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.provider){provider=data.providers.find(p=>p.id===button.dataset.provider)||provider;renderProvider();}
 if(button.dataset.prompt){$('#ai-prompt').value=button.dataset.prompt;renderProvider();$('#ai-prompt').focus();}
 if(button.hasAttribute('data-food-filter')){foodFilter=button.dataset.foodFilter;renderFood();}
 if(button.hasAttribute('data-food-mode')){foodMode=button.dataset.foodMode;foodFilter='All';$('#food-search').value='';renderFood();}
 if(button.hasAttribute('data-craving')){openCraving(button.dataset.craving);}
 if(button.hasAttribute('data-feed-filter')){feedFilter=button.dataset.feedFilter;renderFeed();}
 if(button.hasAttribute('data-clear-food')){foodFilter='All';$('#food-search').value='';$('#food-area').value='all';renderFood();}
 if(button.hasAttribute('data-save-food')){
  const id=button.dataset.saveFood;if(!data.restaurants.some(r=>r.id===id))return;
  const removing=favoriteFoods.has(id);removing?favoriteFoods.delete(id):favoriteFoods.add(id);
  const ok=store('campuslive-today-food',[...favoriteFoods]);renderAll();
  toast(ok?(removing?'Restaurant removed from saved.':'Restaurant saved for later.'):'Saved for this visit. Browser storage is unavailable.');
 }
 if(button.hasAttribute('data-save-story')){
  const id=button.dataset.saveStory,found=savedStories.find(s=>s.id===id);
  if(found)savedStories=savedStories.filter(s=>s.id!==id);else {const item=allMedia().find(s=>s.id===id);if(item)savedStories.push(item);}
  const ok=store('campuslive-today-stories',savedStories);renderAll();toast(ok?(found?'Removed from saved.':'Saved for your next study break.'):'Saved for this visit. Browser storage is unavailable.');
 }
 if(button.dataset.play)showMedia(button.dataset.play);
 if(button.hasAttribute('data-close'))button.closest('dialog').close();
 if(button.hasAttribute('data-settings')){
  $('#preferred-name').value=typeof settings.name==='string'?settings.name:'';
  $('#preferred-ai').innerHTML=data.providers.map(p=>`<option value="${p.id}" ${p.id===provider.id?'selected':''}>${p.name}</option>`).join('');
  $('#settings-dialog').showModal();
 }
 if(button.hasAttribute('data-about'))showContent('A new chapter for CampusLIVE',`<p>The original college homepage, imagined for students at UMass today. Jump back to <a href="index.html">the 2008 reconstruction</a> whenever you like.</p><p><b>Food:</b> ${data.restaurants.length} listings researched September 17, 2026 using <a href="https://www.amherstdowntown.com/food-guide" ${ext}>Amherst Downtown’s food guide</a>, <a href="https://www.umassdining.com/locations-menus" ${ext}>UMass Dining</a>, and restaurant websites. Each card opens the venue’s menu, ordering menu, or menu-and-hours page. Some cafés and student businesses publish menus on their own pages or social accounts. Menus, hours, and availability can change; the venue is the source of truth. This directory is a starting point, not a guarantee of every business in the area.</p><p><b>Dishes:</b> Our curated picks link to the exact item where supported, or directly to its ordering menu. Choose your options and confirm delivery or pickup, availability, and prices with the ordering provider. CampusLIVE does not place an order or charge you.</p><p><b>Weather & getting around:</b> Forecast model data from <a href="https://open-meteo.com/" ${ext}>Open-Meteo</a>; bus tracking from <a href="https://www.umass.edu/transportation/transit/pvta-routes-and-schedules" ${ext}>UMass / PVTA and Swiftly</a>. Choose a stop and direction in the tracker. Weather refreshes when the page loads.</p><p><b>Town events:</b> Featured events were checked September 17, 2026 against the <a href="https://business.amherstarea.com/events/calendar" ${ext}>Amherst Area Chamber calendar</a> and automatically disappear after they end. The linked town, campus, and cinema calendars provide ongoing listings.</p><p><b>Campus media:</b> Stories from the <a href="https://dailycollegian.com/" ${ext}>Daily Collegian</a> refresh from its RSS feed. Video, <a href="https://www.umass.edu/wmua/" ${ext}>WMUA</a> radio and podcasts, and <a href="https://www.umass.edu/uvctv/" ${ext}>UVC-TV</a> connect to their original publishers. Embedded players may have their own cookies or sign-in requirements.</p><p><b>AI:</b> Choose an assistant, write a prompt, and copy it into that service. CampusLIVE doesn’t generate answers or connect to your AI accounts.</p><p><b>Your homepage:</b> Preferences and bookmarks stay in this browser. No CampusLIVE account required.</p><p><b>Images:</b> Campus photography from <a href="https://www.umassp.edu/communications/zoom-backgrounds" ${ext}>UMass</a>; restaurant images from Amherst Downtown’s guide; story images belong to their linked publishers.</p><p>Spotted a change? Check the linked venue first. Corrections can be suggested in the <a href="https://github.com/DurkDaddy/campuslive-umass/issues" ${ext}>project’s issue tracker</a>.</p>`);
});
$('#content-dialog').addEventListener('close',()=>{$('#content-body').innerHTML='';});
$$('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}}));
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement){e.target.hidden=true;const p=e.target.closest('.media-visual');if(p){p.classList.add('story-art');p.insertAdjacentHTML('afterbegin','<span>Campus stories.</span>');}}},true);
window.addEventListener('hashchange',()=>route(true));
$('#today-date').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'America/New_York'}).toUpperCase()+' / UMASS AMHERST';
function openCraving(q){foodMode='dishes';foodFilter='All';$('#food-area').value='all';$('#food-search').value=q;renderFood();location.hash='food';}
$('#home-craving').addEventListener('submit',e=>{e.preventDefault();openCraving($('#home-craving-input').value);});
const busBase='https://live.goswift.ly/pioneer-valley-pvta/route/';
$('#bus-route').addEventListener('change',()=>{$('#bus-external').href=busBase+$('#bus-route').value;});
$('#track-bus').addEventListener('click',()=>{
 const route=$('#bus-route').value,url=busBase+route;
 showContent('Route '+route+' · live departures',`<p>Tap a stop on the map to see upcoming buses. Check your direction of travel.</p><iframe src="${url}" title="PVTA route ${route} live bus tracker" height="520" loading="eager" referrerpolicy="strict-origin-when-cross-origin"></iframe><p><a href="${url}" ${ext}>Open the full tracker ↗</a> · <a href="https://www.umass.edu/transportation/transit/pvta-routes-and-schedules" ${ext}>Schedules & service alerts ↗</a></p>`);
});
function renderEvents(){
 const upcoming=data.events.filter(e=>Date.parse(e.end)>Date.now());
 $('#town-events').innerHTML=upcoming.length?upcoming.slice(0,3).map(e=>{
  const date=new Date(e.start),day=date.toLocaleDateString('en-US',{day:'numeric',timeZone:'America/New_York'}),month=date.toLocaleDateString('en-US',{month:'short',timeZone:'America/New_York'}),time=date.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'});
  return `<a class="town-event" href="${esc(e.url)}" ${ext}><time datetime="${e.start}"><small>${month}</small>${day}</time><span><b>${esc(e.name)}</b><small>${esc(e.where)} · ${time}</small><span>${esc(e.description)}</span></span><span>↗</span></a>`;
 }).join(''):'<p class="events-empty">Find your next night out in the town and campus calendars below.</p>';
}
async function loadWeather(){
 const box=$('#weather-content');
 try{
  const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=42.391&longitude=-72.529&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York&forecast_days=1',{signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new Error('Weather unavailable');
  const w=await response.json(),c=w.current,d=w.daily;
  if(!c||!d||![c.temperature_2m,c.apparent_temperature,c.wind_speed_10m,c.weather_code,d.temperature_2m_max?.[0],d.temperature_2m_min?.[0],d.precipitation_probability_max?.[0]].every(Number.isFinite))throw new Error('Incomplete forecast');
  const condition=c.weather_code===0?'Clear skies':c.weather_code<=2?'Partly cloudy':c.weather_code===3?'Overcast':c.weather_code<50?'Foggy':c.weather_code<60?'Drizzle':c.weather_code<70?'Rain':c.weather_code<80?'Snow':c.weather_code<85?'Rain showers':c.weather_code<90?'Snow showers':'Thunderstorms';
  box.innerHTML=`<div class="weather-temp">${Math.round(c.temperature_2m)}<span>°F</span></div><p class="weather-condition">${condition} · feels like ${Math.round(c.apparent_temperature)}°</p><div class="weather-stats"><span>High <b>${Math.round(d.temperature_2m_max[0])}°</b> · Low <b>${Math.round(d.temperature_2m_min[0])}°</b></span><span>Rain <b>${Math.round(d.precipitation_probability_max[0])}%</b> · Wind <b>${Math.round(c.wind_speed_10m)} mph</b></span></div><small class="weather-updated">Forecast updated ${new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})} ET</small>`;
 }catch{box.innerHTML='<h2>Amherst<br>weather</h2><p>Live weather is unavailable. Open the full forecast below.</p>';}
}
icons();renderProvider();renderAll();renderEvents();route();loadNews();loadWeather();
})();
