import * as T from 'three'
import {nearest} from './walk.js'

// World-space widths, heights and depths around the object marks in walk.js.
// Doors use thin thresholds, so the wall between two doors never picks either.
const sizes={'Mrs Bell':[.75,1,.68],Pump:[1.2,1.74,1.18],Cards:[1.07,.67,.34],Apples:[1.43,.46,.7],
 Cassette:[.162,.08,.135],Diary:[.308,.083,.238],Teddy:[.34,.44,.29],
 Jump:[.94,.33,1.87],Window:[1.24,1.23,.24],Tape:[.69,.35,.27],
 'Blue tin':[.165,.115,.128],Picture:[.88,.72,.17],Stove:[.86,.59,.62],
 TV:[.786,.63,.55],Clock:[.4,.4,.142],Lucy:[.49,1.04,.42],
 Raincoat:[.35,1.12,.89],Letterbox:[.316,.132,.152],
 Postcard:[.21,.04,.15],Atlas:[.262,.084,.222],Armchair:[.91,.95,.91],
 Washing:[4.89,1.21,.57],Football:[.41,.41,.41],
 Toolbox:[.695,.38,.408],Boat:[.72,.79,.34],Tom:[.48,1.14,.49],
 Car:[2.1,1.61,4.31],Tap:[.44,.51,.21],
 'Push off':[1.09,1.49,1.32],Rest:[1.03,1.02,.57]
}
const overrides={
 '4:Jump':[1.38,.48,6.09], '5:Stove':[1.65,1.06,.761],
 '17:Atlas':[1.963,.555,5.956],'17:Postcard':[2.526,.53,5.724],
 '12:Rest':[5.22,.4,8.11],'8:TV':[7.66,.74,4.42],
 '8:Lucy':[7.28,.76,6.37],'11:Car':[21.37,.56,18.2],
 '10:Tom':[23.49,.402,.739],'16:Letterbox':[5,.95,6.97]
}
// Special openings and their visible approach areas.
const portals={
 '19:0':[95.48,.7,2,.98,1.6,2.44],'19:21':[104.52,.7,2,.98,1.6,2.44],
 '20:19':[100,.19,2.78,2,.46,.6],
 '21:1':[100,.35,-3.55,3.5,.9,.59],'21:19':[100,1.45,3.55,3.5,.53,.59],
 '16:14':[4.55,1.05,2.66,.88,2.1,.82],
 '14:16':[5.45,.4,3.04,.87,1.08,.24],
 '9:12':[5,1,7.66,2.82,2.42,.95],
 '9:13':[19.19,1.23,18.25,1.5,3.2,2.7],
 '9:10':[22.32,1.1,1,5.82,2.68,4.39],
 '9:11':[21.37,.62,18.2,2.16,1.77,4.42],
 '9:18':[-.75,.94,7.12,1.56,2.26,.3],
 '12:9':[5,-.104,8.22,3,.25,.42],
 '11:0':[25.1,.59,24.2,3.67,1.69,.42],
 '10:9':[22.32,.91,3.05,1.4,2.1,.23]
}
function hitBox(r,p,base,ball){
 const key=r+':'+(p.target??p.name)
 let [,,x,y,z]=p.mark, size=sizes[p.name]
 if(portals[key]){
  ;[x,y,z,...size]=portals[key]
 }else if(p.target!==undefined){
  if(x===undefined)return null
  const side=Math.abs(x-p.u)>Math.abs(z-p.v)
  size=side?[.162,2.08,p.target===9?1.28:.841]:[1.01,2.08,.167]
  if(r===16&&p.target===5)x=4.094
  if(r===16&&p.target===17)x=4.094
  if(r===16&&p.target===8)x=5.905
 }else if(r===5&&p.name!=='Stove'){
  x=2.08;y=.737;z=2.643;size=[.86,.43,1.31]
 }else if(p.name==='Football'){
  x=ball.x;y=ball.y;z=ball.z
 }else if(overrides[key]){
  ;[x,y,z]=overrides[key]
 }
 if(!size||x===undefined)return null
 return new T.Box3().setFromCenterAndSize(new T.Vector3(x,y+base,z),new T.Vector3(...size))
}
export function pick(ray,scene,r,points,floor,ball,mia){
 const meshes=[]
 scene.traverseVisible(q=>{
  if(!q.isMesh||q.material.transparent||q===mia.shade)return
  meshes.push(q)
 })
 const hits=ray.intersectObjects(meshes,false)
 const surface=hits[0]
 if(!surface)return null
 const {point,distance}=surface
 let best,depth=Infinity
 const pt=new T.Vector3()
 for(const p of points){
  const box=hitBox(r,p,Math.max(floor,0),ball)
  if(!box||box.containsPoint(ray.ray.origin)||!ray.ray.intersectBox(box,pt))continue
  const d=pt.distanceTo(ray.ray.origin)
  if(d>distance+.035||d>=depth)continue
  depth=d;best=p
 }
 if(best)return best
 // A tap on a visible floor is a walk, never an action through furniture.
 if(r===21)floor=.16*Math.round((point.z+3.2)/.8)
 if(Math.abs(point.y-floor)>.098)return null
 const goal=nearest(r,point.x,point.z)
 if(Math.hypot(goal[0]-point.x,goal[1]-point.z)>(r===9?.75:.34))return null
 return goal
}
