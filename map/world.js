import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rig} from 'rig'
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.08,340),renderer=new T.WebGLRenderer({canvas,antialias:true})
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp
let seed=389
const rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
size();onresize=size
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const sun=new T.DirectionalLight(0xffedcb,2.25),ambient=new T.HemisphereLight(0xfffeff,0xb2c9e6,1.57)
sun.position.set(-34,49,24);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:2,far:140})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.036;sun.shadow.bias=-.00017
scene.add(sun,ambient);scene.fog=new T.FogExp2(0x98d9fc,.005)
const sky=new T.Mesh(new T.SphereGeometry(265,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{zen:{value:new T.Color(0x1476db)},hor:{value:new T.Color(0xc1f4ff)}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform vec3 zen,hor;void main(){vec3 d=normalize(v);gl_FragColor=vec4(mix(hor,zen,pow(clamp(d.y*1.65,0.,1.),.6)),1.);
#include <colorspace_fragment>
}`}))
scene.add(sky)
let pile=[]
function part(g,col,x,y,z,rx=0,ry=0,rz=0){
 g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
 if(g.index)g=g.toNonIndexed()
 g.deleteAttribute('uv')
 let a=new Float32Array(g.attributes.position.count*3),c=new T.Color(col)
 for(let i=0;i<a.length;i+=3)c.toArray(a,i)
 g.setAttribute('color',new T.BufferAttribute(a,3));pile.push(g)
}
const box=(x,y,z,w,h,d,col,rx,ry,rz)=>part(new T.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz)
const cyl=(x,y,z,a,b,h,col,n=12)=>part(new T.CylinderGeometry(a,b,h,n),col,x,y,z)
function rock(x,y,z,w,h,d,col,l=0){let g=new T.DodecahedronGeometry(1,l);g.scale(w,h,d);part(g,col,x,y,z,0,rand()*pi)}
function tri(a,b,c,col){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));g.computeVertexNormals();part(g,col,0,0,0)
}
function batch(shadow=true){
 let m=new T.Mesh(mergeGeometries(pile),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true}))
 pile=[];m.castShadow=shadow;m.receiveShadow=shadow;scene.add(m);return m
}
const white=0xfff8dc,glass=0x326481,slate=0x425165,red=0xe14230,wood=0x805035,stone=0x898779
const leaves=[0x427d36,0x599535,0x739e32,0x92b937,0x387046],flowers=[0xef6592,0xffc94d,0xf95f56,0xfdfce2,0x8fa1ed]
function tree(x,y,z,h){
 cyl(x,y+h*.33,z,h*.038,h*.068,h*.66,wood,7)
 for(let j=0;j<5;j++)rock(x+sin(j*2)*h*.19,y+h*(j===4?.87:.6+rand()*.14),z+cos(j*2)*h*.17,h*.3,h*.34,h*.3,pick(leaves),1)
}
function shrub(x,y,z,s=.6){
 rock(x,y+s*.4,z,s,s*.76,s*.86,pick(leaves),1)
 let c=pick(flowers)
 for(let i=0;i<8;i++)rock(x+sin(i*4)*s*.73,y+s*(.65+rand()*.4),z+cos(i*4)*s*.68,.115,.105,.115,c)
}
for(let j=0;j<29;j++){
 let a=j*2.4,r=84+rand()*44,x=sin(a)*r,z=cos(a)*r,y=18+rand()*26
 for(let i=0;i<10;i++)rock(x+rand()*23-11,y+rand()*4,z+rand()*6,5+rand()*9,3+rand()*6,6,0xfffefa,1)
}
const clouds=batch(false);clouds.material=new T.MeshBasicMaterial({color:0xfffdf6,fog:false})
for(let i=0;i<29;i++){
 let a=i*.22,r=65+rand()*37
 if(cos(a)>.62)continue
 rock(sin(a)*r,-5,cos(a)*r,25,9+rand()*14,23,pick([0x72a561,0x549979,0x86b94f]),2)
}
for(let i=0;i<23;i++)rock(rand()*96-48,-4,-30-rand()*19,15,10+rand()*9,17,pick(leaves),2)
for(let i=0;i<100;i++)tree(rand()*71-36,6,-21-rand()*12,3+rand()*7)
function cottage(x,y,z,w,h,col,door,roof=slate){
 const d=4.3,f=z+d/2,top=y+h,rise=1.63
 box(x,y+h/2,z,w,h,d,col)
 box(x,y+.19,z,w+.04,.38,d+.06,stone)
 for(let k of [-1,1]){
 tri([x+k*w/2,top,z-d/2],[x+k*w/2,top,z+d/2],[x+k*w/2,top+rise,z],col)
 box(x,top+.8,z+k*d/4,w+.41,.21,3.08,roof,k*.648)
 for(let j=0;j<7;j++)box(x,top+1.68-j*.24,z+k*j*.318,w+.37,.055,.085,roof)
 box(x+k*(w/2-.09),y+h/2,f+.05,.09,h,.09,slate)
 }
 box(x,top+rise+.06,z,w+.45,.15,.22,roof)
 box(x-w*.32,top+1.52,z-.4,.79,2,.74,col)
 box(x-w*.32,top+2.51,z-.4,.9,.15,.86,stone)
 for(let k of [-1,1])cyl(x-w*.32+k*.2,top+2.84,z-.4,.136,.15,.55,0xa15940)
 box(x,y+1,f+.055,1,2,.11,door);box(x,y+1.65,f+.12,.59,.39,.035,glass)
 box(x,y+1,f+.13,.35,.075,.04,0xf6bd4a)
 box(x,y+.07,f+.22,1.3,.14,.54,stone)
 for(let j of [-1,0,1])for(let a of [1.36,3.64]){
 if((j===0&&a<2)||a+.65>h)continue
 let u=x+j*w*.31,v=y+a
 box(u,v,f+.032,1.21,1.41,.09,white);box(u,v,f+.09,1.04,1.24,.04,glass)
 box(u,v,f+.12,.063,1.25,.05,white);box(u,v,f+.12,1.04,.059,.05,white)
 box(u,v-.72,f+.13,1.38,.11,.24,white)
 if(a<2){box(u,v-.79,f+.25,1.16,.23,.3,wood);for(let j=-2;j<=2;j++)rock(u+j*.22,v-.59,f+.29,.15,.16,.16,pick(flowers))}
 }
}
box(0,1,-14,51,4,20,0x86b942)
box(.5,.05,-4,44,2,11,0xa2c951)
box(.25,1.05,-.7,43.5,.13,4.6,0xdec69a)
for(let i=0;i<7;i++){
 let x=(i-3)*5.95
 cottage(x,1.05,-5.34,5.65,i%3===1?3:4.82,pick([0xffedc6,0xf9faf1,0xffd6ae,0xf9f8df,0xc5e6dc]),pick([0x237687,red,0x3a8992]),i===2||i===6?0xab5038:slate)
 shrub(x-2.6,1.1,-2.95,.58)
}
for(let i=-4;i<=4;i++){
 if(i!==1)cottage(i*5.7,3,-12,5.4,4+rand()*1.9,white,red,i%3?slate:0xa54a2e)
 tree(i*5.7+2,3,-9.3,4+rand()*3)
}
box(6,8,-14,4,12,4,0xc1b399)
for(let k of [-1,1])for(let j of [-1,1])box(6+k*1.8,14,-14+j*1.8,.62,2,.62,stone)
box(6,13.8,-14,4.4,.45,4.4,stone)
for(let i=-1;i<=1;i++)box(6+i*.77,12,-11.94,.4,2,.18,slate)
for(let j=0;j<4;j++)for(let i=0;i<34;i++){
 let x=i*1.3-21.7+(j%2)*.65
 box(x,j*.32-.05,1.53,1.285,.314,.52,pick([0x85817b,0x9b9b8a,0x817a6b]))
}
for(let j=-21;j<22;j++)box(j,1.13,1.52,.99,.16,.62,0xc1b9a4)
for(let j=-20;j<22;j+=5){cyl(j,1.43,1.48,.124,.18,.47,slate);cyl(j,1.68,1.48,.215,.215,.095,slate)}
for(let i=0;i<4;i++){
 let a=i*9-18
 cyl(a,3.6,1,.054,.085,5,wood)
 for(let j=0;j<22;j++){
 let k=j/22,u=a+k*9,v=5.97-sin(k*pi)*.8
 if(i===3&&j===21)cyl(18,3.6,1,.054,.085,5,wood)
 box(u+.2,v,1,.44,.025,.027,slate,0,0,-cos(k*pi)*.28)
 tri([u,v,1],[u+.32,v-.09*cos(k*pi),1],[u+.18,v-.48,1.1],pick([red,white,0xf7b821,0x189eb1]))
 }}
for(let k of [-1,1]){
 for(let i=0;i<18;i++){
 let u=k*(27+rand()*9),v=-5-rand()*12
 rock(u,0,v,5,3+rand()*4,5,0x878777,1)
 tree(u,3,v,rand()*4+3)
 }}
// The sandy spit and the tidal rocks
cyl(-24,-.4,5,8.6,9.7,1.12,0xffdd91,36)
for(let i=0;i<30;i++)rock(-30-rand()*6,-.28,rand()*20,.5+rand()*2,rand()*2,1.5,stone,1)
for(let i=0;i<3;i++){
 let u=-27+i*3,v=6+i%2*2,c=[0xd55943,0x278eac,0xffb01f][i]
 cyl(u,1.02,v,.038,.038,1.9,wood)
 for(let j=0;j<12;j++){
 let a=j*pi/6,b=a+pi/6
 tri([u,2.09,v],[u+cos(a)*1.32,1.62,v+sin(a)*1.32],[u+cos(b)*1.32,1.62,v+sin(b)*1.32],j%2?white:c)
 }}
// Granite headland
for(let i=0;i<45;i++){
 let a=rand()*pi*2;if(sin(a)<-.22&&cos(a)<-.1)continue
 rock(26+sin(a)*5.8,-.86,6+cos(a)*7.4,1+rand()*2,1+rand()*2,2,stone,1)
}
cyl(26,.42,6,6.3,7.6,1.6,0x83b83b,24)
cyl(26,1.36,7,2.42,2.56,.36,stone)
for(let i=0;i<4;i++)cyl(26,2.9+i*2.7,7,1.84-i*.19,2.03-i*.19,2.7,i===2?red:white,24)
cyl(26,12.43,7,1.93,1.42,.47,slate,24)
cyl(26,13.4,7,1.08,1.08,1.62,0xffd479)
for(let i=0;i<12;i++){let a=i*pi/6;cyl(26+sin(a)*1.09,13.4,7+cos(a)*1.09,.052,.052,1.7,slate)}
cyl(26,14.7,7,.22,1.56,1.21,red,24)
cyl(26,15.65,7,.036,.06,1.14,slate)
for(let i=0;i<3;i++)box(26,3+i*3.2,8.93-i*.228,.54,1.08,.12,glass)
for(let i=0;i<26;i++)shrub(22+rand()*6,1.2,10+rand()*.9,.47)
for(let i=0;i<29;i++)shrub(-20+rand()*40,1.12,-2.94,.31)
for(let i=0;i<90;i++)rock(-18+rand()*37,1.123,-2.3+rand()*3.3,.09,.004,.044,0xc9b18f)
// Steps to the sand and a stone causeway to the light
for(let j=0;j<8;j++)box(-21.65-j*.46,.05-j*.06,1.2,.49,2.12-j*.12,4.9,0xc5ad8a)
box(22.9,.13,1.3,4.6,2.02,4.6,0xc7b99a)
for(let i=0;i<14;i++)box(20.8+i*.32,1.16,3.46,.31,.16,.3,stone)
const scenery=batch()
const boats=[]
for(let [x,z,col,s] of [[-11,9,red,1],[4,13,white,.83],[16,6,0xe8a435,.7],[-4,27,white,.65],[40,24,red,.6]]){
 part(new T.SphereGeometry(1,12,7).scale(2.23,.63,.84),slate,0,.09,0);part(new T.SphereGeometry(1,12,7).scale(2.17,.34,.86),white,0,.45,0)
 cyl(0,3.15,0,.044,.069,5.7,wood)
 tri([.06,5.96,0],[.06,1,0],[1.99,1.25,0],col);tri([-.11,5.6,0],[-.11,1,0],[-1.65,1.12,0],white)
 tri([0,6,0],[-.84,5.94,0],[0,5.72,0],red)
 let boat=batch();boat.position.set(x,0,z);boat.rotation.y=rand()*2-1;boat.scale.setScalar(s);boats.push(boat)
}
const sea=new T.Mesh(new T.PlaneGeometry(320,320),new T.ShaderMaterial({uniforms:{t:{value:0},night:{value:0}},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`
varying vec3 p;uniform float t,night;
void main(){
vec2 a=p.xz;
float w=sin(a.y*5.+t*1.8+sin(a.x*1.7+t))+sin(a.x*3.3+a.y*6.-t)+sin(a.y*12.+sin(a.x*4.)+t);
float d=min(min(length(a-vec2(-24.,5.))-7.,length(a-vec2(26.,6.))-7.),length(a-vec2(clamp(a.x,-22.,22.),0.))-1.8);
vec3 col=mix(vec3(.006,.53,.51),vec3(.005,.125,.49),smoothstep(0.,25.,d+w*.4));
col=mix(col,vec3(.055,.1,.32),night*.75);
col+=vec3(.032,.048,.052)*w*.54;
col+=smoothstep(2.32,2.89,w)*vec3(1.,1.,.88);
col+=.32*(1.-smoothstep(.02,.32,abs(d-.65-.13*w)));
col=mix(col,mix(vec3(.54,.82,1.),vec3(.99,.48,.27),night),smoothstep(25.,108.,length(cameraPosition-p)));
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}))
sea.rotation.x=-pi/2;scene.add(sea)
const mia=rig(scene);mia.net.visible=false;mia.root.scale.setScalar(.72)
mia.root.traverse(o=>{if(o.isMesh)o.castShadow=true})
let x=0,z=-.45,tx=x,tz=z,view=false,yaw=-.37,pitch=.32,dist=67,evening=false,hidden=false
const aim=V(0,3,0),keys=new Set()
let hideTimer
function hint(msg){$('hint').textContent=msg;$('hint').style.opacity=1;clearTimeout(hideTimer);hideTimer=setTimeout(()=>$('hint').style.opacity=0,4600)}
function toggle(mode){
 view=mode;dist=view?10:67;pitch=view?.19:.32;yaw=view?-1.14:-.37
 $('map').setAttribute('aria-pressed',!mode);$('walk').setAttribute('aria-pressed',mode)
 hint(view?'← → along the quay · ↑ ↓ across · Drag to look around':'Drag to turn · Scroll to zoom · Tap the path to walk')
}
toggle(false)
$('map').onclick=()=>toggle(false);$('walk').onclick=()=>toggle(true)
$('home').onclick=()=>{x=tx=0;z=tz=-.45;toggle(false)}
$('time').onclick=()=>{
 evening=!evening;$('time').textContent=evening?'Midday':'Sunset'
 sun.position.set(...(evening?[48,18,24]:[-34,49,24]));sun.color.set(evening?0xffa15b:0xffedcb)
 ambient.color.set(evening?0xc2a8db:0xfffeff);ambient.intensity=evening?1:1.72
 sky.material.uniforms.zen.value.set(evening?0x6055b8:0x1476db)
 sky.material.uniforms.hor.value.set(evening?0xffae60:0xc1f4ff)
 scene.fog.color.set(evening?0xffb884:0xbce8fa);sea.material.uniforms.night.value=Number(evening)
}
function ui(){hidden=!hidden;for(let el of document.querySelectorAll('header,footer,#hint'))el.style.display=hidden?'none':''}
$('hide').onclick=ui
function zoom(k){dist=clamp(dist*k,view?3.5:16,view?23:105)}
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25)
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
let drag
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,total:0}}
canvas.onpointermove=e=>{
 if(!drag)return
 let u=e.clientX-drag.x,v=e.clientY-drag.y
 drag.total+=Math.hypot(u,v);drag.x=e.clientX;drag.y=e.clientY
 yaw-=u*.006;pitch=clamp(pitch+v*.005,.025,1.4)
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag&&drag.total<6){
 if(hidden)ui()
 else{
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 let pt=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-1.12),V())
 if(pt){tx=clamp(pt.x,-26,25);tz=clamp(pt.z-clamp((Math.abs(tx)-19)/6,0,1)*(tx<0?2.45:3.35),-1.84,.69);if(!view)toggle(true)}
 }}
 drag=null
}
onkeydown=e=>{if(e.key==='h')ui();keys.add(e.key.toLowerCase())}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear()
const held=(a,b)=>+(keys.has(a)||keys.has(b))
let last=0
function frame(ms){
 let t=ms/1000,dt=Math.min(.07,t-last);last=t
 let u=held('arrowright','d')-held('arrowleft','a'),v=held('arrowdown','s')-held('arrowup','w')
 if(u||v){tx=clamp(x+u*2,-26,25);tz=clamp(z+v*2,-1.84,.69)}
 let len=Math.hypot(tx-x,tz-z),k=Math.min(1,dt*4/(len||1))
 if(len>.02)mia.root.rotation.y=Math.atan2(tx-x,tz-z)
 x+=(tx-x)*k;z+=(tz-z)*k
 let y=1.12-clamp((-x-21.4)*.26,0,.96)+(x>22?.1:0);let side=clamp((Math.abs(x)-19)/6,0,1)*(x<0?2.45:3.35)
 mia.root.position.set(x,y,z+side)
 let step=len>.02?sin(t*13):0
 mia.body.position.y=Math.abs(step)*.07
 mia.legs.forEach((l,i)=>{l.rotation.x=(i?1:-1)*step*.7;mia.arms[i].rotation.x=(i?-1:1)*step*.55})
 mia.head.rotation.y=sin(t*1.3)*.13
 boats.forEach((b,i)=>{b.position.y=.07*sin(t*1.5+i);b.rotation.x=.08*sin(t*1.2+i)})
 clouds.rotation.y=t*.003;sea.material.uniforms.t.value=t
 aim.lerp(view?V(x,y+1,z+side):V(0,3,0),1-Math.exp(-dt*8))
 if(view)yaw=clamp(yaw,-1.59,1.59);let radius=dist*(view?1:Math.max(1,1.48/cam.aspect))
 cam.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(radius).add(aim)
 cam.lookAt(aim);sky.position.copy(cam.position)
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


