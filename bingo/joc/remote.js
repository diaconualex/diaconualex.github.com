(()=>{
const el=id=>document.getElementById(id)
const btn=el('pairButton'),box=el('pairBox'),info=el('pairInfo')
let peer,channel,interval,previous='',secret
function stop(){
 const old=peer
 peer=channel=null;secret=null;pairedManual(false)
 clearInterval(interval);old?.destroy()
 btn.textContent='Telecomandă'
 el('pairQR').replaceChildren();el('pairCode').textContent=''
 box.close()
}
window.stopManualRemote=stop
el('unpair').onclick=stop
function status(){
 if(hostMode||!channel?.open)return
 const state={manual:manualState(),running,opening,number:drawn[0]||0,count:drawn.length,left:bag.length,claim:prize.open?titleWin.textContent:'',back:returnGame.textContent,locked:linePay.readOnly,amounts:payouts.map(f=>f.value),speed:speed.value,volume:vol.value}
 const key=JSON.stringify(state)
 if(key!==previous){channel.send(state);previous=key}
}
function act(d){
 if(hostMode||!d||typeof d!=='object')return
 if(d.action==='volume'||d.action==='speed'){
  const f=d.action==='volume'?vol:speed
  if(Number.isInteger(d.value)&&d.value>=Number(f.min||0)&&d.value<=Number(f.max||100)){
   f.value=d.value;f.dispatchEvent(new Event('input'))
  }
 }else if(d.action==='amount'&&[0,1].includes(d.index)&&!payouts[d.index].readOnly&&typeof d.value==='string'&&/^\d{0,7}([.,]\d{0,2})?$/.test(d.value)){
  const f=payouts[d.index];f.value=d.value;f.oninput();f.onblur()
 }else if(d.action==='reset'){
  prize.close();resetGame(true)
 }else if(!opening){
  if(prize.open){if(d.epoch!==manualRound)return
   if(d.action==='verify')checkSerial(d.value)
   if(d.action==='back')returnGame.click()}
  else if(d.action==='play'&&!running&&bag.length)toggle()
  else if(d.action==='pause'&&running)toggle()
  else if(['Linie','Bingo'].includes(d.action)&&drawn.length)claim(d.action)
 }
 previous='';status()
}
btn.onclick=()=>{
 if(hostMode)return
 box.showModal()
 if(peer)return
 if(!running&&!opening&&player.paused){
  player.volume=0;player.src='data:audio/mpeg;base64,'+clips[1]
  player.play().then(()=>{if(!opening&&!running)player.pause()}).catch(()=>{})
 }
 const digits=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0')
 const id=digits();secret=digits()
 info.textContent='Conectare…'
 const hub=peer=new Peer('v59-control-'+id)
 hub.on('open',()=>{
  if(peer!==hub)return
  const qr=qrcode(0,'M');qr.addData(new URL('../control/#'+id+secret,location.href).href);qr.make()
  el('pairQR').innerHTML=qr.createImgTag(5,18,'Asociază telefonul')
  el('pairCode').textContent=id+' '+secret
  info.textContent=channel?.open?'Telefon conectat':'Aștept telefonul'
 })
 hub.on('connection',c=>{
  let paired=false
  const limit=setTimeout(()=>{if(!paired)c.close()},10000)
  c.on('data',d=>{
   if(peer!==hub||hostMode)return c.close()
   if(!paired){
    if(d?.pin!==secret||channel?.open){c.send({error:'Cod incorect sau alt telefon conectat.'});return}
    clearTimeout(limit);paired=true;channel=c;pairedManual(true);previous=''
    info.textContent='Telefon conectat';btn.textContent='● Telecomandă'
    box.close();status();return
   }
   if(c===channel)act(d)
  })
  c.on('close',()=>{clearTimeout(limit);if(channel===c){channel=null;pairedManual(false);btn.textContent='Telecomandă';info.textContent='Aștept telefonul'}})
  c.on('error',()=>c.close())
 })
 hub.on('error',()=>{if(peer===hub)info.textContent='Conexiune indisponibilă. Dezactivează și reîncearcă.'})
 hub.on('disconnected',()=>{if(peer===hub&&!hub.destroyed)setTimeout(()=>{if(peer===hub&&hub.disconnected)hub.reconnect()},1500)})
 interval=setInterval(status,250)
}
})()
