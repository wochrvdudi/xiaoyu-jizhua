'use strict';
(function(G,T){
const {scene,geo,PI,TAU,clamp,bounds,$,level,V}=G;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const bins=new Map(),bin=(x,z)=>Math.floor(x/12)+Math.floor(z/12)*2048;
function fits(x,z,r=.31,vehicle=false){
  if(x<bounds.l+r||x>bounds.r-r||z<bounds.n+r||z>bounds.s-r||G.waterBlock(x,z))return false;
  if(vehicle&&(level(x,z)>.44||G.roomAt(x,z)))return false;
  const h=level(x,z);
  for(const b of bins.get(bin(x,z))||[]){
    if(h>=b.t-.02||h+1.73<b.b)continue;
    if(x>b.l-r&&x<b.r+r&&z>b.n-r&&z<b.s+r)return false
  }
  return true
}
const pitch=1.55,W=884,H=505,n=W*H,grid=new Uint8Array(n),closed=new Int32Array(n),seen=new Int32Array(n),parents=new Int32Array(n),cost=new Float32Array(n);
let turn=0;
const world=i=>({x:i%W*pitch-602,z:(i/W|0)*pitch-404});
function key(x,z){return Math.round((x+602)/pitch)+W*Math.round((z+404)/pitch)}
function initRoads(){
  for(const b of G.walls){
    for(let i=Math.floor((b.l-3)/12);i<=Math.floor((b.r+3)/12);i++)
      for(let j=Math.floor((b.n-3)/12);j<=Math.floor((b.s+3)/12);j++){
        const k=i+2048*j;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b)
      }
  }
  // 道路网格用来绕开楼体，角色近距离移动仍以实际碰撞面为准。
  for(let i=0;i<n;i++){
    const {x,z}=world(i);
    grid[i]=fits(x,z,.61)?1:0
  }
}
function nearest(p){
  const k=key(p.x,p.z);if(grid[k])return k;
  for(let a=1;a<9;a++)for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++)if(grid[k+i+j*W])return k+i+j*W;
  return -1
}
function clear(a,b,r=.31){
  const l=Math.ceil(distance(a,b)/.5);
  for(let i=1;i<=l;i++)if(!fits(a.x+(b.x-a.x)*i/l,a.z+(b.z-a.z)*i/l,r))return false;
  return true
}
function route(a,b){
  if(clear(a,b))return [b];
  const u=nearest(a),v=nearest(b);if(u<0||v<0)return [b];
  turn++;let heap=[],h=[];
  function push(i,s){
    let j=heap.length;
    while(j&&h[j-1>>1]>s){const k=j-1>>1;heap[j]=heap[k];h[j]=h[k];j=k}
    heap[j]=i;h[j]=s
  }
  function pop(){
    const top=heap[0],q=heap.pop(),s=h.pop();if(!heap.length)return top;
    let i=0;while(i*2+1<h.length){
      let j=i*2+1;if(j+1<h.length&&h[j+1]<h[j])j++;
      if(h[j]>=s)break;
      heap[i]=heap[j];h[i]=h[j];i=j
    }
    heap[i]=q;h[i]=s;return top
  }
  push(u,0);cost[u]=0;seen[u]=turn;
  const steps=[1,-1,W,-W,W+1,W-1,-W+1,-W-1],ex=v%W,ez=v/W|0;
  for(let ct=0;heap.length&&ct<48000;ct++){
    const i=pop();if(closed[i]===turn)continue;closed[i]=turn;
    if(i===v){
      const raw=[];for(let j=v;j!==u;j=parents[j])raw.push(world(j));
      raw.reverse();raw.push(b);
      let path=[],from=a;
      for(let j=0;j<raw.length;){
        let end=Math.min(j+24,raw.length-1);
        while(end>j&&!clear(from,raw[end],.3))end--;
        from=raw[end];path.push(from);j=end+1
      }
      return path
    }
    for(let q=0;q<8;q++){
      const j=i+steps[q];if(!grid[j]||closed[j]===turn)continue;
      if(q>=4&&(!grid[i+steps[q%2]]||!grid[i+steps[q<6?2:3]]))continue;
      const s=cost[i]+(q<4?1:1.4142);if(seen[j]===turn&&cost[j]<=s)continue;
      parents[j]=i;cost[j]=s;seen[j]=turn;
      const dx=Math.abs(ex-j%W),dz=Math.abs(ez-(j/W|0));
      push(j,s+1.13*(Math.max(dx,dz)+.41421*Math.min(dx,dz)))
    }
  }
  return [b]
}
function trackAt(x,z,t,r=40){
  const len=84.39,arc=PI*r,total=2*len+2*arc;
  t=((t%total)+total)%total;
  if(t<len)return {x:x+r,z:z+len/2-t};
  t-=len;if(t<arc)return {x:x+Math.cos(t/r)*r,z:z-len/2-Math.sin(t/r)*r};
  t-=arc;if(t<len)return{x:x-r,z:z-len/2+t};
  t-=len;return{x:x-Math.cos(t/r)*r,z:z+len/2+Math.sin(t/r)*r}
}
// 学生、跑者与保安共享关节网格，每帧只上传变换与衣着色。
const people=[],guards=[],suits=[0xe7c9a5,0x4a85a6,0x344462,0xbe5c38,0xe2ddd0,0x73916e,0x927382,0xf4cf68];
const lines=['今天吃什么？','去图书馆吗？','又快上课了！','等我一下！','晚上球场见。','鸡爪要微辣！','一起去自习？','这边风景真好。'];
const MAX=36,shapeScale=V(1,1,1),leanMatrix=new T.Matrix4();
let body,heads,limbs,tm=new T.Object3D(),basis=new T.Matrix4(),jo=new T.Quaternion(),col=new T.Color(),timer=0,cursor=0,clock=0;
function pool(geometry,max){
  const m=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),max);
  m.frustumCulled=false;m.count=0;m.castShadow=true;m.receiveShadow=true;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m
}
function initPeople(){
  initRoads();body=pool(geo.box,MAX*18);heads=pool(geo.orb,MAX*24);limbs=pool(new T.CylinderGeometry(.47,.413,1,8),MAX*13)
}
function put(m,c,x,y,z,w,h,d,rx=0,rz=0){
  tm.position.set(x,y,z);tm.rotation.set(rx,0,rz);tm.scale.set(w,h,d);tm.updateMatrix();tm.matrix.premultiply(basis);
  m.setMatrixAt(m.count,tm.matrix);m.setColorAt(m.count++,col.set(c))
}
function actor(a){
  const guard=a.kind==='guard',k=guard?0x182940:a.coat,skin=[0xe0ad85,0xf2c3a1,0xc7946c,0xeab68a,0xdba87e][a.id%5];
  const swing=Math.sin(a.phase)*.56*a.blend,run=a.kind==='run'||guard;
  const turn=a.turn||0;
  basis.makeRotationY(turn).setPosition(a.x,level(a.x,a.z)+(a.air||0)+.024*Math.sin(a.phase*2)*a.blend,a.z);
  const h=guard?1.036:.951+(a.id*13%12)*.009,w=.949+(a.id*29%15)*.009;
  basis.scale(shapeScale.set(w,h,w));
  if(a.hurt>0)basis.multiply(leanMatrix.makeRotationX(-.47*Math.sin(a.hurt*PI)));
  if(a.air)basis.multiply(leanMatrix.makeRotationZ(Math.min(1.36,a.air*.85)));
  put(heads,skin,0,1.571,-.025,.106,.147,.112);
  put(heads,0x241e1a,0,1.651,.003,.113,.098,.122);
  put(heads,0x211d1d,0,1.573,.049,.11,.088,.083);
  put(limbs,skin,0,1.444,0,.12,.114,.129);
  if(a.close){
    put(heads,skin,0,1.553,-.135,.013,.021,.016);
    put(heads,0x954a43,0,1.51,-.128,.023,.005,.005);
    if(a.id%5===2)for(let s of [-1,1])put(heads,0x312a24,s*.042,1.583,-.13,.036,.021,.008);
    if(!guard)for(const s of [-1,1])put(body,0x303b50,s*.119,1.279,-.111,.025,.32,.019,-.068,s*.16);
  }
  put(heads,k,0,1.198,0,.216,.318,.15);
  put(limbs,k,0,1.138,0,.424,.46,.282);
  put(heads,0x292a31,0,.933,0,.167,.089,.133);
  if(!guard&&a.id%3===0)put(limbs,0xf3eeec,0,1.013,0,.421,.035,.28);
  if(!guard&&a.id%4===0){put(heads,k,0,1.686,0,.121,.084,.123);put(heads,k,0,1.665,-.12,.132,.014,.102)}
  for(let s of [-1,1]){put(heads,0x362520,s*.04,1.586,-.124,.016,.007,.008);put(heads,skin,s*.098,1.56,0,.016,.027,.02)}
  if(guard){
    put(body,0x152237,0,1.707,0,.235,.09,.23);
    put(body,0x25384e,0,1.672,-.125,.227,.025,.111);
    put(body,0xfdd53c,0,1.334,-.111,.34,.05,.056);
    put(body,0xe6c334,0,1.322,.111,.34,.053,.042)
  }else{
    put(heads,a.id%2?0x36444a:0x653f33,0,1.201,.136,.149,.209,.09);
    if(a.id%3===1)put(heads,0x30211b,0,1.5,.084,.109,.185,.077)
  }
  for(let s of [-1,1]){
    const an=s*swing*(run?1.14:.82),bend=Math.max(0,-Math.cos(a.phase)*s)*a.blend;
    const kneeZ=-.392*Math.sin(an),kneeY=.936-.392*Math.cos(an),q=an-.108-(run?1.07:.54)*bend;
    put(limbs,0x30354a,s*.083,.936-.196*Math.cos(an),-.196*Math.sin(an),.181,.421,.195,an);
    put(limbs,0x283445,s*.083,kneeY-.207*Math.cos(q),kneeZ-.207*Math.sin(q),.151,.437,.157,q);
    put(heads,0xe5ded5,s*.083,kneeY-.434*Math.cos(q),kneeZ-.433*Math.sin(q)-.042,.075,.071,.143,q*.38);
    const arm=a.hurt>0?-1.31:-an;
    put(heads,k,s*.203,1.37-.207*Math.cos(arm),-.207*Math.sin(arm),.071,.256,.08,arm);
    const el=arm+(run?.96:.274),y=1.382-.277*Math.cos(arm),z=-.277*Math.sin(arm);
    put(limbs,k,s*.203,y-.138*Math.cos(el),z-.138*Math.sin(el),.117,.31,.13,el);
    put(heads,skin,s*.203,y-.308*Math.cos(el),z-.308*Math.sin(el),.049,.071,.049,el)
  }
}
function newActor(p,kind,path,id){
  return {...p,kind,path,id,coat:suits[Math.floor(Math.random()*suits.length)],speed:kind==='run'?4.7+Math.random()*1.6:1.05+Math.random()*.78,phase:id*2,turn:0,hurt:0,cooldown:0,blend:0,talk:id%5===0||id%7===0,chat:id%5===0?Math.random()*2.6:0,txt:lines[id%lines.length],next:1,wait:0}
}
function spawn(p){
  const id=++cursor,s=id%2?1:-1;
  const tr=[[-482,259],[-382,259],[457,-234]].find(([x,z])=>Math.abs(x-p.x)<64&&Math.abs(z-p.z)<100);
  if(tr&&id%2){
    const r=37+Math.random()*7;let t=0,ds=1e8;
    for(let j=0;j<440;j+=6){let d=distance(p,trackAt(...tr,j,r));if(d<ds){t=j;ds=d}}
    t+=s*(3+Math.random()*43);
    return Object.assign(newActor(trackAt(...tr,t,r),'run',[],id),{tr,t,r})
  }
  const doors=G.doors.filter(q=>distance(q,p)<53);
  if(doors.length&&id%4===0){
    const b=doors[id%doors.length],point=d=>({x:b.x+d*b.nx,z:b.z+d*b.nz});
    let end=point(9);if(!clear(point(0),end))end=point(3);
    const path=[point(-Math.min(5,b.depth*.5)),point(0),end,point(0)];
    return newActor(point(.2+Math.random()*2),'door',path,id)
  }
  if(distance(p,G.pond)<62&&id%3===0){
    const path=[{x:-247,z:94},{x:-269,z:94},{x:-269,z:117.4},{x:-284,z:117.4},{x:-269,z:117.4},{x:-269,z:94}];
    const a=newActor(path[id%5],'lake',path,id);a.next=(id%5+1)%6;return a
  }
  const ways=G.roads.filter(([x,z,w,d,m])=>m!=='wood'&&Math.max(w,d)>9&&Math.abs(p.x-x)<w/2+24&&Math.abs(p.z-z)<d/2+24);
  for(let i=0;i<12;i++){
    const way=ways.length&&i<9?ways[Math.floor(Math.random()*ways.length)]:[p.x,p.z,59,46];
    let [x,z,w,d]=way;
    if(distance(p,G.points[0])<22&&id%3===0){x=-592;z=63;w=4;d=42}
    const x0=clamp(p.x,x-w*.45,x+w*.45),z0=clamp(p.z,z-d*.45,z+d*.45);
    let r=3+Math.random()*35;
    const start={x:clamp(x0+(w>d?r*s:Math.random()*5-2.5),x-w*.46,x+w*.46),z:clamp(z0+(w>d?Math.random()*5-2.5:r*s),z-d*.46,z+d*.46)};
    if(!fits(start.x,start.z)||distance(p,start)<2||distance(p,start)>55||people.some(o=>distance(o,start)<1.35))continue;
    const end={x:start.x-(w>d?s*29:0),z:start.z-(w>d?0:s*29)};
    if(!clear(start,end)){end.x=(start.x+end.x)/2;end.z=(start.z+end.z)/2}
    if(!clear(start,end))continue;
    const path=[start,end];
    for(let n=0;n<6;n++){
     let last=path[path.length-1],next={x:clamp(last.x+(Math.random()-.5)*Math.min(w,37),x-w*.45,x+w*.45),z:clamp(last.z+(Math.random()-.5)*Math.min(d,37),z-d*.45,z+d*.45)};
     if(distance(next,last)>3&&clear(last,next,.35))path.push(next)
    }
    return newActor(start,'walk',path.concat(path.slice(1,-1).reverse()),id)
  }
  return null
}
function label(a,p){
  const d=distance(a,p);
  if(d>16||a.chat<=0||G.photo||G.inLobby||!clear(a,p,.06)){if(a.el)a.el.hidden=true;return}
  if(!a.el){a.el=document.createElement('span');a.el.className='bubble'+(a.kind==='guard'?' cop':'');$('chats').appendChild(a.el)}
  const proj=V(a.x,level(a.x,a.z)+2.01,a.z).project(G.camera);
  a.el.hidden=proj.z>1||proj.z<0||Math.abs(proj.x)>.96||Math.abs(proj.y)>.96;
  if(!a.el.hidden){a.el.style.left=(50+50*proj.x)+'%';a.el.style.top=(50-50*proj.y)+'%';a.el.textContent=a.txt}
}
function walk(a,dt,target,speed,p,police){
  const dx=target.x-a.x,dz=target.z-a.z,d=Math.hypot(dx,dz)||.000001;
  if(d<.42)return true;
  let vx=dx/d,vz=dz/d;
  if(!police){
    const r=distance(a,p);
    if(r<2.24){
      const s=(a.x-p.x)*vz-(a.z-p.z)*vx>0?1:-1,old=vx;
      vx+=s*vz*(2.4-r);vz-=s*old*(2.4-r);
      if(r<1.03){vx+=(a.x-p.x)*3.1;vz+=(a.z-p.z)*3.1}
    }
    for(const q of people)if(a!==q&&distance(a,q)<.92){vx+=(a.x-q.x)*1.6;vz+=(a.z-q.z)*1.6}
  }
  const l=Math.hypot(vx,vz)||1,k=Math.min(d,speed*dt)/l,x=a.x+vx*k,z=a.z+vz*k;
  a.aim=Math.atan2(-vx,-vz);
  if(fits(x,z,.226)){a.x=x;a.z=z}
  else if(fits(x,a.z,.2)&&Math.abs(x-a.x)>.001)a.x=x;
  else if(fits(a.x,z,.2)&&Math.abs(z-a.z)>.001)a.z=z;
  else{a.cooldown=0;return true}
  return false
}
function remove(list,i){const a=list.splice(i,1)[0];a.el?.remove()}
function clearCrowd(all=true){
  for(const list of all?[people,guards]:[guards])while(list.length)remove(list,0);
  if(body)limbs.count=heads.count=body.count=0
}
function guard(p){
  for(let i=0;i<23;i++){
    const angle=Math.random()*TAU,r=14+Math.random()*15,x=p.x+Math.cos(angle)*r,z=p.z+Math.sin(angle)*r;
    if(!fits(x,z,.45)||G.roomAt(x,z))continue;
    const a=newActor({x,z},'guard',[],++cursor);a.txt='停下，别跑！';a.chat=3;guards.push(a);return
  }
}
function knock(a,ang,force){
 a.fly=Math.min(1.38,.24+force*.049);a.fall=a.fly;a.air=0;a.kx=Math.sin(ang)*force;a.kz=Math.cos(ang)*force;a.wait=a.fly+.94;a.hurt=1
}
function population(dt,p,stars){
  clock+=dt;timer-=dt;
  const max=G.soft?6:Math.max(5,Math.min([9,19,25][G.quality],Math.floor((G.fps||52)*.42)));
  if(timer<0){
    timer=.27;
    while(people.length>max)remove(people,0);
    for(let j=0;j<4&&people.length<max;j++){const a=spawn(p);if(a)people.push(a)}
    const wanted=stars?[0,1,2,3,5,7][stars]:0;
    while(guards.length>wanted)remove(guards,0);
    if(guards.length<wanted)guard(p)
  }
  if(!stars&&guards.length)clearCrowd(false);
  limbs.count=body.count=heads.count=0;
  let caught=false;
  for(const list of [people,guards])for(let j=list.length-1;j>=0;j--){
    const a=list[j],d=distance(a,p);
    if(d>(list===people?69:95)){remove(list,j);continue}
    const ox=a.x,oz=a.z;
    a.hurt=Math.max(0,a.hurt-dt);a.cooldown-=dt;a.chat-=dt;a.wait-=dt;a.stopped=a.hurt>0||a.wait>0;
    if(a.fly>0){a.fly=Math.max(0,a.fly-dt);a.air=4.9*a.fly*(a.fall-a.fly);const pieces=Math.ceil(Math.max(1,Math.hypot(a.kx,a.kz)*dt/.18));for(let i=0;i<pieces;i++){const x=a.x+dt*a.kx/pieces,z=a.z+dt*a.kz/pieces;if(fits(x,z,.26)){a.x=x;a.z=z}else{a.kx=a.kz=0;break}}if(!a.fly){a.kind='walk';const home=a.path[0]||{x:a.x-a.kx*a.fall,z:a.z-a.kz*a.fall};const back=route(a,home);
      a.path=[{x:a.x,z:a.z},...back,...back.slice(0,-1).reverse()];a.next=1}}
    else if(a.kind==='guard'){
      if(a.cooldown<=0||!a.path.length){a.path=route(a,p);a.cooldown=.51+Math.random()*.3}
      if(walk(a,dt,a.path[0]||p,3.2+stars*1.18,p,true))a.path.shift();
      if(distance(a,p)<(G.cabin(G.riding)?1.91:1.01)&&clear(a,p,.09)&&Math.abs(level(a.x,a.z)-p.y)<1.62)caught=true
    }else if(!a.stopped){
      if(a.kind==='run'){
        a.t+=dt*a.speed;const q=trackAt(...a.tr,a.t,a.r);a.aim=Math.atan2(a.x-q.x,a.z-q.z);
        const r=distance(q,p),off=r<2?1.96-r:0;const near=trackAt(...a.tr,a.t,a.r+off);
        a.x=near.x;a.z=near.z
      }else if(walk(a,dt,a.path[a.next],a.speed,p,false)){
        a.next=(a.next+1)%a.path.length;a.wait=Math.random()<.36?.46+Math.random()*3:0;
        if(a.kind==='walk'&&a.next===0){
         const b=G.doors.find(d=>distance(a,d)<32&&clear(a,{x:d.x+d.nx*2,z:d.z+d.nz*2},.29));
         if(b&&Math.random()<.65){
          const pt=k=>({x:b.x+b.nx*k,z:b.z+b.nz*k});
          a.path=[{x:a.x,z:a.z},pt(2),pt(-3.6),pt(2)];a.next=1
         }else if(Math.random()<.36){remove(list,j);continue}
        }
      }
      if(a.talk&&a.chat< -4&&d<13&&Math.random()<dt*.22){a.txt=lines[Math.floor(Math.random()*lines.length)];a.chat=2.7}
    }
    const v=Math.hypot(a.x-ox,a.z-oz)/Math.max(.001,dt),delta=(a.aim||0)-a.turn;a.turn+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*10));
    a.blend+=(Math.min(1,v/1.24)-a.blend)*(1-Math.exp(-dt*12));a.phase+=Math.min(12,v*(v>3?2.11:4.45))*dt;
    a.close=d<10;actor(a);if(a.chat>0||a.el)label(a,p)
  }
  for(const mesh of [heads,body,limbs]){
    if(!mesh.count)continue;
    for(let attr of [mesh.instanceMatrix,mesh.instanceColor]){
      if(!attr)continue;
      attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,attr.itemSize*mesh.count);attr.needsUpdate=true
    }
  }
  return caught
}
Object.assign(G,{knock,distance,route,clear,fits,trackAt,people,guards,initPeople,clearCrowd,population})
})(H,THREE);
