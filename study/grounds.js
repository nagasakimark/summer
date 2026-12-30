import * as T from 'three'
import details from './garden.png'
import atlas from './grounds.png'

// Metres from the NW corner. The garden surface is one step below the hall.
export async function grounds({scene,box,cyl,blob,obj,mat,finish,texture,plaster,woodgrain,carpet,cream,oak,walnut,green,sage,iron,ivory,brass,rnd,shade}){
 const sheet=new Image();sheet.src=atlas;await sheet.decode()
 const [clouds,,slate]=[0,1,2,3].map(i=>texture(512,(p,n)=>{
  const s=sheet.width/2
  p.drawImage(sheet,(i%2)*s+3,Math.floor(i/2)*s+3,s-6,s-6,0,0,n,n)
 }))
 const art=new Image();art.src=details;await art.decode()
 const [masonry,grass,earth,foliage]=[0,1,2,3].map(i=>texture(512,(p,n)=>{
  const s=art.width/2
  p.drawImage(art,(i%2)*s+2,Math.floor(i/2)*s+2,s-4,s-4,0,0,n,n)
 }))
 const {sin,cos,PI}=Math
 const start=scene.children.length
 const root=new T.Group(),ground=-.22
 const granite=finish(plaster,2,1,0x938e81),bark=finish(woodgrain,1,2,0x644331),chalk=mat(0xfff9e6)
 const leaves=[0x799074,0xaec37f,0xe5ea98,0x617b65].map(c=>finish(foliage,2,1,c))
 clouds.wrapS=T.MirroredRepeatWrapping
 const dome=new T.SphereGeometry(52,48,30),uv=dome.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*4+.096,Math.max(.02,Math.min(.995,(uv.getY(i)-.475)*3.9)))
 const sky=new T.MeshBasicMaterial({map:clouds,side:T.BackSide,fog:false})
 const globe=obj(dome,sky,10,0,9);globe.castShadow=false
 function beam(m,a,b,w,top=w){
  const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v)
  v.addScaledVector(d,.5)
  const q=cyl(m,v.x,v.y,v.z,w,d.length(),top)
  q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return q
 }
 // Lay all paths into one painted lawn. Their worn edges meet at junctions.
 const paths=[
  [[[5,7.66],[5,10.7],[5.83,12],[8,12.75],[15.6,12.98],[19.8,13.2]],1.06],
  [[[.1,3.55],[-1.94,3.55],[-1.94,8.72],[.4,9.26],[5,9.36]],.83],
  [[[10,6.31],[13.5,7.91],[16,9.1],[15.57,13],[17.53,18.29]],.78],
  [[[16,9.1],[20.74,3.01]],.91],
  [[[20.8,13.2],[24.98,13.2],[25.1,24.9]],3.08],
  [[[21.38,13.4],[21.38,19.4]],2.65]
 ]
 const gravel=finish(carpet,3,1,0xc6baa2)
 const lawn=texture(2048,(p,n)=>{
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)p.drawImage(grass.image,i*342,j*342,343,343)
  p.fillStyle='#61835938';p.fillRect(0,0,n,n)
  p.scale(64,64);p.translate(3.1,5)
  p.lineJoin=p.lineCap='round'
  const dust=p.createPattern(earth.image,'repeat')
  dust.setTransform(new DOMMatrix().scale(.006))
  p.shadowColor='#bcad6c';p.shadowBlur=9
  for(const [points,w] of paths){
   p.beginPath();for(const [x,z] of points)p.lineTo(x,z)
   for(const [a,c] of [[1.28,'#d6b17232'],[1.09,'#cda76d6a'],[.93,dust]]){
    p.lineWidth=w*a;p.strokeStyle=c;p.stroke()
   }
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    const dist=Math.hypot(u-x,v-z)
    for(const side of [-1,1])for(let k=0;k<dist*24;k++){
     const f=k/(dist*24),radius=w*(.446+.052*sin(k*.178)+.048*rnd())
     p.fillStyle=rnd()<.72?dust:'#92a44582'
     p.beginPath()
     p.arc(x+f*(u-x)+side*(z-v)/dist*radius,z+f*(v-z)+side*(u-x)/dist*radius,.024+rnd()*.103,0,2*PI);p.fill()
    }
    for(let j=0;j<440;j++){
     const f=rnd(),r=w*Math.sqrt(rnd())*.678,a=rnd()*6.28
     p.shadowBlur=0;p.fillStyle=['#8a86315e','#a58a5454','#ffebbd8c','#f6ecc977'][j%4]
     p.fillRect(x+(u-x)*f+r*sin(a),z+(v-z)*f+r*cos(a),.027+rnd()*.087,.018+rnd()*.044)
    }
   }
  }
  for(let [x,z,r] of [[1.6,12,3.39],[17.4,18,4],[21.48,18,3],[3,8,2],[8.2,8,2.5],[22,3,3]]){
   const g=p.createRadialGradient(x,z,.19,x,z,r)
   g.addColorStop(0,'#1e2726ad');g.addColorStop(1,'#25271600')
   p.fillStyle=g;p.fillRect(x-r,z-r,r*2,r*2)
  }
 })
 const lawnPlane=obj(new T.PlaneGeometry(32,32),mat(0xf7f2df,lawn),12.9,-.22,11)
 lawnPlane.rotation.x=-PI/2;lawnPlane.castShadow=false
 box(granite,5,-.125,3.75,10,.19,7.5)
 box(granite,5,-.11,7.825,3,.22,.65)
 // Gables, slate courses, ridge and terracotta pots.
 function roof(x,z,w,d,y,rise){
  const run=d/2+.183,len=Math.hypot(rise,run)
  for(const sign of [-1,1]){
   const surface=finish(slate,w/4.3,len/2.54)
   const q=box(surface,x,y+rise/2,z+sign*run/2,w+.33,.132,len)
   q.rotation.x=Math.atan2(sign*rise,run)
   if(sign<0)q.rotation.y=PI
   box(iron,x,y-.05,z+sign*run,w+.38,.103,.126)
  }
  cyl(0x514e47,x,y+rise+.051,z,.095,w+.32).rotation.z=PI/2
  const shape=new T.Shape()
  shape.moveTo(-run,0);shape.lineTo(0,rise);shape.lineTo(run,0);shape.closePath()
  const g=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false})
  obj(g,w>7?cream:sage,x-w/2,y-.045,z).rotation.y=PI/2
 }
 roof(5,3.75,10,7.5,4.85,2.32)
 for(const x of [.39,9.61]){
  box(cream,x,6.88,3.75,.725,1.91,.918)
  box(granite,x,7.797,3.75,.851,.185,1.01)
  for(const z of [3.54,3.96]){
   cyl(0xa74f32,x,8.09,z,.158,.425,.128)
   cyl(0x8a4530,x,8.297,z,.148,.07)
   cyl(iron,x,8.334,z,.116,.008)
  }
  cyl(iron,x,2.356,7.559,.052,4.79)
  for(const h of [.36,2.32,4.37])cyl(iron,x,h,7.559,.074,.062)
 }
 const glass=new T.MeshBasicMaterial({color:0x546e75,transparent:true,opacity:.49})
 for(const x of [2.1,7.9])for(const y of [0,2.52]){
  box(granite,x,y+.851,7.372,1.43,.092,.478)
  box(granite,x,y+2.109,7.49,1.46,.144,.084)
  for(let j=0;j<3;j++)for(const s of [-1,1])box(granite,x+s*.671,y+1.11+j*.366, .011+7.5,.161,.349,.071)
  box(glass,x,y+1.47,7.256,1.163,1.122,.01).castShadow=false
  for(const u of [-1,1])box(chalk,x+u*.582,y+1.47,7.329,.066,1.15,.075)
 }
 const door=new T.Group();door.position.set(4.52,0,7.05)
 const panel=(m,x,y,z,w,h,d)=>box(m,x,y,z,w,h,d,door)
 panel(green,.48,1.025,.045,.96,2.05,.09)
 for(const sign of [-1,1]){
  for(let x of [.263,.697])for(let y of [.497,1.493]){
   panel(sage,x,y,.045+sign*.052,.352,.735,.036)
   panel(green,x,y,.045+sign*.078,.279,.649,.025)
  }
  panel(brass,.48,.991,.045+sign*.077,.315,.092,.044)
  panel(iron,.48,.988,.045+sign*.102,.248,.027,.008)
  panel(brass,.869,.911,.045+sign*.098,.071,.074,.122)
 }
 for(let s of [-1,1])box(ivory,5+s*.49,1.02,7.386,.066,2.05,.19)
 box(granite,5,2.118,7.51,1.405,.134,.254)
 const lamp=new T.MeshBasicMaterial()
 box(iron,5,2.56,7.62,.048,.077,.298)
 cyl(iron,5,2.525,7.768,.206,.152,.064)
 cyl(lamp,5,2.312,7.768,.105,.27,.161)
 cyl(iron,5,2.166,7.768,.13,.047)
 for(const i of [-1,1])beam(iron,[5+i*.094,2.17,7.82],[5+i*.141,2.45,7.82],.014)
 const plaque=texture(256,p=>{
  p.fillStyle='#203d42';p.fillRect(0,0,256,256);p.strokeStyle='#f6dfab';p.lineWidth=5;p.strokeRect(7,10,242,236)
  p.scale(1,2.1);p.font='bold 28px Georgia';p.fillStyle='#fff4d5';p.textAlign='center';p.fillText('Rose Cottage',128,71,225)
 })
 box(mat(0xffffff,plaque),6.584,1.516,7.541,.676,.213,.063)
 box(iron,10.053,2.358,3.718,.093,4.789,.09)
 box(sage,10.066,.804,6.855,.09,1.59,.164)
 for(let i=0;i<4;i++)border(10.43,1.29+i*.926,.617,.876,i%2)
 // West lean-to leaves the kitchen door clear.
 box(sage,-.72,.889,5.58,1.44,2.22,3.07)
 box(finish(slate,1,1),-.75,2.166,5.58,1.74,.144,3.39).rotation.z=.29
 box(green,-.72,.768,7.128,.953,1.97,.072)
 for(let h of [.024,1.48])box(oak,-.72,h,7.176,1,.089,.04)
 box(oak,-.72,.756,7.183,.088,1.697,.034).rotation.z=-.522
 cyl(iron,-.302,.718,7.245,.052,.079).rotation.x=PI/2
 box(iron,-1.452,1.102,5.106,.29,.047,.072)
 cyl(0x989b94,-1.74,.004,5.106,.157,.445,.217)
 const stream=cyl(0x99cfdb,-1.63,.67,5.106,.014,.845);stream.visible=false
 const bucket=cyl(0x4b6868,-1.74,.227,5.106,.199,.012)
 // Old garden wall. Map each face by its actual length, including the returns.
 const brickCache=new Map()
 function brick(x,y,z,w,h,d){
  const side=(u,v)=>{
   const key=u+'x'+v
   if(!brickCache.has(key))brickCache.set(key,finish(masonry,u/1.04,v/1.04))
   return brickCache.get(key)
  }
  const q=box(granite,x,y,z,w,h,d)
  q.material=[side(d,h),side(d,h),granite,granite,side(w,h),side(w,h)]
 }
 function boundary(x,z,w,d){
  const horizontal=w>d,length=Math.max(w,d),runs=Math.ceil(length/3.4)
  const at=(s,y,a,b,c)=>brick(x+(horizontal?s:0),y,z+(horizontal?0:s),horizontal?a:c,b,horizontal?c:a)
  at(0,.416,length,1.272,.287)
  for(let j=0;j<runs;j++){
   const s=length*(j/runs-.5)
   at(s,.499,.421,1.438,.451)
   box(granite,x+(horizontal?s:0),1.248,z+(horizontal?0:s),.488,.096,.488)
  }
  const count=Math.ceil(length/.817)
  for(let j=0;j<count;j++){
   const s=length*((j+.5)/count-.5)
   box(j%3===0?stoneCap:granite,x+(horizontal?s:0),1.091,z+(horizontal?0:s),horizontal?length/count-.01:.351,.089,horizontal?.351:length/count-.01)
  }
  for(let i=.4;i<length-.41;i+=.8+rnd()*.85){
   let depth=.77,at=i-length/2
   const a=x+(horizontal?at:x<0?-depth:depth),b=z+(horizontal?z<0?-depth:depth:at)
   blob(leaves[i%2>1?0:1],a,.7+rnd()*.35,b,.853, .6+rnd()*.51,.909)
   if(rnd()<.51)blob(leaves[0],a+(x<0?.91:-.91)*!horizontal,-.003,b+(z<0?.91:-.91)*horizontal,.295,.399,.336)
  }
 }
 const stoneCap=finish(plaster,1,1,0xa3927d)
 boundary(12.87,-1.93,31.7,1.01);boundary(-2.963,11,.76,26.55);boundary(28.87,11,.93,26.4)
 boundary(10.196,24.25,26.15,1);boundary(27.8,24.25,2.31,1)
 for(let i=0;i<18;i++){
  const x=-20+i*3.71
  blob(leaves[i%3],x,.27,-7-rnd()*4,5.9,3+rnd()*4,4.9)
  blob(leaves[i%3],-7-rnd()*3,.33,x,5,2.56+rnd()*3,4)
 }
 function tree(x,z,big){
  const y=big?3.87:3.31
  beam(bark,[x,ground,z],[x-.16,y-.74,z],.323,.19)
  for(let j=0;j<9;j++){
   const a=j*2.4,u=x+cos(a)*(1.36+rnd()*.65),v=z+sin(a)*1.53
   beam(bark,[x-.1,y-1.86,z],[u,y+.146,v],.115,.048)
   for(let k=0;k<3;k++){
    const dx=u+cos(k*2.1)*.62,dz=v+sin(k*2.1)*.646
    blob(leaves[k],dx,y+k*.59+rnd()*.37,dz,1.05,.822,1.147)
    if(k===0)blob(0xbe5630,dx,y-.377,dz,.073)
    for(let m=0;m<3;m++)blob(leaves[(j+k)%3],dx+cos(m*2.1)*.996,y+k*.59+.324*sin(j)+rnd()*.664,dz+sin(m*2.1)*.912,.581,.536,.67)
   }
  }
  blob(leaves[2],x,y+1.67,z,1.89,1.04,1.72)
  shade(x,z,6,5,-.198)
  for(let i=0;i<5;i++)beam(bark,[x,.165,z],[x+(.54+.12*sin(i))*sin(1.3*i),ground,z+.57*cos(1.3*i)],.146,.022)
 }
 tree(1.56,12.08,false);tree(17.4,18.25,true)
 const rope=new T.Group();rope.position.set(19.19,2.97,18.25)
 beam(bark,[17.23,2.37,18.25],[20.12,3.193,18.25],.155,.092)
 for(const s of [-1,1]){
  const q=cyl(0xcaac72,0,0,0,.019,2.94)
  rope.add(q);q.position.set(.361*s,-1.276,0)
 }
 box(oak,0,-2.695,0,.926,.076,.351,rope)
 // Workshop, with a separate hinged door, workbench and red toolbox.
 box(sage,22.325,1.02,-.91,5.65,2.473,.124)
 for(let x of [19.526,25.106])box(sage,x,1.02,1,.13,2.473,4)
 box(oak,22.31,-.18,1,5.65,.129,4)
 for(let x of [20.567,24.041])box(sage,x,1.022,3,2.14,2.477,.128)
 box(green,22.3,2.1,3,1.4,.301,.129)
 roof(22.32,1,5.73,4,2.27,.97)
 box(walnut,22.328,.678,-.216,3.1,.148,.917)
 for(let s of [-1,1])box(oak,22.3+s*1.42,.284,-.21,.09,.85,.83)
 box(0xb22d25,21.67,.897,-.07,.67,.311,.367)
 box(iron,21.67,1.09,-.07,.286,.076,.047)
 box(ivory,22.62,.811,-.217,.62,.132,.197)
 cyl(walnut,22.62,1.152,-.217,.013,.656)
 const toySail=obj(new T.ConeGeometry(.219,.513,3),0xc53927,22.78,1.166,-.217)
 for(let x of [20.96,23.68])box(walnut,x,1.416,-.801,.097,.988,.122)
 box(oak,22.32,1.76,-.701,3.379,.073,.371)
 for(let j=0;j<5;j++){
  const x=21.1+j*.255
  cyl(j%2?iron:ivory,x,1.923,-.71,.106,.241)
  cyl(j%2?0x9a2f2e:0x205375,x,1.941,-.71,.109,.14)
 }
 box(iron,21.67,.974,.119,.079,.076,.022)
 box(walnut,22.311,.222,-.813,3.12,.13,.085)
 const shedDoor=new T.Group();shedDoor.position.set(21.627,0,3.11)
 box(green,.689,.904,0,1.378,2.092,.105,shedDoor)
 for(let y of [.103,1.711])box(oak,.689,y,.056,1.36,.102,.059,shedDoor)
 for(const x of [20.531,24.11]){
  box(walnut,x,1.17,3.111,1.46,1.046,.116)
  box(glass,x,1.17,3.177,1.287,.872,.036)
  box(cream,x,1.166,3.22,.051,.964,.042)
  box(cream,x,1.16,3.205,1.37,.057,.051)
  box(walnut,x,.59,3.173,1.535,.106,.26)
 }
 box(oak,.696,.916,.081,1.873,.122,.042,shedDoor).rotation.z=-.919
 box(iron,1.26,.882,.093,.068,.187,.085,shedDoor)
 for(let j=0;j<11;j++){
  for(let x of [20.568,24.046])box(green,x,-.117+j*.219,3.07,2.102,.016,.016)
  box(green,19.45,-.117+j*.219,1,.025,.016,3.938)
 }
 for(let x of [19.873,24.662])border(x,3.52,.48,.546,true)
 // Bound gravel drive, gates and the family estate car.
 const waterStart=scene.children.length
 const sea=new T.MeshBasicMaterial({color:0x358fbe})
 box(sea,25,-1.015,44,85,.1,38)
 for(const x of [17.58,32.62])blob(leaves[0],x,.41,27.9,6.038,1.949,3.92)
 for(let j=0;j<44;j++)box(new T.MeshBasicMaterial({color:0xa5dfe0}),21+rnd()*8,-.961,30+rnd()*19,.18+rnd()*.79,.008,.08)
 const waterMeshes=scene.children.slice(waterStart)
 box(gravel,25,-.756,26.74,3.228,.096,5.3).rotation.x=.204
 const sail=obj(new T.ConeGeometry(.416,1.029,3),ivory,24.725,-.346,34)
 const hull=box(0xb03f32,24.716,-.899,34,1.15,.156,.214)
 const gates=[]
 for(const s of [-1,1]){
  const x=25.1+s*1.653
  box(granite,x,.598,24.23,.365,1.638,.395)
  const gate=new T.Group();gates.push(gate);gate.position.set(x,0,24.226)
  for(let j=0;j<5;j++)box(ivory,-s*.802,.054+j*.207,0,1.584,.085,.077,gate)
  box(ivory,-s*.798,.478,.051,1.578,.073,.052,gate).rotation.z=s*.479
  for(let j=0;j<3;j++)box(ivory,-s*(.104+j*.718),.496,0,.105,1.178,.093,gate)
 }
 const car=mat(0x1b5847),windscreen=mat(0x7196a4)
 box(car,21.37,.348,18.2,1.83,.716,4.149)
 box(windscreen,21.37,.948,17.84,1.672,.603,2.68)
 box(car,21.37,1.266,17.84,1.751,.104,2.827)
 for(let s of [-1,1]){
  for(let z of [16.86,19.501]){
   cyl(iron,21.37+s*.921,.104,z,.331,.183).rotation.z=PI/2
   cyl(granite,21.37+s*1.024,.104,z,.177,.037).rotation.z=PI/2
  }
  for(let z of [16.54,17.83,19.129])box(car,21.37+s*.819,.958,z,.063,.56,.092)
  box(ivory,21.37+s*.648,.475,20.288,.368,.179,.037)
 }
 box(iron,21.37,.489,20.303,.752,.242,.053)
 box(ivory,21.37,.236,20.403,.53,.121,.038)
 box(iron,21.37,.163,20.31,1.903,.138,.13)

 // Banks of hydrangeas and a climbing rose along the door.
 function border(x,z,w,h,pink){
  blob(leaves[0],x,ground+h*.42,z,w,h*.622,w*.712)
  for(let i=0;i<14;i++){
   const a=i*2.4,dx=x+w*cos(a)*.764,dz=z+sin(a)*w*.482,dy=ground+h*(.4+rnd()*.562)
   blob(leaves[i%3],dx,dy,dz,.256,.19,.234)
   if(pink&&i%2)for(let k=0;k<6;k++)blob([0xf6a6aa,0xc6688e,0xe4a0c5,0xd57198][(i+k)%4],dx+.083*sin(k*2.4),dy+.131+.066*cos(k*2.4),dz+.118+.043*cos(k),.085,.083,.092)
  }
 }
 for(let x of [.857,2.149,6.986,8.621,9.636])border(x,7.954,.66,.764,true)
 cyl(0x325c8b,3.17,.037,7.976,.265,.514,.376)
 cyl(0x2d5687,3.17,.304,7.976,.405,.076)
 border(3.178,7.977,.349,1.046,true)
 for(let j=0;j<46;j++){
  const a=j/45*PI,x=5-1.113*cos(a)+.057*sin(11*a),y=.103+2.77*sin(a)
  blob(leaves[j%3],x,y,7.584,.068+rnd()*.089,.148,.103)
  for(let k=0;k<3;k++)blob(leaves[(k+j)%3],x+.138*cos(3.7*j+k),y+.106*sin(3.7*j+k),7.594,.091,.047,.06).rotation.z=sin(j+k)
  if(j%4===0||j%5===2)for(let k=0;k<6;k++)blob([0xb52546,0xd54b52,0xed7475,0x9f1633,0xe26972,0xae2648][k],x+.034*cos(k*1.257),y+.034*sin(k*1.257),7.685+k*.005,.032+.009*sin(j))
 }
 for(let j=0;j<18;j++)border(1.8+j*1.19,22.65+rnd(),.671,.413,j%4===1)
 const wash=[]
 for(const x of [11.75,16.6])cyl(iron,x,.906,4.73,.046,2.27)
 beam(iron,[11.75,1.982,4.73],[16.6,1.982,4.73],.009)
 for(let j=0;j<5;j++){
  const g=new T.Group()
  g.position.set(12.289+j*.902,1.975,4.73)
  box(j%2?sage:ivory,0,-.496,0,.787,.996,.015,g)
  wash.push(g)
 }
 const lights=new T.PointLight(0xffb254,0,5.4,1.64);lights.position.set(5,2.16,7.962)
 for(let i=0;i<5;i++)box(oak,-1.459,.951,4.142+i*.681,.041,2.314,.05)
 for(let i=0;i<6;i++)box(oak,-.066,.268,3.158+i*.142,.036,1.406,.019)
 box(brass,-.112,.821,3.77,.089,.045,.178)
 for(let i=0;i<4;i++)box(granite,-1.927,-.209,4.262+i*.972,.624,.034,.514).rotation.y=i*.13
 // A few clover and buttercup patches, instanced to keep the draw count low.
 const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0xffffff),840)
 const pose=new T.Object3D()
 let count=0
 for(const [x,z] of [[2,10],[7.5,9],[3,13],[10,14],[16,16],[24,22],[18,4]]){
  for(let j=0;j<20;j++){
   const a=x+rnd()*1.75,b=z+rnd()*1.1
   for(let k=0;k<6;k++){
    pose.position.set(a+.026*cos(k*1.257),-.167+.01*(k===5),b+.026*sin(k*1.257))
    pose.scale.set(.022,.014,.023);pose.updateMatrix()
    flowers.setMatrixAt(count,pose.matrix)
    flowers.setColorAt(count++,new T.Color(k===5||j%3===0?0xf7be35:0xfff4d3))
   }
  }
 }
 scene.add(flowers)
 const groups=[door,rope,shedDoor,...wash,...gates,lights]
 for(let q of scene.children.slice(start))root.add(q)
 root.add(...groups);scene.add(root)
 let swing=false,unlatched=false,workshop=false
 function action(id){
  if(id==='J')swing=!swing
  if(id==='M')unlatched=!unlatched
  if(id==='K')workshop=!workshop
 }
 const labels=()=>({J:swing?'Stop swing':'Push swing',M:unlatched?'Close gate':'Open gate',K:workshop?'Close shed':'Open shed'})
 function light(id,night){
  root.visible='HIJKLM'.includes(id)
  for(const q of waterMeshes)q.visible=id==='M'
  if(!root.visible)return
  lights.intensity=night?4.8:0
  lamp.color.set(night?0xffdb78:0xefd7a3)
  glass.color.set(night?0xffb563:0x546e75);glass.opacity=night?.69:.41
  sky.color.set(night?0x444470:0xffffff)
  sea.color.set(night?0x193245:0x358fbe)
  door.rotation.y=id==='H'?1.42:0
 }
 function tick(t,state){
  if(!root.visible)return
  sail.position.x=hull.position.x=24.74+.67*sin(t*.12)
  if(state){stream.visible=state.t-state.drip<1.53;unlatched=state.r===11&&!state.ate&&state.minutes<1110;workshop=state.r===10;toySail.material=state.carved?redSail:ivory;bucket.position.y=state.watered?.227:.04}
  if(state)rope.rotation.x=state.travel*.55
  else rope.rotation.x+=((swing?.54*sin(t*1.885):.022*sin(t*1.8))-rope.rotation.x)*.19
  wash.forEach((q,i)=>q.rotation.x=.159+.131*sin(t*1.9+i*.749))
  shedDoor.rotation.y+=((workshop?-1.704:0)-shedDoor.rotation.y)*.136
  gates.forEach((q,i)=>q.rotation.y+=((unlatched?(i?-1:1)*1.54:0)-q.rotation.y)*.142)
 }
 const redSail=mat(0xc53927)
 return {rope,light,action,labels,tick,atBench:()=>workshop&&shedDoor.rotation.y < -1.38}
}
