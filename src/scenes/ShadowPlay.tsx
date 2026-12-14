import {useEffect,useRef} from 'react';

// Four original paper-cut profiles; all coordinates are shared by the puppets and their projections.
const silhouettes=[
  {name:'Donkey',path:'M -54 -12 C -64 -20 -68 -35 -66 -42 C -64 -45 -60 -39 -59 -29 L -48 -23 C -30 -30 -8 -31 8 -26 L 16 -47 L 22 -62 L 21 -88 Q 23 -99 28 -89 L 32 -66 L 38 -86 Q 43 -95 44 -84 L 41 -61 L 48 -51 L 61 -44 Q 68 -41 63 -34 L 47 -29 L 36 -36 L 31 -18 L 26 3 L 25 34 L 31 39 L 30 44 L 16 44 L 12 12 L 7 4 L -2 7 L -5 35 L 0 40 L -1 44 L -14 44 L -13 8 L -32 6 L -38 29 L -34 38 L -40 41 L -49 34 L -46 6 L -53 -3 Z',eye:[47,-43]},
  {name:'Dog',path:'M -53 -5 C -65 -10 -70 -26 -65 -40 Q -61 -46 -58 -39 C -60 -27 -55 -21 -43 -22 L -18 -26 C -5 -29 7 -23 14 -21 L 23 -37 L 25 -50 Q 28 -59 38 -58 L 47 -54 L 53 -45 L 66 -42 Q 70 -38 65 -34 L 52 -31 L 44 -26 L 39 -13 L 36 1 L 35 32 Q 46 35 42 41 L 27 41 L 23 10 L 14 8 L 10 30 Q 18 33 15 39 L 1 39 L 1 8 L -22 10 L -28 22 L -26 35 L -18 38 L -20 43 L -35 42 L -38 21 L -34 8 L -42 7 L -48 28 L -46 35 L -39 39 L -42 43 L -54 39 L -58 26 L -54 7 Z M 29 -51 Q 17 -53 21 -38 Q 21 -28 27 -29 Q 35 -37 35 -48 Z',eye:[48,-44]},
  {name:'Cat',path:'M -38 5 C -57 7 -72 -1 -72 -20 C -72 -36 -60 -44 -49 -38 C -43 -34 -45 -26 -51 -26 C -55 -33 -63 -27 -61 -17 C -60 -7 -49 -5 -39 -9 C -29 -22 -11 -28 8 -20 L 20 -30 L 18 -51 L 22 -67 L 33 -54 L 43 -54 L 54 -66 L 55 -47 L 60 -38 L 54 -28 L 45 -24 L 37 -14 L 31 6 L 33 34 L 39 38 L 38 42 L 24 42 L 20 15 L 11 13 L 8 35 L 14 39 L 12 43 L -1 43 L -4 13 L -20 12 L -24 26 L -21 36 L -14 39 L -16 44 L -31 43 L -35 26 L -32 15 L -39 17 L -45 34 L -41 40 L -45 44 L -55 39 L -53 24 Z',eye:[47,-42]},
  {name:'Rooster',path:'M -13 15 C -34 13 -50 -1 -53 -20 C -61 -17 -65 -7 -68 -3 C -68 -23 -60 -43 -46 -45 C -55 -52 -69 -45 -74 -37 C -70 -59 -47 -67 -33 -54 C -38 -67 -48 -72 -58 -70 C -42 -81 -22 -67 -18 -46 C -13 -35 -5 -31 5 -29 L 11 -40 L 14 -57 L 20 -66 L 18 -74 Q 18 -83 24 -78 Q 25 -89 31 -82 Q 37 -90 40 -79 Q 48 -82 46 -72 L 48 -65 L 55 -59 L 69 -55 L 55 -50 Q 57 -41 49 -43 Q 49 -29 44 -28 Q 36 -30 39 -40 L 32 -32 C 39 -17 32 4 14 14 L 12 32 L 24 38 L 24 42 L 10 39 L 4 43 L 1 40 L 6 33 L 3 17 L -4 18 L -8 34 L 1 40 L -1 43 L -13 39 L -24 41 L -25 37 L -14 33 Z',eye:[43,-59]},
];
type Puppet={x:number;y:number;vx:number;vy:number;homeX:number;homeY:number;angle:number;path:Path2D;shadowMask:HTMLCanvasElement;eye:number[];name:string};

export default function ShadowPlay(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const c=canvas.current!,ctx=c.getContext('2d')!;let w=0,h=0,scale=1,raf=0,last=0,active=-1,pointerId=-1,target={x:0,y:0},offset={x:0,y:0};
    const puppets:Puppet[]=silhouettes.map(p=>{
      const path=new Path2D(p.path),shadowMask=document.createElement('canvas');
      shadowMask.width=510;shadowMask.height=810;
      const mask=shadowMask.getContext('2d')!;mask.scale(3,3);mask.translate(85,110);mask.fillStyle='#363531';
      // Union the opaque animal and rod first. Opacity and blur are applied only to this single composite image.
      mask.fill(path);mask.fillRect(-1.8,9,3.6,130);
      return {x:0,y:0,vx:0,vy:0,homeX:0,homeY:0,angle:0,path,shadowMask,eye:p.eye,name:p.name};
    });
    function resize(){const b=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=b.width;h=b.height;c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);scale=Math.min(1.1,w/740,h/660);const span=Math.min(w*.78,760);puppets.forEach((p,i)=>{p.x=p.homeX=w/2+(i-1.5)*span/3;p.y=p.homeY=h*.79;p.vx=p.vy=p.angle=0});active=-1}
    const ro=new ResizeObserver(resize);ro.observe(c);resize();
    const local=(e:PointerEvent)=>{const b=c.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
    function pick(x:number,y:number){for(let i=puppets.length-1;i>=0;i--){const p=puppets[i],dx=(x-p.x)/scale,dy=(y-p.y)/scale,cs=Math.cos(-p.angle),sn=Math.sin(-p.angle),px=dx*cs-dy*sn,py=dx*sn+dy*cs;ctx.save();ctx.setTransform(1,0,0,1,0,0);const hit=ctx.isPointInPath(p.path,px,py);ctx.restore();if((Math.abs(px)<15&&py>12&&py<135)||hit)return i}return-1}
    function down(e:PointerEvent){const pos=local(e),i=pick(pos.x,pos.y);if(i<0)return;if(pointerId>=0&&c.hasPointerCapture(pointerId))c.releasePointerCapture(pointerId);active=i;pointerId=e.pointerId;c.setPointerCapture(e.pointerId);offset={x:pos.x-puppets[i].x,y:pos.y-puppets[i].y};target={x:puppets[i].x,y:puppets[i].y};c.style.cursor='grabbing'}
    function move(e:PointerEvent){const pos=local(e);if(active>=0&&e.pointerId===pointerId){target={x:Math.max(70*scale,Math.min(w-70*scale,pos.x-offset.x)),y:Math.max(h*.25,Math.min(h*.83,pos.y-offset.y))}}else if(active<0)c.style.cursor=pick(pos.x,pos.y)>=0?'grab':'default'}
    function up(e:PointerEvent){if(e.pointerId!==pointerId)return;active=-1;pointerId=-1;c.style.cursor='grab'}
    const blur=()=>{active=-1;pointerId=-1};c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('lostpointercapture',up);window.addEventListener('blur',blur);
    function cutout(p:Puppet,shadow=false){if(shadow){ctx.drawImage(p.shadowMask,-85,-110,170,270);return}ctx.fill(p.path);ctx.fillRect(-1.8,9,3.6,130);ctx.fillStyle='#d6d5cf';ctx.beginPath();ctx.arc(p.eye[0],p.eye[1],1.25,0,Math.PI*2);ctx.fill()}
    function draw(t:number){const dt=Math.min((t-last)/1000||.016,.032);last=t;const wall=ctx.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#e8e7e2');wall.addColorStop(.76,'#f6f5f0');wall.addColorStop(1,'#deded7');ctx.fillStyle=wall;ctx.fillRect(0,0,w,h);ctx.fillStyle='#eeede6';ctx.fillRect(0,h*.85,w,h*.15);ctx.strokeStyle='#8c8c801d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,h*.85);ctx.lineTo(w,h*.85);ctx.stroke();
      puppets.forEach((p,i)=>{const tx=i===active?target.x:p.homeX,ty=i===active?target.y:p.homeY,k=i===active?230:70,damping=i===active?24:11;p.vx+=(tx-p.x)*k*dt;p.vy+=(ty-p.y)*k*dt;p.vx*=Math.exp(-dt*damping);p.vy*=Math.exp(-dt*damping);p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=((i===active?Math.max(-.2,Math.min(.2,p.vx*.0009)):0)-p.angle)*(1-Math.exp(-dt*9));});
      // Project from the low central light onto the wall; elevation changes both magnification and displacement.
      for(const p of puppets){const lift=Math.max(0,(p.homeY-p.y)/(h*.49));if(lift<.008)continue;const z=1.08+lift*1.8,sx=w*.5+(p.x-w*.5)*(1+lift*.42),sy=Math.max(145*scale,p.y-lift*h*.33);ctx.save();ctx.beginPath();ctx.rect(0,0,w,h*.85);ctx.clip();ctx.translate(sx,sy);ctx.transform(1,0,(p.x-w*.5)/w*.08,1,0,0);ctx.rotate(p.angle*.65);ctx.scale(scale*z,scale*z);ctx.filter=`blur(${(2+lift*2)/z}px)`;ctx.globalAlpha=Math.min(.27,lift*.43);cutout(p,true);ctx.restore()}
      for(let i=0;i<puppets.length;i++){if(i===active)continue;const p=puppets[i];ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.scale(scale,scale);ctx.fillStyle='#343632';cutout(p);ctx.restore()}
      if(active>=0){const p=puppets[active];ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.scale(scale,scale);ctx.fillStyle='#2c2e2b';cutout(p);ctx.restore()}
      raf=requestAnimationFrame(draw);
    }raf=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(raf);ro.disconnect();c.removeEventListener('pointerdown',down);c.removeEventListener('pointermove',move);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up);c.removeEventListener('lostpointercapture',up);window.removeEventListener('blur',blur)};
  },[]);
  return <div style={{position:'relative',background:'#eeede7'}}><canvas ref={canvas} aria-label="Bremen shadow puppets. Drag one animal upward to cast its shadow; release to return it." style={{width:'100%',height:'100%'}}/></div>;
}

