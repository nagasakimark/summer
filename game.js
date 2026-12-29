import {model} from './model.js'
import house from './cottage.png'
import bay from './coast.png'
import dusk from './evening.png'
const $=id=>document.getElementById(id), main=document.querySelector('main'),panel=$('panel'),paths=$('paths'),ctx=$('fx').getContext('2d')
const names=['My room','Kitchen','Garden','Rose Lane','Harbour','The cove','Headland','Sunset','Tea time','Bedtime']
const shots=[
// camera pitch, character scale, back and front limits, left and right endpoints at each depth
 [.44,.16,53,98,36,56,12,70],[.49,.165,51,98,26,40,9,66],
 [.29,.15,48,99,51,69,19,72],[.045,.216,61,98,54,62,16,87],
 [.22,.14,77,98,23,76,29,73],[.13,.17,65,98,36,89,36,94],
 [.067,.158,47,99,31,45,32,71],[.076,.165,54,99,34,47,32,72],
 [.45,.15,55,98,23,45,9,65],[.44,.16,55,98,34,52,15,72]]
let r=-1,x=45,y=79,dx=0,dy=0,t=0,move=null,draw,portrait=false,playing=false,keys={},last=0,swing=-4,delay=0,idle=0,buttons=[],message=0,busy=false
let caught=false,met=false,col='',shell='',found=false,radio=false,feeling='',food='',seen=new Set(),mute=false,ac,sea
const near=(u,v)=>Math.hypot(u-x,v-y)
function plate(el,num){
 el.style.backgroundImage='url('+[house,bay,dusk][Math.floor(num/4)]+')'
 el.style.backgroundPosition=(num%2?'100%':'0')+' '+(num%4>1?'100%':'0')
}
plate($('bg'),11)
function sound(){
 if(!window.AudioContext)return
 ac=new AudioContext()
 let src=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate),a=b.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 src.buffer=b;src.loop=true
 let filter=ac.createBiquadFilter();filter.frequency.value=830;sea=ac.createGain();sea.gain.value=0
 src.connect(filter).connect(sea).connect(ac.destination);src.start()
}
function tone(hz,len=.7,vol=.045,offset=0,end=hz){
 if(!ac||mute)return
 let o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+offset
 o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(end,at+len)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+len)
 o.connect(g).connect(ac.destination);o.start(at);o.stop(at+len)
}
function tune(notes){notes.forEach((n,i)=>tone(n,1.6,.045,i*.27))}
function voice(line){
 if(!mute&&window.speechSynthesis){
 speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(line);u.rate=.82;u.lang='en-GB';speechSynthesis.speak(u)
 }}
function note(line,seconds=3){$('caption').textContent=line;message=t+seconds}
function close(){
 window.speechSynthesis?.cancel();panel.hidden=true;portrait=false;idle=t;paths.hidden=false;$('corner').hidden=false
}
function ask(name,line,opts,read=true,paper=false){
 move=null;keys={};paths.hidden=true;$('corner').hidden=true;message=0
 panel.className=paper?'paper':'';panel.replaceChildren();panel.hidden=false
 function add(tag,txt,fn){let el=document.createElement(tag);el.textContent=txt;panel.append(el);if(fn){el.onclick=fn;el.setAttribute('aria-label',txt)};return el}
 if(read&&!mute&&window.speechSynthesis){add('button','Listen',()=>voice(line)).className='audio';voice(line)}
 add('b',name);add('p',line)
 for(let [label,fn] of opts)add('button',label,()=>{close();fn?.()})
 panel.scrollTop=0
}
function one(name,line,fn){ask(name,line,[['OK',fn]])}
function enter(n,u,v){
 r=n;x=u;y=v;move=null;keys={};busy=false;idle=t;seen.add(r);plate($('bg'),n);plate($('mask'),n)
 $('mask').style.clipPath=({0:'polygon(72% 84%,92% 42%,100% 42%,100% 100%,76% 100%)',1:'polygon(67% 76%,100% 60%,100% 100%,64% 100%)',2:'polygon(0 67%,13% 81%,23% 100%,0 100%)',4:'polygon(76% 84%,100% 74%,100% 100%,95% 100%,76% 93%)',6:'polygon(77% 52%,79% 52%,81% 90%,76% 90%)'})[n]||'inset(100%)'
 routes();note(names[r],1.9)
 if(n===7){tone(392,3);tone(293.66,3,.04,.8)}
 if(n===8)tea()
 if(n===9)note('My diary is by the bed.')
}
function route(label,a,b,u,v,fn,symbol='↑'){
 let el=document.createElement('button');el.setAttribute('aria-label',label)
 el.innerHTML=symbol+'<small>'+label+'</small>';el.style.left=a+'%';el.style.top=b+'%'
 el.onclick=()=>go(u,v,fn);paths.append(el);buttons.push({el,u,v,fn})
}
function routes(){
 paths.replaceChildren();buttons=[]
 const back=(label,a,n,u,v)=>route(label,a,94,a,97,()=>enter(n,u,v),'↓')
 switch(r){
 case 0:
 route('Radio',65,26,54,60,()=>{radio=true;tune([392,494,587,659,587,494,440,392]);note('A song from home…')},'♪')
 route('Look',23,36,33,65,()=>one('Me','The sea! It’s blue!'),'·')
 back('Kitchen',39,1,40,89);break
 case 1:
 back('Upstairs',36,0,40,87)
 route('Garden',29,43,31,52,()=>enter(2,46,88))
 route('Breakfast',78,78,62,86,()=>ask('Aunt May','Good morning! How are you?',[['I’m happy!',()=>{feeling='happy';one('Aunt May','Me too! Charlie is at the harbour.')}],['I’m hungry!',()=>{feeling='hungry';one('Aunt May','Toast? Here you are!')}]]),'·');break
 case 2:
 back('Kitchen',46,1,33,63)
 route('Rose Lane',61,41,61,49,()=>enter(3,44,88))
 if(!caught)route('Net',84,86,58,73,cast,'◯')
 break
 case 3:
 back('Garden',46,2,59,60)
 route('Harbour',57,55,57,62,()=>enter(4,36,92))
 route('Post',11,54,27,89,()=>one('Me','A red postbox!'),'·');break
 case 4:
 back('Rose Lane',47,3,56,70)
 route('Charlie',66,55,55,83,charlie,'·')
 route('Cove',90,77,74,81,()=>enter(5,80,90),'→')
 route('Hill',10,76,25,79,()=>enter(6,58,89),'←');break
 case 5:
 back('Harbour',72,4,66,90)
 route('Rock pool',24,74,42,80,pool,'·')
 route('Hill',72,40,71,66,()=>enter(6,48,91))
 break
 case 6:
 back('Harbour',50,4,32,88)
 route('Cove',83,66,65,86,()=>enter(5,74,70),'→')
 route('Watch sunset',37,38,38,48,()=>ask('On the hill','Stay until sunset?',[['Yes',()=>enter(7,51,78)],['Later'] ],false))
 break
 case 7:back('Home for tea',50,8,39,86);break
 case 8:back('Upstairs',38,9,45,86);break
 case 9:route('Diary',67,63,54,79,diary,'✎');break
 }
}
function charlie(){
 portrait=true
 if(met)return one('Charlie','Look! A boat! Let’s go to the beach.')
 ask('Charlie','Hello! I’m Charlie.',[['Hi! I’m Mia.',colour],['Hello!',colour]])
}
function colour(){
 portrait=true
 ask('Charlie','What colour do you like?',['Blue','Red','Green'].map(v=>['I like '+v.toLowerCase()+'.',()=>{
 col=v.toLowerCase();met=true;portrait=true
 one('Charlie',v+'! Here’s a '+col+' boat for you.',()=>note('A paper boat! Try the rock pool.'))
 }]))
}
function pool(){
 if(met&&!found){
 found=true;tune([523,659,784]);return one('Me','My '+col+' boat!',()=>note('Tap the pool again to look for shells.'))
 }
 if(shell)return one('Me','My '+shell+' shell.')
 ask('Rock pool','What do you want?',['pink','white'].map(v=>['A '+v+' shell, please.',()=>{shell=v;one('Me','A '+v+' shell!')}]))
}
function tea(){
 ask('Aunt May','Tea’s ready! What do you like?',['fish','peas','chips'].map(v=>['I like '+v+'.',()=>{food=v;one('Aunt May','Here you are!',()=>note('Time for bed.'))}]))
}
function memories(){
 return [met?'I met Charlie.':'',caught?'I saw a butterfly.':'',shell?'I found a '+shell+' shell.':'',found?'My boat is '+col+'.':'',food?'I like '+food+'.':''].filter(Boolean)
}
function diary(){
 let opts=memories();opts.push('I saw the sea.')
 ask('Friday, 1 August 1997','My favourite memory…',opts.map(v=>[v,()=>ask('My diary',v+'\nHow do you feel?',['happy','sleepy'].map(f=>['I’m '+f+'.',()=>finish(v,f)]),false,true)]),false,true)
}
function finish(v,f){
 playing=false;paths.hidden=true;$('corner').hidden=true;$('actors').hidden=true;$('mask').hidden=true
 ctx.clearRect(0,0,800,600);plate($('bg'),10);$('finish').hidden=false
 $('entry').innerText=v+'\nI’m '+f+'.\nGoodnight, Willow Bay.'
 tune([392,494,587,740,659,587,494,392])
}
$('again').onclick=()=>location.reload()
function book(){
 const tips=['Go downstairs for breakfast.','The garden is through the open door.','Tap the butterfly to catch it. Go through the white gate.','Follow the lane down to the sea.','Meet Charlie, visit the cove or climb the hill.','Try the rock pool. The steps lead up to the hill.','Walk to the end of the path for sunset.','Go home for tea.','Go upstairs.','Write in your diary.']
 ask('1 August   /   '+names[r],tips[r]+'\n'+memories().join(' ')+'\n\nTap to walk. Tap a place to go there.\nArrow keys to move · Space to interact · H for paths.',[['Back'],[mute?'Sound on':'Sound off',()=>{mute=!mute;book()}],['Show paths',()=>{idle=t+8}]],false,true)
}
$('corner').onclick=book
function butterfly(){return [53+13*Math.sin(t*.91),59+5*Math.cos(t*1.7)]}
function cast(){
 if(caught||r!==2)return
 swing=t
 let [a,b]=butterfly()
 if(near(a,b+13)<19){caught=true;routes();tune([784,988,1175]);setTimeout(()=>{if(r===2&&panel.hidden)ask('Small tortoiseshell','An orange butterfly!',[['Let it go',()=>note('It flew over the gate.')]])},470)}
 else note('A little closer…')
}
function go(u,v,fn){move={u,v,fn};idle=t;keys={}}
function clamp(a,l,h){return Math.min(h,Math.max(l,a))}
function bounds(u,v){
 let [,,lo,hi,a,b,d,e]=shots[r];v=clamp(v,lo,hi)
 let k=(v-lo)/(hi-lo)
 return [clamp(u,a+(d-a)*k,b+(e-b)*k),v]
}
main.addEventListener('pointerdown',ev=>{
 if(!playing||!panel.hidden||ev.target.closest('button'))return
 let rect=main.getBoundingClientRect(),u=100*(ev.clientX-rect.x)/rect.width,v=100*(ev.clientY-rect.y)/rect.height
 if(r===2&&!caught){let [a,b]=butterfly();if(Math.hypot(u-a,v-b)<10)return go(54,72,cast)}
 if(r===4&&Math.abs(u-66)<7&&v>53&&v<86)return go(54,83,charlie)
 if(t-idle>5){idle=t;return} go(...bounds(u,v))
})
window.onkeydown=e=>{
 if(!playing||!panel.hidden||e.repeat)return
 let k=e.key.toLowerCase()
 if(k==='h'){idle=t+6;return}
 if(k==='escape'||k==='d')return book()
 if(k===' '){
 e.preventDefault()
 if(r===2&&!caught&&y<86)return cast()
 let b=buttons.slice().sort((a,b)=>near(a.u,a.v)-near(b.u,b.v))[0]
 if(b)b.el.click();return
 }
 keys[k]=true;move=null
}
window.onkeyup=e=>delete keys[e.key.toLowerCase()]
window.onblur=()=>keys={}
function effects(){
 ctx.clearRect(0,0,800,600)
 if(portrait)return
 const c=ctx
 if(r>=3&&r<=7){
 for(let i=0;i<3;i++){
 let a=(t*24+i*44)%1000-100,b=80+i*16+Math.sin(t+i)*12
 c.beginPath();c.moveTo(a-10,b-3);c.quadraticCurveTo(a-3,b-5,a,b+Math.sin(t*5+i)*3);c.quadraticCurveTo(a+4,b-5,a+10,b-3);c.strokeStyle=r===7?'#542f38':'#fffee7';c.lineWidth=1.8;c.stroke()
 }}
 if(r===4||r===5||r===7){
 for(let i=0;i<75;i++){
 let a=(r===7?468:365)+Math.sin(i*531)*(r===7?30:164),b=(r===4?373:r===7?246:311)+Math.cos(i*31)*26
 c.fillStyle='rgba(255,255,224,'+Math.max(0,Math.sin(t*3+i*18)*.8)+')';c.fillRect(a,b,1+4*Math.cos(t+i),1.6)
 }}
 if(r===5&&found){
 c.save();c.translate(216+12*Math.sin(t),493+3*Math.sin(3*t));c.rotate(.1*Math.sin(3*t))
 c.fillStyle={red:'#ec3e2c',blue:'#4292ed',green:'#53c462'}[col];c.beginPath();c.moveTo(-32,-7);c.lineTo(32,-7);c.lineTo(17,7);c.lineTo(-17,7);c.fill()
 c.fillStyle='#fff7d7';c.beginPath();c.moveTo(-16,-7);c.lineTo(1,-31);c.lineTo(16,-7);c.fill();c.restore()
 }
 if(r===2&&!caught){
 let [a,b]=butterfly()
 c.save();c.translate(a*8,b*6);c.rotate(.3*Math.sin(t*3))
 for(let k of [-1,1]){
 let w=5+Math.abs(10*Math.cos(t*10))
 c.beginPath();c.ellipse(k*w,-2,w,12,k*.45,0,Math.PI*2);c.fillStyle='#ff971d';c.fill();c.lineWidth=3;c.strokeStyle='#41281b';c.stroke()
 c.fillStyle='#fff';c.fillRect(k*w,-11,3,4)
 }c.restore()
 }}
let stepAt=0,birdAt=0
function frame(ms){
 requestAnimationFrame(frame)
 let dt=Math.min(.06,(ms-last)/1000);last=ms;t+=dt
 if(sea)sea.gain.value=mute||!playing?0:(.032+.014*Math.sin(t*1.4))*[.14,.18,.36,.58,.96,1,.7,.45,.18,.12][r]
 if(!playing)return
 if(!panel.hidden||t>message)$('caption').textContent=''
 let walk=false
 if(panel.hidden){
 let u=Number(!!(keys.arrowright))-Number(!!(keys.arrowleft||keys.a)),v=Number(!!(keys.arrowdown||keys.s))-Number(!!(keys.arrowup||keys.w))
 if(move){u=move.u-x;v=move.v-y}
 let dist=Math.hypot(u,v*.75),travel=dt*(20+(y-45)*.39)
 if(move&&dist<travel+.14){
 let fn=move.fn;move=null;fn?.()
 }else if(dist){
 dx=u/dist;dy=v/dist;walk=true;idle=t
 let [a,b]=bounds(x+dx*travel,y+dy*travel)
 if(!move){const exit=buttons.find(z=>near(z.u,z.v)<3&&((z.v>=97&&v>0)||(z.v<=shots[r][2]+1&&v<0)));if(exit){keys={};exit.fn();return}} if(move&&Math.hypot(a-x,b-y)<.001){let fn=move.fn;move=null;fn?.()}
 else{x=a;y=b}
 if(t>stepAt){tone(r===0?133:97,.09,.024,0,40);stepAt=t+.24}
 }
 if(t>birdAt&&r>=2&&r<=7){tone(1850,.16,.012,0,2700);tone(2350,.21,.01,.21,1690);birdAt=t+6+Math.random()*7}
 }
 paths.style.opacity=walk||t-idle>5?0:1
 paths.style.pointerEvents=walk||t-idle>5?'none':'auto'
 let elapsed=t-swing
 draw({x,y,dx,dy,walk,time:t,swing:elapsed<.55?Math.sin(elapsed*5.7):0,net:r===2||r===6||r===7,boy:r===4?[66,81]:null,portrait,pitch:shots[r][0],size:shots[r][1],warm:r>=7})
 effects()
}
$('begin').onclick=()=>{
 try{draw=model($('actors'))}catch(e){$('begin').innerText='Please enable WebGL 2 in your browser.';console.error(e);return}
 $('cover').hidden=true;playing=true;sound();tune([392,494,587,784]);enter(0,44,81);requestAnimationFrame(frame)
 ask('Friday, 1 August 1997','My first day in Cornwall!\n\nTap to walk. Tap to show paths. Follow the arrows.\nOpen ☰ for help.',[['Get up']],false,true)
}


