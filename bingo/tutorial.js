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
const frames={"home":[390,700,[[4.1,36.43,91.79,10.71],[4.1,49.14,91.79,10.71],[4.1,61.86,91.79,10.71],[4.1,74.57,91.79,10.71]]],"join":[390,700,[[8.46,24.43,83.08,7],[8.46,37.29,83.08,7],[8.46,46.86,83.08,3.14],[8.46,52.57,83.08,6.29]]],"buy":[390,700,[[3.08,15.57,93.85,7.29],[3.08,25.43,93.85,6.29]]],"ready":[390,700,[[3.08,14.14,15.41,4.14],[3.08,20.57,93.85,6.29]]],"mark":[390,700,[[80.38,5.29,16.54,4.29],[45.61,14,8.78,5.85],[8.97,34.4,10.32,1.86]]],"local":[390,700,[[61.79,11.43,35.13,6.71],[45.61,29.61,8.78,5.85],[8.97,50.01,10.32,1.86],[3.08,56.3,45.9,6.29],[51.03,56.3,45.9,6.29],[3.08,64.3,93.85,6.29]]],"pair":[390,700,[[8.21,38.86,83.59,7.43],[8.21,48,83.59,7.43]]],"remote":[390,810,[[8.21,26.08,83.59,6.42],[8.21,33.98,40.51,8.4],[51.28,33.98,40.51,8.4],[3.85,61.27,92.31,19.51],[3.85,82.5,44.87,6.42]]],"verify":[390,810,[[8.21,17.19,83.59,6.42],[8.21,25.09,83.59,6.42]]],"host":[1280,800,[[34.61,1.1,17.56,5.5],[52.94,1.1,10.79,5.5],[64.51,1.1,15.21,5.5],[80.5,1.1,13.13,5.5],[50.7,88.25,48.61,10.65],[0.69,88.25,48.61,10.65],[2.02,71.17,32.85,5.57]]],"pdf":[1280,800,[[48.38,38.63,6.88,5.75],[38.14,50.13,23.71,7.25],[50.47,60.62,11.39,5.5]]],"paircode":[1280,800,[[35.55,30.5,28.91,26.25],[35.55,67.75,28.91,3.75]]],"game":[1280,800,[[2.02,79.53,15.95,5.5],[18.91,79.53,15.96,5.5],[38.92,14.62,59.07,66.15],[2.02,67.35,32.85,0.75],[2.02,54.94,32.85,5],[2.02,71.17,32.85,5.57]]],"claim":[1280,800,[[41,65.2,10,5.5],[51.62,65.2,7.38,5.5],[45.05,74.2,9.9,5.5]]],"lobby":[1280,800,[[2.02,13.32,9.38,15],[12.56,15.45,17.96,4.38],[31.7,12.32,26.41,11.63],[31.7,24.7,26.41,4.5]]],"players":[1280,800,[[59.27,16.14,38.71,4],[59.27,13.39,13.42,2.25]]]}
const tours=[
[
 ['home',1,'Intră ca jucător','Alege „Bilete cu sincronizare” pe telefon. Dacă ai scanat codul QR al camerei, ajungi direct la formular.'],
 ['join',0,'Cum te văd ceilalți','Scrie un pseudonim. Acesta va apărea pe ecranul gazdei și la anunțarea câștigului.'],
 ['join',1,'Introdu codul camerei','Copiază cele 6 cifre afișate lângă codul QR pe laptop. Aici vezi un exemplu.'],
 ['join',2,'Completare asistată','Bifează aici dacă vrei să fie evidențiate numerele extrase. Tot tu trebuie să le marchezi.'],
 ['join',3,'Intră în cameră','Apasă butonul auriu. Așteaptă ca gazda să confirme prețul biletului.'],
 ['buy',0,'Alege între 1 și 3 bilete','Selectează câte bilete vrei pentru această partidă.'],
 ['buy',1,'Confirmă cumpărarea','Verifică suma de pe buton, apoi apasă ca să primești biletele.'],
 ['ready',0,'Verifică soldul','Sub nume vezi soldul. Costul biletelor se scade, iar premiile se adaugă. Roșu înseamnă minus, verde înseamnă plus.'],
 ['ready',1,'Anunță că ești gata','Apasă „SUNT GATA”. Când toți au confirmat, începe numărătoarea de 5 secunde.'],
 ['mark',0,'Pentru ce se joacă?','În dreapta sus vezi obiectivul. Pentru Linie completezi un rând de cinci numere. Pentru Bingo completezi toate cele 15 numere.'],
 ['mark',1,'Bifează 42','În exemplu, 42 este ultimul număr necesar pe primul rând. Jocul verifică automat doar numerele extrase și bifate. După Bingo alegi din nou biletele.']
],[
 ['home',2,'Joacă fără cameră','Alege „Bilete offline”. Nu ai nevoie de cod de cameră. Pentru generarea biletelor ai nevoie de internet.'],
 ['local',0,'Alege numărul de cartoane','Butoanele din dreapta sus afișează 1, 2 sau 3 bilete.'],
 ['local',1,'Marchează numărul extras','Ai auzit 42? Apasă aici. Dacă ai greșit, apasă din nou pentru a șterge marcajul.'],
 ['local',2,'Găsește seria','Cele 5 cifre sunt sub grilă, în stânga. Strigă „Linie” pentru un rând complet sau „Bingo” pentru toate cele 15 numere. Spune seria gazdei.'],
 ['local',3,'Refolosește biletele','Șterge doar marcajele pentru o partidă nouă cu aceleași cartoane.'],
 ['local',4,'Schimbă biletele','Aici poți alege prețul și genera alte bilete. Confirmarea înlocuiește grilele și marcajele curente.'],
 ['local',5,'Recuperează o serie veche','Dacă gazda nu găsește seria, folosește browserul inițial și introdu seria aici. Gazda are o oră pentru a confirma grila recuperată.']
],[
 ['home',0,'Deschide jocul pe laptop','Alege „Joc” și introdu codul privat al organizatorului. Păstrează-l doar pentru tine.'],
 ['host',0,'Lasă sincronizarea pe OFF','Acest mod este pentru cartoane tipărite sau bilete virtuale fără cameră.'],
 ['host',2,'Pregătește biletele PDF','Dacă vrei cartoane tipărite, deschide „Generează bilete”.'],
 ['pdf',0,'Alege cantitatea','Pe o pagină A4 încap șase cartoane, în două coloane și trei rânduri.'],
 ['pdf',1,'Alege prețul după culoare','Galben 1 leu, roșu 2 lei, verde 3 lei, albastru 5 lei și portocaliu 10 lei.'],
 ['pdf',2,'Descarcă PDF-ul','Butonul auriu generează fișierul. Seriile se înregistrează automat.'],
 ['host',4,'Stabilește premiile','Introdu sumele pentru Linie și Bingo înainte de start. Câmpurile se blochează când începe partida.'],
 ['host',5,'Reglează ritmul și sunetul','În stânga jos schimbi intervalul dintre extrageri și volumul. „Joc nou” resetează partida.'],
 ['host',3,'Mărește tabela','Apasă aici pentru ecran complet. Același buton te readuce la fereastra obișnuită.'],
 ['host',6,'Pornește partida','Apasă „Începe jocul”. Același buton pune pauză și reia extragerea.'],
 ['game',2,'Urmărește tabela','Numărul curent este auriu. Numerele deja extrase sunt deschise la culoare. Celelalte rămân pe fundal închis.'],
 ['game',4,'Vezi ultimele trei numere','Verifică aici numerele precedente. Bara de dedesubt arată cât mai este până la următoarea extragere.'],
 ['game',0,'Cineva a strigat Linie','Apasă „Linie” pentru a opri extragerea și a deschide verificarea.'],
 ['claim',0,'Introdu seria cartonului','Cere cele cinci cifre de sub grilă. Dacă ai conectat telecomanda, câmpul apare pe telefon.'],
 ['claim',1,'Verifică fiecare carton','Un rând câștigă dacă toate cele cinci numere au fost extrase în partida curentă. Poți verifica mai multe serii, pe rând.'],
 ['claim',2,'Revino la extragere','După o linie validă, acest buton devine „Continuă jocul”. Dacă nimeni nu are linie, revino la joc și reia extragerea.'],
 ['game',1,'Verifică Bingo','Apasă „Bingo!”, apoi verifică seria la fel. Toate cele 15 numere trebuie să fi fost extrase. Confirmă încheierea și alege „Joc nou” pentru următoarea partidă.']
],[
 ['home',0,'Intră ca organizator','Deschide „Joc” și autentifică-te cu codul privat de organizator.'],
 ['host',0,'Activează sincronizarea','Apasă pe OFF pentru a trece pe ON și a crea camera.'],
 ['lobby',0,'Invită jucătorii','Jucătorii scanează codul QR de pe ecranul real. Codurile din tutorial sunt doar exemple.'],
 ['lobby',1,'Arată codul camerei','Cine nu poate scana introduce aceste 6 cifre la „Bilete cu sincronizare”. Codul camerei este diferit de codul privat al gazdei.'],
 ['lobby',2,'Stabilește prețul','Alege o sumă predefinită sau introdu o valoare întreagă. Repetă la fiecare partidă.'],
 ['lobby',3,'Confirmă prețul','Acum jucătorii își pot cumpăra biletele. Premiile se calculează automat din vânzări.'],
 ['players',0,'Cine este gata?','Galben înseamnă gata, albastru înseamnă că încă aștepți confirmarea. Când toți sunt gata, partida pornește după 5 secunde.'],
 ['players',1,'Urmărește participanții','Aici vezi câți au confirmat. În joc, câștigurile se verifică automat după marcaje. Cei care câștigă la același număr împart premiul.']
],[
 ['host',1,'Începe pe laptop','În „Joc”, lasă sincronizarea pe OFF și apasă „Telecomandă”. Lasă deschisă pagina gazdei.'],
 ['paircode',0,'Scanează de pe telefon','Folosește camera telefonului pentru a scana codul QR afișat pe laptop în timpul conectării.'],
 ['paircode',1,'Sau citește codul privat','Sub codul QR ai două grupuri de câte șase cifre. Nu le distribui jucătorilor.'],
 ['home',3,'Deschide telecomanda','Dacă nu ai scanat codul QR, alege „Telecomandă” din meniul telefonului.'],
 ['pair',0,'Introdu cele 12 cifre','Copiază codul privat al telecomenzii afișat pe laptop.'],
 ['pair',1,'Conectează telefonul','Apasă „Conectează”. După conectare poți stabili premiile înainte de start.'],
 ['remote',0,'Controlează partida','Butonul principal pornește jocul, pune pauză sau continuă extragerea.'],
 ['remote',3,'Schimbă intervalul și volumul','Glisează comenzile de pe telefon pentru a regla ritmul și sunetul laptopului.'],
 ['remote',1,'Anunță Linie sau Bingo','Apasă „Linie” sau butonul „Bingo” din dreapta. Laptopul oprește extragerea și afișează anunțul.'],
 ['verify',0,'Tastează seria pe telefon','Introdu cele 5 cifre ale cartonului. Câmpul de verificare apare aici cât timp telecomanda este conectată.'],
 ['verify',1,'Verifică și continuă','Apasă „Verifică” pentru fiecare serie. Folosește butonul principal pentru a continua sau a încheia partida.'],
 ['remote',4,'Pornește o rundă nouă','„Joc nou” resetează extragerile. „Deconectare” redă controlul laptopului.']
]]
let position=0
function tour(){
 const path=tours[chapter], [screen,index,title,caption]=path[position], [w,h,boxes]=frames[screen]
 const [x,y,width,height]=boxes[index],last=position===path.length-1
 dialog.classList.add('visual')
 dialog.querySelector('#contents').style.visibility='visible'
 lesson.innerHTML=`<div class="walk ${w>h?'wide':'phone'}">
 <div class="picture"><div class="capture" style="--ratio:${w/h}">
 <img src="./tur/${screen}.jpg" width="${w}" height="${h}" alt="Exemplu din interfața jocului. ${title}">
 <button class="spot ${y+height/2>50?'above':''}" aria-label="${title} — continuă" style="left:${x}%;top:${y}%;width:${width}%;height:${height}%"><i></i></button></div></div>
 <div class="explain"><small>${chapters[chapter][0]} · ${position+1} / ${path.length}</small>
 <progress aria-label="Pas" max="${path.length}" value="${position+1}"></progress>
 <h2 tabindex="-1" id="topic">${title}</h2><p>${caption}</p>
 <div class="actions"><button id="prev">‹ Înapoi</button><button class="primary" id="next">${last?'Cuprins':'Înainte ›'}</button></div>
 <div class="links"><button id="magnify">＋ Mărește</button><button id="practice">Exersează ›</button></div></div></div>`
 if(!last){const preload=new Image();preload.src="./tur/"+path[position+1][0]+".jpg"}
 const find=s=>lesson.querySelector(s)
 find('#prev').onclick=()=>{if(position){position--;tour()}else menu()}
 find('.spot').onclick=find('#next').onclick=()=>{if(last)menu();else{position++;tour()}}
 find('#practice').onclick=()=>{step=0;show()}
 find('#magnify').onclick=()=>{
  const modal=document.createElement('dialog')
  modal.className='enlarge'
  modal.setAttribute('aria-label',title)
  modal.innerHTML='<button autofocus>Închide ×</button><div class="pan"></div>'
  const clone=find('.capture').cloneNode(true)
  clone.style.width=Math.max(w,Math.min(innerWidth*.92,innerHeight*.84*w/h))+'px'
  modal.querySelector('.pan').append(clone)
  dialog.append(modal)
  modal.onclose=()=>modal.remove()
  modal.querySelectorAll('button').forEach(b=>b.onclick=()=>modal.close())
  modal.showModal()
  const pan=modal.querySelector('.pan')
  pan.scrollLeft=clone.offsetWidth*(x+width/2)/100-pan.clientWidth/2
  pan.scrollTop=clone.offsetHeight*(y+height/2)/100-pan.clientHeight/2
 }
 focusTitle()
}

let chapter=0,step=0
function focusTitle(){lesson.querySelector('h2').focus({preventScroll:true});dialog.scrollTop=0}
function menu(){
 dialog.classList.remove('visual')
 dialog.querySelector('#contents').style.visibility='hidden'
 lesson.innerHTML='<small>BINGOVLAHUTA59</small><h2 tabindex="-1" id="topic">Tur vizual</h2><p>Alege un capitol și urmărește săgeata pe ecran. Apasă zona aurie pentru pasul următor sau „Exersează” pentru o simulare.</p>'
 chapters.forEach(([title,desc],i)=>{
 const btn=document.createElement('button')
 btn.className='chapter'
 btn.innerHTML='<b>0'+(i+1)+'</b><div>'+title+'<span>'+desc+'</span></div>›'
 btn.onclick=()=>{chapter=i;position=0;tour()}
 lesson.append(btn)
 })
 focusTitle()
}
function show(){
 dialog.classList.remove('visual')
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
