// Plan 03. Units are metres. Each interaction has a standing mark and
// optionally a separate object centre for picking with the active camera.
export const views={4:'A',14:'B',15:'C',5:'D',8:'E',16:'F',17:'G',12:'H',9:'I',13:'J',10:'K',18:'L',11:'M'}
export const starts={4:[2.18,5.51],14:[5,4.6],15:[7.52,5.55],5:[1.06,3.06],8:[7.24,5.09],16:[5,5.32],17:[2.1,5.09],12:[5.26,8.09],9:[5,9.55],13:[19.19,18.25],10:[22.7,1.24],18:[-1.75,3.49],11:[24.94,20.07]}
const marks={
 4:{14:[3.42,4.62,4,1,4.55],Cassette:[2.96,6.12,2.729,.764,6.644],Diary:[2.16,6.18,2.47,.8,6.7],Teddy:[1.97,5.93,1.08,.81,6.54],Jump:[2.03,5.42,1.38,.61,5.78],Window:[2,6.25,2.1,1.5,7.1]},
 14:{4:[4.46,4.65,4.1,1,4.55],15:[5.55,4.52,5.9,1,4.55],16:[5.34,3.43,5.43,0,3.03],Picture:[4.98,6.04,5,1.36,7]},
 15:{14:[6.44,4.61,6,1,4.55],Tape:[7.75,6.19,7.87,.87,6.76],'Blue tin':[7.97,6.16,8.02,.793,6.66]},
 5:{16:[3.49,3.52,4,1,3.55],18:[.8,3.54,.45,1.3,3.53],Stove:[1.29,1.41,1.61,1.02,.79],seat:[1.69,1.62,2.08,.8,2.64]},
 8:{16:[6.42,4.64,6,1,4.55],9:[9.04,6.32,9.54,1,6.32],TV:[7.34,4.98,7.68,.73,4.63],Clock:[8.49,4.81,8.88,1.63,4.21],Lucy:[7.21,5.83,7.28,1,6.51]},
 16:{5:[4.47,3.55,4,1,3.56],14:[4.69,3.29,4.5,.9,1.8],8:[5.52,4.58,5.9,1,4.56],17:[4.45,4.54,4.1,1,4.53],12:[5,6.49,5,1,7],Raincoat:[4.69,5.61,4.24,1,5.5],Letterbox:[5.19,6.35,5,.96,7]},
 17:{16:[3.53,4.57,4,1,4.54],Postcard:[2.84,5.51,2.5,.53,5.73],Atlas:[2.12,5.26,2.17,.532,5.82],Armchair:[2.83,6.31,3.39,.53,6.32]},
 9:{12:[5,8.68,5,1,7.56],8:[10.61,6.71,10,1,6.4],18:[-.96,8.55,-1.34,.97,7.14],13:[16.22,16.81,19.2,.52,18.25],10:[16.68,8.56,22.38,1.04,3],11:[17.88,13.23,22,.72,16.33],Washing:[13.47,6.07,13.9,1.54,4.73],Football:[7.95,11.41,8.55,.02,11.49]},
 18:{5:[-.6,3.55,0,1,3.5],9:[-1.97,7.45,-1.86,0,8.08],Tap:[-1.99,4.74,-1.63,.91,5.13]},
 10:{9:[22.32,2.44],Toolbox:[21.73,.71,21.67,.93,-.07],Boat:[22.55,.68,22.71,1.04,-.21],Tom:[23.07,1.01,23.58,.75,.77]},
 11:{0:[25.1,23.56,25,1.04,24.23],9:[23.39,17.54,22,.25,15.4],Car:[22.88,19.72,21.44,.65,19.21]},
 12:{16:[5,8.09,5,.94,7.3],9:[5,8.09,5,0,8.45],Lucy:[5,8.09,4.58,.56,8.07]},
 13:{'Push off':[19.19,18.25,19.19,.72,18.25]}
}
export function position(r,name,target){
 const set=marks[r]
 return set[target??name]||set.seat||starts[r]
}
// Union of clear floor strips around furniture, including the passage
// between the breakfast chairs and the stable door.
const floors={
 4:[[1.11,4.37,3.62,4.96],[2,4.76,3.14,5.83],[1.99,5.72,2.25,6.33],[2.8,5.68,3.14,6.27]],
 5:[[.74,1.35,1.14,3.72],[.74,1.33,3.21,1.65],[3.04,1.36,3.26,3.73],[.74,3.29,3.72,3.73]],
 8:[[6.29,4.43,6.95,4.86],[6.99,4.83,8.72,4.988],[6.63,4.84,7.44,5.02],[7.04,4.86,7.47,5.91],[7.12,5.82,9.29,5.94],[8.51,4.91,8.76,5.89],[8.8,5.86,9.31,6.71]],
 9:[[-1.53,8.52,18,10.98],[3.1,9.27,18.37,16.83],[10.5,5.67,18.28,9.21],[9,12.34,16.44,17.45]],
 10:[[20.11,.63,24.66,2.54]],11:[[22.73,17.12,26.23,23.65]],
 14:[[4.36,3.32,5.62,6.22]],15:[[6.36,4.42,7.91,5.52],[6.87,4.79,7.98,6.24]],
 16:[[4.36,3.28,5.66,4.96],[4.57,4.85,5.39,6.56]],
 17:[[1.94,4.51,3.75,5.37],[1.13,5.36,1.51,6.67],[1.11,5.34,2.15,5.39],[1.35,6.29,2.85,6.7],[2.83,5.1,2.89,6.3],[2.81,5.13,3.62,5.63]],
 18:[[-2.27,2.8,-.41,3.81],[-2.27,3.3,-1.94,7.69]]
}
export function inside(r,x,z){
 return floors[r]?.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)
}
export function nearest(r,x,z){
 if(!floors[r])return starts[r]
 let best=Infinity,result
 for(const [a,b,c,d] of floors[r]){
  const u=Math.max(a,Math.min(c,x)),v=Math.max(b,Math.min(d,z)),distance=Math.hypot(u-x,v-z)
  if(distance<best){best=distance;result=[u,v]}
 }
 return result
}
// Shortest path through overlapping floor strips. Route through the centre
// of each overlap, then omit bends if the direct segment stays clear.
export function walkPath(r,x,z,u,v){
 const rects=floors[r]
 if(!rects)return []
 const seen=new Set(),queue=[]
 rects.forEach(([a,b,c,d],i)=>{if(x>=a&&x<=c&&z>=b&&z<=d){queue.push([i,[]]);seen.add(i)}})
 for(const [i,path] of queue){
  const [a,b,c,d]=rects[i]
  if(u>=a&&u<=c&&v>=b&&v<=d){
   const route=[[x,z],...path,[u,v]]
   for(let k=0;k<route.length-2;k++){
    for(let j=route.length-1;j>k+1;j--){
     const [l,m]=route[k],[h,n]=route[j],steps=Math.ceil(Math.hypot(l-h,m-n)*40)
     let clear=true
     for(let s=1;s<steps;s++)if(!inside(r,l+(h-l)*s/steps,m+(n-m)*s/steps)){clear=false;break}
     if(clear){route.splice(k+1,j-k-1);break}
    }
   }
   return route.slice(1)
  }
  rects.forEach(([e,f,g,h],j)=>{
   if(seen.has(j)||e>c||g<a||f>d||h<b)return
   seen.add(j)
   queue.push([j,[...path,[(Math.max(a,e)+Math.min(c,g))/2,(Math.max(b,f)+Math.min(d,h))/2]]])
  })
 }
 throw Error('Disconnected walkable floor in '+r)
}

