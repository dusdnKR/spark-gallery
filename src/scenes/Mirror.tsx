import{useEffect,useRef}from'react';
import Icon from '../components/Icon';
export default function Mirror(){const ref=useRef<HTMLCanvasElement>(null),reset=useRef(()=>{});
 useEffect(()=>{const c=ref.current!,g=c.getContext('2d')!,fog=document.createElement('canvas'),f=fog.getContext('2d')!;let w=1,h=1,id=0,last=0,down=false,prev={x:0,y:0},mid={x:0,y:0};
 const mist=()=>{f.globalCompositeOperation='source-over';f.clearRect(0,0,w,h);f.fillStyle='rgba(211,215,216,.97)';f.fillRect(0,0,w,h);for(let i=0;i<8000;i++){f.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(106,122,126,.025)';f.fillRect(Math.random()*w,Math.random()*h,1,1)}};
 const resize=()=>{const box=c.getBoundingClientRect();w=box.width;h=box.height;const d=Math.min(devicePixelRatio,2);c.width=fog.width=w*d;c.height=fog.height=h*d;g.setTransform(d,0,0,d,0,0);f.setTransform(d,0,0,d,0,0);mist()};const obs=new ResizeObserver(resize);obs.observe(c);resize();reset.current=mist;
 const pos=(e:PointerEvent)=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 const stroke=(p:{x:number;y:number})=>{const next={x:(prev.x+p.x)/2,y:(prev.y+p.y)/2};f.globalCompositeOperation='destination-out';f.lineCap='round';f.lineJoin='round';for(const [width,alpha]of[[42,.12],[35,.4],[28,1]]){f.lineWidth=width;f.strokeStyle=`rgba(0,0,0,${alpha})`;f.beginPath();f.moveTo(mid.x,mid.y);f.quadraticCurveTo(prev.x,prev.y,next.x,next.y);f.stroke()}f.globalCompositeOperation='source-over';prev=p;mid=next};
 const start=(e:PointerEvent)=>{down=true;c.setPointerCapture(e.pointerId);prev=mid=pos(e);f.globalCompositeOperation='destination-out';f.fillStyle='#000';f.beginPath();f.arc(prev.x,prev.y,14,0,Math.PI*2);f.fill();f.globalCompositeOperation='source-over'};
 const move=(e:PointerEvent)=>{if(down){const events=e.getCoalescedEvents?.();for(const event of events?.length?events:[e])stroke(pos(event))}};
 const end=()=>{if(down)stroke(prev);down=false};c.addEventListener('pointerdown',start);c.addEventListener('pointermove',move);c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
 const draw=(t:number)=>{const dt=Math.min((t-last)/1000||.016,.035);last=t;g.fillStyle='#85898b';g.fillRect(0,0,w,h);f.fillStyle=`rgba(211,215,216,${dt*.035})`;f.fillRect(0,0,w,h);g.drawImage(fog,0,0,w,h);id=requestAnimationFrame(draw)};id=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(id);obs.disconnect();c.removeEventListener('pointerdown',start);c.removeEventListener('pointermove',move);c.removeEventListener('pointerup',end);c.removeEventListener('pointercancel',end)}},[]);
 return <div style={{position:'relative',height:'100%'}}><canvas ref={ref} aria-label="Wipe the misted mirror" style={{width:'100%',height:'100%',cursor:'crosshair'}}/><div className="scene-controls"><button aria-label="Mist the mirror" onClick={()=>reset.current()}><Icon name="reset"/></button></div></div>
}
