import * as T from 'three'
import {makeCast} from '../model.js'
import {family} from '../family.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
$('err').textContent='This study needs WebGL 2. Open it in a browser with hardware acceleration enabled.'
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setSize(768,576,false)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,4/3,.045,70)
scene.background=new T.Color(0x9edbff)
const {sin,cos,PI}=Math
// Coordinates in the scale of the existing chairs. North is -Z.
// The sitting room really shares its north wall with the kitchen.
const rig=new T.Group()
scene.add(rig)
rig.scale.setScalar(6.25)
rig.position.set(0,6.25,1.595*6.25)
const animate=family({scene:rig,...makeCast(rig)})
const kid={root:{visible:false}}
function actors(t){
 animate({r:5,meal:true,cleared,speaker:['Lucy','Mia','Tom','Aunt May','Uncle Kit'][Math.floor(t/3)%5],jam:sin(t*.42)>0},t,kid)
}
let cleared=false,night=false
actors(0)
rig.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.shadowSide=T.FrontSide}})
let seed=1997
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function texture(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n
 const p=c.getContext('2d');paint(p,n)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return map
}
function grain(p,n,intensity){
 const d=p.getImageData(0,0,n,n)
 for(let j=0;j<d.data.length;j+=4){
  const v=(rnd()-.5)*intensity
  for(let k=0;k<3;k++)d.data[j+k]+=v
 }
 p.putImageData(d,0,0)
}
const plaster=texture(128,(p,n)=>{
 p.fillStyle='#f6efdc';p.fillRect(0,0,n,n)
 for(let i=0;i<670;i++){p.fillStyle=rnd()<.5?'#a8815710':'#fffefb45';p.fillRect(rnd()*n,rnd()*n,rnd()*14,3+rnd()*9)}
 grain(p,n,11)
})
const woodgrain=texture(128,(p,n)=>{
 p.fillStyle='#fff3dc';p.fillRect(0,0,n,n)
 for(let i=0;i<200;i++){p.fillStyle='#54251015';p.fillRect(rnd()*n,rnd()*n,10+rnd()*68,rnd()*2)}
 grain(p,n,12)
})
const tiles=texture(512,(p,n)=>{
 p.fillStyle='#80543f';p.fillRect(0,0,n,n)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  p.fillStyle=['#b36a4c','#aa6041','#af6446','#9e583f','#ad6041'][Math.floor(rnd()*5)]
  p.fillRect(i*64+1,j*64+1,62,62)
  p.fillStyle='#fff0b21f';p.fillRect(i*64+2,j*64+2,61,2)
 }
 grain(p,n,22)
})
tiles.repeat.set(2,2)
const carpet=texture(128,(p,n)=>{p.fillStyle='#a39965';p.fillRect(0,0,n,n);grain(p,n,32)})
carpet.repeat.set(5,5)
function mat(color,map=null){return new T.MeshLambertMaterial({color,map})}
const cream=mat(0xfff0cf,plaster),oak=mat(0x995e34,woodgrain),walnut=mat(0x58321f,woodgrain)
const sage=mat(0x819985,woodgrain),green=mat(0x4b6b5d),ivory=mat(0xfff4d3),iron=mat(0x322e2b),gold=mat(0xe6ad47)
const cube=new T.BoxGeometry(),mats=new Map()
function obj(geo,m,x,y,z,parent=scene){
 if(typeof m==='number'){if(!mats.has(m))mats.set(m,mat(m));m=mats.get(m)}
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);parent.add(a);a.castShadow=a.receiveShadow=true;return a
}
function box(m,x,y,z,w,h,d,parent){
 const q=obj(cube,m,x,y,z,parent);q.scale.set(w,h,d);return q
}
function cyl(m,x,y,z,r,h,top=r){
 return obj(new T.CylinderGeometry(top,r,h,16),m,x,y,z)
}
function blob(m,x,y,z,a,b=a,d=a){
 const q=obj(new T.SphereGeometry(1,12,9),m,x,y,z);q.scale.set(a,b,d);return q
}
const shadow=texture(64,p=>{
 let g=p.createRadialGradient(32,32,1,32,32,32)
 g.addColorStop(0,'#1d0f22bd');g.addColorStop(.62,'#1d0e1f77');g.addColorStop(1,'#291c2400')
 p.fillStyle=g;p.fillRect(0,0,64,64)
})
function shade(x,z,w,d,y=.009,alpha=.7){
 let m=new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:alpha,depthWrite:false})
 let q=obj(new T.PlaneGeometry(w,d),m,x,y,z);q.rotation.x=-PI/2;q.castShadow=false
}
const wall=(x,y,z,w,h,d)=>box(cream,x,y,z,w,h,d)
box(mat(0xffffff,tiles),0,-.06,1.8,9.6,.12,9.6)
box(mat(0xffffff,carpet),2.5,-.06,10.25,7,.12,7.3)
wall(0,2.4,-3.1,9.7,4.8,.2)
wall(4.9,2.4,1.8,.2,4.8,9.6)
wall(0,4.89,1.8,9.8,.18,9.8)
wall(2.5,4.89,10.25,7,.18,7.4)
for(let z of [-1.6,2.5,5.7,9,12.5])box(walnut,z>6.6?2.5:0,4.65,z,z>6.6?7:9.6,.29,.29)
box(walnut,0,.14,-2.97,9.65,.28,.09)
box(walnut,4.77,.14,1.8,.08,.28,9.6)
shade(0,2.4,6.6,8.3)
for(let z of [.88,3.1])for(let k of [-1,1])shade(k*1.74,z,1.7,1.52)
shade(0,-.25,1.6,1.4)
// The west stable doorway, with the two leaves swung back.
wall(-4.91,2.4,-1.69,.22,4.8,2.62)
wall(-4.91,2.4,4.34,.22,4.8,4.52)
wall(-4.91,4.31,.85,.22,.98,2.46)
for(let z of [-.38,2.08])box(green,-4.79,1.92,z,.22,3.84,.16)
box(green,-4.8,3.86,.85,.24,.15,2.68)
const door=new T.Group();scene.add(door);door.position.set(-4.75,0,-.38);door.rotation.y=.74
for(let i=0;i<8;i++)box(sage,0,.95,.16+i*.298,.115,1.86,.29,door)
for(let y of [.17,1.7,1.97,3.64])box(green,0,y,1.2,.17,.16,2.42,door)
for(let j=0;j<4;j++)box(green,0,2.8,.06+j*.755,.123,1.72,.102,door)
box(green,0,2.83,1.2,.1,.065,2.36,door)
box(gold,.13,1.75,2.19,.13,.12,.14,door)
box(oak,-4.8,.038,.86,.32,.077,2.48)
// Aga, inset breast, enamel hotplates, stovepipe.
wall(-1.45,2.38,-2.87,3.42,4.76,.35)
for(let x of [-3.04,.14])wall(x,1.91,-2.56,.31,3.82,.96)
wall(-1.45,4.21,-2.56,3.5,1.18,.96)
box(oak,-1.45,3.57,-2.01,3.83,.24,.5)
box(0x78604a,-1.45,1.65,-2.62,3.04,3.28,.16)
box(iron,-1.45,.12,-2.03,2.8,.24,1.44)
box(0xefd7a0,-1.45,.94,-2.03,2.72,1.55,1.4)
box(iron,-1.45,1.75,-2.03,2.88,.12,1.52)
cyl(iron,-1.47,2.67,-2.41,.14,1.78)
for(let x of [-2.14,-.77]){
 cyl(iron,x,1.84,-1.99,.52,.095)
 cyl(0x887f6e,x,1.912,-1.99,.48,.069,.42)
 for(let y of [.55,1.21]){
  box(0xbb9561,x,y,-1.32,1.21,.609,.065)
  box(0xf5dfae,x,y,-1.277,1.16,.56,.08)
  box(iron,x+.31,y+.13,-1.2,.37,.064,.085)
 }
}
box(0xb9aea1,-1.45,1.63,-1.16,2.73,.049,.067)
shade(-1.45,-1.28,4,1)
function kettle(x,y,z){
 blob(0xc33826,x,y+.24,z,.324,.266,.312)
 cyl(iron,x,y+.474,z,.207,.045)
 blob(iron,x,y+.53,z,.068)
 obj(new T.TorusGeometry(.23,.039,6,16,PI),iron,x,y+.43,z)
 cyl(0xc33826,x-.331,y+.32,z,.104,.37,.054).rotation.z=.91
}
kettle(-2.12,1.94,-1.99)
// South-facing view through the open stairwell on the north wall.
box(walnut,2.23,1.9,-2.93,2.36,3.82,.16)
for(let i=0;i<8;i++){
 box(oak,2.22,.143+i*.29,-1.07-i*.238,1.91,.3,.25)
 box(0xa24535,2.22,.16+i*.29,-1.04-i*.238,1.1,.32,.25)
}
for(let x of [1.18,3.27]){
 wall(x,1.92,-1.94,.22,3.84,2.06)
 box(walnut,x,1.88,-.878,.235,3.76,.151)
}
box(walnut,2.22,3.81,-.895,2.34,.21,.22)
wall(2.22,4.31,-1.9,2.34,1.02,2.14)
// East dresser with inset panels and a Belfast sink.
box(green,4.07,.87,2.6,1.45,1.74,7.83)
box(oak,4.03,1.76,2.6,1.64,.15,7.9)
for(let j=0;j<6;j++){
 const z=-.61+j*1.29
 box(sage,3.319,.93,z,.09,1.49,1.22)
 box(0x6c8779,3.26,.93,z,.05,1.17,.94)
 blob(gold,3.194,1.423,z+.4,.057)
 shade(3.34,z,.84,2)
}
box(ivory,3.91,1.61,3.11,1.79,.71,1.87)
box(0x978973,3.91,1.977,3.11,1.48,.036,1.61)
obj(new T.TorusGeometry(.214,.043,6,16,PI),0xab8a58,4.37,2.23,3.1)
cyl(0xab8a58,4.585,2.1,3.1,.045,.3)
for(let z of [-1.16,1.73])box(sage,4.34,3.12,z,.91,2.36,.115)
for(let y of [2.33,3.18,4.26])box(green,4.34,y,.29,.93,.135,3.05)
for(let i=0;i<4;i++){
 let z=-.8+i*.68
 cyl(i%2?0x809db4:ivory,4.24,2.64,z,.2,.48,.226)
 cyl(0x294f73,4.24,2.82,z,.226,.044)
 cyl(ivory,4.25,3.461,z,.14,.43,.282)
}

// Partition with an open passage. A single continuous model stays in place.
wall(-2.14,2.4,6.6,5.32,4.8,.28)
wall(5.06,2.4,6.6,1.88,4.8,.28)
wall(2.32,4.4,6.6,3.6,.8,.28)
for(let x of [.51,4.12])box(oak,x,2,6.6,.17,4,.37)
box(oak,2.31,4,6.6,3.77,.19,.37)
box(oak,2.31,.03,6.6,3.6,.06,.36)
wall(-1.09,2.4,10.25,.18,4.8,7.3)
wall(6.1,2.4,7.34,.2,4.8,1.51)
wall(6.1,2.4,12.83,.2,4.8,2.13)
wall(6.1,4.35,9.93,.2,.9,3.68)
for(let z of [8.1,11.77]){
 box(ivory,6,1.98,z,.2,3.96,.16)
}
box(ivory,6,3.99,9.935,.22,.19,3.91)
for(let i=0;i<4;i++)box(ivory,5.98,1.96,8.15+i*.54,.115,3.89,.08)
for(let j=0;j<6;j++)box(ivory,5.98,.14+j*.741,8.94,.11,.073,1.62)
box(ivory,5.96,.26,8.94,.147,.51,1.62)
box(walnut,5.01,.157,6.79,1.86,.315,.077)
box(walnut,-.955,.157,10.34,.091,.315,7.32)
// Living room. A pine television cabinet and the clock above the picture rail.
const tv=new T.Group();scene.add(tv);tv.position.set(.12,0,8.05);tv.rotation.y=.43
function cabinet(m,x,y,z,w,h,d){return box(m,x,y,z,w,h,d,tv)}
cabinet(walnut,0,.18,0,2.12,.29,1.24)
cabinet(oak,0,.91,0,2.06,1.37,1.21)
cabinet(oak,0,1.62,0,2.21,.116,1.36)
cabinet(iron,0,.946,.62,1.89,1.18,.068)
cabinet(0x817453,.723,.943,.666,.355,1.14,.068)
for(let j=0;j<2;j++)cabinet(iron,.723,1.28-j*.25,.722,.166,.153,.102)
for(let j=0;j<7;j++)cabinet(iron,.723,.472+j*.05,.709,.255,.025,.035)
const screen=texture(128,()=>{}),crt=new T.MeshBasicMaterial({map:screen})
const display=cabinet(crt,-.194,.946,.672,1.368,1.022,.039)
display.castShadow=false
shade(.25,8.28,3.54,2.37)
const face=texture(128,p=>{
 p.fillStyle='#fff3ce';p.fillRect(0,0,128,128)
 p.translate(64,64);p.strokeStyle='#352219'
 for(let j=0;j<12;j++){p.rotate(PI/6);p.fillStyle='#382619';p.fillRect(-2,-58,4,9)}
 p.beginPath();p.moveTo(-27,9);p.lineTo(0,0);p.lineTo(0,44);p.lineWidth=5;p.stroke()
})
function disk(m,x,y,z,r,d){
 const q=cyl(m,x,y,z,r,d);q.rotation.x=PI/2;return q
}
disk(walnut,-.239,3.12,6.835,.51,.19)
obj(new T.CircleGeometry(.44,32),mat(0xffffff,face),-.239,3.12,6.94)
box(oak,5.02,1.065,7.34,1.54,2.13,1.019)
box(walnut,5.02,2.187,7.34,1.68,.117,1.155)
for(let y of [.47,1.14,1.8]){
 box(walnut,5.02,y,7.854,1.45,.61,.06)
 box(oak,5.02,y,7.907,1.36,.538,.066)
 blob(gold,5.02,y,7.99,.062)
}
function vase(x,y,z){
 cyl(0x356b87,x,y+.22,z,.19,.44,.269)
 for(let j=0;j<9;j++){
  let a=j*2.4,dx=.34*sin(a),dz=.24*cos(a)
  blob(0x557436,x+dx,y+.478,z+dz,.14,.06,.14)
  blob([0xd56267,0xe5959c,0xca4045][j%3],x+dx*.77,y+.604+.096*sin(2*j),z+dz,.137)
 }
}
vase(5,2.246,7.32)
vase(3.954,1.838,1.33)
box(walnut,2.26,.014,10.52,4.73,.023,2.99)
box(0xe6bd84,2.26,.03,10.52,4.57,.013,2.88)
box(0x86453b,2.26,.04,10.52,4.39,.011,2.73)
for(let j=0;j<8;j++)box(0xb77350,.47+j*.515,.05,10.52,.29,.009,.29).rotation.y=.785
// Outside both doors: dry stone wall, grass and deep apple foliage.
const daylight=[]
function bright(color){
 let m=new T.MeshBasicMaterial({color});daylight.push([m,m.color.clone()]);return m
}
box(bright(0xc3d45a),0,-.147,4,42,.19,44)
for(let [side,z] of [[-1,1],[1,10]]){
 const x=side*10
 let leaves=[0x3e7032,0x79a839,0xb7cb44,0x547c29].map(bright)
 let stones=[0x746d5a,0x837e6d,0x999181].map(bright)
 for(let j=0;j<12;j++){
  for(let i=0;i<4;i++)box(stones[j%3],x,.184+.37*i,z+(j-6)*1.13+i%2*.5,.6,.36,1.115)
  for(let i=0;i<3;i++){
   let q=obj(new T.IcosahedronGeometry(.93,0),leaves[(j+i)%4],x+side*rnd(),1.33+i*.81+rnd(),z+(j-6)*1.16)
   q.castShadow=false
  }
 }
}
const pendants=[]
function pendant(x,y,z){
 cyl(iron,x,(4.81+y)/2,z,.022,4.81-y)
 const enamel=mat(0xf0ad38)
 cyl(enamel,x,y,z,.557,.341,.134)
 cyl(enamel,x,y+.21,z,.124,.14)
 const bulb=new T.MeshBasicMaterial({color:0xffedb7})
 cyl(bulb,x,y-.177,z,.512,.025)
 blob(bulb,x,y-.245,z,.107)
 const point=new T.PointLight(0xffbb65,6,8,1.6)
 point.position.set(x,y-.45,z);scene.add(point)
 pendants.push([enamel,bulb,point])
}
pendant(0,3.29,1.37)
pendant(2.89,3.63,9.24)
const sky=new T.HemisphereLight(0xfffaff,0xd6a481,1.51)
const sun=new T.DirectionalLight(0xffe7af,3.34)
sun.position.set(-10.5,7.2,2.06);sun.target.position.set(0,0,1.2)
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-6,top:6,near:.3,far:29})
sun.shadow.normalBias=.012;sun.shadow.bias=-.00025;sun.shadow.radius=2
const east=new T.PointLight(0xffedc1,30,11,1.7);east.position.set(5.76,2.75,9.88)
const west=new T.PointLight(0xffedcd,22,11,1.65);west.position.set(-4.13,2.83,.86)
scene.add(sky,sun,sun.target,east,west)
function lighting(){
 scene.background.set(night?0x243957:0xb8def0)
 sky.color.set(night?0x9bb1d7:0xfffaff);sky.intensity=night?.66:1.51
 sun.intensity=night?.18:3.34;east.intensity=night?2:30;west.intensity=night?2:22
 for(const [m,base] of daylight)m.color.copy(base).multiplyScalar(night?.07:1)
 for(const [m,b,l] of pendants){m.emissive.set(night?0x7f3904:0x482208);l.intensity=night?12:4;b.color.set(night?0xffeca3:0xffeec1)}
}
function broadcast(t){
 let p=screen.image.getContext('2d')
 p.fillStyle='#92c8da';p.fillRect(0,0,128,128)
 p.fillStyle='#508260';p.beginPath();p.moveTo(0,74);p.lineTo(88,40);p.lineTo(128,76);p.fill()
 p.fillStyle='#196e94';p.fillRect(0,70,128,58)
 for(let j=0;j<3;j++){
  p.save();p.translate((t*12+72*j)%189-30,78+j*17+sin(t*3+j)*2)
  p.fillStyle=['#fdf5d2','#fb5445','#efce58'][j]
  p.beginPath();p.moveTo(0,-45);p.lineTo(23,-4);p.lineTo(0,-4);p.fill()
  p.fillStyle='white';p.fillRect(-9,0,34,6);p.restore()
 }
 p.fillStyle='#15234040';for(let i=0;i<128;i+=3)p.fillRect(0,i,128,1)
 screen.needsUpdate=true
}
let view=0,offset=0,lift=0,zoom=0,drag=null
function switchView(i){
 view=i;offset=lift=zoom=0
 $('kitchen').setAttribute('aria-pressed',!i);$('lounge').setAttribute('aria-pressed',!!i)
}
$('kitchen').onclick=()=>switchView(0)
$('lounge').onclick=()=>switchView(1)
$('reset').onclick=()=>switchView(view)
$('light').onclick=()=>{night=!night;lighting();$('light').textContent=night?'Morning':'Evening'}
$('meal').onclick=()=>{cleared=!cleared;$('meal').textContent=cleared?'Lay table':'Clear plates'}
onkeydown=e=>{if(e.key==='1'||e.key==='2')switchView(+e.key-1)}
const clamp=T.MathUtils.clamp
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,offset,lift]}
canvas.onpointermove=e=>{
 if(!drag)return
 offset=clamp(drag[2]+(drag[0]-e.clientX)*5/canvas.clientWidth,-1.4,1.4)
 lift=clamp(drag[3]+(e.clientY-drag[1])*3/canvas.clientHeight,-.8,.59)
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.025,-11,6)}
lighting()
function frame(ms){
 const t=ms/1000
 actors(t);broadcast(t)
 cam.position.set(...(view?[3.47+offset,2.2+lift,12.93]:[offset,3.45+lift,6.21]))
 cam.lookAt(...(view?[1.72,1.63,6.2]:[0,1.48,1.31]))
 cam.fov=(view?55:66)+zoom;cam.updateProjectionMatrix()
 renderer.render(scene,cam)
 $('err').hidden=true
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
