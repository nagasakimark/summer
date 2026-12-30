import * as T from 'three'
import {makeCast} from '../model.js'
import {family} from '../family.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import paint from './paint.png'
async function start(){
const sheet=new Image()
sheet.src=paint
await sheet.decode()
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
// Sample the nine painted swatches inside their borders, without neighbouring bleed.
function swatch(i){
 const size=sheet.width/3
 const map=texture(384,(p,n)=>p.drawImage(sheet,(i%3)*size+2,Math.floor(i/3)*size+2,size-4,size-4,0,0,n,n))
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping
 return map
}
const [plaster,woodgrain,painted, paper,clothMap,tiles,splash,seascape,carpet]=Array.from({length:9},(_,i)=>swatch(i))
tiles.repeat.set(2.5,2.5)
carpet.repeat.set(2,2)
clothMap.repeat.set(.8,1.72)
clothMap.wrapS=clothMap.wrapT=T.RepeatWrapping

const cornish=texture(128,p=>{
 p.fillStyle='#fff7d7';p.fillRect(0,0,128,128)
 for(let j=0;j<5;j++){p.fillStyle='#467ea2';p.fillRect(0,j*26+4,128,11)}

})

function mat(color,map=null){return new T.MeshLambertMaterial({color,map})}
const cream=mat(0xfffaff,plaster),oak=mat(0xbac4cf,woodgrain),walnut=mat(0x886b63,woodgrain)
const sage=mat(0xc4e1df,painted),green=mat(0x819ea1,painted),ivory=mat(0xfff4d3),iron=mat(0x322e2b),gold=mat(0xe6ad47)

const cube=new T.BoxGeometry(),mats=new Map()
function obj(geo,m,x,y,z,parent=scene){
 if(typeof m==='number'){if(!mats.has(m))mats.set(m,mat(m));m=mats.get(m)}
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);parent.add(a);a.castShadow=a.receiveShadow=true;return a
}
function box(m,x,y,z,w,h,d,parent){
 const q=obj(cube,m,x,y,z,parent);q.scale.set(w,h,d);return q
}
// Round the exposed edges in world units before baking corner shade.
function soft(m,x,y,z,w,h,d,r=.065,parent){
 const q=box(m,x,y,z,w,h,d,parent)
 q.userData.radius=Math.min(r,w*.49,h*.49,d*.49)
 return q
}
function round(q){
 const {x,y,z}=q.scale
 return new RoundedBoxGeometry(x,y,z,2,q.userData.radius).scale(1/x,1/y,1/z)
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
// Range cooker, inset breast, enamel hotplates, stovepipe.
wall(-1.45,2.38,-2.87,3.42,4.76,.35)
for(let x of [-3.04,.14])wall(x,1.91,-2.56,.31,3.82,.96)
wall(-1.45,4.21,-2.56,3.5,1.18,.96)
soft(oak,-1.45,3.57,-2.01,3.83,.24,.5)
box(0x78604a,-1.45,1.65,-2.62,3.04,3.28,.16)
box(iron,-1.45,.12,-2.03,2.8,.24,1.44)
soft(0xefd7a0,-1.45,.94,-2.03,2.72,1.55,1.4)
soft(iron,-1.45,1.75,-2.03,2.88,.12,1.52)
cyl(iron,-1.47,2.67,-2.41,.14,1.78)
for(let x of [-2.14,-.77]){
 cyl(iron,x,1.84,-1.99,.52,.095)
 cyl(0x887f6e,x,1.912,-1.99,.48,.069,.42)
}
// One enamel cooker under both rings. Deep oven glass, shelf, controls and rail.
soft(iron,-1.45,1.488,-1.275,2.64,.346,.142)
for(let x of [-2.45,-2.13,-.77,-.45]){
 disk(ivory,x,1.49,-1.154,.111,.12)
 box(iron,x,1.55,-1.086,.019,.065,.012)
}
soft(0x17181a,-1.45,.773,-1.247,2.51,1.107,.164,.08)
soft(0x494042,-1.45,.711,-1.15,2.19,.73,.049)
soft(0x261f23,-1.45,.694,-1.116,2.04,.592,.04)
for(let y of [.54,.78])box(0x635653,-1.45,y,-1.09,1.88,.024,.014)
for(let x of [-2.52,-.38])disk(iron,x,1.197,-1.093,.082,.22)
cyl(0xd5c5a8,-1.45,1.197,-.986,.054,2.29).rotation.z=PI/2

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
soft(green,4.07,.87,2.6,1.45,1.74,7.83)
soft(oak,4.03,1.76,2.6,1.64,.15,7.9)
for(let j=0;j<6;j++){
 const z=-.61+j*1.29
 soft(sage,3.319,.93,z,.09,1.49,1.22)
 soft(0x6c8779,3.26,.93,z,.05,1.17,.94)
 blob(gold,3.194,1.423,z+.4,.057)
 shade(3.34,z,.84,2)
}
soft(ivory,3.91,1.61,3.11,1.79,.71,1.87)
box(0x978973,3.91,1.977,3.11,1.48,.036,1.61)
obj(new T.TorusGeometry(.214,.043,6,16,PI),0xab8a58,4.37,2.23,3.1)
cyl(0xab8a58,4.585,2.1,3.1,.045,.3)
for(let z of [-1.16,1.73])soft(sage,4.34,3.12,z,.91,2.36,.115)
for(let y of [2.33,3.18,4.26])soft(green,4.34,y,.29,.93,.135,3.05)
for(let i=0;i<4;i++){
 let z=-.8+i*.68
 if(i<3)cyl(i%2?0x809db4:ivory,4.24,2.64,z,.2,.48,.226)
 if(i<3)cyl(0x294f73,4.24,2.82,z,.226,.044)
 cyl(mat(0xffffff,cornish),4.25,3.461,z,.14,.43,.282)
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
function cabinet(m,x,y,z,w,h,d){return soft(m,x,y,z,w,h,d,h<.12?.018:.075,tv)}
cabinet(walnut,0,.16,0,2.12,.32,1.24)
cabinet(0x3e3f47,0,.91,0,2.06,1.37,1.21)
cabinet(0x3e3f47,0,1.62,0,2.21,.116,1.36)
cabinet(iron,0,.946,.62,1.89,1.18,.068)
cabinet(0x494758,.723,.943,.666,.355,1.14,.068)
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
soft(oak,5.02,1.065,7.34,1.54,2.13,1.019)
soft(walnut,5.02,2.187,7.34,1.68,.117,1.155)
for(let y of [.47,1.14,1.8]){
 soft(walnut,5.02,y,7.854,1.45,.61,.06)
 soft(oak,5.02,y,7.907,1.36,.538,.066)
 blob(gold,5.02,y,7.99,.062)
}
function vase(x,y,z,size=1){
 const start=scene.children.length
 cyl(0x356b87,x,y+.22,z,.19,.44,.269)
 for(let j=0;j<9;j++){
  let a=j*2.4,dx=.34*sin(a),dz=.24*cos(a)
  blob(0x557436,x+dx,y+.478,z+dz,.14,.06,.14)
  blob([0xd56267,0xe5959c,0xca4045][j%3],x+dx*.77,y+.604+.096*sin(2*j),z+dz,.137)
 }
 const blooms=scene.children.slice(start)
 const group=new T.Group();scene.add(group);group.position.set(x,y,z)
 for(const q of blooms){q.position.sub(group.position);group.add(q)}
 group.scale.setScalar(size)
}
vase(5,2.246,7.32,.88)
// The flowers sit between the end of the shelves and the sink.
vase(3.49,1.838,1.89,.72)
box(walnut,2.26,.014,10.52,4.73,.023,2.99)
box(0xe6bd84,2.26,.03,10.52,4.57,.013,2.88)
box(0x853e44,2.26,.04,10.52,4.39,.011,2.73)
for(let j=0;j<8;j++)box(0xb77350,.47+j*.515,.05,10.52,.29,.009,.29).rotation.y=.785
// Outside both doors: dry stone wall, grass and deep apple foliage.
const daylight=[]
function bright(color){
 let m=new T.MeshBasicMaterial({color});daylight.push([m,m.color.clone()]);return m
}
box(bright(0xd4e978),0,-.147,4,42,.19,44)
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

function print(x,y,z,w,h){
 box(walnut,x,y,z,w,h,.084)
 box(ivory,x,y,z+.05,w-.095,h-.095,.024)
 box(mat(0xffffff,seascape),x,y,z+.07,w-.22,h-.21,.023)
}
function wallpaper(x,y,z,w,h,side=false){
 const map=paper.clone();map.wrapT=T.RepeatWrapping;map.repeat.set(w/2.15,h/2.15);map.needsUpdate=true
 const sheet=obj(new T.PlaneGeometry(w,h),mat(0xffffff,map),x,y,z)
 if(side)sheet.rotation.y=PI/2
 sheet.castShadow=false
}
wallpaper(-.24,2.4,6.748,1.52,4.8)
wallpaper(5.06,2.4,6.748,1.88,4.8)
wallpaper(2.32,4.4,6.748,3.6,.8)
wallpaper(-.991,2.4,10.25,7.3,4.8,true)
print(5.07,3.35,6.81,1.34,1.05)
print(.69,2.85,-2.91,.68,.9)
box(ivory,2.5,4.57,6.83,7,.13,.19)
box(ivory,-.91,4.57,10.25,.18,.13,7.31)
box(oak,-.93,1.31,10.25,.14,.09,7.31)
// Video recorder, eject button, green display and a pair of rental tapes.
cabinet(0x292838,0,.16,.14,1.91,.32,1.09)
cabinet(0x10131c,-.26,.2,.697,.97,.083,.03)
cabinet(0x77b896,.56,.2,.697,.22,.055,.03)
for(let j=0;j<2;j++){
 cabinet(j?0x285279:0x9e4836,-.48,1.734+j*.103,0,.76,.1,.56)
 cabinet(ivory,-.46,1.734+j*.103,.284,.45,.068,.012)
}
// Blue banded pottery, range tiles.
const china=mat(0xffffff,cornish)

box(mat(0xffffff,splash),-1.45,2.57,-2.523,2.87,1.79,.025)
for(let j=0;j<3;j++){
 const x=-2.61+j*.61
 cyl(china,x,3.902,-2.01,.162,.415)
 cyl(oak,x,4.126,-2.01,.179,.052)
 blob(walnut,x,4.18,-2.01,.048)
}

for(let i=0;i<8;i++){
 for(const x of [1.74,2.7])box(0xc59554,x,.161+i*.29,-.906-i*.238,.038,.319,.026)
}
for(let s of [-1,1]){
 const x=-3.64+s*.159
 cyl(green,x,.35,-1.78,.127,.61,.148)
 cyl(walnut,x,.657,-1.78,.123,.014)
 blob(green,x,.123,-1.65,.148,.124,.257)
}
// Light falling off at edges of fixed furniture and inside recesses.
// Bake once into subdivided mesh colours. No screen-space darkening on moving figures.
function bake(){
 const solids=scene.children.filter(q=>q.geometry===cube && !q.material.isMeshBasicMaterial && q.scale.length()>.48)
 const bounds=solids.map(q=>new T.Box3().setFromObject(q))
 const v=new T.Vector3(),n=new T.Vector3(),cache=new Map()
 for(const q of [...solids,...scene.children.filter(q=>q.geometry?.type==='PlaneGeometry'&&!q.material.transparent)]){
  const plane=q.geometry!==cube
  const cuts=x=>Math.min(58,Math.ceil(x*7))
  const g=q.geometry=q.userData.radius?round(q):plane?new T.PlaneGeometry(q.geometry.parameters.width,q.geometry.parameters.height,32,32):new T.BoxGeometry(1,1,1,...q.scale.toArray().map(cuts))
  const {position,normal}=g.attributes,colors=[]
  q.updateMatrixWorld()
  const local=bounds.filter((b,i)=>solids[i]!==q&&b.distanceToPoint(q.position)<q.scale.length()/2+(plane?6:1))
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(q.matrixWorld)
   n.fromBufferAttribute(normal,i).applyQuaternion(q.quaternion)
   let occlusion=0
   for(const b of local){
    const ahead=(n.x>0?b.max.x-v.x:v.x-b.min.x)*Math.abs(n.x)+(n.y>0?b.max.y-v.y:v.y-b.min.y)*Math.abs(n.y)+(n.z>0?b.max.z-v.z:v.z-b.min.z)*Math.abs(n.z)
    if(ahead<.025)continue
    const d=b.distanceToPoint(v)
    if(d<1.1)occlusion+=Math.min(1,ahead*2.8)*Math.exp(-4*d)
   }
   const a=Math.exp(-.55*Math.min(2.6,occlusion))
   const bounce=.63+.31*sin(Math.min(4.8,v.y)*.72)
   colors.push(a*bounce,a*bounce*.97+.018,a*bounce*.91+.068)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(!cache.has(q.material)){const m=q.material.clone();m.vertexColors=true;cache.set(q.material,m)}
  q.material=cache.get(q.material)
 }
}
bake()
// The existing family rig scales the table to room units. Keep its animated props.
rig.traverse(q=>{
 if(!q.isMesh || q.geometry.type!=='BoxGeometry')return
 const {width:w,height:h,depth:d}=q.geometry.parameters
 if(q.material.map?.repeat.y===1.7){
  q.material.map=clothMap
  q.geometry=new RoundedBoxGeometry(w,h,d,2,.046)
 }else if(q.material.color.getHex()===0x733a25||q.material.color.getHex()===0x9c3e30){
  q.geometry=new RoundedBoxGeometry(w,h,d,2,.035)
 }
})

function contact(parent,x,y,z,w,d){
 const m=new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.71,depthWrite:false})
 const patch=obj(new T.PlaneGeometry(w,d),m,x,y,z,parent)
 patch.rotation.x=-PI/2;patch.castShadow=false
}
const marks=[]
rig.traverse(q=>{
 if(!q.isMesh)return
 const {x,y,z}=q.position
 if(q.geometry.type==='CylinderGeometry'&&Math.abs(y-.984)<.001)marks.push([q.parent,x,.964,z,.94,.92])
 if(q.geometry.type==='CylinderGeometry'&&Math.abs(y-1.08)<.001)marks.push([q.parent,x,.965,z,.38,.36])
 if(q.material.color.getHex()===0xa71e32)marks.push([q.parent,0,.006,0,.45,.43])
})
marks.forEach(args=>contact(...args))
contact(scene,0,.965,2.04,.74,.64)
shade(-3.64,-1.71,1.1,.7)
shade(.19,8.54,3.16,1.6,.012,1)
shade(5,7.86,2.8,1.35)
// The morning paper at the spare end of the table.
const news=texture(256,p=>{
 p.fillStyle='#dfdcc5';p.fillRect(0,0,256,256)
 p.fillStyle='#383437';p.font='bold 26px Georgia';p.fillText('The Cornish Post',9,30,236)
 p.fillRect(9,36,238,3)
 p.font='bold 14px Georgia';p.fillText('REGATTA WEEK',10,55)
 p.drawImage(seascape.image,10,62,150,82)
 for(let i=0;i<3;i++)for(let j=0;j<37;j++){
  if(i<2&&j<18)continue
  p.fillStyle='#665c51';p.fillRect(10+80*i,47+j*5.5,55+rnd()*20,2)
 }

})
const paperPile=new T.Group();scene.add(paperPile)
paperPile.position.set(-.35,.98,4.38);paperPile.rotation.y=-.19
box(0xbab197,0,-.008,0,.92,.018,.86,paperPile)
box(mat(0xffffff,news),0,.006,0,.92,.011,.86,paperPile)
contact(paperPile,.02,-.016,.02,1.49,1.35)
scene.traverse(q=>{if(q.geometry===cube && q.userData.radius)q.geometry=round(q)})
const pendants=[]
function pendant(x,y,z){
 cyl(iron,x,(4.81+y)/2,z,.022,4.81-y)
 const enamel=mat(0xf0ad38)
 cyl(enamel,x,y,z,.557,.341,.134)
 cyl(enamel,x,y+.21,z,.124,.14)
 const bulb=new T.MeshBasicMaterial({color:0xffedb7})
 cyl(bulb,x,y-.177,z,.512,.025)
 blob(bulb,x,y-.245,z,.107)
 const point=new T.PointLight(0xffca86,6,8,1.6)
 point.position.set(x,y-.45,z);scene.add(point)
 pendants.push([enamel,bulb,point])
}
pendant(0,3.29,1.37)
pendant(2.89,3.63,9.24)
const sky=new T.HemisphereLight(0xfffaff,0xcdad9a,1.51)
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
 sky.color.set(night?0x9bb1d7:0xe2edff);sky.intensity=night?.54:1.23
 sun.intensity=night?.18:3.34;east.intensity=night?1:40;west.intensity=night?1:32
 for(const [m,base] of daylight)m.color.copy(base).multiplyScalar(night?.07:1)
 for(const [m,b,l] of pendants){m.emissive.set(night?0x7f3904:0x482208);l.intensity=night?13:3;b.color.set(night?0xffeca3:0xffeec1)}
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
}
start().catch(console.error)
