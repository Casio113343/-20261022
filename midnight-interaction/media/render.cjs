// 离线制作工具。每一帧仅根据机位与帧号绘制；输出无声 VP9。
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {writeFileSync}=require('node:fs')
const flashes={12:[1],14:[1,2,3],19:[2],22:[0,2],24:[0,1,2],28:[0,1]}
const ramp=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
function paint(image,upper,f){
  const canvas=createCanvas(800,400),c=canvas.getContext('2d')
  c.drawImage(image,0,upper?0:627,1254,621,0,0,800,400)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const path=(xy,color,width)=>{
    c.beginPath()
    xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
  const text=(x,y,s,size,color)=>{c.font='bold '+size+'px Consolas';c.fillStyle=color;c.fillText(s,x,y)}
  const t=f/25, sec=Math.floor(t),pulse=f%25<5 && (upper?!!flashes[sec]:[2,4,8].includes(sec))
  const black='#0b1013'
  function body(x,y,a,style,lit,reach){
    c.save();c.translate(x,y);c.rotate(a)
    const skin=lit?'#d9b28f':style===5?'#101a1c':'#574237'
    oval(0,-104,20,26,skin)
    oval(0,-123,22,12,'#110e0d')
    if(style===0||style===2)path([[-18,-122],[-22,-95],[-19,-79]],'#171416',9)
    if(lit){
      path([[-14,-109],[-6,-110]],black,3);path([[6,-110],[13,-109]],black,3)
      path([[-7,-93],[5,-93]],'#823c31',2)
      if(style===2||style===3){c.strokeStyle=black;c.lineWidth=2;c.strokeRect(-17,-108,14,9);c.strokeRect(3,-108,14,9)}
    }
    path([[-17,0],[-22,-60],[0,-71],[22,-60],[17,0],[0,0],[0,-52]],black,30)
    path([[-19,-76],[0,-20],[16,-76]],'#363938',3)
    if(style===4){path([[-10,-76],[0,-43],[10,-76]],'#d7d6c6',8);rect(-12,-73,24,7,black)}
    path([[-29,-59],[-44,-14],[-36,16]],black,16)
    if(!reach)path([[28,-58],[42,-14],[32,15]],black,16)
    c.restore()
  }
  if(upper&&t<8){
    rect(303,66,194,265,'#91b5c526')
    const bend=ramp(f,0,15)-.64*ramp(f,72,108)
    body(400,219+85*bend,-bend*.55,4,true,false)
    rect(385,155+90*bend,90,53,'#dfdfcd')
    text(402,191+90*bend,f<96?'317':f>=125?'271':'',30,black)
    const hand=388+78*ramp(f,88,125)
    oval(hand,190+90*bend,9,11,'#bd9778')
    rect(303,331-234*ramp(f,0,24),194,234*ramp(f,0,24),'#b4132066')
    c.lineWidth=3;c.strokeStyle='#dbcbaa';c.strokeRect(303,66,194,265)
    rect(294,328,212,8,'#ac8455')
    rect(195,331-268*ramp(f,182,200),410,268*ramp(f,182,200),'#100f13')
  }else if(upper){
    rect(183,65,434,260,'#100f13')
    ;[172,323,477,628].forEach((x,i)=>{
      const seen=pulse&&flashes[sec].includes(i)
      if(seen)body(x,242+2*Math.sin(3*t+i),0,i,true,false)
      else rect(x-48,170,96,142,'#0b0c0e')
      path([[x,258],[x,331]],'#946c44',7)
      oval(x,252,22,8,'#e4dcc5')
      ;[-13,-6,1,8].forEach(a=>path([[x+a,253],[x+a-3,264]],'#f8efdb',5))
      rect(x-20,328,40,5,'#b28b54')
    })
  }else{
    rect(145,329,306,12,'#81958d')
    const fall=ramp(f,100,121)**1.5
    const x=325-67*fall,y=223+86*fall+54*(1-ramp(f,0,41))
    path([[x,y],[x+7,281],[x+27,327]],black,23)
    path([[x,y],[x-24,272],[x-38,327]],black,22)
    body(x,y,-1.57*fall,4,true,false)
    const ax=643-181*ramp(f,0,89)+92*ramp(f,124,200)
    const stride=13*Math.sin(f/6)*(f<89||f>124?1:0)
    ;[-1,1].forEach(n=>path([[ax+n*10,227],[ax+n*(20+stride),284],[ax+n*(25+stride),334]],black,22))
    body(ax,224,0,5,false,true)
    const hit=ramp(f,85,100),retract=ramp(f,101,128)
    const handX=ax-38-28*hit+19*retract,handY=112+48*hit+27*retract
    path([[ax-26,162],[ax-47,194],[handX,handY]],black,22)
    path([[handX,handY],[handX-61*hit-10,handY-85+46*hit+106*retract]],'#a2aaa5',7)
    oval(handX,handY,10,9,black)
    rect(423,86,377,65,'#0c1517');rect(423,88,377,4,'#465455')
    rect(683,12,22,360,'#0a1415')
  }
  if(pulse)rect(0,0,800,400,upper?'#f8c78222':'#a0f2ec20')
  rect(321,46,158,10,'#151817')
  c.shadowColor='#ffeecc';c.shadowBlur=pulse?16:0
  rect(324,48,152,6,pulse?'#fffde9':'#4e564e')
  c.shadowBlur=0
  text(22,31,(upper?'U':'L')+'  '+String(sec).padStart(2,'0')+':'+String(f%25).padStart(2,'0'),18,'#f7f6ec')
  return canvas
}
async function generate(image,upper){
  const file=upper?'upper':'lower'
  const proc=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','800x400','-r','25','-i','-','-pix_fmt','yuv420p','-c:v','libvpx-vp9','-threads','4','-row-mt','1','-speed','4','-crf','30','-b:v','0','-g','12','src/assets/'+file+'.webm'],{stdio:['pipe','inherit','inherit']})
  const done=once(proc,'exit')
  for(let f=0;f<(upper?875:250);f++){
    const frame=paint(image,upper,f)
    if(f===(upper?600:100))writeFileSync('dist/'+file+'.png',frame.toBuffer('image/png'))
    if(!proc.stdin.write(frame.data()))await once(proc.stdin,'drain')
  }
  proc.stdin.end()
  if((await done)[0]!==0)throw Error('生成失败')
}
loadImage('media/hall.png').then(async image=>{await generate(image,true);await generate(image,false)})
