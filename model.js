import {family} from './family.js'
import * as T from 'three'
const V=T.Vector3
export function model(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setSize(800,600,false)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,4/3,.01,200)
 const sun=new T.DirectionalLight(0xffeed3,2.1),sky=new T.HemisphereLight(0xfffaff,0xd2afaa,1.75)
 sun.position.set(-4,7,3);scene.add(sun,sky)
 const {group,mesh,ball,tube,child}=makeCast(scene)
 const kid=child(false),friend=child(true)
 let angle=2.8,lastArrival=-1
 function draw(g,x,y,size,dir,walk,t,swing,net,chat){
  const ray=new V(x/50-1,1-y/50,.5).unproject(cam).normalize()
  g.root.position.copy(ray.multiplyScalar(-1/ray.y))
  g.root.scale.setScalar(size)
  g.root.rotation.y=dir
  let step=walk?Math.sin(t*13):0
  g.body.position.y=.055*Math.abs(step)+.006*Math.sin(t*3)
  g.body.rotation.x=walk?.11:swing*.31
  g.head.rotation.y=.09*Math.sin(t*1.6)
  g.head.rotation.x=chat?.04+.08*Math.sin(t*6):.025*Math.sin(t*2)-.07
  g.legs.forEach((m,i)=>{
   m.rotation.x=(i?1:-1)*step*.68
   g.arms[i].rotation.x=i&&net?-.23+swing*1.95:(i?-.54:.54)*step
   g.eyes[i].scale.y=Math.sin(t*2.1)>.995?.006:.06
  })
  g.mouth.scale.y=chat?.04+.028*Math.sin(t*19):.019
  g.net.visible=net
 }
 const household=family({scene,group,mesh,ball,tube,child,draw})
 return function({house={},x,y,dx,dy,walk,time,swing,net,boy,portrait,pitch,size,warm,jump,jumpingNow}){
  cam.rotation.x=-pitch;cam.updateMatrixWorld()
  sun.color.set(warm?0xffaa69:0xfff3de);sky.intensity=warm?1.04:1.76
  if(house.evening){
   const outdoor=[9,11,13,18].includes(house.r)
   sun.intensity=outdoor?.52:1.72
   if(outdoor){sun.color.set(0xa2baff);sky.intensity=.62}
  }else sun.intensity=2.1
  kid.root.visible=!portrait;friend.root.visible=!!boy||portrait
  if(lastArrival!==house.arrival){lastArrival=house.arrival;angle=house.entryAngle}
  if(walk)angle=Math.atan2(dx,dy)
  if(portrait){
   cam.rotation.x=-.12;cam.updateMatrixWorld()
   draw(friend,50,127,.489,.12,false,time,0,false,true)
  }else{
   draw(kid,x,y,size,jumpingNow?-.43:angle,walk,time,swing,net,false)
   if(jumpingNow){kid.body.position.y=jump*.98;kid.legs[0].rotation.x=jump*.55;kid.legs[1].rotation.x=-jump*.5;kid.arms[0].rotation.z=-.2-jump*1.95;kid.arms[1].rotation.z=.2+jump*1.95;kid.shade.material.opacity=.34-jump*.21}else{kid.arms[0].rotation.z=-.18;kid.arms[1].rotation.z=.18;kid.shade.material.opacity=.34}
   if(boy)draw(friend,...boy,size*1.09,-.58,false,time+1,0,false,false)
  }
  household(house,time,kid)
  renderer.render(scene,cam)
 }
}

export function makeCast(scene){
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(g,geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:1,flatShading:true,side:T.DoubleSide}))
  g.add(m);m.position.set(x,y,z);return m
 }
 function ball(g,color,x,y,z,a,b=a,d=a,n=12){
  let m=mesh(g,new T.SphereGeometry(1,n,10),color,x,y,z);m.scale.set(a,b,d);return m
 }
 function tube(g,col,x,y,z,a,b,h){return mesh(g,new T.CylinderGeometry(a,b,h,12),col,x,y,z)}
 function child(boy,id=0){
  let root=group(scene),body=group(root),head=group(body,0,1.52),skin=boy?0xdb986d:0xffbd91,hair=[0x913c22,0x58331a,0x7c3818,0x482720,0x47332c][id],shirt=id?[0,0x254367,0xf8a823,0x317363,0x486598][id]:boy?0x203957:0xe52f22
  const shade=ball(root,0x241c33,0,.012,0,.37,.009,.24)
  shade.material.transparent=true;shade.material.opacity=.34
  ball(head,skin,0,0,0,.413,.405,.394,20)
  ball(head,hair,0,.112,-.048,.453,.39,.438)
  if(!boy)ball(head,hair,0,-.034,-.162,.47,.42,.35)
  for(let i=-3;i<=3;i++){
   let a=i*.42;let lock=ball(head,hair,Math.sin(a)*.357,.243-Math.abs(i)*.018,Math.cos(a)*.33,.14,boy?.137:.151,.093,9)
   lock.rotation.y=a;lock.rotation.z=.2
  }
  if(id===2)for(let k of [-1,1]){
   ball(head,0xca2629,k*.41,.06,-.1,.097);ball(head,hair,k*.5,-.03,-.12,.126,.19,.13)
  }
  if(id===3)ball(head,hair,0,.29,-.41,.236)
  if(id===4)for(let k of [-1,1])mesh(head,new T.TorusGeometry(.092,.012,6,14),0x302525,.136*k,-.04,.396)
  let legs=[],arms=[],eyes=[]
  for(let k of [-1,1]){
   ball(head,skin,k*.415,-.048,.014,.092,.111,.071)
   let eye=ball(head,0x2b1618,k*.139,-.036,.37,.022,.06,.017);eyes.push(eye)
   ball(head,0xe68d72,k*.216,-.117,.308,.056,.026,.019).rotation.y=k*.54
   if(boy)ball(head,hair,k*.14,.056,.367,.058,.012,.013).rotation.z=-k*.15
   let leg=group(body,.105*k,.61);legs.push(leg)
   tube(leg,skin,0,-.3,0,.069,.052,.45)
   tube(leg,0x354977,0,-.099,0,.102,.104,.245)
   tube(leg,0xfffae6,0,-.452,0,.063,.065,.114)
   ball(leg,0xfff7df,0,-.534,.04,.087,.079,.147)
   ball(leg,0x745244,0,-.578,.04,.088,.031,.147)
   let arm=group(body,.208*k,1.015);arms.push(arm)
   arm.rotation.z=k*.18
   tube(arm,skin,0,-.249,0,.06,.043,.34)
   ball(arm,skin,0,-.437,0,.063,.083,.07)
   tube(arm,shirt,0,-.072,0,.079,.097,.18)
  }
  ball(head,skin,0,-.094,.383,.035,.031,.039)
  const mouth=ball(head,0x742d29,0,-.18,.35,.062,.026,.016)
  tube(body,skin,0,1.119,0,.109,.108,.16)
  tube(body,shirt,0,.827,0,.191,.239,.49)
  if(id===1||boy&&!id)for(let i=0;i<4;i++)tube(body,0xfff6e2,0,.638+i*.11,0,.233-i*.011,.238-i*.011,.049)
  tube(body,0xffdf99,0,1.074,0,.154,.159,.027)
  let net=group(arms[1],0,-.43,0);net.rotation.x=-.14;net.rotation.z=-.67
  tube(net,0xbb844d,0,.5,0,.014,.017,1.3)
  mesh(net,new T.TorusGeometry(.25,.014,6,22),0xe7b66a,0,1.39,0)
  let lace=mesh(net,new T.ConeGeometry(.25,.43,16,6, true),0xfff8da,0,1.39,-.216)
  lace.rotation.x=-Math.PI/2;lace.material.wireframe=true;lace.material.transparent=true;lace.material.opacity=.38
  return {root,body,head,legs,arms,net,eyes,mouth,shade}
 }
 return {group,mesh,ball,tube,child}
}
