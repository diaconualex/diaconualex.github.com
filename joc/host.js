const accounts=new Map()
let price=0,stageWin='',winningNumber,champions=[],pot=[0,0],manualValues=[],roundEnd
function pools(total){
 const line=total<400?Math.round(total/4):Math.round(total/400)*100
 return [line,total-line]
}
function setPools(list){
 if(started)return
 pot=pools(list.reduce((sum,p)=>sum+p.paid,0))
 payouts.forEach((f,i)=>{f.readOnly=true;f.value=(pot[i]/100).toFixed(2).replace('.',',');fitPrize(f)})
}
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
 if(stageWin==='line')updateResumeButton()
 const list=[...people.values()],eligible=list.filter(p=>!spectator(p)),ready=eligible.filter(p=>p.ready&&p.conn?.open).length
 setPools(list)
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
  if(p.conn?.open)p.conn.send({round,stageWin,canResume:stageWin==="line"&&champions.includes(p),pot,started,ended,status,ready:p.ready,total:eligible.length,price,balance:p.balance,paid:p.paid,won:p.won,spectator:spectator(p),readyCount:ready,tickets:p.tickets,marks:[...p.marks],drawn,results,name:p.name})
 }
}
function connectPhone(c){
 let user
 c.on('data',d=>{
  if(!hostMode||!d||typeof d!=='object')return
  if(d.resume&&user&&user.conn===c&&people.get(user.token)===user&&d.round===round&&champions.includes(user)&&stageWin==='line'){
   resumeLine();return
  }
  if(user&&user.conn===c&&people.get(user.token)===user&&started&&!ended&&d.round===round&&typeof d.checked==='boolean'){
   if(!drawn.includes(d.number)||!user.tickets.some(t=>t.some(row=>row.includes(d.number))))return
   if(d.checked)user.marks.add(d.number)
   else user.marks.delete(d.number)
   if(!stageWin){
    if(opening&&results.length&&matches(true).length)setOpening(false)
    if(!opening)checkWins()
   }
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
 clearTimeout(roundEnd);stageWin='';champions=[];returnGame.disabled=false
 prize.classList.remove('celebrate');prize.querySelectorAll('canvas').forEach(c=>c.remove())
 price=0;priceInput.value='';priceInput.readOnly=false;priceInput.setCustomValidity('');lockPrice.hidden=false
 clearTimeout(countdown);clearTimeout(announce);readyAt=0
 started=ended=false;results=[];notice='';round++
 if(opening)setOpening(false)
 player.pause();pendingLine=running=false;fraction=lastTick=0;drawn=[];bag=shuffle(range(90));prize.close();stage.classList.remove('drawing');schedule();render()
}
function newRound(){
 if(!confirm('Începi o rundă nouă cu bilete noi?'))return
 nextRound()
}
function nextRound(){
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
 if(!hostMode)manualValues=payouts.map(f=>f.value)
 hostMode=!hostMode
 clearRound()
 switcher.setAttribute('aria-pressed',String(hostMode))
 switcher.textContent='JOC SINCRONIZAT · '+(hostMode?'ON':'OFF')
 panel.hidden=!hostMode;line.hidden=win.hidden=hostMode
 if(!hostMode){
  payouts.forEach((f,i)=>{f.value=manualValues[i];f.readOnly=false;fitPrize(f)})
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
function matches(full,number){
 const found=[]
 for(const p of people.values()){
  const idx=p.tickets.findIndex(ticket=>{
   const complete=row=>row.every(n=>!n||(drawn.includes(n)&&p.marks.has(n)))
   return full?ticket.every(complete):ticket.some(row=>complete(row)&&(!number||row.includes(number)))
  })
  if(idx>=0)found.push({p,idx})
 }
 return found
}
function checkWins(){
 if(!started||ended||stageWin||!drawn.length)return false
 const full=results.length>0
 const hits=matches(full)
 if(!hits.length)return false
 running=false;schedule();render();start.disabled=true
 if(full){
  stageWin='finalizing'
  const first=hits[0]
  finishAward([first],true)
 }else{
  const {p,idx}=hits[0]
  const row=p.tickets[idx].find(r=>r.every(n=>!n||p.marks.has(n)))
  winningNumber=drawn.find(n=>row.includes(n))
  stageWin='collect'
  notice='Posibilă linie la '+winningNumber+'. Verificăm marcajele timp de 5 secunde.'
  start.textContent='Verificăm linia · '+winningNumber
  publish()
  announce=setTimeout(()=>{
   const winners=matches(false,winningNumber)
   if(winners.length)finishAward(winners,false)
   else{
    stageWin='';notice='';running=bag.length>0;render();schedule()
    if(!checkWins())publish()
   }
  },5000)
 }
 return true
}
function finishAward(winners,full){
 ended=full
 stageWin=full?'bingo':'line'
 champions=winners.map(w=>w.p)
 const pool=pot[full?1:0],type=full?'Bingo':'Linie'
 const names=winners.map(({p,idx},i)=>{
  const share=Math.floor(pool/winners.length)+(i<pool%winners.length?1:0)
  p.balance+=share;p.won+=share
  return p.name+' · Bilet '+(idx+1)+' · '+money(share)
 })
 notice=type+'! '+names.join(' / ')
 results.push(notice)
 claim(type)
 prize.classList.add('celebrate')
 titleWin.textContent=full?'BINGO!':'LINIE!'
 award.textContent='Premiu total · '+money(pool)
 prizeText.textContent=names.join('\n')
 start.disabled=true
 start.textContent=full?'Partidă încheiată':'Linie câștigată'
 if(full){
  returnGame.disabled=false;returnGame.textContent='Rundă nouă'
  roundEnd=setTimeout(nextRound,9000)
 }else updateResumeButton()
 publish();confetti(prize)
}
function updateResumeButton(){
 returnGame.disabled=champions.some(p=>p.conn?.open)
 returnGame.textContent=returnGame.disabled?'Așteptăm câștigătorul':'Continuați jocul'
}
function resumeLine(){
 if(stageWin!=='line')return
 stageWin='';notice='';prize.close();pendingLine=false;returnGame.disabled=false
 prize.querySelectorAll('canvas').forEach(c=>c.remove())
 if(checkWins())return
 if(bag.length)begin(true)
 else render()
 publish()
}
prize.addEventListener('cancel',e=>{if(hostMode&&stageWin)e.preventDefault()})
