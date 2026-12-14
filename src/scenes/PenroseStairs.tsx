import {useEffect,useRef,useState} from 'react';
type Point={x:number;y:number};
type Step={outer0:Point;outer1:Point;inner0:Point;inner1:Point;face:number;index:number;depth:number};
const corners:Point[]=[{x:-245,y:-8},{x:0,y:-147},{x:245,y:-8},{x:0,y:131}];
const lerp=(a:Point,b:Point,t:number):Point=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const inside=(p:Point):Point=>({x:p.x*.64,y:(p.y+8)*.64-8});
const inward:Point[]=[{x:44.1,y:25.02},{x:-44.1,y:25.02},{x:-44.1,y:-25.02},{x:44.1,y:-25.02}];
const shifted=(p:Point,n:Point):Point=>({x:p.x+n.x,y:p.y+n.y});

export default function PenroseStairs(){const ref=useRef<HTMLCanvasElement>(null),speedRef=useRef(1);const[speed,setSpeed]=useState(1);
 const advance=()=>{speedRef.current=speedRef.current%3+1;setSpeed(speedRef.current)};
 useEffect(()=>{const canvas=ref.current;if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;let w=1,h=1,scale=1,cx=0,cy=0,raf=0,last=0,travel=0;const count=9,rise=6.5,steps:Step[]=[];const landings:{points:Point[];depth:number}[]=[];
 for(let face=0;face<4;face++){const a=corners[face],b=corners[(face+1)%4];for(let i=0;i<count;i++){const outer0=lerp(a,b,.20+i/count*.60),outer1=lerp(a,b,.20+(i+1)/count*.60),inner0=shifted(outer0,inward[face]),inner1=shifted(outer1,inward[face]);steps.push({outer0,outer1,inner0,inner1,face,index:i,depth:(outer0.y+outer1.y+inner0.y+inner1.y)/4})}}
 for(let face=0;face<4;face++){const corner=corners[face],previous=corners[(face+3)%4],next=corners[(face+1)%4],a=lerp(previous,corner,.80),b=lerp(corner,next,.20);const points=[a,corner,b,shifted(b,inward[face]),inside(corner),shifted(a,inward[(face+3)%4])];landings.push({points,depth:points.reduce((sum,p)=>sum+p.y,0)/points.length})}
 const resize=()=>{w=canvas.clientWidth;h=canvas.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);scale=Math.max(.25,Math.min((w-80)/640,(h-190)/490,1.3));cx=w/2;cy=h*.47};const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 const poly=(points:Point[],fill:string|CanvasGradient)=>{ctx.fillStyle=fill;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill()};const offset=(p:Point,y:number)=>({x:p.x,y:p.y+y});
 const drawStep=(s:Step)=>{const{outer0:a,outer1:b,inner0:c,inner1:d,face}=s,bTop=offset(b,rise),dTop=offset(d,rise);
  // Each flight has its own projected vertical: the four ascending flights close in screen space.
  
  // Walls are drawn once for each continuous flight, never per tread.
  poly([bTop,dTop,d,b],face%2===0?'#8994a5':'#a6b1c0');poly([a,c,dTop,bTop],face%2===0?'#f2f3f4':'#e3e8ed');
  ctx.strokeStyle='rgba(64,81,103,.28)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(c.x,c.y);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.moveTo(bTop.x,bTop.y-.5);ctx.lineTo(dTop.x,dTop.y-.5);ctx.stroke();
 };
 const locate=(progress:number,lane:number)=>{const t=((progress%1)+1)%1,whole=t*4,face=Math.floor(whole),u=whole-face,a=corners[face],b=corners[(face+1)%4],normal=inward[face];let p:Point,step=0,f=0;if(u<.20){const start=lerp(a,inside(a),lane),first=shifted(lerp(a,b,.20),{x:normal.x*lane,y:normal.y*lane});p=lerp(start,first,u/.20)}else if(u>.80){const last=shifted(lerp(a,b,.80),{x:normal.x*lane,y:normal.y*lane}),end=lerp(b,inside(b),lane);p=lerp(last,end,(u-.80)/.20)}else{step=(u-.20)/.60*count;f=step%1;p=shifted(lerp(a,b,u),{x:normal.x*lane,y:normal.y*lane});const lift=Math.max(0,(f-.68)/.32),eased=lift*lift*(3-2*lift);p.y+=rise*(f-eased)}return{...p,face,footphase:whole*count*Math.PI*2,f,depth:p.y}};
 const person=(p:ReturnType<typeof locate>,color:string,direction:number)=>{const next=corners[(p.face+1)%4],previous=corners[p.face],dx=(next.x-previous.x)*direction,dy=(next.y-previous.y)*direction,facing=dx>0?1:-1,phase=p.footphase*direction,leg=Math.sin(phase),bounce=Math.abs(Math.sin(phase))*.9;
  ctx.save();ctx.translate(p.x,p.y);ctx.save();ctx.scale(1,.45);const shadow=ctx.createRadialGradient(2,1,1,2,1,12);shadow.addColorStop(0,'#263b5540');shadow.addColorStop(1,'#263b5500');ctx.fillStyle=shadow;ctx.fillRect(-12,-12,28,28);ctx.restore();ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3.6;
  const stride=leg*4.5,knee=2+Math.max(0,leg)*3,groundSlope=(next.y-previous.y)/(next.x-previous.x);ctx.beginPath();ctx.moveTo(-1,-12-bounce);ctx.lineTo(-stride*.4,-6-knee);ctx.lineTo(-stride,-stride*groundSlope);ctx.moveTo(1,-12-bounce);ctx.lineTo(stride*.45,-5-Math.max(0,-leg)*3);ctx.lineTo(stride,stride*groundSlope);ctx.stroke();
  ctx.strokeStyle='#34445c';ctx.lineWidth=2.2;for(const side of[-1,1]){ctx.beginPath();ctx.moveTo(side*stride-1,side*stride*groundSlope);ctx.lineTo(side*stride+3,side*stride*groundSlope);ctx.stroke()}ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-4.5,-27-bounce,9,16,3);ctx.fill();ctx.fillStyle='#d8b59c';ctx.beginPath();ctx.ellipse(facing*.9,-33-bounce,4.5,5.1,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3e4655';ctx.beginPath();ctx.ellipse(facing*.5,-35.5-bounce,4.6,2.7,0,Math.PI,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(-2,-24-bounce);ctx.lineTo(-stride*.7-2,-17-bounce);ctx.lineTo(-stride*1.2,-14-bounce);ctx.moveTo(2,-24-bounce);ctx.lineTo(stride*.6+2,-19-bounce);ctx.lineTo(stride,-15-bounce);ctx.stroke();
  // Small directional lean follows the flight while both feet remain on the tread.
  if(dy<0){ctx.fillStyle=color;ctx.beginPath();ctx.arc(facing*4,-32-bounce,1.5,0,Math.PI*2);ctx.fill()}ctx.restore();
 };
 const loop=(now:number)=>{const dt=Math.min((now-last)/1000||0,1/20);last=now;travel+=dt*.025*speedRef.current;ctx.clearRect(0,0,w,h);ctx.fillStyle='#edf0f4';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);
  // A soft, directional ground shadow anchors the architectural model.
  ctx.save();ctx.translate(16,105);ctx.scale(1,.43);const shade=ctx.createRadialGradient(0,0,35,0,0,280);shade.addColorStop(0,'#53647b32');shade.addColorStop(.65,'#53647b18');shade.addColorStop(1,'#53647b00');ctx.fillStyle=shade;ctx.fillRect(-300,-300,600,600);ctx.restore();
  poly(corners.map(p=>offset(p,84)),'#b2becb');

  // Draw the four continuous walls before their top surfaces. The former
  // per-step depth sort let unrelated walls erase walkers and corner platforms.
  for(const face of [0,1,2,3]){
   const outer=face>1,a=outer?corners[face]:inside(corners[face]),b=outer?corners[(face+1)%4]:inside(corners[(face+1)%4]);
   const edge:Point[]=[a];for(const step of steps.filter(s=>s.face===face)){edge.push(outer?step.outer0:step.inner0,offset(outer?step.outer1:step.inner1,rise))}edge.push(b,offset(b,84),offset(a,84));const wall=ctx.createLinearGradient(0,Math.min(a.y,b.y),0,Math.max(a.y,b.y)+84);wall.addColorStop(0,face%2===0?'#b0bdcc':'#778ba2');wall.addColorStop(1,face%2===0?'#8799ae':'#566d88');poly(edge,wall);
   ctx.strokeStyle=face>1?'#ffffff30':'#344d6a30';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x,a.y+84);ctx.stroke();
  }
  const surfaces:Array<{depth:number;run:()=>void}>=steps.map(s=>({depth:s.depth,run:()=>drawStep(s)}));surfaces.sort((a,b)=>a.depth-b.depth).forEach(item=>item.run());
  // Corner caps are last so their mitred joins cover the ends of all four flights.
  landings.forEach(l=>{poly(l.points,'#ecf0f4');ctx.strokeStyle='#ffffff99';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(l.points[0].x,l.points[0].y);ctx.lineTo(l.points[1].x,l.points[1].y);ctx.lineTo(l.points[2].x,l.points[2].y);ctx.stroke()});
  const red=locate(travel,.43),blue=locate(.53-travel,.65);[{p:red,color:'#c06457',dir:1},{p:blue,color:'#3f6e9b',dir:-1}].sort((a,b)=>a.p.y-b.p.y).forEach(item=>person(item.p,item.color,item.dir));
  ctx.restore();raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);observer.disconnect()};
 },[]);
 return <div style={{position:'relative',background:'#edf0f4'}}><canvas ref={ref} role="button" tabIndex={0} aria-label={`Walking speed ${speed} times. Activate to change speed.`} onClick={advance} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();advance()}}} style={{height:'100%',width:'100%',touchAction:'none',cursor:'pointer'}}/><span aria-hidden="true" style={{position:'absolute',bottom:64,left:'50%',transform:'translateX(-50%)',fontSize:14,color:'var(--muted)',pointerEvents:'none'}}>{speed}×</span></div>
}
