import * as T from 'three'

// Three separate fixed-camera stages. +Z is towards the lens.
export function village({scene,box,obj,texture,finish,plaster,woodgrain}){
 const sets={},flags=[],sparkles=[],boats=[]
 let group
 function stage(id){
  group=sets[id]=new T.Group()
  group.position.x=100;group.visible=false;scene.add(group)
 }
 const b=(...a)=>box(...a,group)
 function oval(c,x,y,z,w,h,d){
  const m=obj(new T.SphereGeometry(1,10,7),c,x,y,z,group)
  m.scale.set(w,h,d);return m
 }
 function sign(text,x,y,z,w,h,bg='#21534b'){
  const tex=texture(256,p=>{
   p.fillStyle=bg;p.fillRect(0,0,256,256)
   p.fillStyle='#fff3cf';p.textAlign='center';p.textBaseline='middle'
   p.font='bold 36px Georgia';p.translate(128,128);p.scale(1,4)
   p.fillText(text,0,0,239)
  })
  return b(new T.MeshLambertMaterial({map:tex}),x,y,z,w,h,.04)
 }
 const white=finish(plaster,2,2,0xfff2d2),slate=finish(plaster,3,2,0x526071)
 const stone=finish(plaster,4,2,0xbaa896),pine=finish(woodgrain,3,1,0xc49360)
 const cream=0xffefca,sea=0x23736e,glass=0x375563,iron=0x263d42,red=0xcb4931
 function windowAt(x,y,z,w=1){
  b(cream,x,y,z,w,1.24,.09);b(glass,x,y,z+.06,w-.12,1.12,.04)
  b(cream,x,y,z+.1,.05,1.15,.05);b(cream,x,y,z+.1,w,.06,.05)
  b(cream,x,y-.64,z+.08,w+.18,.105,.25)
 }
 function terrace(x,y,z,w,c){
  b(c,x,y+2.46,z-1.9,w,5,3.8)
  for(const s of [-1,1])b(slate,x,y+5.51,z-1.9+s*1.02,w+.18,.16,2.58).rotation.x=s*.64
  b(stone,x+w*.32,y+6,z-1.91,.57,1.72,.66)
  for(let i of [-1,1])b(0xab593a,x+w*.32+i*.14,y+7,z-1.91,.19,.44,.21)
  for(const s of [-1,1])windowAt(x+s*w*.244,y+3.65,z)
 }
 function flowers(x,y,z){
  b(0x965845,x,y,z,1.12,.24,.27)
  for(let i=0;i<7;i++){
   oval(0x446631,x-.48+i*.16,y+.17,z,.16,.13,.17)
   oval(i%2?0xe3544b:0xf38489,x-.48+i*.16,y+.28+.05*Math.sin(i*4),z+.04,.091,.09,.1)
  }
 }
 stage('U')
 b(finish(plaster,7,5,0xddbf8e),0,-.14,1,30,.28,21)
 for(const s of [-1,1]){
  b(finish(plaster,4,3,0x95ba4d),s*5,.025,-2,7,.05,5)
  terrace(s*5.1,0,-3.33,4.5,s===1?white:0xf4c383)
  windowAt(s*4.23,1.44,-3.31)
  b(s===1?red:glass,s*6,1.08,-3.23,1.08,2.16,.17)
  flowers(s*4.23,.76,-3.1)
 }
 terrace(0,0,-2.65,5.7,white)
 b(sea,0,1.35,-2.57,5.68,2.7,.16)
 for(const s of [-1,1]){
  windowAt(s*1.65,1.24,-2.43,1.63);flowers(s*1.65,.58,-2.21)
 }
 b(0x192e34,0,1.03,-2.46,1.15,2.06,.11)
 sign('WILLOW STORES',0,2.37,-2.43,4.6,.53)
 for(let i=-9;i<=9;i++)b(i%2?cream:0xcc533d,i*.284,2.05,-2.09,.285,.08,.97).rotation.x=.26
 b(stone,-5.5,4,-10,2.8,11,3)
 for(let i=-1;i<=1;i++)b(stone,-5.5+i,9.72,-8.72,.46,.65,.48)
 b(iron,-5.5,8.53,-8.48,.52,1.11,.1)
 for(let i=0;i<20;i++){
  const x=i*.58-5.6,y=4.18-.044*x*x
  const pennant=obj(new T.ConeGeometry(.16,.39,4),[red,cream,0x427fb4,0xf3c342][i%4],x,y,1.1,group)
  pennant.rotation.z=Math.PI;flags.push(pennant)
  b(iron,x,y+.2,1.1,.605,.021,.026).rotation.z=-.088*x
 }
 // Cast iron pump and a worn stone trough
 b(stone,-2,.13,1.72,1.1,.26,.64)
 b(0x639ba4,-2,.267,1.72,.93,.014,.5)
 b(iron,-2,.75,1.25,.23,1.5,.26);oval(iron,-2,1.53,1.25,.18,.14,.18)
 b(iron,-2,1.17,1.49,.115,.12,.61)
 const lever=b(iron,-2.31,1.19,1.25,.65,.065,.065)
 const water=b(0x9deaff,-2,.71,1.74,.048,.86,.048)
 for(const s of [-1,1]){
  for(let j=0;j<13;j++){
   const x=s*(1.89+j*.21),z=.14+.18*Math.cos(j*8)
   oval(0x638932,x,.078,z,.29,.067,.23)
   if(j%2)oval(cream,x,.136,z,.053,.036,.061)
  }
  b(0x574638,s*5.33,1.7,1, .46,3.4,.45)
  for(let i=0;i<10;i++)oval(i%2?0x567e39:0x7f9839,s*5.33+Math.sin(i*2)*1.15,3.35+i*.19,1+Math.cos(i)*1.25,1.57,1.28,1.5)
 }
 stage('V')
 b(pine,0,-.09,0,7,.18,8)
 b(0x83533d,0,.012,2.65,2.32,.018,.98)
 sign('WELCOME',0,.03,2.64,1.57,.33).rotation.x=-Math.PI/2
 for(let i=-6;i<=6;i++)b(0x775538,i*.5,.002,0,.012,.005,8)
 b(0xf8dba3,0,1.88,-2.55,7,4,.2)
 for(const s of [-1,1])b(white,s*2.76,1.8,0,.16,3.8,5.2)
 b(sea,0,.46,-.83,5.36,.92,.8);b(pine,0,.94,-.83,5.47,.12,.96)
 for(let i=-2;i<=2;i++)b(0x38847a,i, .46,-.42,.89,.69,.05)
 for(let j=0;j<3;j++){
  b(pine,0,1.16+j*.53,-2.26,5.25,.09,.4)
  for(let i=0;i<16;i++){
   let x=-2.34+i*.31,y=1.39+j*.53
   b([red,cream,sea,0xe0a746][(j+Math.floor(i/3))%4],x,y,-2.23,.25,.35,.24)
   b(cream,x,y,-2.105,.18,.106,.01)
  }
 }
 sign('PICK & MIX',0,2.87,-2.38,1.95,.39,'#aa413b')
 for(let i=0;i<6;i++){
  const x=-1.61+i%3*.34,y=1.19+Math.floor(i/3)*.26
  b(cream,x,y,-.66,.33,.25,.06);b(0x7abade,x,y,-.62,.29,.21,.03)
  b(i%2?sea:0x497e48,x,y-.06,-.59,.29,.085,.02);b(red,x+.05,y,-.57,.06,.06,.02)
 }
 b(pine,1.34,1.08,-.7,1.39,.15,.57)
 for(let i=0;i<10;i++)oval(i%3?0xcf4431:0x97b543,.83+i%5*.25,1.23,-.55-Math.floor(i/5)*.24,.127,.13,.135)
 b(cream,0,1.16,-.98,.58,.32,.47);b(iron,0,1.34,-.98,.46,.12,.19)
 for(let i=0;i<2;i++){
  const x=i?1.62:-1.62
  b(iron,x,3.25,0,.027,1,.03);oval(0xf4b542,x,2.77,0,.36,.2,.36)
 }
 stage('Y')
 b(stone,0,.53,5.3,14,1.5,3.4)
 for(const s of [-1,1])b(white,s*4.47,-.45,1.6,5,3.4,5.2)
 for(let i=0;i<=8;i++){
  const z=-3.2+i*.8
  b(i%2?stone:0xb9b2a0,0,i*.16-.19,z,4,.38,.8)
  b(0xe1d4b9,0,i*.16-.028,z-.36,4,.056,.08)
  for(let s of [-1,1])b(stone,s*1.88,i*.16+.25,z,.36,.56,.797)
 }
 for(let s of [-1,1]){
  terrace(s*4.42,-1.49,-.69,4.92,s===1?white:0xeebb82)
  for(let i=0;i<4;i++)flowers(s*1.84,.93+i*.32,-1.5+i*1.6)
  b(iron,s*1.21,.9,-3.84,.058,6,.067)
  b(cream,s*1.21,2.88,-3.84,.69,.035,.05)
 }
 for(let i=0;i<8;i++)oval(0xfff8ef,-6+i,4.66+Math.sin(i)*.68,-22,2.21,1.51,1.4)
 b(0x378fa8,0,-.79,-20,77,.13,34)
 for(let i=0;i<54;i++)sparkles.push(b(0xbbeee9,7*Math.sin(i*43),-.71,-5-i*.32,.5,.01,.068))
 for(let i=0;i<4;i++){
  const boat=new T.Group();group.add(boat);boats.push(boat)
  boat.position.set(-4+i*2.5,-.57,-9-i%2*4)
  box(i%2?red:cream,0,0,0,1.85,.37,.75,boat)
  box(red,.18,2.62,0,.36,.18,.045,boat)
  box(iron,0,1.39,0,.041,2.8,.041,boat)
  box(cream,0,.26,0,1.09,.17,.61,boat)
 }
 for(let i=0;i<7;i++)oval(0x688d74,15-i*3,0,-27,6,1.5+Math.sin(i),4)
 return (id,t,pump)=>{
  for(const k in sets)sets[k].visible=id===k
  if(id==='U'){
   const active=t-pump<2
   water.visible=active;lever.rotation.z=active?.51*Math.sin(t*11):-.47
   flags.forEach((q,i)=>q.rotation.x=.26*Math.sin(t*3+i*.45))
  }
  if(id==='Y'){
   boats.forEach((q,i)=>q.rotation.z=.07*Math.sin(t*2+i))
   sparkles.forEach((q,i)=>q.scale.x=.43+.41*Math.sin(i*3+t*2))
  }
 }
}
