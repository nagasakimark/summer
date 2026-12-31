import * as T from 'three'
import {makeCast} from './model.js'
import {stages} from './stages.js'
import upper from './upstairs.png'
import lower from './downstairs.png'
import breakfast from './breakfast.png'
import outside from './lane.png'

// Paths follow the original pixels. Resample only after all passes have
// been composed, so the edges of a holdout and its plate coincide.
const silhouettes={
 4:'M435 286L436 130Q444 110 451 130L456 223L467 202L701 194L724 214V542H640L644 501L632 496L469 314L469 296Z',
 14:`M0 210L220 390L220 377L233 364L242 361Q217 320 252 308Q286 299 291 332Q293 348 279 358L297 368V543H256V464L252 460V543H226V452L221 450V543H197L197 504L192 495L196 469V441L178 430V468L171 480L175 500V543H147L150 498L144 478V408L113 386V435L104 451L110 463V543H72L76 464L69 444V363L36 342V412L26 429L31 543H0Z`,
 15:'M0 89L59 92L58 77Q70 54 85 79L90 85L178 78L179 45L195 44L195 75L276 89L277 48L294 47L294 319L286 332L218 364L236 400L220 411L204 379L169 399L187 438L168 445L147 408L89 443L87 470L61 473L60 446L0 420Z',
 5:'M203 533L222 460L288 250L292 249H415L418 252L486 461L505 543H482L478 532L242 529L233 543H218L217 537Z',
 8:'M0 472Q24 417 110 460L145 456Q168 448 293 451L311 461Q379 438 476 458L571 463Q603 405 668 450Q706 472 672 543H0Z',
 16:'M0 105L99 116L97 144L77 145L98 208L94 229L106 360L81 382H34L29 335L18 332L36 214L31 193L56 143H0Z M27 423L52 418L61 411L94 414L90 483L124 509L122 526L104 529L100 537L38 535Z',
 17:'M157 543L158 529L201 454L510 451L561 529L559 543Z',
 10:'M0 0H91L82 543H0Z M647 0H724V543H646Z',
 19:'M0 0H94L96 420L146 424L150 437L141 456L141 543H0Z M125 335L136 325L145 293L155 286L155 279L166 270L158 265L165 257L173 261L171 271L180 281L176 294L186 298L184 304L176 303L179 349L186 352L187 374L190 345L244 340L272 346L272 381L229 392L183 390L137 388L137 369L147 368L149 352L157 348L157 298L151 297L142 331L131 340Z',
 20:'M0 222L39 218L58 131L67 132L63 118H106L111 132L109 119L157 120L166 151L175 181L193 217H305L305 197L318 196L319 136L315 133L315 128L350 127L352 116L360 118L362 127L405 128L408 137L407 159L419 175L418 195L430 199L430 219L508 217L508 186L521 185Q526 162 546 165Q563 142 581 161Q601 146 618 169Q634 156 642 179L665 190V218H724V543H0Z',
 21:'M0 0L197 160L194 310L223 353L219 424L173 458L96 543H0Z M724 0L598 307L536 370L528 432L602 543H724Z'
}
const windows=Object.fromEntries(Object.entries({
 4:'M122 87L227 0H321V139L124 172Z',
 15:'M515 0H698V178L510 155Z',
 5:'M45 63L107 71V331L50 393Z M393 49H494V135H393Z',
 8:'M635 79L724 58V340L636 319Z',
 16:'M431 15H483V47H431Z M128 129H166V227H128Z',
 17:'M52 40L204 60L218 260L47 288Z',
 10:'M90 111L182 140V245L90 259Z',
 20:'M454 42H596V154L513 184H454Z'
}).map(([k,v])=>[k,new Path2D(v)]))
const masks=Object.fromEntries(Object.entries(silhouettes).map(([r,path])=>[r,new Path2D(path)]))
const kitchenSide=new Path2D('M601 246L628 241L652 241L652 70L724 56V543H702L602 403Z')
const chair=new Path2D('M528 285Q531 267 596 271Q570 179 634 184Q681 164 724 186V395L659 413L654 437L643 433L642 410L549 387L543 407L538 404L534 383L541 319Q523 312 528 285Z')
export async function painted(dest){
 const sheets=await Promise.all([upper,lower,outside,breakfast].map(async src=>{
  const im=new Image();im.src=src;await im.decode();return im
 }))
 const props=sheets[3]
 function sprite(sx,sy,sw,sh,x,y,w,h){
  const unit=props.width/1254
  c.drawImage(props,sx*unit,sy*unit,sw*unit,sh*unit,x,y,w,h)
 }
 function seat(x,y,k,flip){
  c.save();c.translate(x,y);c.scale(flip?-k:k,k)
  oval(0,60,47,10,'#24101c55')
  sprite(110,0,386,630,-50,-69,92,138)
  c.restore()
 }
 const canvas=document.createElement('canvas');canvas.width=724;canvas.height=543
 const c=canvas.getContext('2d')
 // Refine the rail contour against the dark wood itself. Keep the lighter
 // wall and runner between spindles transparent, including the turned edges.
 const rail=document.createElement('canvas');rail.width=724;rail.height=543
 const rc=rail.getContext('2d')
 rc.drawImage(sheets[0],724,0,724,543,0,0,724,543)
 const pixels=rc.getImageData(0,0,724,543)
 rc.lineWidth=9
 for(let j=0;j<543;j++)for(let i=0;i<724;i++){
  const k=(j*724+i)*4
  const inside=i<310&&j>200&&rc.isPointInPath(masks[14],i+.5,j+.5)
  if(!inside&&(i>=310||j<200||!rc.isPointInStroke(masks[14],i+.5,j+.5)))pixels.data[k+3]=0
  else if(j>342||i<210||!inside)pixels.data[k+3]=(104-pixels.data[k])*7
 }
 rc.putImageData(pixels,0,0)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(724,543,false)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(0,724,543,0,.1,2000)
 cam.position.z=1100
 const sun=new T.DirectionalLight(0xffe2ad,2.05)
 sun.position.set(-4,7,3);scene.add(sun,new T.HemisphereLight(0xfffaff,0xd8a388,1.52))
 const {child}=makeCast(scene)
 const cast=[child(false),child(true,1),child(false,2),child(false,3),child(true,4),child(false,3)]
 function oval(x,y,w,h,fill){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
 }
 function actor(i,x,y,h,yaw,s,seat=false,pose=false){
  const g=cast[i],t=s.t+i,walk=!i&&s.moving&&!seat,step=walk?Math.sin(t*13):0
  g.root.visible=true;g.net.visible=g.shade.visible=false
  g.root.position.set(x,543-y,y)
  g.root.scale.setScalar(h/2);g.root.rotation.y=yaw
  g.body.position.y=.005*Math.sin(t*3)+.045*Math.abs(step)
  g.head.rotation.x=.05*Math.sin(t*2)
  g.head.rotation.y=.14*Math.sin(t)
  g.head.scale.setScalar(i>=3?.85:1)
  const talking=s.speaker===['Mia','Tom','Lucy','Aunt May','Uncle Kit','Mrs Bell'][i]
  g.mouth.scale.y=talking?.044+.025*Math.sin(t*18):.018
  for(let j=0;j<2;j++){
   g.eyes[j].scale.y=Math.sin(t*2.2)>.993?.005:.06
   g.legs[j].rotation.x=seat?-1.4:(j?-1:1)*step*.63
   g.arms[j].rotation.x=seat?-.98+.1*Math.sin(t*4):(j?1:-1)*step*.59
   g.arms[j].rotation.z=(j?1:-1)*(pose?1.87:.18)
  }
  if(!seat&&!pose)oval(x,y,h*.164,h*.039,'#27192c61')
 }
 return s=>{
  const {r,t}=s,[sheet,q]=stages[r],im=sheets[sheet],x=s.x*100,y=s.z*100
  function plate(path){
   c.save()
   if(r===14){c.translate(724,0);c.scale(-1,1)}
   if(path===masks[14]){c.drawImage(rail,0,0);c.restore();return}
   if(path)c.clip(path)
   c.drawImage(im,q%2*724,Math.floor(q/2)*543,724,543,0,0,724,543);c.restore()
  }
  plate()
  if(s.minutes>1050&&windows[r]){
   c.save();c.globalAlpha=Math.min(1,(s.minutes-1050)/180)
   c.globalCompositeOperation='multiply';c.fillStyle='#243766';c.fill(windows[r]);c.restore()
  }
  if(r===4){
   // A separate pair of light cotton panels, anchored on the rail.
   for(let side of [-1,1]){
    const a=side<0?108:325,b=s.breeze?Math.sin(t*1.83+side)*8:0
    c.save();c.translate(a,side<0?84:0)
    const h=side<0?127:172
    for(let j=0;j<5;j++){
     c.fillStyle=j%2?'#76a3c2db':'#f9f1dbde'
     c.beginPath();c.moveTo(j*5,0);c.lineTo(j*5+5,0)
     c.quadraticCurveTo(j*5+4+b,h*.75,j*6+6+2*b,h+Math.cos(j)*2)
     c.lineTo(j*6+2*b,h);c.quadraticCurveTo(j*5+b,h*.75,j*5,0);c.fill()
    }
    c.restore()
   }
   if(s.reading){c.fillStyle='#70462f';c.fill(new Path2D('M180 215L222 203L252 240L206 257Z'))}
  }
  if(r===8&&s.tv){
   c.save();c.beginPath();c.roundRect(198,200,70,56,7);c.clip()
   c.fillStyle=['','#82c6ed','#4b934a','#659acf'][s.tv];c.fillRect(198,200,70,56)
   if(s.tv===3){c.fillStyle='#205081';c.fillRect(198,235,70,21)}
   oval(228+17*Math.sin(t*2),226+7*Math.cos(t*3),s.tv===1?11:5,s.tv===1?11:5,s.tv===1?'#ffdd64':'white')
   for(let j=201;j<256;j+=3){c.fillStyle='#13162933';c.fillRect(198,j,70,1)}
   c.restore()
  }
  if(r===10&&s.carved){c.fillStyle='#d32f22bd';c.fill(new Path2D('M536 149L536 218L488 220Z'))}
  if(r===19&&t-s.pump<2){
   c.strokeStyle='#e5ffff';c.lineWidth=3;c.beginPath();c.moveTo(185,300);c.quadraticCurveTo(207,300,210,348);c.stroke()
   oval(210,349,7+Math.sin(t*40)*4,2,'#c9f2ff')
  }
  if(r===21){
   for(let j=0;j<46;j++){
    const a=399+Math.sin(j*31)*(j<26?91:37),b=190+j*2.71
    oval(a,b,4+3*Math.sin(t*3+j),.85,'#fffddb9a')
   }
   for(let j=0;j<2;j++){
    c.save();c.translate(367+j*78,220+40*j+Math.sin(t*2+j)*2)
    c.rotate(.06*Math.sin(t+j));c.fillStyle=j?'#b3422b':'#fffae4'
    c.fill(new Path2D('M-14 0H14L8 6H-9Z'));c.fillRect(0,-29,1,29)
    c.fillStyle='#fffbe9';c.fill(new Path2D('M-1 -27V-2H-13Z'));c.restore()
   }
  }
  if(s.goal&&!s.meal){const [u,v]=s.goal;oval(100*u,100*v,11,4,'#ffef9388')}
  cast.forEach(g=>g.root.visible=false)
  if(r===5&&s.meal){
   seat(261,303,.96,false);seat(447,299,.98,true)
   seat(220,397,1.16,false);seat(486,390,1.22,true)
   const look=['Lucy','Tom'].includes(s.speaker)?-.56:['Aunt May','Uncle Kit'].includes(s.speaker)?.56:0
   actor(0,352,307,156,look,s,true)
   actor(1,261,347,158,1.23,s,true);actor(2,225,442,172,1.26,s,true)
   actor(3,440,347,188,-1.24,s,true);actor(4,480,446,211,-1.25,s,true)
  }else{
   if(r===20){
    actor(5,260,321,235,.21,s)
    renderer.render(scene,cam);c.drawImage(renderer.domElement,0,0)
    plate(masks[20]);cast[5].root.visible=false
   }
   if(r===8&&!s.familyHome&&!s.ate){oval(285,430,29,7,"#2a142747");actor(2,285,474,141,-2.67,s,true)}
   if(r===10&&!s.familyHome&&!s.ate)actor(1,186,435,155,.47,s)
   const h=r===19?64+(y-332)*.39:r===21?54+(y-360)*.61:r===20?154+(y-423)*.48:126+(y-320)*.38
   actor(0,x+(567-x)*s.onto,y+(315-y)*s.onto-99*s.jump,h,s.onto?-.45:s.heading,s,false,s.onto>0)
  }
  renderer.render(scene,cam);c.drawImage(renderer.domElement,0,0)
  if(r===5||r===14||r===8||r===10||r===17||r===21||r===19&&y<400)plate(masks[r])
  if(r===19&&y>=400)plate(new Path2D('M0 0H94L96 420L146 424L150 437L141 456L141 543H0Z'))

  if(r===5){
   plate(kitchenSide)
   if(s.meal&&!s.cleared){
    for(const [u,v,w] of [[351,272,52],[316,316,61],[387,316,61],[290,405,78],[413,405,78]]){
     oval(u,v+5,w*.51,w*.18,'#39231266')
     sprite(620,s.tea?765:142,620,378,u-w/2,v-w*.3,w,w*.52)
    }
    if(!s.tea)sprite(119,690,385,518,s.jam?340:319,328,28,36)
   }
  }
  if(r===4&&!s.onto&&y<364)plate(masks[4])
  if(r===15&&y<399)plate(masks[15])
  if(r===16&&y<467)plate(masks[16])
  if(r===17&&y<423)plate(chair)
  if(s.minutes>1050){

   const tint=c.createRadialGradient(358,236,40,358,236,440)
   tint.addColorStop(0,'#efa34626');tint.addColorStop(1,'#12204fec')
   c.globalAlpha=Math.min(1,(s.minutes-1050)/180);c.fillStyle=tint;c.fillRect(0,0,724,543);c.globalAlpha=1
  }
  dest.drawImage(canvas,0,0,640,480)
 }
}
