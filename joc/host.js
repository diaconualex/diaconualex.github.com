const accounts=new Map()
let price=0
const money=n=>(n/100).toLocaleString('ro-RO',{minimumFractionDigits:2})+' lei'
const cents=v=>/^\d{1,7}([.,]\d{1,2})?$/.test(v.trim())?Math.round(Number(v.replace(',','.'))*100):0
const priceInput=document.getElementById('cost'),lockPrice=document.getElementById('lockCost')
lockPrice.onclick=()=>{
 if(started||price)return
 price=cents(priceInput.value)
 if(!price){priceInput.focus();priceInput.setCustomValidity('Introdu un preț pozitiv cu maximum două zecimale.');priceInput.reportValidity();return}
 priceInput.readOnly=true;lockPrice.hidden=true;publish()
}
priceInput.oninput=()=>priceInput.setCustomValidity('')
function retire(p){
 if(!started){p.balance+=p.paid;p.paid=0;p.tickets=[]}
 people.delete(p.token)
}
function spectator(p){return price>0&&!p.paid&&p.balance<price}
let hostMode=false,started=false,ended=false,room,hub,countdown,announce,round=1
let results=[],notice='',readyAt=0
const people=new Map(), byId=id=>document.getElementById(id)
const switcher=byId('syncSwitch'),panel=byId('lobby'),note=byId('statusSync'),networkText=byId('network')
const prizeText=prize.querySelector('p'),offlineText=prizeText.textContent
function publish(){
 panel.hidden=!hostMode||started
 const list=[...people.values()],eligible=list.filter(p=>!spectator(p)),ready=eligible.filter(p=>p.ready&&p.conn?.open).length
 const all=price>0&&ready===eligible.length&&ready>0
 if(!started){
  clearTimeout(countdown)
  if(all){
   if(!readyAt)readyAt=Date.now()+5000
   countdown=setTimeout(()=>{
    started=true;readyAt=0;begin();publish()
   },Math.max(0,readyAt-Date.now()))
  }else readyAt=0
  start.disabled=true;start.textContent=all?'Toți sunt gata':'Așteptăm jucătorii'
 }
 byId('totals').textContent='Jucători: '+list.length+'  ·  Gata: '+ready+' / '+eligible.length
 byId('sales').textContent=price?'Bilete: '+list.reduce((n,p)=>n+p.tickets.length,0)+' · '+money(list.reduce((n,p)=>n+p.paid,0)):'Stabilește prețul pentru această partidă.'
 const status=!price?'Se așteaptă prețul biletului.':started?(notice||(opening?'Începe extragerea…':running?'În joc':'Pauză')):all?'Toți sunt gata. Pornire automată în 5 secunde.':'Jocul începe când toți cei înscriși sunt gata.'
 note.textContent=[...new Set([...results,status])].join(' · ')
 const roster=byId('roster');roster.replaceChildren()
 for(const p of list){
  const badge=document.createElement('span')
  badge.textContent=p.name+' · '+(!p.conn?.open?'deconectat':spectator(p)?'spectator':p.ready?'✓':p.paid?p.tickets.length+' bil.':'așteaptă')
  if(!started){
   const remove=document.createElement('button');remove.textContent='×';remove.title='Elimină '+p.name
   remove.onclick=()=>{if(!started&&confirm('Elimini jucătorul '+p.name+'?')){retire(p);p.conn?.send({error:'Ai fost eliminat din cameră.'});publish()}}
   badge.append(remove)
  }
  roster.append(badge)
  if(p.conn?.open)p.conn.send({round,started,ended,status,ready:p.ready,total:eligible.length,price,balance:p.balance,paid:p.paid,won:p.won,spectator:spectator(p),readyCount:ready,tickets:p.tickets,marks:[...p.marks],drawn,results,name:p.name})
 }
}
function connectPhone(c){
 let user
 c.on('data',d=>{
  if(!hostMode||!d||typeof d!=='object')return
  if(user&&user.conn===c&&people.get(user.token)===user&&started&&!ended&&d.round===round&&typeof d.checked==='boolean'){
   if(!drawn.includes(d.number)||!user.tickets.some(t=>t.some(row=>row.includes(d.number))))return
   if(d.checked)user.marks.add(d.number)
   else user.marks.delete(d.number)
   if(!opening&&!notice)checkWins()
   return
  }
  if(d.buy&&user&&user.conn===c&&people.get(user.token)===user&&!started&&round===d.round&&price>0&&d.price===price&&!user.paid){
   if(!Number.isInteger(d.buy)||d.buy<1||d.buy>3||user.balance<price*d.buy)return
   user.tickets=series().slice(0,d.buy)
   user.paid=price*d.buy;user.balance-=user.paid
   publish();return
  }
  if(d.leave&&user&&user.conn===c&&!started){
   retire(user);publish();c.close();return
  }
  if(!user&&d.join){
   const name=String(d.name||'').trim().slice(0,24),token=d.token
   if(!name||typeof token!=='string'||token.length>80)return
   const prev=people.get(token)
   if(!prev){
    if(started)return c.send({error:'Partida a început. Așteaptă jocul următor.'})
    if([...people.values()].some(p=>p.name.toLowerCase()===name.toLowerCase()))return c.send({error:'Numele este ocupat. Alege alt nume.'})
    let account=accounts.get(token)
    if(!account){
     if(!Number.isInteger(d.budget)||d.budget<1||d.budget>999999999)return c.send({error:'Introdu bugetul inițial în lei.'})
     account={token,balance:d.budget}
     accounts.set(token,account)
    }
    people.set(token,Object.assign(account,{name,paid:0,won:0,ready:false,marks:new Set(),tickets:[]}))
   }
   user=people.get(token);const old=user.conn;user.conn=c;old?.close()
   publish()
  }else if(user&&user.conn===c&&people.get(user.token)===user&&!started&&user.paid>0&&d.round===round&&typeof d.ready==='boolean'){
   user.ready=d.ready;publish()
  }
 })
 c.on('close',()=>{if(hostMode&&user?.conn===c){user.conn=null;if(!started){
   user.ready=false
   setTimeout(()=>{if(hostMode&&!started&&people.get(user.token)===user&&!user.conn){retire(user);publish()}},30000)
  }
  publish()}})
 c.on('error',()=>c.close())
}
function clearRound(){
 price=0;priceInput.value='';priceInput.readOnly=false;priceInput.setCustomValidity('');lockPrice.hidden=false
 clearTimeout(countdown);clearTimeout(announce);readyAt=0
 started=ended=false;results=[];notice='';round++
 if(opening)setOpening(false)
 player.pause();pendingLine=running=false;fraction=lastTick=0;drawn=[];bag=shuffle(range(90));prize.close();stage.classList.remove('drawing');schedule();render()
}
function newRound(){
 if(!confirm('Începi o rundă nouă cu bilete noi?'))return
 if(!started)for(const p of people.values())p.balance+=p.paid
 clearRound()
 for(const [id,p] of people){
  if(!p.conn?.open)people.delete(id)
  else{p.ready=false;p.marks.clear();p.tickets=[];p.paid=p.won=0}
 }
 publish()
}
switcher.onclick=()=>{
 if((hostMode||drawn.length||opening)&&!confirm('Schimbi modul și închizi partida actuală?'))return
 hostMode=!hostMode
 clearRound()
 switcher.setAttribute('aria-pressed',String(hostMode))
 switcher.textContent='JOC SINCRONIZAT · '+(hostMode?'ON':'OFF')
 panel.hidden=!hostMode;line.hidden=win.hidden=hostMode
 if(!hostMode){
  accounts.clear();people.clear();hub?.destroy();prizeText.textContent=offlineText;return
 }
 player.src='data:audio/mpeg;base64,'+clips[1];player.volume=0;player.play().then(()=>player.pause()).catch(()=>{})
 networkText.textContent='Se creează camera…'
 byId('code').textContent='…';byId('invite').replaceChildren()
 publish()
 room=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
 const peer=hub=new Peer('vlahuta90-'+room)
 peer.on('open',()=>{
  if(peer!==hub||!hostMode)return
  networkText.textContent=''
  byId('code').textContent=room
  const url=location.origin+'/bilete/?camera='+room
  const qr=qrcode(0,'M');qr.addData(url);qr.make()
  byId('invite').href=url;byId('invite').innerHTML=qr.createImgTag(5,18,'Intră în cameră')
  byId('copyLink').onclick=async()=>{try{await navigator.clipboard.writeText(url);networkText.textContent='Link copiat'}catch{prompt('Linkul camerei',url)}}
 })
 peer.on('connection',connectPhone)
 peer.on('disconnected',()=>{if(peer===hub&&hostMode&&!peer.destroyed){networkText.textContent='Reconectare…';setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},2000)}})
 peer.on('error',e=>{if(peer===hub&&hostMode)networkText.textContent='Conexiune indisponibilă. Verifică internetul și reactivează modul sincronizat.'})
}
function afterDraw(){
 if(!hostMode)return
 notice=''
 if(!checkWins())publish()
}
function checkWins(){
 const bingo=[],lines=[]
 for(const p of people.values())p.tickets.forEach((ticket,i)=>{
  const filled=ticket.filter(row=>row.every(n=>!n||(drawn.includes(n)&&p.marks.has(n)))).length
  const who=p.name+' (bilet '+(i+1)+')'
  if(filled===3)bingo.push({p,who})
  if(filled&&!results.length)lines.push({p,who})
 })
 if(bingo.length||lines.length){
  const type=bingo.length?'Bingo':'Linie'
  ended=!!bingo.length;running=false;schedule();render()
  const winners=ended?bingo:lines
  const prizeCents=cents((ended?bingoPay:linePay).value)
  winners.forEach(({p},i)=>{
   const share=Math.floor(prizeCents/winners.length)+(i<prizeCents%winners.length?1:0)
   p.balance+=share;p.won+=share
  })
  notice=type+'! '+winners.map(w=>w.who).join(', ')+' · '+money(prizeCents)
  results.push(notice)
  start.disabled=true
  announce=setTimeout(()=>{
   claim(type);prizeText.textContent=notice
   if(ended){start.disabled=true;start.textContent='Partidă încheiată'}
   else start.disabled=!bag.length
  },1650)
  publish();return true
 }
 return false
}
prize.addEventListener('close',()=>{if(hostMode&&started&&!ended&&!bag.length){notice='';checkWins()}})
