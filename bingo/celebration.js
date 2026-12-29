function confetti(parent=document.body){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:9999'
 parent.append(c)
 const w=c.width=innerWidth,h=c.height=innerHeight,begin=performance.now()
 const pieces=Array.from({length:Math.min(190,w/3)},(_,i)=>({
  side:i%2,delay:Math.random()*.42,vx:(.08+Math.random()*.64)*w,
  vy:h*(.74+Math.random()*.8),spin:Math.random()*15+4,
  color:['#ffbb1a','#fff2c0','#ffda64','#90baff','#ffffff'][i%5]
 }))
 function frame(now){
  const time=(now-begin)/1000
  if(time>3.6||!c.isConnected){c.remove();return}
  ctx.clearRect(0,0,w,h)
  for(const p of pieces){
   const t=time-p.delay
   if(t<0)continue
   const x=p.side*w+(p.side?-1:1)*p.vx*(1-Math.exp(-1.6*t))+10*Math.sin(t*p.spin)
   const y=.72*h-p.vy*t+.55*h*t*t
   ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*t);ctx.fillStyle=p.color
   ctx.fillRect(-5,-3,10,6*Math.cos(t*p.spin));ctx.restore()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
