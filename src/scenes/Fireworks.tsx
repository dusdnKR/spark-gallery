import {useEffect,useRef,useState} from 'react';
const elements=[{symbol:'Sr',name:'Strontium',rgb:[248,83,101]},{symbol:'Na',name:'Sodium',rgb:[246,199,72]},{symbol:'Ba',name:'Barium',rgb:[91,207,140]},{symbol:'Cu',name:'Copper',rgb:[83,148,245]},{symbol:'K',name:'Potassium',rgb:[168,113,226]},{symbol:'Mg',name:'Magnesium',rgb:[232,239,247]}];
const rgb=(v:number[])=>`rgb(${v.map(Math.round).join(',')})`;
type Spark={x:number;y:number;vx:number;vy:number;life:number;color:string;size:number;seed:number};
type ColorShare={color:string;weight:number};
type Rocket={x:number;y:number;target:number;vy:number;color:string;colors:ColorShare[];trail:{x:number;y:number}[]};
type Layer={index:number;amount:number};
export default function Fireworks(){
 const canvas=useRef<HTMLCanvasElement>(null),held=useRef(-1);const [pressed,setPressed]=useState(-1);
 useEffect(()=>{
  const c=canvas.current!,ctx=c.getContext('2d')!,back=document.createElement('canvas'),bg=back.getContext('2d')!;
  let w=0,h=0,frame=0,prev=0,nextAuto=0,time=0,stage:'fill'|'launch'|'return'='fill',phase=0;
  let lastMix:ColorShare[]=[{color:'#e6c795',weight:1}];
  const layers:Layer[]=[],sparks:Spark[]=[],rockets:Rocket[]=[];
  const random=(n:number)=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
  function building(x:number,base:number,bw:number,bh:number,depth:number,seed:number){
   const colors=['#292a43','#1b2235','#101828'];bg.fillStyle=colors[depth];bg.fillRect(x,base-bh,bw,bh+40);bg.fillStyle=depth===2?'#192235':'#30314a';bg.fillRect(x,base-bh,3,bh);
   if(seed%4===0){bg.fillStyle=colors[depth];bg.fillRect(x+bw*.2,base-bh-8,bw*.65,10);bg.fillRect(x+bw*.4,base-bh-14,bw*.25,8)}
   for(let iy=0;iy<Math.floor((bh-12)/10);iy++)for(let ix=0;ix<Math.floor((bw-12)/9);ix++){const r=random(seed*133+iy*17+ix*97);if(r<.58)continue;bg.globalAlpha=(.13+r*.28)*(depth===0?.5:1);bg.fillStyle=r>.9?'#eecb94':r>.72?'#aeb6d0':'#868aa7';bg.fillRect(x+8+ix*9,base-bh+9+iy*10,3,4)}bg.globalAlpha=1;
  }
  function resize(){
   const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);back.width=c.width;back.height=c.height;bg.setTransform(d,0,0,d,0,0);const horizon=h*.72;
   const sky=bg.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#080e20');sky.addColorStop(.6,'#20203b');sky.addColorStop(1,'#625065');bg.fillStyle=sky;bg.fillRect(0,0,w,h);
   const glow=bg.createRadialGradient(w*.54,horizon,0,w*.54,horizon,w*.65);glow.addColorStop(0,'#b57c6b18');glow.addColorStop(1,'#b57c6b00');bg.fillStyle=glow;bg.fillRect(0,0,w,horizon);
   for(let i=0;i<90;i++){bg.globalAlpha=.1+random(i)*.35;bg.fillStyle='#d8deef';bg.beginPath();bg.arc(random(i+13)*w,random(i+21)*h*.55,random(i+100)*.65+.25,0,Math.PI*2);bg.fill()}bg.globalAlpha=1;
   for(let depth=0;depth<3;depth++){let x=-35,n=0;const base=horizon+depth*11;while(x<w){const bw=45+random(n+depth*41)*85,bh=35+random(n*7+depth*123)*h*.14;building(x,base,bw,bh,depth,n+depth*17);x+=bw-2;n++}
    if(depth===1){const ex=w*.31,eb=horizon-2,es=Math.min(1,h/780);building(ex-36*es,eb,72*es,173*es,1,51);building(ex-25*es,eb-171*es,50*es,42*es,1,52);building(ex-16*es,eb-211*es,32*es,24*es,1,53);bg.fillStyle='#1b2235';bg.fillRect(ex-5*es,eb-260*es,10*es,27*es);bg.fillRect(ex-1,eb-294*es,2,35*es);const tx=w*.73,ty=eb-230*es;bg.fillStyle='#192134';bg.beginPath();bg.moveTo(tx-33*es,eb);bg.lineTo(tx-19*es,ty);bg.lineTo(tx+19*es,ty);bg.lineTo(tx+34*es,eb);bg.fill();bg.strokeStyle='#b7c4d31e';for(let i=0;i<9;i++){bg.beginPath();bg.moveTo(tx-18*es,ty+i*24*es);bg.lineTo(tx+20*es,ty+i*24*es);bg.stroke()}bg.fillStyle='#8b98ae';bg.fillRect(tx-.7,ty-43*es,1.4,43*es)}
   }bg.fillStyle='#101828';bg.fillRect(0,horizon+25,w,h);
  }
  const ro=new ResizeObserver(resize);ro.observe(c);resize();
  function launch(colors:ColorShare[],custom=false){const color=colors.reduce((a,b)=>a.weight>b.weight?a:b).color;rockets.push({x:custom?w*.5:w*(.18+Math.random()*.64),y:custom?h-185:h*.75,target:h*(.22+Math.random()*.18),vy:330+Math.random()*40,color,colors:colors.map(c=>({...c})),trail:[]})}
  function burst(r:Rocket){
   const baseSpeed=Math.min(w*.24,h*.24,190),total=r.colors.reduce((s,c)=>s+c.weight,0);let particle=0;
   for(let ring=0;ring<3;ring++){const count=[60,90,120][ring],speed=baseSpeed*(.5+ring*.26);for(let i=0;i<count;i++){
    // Stratified, permuted samples preserve the sand proportions without blending the pigment colors.
    let pick=(((particle++*137)%270)+.5)/270*total,color=r.colors.at(-1)!.color;
    for(const share of r.colors){pick-=share.weight;if(pick<=0){color=share.color;break}}
    const a=i/count*Math.PI*2+ring*.31,jitter=.97+Math.random()*.06;sparks.push({x:r.x,y:r.y,vx:Math.cos(a)*speed*jitter,vy:Math.sin(a)*speed*jitter,life:1.65+Math.random()*.9,color,size:ring===2?1.4:1,seed:Math.random()*100})
   }}
  }
  const release=()=>{held.current=-1;setPressed(-1)};window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);window.addEventListener('blur',release);
  function draw(t:number){const dt=Math.min((t-prev)/1000||.016,.035);prev=t;time+=dt;ctx.clearRect(0,0,w,h);ctx.drawImage(back,0,0,w,h);
   const es=Math.min(1,h/780),beacons=[{x:w*.31,y:h*.72-2-294*es},{x:w*.73,y:h*.72-2-273*es}];
   beacons.forEach((p,i)=>{const on=(time+i*.26)%1.8<.44;ctx.save();ctx.globalAlpha=on?.9:.15;const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,6);glow.addColorStop(0,'#ef5a55b3');glow.addColorStop(1,'#ef5a5500');ctx.fillStyle=glow;ctx.fillRect(p.x-6,p.y-6,12,12);ctx.fillStyle='#ff6b61';ctx.beginPath();ctx.arc(p.x,p.y,1.35,0,Math.PI*2);ctx.fill();ctx.restore()});
   if(t>nextAuto){launch(lastMix);nextAuto=t+2300+Math.random()*900}
   if(stage==='fill'&&held.current>=0){const total=layers.reduce((v,l)=>v+l.amount,0),add=Math.min(dt/1.5,1-total),tail=layers.at(-1);if(tail?.index===held.current)tail.amount+=add;else layers.push({index:held.current,amount:add});if(total+add>=.999){lastMix=elements.map((el,index)=>({color:rgb(el.rgb),weight:layers.reduce((sum,l)=>sum+(l.index===index?l.amount:0),0)})).filter(c=>c.weight>0);launch(lastMix,true);nextAuto=t+2500;stage='launch';phase=0;release()}}
   if(stage!=='fill'){phase+=dt;if(stage==='launch'&&phase>.55){stage='return';phase=0;layers.length=0}else if(stage==='return'&&phase>.55){stage='fill';phase=0}}
   ctx.save();ctx.beginPath();ctx.rect(0,0,w,h*.76);ctx.clip();ctx.globalCompositeOperation='screen';
   for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.trail.push({x:r.x,y:r.y});if(r.trail.length>24)r.trail.shift();r.y-=r.vy*dt;for(let j=1;j<r.trail.length;j++){ctx.globalAlpha=j/r.trail.length*.65;ctx.strokeStyle=r.color;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(r.trail[j-1].x,r.trail[j-1].y);ctx.lineTo(r.trail[j].x,r.trail[j].y);ctx.stroke()}ctx.globalAlpha=1;ctx.fillStyle='#fff1cf';ctx.beginPath();ctx.arc(r.x,r.y,1.8,0,Math.PI*2);ctx.fill();if(r.y<=r.target){burst(r);rockets.splice(i,1)}}
   for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.life-=dt;if(p.life<=0){sparks.splice(i,1);continue}const ox=p.x,oy=p.y,drag=Math.exp(-dt*.52);p.vx*=drag;p.vy=p.vy*drag+18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.life*.8)*(.7+.3*Math.sin(t*.02+p.seed)**2);ctx.strokeStyle=p.color;ctx.lineWidth=p.size;ctx.beginPath();ctx.moveTo(ox-p.vx*.045,oy-p.vy*.045);ctx.lineTo(p.x,p.y);ctx.stroke();if(p.seed%7<1){ctx.fillStyle='#fff8e9';ctx.fillRect(p.x-.6,p.y-.6,1.2,1.2)}}ctx.restore();ctx.globalAlpha=1;
   const bw=Math.min(112,w*.3),bh=34,bx=w/2-bw/2,base=h-151,by=base+(stage==='launch'?-phase*140:stage==='return'?Math.pow(1-phase/.55,2)*65:0);ctx.save();ctx.globalAlpha=stage==='launch'?Math.max(0,1-phase*2):stage==='return'?Math.min(1,phase*3):1;ctx.fillStyle='#080f1d';ctx.fillRect(bx,by,bw,bh);let sy=by+bh-4;
   for(const l of layers){const lh=l.amount*(bh-8);ctx.fillStyle=rgb(elements[l.index].rgb);ctx.fillRect(bx+4,sy-lh,bw-8,lh+.2);ctx.save();ctx.fillStyle='#fff';ctx.globalAlpha*=.13;for(let q=0;q<Math.ceil(lh*5);q++)ctx.fillRect(bx+5+random(q+l.index*21)*(bw-10),sy-random(q*31+7)*lh,1,1);ctx.restore();sy-=lh}ctx.strokeStyle='#7d8aa14d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx,by+bh);ctx.lineTo(bx+bw,by+bh);ctx.lineTo(bx+bw,by);ctx.stroke();
   if(stage==='fill'&&held.current>=0){ctx.fillStyle=rgb(elements[held.current].rgb);for(let i=0;i<34;i++)ctx.fillRect(w/2+Math.sin(i*41)*9,by-45+(time*150+i*8)%60,1.3,1.8)}ctx.restore();frame=requestAnimationFrame(draw);
  }frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);window.removeEventListener('blur',release);held.current=-1};
 },[]);
 const release=()=>{held.current=-1;setPressed(-1)};
 return <div className="touch-artwork" onContextMenu={e=>e.preventDefault()} style={{position:'relative',background:'#101828'}}><canvas ref={canvas} aria-label="Fireworks above Manhattan. Hold an element to pour colored sand into the mixing box." style={{width:'100%',height:'100%'}}/><div style={{position:'absolute',left:'50%',bottom:44,transform:'translateX(-50%)',display:'flex',gap:'clamp(8px,2vw,20px)',alignItems:'end'}}>{elements.map((el,i)=><button key={el.symbol} aria-label={`Pour ${el.name}`} aria-pressed={pressed===i} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);held.current=i;setPressed(i)}} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();held.current=i;setPressed(i)}}} onKeyUp={release} onBlur={release} style={{position:'relative',isolation:'isolate',overflow:'hidden',width:'clamp(40px,6vw,58px)',height:'clamp(48px,7vw,65px)',border:'1px solid #a8b5ca40',borderTopColor:'#a8b5ca25',background:'#09111f',color:'#f2f3f8',fontSize:18,fontWeight:400,padding:0,transform:pressed===i?'translateY(-7px)':'none',transition:'transform 160ms ease',touchAction:'none'}}><span aria-hidden="true" style={{position:'absolute',inset:'18% 3px 3px',background:rgb(el.rgb),zIndex:-1,opacity:pressed===i?.9:.65,clipPath:'polygon(0 9%, 17% 5%, 33% 8%, 51% 0, 73% 6%, 100% 3%, 100% 100%, 0 100%)'}}/><span aria-hidden="true" style={{position:'absolute',inset:'22% 3px 3px',zIndex:-1,backgroundImage:'radial-gradient(#ffffff8c .6px, transparent .8px), radial-gradient(#00000070 .6px, transparent .8px)',backgroundSize:'4px 5px, 5px 4px',backgroundPosition:'0 0, 2px 2px',opacity:.35}}/>{el.symbol}</button>)}</div></div>
}
