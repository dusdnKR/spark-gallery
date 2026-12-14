import ArtworkLoading,{type ArtworkStatus} from '../components/ArtworkLoading';
import {useEffect,useRef,useState} from 'react';

type Lily={x:number;y:number;vx:number;vy:number;size:number;width:number;height:number;a:number;angle:number;bob:number;phase:number;asset:number;mirrored:boolean};
type Pose={x:number;y:number;angle:number;bob:number};
const assetPaths=[1,2,3,4].map(i=>`/assets/lily-v4-${i}.webp`);
function extent(l:Lily){const c=Math.cos(l.angle),s=Math.sin(l.angle),hw=l.width/2+1.5,hh=l.height/2+1.5;return{x:Math.abs(c)*hw+Math.abs(s)*hh,y:Math.abs(s)*hw+Math.abs(c)*hh}}
function contact(a:Lily,b:Lily){
 const ac=Math.cos(a.angle),as=Math.sin(a.angle),bc=Math.cos(b.angle),bs=Math.sin(b.angle),axes=[[ac,as],[-as,ac],[bc,bs],[-bs,bc]],dx=b.x-a.x,dy=b.y+b.bob-a.y-a.bob;
 let depth=Infinity,nx=0,ny=0;
 for(const [x,y]of axes){const ra=(a.width/2+1.5)*Math.abs(ac*x+as*y)+(a.height/2+1.5)*Math.abs(-as*x+ac*y),rb=(b.width/2+1.5)*Math.abs(bc*x+bs*y)+(b.height/2+1.5)*Math.abs(-bs*x+bc*y),distance=dx*x+dy*y,overlap=ra+rb-Math.abs(distance);if(overlap<=0)return null;if(overlap<depth){depth=overlap;const side=distance>=0?1:-1;nx=x*side;ny=y*side}}
 return{nx,ny,depth};
}
function valid(lilies:Lily[],w:number,h:number){return lilies.every((l,i)=>{const e=extent(l),y=l.y+l.bob;return l.x>=e.x-.02&&l.x<=w-e.x+.02&&y>=e.y-.02&&y<=h-e.y+.02&&lilies.slice(i+1).every(b=>(contact(l,b)?.depth||0)<.02)})}
function solve(lilies:Lily[],w:number,h:number,held:number,passes=64){
 for(let pass=0;pass<passes;pass++){
  for(const l of lilies){const e=extent(l);l.x=Math.max(e.x,Math.min(w-e.x,l.x));l.y=Math.max(e.y,Math.min(h-e.y,l.y+l.bob))-l.bob}
  let changed=false;
  for(let i=0;i<lilies.length;i++)for(let j=i+1;j<lilies.length;j++){const a=lilies[i],b=lilies[j],hit=contact(a,b);if(!hit||hit.depth<.005)continue;changed=true;const wa=i===held?.25:1,wb=j===held?.25:1,total=wa+wb,push=hit.depth+.035;
   a.x-=hit.nx*push*wa/total;a.y-=hit.ny*push*wa/total;b.x+=hit.nx*push*wb/total;b.y+=hit.ny*push*wb/total;
   const speed=(b.vx-a.vx)*hit.nx+(b.vy-a.vy)*hit.ny;if(speed<0){a.vx+=speed*hit.nx*wa/total;a.vy+=speed*hit.ny*wa/total;b.vx-=speed*hit.nx*wb/total;b.vy-=speed*hit.ny*wb/total}
  }if(!changed)break;
 }return valid(lilies,w,h);
}
export default function WaterLilies(){const [artworkStatus,setArtworkStatus]=useState<ArtworkStatus>('loading');
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=ref.current!,g=c.getContext('2d')!,pond=new Image(),flowers=assetPaths.map(()=>new Image());
  let w=1,h=1,raf=0,last=0,time=0,held=-1,tx=0,ty=0,ox=0,oy=0,downId=-1,ready=false,disposed=false;
  const lilies:Lily[]=Array.from({length:8},(_,i)=>({x:0,y:0,vx:0,vy:0,size:[200,175,195,165,180,190,170,185][i],width:1,height:1,a:(i%3-1)*.07,angle:0,bob:0,phase:i*1.6,asset:i%4,mirrored:i>=4}));
  let safe:Pose[]=[];const ripples:{x:number;y:number;t:number}[]=[];
  const remember=()=>lilies.map(l=>({x:l.x,y:l.y,angle:l.angle,bob:l.bob}));
  function layout(){
   const k=Math.min(1,w/800,(h-100)/560),positions=[[-215,-115],[-25,-150],[170,-105],[-110,15],[100,30],[-210,145],[-20,175],[190,150]];
   lilies.forEach((l,i)=>{const image=flowers[l.asset],aspect=image.naturalWidth&&image.naturalHeight?image.naturalWidth/image.naturalHeight:1,long=l.size*k;l.width=aspect>=1?long:long*aspect;l.height=aspect>=1?long/aspect:long;l.x=w/2+positions[i][0]*k;l.y=h*.52+positions[i][1]*k;l.angle=l.a;l.bob=0;l.vx=l.vy=0});
   if(!solve(lilies,w,h,-1,160)){
    // Deterministic compact shelf packing is only a resize fallback, never the default composition.
    for(let attempt=0;attempt<14;attempt++){let px=18,py=70,rowHeight=0;for(const l of lilies){l.angle=0;l.bob=0;if(px+l.width+4>w-18){px=18;py+=rowHeight+6;rowHeight=0}l.x=px+l.width/2;l.y=py+l.height/2;px+=l.width+6;rowHeight=Math.max(rowHeight,l.height)}if(valid(lilies,w,h))break;for(const l of lilies){l.width*=.9;l.height*=.9}}
   }
   safe=remember();held=-1;downId=-1;
  }
  function resize(){const d=Math.min(devicePixelRatio||1,2);w=Math.max(1,c.clientWidth);h=Math.max(1,c.clientHeight);c.width=Math.round(w*d);c.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);layout()}
  const ro=new ResizeObserver(resize);ro.observe(c);resize();
  const loaded=()=>{if(disposed)return;if(pond.complete&&pond.naturalWidth>0&&flowers.every(f=>f.complete&&f.naturalWidth>0)){ready=true;layout();setArtworkStatus('ready')}};
  const failed=()=>{if(!disposed)setArtworkStatus('error')};pond.onload=loaded;pond.onerror=failed;flowers.forEach((image,i)=>{image.onload=loaded;image.onerror=failed;image.src=assetPaths[i]});pond.src='/assets/pond.webp';
  const point=(e:PointerEvent)=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const down=(e:PointerEvent)=>{if(downId!==-1||!ready)return;const p=point(e);downId=e.pointerId;c.setPointerCapture(e.pointerId);for(let i=lilies.length-1;i>=0;i--){const l=lilies[i],dx=p.x-l.x,dy=p.y-l.y-l.bob,cs=Math.cos(l.angle),sn=Math.sin(l.angle);if(Math.abs(dx*cs+dy*sn)<l.width/2&&Math.abs(-dx*sn+dy*cs)<l.height/2){held=i;ox=l.x-p.x;oy=l.y-p.y;tx=l.x;ty=l.y;break}}ripples.push({...p,t:0});if(ripples.length>30)ripples.shift();c.style.cursor=held>=0?'grabbing':'grab'};
  const move=(e:PointerEvent)=>{if(held<0||e.pointerId!==downId)return;const p=point(e);tx=p.x+ox;ty=p.y+oy};
  const up=(e:PointerEvent)=>{if(e.pointerId!==downId)return;held=-1;downId=-1;c.style.cursor='grab'};
  const blur=()=>{held=-1;downId=-1};
  c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('lostpointercapture',up);window.addEventListener('blur',blur);
  function frame(now:number){const dt=Math.min((now-last)/1000||.016,.035);last=now;time+=dt;g.fillStyle='#5b7f83';g.fillRect(0,0,w,h);
   if(pond.complete&&pond.naturalWidth){const k=Math.max(w/pond.width,h/pond.height)*1.025,iw=pond.width*k,ih=pond.height*k;g.drawImage(pond,(w-iw)/2+Math.sin(time*.13)*3,(h-ih)/2+Math.cos(time*.11)*2,iw,ih)}
   for(let i=ripples.length-1;i>=0;i--){const r=ripples[i];r.t+=dt;if(r.t>5){ripples.splice(i,1);continue}for(let j=0;j<3;j++){const age=r.t-j*.24;if(age<0)continue;const radius=age*75;g.strokeStyle=`rgba(225,235,211,${Math.exp(-age*.75)*.36})`;g.lineWidth=1.5;g.beginPath();g.arc(r.x,r.y,radius,0,Math.PI*2);g.stroke();g.strokeStyle=`rgba(39,75,81,${Math.exp(-age*.8)*.18})`;g.beginPath();g.arc(r.x,r.y,radius+3,0,Math.PI*2);g.stroke()}}
   if(ready){
    lilies.forEach((l,i)=>{if(held===i){l.vx+=(tx-l.x)*dt*35;l.vy+=(ty-l.y)*dt*35;l.vx*=Math.exp(-dt*8);l.vy*=Math.exp(-dt*8)}else{l.vx*=Math.exp(-dt*1.5);l.vy*=Math.exp(-dt*1.5)}l.x+=l.vx*dt;l.y+=l.vy*dt;l.angle=l.a+Math.sin(time*.3+l.phase)*.025+Math.max(-.07,Math.min(.07,l.vx*.0004));let bob=Math.sin(time*.7+l.phase)*1.1;for(const ripple of ripples){const distance=Math.hypot(l.x-ripple.x,l.y-ripple.y);bob+=Math.sin((distance-ripple.t*75)*.075)*Math.exp(-Math.abs(distance-ripple.t*75)/35)*Math.exp(-ripple.t*.5)*2.2}l.bob=Math.max(-3,Math.min(3,bob))});
    if(solve(lilies,w,h,held))safe=remember();else lilies.forEach((l,i)=>{Object.assign(l,safe[i]);l.vx=l.vy=0});
    for(const l of lilies){g.save();g.translate(l.x,l.y+l.bob);g.rotate(l.angle);g.scale(l.mirrored?-1:1,1);g.drawImage(flowers[l.asset],-l.width/2,-l.height/2,l.width,l.height);g.restore()}
   }else{g.fillStyle='#e5e9de28';g.beginPath();g.roundRect(w/2-50,h/2-2,100,4,2);g.fill();g.fillStyle='#e5e9deaa';g.beginPath();g.roundRect(w/2-50+(Math.sin(time*2)*.5+.5)*65,h/2-2,35,4,2);g.fill()}
   raf=requestAnimationFrame(frame);
  }raf=requestAnimationFrame(frame);
  return()=>{disposed=true;cancelAnimationFrame(raf);ro.disconnect();pond.onload=null;pond.onerror=null;flowers.forEach(f=>{f.onload=null;f.onerror=null});c.removeEventListener('pointerdown',down);c.removeEventListener('pointermove',move);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up);c.removeEventListener('lostpointercapture',up);window.removeEventListener('blur',blur)};
 },[]);
 return <div style={{height:'100%',position:'relative',background:'#5b7f83'}}><ArtworkLoading status={artworkStatus}/><canvas ref={ref} aria-label="Drag the eight water-lily arrangements; touch the pond to make ripples" style={{width:'100%',height:'100%',cursor:'grab'}}/></div>
}
