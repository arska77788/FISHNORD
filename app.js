const tabs=[...document.querySelectorAll('.tab')];
function showTab(id){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===id));tabs.forEach(t=>t.classList.toggle('active',t.dataset.tab===id));if(id==='map'&&window.fishMap){setTimeout(()=>fishMap.invalidateSize(),100)}}
tabs.forEach(t=>t.addEventListener('click',()=>showTab(t.dataset.tab)));
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.open)));
const fish=[
 ['Hauki','Makean veden petokala; viihtyy usein kasvillisuuden reunoilla.'],
 ['Ahven','Yleinen parvikala järvissä ja rannikkovesissä.'],
 ['Kuha','Suosii usein sameampia ja lämpimähköjä vesiä.'],
 ['Taimen','Kylmien ja hapekkaiden vesien lohikala.'],
 ['Lohi','Vaelluskala, jonka kalastukseen liittyy tarkkoja sääntöjä.'],
 ['Kirjolohi','Usein istutettu kalalaji; tarkista paikalliset lupaehdot.'],
 ['Harjus','Kylmien ja virtaavien vesien kala.'],
 ['Nieriä','Kylmien pohjoisten vesien lohikala.'],
 ['Turska','Merikala, jota tavataan Pohjois-Atlantilla.'],
 ['Seiti','Pohjois-Atlantin turskakala.'],
 ['Kampela','Pohjan läheisyydessä elävä litteä merikala.'],
 ['Makrilli','Parvissa liikkuva merikala.']
];
function renderFish(q=''){const root=document.getElementById('fishList');root.innerHTML='';fish.filter(x=>x[0].toLowerCase().includes(q.toLowerCase())).forEach(x=>{const d=document.createElement('div');d.className='item';d.innerHTML='<strong>'+x[0]+'</strong><span>'+x[1]+'</span>';root.appendChild(d)})}
renderFish();document.getElementById('fishSearch').addEventListener('input',e=>renderFish(e.target.value));
const advice={
 hauki:'Kokeile suurta lusikkauistinta, spinnerbaitia tai pehmeää kumiviehettä. Kasvillisuuden reunat voivat olla tutkimisen arvoisia.',
 ahven:'Pienet lipat, vaaput ja jigipäät ovat tavallisia vaihtoehtoja. Kokeile eri uintisyvyyksiä.',
 kuha:'Jigi ja pohjan tuntumassa uitettava viehe ovat yleisiä vaihtoehtoja. Hämärä voi olla kokeilemisen arvoinen aika.',
 taimen:'Vaaput, lusikat ja pienet lipat voivat toimia. Tarkista aina vesialueen taimenen kalastussäännöt.',
 lohi:'Viehevalinta riippuu vesistöstä ja sallitusta kalastustavasta. Tarkista paikalliset lupa- ja rauhoitussäännöt.',
 turska:'Merikalastuksessa käytetään usein pilkkejä ja jigejä. Tarkista alueen säännöt ja turvalliset olosuhteet.'
};
function updateAdvice(){document.getElementById('lureAdvice').textContent=advice[document.getElementById('species').value]}
document.getElementById('species').addEventListener('change',updateAdvice);updateAdvice();
const searchable=[...fish.map(x=>({name:x[0],desc:x[1],tab:'fish'})),...Object.keys(advice).map(x=>({name:x,desc:'Uistinvinkkejä kalalajille',tab:'lures'})),{name:'Suomi',desc:'Tutki Suomen vesialueita kartalla',tab:'map'},{name:'Ruotsi',desc:'Tutki Ruotsin vesialueita kartalla',tab:'map'},{name:'Norja',desc:'Tutki Norjan vesialueita kartalla',tab:'map'}];
function doSearch(){const q=document.getElementById('search').value.toLowerCase();const root=document.getElementById('searchResults');root.innerHTML='';if(!q)return;const found=searchable.filter(x=>x.name.toLowerCase().includes(q)||x.desc.toLowerCase().includes(q));if(!found.length){root.textContent='Ei tuloksia. Kokeile toista hakusanaa.';return}found.forEach(x=>{const b=document.createElement('button');b.className='item';b.textContent=x.name+' — '+x.desc;b.addEventListener('click',()=>showTab(x.tab));root.appendChild(b)})}
document.getElementById('searchBtn').addEventListener('click',doSearch);document.getElementById('search').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch()});
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
let fishMap;if(window.L){fishMap=L.map('mapView').setView([62.5,18.5],4);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(fishMap)}
