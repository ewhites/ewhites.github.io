// Bathroom simulation on posts/why-bathroom-sizes-are-sexist.html. The queue model is in bathroom-model.js.
(() => {
const $=i=>document.getElementById('bs-'+i),S=BathroomModel,RED='#d40000',WALL='#111',GRAY='#888',SPEED=8;
// The best split is the one with the shortest wait for whichever side waits longer.
const VIEW={large:{best:62,to:65,seed:212,at:200,who:'350-person event'},medium:{best:59,to:59,seed:1044,at:240,who:'Restaurant with 100 guests'},small:{seed:1023,at:300,who:'Café with 50 guests'}};
// Average waits in seconds [women, men] over at least 1,200 random crowds, worked out ahead of time so the slider is instant.
// large and medium: one pair per percent, starting at 40. small: separate rooms, then shared. Rerun BathroomModel.many() if the model changes.
const WAITS={large:[[683,25],[683,25],[510,25],[510,42],[510,42],[511,42],[511,42],[391,42],[391,51],[391,51],[391,51],[391,51],[303,79],[303,79],[303,79],[303,79],[303,126],[235,125],[235,125],[235,125],[235,125],[235,203],[182,202],[182,202],[182,201],[182,201],[182,358],[140,357],[140,357],[140,356],[140,516]],medium:[[958,8],[284,8],[285,35],[285,35],[286,35],[286,35],[287,35],[287,35],[287,35],[288,35],[88,35],[88,63],[88,63],[88,63],[89,63],[89,63],[89,63],[89,62],[89,62],[27,62],[27,674],[27,674],[28,673],[28,672],[28,671],[28,671],[28,670],[28,669],[9,668]],small:[[213,127],[96,97]]};
// Women make 54.6% of the visits in an evenly mixed crowd (they go a little more often), so the average for everyone leans their way.
const WOMEN=.546;
let size='large',z=S.SIZES.large;const kept={large:50,medium:59};
// Restroom symbols on a 24 x 52 grid, legs drawn separately so they can step.
const BODY={w:new Path2D('M12 0a5 5 0 1 0 .01 0zM8.5 11.5h7q2 0 2.6 2L22.5 28l-2.8 1L16.2 18.5 20 36H4L7.8 18.5 4.3 29 1.5 28 5.9 13.5q.6-2 2.6-2z'),m:new Path2D('M12 0a5 5 0 1 0 .01 0zM7 11.5h10q4 0 4 4V31h-3V17h-1v18H7V17H6v14H3V15.5q0-4 4-4z')};
let wide=true,tall=3.5,sim,end,clock=200,last=0,timer=0,snap=true,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const share=()=>+$('split').value/100,mmss=s=>{s=Math.round(s);return s<60?s+' sec':Math.floor(s/60)+' min'+(s%60?' '+s%60+' sec':'')};
function person(g,c,s=tall){const k=s/52;g.save();g.translate(c.x-12*k,c.y+tall/2-s);g.scale(k,k);g.fillStyle=RED;g.fill(BODY[c.sex]);
 const a=c.moving?Math.sin(c.step*2.4):0,l=c.sex==='w'?8:7,top=c.sex==='w'?35:34,len=52-top;
 g.fillRect(l,top,c.sex==='w'?3:4,len-Math.max(0,a)*7);g.fillRect(c.sex==='w'?13:13,top,c.sex==='w'?3:4,len-Math.max(0,-a)*7);g.restore()}
function wheelchair(g,c){const k=tall/52;g.save();g.translate(c.x-14*k,c.y-tall/2);g.scale(k,k);g.strokeStyle=g.fillStyle=RED;g.lineCap=g.lineJoin='round';
 g.beginPath();g.arc(11,6,5,0,7);g.fill();g.lineWidth=5;g.beginPath();g.moveTo(11,14);g.lineTo(12,30);g.lineTo(23,30);g.lineTo(27,45);g.stroke();g.lineWidth=3.5;g.beginPath();g.moveTo(11,20);g.lineTo(21,21);g.stroke();g.beginPath();g.arc(12,38,11,-.35,4.3);g.stroke();g.restore()}
function figure(g,c){const o=tall*.18;
 if(c.who==='wheel')wheelchair(g,c);
 else if(c.who==='care'){person(g,{...c,x:c.x+o});person(g,{...c,x:c.x-o})}
 else if(c.who){person(g,{...c,x:c.x-o*.8});person(g,{...c,x:c.x+o*1.2},tall*.6)}
 else person(g,c)}
// Room feet (u from the plumbing wall, y in from the front wall) to drawing feet. The second room is the mirror image.
// Wide screens show the plan lying on its side, phones show it upright.
const at=(side,[u,y])=>{const v=side?z.W+z.chase+u:z.W-u;return wide?[z.out+y,v]:[v,z.long-y]};
// Position along a list of points after walking for a given time.
function along(pts,time){let d=time*S.SPEED;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],q=Math.abs(bx-ax)+Math.abs(by-ay);if(d<=q)return[ax+(bx-ax)*(q?d/q:1),ay+(by-ay)*(q?d/q:1)];d-=q}return null}
function target(c,slot){
 const t=clock;if(t<c.t)return null;if(t<c.enter)return slot;
 const rm=c.rm,f=c.f,R=rm.route,go=(q,t0)=>{const v=along(q,t-t0);return v&&at(rm.side,v)},stay=q=>at(rm.side,q),k=rm.sinks[c.snk];
 if(t<c.sit)return go(R.enter(f),c.enter)||stay(R.enter(f).at(-1));
 if(t<c.up)return stay(R.enter(f).at(-1));
 if(!c.wash)return go(R.leave(f),c.up);
 const sink=R.toSink(f,k).at(-1);
 if(t<c.reach)return go(R.toSink(f,k),c.up);
 if(t<c.washAt)return stay([sink[0]+(sink[0]>5?-2:2),sink[1]]);
 if(t<c.done)return stay(sink);
 if(t<c.dryAt)return go(R.dry(k),c.done);
 if(t<c.dried)return stay(rm.towel);
 return go(R.out(),c.dried)}
function room(g,rm,busy,taken){
 const L=rm.len,W=rm.W,D=S.DEEP,A=(u,y)=>at(rm.side,[u,y]);
 const pen=(w,c)=>{g.lineWidth=w;g.strokeStyle=c},line=(...q)=>{g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(...A(q[i],q[i+1]));g.stroke()};
 const box=(u,y,a,b)=>line(u,y,u+a,y,u+a,y+b,u,y+b,u,y),oval=(u,y,a,b)=>{g.beginPath();g.ellipse(...A(u,y),wide?b:a,wide?a:b,0,0,7);g.stroke()};
 // A door on the line u=U (or y=0 when flat) hinged at h, closing to e, opening toward dir.
 const door=(U,h,e,dir,open,flat)=>{const P=(u,y)=>flat?[y,u]:[u,y],r=e-h,n=Math.abs(r)*dir;pen(.2,'#444');
  if(!open)return line(...P(U,h),...P(U,e));
  line(...P(U,h),...P(U+n,h));pen(.09,'#bbb');const q=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;q.push(...P(U+n*Math.cos(t),h+r*Math.sin(t)))}line(...q)};
 const bars=f=>{pen(.14,GRAY);line(1,f.y+f.w-.3,4.5,f.y+f.w-.3);line(.3,f.cy-2,.3,f.cy+1)};
 rm.fx.forEach((f,i)=>{pen(.13,GRAY);
  if(f.type==='u'){if(!busy.has(f)){box(0,f.cy-.6,.35,1.2);oval(.85,f.cy,.5,.45)}pen(.2,GRAY);line(0,f.y+f.w,1.7,f.y+f.w);if(i&&rm.fx[i-1].acc)line(0,f.y,1.7,f.y);return}
  if(!busy.has(f)){box(0,f.cy-.75,.65,1.5);oval(1.45,f.cy,.8,.6)}
  if(f.acc)bars(f);
  if(rm.single)return;
  pen(.22,'#444');line(0,f.y,D,f.y);line(0,f.y+f.w,D,f.y+f.w);
  const a=f.acc?f.y+.25:f.cy-(f.amb?1.34:1),b=f.acc?a+2.75:f.cy+(f.amb?1.34:1),open=!busy.has(f)&&!f.closed;
  line(D,f.y,D,a);line(D,b,D,f.y+f.w);
  f.acc||f.amb?door(D,b,a,1,open):door(D,a,b,-1,open);
  if(f.closed){pen(.16,GRAY);line(.4,f.y+.4,4.6,f.y+f.w-.4);line(4.6,f.y+.4,.4,f.y+f.w-.4)}});
 pen(.13,GRAY);const far=rm.wash>5,s0=rm.sinks[0]-(rm.single?.83:1.1),s1=rm.sinks.at(-1)+(rm.single?.83:1.1),dp=far?1.9:rm.single?1.5:1.67;
 box(far?W-dp:0,s0,dp,s1-s0);
 for(const s of rm.sinks){oval(far?W-1:dp-.7,s,.5,.65);far?line(W-.35,s,W-.1,s):line(.1,s,.35,s)}
 if(rm.single)box(W-.4,4,.4,2.7);                                       // fold-down changing table, folded
 else box(W-.35,rm.towel[1]-.5,.35,1);                                  // paper towels
 pen(.45,WALL);const [d0,d1]=rm.door;line(d0,0,0,0,0,L,W,L,W,0,d1,0);
 if(size==='large')line(0,5,6,5);                                       // screen wall blocks the view in
 else if(size==='medium')door(0,4.5,7.5,1,true,true);
 else door(0,6,3,1,!taken,true)}
function draw(dt){
 const cv=$('plan'),W=cv.clientWidth;wide=W>=700;tall=wide||size==='small'?3.5:2.5;
 const PW=wide?z.long+z.out:z.W*2+z.chase,PH=wide?z.W*2+z.chase:z.long+z.out,k=Math.min((W-8)/PW,Math.max(9,(innerHeight-400)/PH),26),H=Math.round(PH*k+8),d=devicePixelRatio||1;
 if(cv.dataset.h!==String(H)){cv.dataset.h=H;cv.style.height=H+'px'}
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(d*k,0,0,d*k,d*(W-PW*k)/2,d*4);g.lineCap='square';
 const everyone=[];
 sim.groups.forEach((rooms,i)=>{
  const both=rooms.length>1,mine=both?sim.all:sim.all.filter(c=>c.rm===rooms[0]),busy=new Set,inside=new Set;
  // The line starts by the doorway and snakes back and forth, tightening up when it gets long.
  const q=mine.filter(c=>c.t<=clock&&clock<c.enter),gu=wide?3.6:Math.max(1.9,tall*.6),room4=both?z.W*2+z.chase:z.W,n=Math.floor((room4-3.2)/gu)+1,rows=Math.ceil(q.length/n),y0=wide?-3.6:-tall-1.8,gy=Math.min(wide?1.9:tall+.3,(z.out+y0-(wide?1:tall/2))/Math.max(1,rows-1));
  const from=both?1.8:i?z.W+z.chase+1.8:z.W-1.8,dir=both||i?1:-1,place=(v,y)=>wide?[z.out+y,v]:[v,z.long-y];
  const slot=new Map(q.map((c,j)=>{const r=Math.floor(j/n),m=j%n;return[c,place(from+dir*(r%2?n-1-m:m)*gu,y0-r*gy)]}));
  for(const c of mine){const v=target(c,slot.get(c));if(!v){c.x=undefined;continue}
   if(clock>=c.sit-.4&&clock<c.up)busy.add(c.f);if(clock>=c.enter&&clock<c.out)inside.add(c.rm);
   if(c.x===undefined||snap){if(!snap&&clock<c.enter)[c.x,c.y]=place(from+dir*(n-1)*gu,-z.out);else[c.x,c.y]=v;c.step=0}
   const dx=v[0]-c.x,dy=v[1]-c.y,l=Math.hypot(dx,dy),m=Math.min(l,9*dt);c.moving=l>.02&&dt>0||(!playing&&c.moving);if(l>0){c.x+=dx/l*m;c.y+=dy/l*m}c.step+=m;everyone.push(c)}
  for(const rm of rooms)room(g,rm,busy,inside.has(rm))});
 for(const c of everyone.sort((a,b)=>a.y-b.y))figure(g,c);
 snap=false}
const opt=()=>({size,share:share(),shared:$('any').checked});
function update(){const o=opt(),V=VIEW[size];sim=S.run(o,V.seed);end=Math.max(...sim.all.map(c=>c.out))+15;snap=true;const m=WAITS[size][size==='small'?+o.shared:$('split').value-40],rooms=sim.rooms;
 $('kW').textContent=mmss(m[0]);$('kM').textContent=mmss(m[1]);$('kA').textContent=mmss(WOMEN*m[0]+(1-WOMEN)*m[1]);
 const num=(n,s)=>n+' '+s+(n===1?'':'s'),list=rm=>{const u=rm.fx.filter(f=>f.type==='u').length;return num(rm.fx.length-u,'stall')+(u?', '+num(u,'urinal'):'')};
 $('fW').textContent=size!=='small'?list(rooms[0]):o.shared?'either room':'one room';$('fM').textContent=size!=='small'?list(rooms[1]):o.shared?'either room':'one room';draw(0)}
function pick(s){size=s;z=S.SIZES[s];const small=s==='small';$('splitBox').hidden=small;$('anyBox').hidden=!small;
 if(!small){$('split').min=z.min;$('split').max=z.max;$('split').value=kept[s]}
 clock=VIEW[s].at;$('note').textContent=VIEW[s].who+'. Rooms drawn to scale and sized to meet ADA minimums, shown at 8 times real speed.';label();update()}
function label(){const v=+$('split').value,V=VIEW[size];if(size!=='small')$('splitO').textContent=v+'%'+(v>=V.best&&v<=V.to?' (best split)':'')}
let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe($('plan'));
function frame(t){const dt=Math.min(.05,(t-last)/1000)*SPEED;last=t;if(playing&&sim&&seen){clock+=dt;if(clock>end){clock=0;snap=true}draw(dt)}requestAnimationFrame(frame)}
document.querySelectorAll('[name=bs-size]').forEach(e=>e.onchange=()=>pick(e.value));$('any').onchange=update;
$('split').oninput=()=>{kept[size]=$('split').value;label();clearTimeout(timer);timer=setTimeout(update,80)};
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause':'Play'};
if(!playing)$('play').textContent='Play';
pick('large');const ro=new ResizeObserver(()=>draw(0));ro.observe($('plan'));requestAnimationFrame(frame);
})();
