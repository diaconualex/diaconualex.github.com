(()=>{
const dialog=document.querySelector('#tutorial'),lesson=dialog.querySelector('#lesson')
const chapters=[
 ['Bilete cu sincronizare','Intră în cameră și pregătește biletele',1,[
 ['Intră în cameră','Scanează codul QR de pe ecranul gazdei sau deschide „Bilete cu sincronizare”. Alege un pseudonim și introdu codul camerei. Pentru exercițiu folosește 123456.','room'],
 ['Alege biletele','După ce gazda confirmă prețul, alege între 1 și 3 bilete. Soldul începe de la zero. Costul se scade din sold, iar premiile se adaugă. Încearcă la 2 lei pe bilet.','buy'],
 ['Dă startul împreună cu ceilalți','Apasă „Sunt gata”. Când toți sunt pregătiți, începe numărătoarea de 5 secunde. Pentru fiecare partidă nouă alegi din nou biletele și confirmi.','ready'],
 ['Marchează numărul extras','Cu „Completare asistată”, numerele extrase sunt evidențiate. Trebuie totuși să le bifezi. Apasă 42 pentru a completa primul rând. Jocul verifică automat numerele bifate.','line'],
 ['Completează cartonul','După Linie se joacă pentru Bingo. Ai nevoie de toate cele 15 numere pe același carton. În acest exemplu mai lipsește doar 86.','bingo']
 ]],
 ['Bilete offline','Joacă fără cameră și anunță câștigul',2,[
 ['Alege 1, 2 sau 3 bilete','Nu ai nevoie de cod de cameră. Pentru generare ai nevoie de internet. „Bilete noi” îți permite să alegi prețul și înlocuiește cartoanele existente.','count'],
 ['Marchează manual','Ascultă numerele și apasă pe ele. Apasă din nou pentru a anula. Poți verifica tabela gazdei dacă ai ratat o extragere. Acum încearcă să bifezi 42.','line'],
 ['Spune seria gazdei','Strigă „Linie” pentru un rând complet sau „Bingo” pentru toate cele 15 numere. Citește seria de cinci cifre de sub grilă. Gazda verifică seria după numerele extrase.','serial'],
 ['Păstrează sau recuperează biletele','„Șterge marcajele” păstrează grilele. Poți refolosi cartoanele. Pentru o serie veche necunoscută, apasă „Recuperează seria” în browserul inițial. Gazda trebuie să confirme grila în decurs de o oră.']
 ]],
 ['Joc manual și PDF','Tipărește, extrage și verifică seriile',0,[
 ['Pregătește partida','Deschide „Joc” și folosește codul privat de organizator. Lasă „Joc sincronizat” pe OFF. Introdu premiile înainte de start. Le poți modifica din nou la jocul următor.','prizes'],
 ['Generează bilete PDF','Apasă „Generează bilete”, alege culoarea și cantitatea, apoi „Descarcă PDF”. Pe o pagină A4 încap șase cartoane. Încearcă să schimbi prețul și numărul de pagini.','pdf'],
 ['Pornește extragerea','Reglează intervalul și volumul. Apasă „Începe jocul”. Bila aurie arată numărul curent, iar bara indică următoarea extragere. Poți pune pauză sau folosi ecranul complet.','draw'],
 ['Verifică o linie','Când auzi „Linie”, apasă butonul Linie. Extragerea se oprește. Introdu seria și apasă „Verifică”. În exemplu, seria 45821 are primul rând complet.','serial'],
 ['Continuă pentru Bingo','Verifică pe rând și alte serii anunțate. După o linie validă apasă „Continuă jocul”. Pentru Bingo verifică toate cele 15 numere, apoi încheie partida. „Joc nou” resetează extragerile.','bingo']
 ]],
 ['Joc sincronizat','Creează camera și urmărește premiile',0,[
 ['Creează camera','În „Joc”, după autentificare, activează „Joc sincronizat”. Jucătorii vor scana codul QR sau vor introduce codul camerei. Codul privat de organizator rămâne doar la tine.','sync'],
 ['Confirmă prețul','Înaintea fiecărei partide alege o valoare sau introdu o sumă întreagă. Confirmă prețul ca jucătorii să poată cumpăra bilete.','price'],
 ['Urmărește cine este gata','Numele albastre indică jucătorii care nu au confirmat. Numele devin galbene când apasă „Sunt gata”. În acest exemplu joacă rolul ultimului participant.','ready'],
 ['Validare automată','Jocul recunoaște doar numerele extrase și bifate. După primul câștig, ceilalți au timp să completeze același număr. Premiile se calculează din biletele vândute și se împart între câștigători. După Bingo pornești o rundă nouă.']
 ]],
 ['Telecomandă','Controlează jocul manual de pe telefon',3,[
 ['Conectează telefonul','Pe laptop, lasă sincronizarea pe OFF și apasă „Telecomandă”. Scanează codul QR sau introdu codul privat de 12 cifre în „Telecomandă”. Pentru exercițiu folosește 123456 789012.','pair'],
 ['Controlează extragerea','Lasă laptopul deschis. Setează premiile înainte de start. De pe telefon poți porni, opri temporar și continua jocul sau ajusta intervalul și volumul.','draw'],
 ['Verifică de pe telefon','Apasă „Linie” sau „Bingo”. Când telecomanda este conectată, introduci seria pe telefon. Încearcă 45821. La final poți alege „Joc nou” sau „Deconectare”.','serial']
 ]]
]
let chapter=0,step=0
function focusTitle(){lesson.querySelector('h2').focus({preventScroll:true});dialog.scrollTop=0}
function menu(){
 dialog.querySelector('#contents').style.visibility='hidden'
 lesson.innerHTML='<small>BINGOVLAHUTA59</small><h2 tabindex="-1" id="topic">Cum se joacă?</h2><p>Alege un capitol. Exercițiile sunt simulări. Nu emit bilete și nu schimbă soldul sau jocul.</p>'
 chapters.forEach(([title,desc],i)=>{
 const btn=document.createElement('button')
 btn.className='chapter'
 btn.innerHTML='<b>0'+(i+1)+'</b><div>'+title+'<span>'+desc+'</span></div>›'
 btn.onclick=()=>{chapter=i;step=0;show()}
 lesson.append(btn)
 })
 focusTitle()
}
function show(){
 dialog.querySelector('#contents').style.visibility='visible'
 const [name,,link,steps]=chapters[chapter], [title,body,type]=steps[step],last=step===steps.length-1
 lesson.innerHTML='<small>'+name.toUpperCase()+' · '+(step+1)+' / '+steps.length+'</small><progress aria-label="Progres" max="'+steps.length+'" value="'+(step+1)+'"></progress><h2 tabindex="-1" id="topic">'+title+'</h2><p>'+body+'</p><div class="demo"><small>EXERCIȚIU</small><div style="margin-top:12px" id="play"></div><div class="status" role="status"></div></div><div class="actions"><button id="prev">‹ Înapoi</button><button class="primary" id="next">'+(last?'Încheie':'Înainte ›')+'</button></div>'
 lesson.querySelector('#prev').onclick=()=>{if(step){step--;show()}else menu()}
 lesson.querySelector('#next').onclick=()=>{if(last)menu();else{step++;show()}}
 if(last){
 const a=document.createElement('a'),target=document.querySelectorAll('nav a')[link]
 a.href=target.href;a.textContent='Deschide „'+target.querySelector('strong').textContent+'” ↗'
 a.style.cssText='display:block;margin-top:12px'
 lesson.append(a)
 }
 if(type)demo(type);else lesson.querySelector('.demo').remove()
 focusTitle()
}
function demo(type){
 const area=lesson.querySelector('#play'),status=lesson.querySelector('.status')
 const say=t=>status.textContent=t
 const ball=n=>'<div class="ball"><b>'+n+'</b></div>'
 if(type==='line'||type==='bingo'){
  const full=type==='bingo',n=full?86:42
  area.innerHTML=ball(n)+'<div class="grid"></div><small style="margin-top:10px">#45821</small>'
  const grid=area.querySelector('.grid')
  for(const x of [3,12,0,31,42,0,61,0,0,7,0,21,0,46,54,0,73,0,0,16,27,0,0,58,0,79,86]){
   const cell=document.createElement(x?'button':'i');grid.append(cell)
   if(!x)continue
   cell.textContent=x
   cell.setAttribute('aria-pressed',x!==n&&(full||[3,12,31,61].includes(x)))
   cell.onclick=()=>{
    if(x!==n)return say('Acum s-a extras '+n+'. Încearcă din nou.')
    const checked=cell.getAttribute('aria-pressed')!=='true'
    cell.setAttribute('aria-pressed',checked)
    say(checked?(full?'Bingo! Ai bifat toate cele 15 numere.':'Linie! Ai completat rândul de sus.'):'Marcaj anulat. Apasă din nou pe '+n+'.')
   }
  }
 }else if(['room','pair','serial'].includes(type)){
  const [label,code,action,success]=type==='room'?['Codul camerei','123456','Intră în cameră','Ai intrat în camera demonstrativă.']:type==='pair'?['Cod privat','123456 789012','Conectează','Telecomanda demonstrativă este conectată.']:['Serie carton','45821','Verifică','Linie superioară corectă! Mai are cineva linie?']
  area.innerHTML='<label>'+label+'<input autocomplete="off" inputmode="numeric" placeholder="'+code+'" maxlength="'+code.length+'"></label><button>'+action+'</button>'
  const input=area.querySelector('input'),btn=area.querySelector('button')
  btn.onclick=()=>say(input.value.replaceAll(' ','')===code.replaceAll(' ','')?success:'Încearcă numărul demonstrativ '+code+'.')
  input.onkeydown=e=>{if(e.key==='Enter')btn.click()}
 }else if(type==='draw'){
  area.innerHTML='<label>Interval <output>5 s</output><input type="range" min="2" max="30" value="5"></label><label>Volum <output>80%</output><input type="range" value="80"></label><button>Începe jocul</button>'
  area.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>el.previousElementSibling.value=el.value+(i?'%':' s'))
  const btn=area.querySelector('button')
  let running=false
  btn.onclick=()=>{running=!running;btn.textContent=running?'Pauză':'Continuă';say(running?'Număr extras în exemplu · 42':'Extragerea este în pauză.')}
 }else if(type==='prizes'){
  area.innerHTML='<label>Premiu Linie · lei<input type="number" min="0" value="25"></label><label>Premiu Bingo · lei<input type="number" min="0" value="75"></label><button>Începe jocul</button>'
  const btn=area.querySelector('button'),inputs=[...area.querySelectorAll('input')]
  btn.onclick=()=>{if(inputs.some(i=>!i.value||!i.checkValidity()))return say('Introdu sume pozitive sau zero.');const lock=!inputs[0].disabled;inputs.forEach(i=>i.disabled=lock);btn.textContent=lock?'Joc nou':'Începe jocul';say(lock?'Premiile sunt blocate pe durata partidei.':'Poți modifica din nou premiile.')}
 }else if(type==='ready'||type==='sync'){
  const sync=type==='sync'
  area.innerHTML=(sync?'':'<div class="options"><button disabled aria-pressed="true">Ana</button><button disabled id="me">Tu</button></div><br>')+'<button>'+(sync?'Joc sincronizat · OFF':'Sunt gata')+'</button>'
  const btn=area.lastElementChild
  btn.onclick=()=>{btn.setAttribute('aria-pressed','true');btn.textContent=sync?'Joc sincronizat · ON':'Gata ✓';if(!sync)area.querySelector('#me').setAttribute('aria-pressed','true');say(sync?'Cod cameră demonstrativă · 123456':'Toți sunt gata! Partida reală ar începe în 5 secunde.')}
 }else{
  const price=type==='price'||type==='pdf'
  area.innerHTML='<label>'+(price?'Preț bilet':'Număr de bilete')+' <select></select></label>'
  const select=area.querySelector('select')
  for(const [i,n] of (price?[1,2,3,5,10]:[1,2,3]).entries())select.add(new Option(price?['Galben','Roșu','Verde','Albastru','Portocaliu'][i]+' · '+n+' lei':n,n))
  if(type==='pdf')area.insertAdjacentHTML('beforeend','<label>Pagini <input type="range" min="1" max="10" value="1"></label>')
  const update=()=>say(type==='pdf'?area.querySelector('input').value+' pag. · '+area.querySelector('input').value*6+' bilete la '+select.value+' lei':type==='count'?'Vei vedea '+select.value+(select.value==='1'?' carton.':' cartoane.'):'')
  area.oninput=update;update()
  if(type==='buy'||type==='price'){
   const button=document.createElement('button');area.append(button);button.textContent=price?'Confirmă prețul':'Cumpără'
   button.onclick=()=>say(price?'Preț confirmat · '+select.value+' lei pe bilet.':'Sold demonstrativ · −'+select.value*2+' lei')
  }
 }
}
dialog.querySelector('#contents').onclick=menu
dialog.querySelector('#dismiss').onclick=()=>dialog.close()
dialog.onclose=()=>{if(location.hash==='#tutorial')history.replaceState(null,'',location.pathname+location.search);document.querySelector('#help').focus({preventScroll:true})}
function openGuide(){if(location.hash==='#tutorial'&&!dialog.open){dialog.showModal();menu()}else if(location.hash!=='#tutorial'&&dialog.open)dialog.close()}
window.addEventListener('hashchange',openGuide)
openGuide()
})()
