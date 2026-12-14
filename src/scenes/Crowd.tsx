import {useEffect,useRef} from 'react';
type Person={x:number;y:number;homeX:number;homeY:number;vx:number;vy:number;phase:number};
export default function Crowd(){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=canvas.current!,ctx=c.getContext('2d')!;let w=0,h=0,raf=0,last=0,people:Person[]=[];let target={x:0,y:0},hero={x:0,y:0};
  function resize(){const b=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=b.width;h=b.height;c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);people=[];const cols=Math.ceil(w/39),rows=Math.ceil(h/43);for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const x=(col+.35+(row%2)*.4)*w/cols,y=(row+.4)*h/rows;people.push({x,y,homeX:x,homeY:y,vx:0,vy:0,phase:(col*3+row*7)%19})}hero={x:w/2,y:h/2};target={...hero}}
  const ro=new ResizeObserver(resize);ro.observe(c);resize();
  const move=(e:PointerEvent)=>{const b=c.getBoundingClientRect();target={x:Math.max(15,Math.min(w-15,e.clientX-b.left)),y:Math.max(18,Math.min(h-18,e.clientY-b.top))}};
  const down=(e:PointerEvent)=>{c.setPointerCapture(e.pointerId);move(e)};c.addEventListener('pointermove',move);c.addEventListener('pointerdown',down);
  function figure(p:Person,t:number,color:string){const speed=Math.min(1,Math.hypot(p.vx,p.vy)/130),swing=Math.sin(t*.013+p.phase)*speed*4;ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,-8.8,3.7,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(0,-5.8);ctx.lineTo(0,5);ctx.moveTo(0,-3.5);ctx.lineTo(-5-swing*.25,3.5);ctx.lineTo(-7-swing*.5,6);ctx.moveTo(0,-3.5);ctx.lineTo(5+swing*.25,3.5);ctx.lineTo(7+swing*.5,6);ctx.moveTo(0,5);ctx.lineTo(-3-swing*.3,10);ctx.lineTo(-5-swing*.5,15);ctx.moveTo(0,5);ctx.lineTo(3+swing*.3,10);ctx.lineTo(5+swing*.5,15);ctx.stroke();ctx.restore()}
  function tick(t:number){const dt=Math.min((t-last)/1000||.016,.034);last=t;const previous={...hero};hero.x+=(target.x-hero.x)*(1-Math.exp(-dt*30));hero.y+=(target.y-hero.y)*(1-Math.exp(-dt*30));const hx=hero.x-previous.x,hy=hero.y-previous.y,seg2=hx*hx+hy*hy,speed=Math.sqrt(seg2)/dt,soft=74+Math.min(95,speed*.065),hard=45;
   const buckets=new Map<string,Person[]>();for(const p of people){const key=`${Math.floor(p.x/32)},${Math.floor(p.y/32)}`;const a=buckets.get(key)||[];a.push(p);buckets.set(key,a)}
   for(const p of people){let ax=(p.homeX-p.x)*1.9,ay=(p.homeY-p.y)*1.9;let dx=p.x-hero.x,dy=p.y-hero.y,dist=Math.hypot(dx,dy);if(dist<soft){if(dist<.001){dx=Math.cos(p.phase);dy=Math.sin(p.phase);dist=1}const force=(1-dist/soft)*(650+speed*2.2);ax+=dx/dist*force;ay+=dy/dist*force}
    const gx=Math.floor(p.x/32),gy=Math.floor(p.y/32);for(let iy=-1;iy<=1;iy++)for(let ix=-1;ix<=1;ix++)for(const q of buckets.get(`${gx+ix},${gy+iy}`)||[]){if(q===p)continue;const vx=p.x-q.x,vy=p.y-q.y,dd=Math.hypot(vx,vy);if(dd<26&&dd>.01){ax+=vx/dd*(26-dd)*22;ay+=vy/dd*(26-dd)*22}}
    p.vx=(p.vx+ax*dt)*Math.exp(-dt*5.5);p.vy=(p.vy+ay*dt)*Math.exp(-dt*5.5);p.x+=p.vx*dt;p.y+=p.vy*dt;
    // Resolve against the complete swept path, so even a one-frame pointer jump cannot tunnel through people.
    const u=seg2>0?Math.max(0,Math.min(1,((p.x-previous.x)*hx+(p.y-previous.y)*hy)/seg2)):1;
    const sx=previous.x+hx*u,sy=previous.y+hy*u;dx=p.x-sx;dy=p.y-sy;dist=Math.hypot(dx,dy);
    if(dist<hard){if(dist<.001){const length=Math.sqrt(seg2)||1;dx=seg2?-hy/length:Math.cos(p.phase);dy=seg2?hx/length:Math.sin(p.phase);if(p.phase%2){dx=-dx;dy=-dy}dist=1}const nx=dx/dist,ny=dy/dist;p.x=sx+nx*hard;p.y=sy+ny*hard;p.vx+=nx*Math.min(550,speed*.22+80);p.vy+=ny*Math.min(550,speed*.22+80)}
    // A final hard projection is intentionally independent of spring strength and frame rate.
    dx=p.x-hero.x;dy=p.y-hero.y;dist=Math.hypot(dx,dy);if(dist<hard){const a=dist>.001?Math.atan2(dy,dx):p.phase;p.x=hero.x+Math.cos(a)*hard;p.y=hero.y+Math.sin(a)*hard}
   }
   ctx.fillStyle='#f3f3ef';ctx.fillRect(0,0,w,h);for(const p of people)figure(p,t,'#252727');figure({x:hero.x,y:hero.y,homeX:0,homeY:0,vx:hx/dt,vy:hy/dt,phase:0},t,'#d44e49');raf=requestAnimationFrame(tick);
  }raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);ro.disconnect();c.removeEventListener('pointermove',move);c.removeEventListener('pointerdown',down)};
 },[]);
 return <div style={{position:'relative',background:'#f3f3ef'}}><canvas ref={canvas} aria-label="Move the red figure through the crowd" style={{width:'100%',height:'100%',cursor:'none'}}/></div>
}
