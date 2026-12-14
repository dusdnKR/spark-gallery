import {useEffect,useRef} from 'react';

type Grain={col:number;row:number;tone:number};
type Definition={color:string;duration:number;half:number;wide:number;kind:number};
type Glass=Definition&{grains:Grain[];mask:Uint8Array;occupied:Int32Array;cols:number;rows:number;cell:number;flip:number;rotating:boolean;x:number;y:number;scale:number;budget:number;accumulator:number;step:number};
const definitions:Definition[]=[{color:'#b59a6f',duration:12,half:112,wide:46,kind:0},{color:'#a8776c',duration:18,half:140,wide:57,kind:1},{color:'#708f95',duration:25,half:123,wide:64,kind:2},{color:'#887c98',duration:35,half:158,wide:45,kind:3}];
// All four profiles are centrally symmetric, so a half turn maps every valid cell to a valid cell.
function widthAt(s:Definition,y:number){const t=Math.min(1,Math.abs(y)/s.half),neck=3.4;
 if(s.kind===0)return neck+(s.wide-neck)*t; // Straight conical chambers.
 if(s.kind===1)return neck+(s.wide-neck)*Math.pow(Math.sin(Math.PI*t*.91),.8); // Round bulb with a short rim.
 if(s.kind===2)return neck+(s.wide-neck)*Math.min(1,Math.max(0,(t-.05)/.38)); // Broad square shoulders, long straight sides.
 return neck+(s.wide-neck)*Math.pow(Math.sin(Math.PI*Math.max(0,t-.12)/1.04),1.7); // Long neck, teardrop bulbs.
}
function createGlass(def:Definition):Glass{const cell=2.1,cols=Math.ceil(def.wide*2/cell)+5|1,rows=Math.ceil(def.half*2/cell)+1|1,mask=new Uint8Array(cols*rows),occupied=new Int32Array(cols*rows),grains:Grain[]=[];occupied.fill(-1);const s:Glass={...def,cell,cols,rows,mask,occupied,grains,flip:0,rotating:false,x:0,y:0,scale:1,budget:0,accumulator:0,step:0};const candidates:{col:number;row:number}[]=[];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const y=(row-(rows-1)/2)*cell,x=(col-(cols-1)/2)*cell;const valid=Math.abs(y)<def.half-2&&Math.abs(x)<widthAt(def,y)-1.1;if(valid){mask[row*cols+col]=1;if(y<0)candidates.push({col,row})}}
 // Fill the lower part of the upper chamber, leaving a visibly empty rim.
 candidates.sort((a,b)=>b.row-a.row||Math.abs(a.col-cols/2)-Math.abs(b.col-cols/2));const count=Math.floor(candidates.length*.73);for(let i=0;i<count;i++){const p=candidates[i];grains.push({...p,tone:i%7});occupied[p.row*cols+p.col]=i}return s;
}
function invert(s:Glass){s.occupied.fill(-1);for(let i=0;i<s.grains.length;i++){const p=s.grains[i];p.col=s.cols-1-p.col;p.row=s.rows-1-p.row;s.occupied[p.row*s.cols+p.col]=i}s.budget=0;s.accumulator=0}
function stepSand(s:Glass){s.step++;s.budget=Math.min(4,s.budget+s.grains.length/s.duration/60);const middle=(s.rows-1)/2;
 // Descending rows prevent a grain from being moved more than one cell in a simulation step.
 for(let row=s.rows-2;row>=0;row--){const reverse=(s.step+row)%2===0;for(let k=0;k<s.cols;k++){const col=reverse?s.cols-1-k:k,index=row*s.cols+col,id=s.occupied[index];if(id<0)continue;const crossing=row===middle;if(crossing&&s.budget<1)continue;const side=(id+s.step)%2?1:-1;for(const dx of[0,side,-side]){const nc=col+dx,nr=row+1;if(nc<0||nc>=s.cols)continue;const next=nr*s.cols+nc;if(s.mask[next]&&s.occupied[next]<0){s.occupied[index]=-1;s.occupied[next]=id;s.grains[id].col=nc;s.grains[id].row=nr;if(crossing)s.budget-=1;break}}}}
}
export default function Hourglasses(){const ref=useRef<HTMLCanvasElement>(null),flipRef=useRef<(i:number)=>void>(()=>{});
 useEffect(()=>{const canvas=ref.current!,ctx=canvas.getContext('2d')!;let w=1,h=1,raf=0,last=0;const glasses=definitions.map(createGlass);
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);glasses.forEach((s,i)=>{s.x=w*(.17+i*.22);s.y=h*.55;s.scale=Math.min(1.2,(w-100)/720,(h-200)/350)})};const ro=new ResizeObserver(resize);ro.observe(canvas);resize();flipRef.current=(i:number)=>{const s=glasses[i];if(!s.rotating){s.rotating=true;s.flip=0}};
 const path=(s:Glass)=>{ctx.beginPath();for(let j=0;j<=100;j++){const y=-s.half+j*s.half*2/100,x=widthAt(s,y);if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y)}for(let j=100;j>=0;j--){const y=-s.half+j*s.half*2/100;ctx.lineTo(-widthAt(s,y),y)}ctx.closePath()};
 const paint=(s:Glass)=>{const a=s.wide,b=s.half;ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.scale,s.scale);if(s.rotating){const p=Math.min(1,s.flip/.68),ease=p*p*(3-2*p);ctx.rotate(Math.PI*ease)}path(s);const fill=ctx.createLinearGradient(-a,0,a,0);fill.addColorStop(0,'rgba(255,255,255,.6)');fill.addColorStop(.25,'rgba(255,255,255,.04)');fill.addColorStop(.8,'rgba(255,255,255,.05)');fill.addColorStop(1,'rgba(255,255,255,.4)');ctx.fillStyle=fill;ctx.fill();
 // Each visible dot is one persistent grain. There are no separate mass-scaled pile polygons.
 for(const p of s.grains){ctx.fillStyle=s.color;const x=(p.col-(s.cols-1)/2)*s.cell,y=(p.row-(s.rows-1)/2)*s.cell;ctx.fillRect(x-s.cell*.48,y-s.cell*.48,s.cell*.96,s.cell*.96);if(p.tone===0){ctx.fillStyle='rgba(255,255,255,.17)';ctx.fillRect(x-.7,y-.7,.8,.8)}}
 path(s);ctx.strokeStyle='rgba(85,105,111,.35)';ctx.lineWidth=1.2;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.6;ctx.beginPath();for(let i=12;i<90;i++){const y=-b+i*b/100,x=-widthAt(s,y)+5;if(i===12)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();ctx.beginPath();for(let i=12;i<90;i++){const y=i*b/100,x=widthAt(s,y)-5;if(i===12)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();
 const rim=widthAt(s,b)+8;ctx.fillStyle='#717b7b';ctx.fillRect(-rim,-b-8,rim*2,6);ctx.fillRect(-rim,b+2,rim*2,6);if(s.kind===0||s.kind===2){ctx.fillStyle='#8d9694';ctx.fillRect(-a-7,-b-2,2,b*2+4);ctx.fillRect(a+5,-b-2,2,b*2+4)}ctx.restore()};
 const draw=(t:number)=>{const dt=Math.min(.05,(t-last)/1000||.016);last=t;ctx.fillStyle='#e7e9e5';ctx.fillRect(0,0,w,h);for(const s of glasses){if(s.rotating){s.flip+=dt;if(s.flip>=.68){invert(s);s.flip=0;s.rotating=false}}else{s.accumulator+=dt;while(s.accumulator>=1/60){stepSand(s);s.accumulator-=1/60}}ctx.fillStyle='rgba(76,88,89,.06)';ctx.beginPath();ctx.ellipse(s.x,s.y+(s.half+16)*s.scale,s.wide*s.scale,5*s.scale,0,0,Math.PI*2);ctx.fill();paint(s)}raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(raf);ro.disconnect()}},[]);
 return <div style={{position:'relative',height:'100%',background:'#e7e9e5'}}><canvas ref={ref} aria-label="Four hourglasses with conserved sand grains" style={{width:'100%',height:'100%'}}/>{definitions.map((s,i)=><button key={s.duration} aria-label={`Turn over ${s.duration}-second hourglass`} onClick={()=>flipRef.current(i)} style={{position:'absolute',left:`${8+i*22}%`,top:'23%',width:'18%',height:'63%',border:0,background:'transparent',cursor:'pointer'}}/>)}</div>
}
