import {village} from './village.js'
import {pick} from '../picking.js'
import * as T from 'three'
import {makeCast} from '../model.js'
import {family} from '../family.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {grounds} from './grounds.js'
import summer from './summer.png'
import paint from './paint.png'
export async function start(surface){
const sheet=new Image()
sheet.src=paint
await sheet.decode()
const $=id=>document.getElementById(id),canvas=surface||document.querySelector('canvas')
if(!surface)$('err').textContent='This study needs WebGL 2. Open it in a browser with hardware acceleration enabled.'
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setSize(768,576,false)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,4/3,.045,70)
scene.background=new T.Color(0x9edbff)
const {sin,cos,PI}=Math
const rig=new T.Group()
scene.add(rig)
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
function kettle(x,y,z){
 blob(0xc33826,x,y+.24,z,.324,.266,.312)
 cyl(iron,x,y+.474,z,.207,.045)
 blob(iron,x,y+.53,z,.068)
 obj(new T.TorusGeometry(.23,.039,6,16,PI),iron,x,y+.43,z)
 cyl(0xc33826,x-.331,y+.32,z,.104,.37,.054).rotation.z=.91
}
const face=texture(128,p=>{
 p.fillStyle='#fff3ce';p.fillRect(0,0,128,128)
 p.translate(64,64);p.strokeStyle='#352219'
 for(let j=0;j<12;j++){p.rotate(PI/6);p.fillStyle='#382619';p.fillRect(-2,-58,4,9)}
 p.beginPath();p.moveTo(-27,9);p.lineTo(0,0);p.lineTo(0,44);p.lineWidth=5;p.stroke()
})
function disk(m,x,y,z,r,d){
 const q=cyl(m,x,y,z,r,d);q.rotation.x=PI/2;return q
}
function vase(x,y,z,size=1){
 const start=scene.children.length
 cyl(0x356b87,x,y+.22,z,.19,.44,.269)
 for(let j=0;j<9;j++){
  let a=j*2.4,dx=.34*sin(a),dz=.24*cos(a)
  blob(0x557436,x+dx,y+.478,z+dz,.17,.064,.096).rotation.y=a
  for(let k=0;k<5;k++)blob([0xb74653,0xec9d92,0xda5965][j%3],x+dx*.77+.079*sin(1.257*k),y+.633+.128*sin(2*j)+.046*cos(k*2.51),z+dz+.079*cos(1.257*k),.078)
 }
 const blooms=scene.children.slice(start)
 const group=new T.Group();scene.add(group);group.position.set(x,y,z)
 for(const q of blooms){q.position.sub(group.position);group.add(q)}
 group.scale.setScalar(size)
}
function print(x,y,z,w,h){
 box(walnut,x,y,z,w,h,.084)
 box(ivory,x,y,z+.05,w-.095,h-.095,.024)
 box(mat(0xffffff,seascape),x,y,z+.07,w-.22,h-.21,.023)
}
// Light falling off at edges of fixed furniture and inside recesses.
// Bake once into subdivided mesh colours. No screen-space darkening on moving figures.
function bake(){
 const solids=scene.children.filter(q=>q.geometry===cube && !q.material.isMeshBasicMaterial && q.scale.length()>.355)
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
    if(d<1.1)occlusion+=Math.min(1,ahead*5)*Math.exp(-7*d)
   }
   const a=Math.exp(-.55*Math.min(2.6,occlusion))
   const bounce=.63+.31*sin((v.y<2.45?v.y:v.y-2.52)*1.32)
   colors.push(a*bounce,a*bounce*.97+.018,a*bounce*.91+.068)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(!cache.has(q.material)){const m=q.material.clone();m.vertexColors=true;cache.set(q.material,m)}
  q.material=cache.get(q.material)
 }
}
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
// Plan 03. X east, Z south, Y above the ground floor, in metres.
const U=2.52,red=0xa74e39,blue=0x406887,brass=0xb38b4d
function finish(map,u=1,v=1,tint=0xffffff){
 const tex=map.clone();tex.repeat.set(u,v);tex.needsUpdate=true
 return mat(tint,tex)
}
const roses=finish(paper,2,1.5),rug=finish(carpet,2,2,0xc9d7d0),stone=mat(0x806c58,plaster)
const outdoor=[],curtains=[],cards=[],doorPanels=[]
function outdoorPaint(color){
 const m=new T.MeshBasicMaterial({color});outdoor.push([m,m.color.clone()]);return m
}
// Each painted view sits beyond the reveal. The sash, curtains and sunlight remain 3D.
const art=new Image()
art.src=summer
await art.decode()
const [orchard,garden,kilim,boats]=[0,1,2,3].map(i=>texture(512,(p,n)=>{
 const s=art.width/2
 p.drawImage(art,(i%2)*s+3,Math.floor(i/2)*s+3,s-6,s-6,0,0,n,n)
}))
function viewPlane(map,x,y,z,w,h,yaw=0){
 const m=outdoorPaint(0xffffff);m.map=map
 const q=obj(new T.PlaneGeometry(w,h),m,x,y,z)
 q.rotation.y=yaw;q.castShadow=false;cards.push(q)
}
for(const x of [2.1,7.9]){
 viewPlane(orchard,x+(x<5?-.36:.22),U+1.26,7.78,3.6,2.66,PI)
 viewPlane(garden,x+.16,1.49,7.78,3.74,2.81,PI)
}
viewPlane(garden,3.18,1.46,-.45,3.18,2.45)
viewPlane(garden,5.7,2.71,-.5,3.3,3.45)
viewPlane(orchard,-.41,3.88,4.98,3.27,2.65,PI/2)
viewPlane(garden,-.43,1.55,3.75,3.45,2.69,PI/2)
viewPlane(garden,10.4,1.11,6.59,4.38,3.15,-PI/2)
function drape(x,y,z,w,colour){
 const geo=new T.PlaneGeometry(w,1.18,24,12)
 const m=finish(x<5?clothMap:plaster,.42,1.36,x<5?0xc2e5ff:colour);m.side=T.DoubleSide
 const q=obj(geo,m,x,y,z)
 curtains.push([geo.attributes.position,geo.attributes.position.array.slice(),x,geo])
}
function sash(x,y,z,w,south=false){
 for(let i=0;i<=3;i++)box(ivory,x+w*(i/3-.5),y+1.47,z,i%3?.023:.07,1.13,.08)
 for(let i=0;i<=4;i++)box(ivory,x,y+.91+i*.28,z,w,i===2?.064:.033,.089)
 box(ivory,x,y+.88,z+(south?-.1:.1),w+.09,.06,.49)
 if(south){
  cyl(walnut,x,y+2.13,6.93,.019,w+.35).rotation.z=PI/2
  for(const sign of [-1,1])drape(x+sign*(w/2-.06),y+1.52,6.92,.32,x<5?0x7498ac:0xbd765a)
 }
}
for(let y of [0,U]){
 const wall=(x,z,w,d,h=2.3,b=0,m=cream)=>box(m,x+w/2,y+b+h/2,z+d/2,w,h,d)
 for(const [z,holes] of [[0,[[1.58,2.73],[7.78,8.57]]],[7.05,[[1.5,2.7],[7.3,8.5]]]]){
  if(!y&&!z)holes.splice(0,1,[2.4,3.57])
  if(!z)holes.splice(1,0,[4.52,5.48])
  if(!y&&z)holes.splice(1,0,[4.52,5.48])
  let a=0
  for(const [lo,hi] of holes){
   wall(a,z,lo-a,.45);if(y||z||lo!==4.52)wall(lo,z,hi-lo,.45,.25,2.05)
   if(!z&&lo===4.52){
    if(y)wall(lo,z,.96,.45,2.05-.46,.46)
    else{wall(lo,z,.96,.45,1.85);sash(5,.94,.22,.96)}
   }else if(lo===4.52){
    const doorStart=scene.children.length
    wall(lo,z,hi-lo,.09,2.05,0,green)
    for(let b of [.48,1.47])for(let x of [4.8,5.2])box(sage,x,b,z-.05,.33,.75,.03)
    box(brass,5,.95,z-.08,.28,.078,.025)
    doorPanels.push(...scene.children.slice(doorStart))
   }else{
    wall(lo,z,hi-lo,.45,.9);sash((hi+lo)/2,y,z+.22,hi-lo,!!z)
   }
   a=hi
  }
  wall(a,z,10-a,.45)
 }
 if(!y){
  wall(0,.45,.45,2.63);wall(0,3.98,.45,3.07);wall(0,3.08,.45,.9,.28,2.02)
  wall(0,3.08,.08,.9,1,0,sage);wall(0,3.08,.45,.9,.045,0,oak)
  wall(.015,3.08,.14,.9,.067,1,green);wall(9.55,5.68,.45,1.29,.054,0,oak)
  wall(9.55,.45,.45,5.23);wall(9.55,6.97,.45,.08);wall(9.55,5.68,.45,1.29,.28,2.02)
  for(let i=0;i<=4;i++)wall(9.72,5.68+i*.31,.08,.05,2.02,0,ivory)
  for(let i=0;i<6;i++)wall(9.72,5.68,.08,1.29,.045,i*.39,ivory)
 }else{
  wall(0,.45,.45,3.97);wall(0,5.09,.45,1.96)
  wall(0,4.42,.45,.67,1.04);wall(0,4.42,.45,.67,.28,2.02)
  for(let z of [4.44,4.75,5.06])wall(.21,z,.07,.04,1,1.04,ivory)
  wall(9.55,.45,.45,6.6)
 }
 for(let x of [4,5.9]){
  wall(x,.45,.1,6.6,.12,-.12,oak)
  for(let [a,b] of [[.45,3.15],[3.95,4.15],[4.95,7.05]])wall(x,a,.1,b-a)
  for(let z of [3.15,4.15]){
   wall(x,z,.1,.8,.32,1.98)
   for(let dz of [0,.8])wall(x-.035,z+dz-.027,.17,.054,2.04,0,oak)
   wall(x-.035,z-.05,.17,.9,.072,1.98,oak)
   const left=x===4
   if(y&&z===3.15||!y&&!left&&z===3.15)wall(x+.02,z,.06,.8,1.98,0,sage)
   else{
    let dx=left?x-.4:x+.5,dz=z===3.15?3.93:4.11
    wall(dx-.4,dz,.8,.044,1.97,0,sage)
    for(let b of [.13,1.06])wall(dx-.32,dz-.012,.64,.069,.78,b,0x869780)
    blob(brass,dx+(left?-.29:.29),.96+y,dz+(z===3.15?-.07:.1),.041)
   }
  }
 }
 for(let x of [.45,6]){
  wall(x,4,3.55,.1)
  for(let z of [.45,4.1]){
   const h=z===.45?3.55:2.95
   wall(x,z,3.55,h,.12,-.12,!y&&z===.45?finish(tiles,1.65,1.65):rug)
   wall(x,z,3.55,h,.1,2.3)
   for(let edge of [z,z+h-.026])wall(x,edge,3.55,.026,.108,0,walnut)
   for(let side of [x,x+3.52])wall(side,z,.03,z===.45?2.66:2.93,.1,0,walnut)
   if(z===4.1){
    wall(x,4.1,3.55,.009,2.29,0,roses)
    wall(x,5.04,3.55,.14,.145,2.157,walnut)
   }
  }
 }
 wall(.45,5.2,.43,1.14,2.3,0,stone);wall(9.18,4.51,.37,1.12,2.3,0,stone)
 wall(4.1,y?3.02:.45,1.8,y?4.03:6.6,.12,-.12,y?rug:mat(0xffffff,tiles))
 wall(4.1,y?.45:3.02,1.8,y?6.6:4.03,.1,2.3)
}
// Close the masonry reveal across the floor band except for the stair sash.
for(const x of [2.26,7.74])box(cream,x,2.41,.225,4.52,.22,.45)
box(cream,5,2.41,7.275,10,.22,.45)
for(const x of [.225,9.775])box(cream,x,2.41,3.75,.45,.22,6.6)
for(const x of [4.05,5.95])box(cream,x,2.41,1.74,.1,.22,2.58)
// Stairs share a real opening in the upper floor.
for(let i=0;i<6;i++)for(let back of [false,true]){
 let x=back?5.45:4.55,z=back?1.48+i*.28:2.88-i*.28,h=.18*(i+(back?8:1))
 box(oak,x,h/2,z,.9,h,.28)
 box(red,x,h-.086,z,.63,.19,.285)
 cyl(walnut,5,h+.4,z,.026,.85)
}
box(oak,5,.63,.895,1.8,1.26,.89)
box(red,5,1.267,.895,1.53,.02,.65)
box(walnut,4.55,U+.794,3.01,.9,.072,.08)
for(let x=4.14;x<5.01;x+=.12)cyl(oak,x,U+.39,3.01,.023,.77)
box(ivory,5,2.41,.22,.96,.035,.09)
print(5,1.58,.49,.51,.387)
function desk(x,y,z,w,d,h=.74){
 soft(oak,x,y+h-.035,z,w,.07,d,.024)
 for(let a of [-1,1])for(let b of [-1,1])box(walnut,x+a*(w/2-.065),y+h/2-.03,z+b*(d/2-.06),.064,h-.06,.064)
 shade(x,z,w*1.26,d*1.38,y+.006)
}
function cupboard(x,y,z,dir){
 soft(oak,x,y+.91,z,.54,1.82,1.24)
 for(let s of [-1,1]){
  soft(walnut,x+dir*.28,y+.91,z+s*.3,.045,1.74,.59)
  soft(oak,x+dir*.307,y+.91,z+s*.3,.025,1.54,.48)
  blob(brass,x+dir*.35,y+.88,z+s*.064,.029)
 }
}
function bed(x,y,z,w,c,flip=1){
 soft(walnut,x,y+.29,z,w,.18,1.89)
 soft(ivory,x,y+.435,z,w,.17,1.87)
 soft(oak,x,y+.405,z+flip*.92,w,.81,.06,.03)
 soft(c,x,y+.522,z-flip*.218,w+.04,.19,1.439,.09)
 soft(ivory,x,y+.598,z+flip*.686,w*.79,.161,.352,.08)
 soft(ivory,x,y+.611,z+flip*.392,w,.047,.195)
 for(let s of [-1,1])for(let a of [-1,1])box(walnut,x+s*(w/2-.065),y+.12,z+a*.85,.083,.24,.09)
 shade(x,z,w*1.56,2.52,y+.01)
}
const stripe=finish(clothMap,1,1),quilt=finish(paper,1,1)
bed(1.38,U,6.1,.9,quilt)
cupboard(3.68,U,6.19,-1)
desk(2.51,U,6.745,1.1,.54)
desk(2.5,U,6.245,.394,.39,.435)
soft(oak,2.5,U+.62,6.05,.39,.54,.04)
const diary=soft(blue,2.47,U+.767,6.7,.28,.051,.208,.009)
soft(ivory,2.47,U+.794,6.7,.167,.003,.065)
for(let i=0;i<4;i++)box([red,walnut,blue,green][i],2.9+.03*i,U+.851,6.81,.028,.22,.145)
cyl(blue,2.11,U+.811,6.8,.029,.146)
cyl(gold,2.11,U+.982,6.8,.112,.135,.064)
print(1.97,U+1.45,4.16,.83,.67)
for(let y of [U,U+1.01])bed(8.65,y,5.11,.9,stripe,-1)
for(let x of [8.21,9.09])for(let z of [4.21,6])box(oak,x,U+.91,z,.063,1.82,.064)
box(oak,8.21,U+1.766,4.737,.052,.108,1.054)
for(let z of [5.28,5.94])box(oak,8.147,U+.83,z,.052,1.66,.05)
for(let i=0;i<7;i++)box(oak,8.14,U+.19+i*.228,5.61,.051,.05,.69)
cupboard(6.32,U,6.37,1)
desk(7.89,U,6.77,1.05,.54)
soft(iron,7.87,U+.889,6.76,.64,.3,.203,.029)
for(let x of [7.67,8.07])disk(0x565659,x,U+.89,6.64,.092,.04)
box(0x8d908d,7.87,U+.87,6.65,.147,.12,.014)
box(oak,7.27,U+1.43,4.16,1.06,.69,.059)
box(mat(0xffffff,boats),7.27,U+1.43,4.199,.977,.609,.024)
soft(oak,5,U+.252,6.79,1.38,.504,.4)
soft(walnut,5,U+.517,6.79,1.416,.06,.425)
box(walnut,5,U+1.354,6.998,.842,.66,.051)
box(ivory,5,U+1.354,6.959,.77,.588,.029)
box(mat(0xffffff,seascape),5,U+1.354,6.938,.71,.525,.022)
bed(2.02,U,1.5,1.37,quilt,-1)
soft(ivory,6.97,U+.28,.93,1.68,.56,.72)
soft(blue,6.97,U+.56,.93,1.51,.03,.55)
soft(ivory,6.4,.446,.776,.62,.89,.6)
disk(iron,6.4,.47,1.093,.21,.038)

// A low row of wooden pegs for Tom's satchel and a home-made pennant.
soft(oak,7.328,U+1.07,4.157,.883,.065,.075)
for(let i=0;i<4;i++)blob(brass,7.01+i*.21,U+1.067,4.212,.026)
obj(new T.TorusGeometry(.089,.014,6,20,PI),walnut,7.01,U+.999,4.232)
soft(0xa55e32,7.015,U+.85,4.247,.328,.254,.126,.034)
soft(walnut,7.015,U+.924,4.31,.313,.102,.042,.021)
blob(brass,7.012,U+.896,4.343,.019)
const pennant=obj(new T.ConeGeometry(.088,.265,3),red,7.631,U+.92,4.232)
pennant.rotation.z=PI
// The sofa and chairs are upholstered pieces with independent seat cushions.
function seat(x,z,w,angle,c){
 const root=new T.Group();scene.add(root);root.position.set(x,0,z);root.rotation.y=angle
 const pad=(x,y,z,a,b,d,m=c)=>soft(m,x,y,z,a,b,d,.09,root)
 pad(0,.22,0,w,.246,.76)
 for(let side of [-1,1]){
  pad(side*(w/2-.08),.42,0,.165,.46,.787)
  for(let j of [-1,1])pad(side*(w/2-.106),.068,.31*j,.09,.12,.09,walnut)
 }
 let count=w>1?3:1,unit=(w-.298)/count
 for(let i=0;i<count;i++){
  const dx=unit*(i-(count-1)/2)
  pad(dx,.386,-.077,unit,.178,.615)
  pad(dx,.574,.252,unit,.562,.211).rotation.x=.13
 }
 pad(w/2-.285,.63,.025,.29,.316,.135,quilt).rotation.z=.19
 shade(x,z,w*1.38,1.23)
}
const moss=finish(plaster,1,1,0x789581),rust=finish(plaster,1,1,0xbe6850)
seat(7.635,6.54,1.93,0,moss)
seat(6.47,5.46,.788,-PI/2,rust)
seat(1.49,4.94,.782,-PI/2,rust)
seat(3.39,6.27,.8,PI/2,moss)
desk(7.98,0,5.395,.62,.43,.428)
desk(7.98,0,5.4,.45,.29,.337)
desk(6.39,0,6.69,.42,.42,.56)
cyl(walnut,6.39,.79,6.69,.062,.46)
cyl(gold,6.39,1.055,6.69,.194,.22,.113)
for(let [x,z,s] of [[.88,5.77,1],[9.18,5.07,-1]]){
 box(iron,x+.02*s,.388,z,.053,.776,.74)
 box(stone,x+.116*s,.038,z,.31,.076,1.06)
 soft(walnut,x+.025*s,.995,z,.25,.106,1.21)
 for(let i of [-1,1])box(ivory,x+.061*s,.46,z+i*.429,.119,.92,.12)
 box(ivory,x+.058*s,.855,z,.117,.171,.82)
 vase(x+.041*s,1.046,z+.32,.443)
}
desk(2.195,0,5.82,.92,.6,.5)
box(mat(0xffffff,seascape),2.18,.51,5.82,.465,.012,.341)
for(let i=0;i<8;i++)box(i%2?blue:sage,2.48+rnd()*.08,.52,5.65+rnd()*.34,.04,.022,.05).rotation.y=i
function books(x,z,w,rows){
 for(let i=0;i<rows;i++){
  soft(oak,x,.165+i*.329,z,w,.05,.29)
  let edge=x-w/2+.03
   while(edge<x+w/2-.094){
    let width=.031+rnd()*.047,h=.168+rnd()*.106,b=.193+i*.329,centre=edge+width/2
    box([0x865036,0x304e60,0x6d7449,0x803438,0xb99863,0x454448][Math.floor(rnd()*6)],centre,b+h/2,z,width,h,.197)
    if(rnd()>.45)box(0xd0b88b,centre,b+h-.043,z+.101,width*.84,.014,.004)
    edge+=width+.002
   }
 }
 for(let s of [-1,1])box(walnut,x+s*w/2,.164*rows,z,.047,.332*rows,.28)
}
books(1.66,4.267,1.72,4)
books(8.93,4.266,.838,2)
// A load-bearing stand with an open shelf, cupboard and a separate video deck.
desk(7.68,0,4.395,1.04,.51,.45)
box(walnut,7.68,.08,4.4,1.016,.15,.48)
for(let x of [7.19,7.86,8.16])box(oak,x,.237,4.39,.049,.39,.49)
soft(iron,7.52,.229,4.397,.535,.137,.445)
box(0x93c496,7.69,.236,4.625,.082,.027,.012)
box(0x13151d,7.454,.247,4.625,.287,.019,.014)
soft(oak,8.011,.258,4.632,.275,.305,.036)
blob(brass,7.93,.283,4.666,.021)
soft(0x33363d,7.68,.725,4.39,.732,.55,.452,.044)
const screen=texture(128,()=>{}),crt=new T.MeshBasicMaterial({map:screen})
const display=soft(crt,7.65,.734,4.622,.579,.435,.042,.014)
for(let j=0;j<7;j++)box(iron,7.986,.619+j*.021,4.618,.065,.011,.011)
disk(0x929193,7.99,.838,4.618,.025,.018)
print(7.68,1.59,4.145,.874,.652)
disk(walnut,8.886,1.63,4.16,.182,.069)
obj(new T.CircleGeometry(.159,32),mat(0xffffff,face),8.886,1.63,4.201)
soft(iron,6.74,.677,6.44,.073,.034,.178)
// Front passage and the cupboard beneath the returning flight.
box(cream,5.45,1.16,3.029,.90,2.32,.072)
soft(sage,5.45,1.008,3.092,.742,2.016,.06,.018)
for(let y of [.53,1.48])soft(green,5.45,y,3.134,.594,.812,.034,.015)
blob(brass,5.73,1.011,3.17,.042)
// Front passage.
desk(5.68,0,6.34,.3,.877,.738)
box(0xf6efe2,5.68,.75,6.13,.21,.024,.12)
soft(0x6c342a,5.682,.809,6.32,.24,.123,.22)
soft(red,5.68,.891,6.318,.111,.07,.307)
box(oak,4.134,1.55,5.57,.083,.16,.933)
for(let i=0;i<3;i++){
 const z=5.26+i*.295
 blob(brass,4.208,1.55,z,.04)
 const coat=finish(plaster,1,1,[blue,0xd99a2f,red][i])
 const length=[.813,.608,.727][i]
 soft(coat,4.21,1.47-length/2,z,.185,length,.238)
 blob(coat,4.215,1.445,z,.126,.139,.119)
 for(const side of [-1,1])soft(coat,4.317,1.189,z+side*.089,.101,.488,.093).rotation.z=.18
 for(let j=0;j<3;j++)blob(brass,4.304,1.29-j*.118,z,.012)
}
box(mat(0x956740,carpet),5,.01,6.68,.828,.017,.548)
// Kitchen. Retain the original animated rig but fit the furniture to plan 03.
const tableRoot=rig.children[0].children[0]
rig.scale.setScalar(2.2)
rig.position.set(2.08,2.2+.398,2.02+1.595*2.2)
for(const q of tableRoot.children){
 q.position.z*=.718
 if(q.isGroup && q.position.length()===0){
  // Shift the separate toast and plate layers together without squashing cups.
  for(const prop of q.children){
   prop.position.z*=.718
   if(prop.isGroup && prop.position.length()===0){
    for(const item of prop.children)item.position.z*=.718
   }
  }
 }
 if(q.isMesh)q.scale.z*=.718
}
for(let x of [1.737,2.423])for(let z of [2.07,2.98])box(walnut,x,.278,z,.056,.556,.056)
// family() updates the five seated roots each tick. Static chairs were fitted above.
const jar=tableRoot.children.find(q=>q.children.some(m=>m.material?.color.getHex()===0xa71e32))
const seated=tableRoot.children.filter(q=>q.isGroup&&q.children.some(child=>child.isGroup)&&(Math.abs(q.position.x)>1||q.position.z<0))
function fitActors(){
 for(const q of seated)q.position.z*=.718
 jar.position.z*=.718
}
marks.forEach(([parent,x,y,z,w,d])=>contact(parent,x,y,z*.718,w,d))
shade(2.08,2.62,2.15,2.4)
for(const [x,z] of [[2.08,1.91],[1.5,2.24],[1.5,2.8],[2.66,2.24],[2.66,2.8]]){
 for(let s of [-1,1])for(let b of [-1,1])box(walnut,x+.098*s,.24,z+.088*b,.028,.48,.028)
 shade(x,z,.57,.56)
}
soft(sage,2.225,.426,.748,3.55,.849,.59)
soft(oak,2.225,.874,.756,3.55,.068,.621)
soft(ivory,.782,.484,.763,.622,.956,.623)
soft(iron,.572,.732,1.091,.041,.229,.039)
for(let x of [2.316,2.975,3.519])soft(sage,x,.452,1.051,.53,.745,.052)
box(iron,1.652,.474,1.071,.817,.857,.097)
soft(0x403f43,1.652,.413,1.129,.693,.526,.04)
soft(0x221e21,1.652,.392,1.152,.577,.35,.022)
for(let i=0;i<4;i++)disk(ivory,1.39+i*.17,.807,1.129,.048,.058)
cyl(brass,1.65,.663,1.187,.023,.66).rotation.z=PI/2
box(iron,1.652,.93,.756,.823,.053,.635)
for(let x of [1.461,1.867])for(let z of [.62,.9])cyl(0x514d4a,x,.961,z,.129,.018)
const first=scene.children.length
kettle(0,0,0)
const kettleGroup=new T.Group()
for(let q of scene.children.slice(first))kettleGroup.add(q)
scene.add(kettleGroup);kettleGroup.scale.setScalar(.43);kettleGroup.position.set(1.467,.971,.772)
box(mat(0xffffff,splash),1.677,1.282,.473,1.222,.734,.024)
soft(ivory,2.986,.824,.825,.9,.243,.574)
soft(0x908e83,2.986,.951,.812,.76,.015,.421)
obj(new T.TorusGeometry(.106,.018,8,14,PI),brass,2.93,1.112,.598)
cyl(brass,2.824,1.016,.598,.018,.219)
soft(oak,3.747,.45,1.905,.481,.9,1.68)
for(let z of [1.49,2.318])soft(sage,3.498,.45,z,.045,.777,.77)
for(let h of [.915,1.33,1.724])soft(oak,3.76,h,1.919,.501,.043,1.69)
for(let z of [1.134,2.701])box(sage,3.862,1.423,z,.224,1.05,.055)
for(let j=0;j<4;j++)cyl(mat(0xffffff,cornish),3.705,1.44,1.322+j*.244,.082,.172,.096)
vase(3.686,.936,2.452,.39)
for(let x of [.62,.8]){cyl(green,x,.163,2.943,.076,.31);blob(green,x,.06,2.875,.081,.07,.13)}
// Soft furnishings and small signs of the family's day.
function floorRug(x,y,z,w,d,tint=0xffffff){
 const q=obj(new T.PlaneGeometry(w,d),mat(tint,kilim),x,y+.004,z)
 q.rotation.x=-PI/2;q.castShadow=false
}
floorRug(7.824,0,5.57,1.93,1.27,0xd1c9c3)
box(finish(clothMap,1,1,0x8d957e),2.167,.003,5.745,1.67,.008,1.13)
box(finish(plaster,1,1,0x933c2e),5,U+.003,4.918,.82,.009,3.79)
for(let x of [4.646,5.354])box(gold,x,U+.009,4.918,.021,.002,3.79)
for(let i=0;i<2;i++){
 const x=5.31+i*.208
 soft(0x394942,x,.162,6.124,.154,.316,.173)
 blob(0x413e36,x,.321,6.124,.067,.012,.078)
 blob(0x394942,x,.063,6.024,.082,.073,.151)
}
floorRug(2.189,U,5.377,1.395,.821,0xcab6aa)
function skirting(x,y,z,w){
 box(oak,x,y+.118,z,w,.032,.038)
 box(walnut,x,y+.019,z,w,.037,.049)
}
for(let y of [0,U]){
 for(let x of [2.225,7.775]){
  skirting(x,y,7.021,3.55)
  box(ivory,x,y+2.189,7.01,3.55,.072,.087)
  box(ivory,x,y+2.19,4.149,3.55,.079,.09)
 }
}
for(let [x,z,s] of [[.88,5.77,1],[9.18,5.07,-1]]){
 for(let j=0;j<4;j++)box(0x4b4841,x+.07*s,.145+j*.046,z,.072,.022,.565)
 for(let j of [-1,1]){
  box(brass,x+.105*s,.229,z+j*.285,.03,.344,.035)
  blob(brass,x+.105*s,.399,z+j*.285,.031)
  box(mat(0xffffff,splash),x+.126*s,.46,z+j*.423,.019,.652,.089)
 }
 if(s<0)continue
 box(walnut,x+.045*s,1.463,z,.068,.608,.77)
 box(mat(0xffffff,boats),x+.084*s,1.463,z,.017,.507,.663)
}
function book(x,y,z,w,d,c,angle=0){
 const g=new T.Group();scene.add(g);g.position.set(x,y,z);g.rotation.y=angle
 soft(c,0,.017,0,w,.035,d,.006,g)
 box(ivory,0,.017,0,w+.001,.022,d-.009,g)
 return g
}
book(7.99,.433,5.386,.244,.29,blue,.21)
book(8.01,.469,5.38,.202,.255,red,.1)
book(5.33,U+.554,6.79,.24,.207,red)
book(5.32,U+.589,6.79,.21,.18,green,.15)
// Pencil tin and a favourite bear.
function bear(x,y,z,scale){
 const a=scene.children.length
 const fur=mat(0xcd8748,plaster)
 blob(fur,0,.14,0,.126,.159,.114)
 blob(fur,0,.33,0,.154,.137,.13)
 for(let i of [-1,1]){
  blob(fur,.113*i,.432,0,.059)
  blob(iron,.051*i,.352,-.125,.015)
  blob(fur,.137*i,.169,-.04,.051,.092,.056)
  blob(fur,.097*i,.064,-.106,.071,.065,.099)
 }
 blob(ivory,0,.292,-.113,.065,.046,.039)
 blob(iron,0,.308,-.151,.019)
 cyl(red,0,.218,0,.103,.04)
 const group=new T.Group()
 for(const q of scene.children.slice(a))group.add(q)
 group.scale.setScalar(scale);group.position.set(x,y,z);group.rotation.y=-.49;scene.add(group)
}
bear(1.078,U+.593,6.503,.763)
bear(8.777,U+.61,5.794,.656)
for(let i=0;i<3;i++)cyl([blue,red,green][i],2.826+.018*i,U+.832,6.72,.007,.173).rotation.z=i*.118
cyl(brass,2.838,U+.787,6.719,.047,.102)
box(ivory,1.321,U+1.395,6.996,.236,.163,.008)
box(mat(0xffffff,boats),1.321,U+1.395,6.984,.214,.139,.008)
for(let j=0;j<4;j++){
 soft([red,blue,walnut,ivory][j],7.477,U+.774+j*.062,6.79,.114,.056,.087,.007)
 box(ivory,7.477,U+.774+j*.062,6.744,.073,.026,.009)
}
soft(blue,8.619,U+1.67,5.885,.461,.259,.145,.06).rotation.z=.11
// Simple worktop brackets, crockery and towel.
for(let x of [1.214,2.158])box(walnut,x,1.794,.533,.074,.223,.168)
soft(oak,1.595,1.918,.586,1.454,.075,.286)
for(let i=0;i<3;i++){
 const x=1.204+i*.215
 cyl(mat(0xffffff,cornish),x,2.058,.598,.086,.2)
 cyl(oak,x,2.167,.598,.091,.032)
 blob(walnut,x,2.196,.598,.026)
}
for(let j=0;j<3;j++){
 const z=1.396+j*.294
 cyl(ivory,3.701,1.83,z,.071,.164,.087)
 obj(new T.TorusGeometry(.038,.011,6,12),ivory,3.619,1.831,z)
}
soft(stripe,1.964,.475,1.196,.166,.395,.036,.016)
soft(walnut,3.8,1.938,1.92,.365,.04,1.714)
for(let i=0;i<3;i++)blob(brass,2.356+i*.545,.736,1.104,.026)
for(let [x,z,w,d,y] of [[7.68,4.48,1.55,.94,0],[8.883,4.324,1.35,.74,0],[3.73,1.965,1.18,2.733,0],[1.38,6.1,1.659,2.814,U],[2.51,6.694,1.617,.935,U],[8.65,5.244,1.702,2.729,U],[7.72,6.551,2.74,1.726,0],[6.277,5.43,1.5,1.29,0]])shade(x,z,w,d,y+.011,.89)
const news=texture(256,p=>{
 p.fillStyle='#dfdcc5';p.fillRect(0,0,256,256)
 p.fillStyle='#383437';p.font='bold 26px Georgia';p.fillText('The Cornish Post',9,30,236)
 p.fillRect(9,36,238,3)
 p.font='bold 14px Georgia';p.fillText('REGATTA WEEK',10,55)
 p.drawImage(boats.image,10,62,150,82)
 for(let i=0;i<3;i++)for(let j=0;j<37;j++){
  if(i<2&&j<18)continue
  p.fillStyle='#665c51';p.fillRect(10+80*i,47+j*5.5,55+rnd()*20,2)
 }

})
const paperPile=new T.Group();scene.add(paperPile)
paperPile.position.set(1.953,.745,3.094);paperPile.scale.setScalar(.308);paperPile.rotation.y=-.19
box(0xbab197,0,-.008,0,.92,.018,.86,paperPile)
box(mat(0xffffff,news),0,.006,0,.92,.011,.86,paperPile)
contact(paperPile,.02,-.016,.02,1.49,1.35)

bake()
scene.traverse(q=>{if(q.geometry===cube&&q.userData.radius)q.geometry=round(q)})

const sky=new T.HemisphereLight(0xe3efff,0xe6c69c,1.68);scene.add(sky)
const key=new T.PointLight(0xfff0c6,5,5,1.6),warm=new T.PointLight(0xffc281,3,5,1.65)
scene.add(key,warm)
const sunlight=new T.DirectionalLight(0xffeac2,2.33)
sunlight.castShadow=true
sunlight.shadow.mapSize.set(1536,1536)
Object.assign(sunlight.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:20})
sunlight.shadow.normalBias=.006;sunlight.shadow.bias=-.00019;sunlight.shadow.radius=3
scene.add(sunlight,sunlight.target)
const gardenSet=await grounds({scene,box,cyl,blob,obj,mat,finish,texture,plaster,woodgrain,carpet,cream,oak,walnut,green,sage,iron,ivory,brass,rnd,shade})
const rooms={
 ...(surface?{U:['Village green','',[100,3.99,9.7,100,1.72,0,53]],
 V:['Willow Stores','',[100,3.02,5.41,100,.68,.25,55]],
 Y:['Quay steps','',[100,3.92,7.28,100,1.65,-2,54]]}:{}),
 I:['Front garden','HEJKLM',[12.12,2.55,18.85,5.29,3.18,6.37,49],[14.74,8.69,18.22,5.61,2.18,7.64,54]],
 H:['Doorstep','FI',[5.47,1.04,11.263,5,1.254,7.6,55],[4.89,1.24,7.735,6.06,1.2,13.66,58]],
 J:['Apple swing','I',[19.37,.86,21.59,17.78,1.308,17.93,55],[19.193,1.09,17.94,6,2.01,6.6,51]],
 K:['Workshop','I',[17.66,1.543,8.67,22.005,1.306,1.191,51],[22.386,1.48,3.321,9.45,1.648,9.248,65]],
 L:['Side yard','DI',[-1.716,1.51,1.29,-.85,1.1,5.157,62],[-2.109,1.26,9.55,-.502,1.55,4.96,61]],
 M:['Drive','I',[24.71,1.47,16.289,25.185,1.065,23.68,49],[24.54,1.636,23.11,11.377,1.68,9.001,57]],
 A:['Mia’s room','B',[3.75,2.09,4.36,1.91,.76,6.06,61],[1.07,1.26,6.82,3.3,1.02,4.81,66],[2.12,6.56,2.28,5.3]],
 B:['Landing','ACF',[4.58,1.57,3.14,5.19,.92,5.38,69],[5,1.62,6.85,5,.87,3.11,57],[5,3.1,5,4.7]],
 C:['Tom & Lucy','B',[6.23,1.82,4.48,8.07,.96,5.73,67],[6.87,1.32,6.92,8.57,.98,4.67,61],[7.75,6.59,7.73,5.52]],
 D:['Kitchen','FL',[2.085,1.586,3.938,2.076,.918,2.18,69],[3.86,1.56,3.68,1.51,.975,1.94,66],[2.825,1.055,2.08,2.65]],
 E:['Sitting room','FI',[7.53,1.28,6.91,7.73,.94,4.53,64],[8.99,1.579,4.32,7.494,.827,6.189,69],[8.19,6.38,7.73,5.35]],
 F:['Hall','GEDBH',[5,1.39,6.95,5,1.11,3.43,62],[5.15,1.52,3.23,4.88,.957,6.4,59],[4.87,3.62,5,5.24]],
 G:['Snug','F',[3.76,1.6,4.32,1.67,.874,5.83,63],[1.01,1.12,6.86,2.044,1,4.29,63],[2.24,6.65,2.225,5.52]]
}
const bulbs=[]
for(const [id,room] of Object.entries(rooms)){
 if(!room[4])continue
 const [,,x,z]=room[4],y='ABC'.includes(id)?U:0,h=y+(id==='D'?1.748:2.02)
 cyl(iron,x,(y+2.3+h)/2,z,.008,y+2.3-h)
 cyl(id==='D'?gold:id==='F'?green:id==='A'?blue:ivory,x,h,z,.195,.138,.07)
 const bulb=new T.MeshBasicMaterial({color:0xffefd4})
 bulbs.push(bulb);blob(bulb,x,h-.072,z,.057)
}
let view='A',angle=0,offset=0,lift=0,zoom=0,drag=null,on=true,open=false
const leaf=new T.Group();scene.add(leaf);leaf.position.set(2.47,U+.80,6.7)
soft(ivory,0,0,0,.289,.012,.212,.005,leaf)
for(let j=0;j<6;j++)box(blue,.065,.006,-.06+j*.02,.09,.002,.003,leaf)
soft(0xe3bd4d,-.068,.006,.009,.064,.003,.068,.002,leaf)
const clamp=T.MathUtils.clamp
function lighting(){
 const outside=!rooms[view][4]
 gardenSet.light(view,night)
 for(const card of [...cards,...doorPanels])card.visible=!outside
 let [x,z,u,v]=rooms[view][4]||[5,8,5,6],y='ABC'.includes(view)?U:0
 key.position.set(x,y+1.57,z);warm.position.set(u,y+(view==='D'?1.53:1.79),v)
 sunlight.position.set(7.78,8.1,13.75);sunlight.target.position.set(5,2,3.75)
 sunlight.intensity=night?0:2.65
 sky.intensity=night?.47:1.26;key.intensity=night?.36:4.69;warm.intensity=night?5.46:1.96
 sky.color.set(night?0x99b0e9:0xe5efff)
 scene.background.set(night?0x182845:0x9fdfff)
 for(let [m,c] of outdoor)m.color.copy(c).multiplyScalar(night?.048:1)
 const half=outside?18:6
 Object.assign(sunlight.shadow.camera,{left:-half,right:half,top:half,bottom:-half,far:outside?72:20})
 sunlight.shadow.camera.updateProjectionMatrix()
 if(outside){
  sunlight.position.set(33,29,42);sunlight.target.position.set(10,1,10)
  sunlight.intensity=night?.36:2.36;sky.intensity=night?.63:1.93
  sky.color.set(night?0x8099dd:0xf3f9ff)
  key.intensity=0;warm.intensity=night?4:1
  if(view==='K'){key.position.set(22.36,1.96,1.68);key.intensity=night?3.47:4.3}
 }
 if('UVY'.includes(view)){
  sunlight.position.set(109,15,9);sunlight.target.position.set(100,0,0)
  warm.position.set(100,2.1,-.4);warm.intensity=view==='V'?6:night?4:0
 }
 for(let m of bulbs)m.color.set(night?0xffcf6d:0xffefd4)
}
// In the game the original adventure owns time, input, dialogue and save data.

function playable(){
 const town=village({scene,box,obj,texture,finish,plaster,woodgrain})
 const rise=z=>view==='Y'?.16*Math.round((z+3.2)/.8):0
 const {child}=makeCast(scene),mia=child(false),lucy=child(false,2),tom=child(true,1),clerk=child(false,3)
 for(const g of [mia,lucy,tom,clerk]){
  g.net.visible=false;g.root.traverse(q=>{if(q.isMesh&&q!==g.shade)q.castShadow=true})
 }
 const ballMesh=blob(ivory,8.55,-.036,11.49,.181)
 for(let j=0;j<6;j++){
  const patch=blob(iron,0,0,0,.38)
  ballMesh.add(patch);patch.position.set(.722*cos(j*PI/3),.256*sin(j),.722*sin(j*PI/3))
 }
 soft(blue,8.02,U+.793,6.66,.162,.109,.116)
 soft(iron,2.729,U+.764,6.644,.144,.035,.108,.007)
 book(1.963,.521,5.956,.236,.191,blue,.11)
 box(mat(0xffffff,boats),2.526,.522,5.724,.182,.01,.122)
 const keepsake=new T.Group()
 scene.add(keepsake);keepsake.position.set(2.336,U+.924,6.986)
 box(ivory,0,.018,0,.213,.047,.068,keepsake)
 box(walnut,0,.119,0,.009,.2,.012,keepsake)
 obj(new T.ConeGeometry(.067,.152,3),red,-.01,.132,0,keepsake)
 const footballHome=new T.Vector3(8.55,-.035,11.49)
 const ray=new T.Raycaster(),pt=new T.Vector3()
 const marker=new T.Mesh(new T.RingGeometry(.078,.11,32),new T.MeshBasicMaterial({color:0xffef98,transparent:true,opacity:.93,depthWrite:false}))
 marker.rotation.x=-PI/2;marker.raycast=()=>{};scene.add(marker)
 const floorY=()=>('UVY'.includes(view)?0:'ABC'.includes(view)?U:rooms[view][4]?0:view==='K'?-.115:-.22)
 let prior='',roomId
 function place(g,x,y,z,scale,turn,walking,sitting,t){
  g.root.visible=true;g.root.scale.setScalar(scale)
  g.root.position.set(x,y-(sitting?.56*scale:0),z)
  g.root.rotation.y=turn;g.shade.visible=!sitting
  const stride=walking?sin(t*13):0
  g.body.position.y=.005*sin(t*3)+.051*Math.abs(stride)
  g.head.rotation.y=.112*sin(t*1.57)
  g.head.rotation.x=.052*sin(t*2.25)
  for(let i=0;i<2;i++){
   g.eyes[i].scale.y=sin(t*2.23)>.995?.006:.06
   g.legs[i].rotation.x=sitting?-1.38+.112*sin(t*3+i):(i?1:-1)*stride*.65
   g.arms[i].rotation.x=sitting?-.52:(i?-1:1)*stride*.56
   g.arms[i].rotation.z=(i?1:-1)*.18
  }
 }
 function tvShow(n,t){
  if(n===3)return broadcast(t)
  const p=screen.image.getContext('2d')
  p.fillStyle=n===1?'#568bb7':'#438658';p.fillRect(0,0,128,128)
  p.fillStyle='white';p.font='bold 15px Georgia';p.fillText(n===1?'Cornwall':'City  1 – 0',15,23)
  if(n===1){
   p.fillStyle='#ffdf61';p.beginPath();p.arc(76+sin(t)*5,63,24,0,PI*2);p.fill()
   p.fillStyle='white';p.fillText('Sunny spells',14,110)
  }else{
   p.strokeStyle='#ffffff';p.strokeRect(7,32,114,89);p.fillRect(63,32,2,89)
   for(let i=0;i<8;i++){p.fillStyle=i%2?'#fb6654':'#273c86';p.fillRect(17+i*13,70+22*sin(t+i),7,13)}
   p.fillStyle='white';p.fillRect(59+33*sin(t*2),85+15*cos(t),6,6)
  }
  screen.needsUpdate=true
 }
 function render(s){
  const {t,r,x,z,moving,meal,onto,jump,dx,dy}=s
  const next=s.view;roomId=r
  if(next!==prior||night!==s.evening){

   view=prior=next;night=s.evening;lighting()
  }
  const base=floorY()
  town(view,t,s.pump)
  gardenSet.tick(t,s)
  keepsake.visible=s.carved&&view==='A'
  ballMesh.visible=view==='I'
  ballMesh.position.copy(footballHome)
  const kick=clamp(t-s.ball,0,2.6)/2.6
  ballMesh.position.y+=Math.abs(sin(kick*3*PI))*(1-kick)*1.48
  ballMesh.position.x+=sin(kick*PI)*2.63;ballMesh.rotation.z=kick*16
  if(view==='D'){
   animate({r:5,meal,cleared:s.cleared,tea:s.tea,jam:s.jam,speaker:s.speaker,familyHome:s.familyHome},t,kid)
   fitActors()
  }
  rig.visible=view==='D'
  if(view==='E'&&s.tv)tvShow(s.tv,t)
  crt.color.set(s.tv?0xffffff:0x14181c)
  leaf.visible=s.reading;diary.visible=!s.reading
  breezeAt=s.breeze?t:breezeAt
  curtainsAt(breezeAt)
  const yaw=s.heading
  marker.visible=!!s.goal
  if(s.goal){
   marker.position.set(s.goal[0],base+rise(s.goal[1])+.026,s.goal[1])
   marker.scale.setScalar((view==='I'?2:1)*(1+.1*sin(t*7)))
  }
  place(mia,x,base+rise(z)+.009,z,.501,yaw,moving,false,t)
  mia.root.visible=!meal
  if(onto){
   mia.root.position.lerp(new T.Vector3(1.41,U+.622,5.741),onto)
   mia.root.position.y+=jump*.426;mia.root.rotation.y=-.31
   mia.arms[0].rotation.z=-.18-1.9*jump;mia.arms[1].rotation.z=.18+1.9*jump
   mia.shade.visible=false
  }
  clerk.root.visible=view==='V'
  if(clerk.root.visible){
   place(clerk,100.46,.21,-1.67,.95,Math.atan2(x-100.46,z+1.67)*.54,false,false,t)
   clerk.head.scale.setScalar(.82)
   clerk.arms[0].rotation.x=-.78+.15*sin(t*3)
  }
  lucy.root.visible=tom.root.visible=false
  if(view==='H'){
   place(mia,5.22,.016,8.112,.444,0,false,true,t)
   if(s.ate)place(lucy,4.649,.016,8.112,.397,.28,false,true,t+.45)
  }
  if(view==='J'){
   const rope=gardenSet.rope
   const p=rope.localToWorld(pt.set(0,-2.65,.07))
   place(mia,p.x,p.y,p.z,.497,0,false,true,t)
   mia.body.rotation.x=rope.rotation.x
   for(let i=0;i<2;i++){mia.arms[i].rotation.x=-2.14;mia.arms[i].rotation.z=i?.84:-.84}
  }else mia.body.rotation.x=0
  if(view==='K'&&!s.familyHome&&!s.ate)place(tom,23.49,-.112,.739,.505,-1.17,false,false,t)
  if(view==='E'&&!s.familyHome&&!s.ate)place(lucy,7.279,.469,6.372,.427,PI,false,true,t)
  // Wide walk cameras cut to intimate views for seating and the workshop.
  const fixed={
   A:[3.89,2.228,4.205,2.176,.697,5.913,74],
   B:[4.983,2.229,3.091,5,.44,5.191,78],
   C:[6.149,2.201,4.243,7.714,.621,5.581,77],
   D:[3.935,2.257,3.876,1.969,.716,2.207,78],
   E:[8.961,2.191,6.94,7.722,.686,5.239,78],
   F:[5,1.97,6.976,5,.793,4.26,66],
   G:[3.89,2.21,4.208,2.19,.578,5.698,76],
   I:[14.74,8.69,18.22,6.81,1.65,8.38,57],
   M:[24.35,2.45,13.99,24.75,.389,21.11,52],
   K:[22.296,1.816,2.862,22.368,.757,.184,66],
   L:[-2.231,2.382,.847,-1.278,.642,4.337,66]
  }
  if(view==='A'&&x>2.93&&z<5.17)fixed.A=[1.12,1.88,6.84,3.14,.85,4.829,65]
  if(view==='C'&&x<7.16)fixed.C=[7.94,1.705,6.89,6.811,.745,4.621,67]
  if(view==='I'&&(x>11||z>13.5))fixed.I=[11.49,6.92,18.76,15.25,.701,11.91,66]
  if(view==='I'&&z>14.65)fixed.I=[11.54,4.24,11.611,15.566,.84,16.749,69]
  if(view==='I'&&x<3.16)fixed.I=[5.944,3.688,10.53,1.268,.918,8.545,61]

  if(view==='B'&&z<4.03)fixed.B=[5,1.826,6.822,5,.639,3.719,62]
  if(view==='F'&&z>5.82)fixed.F=[5.1,1.881,3.25,4.91,.77,6.472,61]
  if(view==='D'&&z>3.2&&x>2.66)fixed.D=[.62,2.193,1.153,2.38,.844,2.91,77]
  if(view==='E'&&x>8.4)fixed.E=[6.114,1.872,4.324,8.46,.908,5.982,64]
  if(view==='K'&&z>1.86)fixed.K=[22.51,1.78,5.555,22.358,.589,1.524,53]
  if(view==='G'&&x>3.15)fixed.G=rooms.G[3]
  if(view==='M'&&z>21.47)fixed.M=[25.12,1.419,18.917,25.062,.7,24.244,49]
  if(view==='L'&&z>5.96)fixed.L=[-1.838,2.379,10.48,-1.685,.62,6.441,56]
  const [cx,cy,cz,tx,ty,tz,f]=meal?rooms.D[2]:fixed[view]||rooms[view][2]
  const height=base===U?U:0
  cam.position.set(cx,cy+height,cz)
  cam.lookAt(tx,ty+height,tz);cam.fov=f;cam.updateProjectionMatrix()
  renderer.render(scene,cam)
 }
 let breezeAt=0
 return {render,
  tap(a,b,points){
   ray.setFromCamera({x:a/320-1,y:1-b/240},cam)
   return pick(ray,scene,roomId,points,floorY(),ballMesh.position,mia)
  },
  direction(x,y){
   const a=cam.matrixWorld.elements
   return [x*a[0]-y*a[2],x*a[2]+y*a[0]]
  }
 }
}
function curtainsAt(t){
 for(const [pos,rest,seed,geo] of curtains){
  for(let i=0;i<pos.count;i++)pos.setZ(i,.032*sin(rest[i*3]*67)+(.59-rest[i*3+1])**2*(-.049-.038*sin(t*1.75+seed+rest[i*3]*5)))
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
}
if(surface)return playable()
function reset(){offset=lift=zoom=0}
function show(id){
 view=id;angle=0;reset();lighting()
 $('rooms').value=id
 $('exits').replaceChildren()
 for(const k of rooms[id][1]){
  const b=document.createElement('button')
  b.textContent=(id==='F'&&k==='B'?'Upstairs':id==='B'&&k==='F'?'Downstairs':rooms[k][0])+' →'
  b.onclick=()=>show(k);$('exits').append(b)
 }
 $('action').hidden=!'AEDJKM'.includes(id)
 update()
}
function update(){
 $('action').textContent=gardenSet.labels()[view]||(view==='A'?(open?'Close diary':'Open diary'):view==='E'?(on?'TV off':'TV on'):(cleared?'Lay table':'Clear plates'))
 leaf.visible=open;diary.visible=!open
 crt.color.set(on?0xffffff:0x161a21)
}
for(const [k,r] of Object.entries(rooms))$('rooms').add(new Option(r[0],k))
$('rooms').onchange=e=>show(e.target.value)
$('action').onclick=()=>{if(!rooms[view][4])gardenSet.action(view);else if(view==='A')open=!open;else if(view==='E')on=!on;else cleared=!cleared;update()}
$('reverse').onclick=()=>{angle=1-angle;reset()}
$('reset').onclick=()=>{angle=0;reset()}
$('light').onclick=()=>{night=!night;lighting();$('light').textContent=night?'Morning':'Evening'}
onkeydown=e=>{if(e.key==='1')show('D');if(e.key==='2')show('E')}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,offset,lift]}
canvas.onpointermove=e=>{
 if(!drag)return
 offset=clamp(drag[2]+(drag[0]-e.clientX)*3/canvas.clientWidth,-1.3,1.3)
 lift=clamp(drag[3]+(drag[1]-e.clientY)*2/canvas.clientHeight,-.84,.84)
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.025,-27,9)}
show('I')
function frame(ms){
 const t=ms/1000
 gardenSet.tick(t)
 actors(t);fitActors()
 if(view==='E'&&on)broadcast(t)
 curtainsAt(t)
 const atBench=view==='K'&&!angle&&gardenSet.atBench()
 const [x,y,z,a,b,c,f]=atBench?[22.33,1.53,2.881,22.319,1.077,-.312,48]:rooms[view][angle+2],base='ABC'.includes(view)?U:0
 cam.position.set(x,y+base,z)
 cam.lookAt(a,b+base,c)
 cam.rotateY(offset);cam.rotateX(lift)
 cam.fov=f+zoom;cam.updateProjectionMatrix()
 renderer.render(scene,cam)
 $('err').hidden=true
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
