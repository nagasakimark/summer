// Rose Cottage, A–M in atlas.html. Each end is a visible threshold,
// walk-to point, arrival point and hit radius. Reverse trips share one row.
export const rooms={
 19:['Village green',0,0,0,0,'The shop is under the striped awning. Go right for the harbour.'],
 20:['Willow Stores',0,0,0,0,'Pick a card for Mum or choose an apple.'],
 21:['Quay steps',0,0,0,0,'Walk down to the boats or uphill to the green.'],
 4:['Mia’s room',0,1,.72,.148,'Follow the runner downstairs. The blue diary is on the desk.'],
 14:['The landing',2,0,.41,.165,'Mia’s room is west. Knock for Tom and Lucy.'],
 15:['Tom and Lucy’s room',2,1,.36,.174,'Try the cassette deck or look in the tin.'],
 5:['May’s kitchen',3,1,.45,.15,'Take the hall to reach the stairs. The stable door opens into the side yard.'],
 8:['The sitting room',3,3,.175,.198,'Try the TV. Go through the hall to the kitchen.'],
 16:['Front hall',2,2,.31,.174,'Take the stairs to the landing. Step outside through the green door.'],
 17:['The reading snug',2,3,.25,.195,'Look at the atlas on the table, or rest by the fire.'],
 12:['On the doorstep',1,1,.17,.15,'Stand up to walk to the apple tree.'],
 9:['Front garden',1,0,.72,.048,'The drive is below you. Follow the path round the house for the shed.'],
 13:['Apple tree swing',3,2,.13,.15,'Push off or get down onto the grass.'],
 10:['Kit’s shed',1,3,.48,.15,'Try the red toolbox and the boat.'],
 18:['Side yard',3,0,.48,.138,'Turn on the tap. Follow the stones for the lawn.'],
 11:['The drive',0,3,.58,.088,'Through the posts to the lane. The gate closes after tea.']
}
export const doors=[
 [[0,'Green ›',535,222,535,241,516,266,66],[19,'Lane',0,0,0,0,0,0,1]],
 [[19,'Shop',0,0,0,0,0,0,1],[20,'Green',0,0,0,0,0,0,1]],
 [[19,'Quay steps',0,0,0,0,0,0,1],[21,'Green',0,0,0,0,0,0,1]],
 [[21,'Harbour',0,0,0,0,0,0,1],[1,'‹ Steps',49,409,12,430,115,431,57]],
 [[4,'Landing ↓',193,449,202,455,205,406,68],[14,'Mia’s room',510,245,437,361,401,365,91]],
 [[14,'Knock',162,224,242,342,274,346,92],[15,'Landing',53,312,126,419,168,420,85]],
 [[14,'Downstairs ↓',314,443,310,454,324,415,74],[16,'Upstairs',426,161,152,292,143,309,76]],
 [[5,'Hall',104,450,112,452,116,411,64],[16,'Kitchen',310,271,326,398,328,420,76]],
 [[5,'Side yard',78,209,82,311,110,333,85],[18,'Kitchen',112,228,205,362,250,357,96]],
 [[8,'Hall ↓',413,451,420,460,395,437,62],[16,'Sitting room',513,226,448,407,411,411,95]],
 [[16,'Snug',167,227,220,405,258,406,83],[17,'Hall ↓',319,448,323,458,315,422,69]],
 [[16,'Step ↓',325,452,327,459,329,423,62],[12,'Inside',428,246,320,390,320,390,72]],
 [[12,'Stand up ↓',302,448,320,390,320,390,62],[9,'Doorstep',264,221,269,311,268,329,65]],
 [[8,'Garden ›',580,334,518,412,477,424,73],[9,'French doors',352,211,391,248,399,266,45]],
 [[18,'Garden',415,204,411,270,398,299,84],[9,'Side yard',101,252,185,319,213,322,70]],
 [[9,'Swing',493,328,465,368,439,375,65],[13,'Get down',231,264,320,390,320,390,79]],
 [[9,'Shed',600,149,529,217,511,217,74],[10,'Garden',94,232,124,353,158,378,92]],
 [[9,'Drive ↓',402,445,405,449,400,416,62],[11,'Garden ↓',285,446,291,458,299,420,69]],
 [[11,'Lane',320,127,307,198,307,225,78],[0,'Drive',195,239,238,350,235,372,57]]
]
export function period(min){
 return min<720?'Morning':min<1050?'Afternoon':min<1170?'Tea time':min<1275?'Dusk':'Night'
}
export const clock=min=>String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0')
export function paintRoom(c,images,id){
 let [,sheet,index]=rooms[id],im=images[sheet],w=im.width/2,h=im.height/2
 c.drawImage(im,index%2*w+3,Math.floor(index/2)*h+3,w-6,h-6,0,0,640,480)
 if(id===4){
  // The upper sash looks through the crown of Apple A.
  c.strokeStyle='#ece0c7';c.lineWidth=3
  for(let i=1;i<6;i++){
   let x=25+49*i,y=73-7.6*i
   c.beginPath();c.moveTo(x,y);c.lineTo(x+(6-i)*7,y+149);c.stroke()
  }
  for(let j=1;j<=3;j++){
   c.beginPath();c.moveTo(34+j*8,72+j*36);c.lineTo(332,23+j*36);c.stroke()
  }
 }
}
const lights={4:[490,161,389],5:[321,88,398],8:[366,44,350],10:[306,230,275],14:[320,48,300],15:[351,230,328],16:[320,115,318],17:[392,205,265]}
const lamps={9:[269,171,41],12:[451,73,86],13:[359,255,65]}
function glow(c,x,y,r,color){
 let g=c.createRadialGradient(x,y,1,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'rgba(255,171,67,0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function litSash(c,x,y,w,h){
 glow(c,x+w/2,y+h/2,w*1.8,'#ffbd5866')
 c.fillStyle='#ffd779ca'
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)c.fillRect(x+i*w/3,y+j*h/4,w/3-1.6,h/4-1.5)
}
// Light the entire composited shot, including animated layers and actors.
// A room light falls off before reaching exterior openings.
export function light(c,id,min,t,ate,plate){
 if(id===7)return
 const inside=lights[id],dusk=min>=1170,dark=min>=1275
 const level=dark?.83:dusk?.54:min>=1050?.27:min>=720?.11:0
 c.save()
 if(id===11&&(ate||min>=1110)){
  c.fillStyle='#e8e0bc'
  for(let j=0;j<10;j++)c.fillRect(287+7*j,131,5,38)
  for(let y of [139,159])c.fillRect(286,y,69,4)
 }
 if(level){
  const shade=inside&&dusk?c.createRadialGradient(...inside.slice(0,2),20,...inside):c.createLinearGradient(0,0,640,0)
  if(inside&&dusk){
   shade.addColorStop(0,'rgba(82,38,16,.19)')
   shade.addColorStop(.6,'rgba(37,27,53,.43)')
   shade.addColorStop(1,'rgba(9,20,50,'+level+')')
  }else{
   shade.addColorStop(0,dusk?'rgba(10,20,53,'+level+')':'rgba(119,52,16,'+level+')')
   shade.addColorStop(1,dusk?'rgba(13,26,65,'+level+')':'rgba(67,29,68,'+level+')')
  }
  c.fillStyle=shade;c.fillRect(0,0,640,480)
  if(!dusk)glow(c,76,160,370,'#ffb82e26')
 }
 if(inside&&dusk)glow(c,...inside,'#ffbb5738')
 if(id===12&&dusk){
  c.save();c.beginPath();c.rect(405,102,107,261);c.clip()
  c.globalAlpha=.65;c.drawImage(plate,0,0);c.globalAlpha=1
  glow(c,453,251,180,'#ffb3544a');c.restore()
 }
 if(lamps[id]&&min>=1230){
  let [x,y,r]=lamps[id]
  glow(c,x,y,r,'#ffbd52cf');glow(c,x,y+r*.83,r*.96,'#ffb95355')
  c.fillStyle='#ffedaa';c.beginPath();c.arc(x,y,r*.065,0,Math.PI*2);c.fill()
  for(let i=0;i<3;i++)c.fillRect(x+.24*r*Math.cos(t*2+i),y+.18*r*Math.sin(4*i+t*3),1.6,1)
  if(dark&&id===13)litSash(c,220,171,43,44)
  if(dark&&id===9)litSash(c,202,132,24,29)
 }
 if(id===13&&dark){
  for(let i=0;i<41;i++){c.fillStyle='rgba(255,253,215,'+(.52+.32*Math.sin(i+t))+')';c.fillRect((97*i*i+23*i+43)%640,(37*i*i+17*i+7)%53,1+i%3*.19,1+i%3*.19)}
 }
 c.restore()
}
// Window and open-door silhouettes in plate coordinates. Apply exterior
// light to them separately so the lamp never lights the orchard.
const openings={
 4:[[[21,70],[330,24],[330,167],[62,221]],[[613,117],[640,125],[640,252],[584,222]]],
 5:[[[38,121],[103,99],[103,262],[38,333]],[[108,109],[169,95],[169,191],[108,201]]],
 8:[[[582,108],[640,88],[640,397],[582,377]],[[497,132],[573,108],[573,360],[497,329]]],
 10:[[[43,92],[133,64],[133,275],[46,334]],[[293,39],[401,42],[401,144],[293,142]]],
 15:[[[81,38],[252,45],[252,227],[81,230]]],
 16:[[[139,111],[182,109],[182,220],[139,220]]],
 17:[[[114,37],[273,49],[273,226],[114,245]]]
}
export function exterior(c,id,m){
 if(m<1170||!openings[id])return
 c.save()
 if([4,15,17,10].includes(id)){
  const [x,y,rx,ry]=({4:[190,383,256,165],15:[262,454,248,123],17:[300,358,204,93],10:[284,184,180,53]})[id]
  c.save();c.translate(x,y);c.scale(rx,ry)
  const falloff=c.createRadialGradient(0,0,.34,0,0,1)
  falloff.addColorStop(0,m>=1275?'#17213ac9':'#27325886')
  falloff.addColorStop(1,'#17213a00')
  c.fillStyle=falloff;c.fillRect(-1,-1,2,2);c.restore()
 }
 c.shadowBlur=9;c.shadowColor='#0a102f9e'
 for(const pts of openings[id]){
  c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.closePath()
  c.fillStyle=m>=1275?'rgba(8,18,43,.84)':'rgba(24,40,82,.62)'
  c.fill()
 }
 c.restore()
}
