import {rooms as house,doors,clock,period} from './cottage.js'
import {start} from './study/interior.js'
import {views,starts,position,nearest,walkPath,inside} from './walk.js'
import {painted} from './painted.js'
import {stages,touch} from './stages.js'
let painting,cottage,heading=0,goal=null,arrowBasis=null
const tankKeys=['w','s','a','d']
function face(a,b){if(a||b)heading=Math.atan2(a,b)}
function towardDoor(p){
 if(p.target===undefined||p.mark.length<5)return null
 const [,,a,,b]=p.mark
 const l=hypot(a-p.u,b-p.v)
 return l>0?[(a-p.u)/l,(b-p.v)/l]:null
}
import art from './village.png'
import inland from './home.png'
const home=new Image()
import {model} from './model.js'
const $=id=>document.getElementById(id),main=document.querySelector('main'),ctx=$('land').getContext('2d'),fg=$('front').getContext('2d')
const plate=document.createElement('canvas');plate.width=640;plate.height=480
const still=plate.getContext('2d'),pic=new Image(),panel=$('dialog'),tips=$('tips'),prompt=$('prompt')
const {sin,cos,hypot,PI}=Math,clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
const draw=model($('kid'))
const names=['Rose Cottage','Willow Bay','Seven Pots Pier','Shell Cove','The attic','May’s kitchen','Gorse Point','The last light','The sitting room','Back garden','Uncle Kit’s shed','The drive','On the doorstep','The apple tree']
let r=0,x=241,y=369,dx=1,dy=0,t=0,last=0,moving=false,dest=null,keys={},showUntil=0,labelUntil=0,angle=0
let caught=false,colour='',crabs=0,shell=0,skips=0,swing=-5,line=null,foot=[],step=0,stones=[],rings=[],shoal=[],scare=-8,boatAt=-30,look=false
let audio,wind,mute=false,bird=1,started=false,help=false,points=[],nearby=null,mem=[],finished=false
let seenSunset=false,race=null,raced=false,post='',tea='',castle=false,called=false,lastChime=0
function chime(notes,span=.32){
 notes.forEach((f,i)=>{tone(f,f,1.4,.041,i*span);tone(f*2.01,f*2,.56,.012,i*span)})
}
function regatta(){
 say('The paper boat race','Tap the water behind your boat to make waves. Race Charlie to the little flag.',[['Ready!',()=>{
  look=false;race={start:t,x:153,other:153,last:-1,push:0};help=false;keys={};dest=null
  chime([392,494,587]);note('Ready…',.9)
 }],['Later']],true)
}
function push(a,b){
 if(t-race.start<1||a>race.x+10||t-race.last<.32)return
 race.last=t;race.push=81;splash(Math.max(78,race.x-23),362)
}
function paperBoat(a,b,col){
 ellipse(ctx,a,b+3,20,2,'#0e2a485e')
 path(ctx,[[a-20,b-7],[a+20,b-7],[a+10,b+2],[a-11,b+2]],col)
 path(ctx,[[a-11,b-7],[a-1,b-21],[a+10,b-7]],'#fffae3')
 path(ctx,[[a-11,b-7],[a-1,b-21],[a-2,b-7]],'#e3cfb6')
}
function sail(dt){
 const q=race
 if(t-q.start>1){
 q.push*=Math.exp(-dt*2.2);q.x+=(19+q.push)*dt;q.other+=43*dt
 }
 path(ctx,[[499,366],[499,297]],'#543c31',2)
 path(ctx,[[499,297],[521,303],[499,309]],'#fc5641')
 ellipse(ctx,499,366,8,4,'#f6ca57')
 paperBoat(q.other,328+sin(t*3), '#468454')
 paperBoat(q.x,363+sin(t*2)*2,{red:'#e54632',blue:'#448aff',yellow:'#ffcb46'}[colour])
 if(Math.max(q.x,q.other)>497){
 race=null;raced=true;remember('I raced a paper boat.');chime([523,659,784,1046],.18)
 say('Charlie',q.x>=q.other?'You win! Look at it go!':'My boat won! Look at yours go!',[['Again!',regatta],['Thank you!',()=>note('The phone box is ringing…')]])
 }
}
function telephone(){
 chime([760,930,760,930],.1);called=true
 say('Aunt May','Hello, Mia! What would you like for tea?',['Fish and chips','A pasty','Beans on toast'].map(v=>[v+', please.',()=>{
 tea=v;remember('I like '+v.toLowerCase()+'.');note('Aunt May is saving you a seat.')
 }]))
}
let pump=-10
function postbox(){
 if(post)return say('The postbox','My postcard is on its way!')
 say(mem.find(q=>q.endsWith(' postcard.'))||'Postcard home','Dear Mum,\nI’m in Cornwall.',['I like the sea.','I like the boats.','I like the beach.'].map(v=>[v,()=>{
 post=v;remember(v);tone(179,58,.2);note('Posted! The last collection is at five.')
 }]),true)
}

function details(){
 if(r===7){
 for(let i=0;i<55;i++){
 let a=80+sin(i*27)*i*.77,b=202+i*1.48+sin(i+t*1.4)
 ellipse(ctx,a,b,2+2*sin(i+t),.65,'#ffe884aa')
 }}

 if(r===1&&raced&&!called&&t-lastChime>11){lastChime=t;chime([750,900,750,900],.105)}
 if(r===3&&castle){
 path(ctx,[[122,376],[122,315]],'#785130',2)
 path(ctx,[[122,315],[155,322+sin(t*4)*4],[122,331]],'#d64230')
 for(let j=0;j<3;j++)ellipse(ctx,110+12*j,378+sin(j)*3,5,3,'#ffefd9')
 }
 if(r===6||r===7){
 for(let j=0;j<3;j++){
 let a=(t*21+45*j)%860-90,b=73+sin(t*.6+j)*16
 path(ctx,[[a-10,b+sin(t*4)*4],[a-4,b-2],[a,b+1],[a+4,b-2],[a+10,b+sin(t*4)*4]],r===6?'#fffdea':'#674046',1.7)
 }}
}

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
function remember(q){if(!mem.includes(q))mem.push(q);storeDay()}
function clear(){window.speechSynthesis?.cancel();panel.hidden=true;look=false;help=false;$('book').hidden=false}
function say(name,q,options=[['OK']],paper=false){
 dest=null;keys={};help=false;tips.hidden=prompt.hidden=$('book').hidden=true;labelUntil=0; document.getElementById('label').textContent=''
 panel.className=paper?'journal':meal?'meal':'';panel.hidden=false;panel.replaceChildren()
 function el(tag,text,fn){let e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;panel.append(e);return e}
 if(!paper&&!mute&&window.speechSynthesis){el('button','Listen',()=>speak(q)).className='listen';speak(q)}
 el('b',name);el('p',q)
 for(let [label,cb] of options)el('button',label,()=>{clear();cb?.()})
 panel.scrollTop=0
}
function notebook(){
 escort=[]
 if(meal)return
 if(t-jumping<2.52)return
 if(race){race=null;routes()}
 if(line){line=null;note("Line wound in.")}
 say('Friday, 1 August 1997 · '+clock(minutes), (house[r]?.[5] ?? [
 'Walk up the lane. Look for a butterfly.',
 'Left to the quay steps, right to the pier. Walk towards me for the beach.',
 'Go to the blue box. Pull when the line dips! Walk back down the pier to leave.',
 'Try the sandcastle and the sea. Head up the coast path for sunset.', 'The blue diary is on the desk. Go through the landing and hall to the kitchen.', 'Tap the table to sit down. The garden is on the left.', 'Tap the bend to watch the sunset. The gate leads back to the cove.', 'Head home for tea at the bottom of the path.', 'Tap the TV to change channels. The kitchen is behind you.', 'Tom is in the shed. The drive leads to the lane. Come back at dusk.', 'Look at the model boat on the workbench. The door leads outside.','The gate leads to the lane.','Sit with Lucy or try the swing.','Tap the swing to go higher.'
 ][r])+'\n\n'+(mem.join(' ')||'My first day in Cornwall.')+'\n\nTap a place or use the arrow keys. Space to act. H shows places. At home and in the village, W walks forward, S backs up and A/D turn.',[['Back'],...(house[r]?[['Wait here',waitHere]]:[]),['Show places',()=>{help=true}],[mute?'Sound on':'Sound off',()=>{mute=!mute;notebook()}]],true)
}
$('book').onclick=notebook
import pictures from './pictures.png'
const desk=$('desk'),write=$('write'),saveKey='willowbay.house.1'
let jumping=-10,tv=0,breeze=true,ate=false,meal=false,pages=[],current=0,ball=-10,tools=false,carved=false,night=false
function storeDay(){
 try{localStorage.setItem(saveKey,JSON.stringify({mem,tea,colour,caught,shell,post,castle,raced,crabs,seenSunset,ate,pages,tv,breeze,tools,carved,night,called,jam,breakfast,minutes,watered,room:r,px:x,py:y,plan:4,heading}))}
 catch{note('This browser cannot save the diary.')}
}
function restore(){
 try{const day=JSON.parse(localStorage.getItem(saveKey))
 if(!day||!Array.isArray(day.pages)||!Array.isArray(day.mem))return false
 ;({mem,tea,colour,caught,shell,post,castle,raced,crabs,seenSunset,ate,pages,tv,breeze,tools,carved,night,called,jam,breakfast}=day)
 minutes=day.minutes??(night?1320:seenSunset?1245:ate?1170:breakfast?540:450)
 watered=!!day.watered
 if(house[day.room]&&Number.isFinite(day.px)&&Number.isFinite(day.py))resume=[day.room,...((day.plan===4||day.plan===3&&!stages[day.room])?[day.px,day.py,day.heading]:starts[day.room])]
 return true}catch{return false}
}
function pageButton(q,fn){
 const b=document.createElement('button');b.textContent=q;b.onclick=fn;write.append(b,document.createElement('br'))
}
function pageArt(i,text){
 $('sketch').style.backgroundImage='url('+pictures+')'
 $('sketch').style.backgroundPosition=i%3*50+'% '+Math.floor(i/3)*50+'%'
 $('caption').textContent=text
}
function showPage(){
 const p=pages[current]
 pageArt(p.i,p.q);write.textContent=''
 const line=document.createElement('p');line.textContent=p.words;write.append(line)
 pageButton('Listen',()=>speak(p.words))
 if(current>0)pageButton('‹ Previous',()=>{current--;showPage()})
 if(current<pages.length-1)pageButton('Next ›',()=>{current++;showPage()})
 pageButton('Draw another memory',chooseDrawing)
 pageButton('Go to sleep',()=>{
 shut();night=true;advance(0,1320);storeDay();chime([392,330,262]);say('Goodnight, Willow Bay','My diary is on the desk. Sweet dreams!',[['Read my diary',diary],['Keep exploring',()=>{night=false;storeDay()}],['Play again',()=>say('A fresh start','Erase this summer and start again?',[['Keep my pages',diary],['Start again',()=>{try{localStorage.removeItem(saveKey)}catch{}location.reload()}]],true)]],true)
 })
}
function chooseDrawing(){
 const events=[
 ['Butterfly',caught,'It was orange!','It flew away!'],['Crab',crabs,'Look at those claws!','I let it go.'],['Regatta',colour,'My boat was '+colour+'.','I like boats.'],['Beach',shell||skips,'I like the sea.','The water was cold!'],['Sunset',seenSunset,'The sky was pink.','I saw the sun go down.'],['Home',true,'Hello, Willow Bay!','I like this house.'],['Bed',mem.includes('I jumped on the bed.'),'I can jump!','Up and down!'],['Garden',mem.includes('I visited the shed.'),'I like the garden.','I found a little boat.'],['Tea',ate,'I ate with my family.','It was delicious!']]
 pageArt(5,'My summer');write.textContent='What shall I draw?';write.append(document.createElement('br'))
 events.forEach(([q,yes,...words],i)=>{if(yes)pageButton(q,()=>{
 pageArt(i,q);write.textContent='What shall I write?';write.append(document.createElement('br'))
 for(let w of words)pageButton(w,()=>{
 pages.push({i,q,words:w});current=pages.length-1;storeDay();tone(600,230,.22);showPage()
 })
 pageButton('Back',chooseDrawing)
 })})
}
function diary(){
 if(r!==4)enter(4,229,351)
 dest=null;keys={};desk.hidden=false;desk.className='closed';$('book').hidden=true;tips.hidden=prompt.hidden=true
 current=pages.length-1
 if(pages.length)showPage();else chooseDrawing()
 $('read').hidden=!pages.length
 tone(330,87,.26)
 setTimeout(()=>desk.className='',430)
}
function shut(){
 desk.className='closed';tone(230,87,.22)
 setTimeout(()=>{desk.hidden=true;$('book').hidden=false;showUntil=t+2},320)
}
$('back').onclick=shut
$('read').onclick=()=>{current=pages.length-1;showPage()}
let jam=null,breakfast=false,fadeAt=-5,afterFade=null,swung=-9
function sitDown(){
 meal=true;dest=null;keys={}
 tone(142,81,.4)
 if(ate)return say('Mia','Tea was lovely.',[['Get up',leave]])
 if(teaTime()){
  if(!tea)tea='Fish and chips'
  say('Aunt May',tea+' for tea!',[['Thank you!',()=>say('Uncle Kit',raced?'Did you win the race?':'Did you see the sea?',[['Yes!',finishTea],['No!',finishTea]])],['Leave the table',leave]])
 }else if(!breakfast&&minutes>=720){
  say('Mia','A sandwich for me!',[['Thank you!',()=>{breakfast=true;leave()}]])
 }else if(breakfast){
  say('Lucy',jam?'More jam, Mia?':'More toast, Mia?',[['Yes, please!',()=>{leave();note('Lucy shares her toast.')}],['No, thank you.',leave]])
 }else{
  say('Aunt May','Good morning, Mia!',[['Good morning!',()=>say('Lucy','Do you like jam?',[
   ['Yes, I do.',()=>passJam(true)],['No, I don’t.',()=>passJam(false)]])],['Later',leave]])
 }
}
function passJam(answer){
 jam=answer
 say('Lucy',jam?'Here you are!':'Toast for you. Jam for me!',[['Thank you!',()=>say('Tom','Look! A boat!',[['Where?',()=>fadeMeal(()=>{
  breakfast=true;advance(0,540);remember(jam?'I like jam.':'I like toast.')
  say('Uncle Kit','It’s a red boat.',[['A red boat!',()=>say('Tom','Come to the shed!',[['Let’s go!',()=>{leave();enter(18,250,357);note('Through the garden to the shed!')}],['Later',leave]])]])
 })]])]])
}
function fadeMeal(done){
 fadeAt=t;afterFade=done;tone(740,590,.15);$('book').hidden=true
}
function finishTea(){
 fadeMeal(()=>{
  ate=true;advance(0,1170);remember('I ate with my family.')
  say('Lucy','Can we sit outside?',[['Yes!',()=>{leave();follow([16,12])}],['Up to bed',()=>{leave();follow([16,14,4])}],['Later',leave]])
 })
}
let escort=[]
function follow(ids){
 escort=ids.slice()
 nextDoor()
}
function nextDoor(){
 const id=escort.shift()
 const d=doors.find(pair=>pair.some(e=>e[0]===r)&&pair.some(e=>e[0]===id))
 if(!d){escort=[];return}
 const from=d.find(e=>e[0]===r)
 go(...position(r,from[1],id).slice(0,2),()=>{cross(d.find(e=>e[0]===id));if(escort.length)nextDoor()})
}
function leave(){meal=false;storeDay();showUntil=t+3;routes()}

function bed(){
 jumping=t;remember('I jumped on the bed.');storeDay()
 for(let j=0;j<4;j++)tone(123,265,.23,.035,.32+j*.63)
}
function television(){
 say('The telly','What’s on?',[['Weather',()=>channel(1)],['Football',()=>channel(2)],['Sailing',()=>channel(3)],['Switch off',()=>channel(0)]])
}
function channel(n){
 tv=n;storeDay();tone(500,90,.09)
 if(n){note(['','Sunny spells in Cornwall','City 1 – 0 United','The harbour race'][n]);chime([392,523,659],.17)}
}
function roomFX(){
 if(house[r]&&t-arrival<.18){
  fg.fillStyle='rgba(14,22,30,'+(.48*(1-(t-arrival)/.18))+')'
  fg.fillRect(0,0,640,480)
 }
 if(t-fadeAt<1.4){
 let k=(t-fadeAt)/1.4
 fg.fillStyle='rgba(9,6,12,'+Math.min(1,2.5*Math.min(k,1-k))+')';fg.fillRect(0,0,640,480)
 if(k>=.5&&afterFade){let done=afterFade;afterFade=null;done()}
 }
}
let resume=null,minutes=450,arrival=0,entryAngle=0,watered=false,drip=-5,stopSwing=false
const seated=()=>r===12||r===13
const teaTime=()=>minutes>=1095||seenSunset
const familyHome=()=>meal||(!breakfast&&minutes<720)||teaTime()&&!ate
function advance(cost=0,until=0){
 minutes=Math.min(1320,Math.max(until,minutes+cost))
 storeDay()
}
function waitHere(){
 const options=[[720,'Lunch'],[930,'Afternoon'],[1110,'Tea time'],[1245,'Dusk'],[1280,'Night']]
 say('The clock',clock(minutes)+' · '+period(minutes),[
  ...options.filter(([m])=>m>minutes&&(ate||m<=1110)).map(([m,name])=>[name,()=>{
   fadeMeal(()=>{advance(0,m);routes();$('book').hidden=false;showUntil=t+3;note(period(minutes)+' · '+clock(minutes))})
  }]),['Back']],true)
}
function cross(to){
 const [id,,,,,,u,v]=to
 if(r===11&&id===0&&(ate||minutes>=1110))return say('Mia','The gate is shut. Time to go inside.')
 if(id===20||r===20)chime([1175,1568],.1)
 if(id===10)remember('I visited the shed.')
 if(id===13){stopSwing=false;swung=t-10}
 if(id===14)tone(285,137,.19)
 enter(id,u,v)
}
function houseDoors(){
 for(const ends of doors){
  let from=ends.find(d=>d[0]===r)
  if(!from)continue
  const to=ends.find(d=>d!==from),[,name,a,b,u,v,,,radius]=from
  const walk=()=>cross(to)
  point(name,a,b,u,v,to[0]===15?()=>{tone(186,89,.12);tone(186,89,.12,.025,.17)
   say('Mia','Can I come in?',[[minutes<1275?'Go in':'Look in quietly',walk],['Later']])
  }:walk,radius,to[0])
 }
}
function extraRoutes(){
 if(r===19)return point('Pump',0,0,0,0,()=>{
  pump=t; tone(210,58,.5);remember('I tried the pump.');note('Brr! Cold water!')
 })
 if(r===20){
  point('Mrs Bell',0,0,0,0,()=>say('Mrs Bell','Hello! What would you like?',[['A postcard',()=>approach(points.find(p=>p.name==='Cards'))],['An apple',()=>approach(points.find(p=>p.name==='Apples'))],['Just looking']]))
  point('Cards',0,0,0,0,()=>{
   if(post)return say('Mia','My card is on its way!')
   const card=mem.find(q=>q.endsWith(' postcard.'))
   if(card)return say('Mia',card+' The postbox is up the lane.')
   say('Mrs Bell','Which postcard would you like?', ['boat','beach'].map(name=>['A '+name,()=>{
    remember('I chose a '+name+' postcard.');note('To the postbox!')
   }]))
  })
  point('Apples',0,0,0,0,()=>say('Mrs Bell','Which apple would you like?', ['Red','Green'].map(c=>[c,()=>{
   tone(350,60,.13);remember('I ate a '+c.toLowerCase()+' apple.');note(c==='Red'?'Sweet!':'Sour!')
  }])))
  return
 }
 if(r===21)return
 if(r===8){
 point('TV',138,325,330,441,television,70)
 if(!familyHome()&&!ate)point('Lucy',222,392,313,452,()=>say('Lucy',breakfast?(jam?'You like jam. I like it too!':'No jam for Mia. I remember!'):'Let’s watch TV!',[['Watch TV',television],['Bye!']]),49)
 point('Clock',234,79,288,402,waitHere,43)
 }else if(r===9){
 point('Washing',380,143,407,224,()=>note('A red sock. Where’s the other one?'),32)
 point('Football',375,308,344,316,()=>{ball=t;tone(164,49,.15);tone(115,49,.13,.03,.92)},38)
 }else if(r===10){
 point('Boat',306,169,307,323,()=>{if(carved)return say('Mia','I painted the sail!')
 if(!tools)return say('Mia','I need the red paint. Where’s the toolbox?')
 carved=true;remember('I painted a red sail.');chime([392,523,659]);note('A red sail! One for my windowsill, too.')},67)
 point('Toolbox',543,187,423,340,()=>{tools=true;storeDay();tone(275,102,.21);note('A tin of red paint!')},64)
 if(!familyHome()&&!ate)point('Tom',459,274,390,401,()=>say('Tom',carved?'Let’s race! See you at the harbour.':'Can you help me paint my boat?'),58)
 }else if(r===11){
 point('Car',410,254,310,278,()=>{tone(324,324,.23);tone(388,388,.21);say('Mia','Uncle Kit’s green car. It smells of the sea.')},78)
 }else if(r===12){
 if(ate)point('Lucy',259,297,320,390,()=>say('Lucy',minutes>=1230?'Look! A moth!':'Shall we wait for the stars?',[
 ...(minutes<1230?[['Stay until dusk',()=>{advance(0,1245);note('The porch light is on.')}]]:[]),
 ...(minutes<1275?[['Wait for the stars',()=>{advance(0,1280);note('Look up!')}]]:[['I see it!']]),['Later']]),70)
 else point('Rest',302,306,320,390,waitHere,67)
 }else if(r===13){
 point('Push off',454,409,320,390,()=>{stopSwing=false;swung=t;tone(205,144,.42);remember('I went on the swing.')},84)
 point('Stop',132,422,320,390,()=>{stopSwing=true;swung=t},43)
 }else if(r===14){
 point('Picture',339,127,339,291,()=>say('Mia','A white sail! It’s a picture of the bay.'),48)
 }else if(r===15){
 point('Blue tin',153,285,182,424,()=>say('Mia',shell?'Lucy drew my shell.':'There’s a picture of a shell inside.'),51)
 point('Tape',246,277,278,425,()=>{chime([440,392,330,294,392],.19);note('Tom’s tape · Side B')},43)
 }else if(r===16){
 point('Raincoat',330,194,325,392,()=>say('Mia','Lucy’s yellow coat. Her boots are here too.'),78)
 point('Letterbox',62,338,212,439,()=>{tone(196,80,.1);note(post?'I sent a card home.':'No post today.')},43)
 }else if(r===17){
 point('Atlas',58,295,225,407,()=>say('Mia','Cornwall is here. Can you find the sea?',[['South',()=>note('Down the lane, through the gate!')],['North',()=>note('That’s the hill. The sea is south.')]]),48)
 point('Postcard',132,325,238,437,()=>say('Mia',post||'A picture of the harbour. I can post one in the lane.'),36)
 point('Armchair',525,294,401,396,waitHere,86)
 }else if(r===18){
 point('Tap',65,309,220,401,()=>{drip=t;watered=true;remember('I filled the bucket.');tone(760,390,.3);note('Water for the flowers!')},59)
 }
}

function windowLatch(){breeze=!breeze;tone(240,112,.15);storeDay();note(breeze?'A warm sea breeze…':'I shut the window.')}

function charlie(){
 look=true
 if(colour)return regatta()
 say('Charlie','Hello! I’m Charlie.',[['Hi! I’m Mia.',()=>{
 look=true
 say('Charlie','What colour do you like?',['red','blue','yellow'].map(c=>['I like '+c+'.',()=>{
 colour=c;remember('I like '+c+'.');boatAt=t;routes();regatta()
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
function point(name,a,b,u,v,fn,rad=43,target){
 const mark=house[r]?position(r,name,target):null
 if(mark){[u,v]=nearest(r,mark[0],mark[1]);rad=Math.min(58,rad)}
 points.push({name,a,b,u,v,fn,rad,mark,target})
}
function routes(){
 points=[]
 houseDoors()
 if(r===4){
 point('Cassette',486,167,307,323,()=>{chime([440,554,659,740,659,554,494,440],.24);note('Side A · Summer ’97')},47)
 point('Diary',395,213,291,326,diary,55)
 point('Teddy',582,322,241,382,()=>say('Mia','His name is Marmalade. He came on the train with me.'),39)
 point('Jump',459,391,241,382,bed,136)
 point('Window',180,124,187,344,windowLatch,123)
 }else if(r===5){
 point('Stove',268,203,95,287,()=>{tone(820,1840,1.6);note('Time for a cuppa!')},45)
 point(ate?'Sit down':teaTime()?'Tea':breakfast?'Sit down':minutes>=720?'Lunch':'Breakfast',321,315,143,352,sitDown,146)
 }else if(r===6){
 point('Cove ↓',502,446,515,470,()=>enter(3,413,345))
 point('Sunset',437,206,438,218,()=>say('Gorse Point','Stay for sunset?',[['Yes',()=>{seenSunset=true;advance(0,1245);remember('I saw the sunset.');enter(7,trail(346),346)}],['Later']],true),70)
 point('Gate',538,321,413,333,()=>enter(3,410,351),64)
 }else if(r===7){
 point('Home for tea ↓',491,440,515,470,()=>{enter(5,138,367);sitDown()})
 }else if(r>=8){extraRoutes()
 }else if(!r){


 point('Postcard',140,219,185,380,postbox,32)
 point('Bell',310,276,318,358,()=>{chime([1260,1650],.12);note('My bike’s got a flat tyre!')},41)
 if(!caught)point('Catch',381,302,395,354,cast,41)
 }else if(r===1){

 point('Pier ›',599,415,628,425,()=>enter(2,169,420))
 point('Beach ↓',293,463,293,470,()=>enter(3,563,353))
 point('Charlie',414,345,351,420,charlie,51)
 point('Call home',58,316,104,411,telephone,51)
 if(colour)point('Race again',171,325,175,399,regatta)
 }else if(r===2){
 point('‹ Harbour',91,436,97,463,()=>enter(1,587,439),74)
 point('Crab line',536,44,498,114,startLine,76)
 }else{
 point('Castle',121,376,186,390,()=>{
 if(shell===0)return say('Mia','I need a shell for my castle.')
 castle=true;remember('I made a sandcastle.');note('The tide can’t reach my castle!')
 },42)
 point('Hill ↑',554,116,502,253,()=>enter(6,trail(440),440),94)
 point('Harbour ›',584,343,621,345,()=>enter(1,267,443))
 point('Skim',339,175,338,260,()=>throwStone(),100)
 shells.forEach(([a,b],i)=>{if(!(shell&(1<<i)))point('Shell',a,b,a-16,b,gather.bind(null,i),30)})
 }
 tips.classList.toggle('home',!!house[r])
 tips.replaceChildren()
 for(let p of points){let e=document.createElement('button');e.style.left=p.a/6.4+'%';e.style.top=p.b/4.8+'%';e.textContent=p.name;if(p.target!==undefined)e.className="exit";e.onclick=()=>approach(p);tips.append(e)}
}
function enter(n,a,b,resuming=false){
 const prior=r
 const entry=doors.find(pair=>pair.some(d=>d[0]===n)&&pair.some(d=>d[0]===prior))?.find(d=>d[0]===n)
 entryAngle=entry?Math.atan2(entry[6]-entry[4],entry[7]-entry[5]):Math.PI
 if(started&&!resuming&&prior!==n)minutes=Math.min(1320,minutes+(house[n]&&house[prior]?2:10))
 r=n;x=a;y=b;jumping=-10;dest=null;keys={};help=false;line=null;foot=[];rings=[];stones=[];nearby=null
 arrival=t;goal=null;arrowBasis=null
 $('cottage').hidden=!house[n]||!!stages[n];$('kid').hidden=!!house[n]
 if(house[n]){
  const mark=resuming?[a,b]:entry?position(n,'',prior):starts[n]
  ;[x,y]=nearest(n,mark[0],mark[1])
  heading=n===4?2.64:0
  if(mark.length>=5)face(x-mark[2],y-mark[4])

 }else{
  let img=n>=4?home:pic,w=img.width/2,h=img.height/2
  still.drawImage(img,n%2*w+2,Math.floor(n%4/2)*h+2,w-4,h-4,0,0,640,480)
 }
 routes();note(house[r]?.[0]||names[r]);showUntil=n>=4?t+3:0;if(started)storeDay()
 if(r===1)note('Willow Bay Regatta',2)
 if(r===1)chime([392,494,587,494],.47);if(r===7)chime([392,330,262],.7)
}
function trail(b){
 let pts=[[218,438],[265,371],[311,433],[365,393],[420,469],[470,515]]
 let i=pts.findIndex(p=>p[0]>=b)
 if(i<=0)return 438
 let [a,u]=pts[i-1],[c,v]=pts[i]
 return u+(v-u)*(b-a)/(c-a)
}
function bounds(a,b){
 if(r===0){
 b=clamp(b,228,472)
 let left=b<282?518-(b-228)*1.52:b<345?436-(b-282)*3.1:b<400?240-(b-345)*4:22
 return [clamp(a,left,Math.min(590,555+(b-228)*.7)),b]
 }
 if(r>=6){b=clamp(b,218,470);return [trail(b),b]}
 if(r===1)return [clamp(a,9,631),clamp(b,397,471)]
 if(r===2){b=clamp(b,82,473);return [clamp(a,Math.max(10,540-1.28*b),603-.63*b),b]}
 return [clamp(a,101,630),clamp(b,227,469)]
}
function go(a,b,fn){
 keys={};help=false;showUntil=0
 if(house[r]){
  if(seated()){fn?.();return}
  goal=nearest(r,a,b)
  const route=walkPath(r,x,y,...goal)
  function stepTo(){
   if(!route.length){dest=null;goal=null;fn?.();return}
   const [u,v]=route.shift()
   dest={u,v,fn:stepTo}
  }
  stepTo()
 }else{
  const [u,v]=bounds(a,b);dest={u,v,fn}
 }
}
function approach(p){
 escort=[]
 if(!panel.hidden||afterFade)return
 if(seated())return p.fn()
 if(r===0&&p.name==='Green ›'&&x<432)go(490,329,()=>go(p.u,p.v,p.fn))
 else go(p.u,p.v,()=>{if(p.mark?.length>=5)face(p.mark[2]-x,p.mark[4]-y);p.fn()})
}
function act(){
 if(race)return push(race.x-20,360)
 if(line)return pull()
 if(seated())return approach(points[r===13?1:0])
 if(nearby)return approach(nearby)
 if(!r&&!caught)return cast()
 if(r===3)return throwStone()
 help=true
}
prompt.onclick=act
main.onpointerdown=e=>{
 if(afterFade||!desk.hidden||t-jumping<2.52||!started||!panel.hidden||e.target.closest('button'))return
 escort=[];sound()
 if(line)return pull()
 let rect=main.getBoundingClientRect(),a=(e.clientX-rect.x)*640/rect.width,b=(e.clientY-rect.y)*480/rect.height
 if(race)return push(a,b)
 if(house[r]){
  const hit=stages[r]?touch(r,a,b,points,nearest):cottage.tap(a,b,points)
  if(Array.isArray(hit)){if(!seated())go(...hit);else help=true}
  else if(hit)approach(hit)
  else if(seated())help=true
  return
 }
 if(r===6&&b<255)return approach(points[1])
 if(r===7&&b>360)return approach(points[0])
 if(!r&&!caught&&hypot(a-bug()[0],b-bug()[1])<44)return approach(points.at(-1))
 let p=points.find(z=>hypot(z.a-a,z.b-b)<z.rad)
 if(p)return approach(p)
 if(r===3&&b<223)return go(a,258,()=>throwStone(a,clamp(b,33,140)))
 if(r===1&&a<82&&b>143&&b<390)return approach(points[4])
 if(r===1&&b>267&&b<380){scare=t;return splash(a,clamp(b,284,377))}
 if(r===2&&Math.abs(a-bounds(a,b)[0])>30){scare=t;return splash(a,b)}
 if(r===0&&b<280&&a>388)return approach(points.find(p=>p.name==='Green ›'))
 if(r===1&&(a<25||a>615))return approach(points[a<25?0:1])
 go(a,b)
}
onkeydown=e=>{
 if(e.key==='Escape'&&!desk.hidden)return shut();if(afterFade||!desk.hidden||t-jumping<2.52||!started||!panel.hidden||e.repeat)return
 sound()
 if(e.key==='Escape'||e.key==='?')return notebook()
 if(e.key.toLowerCase()==='h'){showUntil=0;help=!help;return}
 if(e.key===' '&&(e.target.tagName!=='BUTTON'||!e.target.matches(':focus-visible'))){e.preventDefault();return act()}
 if(line)return
 const key=e.key.length===1?e.key.toLowerCase():e.key
 if(house[r]){
  if(!tankKeys.includes(key)&&!key.startsWith('Arrow'))return
  e.preventDefault()
  if(e.target.tagName==='BUTTON')e.target.blur()
  if(key.startsWith('Arrow')&&!Object.keys(keys).some(k=>k.startsWith('Arrow')))arrowBasis=stages[r]?[1,0]:cottage.direction(1,0)
 }
 escort=[];keys[key]=true;dest=null;goal=null;showUntil=0;help=false
}
onkeyup=e=>delete keys[e.key.length===1?e.key.toLowerCase():e.key];onblur=()=>keys={}
function move(dt){
 moving=false
 if(afterFade||!desk.hidden||t-jumping<2.52||!started||!panel.hidden||line||race)return
 let a=+!!keys.ArrowRight-!!keys.ArrowLeft,b=+!!keys.ArrowDown-!!keys.ArrowUp
 if(house[r]){
  if(seated())return
  if(dest){a=dest.u-x;b=dest.v-y}
  else if(tankKeys.some(k=>keys[k])){
   const turn=Number(!!keys.a)-Number(!!keys.d)
   heading+=turn*dt*2.58
   const throttle=Number(!!keys.w)-Number(!!keys.s)
   a=sin(heading)*throttle;b=cos(heading)*throttle
  }else{
   // Retain the input axes until release even when a camera cut reverses the view.
   const [rightX,rightZ]=arrowBasis||(stages[r]?[1,0]:cottage.direction(1,0))
   ;[a,b]=[a*rightX-b*rightZ,a*rightZ+b*rightX]
  }
  const length=hypot(a,b),speed=dt*(r===19?1.86:r===9?3.9:r===11?2.85:1.64)
  if(dest&&length<=speed+.0001){
   x=dest.u;y=dest.v;const cb=dest.fn;dest=null;cb?.();return
  }
  if(!length)return
  dx=a/length;dy=b/length
  if(dest||!tankKeys.some(k=>keys[k]))face(dx,dy)
  if(!dest&&t-arrival>.25){
   for(const p of points){
    const dir=towardDoor(p)
    if(!dir||hypot(p.u-x,p.v-y)>.285)continue
    if(dx*dir[0]+dy*dir[1]>.86){
     keys={};p.fn();return
    }
   }
  }
  const u=x+speed*dx,v=y+speed*dy
  if(dest||inside(r,u,v)){x=u;y=v}
  else if(Math.abs(dx)>.001&&inside(r,u,y))x=u
  else if(Math.abs(dy)>.001&&inside(r,x,v))y=v
  else return
  moving=true
  if(t>step){step=t+.26;tone(91,48,.078,.019)}
  return
 }
 if(dest){a=dest.u-x;b=dest.v-y}
 if((r===6||r===7)&&dest&&Math.abs(b)<3){let fn=dest.fn;dest=null;fn?.();return}
 if((r===6||r===7)&&dest)a=0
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
 if(r===6&&y<221)points[1].fn()
 else if(r===6&&y>467)enter(3,420,355)
 else if(r===7&&y>467)enter(5,121,370)
 else if(!r&&y<235)enter(19)
 else if(r===1&&x<12)enter(21)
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
 if(r===1)ctx.rect(81,277,559,102)
 if(r===2){ctx.rect(0,0,640,480);ctx.moveTo(0,387);ctx.lineTo(493,16);ctx.lineTo(594,32);ctx.lineTo(594,82);ctx.lineTo(344,480);ctx.lineTo(0,480);ctx.closePath()}
 if(r===3){ctx.moveTo(0,0);ctx.lineTo(632,0);ctx.lineTo(469,63);ctx.lineTo(442,155);ctx.lineTo(438,190);ctx.lineTo(76,202);ctx.lineTo(94,150);ctx.lineTo(0,116)}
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
 if(colour&&!race){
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
 if(wind)wind.gain.value=mute?0:([.011,.034,.043,.054,.005,.006,.021,.012,.004,.023,.008,.015,.008,.012,.003,.004,.004,.003,.012,.016,.003,.029][r]??.01)*(1+.42*sin(t*1.19))
 if(started&&minutes<1230&&t>bird){bird=t+7+5*Math.random();tone(r?1250:2100,r?760:2980,r?.6:.17,.012);if(!r)tone(2540,1680,.22,.01,.2)}
 move(dt)
 fg.clearRect(0,0,640,480)
 if(!house[r]){
 ctx.drawImage(plate,0,0)
 if(r>0&&r<4)water()
 if(race)sail(dt)
 details()
 if(r===3)beach()
 if(r===2)pier()
 critter()
 }
 roomFX()
 let elapsed=t-swing
 const age=t-jumping,jumpingNow=age<2.52
 const onto=clamp(Math.min(age,2.52-age)/.315,0,1)
 const phase=clamp((age-.315)/.63,0,3)%1
 const jump=jumpingNow?4*phase*(1-phase)+1.6*onto*(1-onto):0
 const state={r,meal,entryAngle,arrival,evening:minutes>=1170,ate,familyHome:familyHome(),cleared:teaTime()?ate:breakfast||minutes>=720,tea:teaTime(),jam,speaker:panel.hidden?'':panel.querySelector('b')?.textContent,travel:sin(t*2.1)*(stopSwing?Math.exp(-Math.max(0,t-swung)*4):1)*(.38+.62*Math.exp(-Math.max(0,t-swung)*.26))}
 if(house[r])(stages[r]?painting:cottage.render)({...state,pump,t,view:views[r],heading,goal:dest?goal:null,x,z:y,dx,dy,moving,onto,jump,reading:!desk.hidden,tv,breeze,minutes,ate,carved,ball,watered,drip})
 else draw({house:state,x:x/6.4,y:(y+(418-y)*onto)/4.8,jump,jumpingNow,dx,dy,walk:moving,time:t,swing:elapsed<.6?sin(elapsed*5.23):0,net:r===0&&elapsed<.8,portrait:look,boy:r===1?[65,87]:null,pitch:house[r]?.[3]??[.14,.115,1.06,.72,0,0,.065,.08][r],size:house[r]?.[4]??[.171,.139,.083,.105,0,0,.14,.18][r],warm:r===7||minutes>=1050})
 nearby=points.filter(p=>hypot(p.u-x,p.v-y)<(house[r]?(r===9?.86:.32):p.name==='Crab line'?85:47)).sort((a,b)=>hypot(a.u-x,a.v-y)-hypot(b.u-x,b.v-y))[0]
 $('places').hidden=!house[r]||!desk.hidden||jumpingNow||!panel.hidden||moving||!!afterFade
 const exitsOnly=!!house[r]&&!seated()&&!help&&showUntil<=t
 tips.classList.toggle('exitsOnly',exitsOnly)
 tips.hidden=!desk.hidden||jumpingNow||!!race||!panel.hidden||!!line||moving||!!afterFade||(!house[r]&&!(help||showUntil>t))
 $('places').textContent=exitsOnly?'Places':'Hide'
 $('places').hidden||=seated()
 prompt.hidden=seated()||!desk.hidden||jumpingNow||!!race||!panel.hidden||(!tips.hidden&&!exitsOnly)||moving||(!nearby&&!line)||nearby?.target!==undefined||(!line&&nearby&&/[‹›↓]/.test(nearby.name))
 let q=line?'Pull line':nearby?.name||''
 if(prompt.textContent!==q)prompt.textContent=q
 $('label').style.opacity=t<labelUntil&&panel.hidden?1:0
 requestAnimationFrame(frame)
}
$('places').onclick=()=>{help=tips.classList.contains('exitsOnly');showUntil=0}
Promise.all([start($('cottage')),painted(ctx),...[pic,home].map(img=>new Promise(ok=>{img.onload=ok}))]).then(([app,paint])=>{
 painting=paint
 cottage=app
 enter(6,470,421);requestAnimationFrame(frame)
 $('cover').hidden=false;$('book').hidden=true;$('kid').hidden=true;labelUntil=0; document.getElementById('label').textContent=''
 if(restore())$('begin').textContent='Continue summer　›'
 $('begin').onclick=()=>{
 $('cover').hidden=true;$('kid').hidden=false;started=true;sound();const [id,px,py,dir]=resume||[4,...starts[4]];enter(id,px,py,true);if(Number.isFinite(dir))heading=dir;chime([392,494,587,784])
 if(resume){note(house[r][0]+' · '+clock(minutes));return}
 say('Friday, 1 August 1997','It’s regatta day! Charlie’s down by the boats.\n\nTap the floor or use the arrows. W walks forward, S backs up and A/D turn Mia. Tap Places for things to try.',[['Get up',()=>{showUntil=t+4}]],true)
 }
})
home.src=inland
pic.src=art
