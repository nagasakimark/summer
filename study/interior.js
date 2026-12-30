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
renderer.shadowMap.enabled=false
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
  blob(0x557436,x+dx,y+.478,z+dz,.14,.06,.14)
  blob([0xd56267,0xe5959c,0xca4045][j%3],x+dx*.77,y+.604+.096*sin(2*j),z+dz,.137)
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
const outdoor=[],curtains=[]
function outdoorPaint(color){
 const m=new T.MeshBasicMaterial({color});outdoor.push([m,m.color.clone()]);return m
}
box(outdoorPaint(0xc4d866),5,-.16,5,32,.2,36)
for(let x=-4;x<16;x+=.75){
 for(const z of [-2,13]){
  box(outdoorPaint(0x807d61),x,.53,z,.76,1.1,.38)
  for(let i=0;i<3;i++)blob(outdoorPaint([0x447334,0x76a331,0xaac749][i]),x,.95+i*.53+rnd(),z,.95,.9,.84)
 }
}
for(let x of [2.2,8.4]){
 cyl(outdoorPaint(0x684838),x,1.8,10.2,.21,3.6,.13)
 for(let j=0;j<52;j++){
  let a=j*2.4,h=rnd()*2
  blob(outdoorPaint([0x315337,0x578536,0x83a03e,0xb1c945][Math.floor(h*2)]),x+sin(a)*rnd()*2,2.35+h,10.2+cos(a)*1.6,.84,.81,.98)
 }
}
for(let j=0;j<220;j++){
 const x=rnd()*13-1,z=j%2?-1.21:8.88
 blob(outdoorPaint([0x86ad37,0x46782d,0x6c9634,0x9eb140][j%4]),x,(j%2?1.48:2.8)+rnd()*1.6,z+rnd()*.43,.31,.245,.26)
}
for(let j=0;j<22;j++)blob(outdoorPaint(j%2?0x628841:0x90aa39),-2.2,.38+j%4,j*.47,.98,1.15,1)
function drape(x,y,z,w,colour){
 const geo=new T.PlaneGeometry(w,1.18,24,12)
 const m=finish(plaster,1,1,colour);m.side=T.DoubleSide
 const q=obj(geo,m,x,y,z)
 curtains.push([geo.attributes.position,geo.attributes.position.array.slice(),x])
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
    wall(lo,z,hi-lo,.09,2.05,0,green)
    for(let b of [.48,1.47])for(let x of [4.8,5.2])box(sage,x,b,z-.05,.33,.75,.03)
    box(brass,5,.95,z-.08,.28,.078,.025)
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
// Stairs share a real opening in the upper floor.
for(let i=0;i<6;i++)for(let back of [false,true]){
 let x=back?5.45:4.55,z=back?1.48+i*.28:2.88-i*.28,h=.18*(i+(back?8:1))
 box(oak,x,h/2,z,.9,h,.28)
 box(red,x,h-.086,z,.63,.19,.285)
 cyl(walnut,5,h+.4,z,.026,.85)
}
box(oak,5,.63,.895,1.8,1.26,.89)
box(red,5,1.267,.895,1.53,.02,.65)
box(walnut,4.55,U+.41,3.01,.9,.072,.08)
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
print(7.27,U+1.43,4.16,1.06,.69)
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
  for(let j=0;j<w/.072-2;j++)box([red,blue,green,walnut,ivory][j%5],x-w/2+.07+j*.071,.317+i*.329,z,.065,.249,.203)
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
 soft([blue,gold,red][i],4.208,1.053,z,.126,.861,.288)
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
bake()
scene.traverse(q=>{if(q.geometry===cube&&q.userData.radius)q.geometry=round(q)})

const sky=new T.HemisphereLight(0xe3efff,0xe6c69c,1.68);scene.add(sky)
const key=new T.PointLight(0xfff0c6,5,5,1.6),warm=new T.PointLight(0xffc281,3,5,1.65)
scene.add(key,warm)
const rooms={
 A:['Mia’s room','B',[3.75,2.09,4.36,1.91,.76,6.06,61],[1.07,1.26,6.82,3.3,1.02,4.81,66],[2.12,6.56,2.28,5.3]],
 B:['Landing','ACF',[4.58,1.57,3.14,5.19,.92,5.38,69],[5,1.62,6.85,5,.87,3.11,57],[5,3.1,5,4.7]],
 C:['Tom & Lucy','B',[6.23,1.82,4.48,8.07,.96,5.73,67],[6.87,1.32,6.92,8.57,.98,4.67,61],[7.75,6.59,7.73,5.52]],
 D:['Kitchen','F',[2.085,1.586,3.938,2.076,.918,2.18,69],[3.86,1.56,3.68,1.51,.975,1.94,66],[2.825,1.055,2.08,2.65]],
 E:['Sitting room','F',[7.53,1.28,6.91,7.73,.94,4.53,64],[8.99,1.579,4.32,7.494,.827,6.189,69],[8.19,6.38,7.73,5.35]],
 F:['Hall','GEDB',[5,1.39,6.95,5,1.11,3.43,62],[5.15,1.52,3.23,4.88,.957,6.4,59],[4.87,3.62,5,5.24]],
 G:['Snug','F',[3.76,1.6,4.32,1.67,.874,5.83,63],[1.01,1.12,6.86,2.044,1,4.29,63],[2.24,6.65,2.225,5.52]]
}
const bulbs=[]
for(const [id,room] of Object.entries(rooms)){
 const [,,x,z]=room[4],y='ABC'.includes(id)?U:0,h=y+(id==='D'?1.748:2.02)
 cyl(iron,x,(y+2.3+h)/2,z,.008,y+2.3-h)
 cyl(id==='D'?gold:ivory,x,h,z,.195,.138,.07)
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
 let [x,z,u,v]=rooms[view][4],y='ABC'.includes(view)?U:0
 key.position.set(x,y+1.57,z);warm.position.set(u,y+(view==='D'?1.53:1.79),v)
 sky.intensity=night?.57:1.61;key.intensity=night?.36:5.4;warm.intensity=night?5.46:1.76
 sky.color.set(night?0x99b0e9:0xe5efff)
 scene.background.set(night?0x182845:0x9fdfff)
 for(let [m,c] of outdoor)m.color.copy(c).multiplyScalar(night?.048:1)
 for(let m of bulbs)m.color.set(night?0xffcf6d:0xffefd4)
}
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
 $('action').hidden=!'AED'.includes(id)
 update()
}
function update(){
 $('action').textContent=view==='A'?(open?'Close diary':'Open diary'):view==='E'?(on?'TV off':'TV on'):(cleared?'Lay table':'Clear plates')
 leaf.visible=open;diary.visible=!open
 crt.color.set(on?0xffffff:0x161a21)
}
for(const [k,r] of Object.entries(rooms))$('rooms').add(new Option(r[0],k))
$('rooms').onchange=e=>show(e.target.value)
$('action').onclick=()=>{if(view==='A')open=!open;else if(view==='E')on=!on;else cleared=!cleared;update()}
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
show('A')
function frame(ms){
 const t=ms/1000
 actors(t);fitActors()
 if(view==='E'&&on)broadcast(t)
 for(const [pos,rest,seed] of curtains){
  for(let i=0;i<pos.count;i++)pos.setZ(i,.032*sin(rest[i*3]*67)+(.59-rest[i*3+1])**2*(-.049-.038*sin(t*1.75+seed+rest[i*3]*5)))
  pos.needsUpdate=true
 }
 const [x,y,z,a,b,c,f]=rooms[view][angle+2],base='ABC'.includes(view)?U:0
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
start().catch(console.error)
