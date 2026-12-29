const launchPanel=document.getElementById('launchClock')
const claimDial=document.getElementById('claimClock')
const dialFrames=new Map()
function hideDial(panel){
 cancelAnimationFrame(dialFrames.get(panel))
 dialFrames.delete(panel)
 panel.hidden=true
 if(panel===claimDial)prize.classList.remove('timing')
}
function showDial(panel,deadline){
 hideDial(panel)
 panel.hidden=false
 if(panel===claimDial)prize.classList.add('timing')
 const dial=panel.querySelector('.dial')||panel
 const digit=dial.querySelector('span')
 function paintDial(){
  const left=Math.max(0,deadline-Date.now())
  const n=String(Math.ceil(left/1000))
  if(digit.textContent!==n)digit.textContent=n
  dial.style.setProperty('--progress',left/50+'%')
  if(left>0)dialFrames.set(panel,requestAnimationFrame(paintDial))
 }
 paintDial()
}
const accounts=new Map()
let carry=0
let price=0,stageWin='',winningNumber,champions=[],pot=[0,0],manualValues=[],roundEnd
function pools(total){
 const line=Math.round(total/400)*100
 return [line,total-line+carry]
}
function setPools(list){
 if(started)return
 pot=pools(list.reduce((sum,p)=>sum+p.paid,0))
 payouts.forEach((f,i)=>{f.readOnly=true;f.value=(pot[i]/100).toLocaleString('ro-RO',{useGrouping:false});fitPrize(f)})
}
const money=n=>(n/100).toLocaleString('ro-RO')+' lei'
const cents=v=>/^\d{1,7}([.,]\d{1,2})?$/.test(v.trim())?Math.round(Number(v.replace(',','.'))*100):0
const priceInput=document.getElementById('cost'),lockPrice=document.getElementById('lockCost')
const tileBox=document.getElementById('tiles')
const tileButtons=[...denominations,[null,'#d7e2f5',null]].map(([,tone,value])=>{
 const button=document.createElement('button')
 button.type='button'
 button.style.setProperty('--tone',tone)
 button.textContent=value?value+' RON':'Altă sumă'
 button.setAttribute('aria-pressed','false')
 button.onclick=()=>{
  if(price||started)return
  tileButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  priceInput.hidden=!!value
  priceInput.value=value||''
  priceInput.setCustomValidity('')
  lockPrice.disabled=!value
  if(!value)priceInput.focus()
 }
 tileBox.append(button)
 return button
})
function resetPriceTiles(){
 tileButtons.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')})
 priceInput.hidden=true;lockPrice.disabled=true
}
lockPrice.onclick=()=>{
 if(started||price)return
 price=cents(priceInput.value)
 if(!price||price%100){price=0;priceInput.focus();priceInput.setCustomValidity('Introdu o sumă pozitivă în lei întregi.');priceInput.reportValidity();return}
 tileButtons.forEach(b=>b.disabled=true)
 priceInput.readOnly=true;lockPrice.hidden=true;publish()
}
priceInput.oninput=()=>{priceInput.setCustomValidity('');lockPrice.disabled=!priceInput.value.trim()}
priceInput.onkeydown=e=>{if(e.key==='Enter')lockPrice.click()}
function retire(p){
 if(!started){p.balance+=p.paid;p.paid=0;p.tickets=[]}
 people.delete(p.token)
}

let hostMode=false,started=false,ended=false,room,hub,countdown,announce,round=1
let results=[],notice='',readyAt=0
const people=new Map(), byId=id=>document.getElementById(id)
const switcher=byId('syncSwitch'),panel=byId('lobby'),note=byId('statusSync'),networkText=byId('network')
const prizeText=prize.querySelector('p'),offlineText=prizeText.textContent
function publish(){
 panel.hidden=!hostMode||started

 const list=[...people.values()],eligible=list,ready=eligible.filter(p=>p.ready&&p.conn?.open).length
 setPools(list)
 const all=price>0&&ready===eligible.length&&ready>0
 if(!started){
  clearTimeout(countdown)
  if(all){
   if(!readyAt){readyAt=Date.now()+5000;showDial(launchPanel,readyAt)}
   countdown=setTimeout(()=>{
    hideDial(launchPanel);started=true;readyAt=0;begin();publish()
   },Math.max(0,readyAt-Date.now()))
  }else{readyAt=0;hideDial(launchPanel)}
  start.disabled=true;start.textContent=all?'Toți sunt gata':'Așteptăm jucătorii'
 }
 byId('totals').textContent='Jucători: '+list.length+'  ·  Gata: '+ready+' / '+eligible.length
 byId('sales').textContent=price?money(price)+' / bilet · Bilete: '+list.reduce((n,p)=>n+p.tickets.length,0)+' · '+money(list.reduce((n,p)=>n+p.paid,0)):'Stabilește prețul pentru această partidă.'
 if(carry&&!started)byId('sales').textContent+=' · Report Bingo: '+money(carry)
 const status=!price?'Se așteaptă prețul biletului.':started?(notice||(opening?'Începe extragerea…':running?'În joc':'Pauză')):all?'Toți sunt gata. Pornire automată în 5 secunde.':'Jocul începe când toți cei înscriși sunt gata.'
 note.textContent=[...new Set([...results,status])].join(' · ')
 const roster=byId('roster');roster.replaceChildren()
 for(const p of list){
  const badge=document.createElement('span')
  badge.textContent=p.name
  badge.classList.toggle('prepared',p.ready)
  if(!started){
   const remove=document.createElement('button');remove.textContent='×';remove.title='Elimină '+p.name
   remove.onclick=()=>{if(!started&&confirm('Elimini jucătorul '+p.name+'?')){retire(p);p.conn?.send({error:'Ai fost eliminat din cameră.'});publish()}}
   badge.append(remove)
  }
  roster.append(badge)
  if(p.conn?.open)p.conn.send({round,stageWin,target:results.length?'Bingo':'Linie',celebrate:champions.includes(p),pot,started,ended,status,ready:p.ready,total:eligible.length,price,balance:p.balance,paid:p.paid,won:p.won,readyCount:ready,first:p.first,tickets:p.tickets,marks:[...p.marks],drawn,results,name:p.name})
 }
}
function connectPhone(c){
 let user
 c.on('data',async d=>{
  if(!hostMode||!d||typeof d!=='object')return
  if(user&&user.conn===c&&people.get(user.token)===user&&started&&!ended&&d.round===round&&typeof d.checked==='boolean'){
   if(!drawn.includes(d.number)||!user.tickets.some(t=>t.some(row=>row.includes(d.number))))return
   if(d.checked)user.marks.add(d.number)
   else user.marks.delete(d.number)
   if(stageWin==='collect'&&d.checked&&d.number===winningNumber)moreWinners()
   if(!stageWin){
    if(opening&&results.length&&matches(true).length)setOpening(false)
    if(!opening)checkWins()
   }
   return
  }
  if(d.buy&&user&&user.conn===c&&people.get(user.token)===user&&!started&&round===d.round&&price>0&&d.price===price&&!user.paid){
   if(!Number.isInteger(d.buy)||d.buy<1||d.buy>3)return
   if(user.issuing)return
   user.issuing=true
   try{
    const [group]=await issueTickets(d.buy)
    if(!hostMode||people.get(user.token)!==user||d.round!==round||user.paid||user.conn!==c)return
    user.first=group.first;user.tickets=group.tickets
   }catch(e){c.send({error:e.message});return}finally{user.issuing=false}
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
     account={token,balance:0}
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
 resetManual()
 hideDial(launchPanel);cancelCue();claims=[];
 clearTimeout(roundEnd);stageWin='';champions=[];returnGame.disabled=false
 prize.classList.remove('celebrate');prize.querySelectorAll('canvas').forEach(c=>c.remove())
 resetPriceTiles();price=0;priceInput.value='';priceInput.readOnly=false;priceInput.setCustomValidity('');lockPrice.hidden=false
 clearTimeout(countdown);clearTimeout(announce);readyAt=0
 started=ended=false;results=[];notice='';round++
 if(opening)setOpening(false)
 player.pause();pendingLine=running=false;fraction=lastTick=0;drawn=[];bag=shuffle(range(90));prize.close();stage.classList.remove('drawing');schedule();render()
}
function newRound(){
 if(!confirm('Anulezi partida și restitui costul biletelor și retragi premiile rundei?'))return
 nextRound()
}
function nextRound(){
 if(!ended)for(const p of people.values())p.balance+=p.paid-p.won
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
 document.getElementById('pairButton').hidden=hostMode
 if(hostMode)window.stopManualRemote?.()
 byId("generate").hidden=hostMode
 clearRound()
 switcher.setAttribute('aria-pressed',String(hostMode))
 switcher.textContent='JOC SINCRONIZAT · '+(hostMode?'ON':'OFF')
 panel.hidden=!hostMode;line.hidden=win.hidden=hostMode
 if(!hostMode){
  payouts.forEach((f,i)=>{f.value=manualValues[i];f.readOnly=false;fitPrize(f)})
  carry=0;accounts.clear();people.clear();hub?.destroy();prizeText.textContent=offlineText;return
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
  const url=new URL('../bilete/?camera='+room,location.href).href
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
   return full?ticket.every(complete)&&(!number||ticket.flat().includes(number)):ticket.some(row=>complete(row)&&(!number||row.includes(number)))
  })
  if(idx>=0)found.push({p,idx})
 }
 return found
}
let claims=[],cueSerial=0
function cancelCue(){
 cueSerial++;clearTimeout(announce);hideDial(claimDial)
 player.onended=player.onerror=null
}
function cue(key,next){
 cancelCue()
 const serial=cueSerial
 const done=()=>{
  if(serial!==cueSerial)return
  cancelCue();next()
 }
 player.pause()
 player.volume=vol.value/100
 player.src='data:audio/mpeg;base64,'+clips[key]
 player.onended=done
 player.onerror=done
 announce=setTimeout(done,4200)
 player.play().catch(done)
}
function checkWins(){
 if(!started||ended||stageWin||!drawn.length)return false
 const full=results.length>0
 const hits=matches(full)
 if(!hits.length)return false
 const {p,idx}=hits[0],ticket=p.tickets[idx]
 const nums=full?ticket.flat():ticket.find(row=>row.every(n=>!n||p.marks.has(n)))
 winningNumber=drawn.find(n=>nums.includes(n))
 running=false;schedule();render();start.disabled=true
 stageWin='collect';claims=[];champions=[]
 prize.classList.add('celebrate')
 returnGame.disabled=true
 prize.showModal()
 moreWinners()
 return true
}
function moreWinners(){
 const full=results.length>0
 const newHits=matches(full,winningNumber).filter(w=>!champions.includes(w.p))
 if(!newHits.length)return
 claims.push(...newHits)
 champions=claims.map(w=>w.p)
 const type=full?'Bingo':'Linie'
 titleWin.textContent=type.toUpperCase()+'!'
 award.textContent='Premiu · '+money(pot[+full])
 prizeText.textContent=claims.map(w=>w.p.name+' · #'+(w.p.first+w.idx)).join('\n')
 start.textContent=type+'!'
 returnGame.textContent=type+'!'
 confetti(prize)
 publish()
 cue(claims.length===newHits.length?type:full?'extraB':'extraL',()=>{
  returnGame.textContent='Mai are cineva '+type.toLowerCase()+'?'
  cue(full?'askB':'askL',()=>{
   showDial(claimDial,Date.now()+5000)
   announce=setTimeout(settle,5000)
  })
 })
}
function settle(){
 cancelCue()
 const full=results.length>0
 stageWin=full?'bingo':'line'
 const share=50*Math.floor(pot[+full]/(50*claims.length))
 const remainder=pot[+full]-share*claims.length
 pot[+full]-=remainder
 if(full)carry=remainder
 else pot[1]+=remainder
 payouts.forEach((f,i)=>{f.value=(pot[i]/100).toLocaleString('ro-RO',{useGrouping:false});fitPrize(f)})
 award.textContent='Premiu · '+money(pot[+full])+(remainder?' · '+money(remainder)+(full?' report la următorul Bingo':' la Bingo'):'')
 const shares=claims.map(({p})=>{
  p.balance+=share;p.won+=share
  return p.name+' · '+money(share)
 })
 notice=(full?'Bingo! ':'Linie! ')+shares.join(' / ')
 results.push(notice)
 prizeText.textContent=shares.join('\n')
 ended=full
 publish()
 if(full){
  returnGame.disabled=true;returnGame.textContent='Rundă nouă'
  cue('Congrats',()=>{returnGame.disabled=false})
  roundEnd=setTimeout(nextRound,9000)
 }else{
  returnGame.textContent='Continuăm pentru Bingo'
  cue('goB',()=>{
   prize.close();champions=[];stageWin='';notice='';claims=[]
   if(checkWins())return
   returnGame.disabled=false
   if(bag.length){running=true;draw()}else{render();publish()}
  })
 }
}
prize.addEventListener('cancel',e=>{if(hostMode&&stageWin)e.preventDefault()})
