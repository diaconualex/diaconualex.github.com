// Each six-card strip spans 1..90. File boundaries need not match page boundaries.
const stocks=new Map()
const stockStatus=document.querySelector('#stockStatus')
const sold=document.querySelector('#sold')
let gameId=crypto.randomUUID(),registering=false
const depleted='Stoc epuizat. Adaugă fișiere text noi pentru acest preț.'
async function stock(price){
 if(stocks.has(price))return stocks.get(price)
 const manifest=await fetch('../stoc/loturi.json',{cache:'no-cache'})
 if(!manifest.ok)throw Error('Lista loturilor nu este disponibilă.')
 const total=(await manifest.json())[price]
 if(!Number.isInteger(total)||total<1)throw Error('Număr de fișiere invalid.')
 const files=await Promise.all(range(total).map(async i=>{
  const response=await fetch('../stoc/'+price+'RON/'+String(i).padStart(2,'0')+'.txt')
  if(!response.ok)throw Error('Fișier indisponibil. Verifică internetul.')
  const blocks=(await response.text()).trim().split(/\r?\n\s*\r?\n/)
  if(blocks.length!==1000)throw Error('Fișier incomplet.')
  return blocks.map(block=>{
   const match=/^Seria: (\d{5})\r?\nR1: ([\d,]+)\r?\nR2: ([\d,]+)\r?\nR3: ([\d,]+)$/.exec(block)
   if(!match)throw Error('Format de carton invalid.')
   const grid=cleanRows(match.slice(2).map(row=>row.split(',').map(Number)))
   return {id:+match[1],grid,signature:grid.flat().sort((a,b)=>a-b).join('-')}
  })
 }))
 const cards=files.flat(),pages=[]
 if(new Set(cards.map(c=>c.id)).size!==cards.length||new Set(cards.map(c=>c.signature)).size!==cards.length)throw Error('Serii sau grile duplicate.')
 for(let i=0;i<cards.length;){
  const page=cards.slice(i,Math.min(i+6,(Math.floor(i/10000)+1)*10000))
  i+=page.length
  if(page.some((c,j)=>c.id!==page[0].id+j))throw Error('Serii neconsecutive.')
  pages.push(page)
 }
 stocks.set(price,pages)
 return pages
}
function asTicket(card){
 return card.grid.map(row=>{
  const cells=Array(9).fill(0)
  for(const n of row)cells[Math.min(8,Math.floor(n/10))]=n
  return cells
 })
}
async function available(price,count=0){
 const pages=await stock(price)
 return catalog(count?'readwrite':'readonly',(store,done,fail)=>{
  const keys=store.getAllKeys(),numbers=store.index('numbers').getAllKeys()
  numbers.onsuccess=()=>{
   const ids=new Set(keys.result),seen=new Set(numbers.result)
   const free=pages.filter(page=>page.every(c=>!ids.has(c.id)&&!seen.has(c.signature))).sort((a,b)=>b.length-a.length)
   const left=free.reduce((n,p)=>n+p.length,0)
   if(!count)return done(left)
   if(count>left)return fail(Error(left?'Au rămas '+left+' bilete. Actualizează cantitatea.':depleted))
   const groups=[]
   for(const page of free){
    if(!count)break
    if(page.length>count&&count===4)continue
    if(page.length>count)return fail(Error('Alege o cantitate disponibilă.'))
    for(const {id,grid,signature} of page)store.add({grid,signature,price},id)
    groups.push({first:page[0].id,tickets:page.map(asTicket)})
    count-=page.length
   }
   if(count)return fail(Error("Cantitate indisponibilă."))
   done(groups)
  }
 })
}
let refreshId=0
async function refreshStock(){
 const seq=++refreshId,button=tickets.querySelector('.gold')
 const price=colors[+palette.querySelector('input:checked').value][2]
 button.disabled=true
 stockStatus.textContent='Verific stocul…'
 try{
  const left=await available(price)
  if(seq!==refreshId)return
  const amounts=range(Math.min(100,Math.floor(left/6))).map(i=>6*i)
  if(left%6&&left<=600)amounts.push(left)
  qty.innerHTML=amounts.map(n=>'<option>'+n+'</option>').join('')
  stockStatus.textContent=left?left+' bilete disponibile · '+price+' RON':depleted
  button.disabled=!left
 }catch(e){if(seq===refreshId)stockStatus.textContent=e.message}
}
palette.addEventListener('change',refreshStock)
function register(ids,claim=false){
 const round=gameId
 return catalog('readwrite',(store,done,fail)=>{
  for(const id of ids){
   const q=store.get(id)
   q.onsuccess=()=>{
    const card=q.result
    if(!card?.grid)return fail(Error('#'+id+' · Serie neemisă.'))
    if(card.played&&card.played!==round)return fail(Error('#'+id+' · Carton deja jucat.'))
    if(claim&&card.price&&!card.played)return fail(Error('#'+id+' · Carton neînscris în această partidă.'))
    store.put({...card,played:round},id)
   }
  }
  done(ids.length)
 })
}
function parseSales(text){
 const ids=new Set()
 for(const item of text.trim().split(/[,;\s]+/)){
  const m=/^([1-9]\d{4})(?:-([1-9]\d{4}))?$/.exec(item)
  if(!m||+m[2]<+m[1])throw Error('Folosește serii sau intervale, de exemplu 10000-10005, 10009.')
  for(let n=+m[1];n<=+(m[2]||m[1]);n++)ids.add(n)
 }
 return [...ids]
}
async function startPaper(){
 if(registering)return
 registering=true
 try{
  if(!sold.value.trim()){
   const pending=await catalog('readonly',(store,done)=>{
    const q=store.openCursor()
    q.onsuccess=()=>{
     const c=q.result
     if(!c)return done(false)
     if(c.value.price&&!c.value.played)return done(true)
     c.continue()
    }
   })
   if(pending&&!confirm('Există bilete tipărite disponibile. Începi fără ele? Apasă Anulare pentru a înscrie seriile vândute.')){
    if(!tickets.open)tickets.showModal()
    refreshStock();sold.focus();return
   }
   if(!opening&&!drawn.length&&!hostMode)begin()
   return
  }
  const ids=parseSales(sold.value)
  await register(ids)
  sold.value=''
  if(tickets.open)tickets.close()
  begin()
 }catch(e){alert(e.message)}finally{registering=false}
}
