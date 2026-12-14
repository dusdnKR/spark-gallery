import {useEffect,useRef} from 'react';

type Fish={x:number;y:number;angle:number;turn:number;speed:number;phase:number;size:number;targetX:number;targetY:number;mouth:number;food:number|null};
type Food={id:number;x:number;y:number;vx:number;life:number;fish:number};
type Plant={x:number;height:number;phase:number;nodes:number[];velocity:number[]};
const seeded=(n:number)=>{const t=Math.sin(n*127.1+57.73)*43758.5453;return t-Math.floor(t)};
const angleDifference=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

export default function GoldfishBowl(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const c=canvas.current!,ctx=c.getContext('2d')!;let w=0,h=0,r=230,cx=0,cy=0,raf=0,last=0,time=0,nextFood=0;
    const fish:Fish[]=Array.from({length:3},(_,i)=>({x:(i-1)*.33,y:[-.15,.21,.42][i],angle:i%2?Math.PI:.2,turn:0,speed:.15,phase:i*2.1,size:[1,.83,.94][i],targetX:i%2?-.5:.5,targetY:[.1,-.3,.32][i],mouth:0,food:null}));
    const foods:Food[]=[],ripples:{x:number;age:number}[]=[];
    const plants:Plant[]=Array.from({length:7},(_,i)=>({x:[-.62,-.49,-.37,.39,.52,.65,.57][i],height:[.58,.74,.42,.46,.62,.49,.79][i],phase:i*1.7,nodes:Array(7).fill(0),velocity:Array(7).fill(0)}));
    const bowl=new Path2D('M -.56 -.83 C -.79 -.62 -1.04 -.28 -1.01 .14 C -.98 .55 -.77 .89 -.43 .99 C -.21 1.055 .21 1.055 .43 .99 C .77 .89 .98 .55 1.01 .14 C 1.04 -.28 .79 -.62 .56 -.83 Z');
    function resize(){const b=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=b.width;h=b.height;c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);r=Math.min(w*.35,h*.35,290);cx=w*.5;cy=h*.51}
    const ro=new ResizeObserver(resize);ro.observe(c);resize();
    function feed(e:PointerEvent){if(!e.isPrimary||e.button!==0||r<=0)return;e.preventDefault();const rect=c.getBoundingClientRect(),x=(e.clientX-rect.left-cx)/r,y=(e.clientY-rect.top-cy)/r;if(x*x+y*y>1.08||y<-.9)return;const count=1+Math.floor(Math.random()*3);for(let k=0;k<count;k++){
      if(foods.length>=18)break;const fx=Math.max(-.61,Math.min(.61,x+(k-(count-1)/2)*.055));
      let nearest=-1,distance=Infinity;fish.forEach((f,i)=>{const dist=Math.hypot(f.x-fx,f.y-Math.max(-.48,y))+(f.food!==null?2:0);if(dist<distance){distance=dist;nearest=i}});
      const pellet:Food={id:nextFood++,x:fx,y:-.81-k*.035,vx:(Math.random()-.5)*.012,life:18,fish:nearest};foods.push(pellet);if(fish[nearest].food===null)fish[nearest].food=pellet.id;
    }ripples.push({x:Math.max(-.58,Math.min(.58,x)),age:0})}
    c.addEventListener('pointerdown',feed,{passive:false});
    function fishShape(f:Fish){
      const unit=r*.082*f.size,tail=Math.sin(time*(6+f.speed*9)+f.phase)*.48,bend=f.turn*.13;
      ctx.save();ctx.translate(cx+f.x*r,cy+f.y*r);ctx.rotate(f.angle);ctx.scale(unit,unit*(Math.cos(f.angle)<0?-1:1));
      // A double, delayed caudal fin follows the curved body spine.
      const fin=ctx.createLinearGradient(-2,-.9,-.7,.9);fin.addColorStop(0,'#8c6bbcb3');fin.addColorStop(.45,'#618fc1c7');fin.addColorStop(1,'#69bdc2a6');
      ctx.fillStyle=fin;ctx.beginPath();ctx.moveTo(-.83,bend);ctx.bezierCurveTo(-1.35,-.27+tail,-1.95,-.91+tail,-2.12,-.76+tail);ctx.bezierCurveTo(-1.98,-.16+tail*.6,-1.77,.06+tail*.4,-1.56,.16+tail*.2);ctx.bezierCurveTo(-1.85,.38+tail*.5,-2.02,.93+tail,-2.08,1.05+tail);ctx.bezierCurveTo(-1.41,.88+tail,-1.26,.18+tail,-.83,bend);ctx.fill();
      ctx.strokeStyle='#e0d7f04d';ctx.lineWidth=.035;for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(-.9,bend);ctx.quadraticCurveTo(-1.4,tail*.6+(j-2.5)*.1,-1.98,tail+(j-2.5)*.29);ctx.stroke()}
      const dorsal=ctx.createLinearGradient(0,-1.1,0,-.3);dorsal.addColorStop(0,'#ad83c5c4');dorsal.addColorStop(1,'#5776b7');ctx.fillStyle=dorsal;ctx.beginPath();ctx.moveTo(-.45,-.49+bend);ctx.quadraticCurveTo(-.24,-1.08,.07,-.86);ctx.quadraticCurveTo(.36,-.72,.53,-.43);ctx.fill();
      const bodyPath=new Path2D();bodyPath.moveTo(1.16,0);bodyPath.bezierCurveTo(.94,-.57,.16,-.77,-.39,-.48+bend);bodyPath.bezierCurveTo(-.73,-.29+bend,-.82,-.12+bend,-1.05,bend);bodyPath.bezierCurveTo(-.75,.11+bend,-.64,.39+bend,-.31,.5+bend);bodyPath.bezierCurveTo(.28,.73,.95,.48,1.16,0);
      const body=ctx.createLinearGradient(-.4,-.7,.5,.7);body.addColorStop(0,'#615caa');body.addColorStop(.4,'#4387b6');body.addColorStop(1,'#67b6b3');ctx.fillStyle=body;ctx.fill(bodyPath);
      ctx.save();ctx.clip(bodyPath);
      const scaleColors=['#6f7fc2','#63adb8','#9476bb','#589bc5','#80bdb7','#bd8cbc'];
      // Overlapping painted scales stay on the body, with a handful of pearlescent silver scales catching the light.
      for(let col=0;col<6;col++)for(let row=0;row<5;row++){
        const sx=-.76+col*.245,sy=-.53+row*.255+(col%2)*.125+bend*(1-(sx+.8)/1.5),seed=col*17+row*31+f.phase*13,silver=seeded(seed)>.84;
        const sheen=.5+.5*Math.sin(time*1.6+seed);let fill:string|CanvasGradient=scaleColors[(col+row*2+Math.round(f.phase))%scaleColors.length];
        if(silver){const pearl=ctx.createLinearGradient(sx-.15,sy-.16,sx+.15,sy+.19);pearl.addColorStop(0,'#f1f4ee');pearl.addColorStop(.3,'#c9d5e2');pearl.addColorStop(.5+sheen*.16,'#ffffff');pearl.addColorStop(1,'#9eabc8');fill=pearl}
        ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(sx+.13,sy-.145);ctx.bezierCurveTo(sx-.18,sy-.17,sx-.21,sy+.15,sx+.13,sy+.155);ctx.quadraticCurveTo(sx+.24,sy,sx+.13,sy-.145);ctx.fill();ctx.strokeStyle=silver?'#ffffff91':'#304f853b';ctx.lineWidth=.017;ctx.stroke();
        if(silver&&sheen>.91){ctx.strokeStyle=`rgba(255,255,255,${(sheen-.91)/.09*.8})`;ctx.lineWidth=.018;ctx.beginPath();ctx.moveTo(sx-.065,sy);ctx.lineTo(sx+.065,sy);ctx.moveTo(sx,sy-.065);ctx.lineTo(sx,sy+.065);ctx.stroke()}
      }ctx.restore();
      const pectoral=ctx.createLinearGradient(-.3,.75,.5,.15);pectoral.addColorStop(0,'#a68ac4ab');pectoral.addColorStop(1,'#7fc7ccda');ctx.fillStyle=pectoral;ctx.beginPath();ctx.moveTo(.27,.18);ctx.quadraticCurveTo(-.11,.43+Math.sin(time*8+f.phase)*.12,-.28,.77);ctx.quadraticCurveTo(.26,.6,.48,.22);ctx.fill();
      ctx.strokeStyle='#395a913d';ctx.lineWidth=.035;ctx.beginPath();ctx.moveTo(.55,-.34);ctx.quadraticCurveTo(.34,0,.57,.36);ctx.stroke();
      ctx.fillStyle='#e8eff2';ctx.beginPath();ctx.arc(.78,-.15,.14,0,Math.PI*2);ctx.fill();ctx.fillStyle='#273756';ctx.beginPath();ctx.arc(.82,-.15,.065,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(.837,-.175,.022,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#355478';ctx.beginPath();ctx.ellipse(1.14,.015,.025+Math.max(0,f.mouth)*.22,.065+Math.max(0,f.mouth)*.1,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    function plant(p:Plant){const baseY=.85;ctx.save();ctx.translate(cx+p.x*r,cy+baseY*r);ctx.strokeStyle='hsl(174 11% 52% / 1)';ctx.lineWidth=r*.007;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);for(let j=1;j<7;j++){const px=p.nodes[j]*r,py=-p.height*j/6*r;ctx.lineTo(px,py)}ctx.stroke();for(let j=1;j<6;j++){const px=p.nodes[j]*r,py=-p.height*j/6*r,len=r*(.072+.025*Math.sin(j+p.phase)),side=(j%2?1:-1);ctx.fillStyle=j%2?'hsl(174 11% 57% / 0.54)':'hsl(174 11% 51% / 0.6)';ctx.beginPath();ctx.moveTo(px,py);ctx.bezierCurveTo(px+side*len*.25,py-len*.8,px+side*len*.82,py-len*.67,px+side*len,py-len*.3);ctx.bezierCurveTo(px+side*len*.65,py+len*.04,px+side*len*.3,py+len*.02,px,py);ctx.fill()}ctx.restore()}
    function draw(t:number){
      const dt=Math.min((t-last)/1000||.016,.033);last=t;time+=dt;
      for(const p of plants)for(let j=1;j<7;j++){const target=Math.sin(time*.75+p.phase-j*.3)*.025*(j/6)**1.6+p.nodes[j-1]*.3;p.velocity[j]+=(target-p.nodes[j])*15*dt;p.velocity[j]*=Math.exp(-dt*3);p.nodes[j]+=p.velocity[j]*dt}
      for(let i=foods.length-1;i>=0;i--){const food=foods[i];food.life-=dt;food.y+=dt*(food.y<-.64?.28:.037);food.x+=food.vx*dt+Math.sin(time+food.id)*dt*.003;if(food.y>.83||food.life<=0){foods.splice(i,1);for(const f of fish)if(f.food===food.id)f.food=null}}
      fish.forEach((f,i)=>{
        if(f.food===null){const waiting=foods.filter(p=>p.fish===i);if(waiting.length)f.food=waiting[0].id}
        const food=foods.find(p=>p.id===f.food);if(food){f.targetX=food.x;f.targetY=Math.max(-.48,food.y)}else if(Math.hypot(f.x-f.targetX,f.y-f.targetY)<.14){f.targetX=(Math.random()-.5)*1.08;f.targetY=-.36+Math.random()*.94}
        let tx=f.targetX,ty=f.targetY;const lookX=f.x+Math.cos(f.angle)*.18,lookY=f.y+Math.sin(f.angle)*.18;
        if(lookX*lookX/.71**2+(lookY-.1)**2/.69**2>1){tx=-f.x*.55;ty=.12-f.y*.2}
        const desired=Math.atan2(ty-f.y,tx-f.x),error=angleDifference(desired,f.angle);f.turn+=error*8.5*dt;f.turn*=Math.exp(-dt*4.3);f.turn=Math.max(-1.65,Math.min(1.65,f.turn));f.angle+=f.turn*dt;
        const speed=food?.y!==undefined&&food.y>-.64?.24:.15;f.speed+=(speed-f.speed)*(1-Math.exp(-dt*2));f.x+=Math.cos(f.angle)*f.speed*dt;f.y+=Math.sin(f.angle)*f.speed*dt;
        // A soft position correction only acts outside the glass-safe envelope, while steering turns the body back in.
        const boundary=Math.sqrt(f.x*f.x/.79**2+(f.y-.1)**2/.75**2);if(boundary>1){const q=1-(1-1/boundary)*Math.min(1,dt*7);f.x*=q;f.y=.1+(f.y-.1)*q}
        f.mouth=Math.max(0,f.mouth-dt*4);if(food&&food.y>-.64){const mouthX=f.x+Math.cos(f.angle)*.09*f.size,mouthY=f.y+Math.sin(f.angle)*.09*f.size;if(Math.hypot(mouthX-food.x,mouthY-food.y)<.07){const j=foods.indexOf(food);if(j>=0)foods.splice(j,1);f.food=null;f.mouth=1}}
      });
      const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'hsl(174 11% 95% / 1)');bg.addColorStop(1,'hsl(174 11% 91% / 1)');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(cx,cy+r*1.04);ctx.scale(1,.12);const shadow=ctx.createRadialGradient(0,0,0,0,0,r*.8);shadow.addColorStop(0,'hsl(174 11% 39% / 0.11)');shadow.addColorStop(1,'hsl(174 11% 39% / 0)');ctx.fillStyle=shadow;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
      ctx.save();ctx.translate(cx,cy);ctx.scale(r,r);const glass=ctx.createLinearGradient(-1,0,1,0);glass.addColorStop(0,'hsl(174 11% 93% / 0.63)');glass.addColorStop(.2,'hsl(174 11% 100% / 0.09)');glass.addColorStop(.75,'hsl(174 11% 93% / 0.13)');glass.addColorStop(1,'hsl(174 11% 86% / 0.44)');ctx.fillStyle=glass;ctx.fill(bowl);ctx.restore();
      ctx.save();ctx.translate(cx,cy);ctx.scale(r,r);ctx.clip(bowl);ctx.setTransform(Math.min(devicePixelRatio||1,2),0,0,Math.min(devicePixelRatio||1,2),0,0);
      const water=ctx.createLinearGradient(0,cy-r*.64,0,cy+r);water.addColorStop(0,'hsl(174 11% 81% / 0.31)');water.addColorStop(1,'hsl(174 11% 68% / 0.45)');ctx.fillStyle=water;ctx.beginPath();ctx.moveTo(cx-r,cy-r*.64);for(let j=0;j<=70;j++){const xx=-1+j/35;ctx.lineTo(cx+xx*r,cy+r*(-.64+Math.sin(xx*5+time*.7)*.005))}ctx.lineTo(cx+r,cy+r*1.1);ctx.lineTo(cx-r,cy+r*1.1);ctx.closePath();ctx.fill();
      for(let i=0;i<30;i++){ctx.fillStyle='hsl(174 11% 98% / 0.48)';const px=(seeded(i*7)*1.75-.875),py=((seeded(i*13)*1.65-time*.008)%1.65+1.65)%1.65-.64;ctx.beginPath();ctx.arc(cx+(px+Math.sin(time*.4+i)*.01)*r,cy+py*r,.6+seeded(i)*.65,0,Math.PI*2);ctx.fill()}
      for(const p of plants)plant(p);
      ctx.fillStyle='hsl(174 11% 72% / 1)';ctx.beginPath();ctx.ellipse(cx,cy+r*.91,r*.73,r*.16,0,0,Math.PI*2);ctx.fill();
      for(let i=0;i<170;i++){const a=seeded(i*7)*Math.PI*2,rr=Math.sqrt(seeded(i*13)),px=Math.cos(a)*rr*.72,py=.9+Math.sin(a)*rr*.13,size=(.007+seeded(i*19)*.015)*r;ctx.fillStyle=['hsl(174 11% 70% / 1)','hsl(174 11% 78% / 1)','hsl(174 11% 65% / 1)','hsl(174 11% 84% / 1)','hsl(174 11% 72% / 1)'][i%5];ctx.beginPath();ctx.ellipse(cx+px*r,cy+py*r,size,size*.63,seeded(i)*2,0,Math.PI*2);ctx.fill()}
      for(const f of fish)fishShape(f);
      for(const f of foods){ctx.fillStyle='hsl(174 11% 53% / 1)';ctx.beginPath();ctx.arc(cx+f.x*r,cy+f.y*r,Math.max(1.8,r*.006),0,Math.PI*2);ctx.fill()}
      ctx.strokeStyle='hsl(174 11% 59% / 0.31)';ctx.lineWidth=1;ctx.beginPath();for(let j=0;j<=60;j++){const x=-.76+j/60*1.52,y=-.64+Math.sin(x*5+time*.7)*.005;j?ctx.lineTo(cx+x*r,cy+y*r):ctx.moveTo(cx+x*r,cy+y*r)}ctx.stroke();
      for(let i=ripples.length-1;i>=0;i--){const ripple=ripples[i];ripple.age+=dt;if(ripple.age>2){ripples.splice(i,1);continue}ctx.strokeStyle=`rgba(241,247,246,${(1-ripple.age/2)*.6})`;ctx.beginPath();ctx.ellipse(cx+ripple.x*r,cy-r*.64,ripple.age*r*.09,ripple.age*r*.013,0,0,Math.PI*2);ctx.stroke()}ctx.restore();
      ctx.save();ctx.translate(cx,cy);ctx.scale(r,r);ctx.strokeStyle='hsl(174 11% 59% / 0.33)';ctx.lineWidth=1/r;ctx.stroke(bowl);ctx.restore();
      // Scalloped lip: the rear and front edges have distinct translucency, retaining the familiar wavy glass profile.
      for(let side=0;side<2;side++){ctx.strokeStyle=side?'hsl(174 11% 99% / 0.74)':'hsl(174 11% 55% / 0.35)';ctx.lineWidth=side?2:1;ctx.beginPath();for(let j=0;j<=90;j++){const a=j/90*Math.PI+(side?0:Math.PI),x=Math.cos(a)*.56,y=-.83+Math.sin(a)*.06+Math.sin(a*8)*.016;j?ctx.lineTo(cx+x*r,cy+y*r):ctx.moveTo(cx+x*r,cy+y*r)}ctx.stroke()}
      ctx.strokeStyle='hsl(174 11% 100% / 0.61)';ctx.lineWidth=Math.max(2,r*.012);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-r*.77,cy-r*.36);ctx.bezierCurveTo(cx-r*.9,cy-r*.04,cx-r*.89,cy+r*.22,cx-r*.72,cy+r*.5);ctx.stroke();ctx.strokeStyle='hsl(174 11% 99% / 0.43)';ctx.lineWidth=Math.max(1,r*.006);ctx.beginPath();ctx.moveTo(cx+r*.87,cy-r*.02);ctx.quadraticCurveTo(cx+r*.91,cy+r*.26,cx+r*.76,cy+r*.47);ctx.stroke();
      raf=requestAnimationFrame(draw);
    }raf=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(raf);ro.disconnect();c.removeEventListener('pointerdown',feed)};
  },[]);
  return <div className="touch-artwork" onContextMenu={e=>e.preventDefault()} style={{position:'relative',background:'hsl(174 11% 92% / 1)'}}><canvas ref={canvas} aria-label="Click inside the bowl to feed the goldfish" style={{width:'100%',height:'100%',cursor:'pointer',touchAction:'none'}}/></div>;
}
