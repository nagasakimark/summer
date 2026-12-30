import * as T from 'three'
export function family({scene,group,mesh,ball,tube,child,draw}){
 const room=group(scene), table=group(room,0,-1,-1.595), food=group(table), dinner=group(food), toast=group(food)
 const box=(g,c,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)
 const wood=0x733a25,cream=0xfff8dd
 table.scale.setScalar(.16)
 box(table,wood,0,.84,2.46,2.32,.18,5)
 for(let s of [-1,1])for(let z of [.12,3.8])box(table,wood,s, .4,z,.12,.82,.12)
 // Weave the checks once, including the drop over the near edge.
 let c=document.createElement('canvas');c.width=256;c.height=256
 let p=c.getContext('2d')
 p.fillStyle='#fff5d8';p.fillRect(0,0,256,256)
 p.fillStyle='#326b8d82'
 for(let j=0;j<256;j+=64){p.fillRect(j,0,32,256);p.fillRect(0,j,256,32)}
 let cloth=new T.CanvasTexture(c);cloth.wrapT=T.RepeatWrapping;cloth.repeat.y=1.7;cloth.colorSpace=T.SRGBColorSpace
 let top=box(table,0xffffff,0,.91,2.46,2.36,.1,5.05);top.material.map=cloth
 for(let s of [-1,1])box(table,0xffffff,1.17*s,.79,2.46,.02,.32,5.05).material.map=cloth
 function cup(g,x,z,col){
  tube(g,col,x,1.08,z,.1,.081,.22)
  tube(g,0x603423,x,1.193,z,.081,.081,.006)
  mesh(g,new T.TorusGeometry(.062,.016,6,10),col,x+.095,1.086,z)
 }
 const pot=group(table,0,.96,2.04)
 ball(pot,0x954928,0,.19,0,.226,.214,.226)
 tube(pot,wood,0,.39,0,.11,.15,.043);ball(pot,wood,0,.44,0,.048)
 tube(pot,wood,-.245,.235,0,.051,.091,.3).rotation.z=.66
 mesh(pot,new T.TorusGeometry(.127,.032,8,14),wood,.205,.22,0)
 const jam=group(table,-.54,.96,2.94)
 tube(jam,0xa71e32,0,.139,0,.119,.12,.272);tube(jam,cream,0,.14,0,.121,.121,.12);tube(jam,0xc4262a,0,.29,0,.13,.13,.056)
 const rack=group(toast,.65,.96,2.04)
 box(rack,wood,0,.034,0,.45,.065,.57)
 for(let i=0;i<3;i++)box(rack,0xe6a349,0,.18,i*.15-.17,.36,.31,.07).rotation.x=.17
 let seats=[[0,-.34,0,1],[-1.64,.86,1.46,1.05],[-1.64,3.08,1.38,.91],[1.64,.86,-1.46,1.19],[1.64,3.08,-1.38,1.24]]
 const cast=['Mia','Tom','Lucy','Aunt May','Uncle Kit'].map((name,i)=>{
  let [x,z,yaw,size]=seats[i],g=child(i===1||i===4,i),chair=group(table,x,0,z)
  chair.rotation.y=yaw
  box(chair,0x9c3e30,0,.55,0,.65,.09,.61)
  for(let k of [-1,1]){
   box(chair,wood,.284*k,.62,-.26,.055,1.25,.056)
   box(chair,wood,.284*k,.26,.25,.055,.55,.056)
  }
  box(chair,wood,0,1.16,-.26,.58,.17,.06)
  let a=x*.48,b=i?z:.39
  tube(food,cream,a,.984,b,.321,.263,.041)
  tube(food,0x426d83,a,1.007,b,.283,.281,.007)
  tube(food,cream,a,1.012,b,.265,.265,.007)
  box(toast,0xc47d35,a,1.042,b,.37,.056,.34).rotation.y=.35*i
  box(toast,0xffda84,a,1.076,b,.32,.015,.29).rotation.y=.35*i
  for(let j=0;j<4;j++)box(dinner,0xe9b947,a-.13+j*.08,1.05,b,.06,.08,.29).rotation.y=.08*j
  cup(food,i?a*.65:-.47,i?b+.31:b, i%2?0x569185:cream)
  return {...g,name,x,z,yaw,size,chair}
 })
 let pass=0,prev=0,focus='',since=0
 function sit(g){
  g.shade.visible=false;g.net.visible=false
  for(let [i,leg] of g.legs.entries()){
   leg.rotation.x=-1.32;g.arms[i].rotation.x=-.45;g.arms[i].rotation.z=i?.18:-.18
  }
 }
 function pose(g,time,active,turn,delay){
  let a=time+delay*3.23,beat=active?Math.max(0,1-(time-since)/1.6):0
  g.head.rotation.y+=(turn+.055*Math.sin(a*1.45)-g.head.rotation.y)*Math.min(1,(time-prev)*6)
  g.head.rotation.x=-.075+.044*Math.sin(a*2)+beat*.14*Math.sin(10*time)
  g.head.rotation.z=.038*Math.sin(a*1.8)+beat*.15
  g.body.rotation.x=beat*.091+.016*Math.sin(a*2)
  g.eyes.forEach(e=>e.scale.y=Math.sin(a*1.83)>.994?.007:.06)
  g.mouth.scale.y=.016+beat*(.032+.028*Math.sin(20*time))
  if(active)g.arms[0].rotation.x-=beat*(.67+.18*Math.sin(time*8))
 }
 const plank=box(scene,wood,0,0,0,.216,.016,.191)
 const ropes=[-1,1].map(()=>tube(scene,0xb99860,0,0,0,.004,.004,1))
 return function(state,t,kid){
  const {r,meal,speaker,cleared,tea,travel}=state
  const kitchen=r===5
  room.visible=kitchen
  if(focus!==speaker){since=t;focus=speaker}
  let target=cast.find(g=>g.name===speaker)||(meal?cast[0]:cast[1+Math.floor(t/3)%4])
  food.visible=!cleared;toast.visible=!tea;dinner.visible=!!tea;rack.visible=!tea
  jam.visible=!tea
  pass+=Math.max(-1,Math.min(1,Number(state.jam===true)-pass))*Math.min(1,(t-prev)*4)
  jam.position.x=-.24-.11*pass;jam.position.z=2.72-1.97*pass
  pot.position.x=cleared?.3:-.08
  cast.forEach((g,i)=>{
   g.root.visible=false
   if(kitchen){
    let here=!!meal||(state.familyHome&&i>0)
    g.chair.visible=true
    if(!here)return
    kid.root.visible=!meal
    g.root.visible=true
    if(g.root.parent!==table)table.add(g.root)
    g.root.position.set(g.x,.59-.57*g.size,g.z);g.root.scale.setScalar(g.size);g.root.rotation.y=g.yaw
    sit(g)
    g.arms.forEach((arm,k)=>{arm.rotation.x=-1.47+(i===2?.16:0);arm.rotation.z=k?.15:-.15})
    let turn=Math.atan2(target.x-g.x,target.z-g.z)-g.yaw
    if(g===target)turn=i?-.14*g.yaw:.5*Math.sin(t*1.5)
    if(i===2)g.legs.forEach((leg,j)=>leg.rotation.x+=.19*Math.sin(t*3+j*3))
    pose(g,t,g===target&&!!speaker,Math.max(-.92,Math.min(.92,turn)),i)
   }
  })
  plank.visible=ropes[0].visible=ropes[1].visible=r===13
  function place(i,x,y,size,dir,seated){
   let g=cast[i];if(g.root.parent!==scene)scene.add(g.root);g.root.visible=true;g.shade.visible=true
   draw(g,x,y,size,dir,false,t,0,false,false)
   if(seated)sit(g)
   pose(g,t,speaker===g.name,.28*Math.sin(t*.9+i),i)
   if(seated)g.legs.forEach((l,j)=>l.rotation.x+=.2*Math.sin(t*3+j*3))
   return g
  }
  if(r===8&&!state.familyHome&&!state.ate)place(2,35,101,.20,-2.16,true)
  if(r===10&&!state.familyHome&&!state.ate)place(1,76,84,.15,-.92,false)

  if(state.ate&&r===9)place(2,42,61,.044,.24,true)
  if(state.ate&&r===13)place(2,52,89,.077,.24,true)
  if(r===12||r===13){
   kid.root.visible=false
   if(r===12){if(state.ate)place(2,48,92,.213,.23,true);place(0,63,92,.229,-.37,true)}
   else{
    let g=place(0,60,99,.304,-1.16,true)
    const pivot=g.root.position.clone()
    pivot.y+=1.7
    const arc=travel*.37
    g.root.position.x+=1.53*Math.sin(arc)
    g.root.position.y+=1.53*(1-Math.cos(arc))
    g.body.rotation.x=travel*.22;g.legs.forEach(l=>l.rotation.x=-1.2+travel*.49)
    plank.position.copy(g.root.position);plank.position.y+=.17;plank.position.x-=.072;plank.position.z+=.032
    plank.rotation.y=-1.16
    ropes.forEach((rope,i)=>{
     let p=plank.position.clone().add(new T.Vector3((i-.5)*.076,0,(i-.5)*.173)),q=p.clone()
     q.x-=1.53*Math.sin(arc);q.y=pivot.y;rope.position.lerpVectors(p,q,.5);rope.scale.y=q.distanceTo(p);rope.rotation.z=Math.atan2(p.x-q.x,q.y-p.y)
     g.arms[i].rotation.x=-.88+travel*.11;g.arms[i].rotation.z=i?.21:-.21
    })
   }
  }
  prev=t
 }
}
