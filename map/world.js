import art from './shore.png'
import {model} from '../model.js'
const $=id=>document.getElementById(id),main=document.querySelector('main'),ctx=$('land').getContext('2d'),fg=$('front').getContext('2d')
const plate=document.createElement('canvas');plate.width=640;plate.height=480
const still=plate.getContext('2d'),pic=new Image(),panel=$('dialog'),tips=$('tips'),prompt=$('prompt')
const {sin,cos,hypot,PI}=Math,clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
const draw=model($('kid'))
const names=['Rose Cottage','Willow Bay','The old pier','Shell Cove']
let r=0,x=241,y=369,dx=1,dy=0,t=0,last=0,moving=false,dest=null,keys={},showUntil=0,labelUntil=0,angle=0
let caught=false,colour='',crabs=0,shell=0,skips=0,swing=-5,line=null,foot=[],step=0,stones=[],rings=[],shoal=[],scare=-8,boatAt=-30,look=false
let audio,wind,mute=false,bird=1,started=false,help=false,points=[],nearby=null,mem=[],finished=false
function sound(){
 if(audio||!window.AudioContext)return
 audio=new AudioContext()
 let a=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate),b=a.getChannelData(0)
 for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1
 let s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=a;s.loop=true;wind=audio.createGain();wind.gain.value=0;f.frequency.value=720
 s.connect(f).connect(wind).connect(audio.destination);s.start()
}
function tone(a,b,sec,vol=.03,wait=0){
 if(!audio||mute)return
 let o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+wait
 o.frequency.setValueAtTime(a,at);o.frequency.exponentialRampToValueAtTime(b,at+sec)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.011);g.gain.exponentialRampToValueAtTime(.0001,at+sec)
 o.connect(g).connect(audio.destination);o.start(at);o.stop(at+sec)
}
function speak(q){if(!mute&&window.speechSynthesis){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(q);u.lang='en-GB';u.rate=.86;speechSynthesis.speak(u)}}
function note(q,d=2.7){$('label').textContent=q;labelUntil=t+d}
function remember(q){if(!mem.includes(q))mem.push(q)}
function clear(){window.speechSynthesis?.cancel();panel.hidden=true;look=false;help=false;$('book').hidden=false}
function say(name,q,options=[['OK']],paper=false){
 dest=null;keys={};help=false;tips.hidden=prompt.hidden=$('book').hidden=true;labelUntil=0
 panel.className=paper?'journal':'';panel.hidden=false;panel.replaceChildren()
 function el(tag,text,fn){let e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;panel.append(e);return e}
 if(!paper&&!mute&&window.speechSynthesis){el('button','Listen',()=>speak(q)).className='listen';speak(q)}
 el('b',name);el('p',q)
 for(let [label,cb] of options)el('button',label,()=>{clear();cb?.()})
 panel.scrollTop=0
}
function notebook(){
 if(line){line=null;note("Line wound in.")}
 say('Friday, 1 August 1997', [
 'Walk up the lane. Look for a butterfly.',
 'Left to the cottage, right to the pier. Walk towards me for the beach.',
 'Go to the blue box. Pull when the line dips! Walk back down the pier to leave.',
 'Tap the shells or the sea. Walk right to return to the harbour.'
 ][r]+'\n\n'+(mem.join(' ')||'My first day in Cornwall.')+'\n\nTap a place or use the arrow keys. Space to act. H shows places.',[['Back'],['Show places',()=>{help=true}],[mute?'Sound on':'Sound off',()=>{mute=!mute;notebook()}]],true)
}
$('book').onclick=notebook
function diary(){
 const list=[...mem,'I saw the sea.']
 say('My diary   ·   1 August','What will I remember?',list.map(q=>[q,()=>say('My diary',q+'\nHow do you feel?',['happy','sleepy'].map(f=>['I’m '+f+'.',()=>{finished=true;enter(1,278,436);say('1 August 1997',q+'\nI’m '+f+'.\nGoodnight, Willow Bay.',[['Keep exploring',()=>{finished=false}],['New day one',()=>location.reload()]],true)}]),true)]).concat([['Back']]),true)
}
function charlie(){
 look=true
 if(colour)return say('Charlie','Do you like the sea?',[['Yes, I do!',()=>remember('I like the sea.')],['No, I don’t.']])
 say('Charlie','Hello! I’m Charlie.',[['Hi! I’m Mia.',()=>{
 look=true
 say('Charlie','What colour do you like?',['red','blue','yellow'].map(c=>['I like '+c+'.',()=>{
 colour=c;remember('I like '+c+'.');boatAt=t;note('Charlie made a '+c+' paper boat!');routes()
 }]))
 }]])
}
function cast(){
 if(caught)return
 swing=t
 const [a,b]=bug()
 if(hypot(a-x,b+51-y)<77){
 caught=true;remember('I saw a butterfly.');tone(630,820,.3);routes()
 setTimeout(()=>{if(!r&&panel.hidden)say('Small tortoiseshell','An orange butterfly!',[['Let it go',()=>note('Over the hedge and away…')]])},440)
 }else note('It flew away. Try again!')
}
function startLine(){
 line={start:t,bite:t+2.2+Math.random()*1.5};scare=t;note('Watch the red float…',1.7);splash(605,172)
}
function pull(){
 let ok=t>line.bite&&t<line.bite+2.3
 line=null;splash(605,172)
 if(ok){
 crabs++;remember('I caught a crab.');tone(380,681,.23)
 say('On the line','A crab!',[['Let it go',()=>{scare=t;note('Back into the sea.');splash(605,172)}]])
 }else note('Too soon! Wait for the dip.')
}
const shells=[[217,358],[451,301],[521,417]]
function gather(i){
 if(shell&(1<<i))return
 shell|=1<<i;routes();tone(730,990,.22)
 let n=shell.toString(2).split('1').length-1
 note(['','One shell.','Two shells.','Three shells!'][n])
 if(n===3){remember('I found three shells.');say('In my pocket','How many shells?',[['Three!',()=>note('Three shells!')],['Count again',()=>speak('One, two, three.')]])}
}
function throwStone(u=369,v=65){
 if(stones.length)return
 swing=t;skips=0
 let a=x,b=y-40
 for(let i=1;i<=3;i++){
 let endX=x+(u-x)*i/3,endY=207+(v-207)*i/3
 stones.push({at:t+.36*i,u:endX,v:endY,a,b,i});a=endX;b=endY
 }
 remember('I skimmed a stone.')
}
function point(name,a,b,u,v,fn,rad=43){points.push({name,a,b,u,v,fn,rad})}
function routes(){
 points=[]
 if(!r){
 point('Harbour ›',535,222,535,241,()=>enter(1,48,427),66)
 point('Blue door',195,239,238,350,()=>mem.length?diary():say('Aunt May','How are you?',[['I’m happy!',()=>{remember('I’m happy.');note('Charlie is down by the sea.')}],['I’m hungry!',()=>note('Toast on the table!')]]),57)
 if(!caught)point('Catch',381,302,395,354,cast,41)
 }else if(r===1){
 point('‹ Cottage',49,409,12,430,()=>enter(0,521,267))
 point('Pier ›',599,415,628,425,()=>enter(2,169,420))
 point('Beach ↓',293,463,293,470,()=>enter(3,563,353))
 point('Charlie',414,345,351,420,charlie,51)
 if(colour)point('Float boat',171,325,175,399,()=>{boatAt=t;splash(175,370)})
 }else if(r===2){
 point('‹ Harbour',91,436,97,463,()=>enter(1,587,439),74)
 point('Crab line',536,44,498,114,startLine,76)
 }else{
 point('Harbour ›',584,343,621,345,()=>enter(1,267,443))
 point('Skim',339,175,338,260,()=>throwStone(),100)
 shells.forEach(([a,b],i)=>{if(!(shell&(1<<i)))point('Shell',a,b,a-16,b,gather.bind(null,i),30)})
 }
 tips.replaceChildren()
 for(let p of points){let e=document.createElement('button');e.style.left=p.a/6.4+'%';e.style.top=p.b/4.8+'%';e.textContent=p.name;e.onclick=()=>approach(p);tips.append(e)}
}
function enter(n,a,b){
 r=n;x=a;y=b;dest=null;keys={};help=false;line=null;foot=[];rings=[];stones=[];nearby=null
 let w=pic.width/2,h=pic.height/2
 still.drawImage(pic,n%2*w+2,Math.floor(n/2)*h+2,w-4,h-4,0,0,640,480)
 routes();note(names[r]);showUntil=0
 if(r===1&&!mem.length)note('← Cottage　 ·　 Beach ↓　 ·　 Pier →',3.5)
 if(r===1&&mem.length)note('Willow Bay   ·   Home through the blue door',3)
}
function bounds(a,b){
 if(r===0){
 b=clamp(b,228,472)
 let left=b<282?518-(b-228)*1.52:b<345?436-(b-282)*3.1:b<400?240-(b-345)*4:22
 return [clamp(a,left,Math.min(590,555+(b-228)*.7)),b]
 }
 if(r===1)return [clamp(a,9,631),clamp(b,397,471)]
 if(r===2){b=clamp(b,82,473);return [clamp(a,Math.max(10,540-1.28*b),603-.63*b),b]}
 return [clamp(a,101,630),clamp(b,227,469)]
}
function go(a,b,fn){let [u,v]=bounds(a,b);dest={u,v,fn};keys={};help=false;showUntil=0}
function approach(p){
 if(r===0&&p.name==='Harbour ›'&&x<432)go(490,329,()=>go(p.u,p.v,p.fn))
 else go(p.u,p.v,p.fn)
}
function act(){
 if(line)return pull()
 if(nearby)return approach(nearby)
 if(!r&&!caught)return cast()
 if(r===3)return throwStone()
 help=true
}
prompt.onclick=act
main.onpointerdown=e=>{
 if(!panel.hidden||e.target.closest('button'))return
 sound()
 if(line)return pull()
 let rect=main.getBoundingClientRect(),a=(e.clientX-rect.x)*640/rect.width,b=(e.clientY-rect.y)*480/rect.height
 if(!r&&!caught&&hypot(a-bug()[0],b-bug()[1])<44)return approach(points.at(-1))
 let p=points.find(z=>hypot(z.a-a,z.b-b)<z.rad)
 if(p)return approach(p)
 if(r===3&&b<223)return go(a,258,()=>throwStone(a,clamp(b,33,140)))
 if(r===1&&b>267&&b<380){scare=t;return splash(a,clamp(b,284,377))}
 if(r===2&&Math.abs(a-bounds(a,b)[0])>30){scare=t;return splash(a,b)}
 if(r===0&&b<280&&a>388)return approach(points[0])
 if(r===1&&(a<25||a>615))return approach(points[a<25?0:1])
 go(a,b)
}
onkeydown=e=>{
 if(!panel.hidden||e.repeat)return
 sound()
 if(e.key==='Escape'||e.key==='?')return notebook()
 if(e.key.toLowerCase()==='h')return help=!help
 if(e.key===' '){e.preventDefault();return act()}
 if(line)return
 keys[e.key]=true;dest=null;showUntil=0;help=false
}
onkeyup=e=>delete keys[e.key];onblur=()=>keys={}
function move(dt){
 moving=false
 if(!panel.hidden||line)return
 let a=+!!keys.ArrowRight-!!keys.ArrowLeft,b=+!!keys.ArrowDown-!!keys.ArrowUp
 if(dest){a=dest.u-x;b=dest.v-y}
 let len=hypot(a,b),amount=dt*(r===1?152:69+y*.28)
 if(dest&&len<amount+1){let cb=dest.fn;dest=null;cb?.();return}
 if(!len)return
 dx=a/len;dy=b/len
 let [u,v]=bounds(x+dx*amount,y+dy*amount)
 if(dest&&hypot(u-x,v-y)<.05){
 if(!r&&dest.v<300&&x<500){u=Math.min(x+amount,520)}
 else if(!r&&dest.v>y){v=y+amount}
 else{dest=null;return}
 }
 moving=hypot(x-u,y-v)>.1;x=u;y=v
 if(moving&&t>step){
 step=t+.245;tone(r===2?140:90,44,.1,.023)
 if(r===3)foot.push({a:x+dy*(foot.length%2?5:-5),b:y,t,rot:Math.atan2(-dx,dy)})
 }
 if(!dest){
 if(!r&&y<235)enter(1,44,425)
 else if(r===1&&x<12)enter(0,516,266)
 else if(r===1&&x>627)enter(2,135,420)
 else if(r===1&&y>467)enter(3,562,355)
 else if(r===2&&y>468)enter(1,577,422)
 else if(r===3&&x>625)enter(1,301,432)
 }
}
function ellipse(c,a,b,w,h,col,rot=0){
 c.fillStyle=col;c.beginPath();c.ellipse(a,b,w,h,rot,0,PI*2);c.fill()
}
function path(c,pts,col,width=0){
 c.beginPath();for(let [a,b] of pts)c.lineTo(a,b)
 if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
}
function splash(a,b){rings.push({a,b,start:t});tone(310,880,.17,.04);tone(520,140,.14,.02,.075)}
function bug(){return [388+42*sin(t*1.8),294+18*sin(t*2.6)]}
function tide(a){return 207+22*sin(t*1.19)+7*sin(a*.021+t)+5*sin(a*.038)}
function water(){
 ctx.save();ctx.beginPath()
 if(r===1)ctx.rect(0,272,640,108)
 if(r===2){ctx.rect(0,0,640,480);ctx.moveTo(0,387);ctx.lineTo(493,16);ctx.lineTo(594,32);ctx.lineTo(594,82);ctx.lineTo(344,480);ctx.lineTo(0,480);ctx.closePath()}
 if(r===3){ctx.moveTo(0,0);ctx.lineTo(632,0);ctx.lineTo(515,82);ctx.lineTo(562,171);ctx.lineTo(610,196);ctx.lineTo(76,202);ctx.lineTo(94,150);ctx.lineTo(0,116)}
 ctx.clip('evenodd')
 // Low contrast ripples beneath the glints
 for(let i=0;i<26;i++){
 let base=r===1?273+4*i:i*(r===2?19:7)
 let band=[]
 for(let a=0;a<=650;a+=10)band.push([a,base+1.7*sin(a*.03+t*1.1+i)+1.1*sin(a*.08-t+i*1.7)])
 path(ctx,band,i%2?'#e1ffff12':'#09376110',1.2+sin(t+i))
 }
 // Thin lines of reflected light at several independent wave frequencies
 for(let i=0;i<235;i++){
 let a=(i*181.17+6*sin(t+i)+656)%640,b=r===1?275+i*11.53%102:r===2?i*73.73%480:i*16.78%187
 let f=sin(i*31.45+1.6*t+sin(i+t))
 ellipse(ctx,a,b+sin(t+i)*1.7,1+3.5*(f+1)*(.7+.3*sin(i)),.45+f*.16,f>.98?'#fffadba1':f>.4?'#ccf5ea37':'#06344914',.04*sin(i))
 }
 if(r===2||r===3){
 for(let i=0;i<7;i++){
 let flee=Math.max(0,1-(t-scare)/3),a=(r===2?115:338)+i*13+49*sin(t*.65+i*.15)-130*flee,b=(r===2?118:99)+21*sin(t*1.31+i*4)-51*flee
 ctx.save();ctx.translate(a,b);ctx.rotate(.22*sin(t*1.8+i));ctx.scale(cos(t*.65+i*.15)>0?1:-1,1)
 ellipse(ctx,0,0,8,2.1,'#082c3980');path(ctx,[[-6,0],[-12,-3+sin(t*12)],[-12,3+sin(t*12)]],'#092e3b91');ctx.restore()
 }}
 if(r===1){
 let u=340+185*sin(t*.071),v=308+sin(t*1.6)*1.3
 for(let j=0;j<25;j++){
 let w=(26-j)*.6
 ellipse(ctx,u+sin(j*1.4+t*3)*4,v+5+j*1.9,w*(.6+.3*cos(j+t)),.84,j<3?'#63241669':'#fff5d443')
 }
 ctx.save();ctx.translate(u,v);ctx.rotate(.025*sin(2*t));ellipse(ctx,0,4,28,2,'#162e466e')
 path(ctx,[[-25,-4],[24,-4],[15,3],[-18,3]],'#783a2d')
 path(ctx,[[-24,-5],[24,-5]],'#ffefe0',2);path(ctx,[[-2,-5],[-2,-52]],'#403f39',1.1)
 path(ctx,[[0,-48],[0,-9],[18,-9]],'#fff9dd');path(ctx,[[-5,-41],[-6,-8],[-21,-10]],'#eadbc0');ctx.restore()
 if(colour){
 let k=t-boatAt,a=175+Math.min(195,k*12)+sin(t)*3,b=369-Math.min(31,k*2)+sin(t*2)*1.7
 ellipse(ctx,a,b+2,18,2,'#08263055')
 path(ctx,[[a-17,b-6],[a+17,b-6],[a+10,b+1],[a-9,b+1]],{blue:'#85caff',red:'#eb5134',yellow:'#ffdb63'}[colour])
 path(ctx,[[a-8,b-6],[a,b-17],[a+9,b-6]],'#fff4d8')
 }}
 for(let p of rings){
 let age=t-p.start
 for(let j of [0,.27,.51])if(age>j&&age-j<1.34){
 ctx.globalAlpha=.7*(1-(age-j)/1.34);ctx.beginPath();ctx.ellipse(p.a,p.b,34*(age-j),11*(age-j),0,0,2*PI);ctx.strokeStyle='#e7ffff';ctx.lineWidth=1.45;ctx.stroke();ctx.globalAlpha=1}
 }
 rings=rings.filter(p=>t-p.start<2)
 ctx.restore()
}
function beach(){
 // The thin leading edge reaches different parts of the sand at different times.
 foot=foot.filter(p=>t-p.t<36&&p.b>tide(p.a))
 for(let p of foot)ellipse(ctx,p.a,p.b,3.3,7,'#78452151',p.rot)
 for(let i=0;i<shells.length;i++){
 if(shell&(1<<i))continue
 let [a,b]=shells[i];ellipse(ctx,a+2,b+3,10,4,'#6c482c65')
 for(let j=-2;j<=2;j++)ellipse(ctx,a+j*3,b,3,7,j%2?'#eeb89d':'#fff3d8',j*.26)
 }
 for(let a=0;a<640;a+=2){
 let b=tide(a),f=sin(a*1.95+t*3)*1.56+sin(a*.31+t)*1.4
 for(let j=0;j<9;j++){
 ctx.fillStyle='rgba(92,168,177,'+(.23-j*.025)+')';ctx.fillRect(a,b-j*4,2,4)
 }
 ctx.fillStyle='#fffde7b3';ctx.fillRect(a,b+f,2,1.8+sin(t+a*.39))
 }
 for(let p of stones){
 let k=(t-p.at+.36)/.36
 if(k>=0&&k<=1){
 let a=p.a+(p.u-p.a)*k,b=p.b+(p.v-p.b)*k-36*sin(k*PI)/p.i
 ellipse(ctx,a,b,4,2,'#54362a')
 }
 if(k>1&&!p.hit){p.hit=true;splash(p.u,p.v);scare=t;skips++;note(['','One…','Two…','Three!'][skips],1.2)}
 }
 stones=stones.filter(p=>t<p.at+.05)
}
function pier(){
 // A foreground spar, rope and pennant cross the return path
 path(fg,[[0,113],[132,249],[224,480]],'#4b392b',2)
 path(fg,[[114,480],[123,121],[134,121],[136,480]],'#503a29')
 path(fg,[[119,480],[126,121],[131,121],[129,480]],'#b38957')
 for(let i=0;i<6;i++)path(fg,[[119,371+i*3],[137,368+i*3]],'#e7c693',2)
 let pts=[]
 for(let i=0;i<43;i++)pts.push([133+i,128+sin(t*4-i*.17)*i*.11])
 for(let i=42;i>=0;i--)pts.push([133+i,128+sin(t*4-i*.17)*i*.11+22-i*.5])
 path(fg,pts,'#b63724')
 if(line){
 let k=t-line.bite,v=171+sin(t*3)*1.8+(k>0?12+sin(t*19)*4:0)
 path(fg,[[x+14,y-15],[555,111],[605,v]],'#fff6d0',1)
 ellipse(fg,605,v,4,9,'#b83e23');ellipse(fg,605,v,4,2,'#fff4cf')
 if(k>=0&&!line.hit){line.hit=true;splash(605,v);note('Pull!',1.5)}
 if(k>2.3){line=null;note('It slipped away. Try again!')}
 }
}
function critter(){
 if(!r&&!caught){
 let [a,b]=bug()
 ellipse(ctx,a,b+53,7,2,'#42271347')
 for(let j of [-1,1]){
 let w=3+5*Math.abs(sin(t*11))
 ellipse(ctx,a+j*w,b,w+1,9,'#372823',j*.36)
 ellipse(ctx,a+j*w,b,w*.83,6.5,'#fa8e29',j*.36)
 ellipse(ctx,a+j*w,b-5,1.3,1.2,'#fff4bb')
 }}
 if(r===1){
 for(let i=0;i<3;i++){
 let a=(t*29+i*39)%835-100,b=98+16*sin(t*.79+i),h=5*sin(t*4+i)
 path(ctx,[[a-10,b+h],[a-4,b-2],[a,b+1],[a+5,b-2],[a+10,b+h]],'#fffdeb',1.6)
 }}
 if(r===2&&!panel.hidden&&panel.textContent.includes('A crab!')){
 fg.save();fg.translate(320,208)
 ellipse(fg,0,0,94,88,'#fff4d9')
 for(let j of [-1,1]){
 for(let i=0;i<4;i++)path(fg,[[j*28,i*6],[j*59,8+i*7],[j*65,21+i*8+sin(t*5)*4]],'#ae4223',5)
 ellipse(fg,j*53,-18+sin(t*4)*4,18,13,'#cf582a')
 }
 ellipse(fg,0,0,47,31,'#db6934')
 for(let j of [-1,1])ellipse(fg,j*20,-24,5,7,'#302820')
 fg.restore()
 }
}
function frame(ms){
 let dt=Math.min(.06,(ms-last)/1000);last=ms;t+=dt
 if(wind)wind.gain.value=mute?0:[.011,.034,.043,.054][r]*(1+.42*sin(t*1.19))
 if(t>bird){bird=t+7+5*Math.random();tone(r?1250:2100,r?760:2980,r?.6:.17,.012);if(!r)tone(2540,1680,.22,.01,.2)}
 move(dt)
 ctx.drawImage(plate,0,0);fg.clearRect(0,0,640,480)
 if(r)water()
 if(r===3)beach()
 if(r===2)pier()
 critter()
 let elapsed=t-swing
 draw({x:x/6.4,y:y/4.8,dx,dy,walk:moving,time:t,swing:elapsed<.6?sin(elapsed*5.23):0,net:r===0,portrait:look,boy:r===1?[65,87]:null,pitch:[.14,.115,1.06,.72][r],size:[.171,.139,.083,.105][r],warm:finished})
 nearby=points.filter(p=>hypot(p.u-x,p.v-y)<(p.name==='Crab line'?85:47)).sort((a,b)=>hypot(a.u-x,a.v-y)-hypot(b.u-x,b.v-y))[0]
 tips.hidden=!panel.hidden||!!line||moving||!(help||showUntil>t)
 prompt.hidden=!panel.hidden||!tips.hidden||moving||(!nearby&&!line)||(!line&&nearby&&/[‹›↓]/.test(nearby.name))
 let q=line?'Pull line':nearby?.name||''
 if(prompt.textContent!==q)prompt.textContent=q
 $('label').style.opacity=t<labelUntil&&panel.hidden?1:0
 requestAnimationFrame(frame)
}
pic.onload=()=>{
 enter(0,258,378);requestAnimationFrame(frame)
 say('Willow Bay   ·   Cornwall, 1997','The first of August\n\nTap to walk, or use the arrow keys.\nFollow the lane to the sea.\nTap ? if you get lost.',[['Go outside',()=>{sound();showUntil=t+3.5}]],true)
}
pic.src=art
