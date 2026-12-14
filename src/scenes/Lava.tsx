import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';

export default function Lava(){const host=useRef<HTMLDivElement>(null);const[failed,setFailed]=useState(false);
 useEffect(()=>{const el=host.current;if(!el)return;let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{setFailed(true);return}renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);el.appendChild(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;touch-action:none;cursor:grab';
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,40);camera.position.set(0,1.2,10.7);camera.lookAt(0,.1,0);scene.add(new THREE.HemisphereLight(0xffedf9,0x61527c,3));const key=new THREE.DirectionalLight(0xffebda,5);key.position.set(-3,5,4);scene.add(key);const rim=new THREE.PointLight(0xb8a2ff,25,12);rim.position.set(3,1,-2);scene.add(rim);const bottom=new THREE.PointLight(0xffb45b,25,5);bottom.position.set(0,-1.8,1);scene.add(bottom);
 const assembly=new THREE.Group();scene.add(assembly);const metal=new THREE.MeshStandardMaterial({color:0x514d60,metalness:.8,roughness:.24});const glassMat=new THREE.MeshPhysicalMaterial({color:0xe2dbe9,transparent:true,opacity:.13,roughness:.1,metalness:.2,side:THREE.DoubleSide,depthWrite:false});
 function cylinder(top:number,bot:number,h:number,y:number,mat:THREE.Material){const m=new THREE.Mesh(new THREE.CylinderGeometry(top,bot,h,80,1,false),mat);m.position.y=y;assembly.add(m);return m}
 cylinder(.92,1.18,.65,-2.04,metal);cylinder(.48,.71,.32,2.19,metal);const glass=cylinder(.7,.94,3.8,.1,glassMat);glass.renderOrder=4;
 const liquidBack=new THREE.MeshPhysicalMaterial({color:0x118bc2,emissive:0x087da8,emissiveIntensity:.5,transparent:true,opacity:.85,roughness:.45,side:THREE.BackSide,depthWrite:false});const liquidFront=new THREE.MeshPhysicalMaterial({color:0x39cadd,transparent:true,opacity:.1,roughness:.2,side:THREE.FrontSide,depthWrite:false});const liquid=cylinder(.674,.913,3.64,.04,liquidBack);liquid.renderOrder=1;const liquidFace=cylinder(.674,.913,3.64,.04,liquidFront);liquidFace.renderOrder=3;
 const surface=new THREE.Mesh(new THREE.CircleGeometry(.675,72),new THREE.MeshBasicMaterial({color:0x88e5e6,transparent:true,opacity:.27,side:THREE.DoubleSide,depthWrite:false}));surface.rotation.x=-Math.PI/2;surface.position.y=1.86;surface.renderOrder=3;assembly.add(surface);
 const rimMat=new THREE.MeshStandardMaterial({color:0xbcb1c1,metalness:.9,roughness:.23});cylinder(.94,.94,.055,-1.8,rimMat);cylinder(.7,.7,.045,2,rimMat);
 const fluidMat=new THREE.MeshPhysicalMaterial({color:0xf54c8d,emissive:0xb41956,emissiveIntensity:.44,metalness:0,roughness:.56,clearcoat:.2,clearcoatRoughness:.35});const fluid=new MarchingCubes(40,fluidMat,false,false,50000);fluid.isolation=0;fluid.scale.set(1.04,1.72,.92);assembly.add(fluid);
 const warmBase=new THREE.Mesh(new THREE.CylinderGeometry(.88,.88,.06,64),new THREE.MeshStandardMaterial({color:0xffd26b,emissive:0xff9b31,emissiveIntensity:.8,roughness:.45}));warmBase.position.y=-1.76;assembly.add(warmBase);
 const plinth=new THREE.Mesh(new THREE.CircleGeometry(1.4,64),new THREE.MeshBasicMaterial({color:0x5b4c70,transparent:true,opacity:.12}));plinth.rotation.x=-Math.PI/2;plinth.position.y=-2.38;scene.add(plinth);
 const nodes=Array.from({length:7},(_,i)=>({x:0,y:0,z:0,rx:.3,ry:.2,rz:.3,phase:i*.91}));
 const res=fluid.resolution,field=fluid.field;let frame=0,raf=0,last=0,angle=.2,tilt=0,vx=0,vy=0,down=false,previousX=0,previousY=0,push=0,pushV=0,phase=0;const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight,false);camera.aspect=el.clientWidth/el.clientHeight;camera.position.z=camera.aspect<.8?14.5:10.7;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(el);resize();
 const start=(e:PointerEvent)=>{down=true;previousX=e.clientX;previousY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);renderer.domElement.style.cursor='grabbing';const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);if(ray.intersectObject(fluid,false).length)pushV=.05};const move=(e:PointerEvent)=>{if(!down)return;vx=(e.clientX-previousX)*.006;vy=(e.clientY-previousY)*.003;angle+=vx;tilt=THREE.MathUtils.clamp(tilt+vy,-.35,.35);previousX=e.clientX;previousY=e.clientY;pushV+=Math.min(Math.abs(vy),.015)};const end=()=>{down=false;renderer.domElement.style.cursor='grab'};
 renderer.domElement.addEventListener('pointerdown',start);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',end);renderer.domElement.addEventListener('pointercancel',end);
 const loop=(time:number)=>{const dt=Math.min((time-last)/16.67||1,2);last=time;phase+=.019*dt;pushV=(pushV-push*.025*dt)*Math.pow(.94,dt);push=THREE.MathUtils.clamp(push+pushV*dt,-.2,.2);if(!down){angle+=vx*dt;vx*=Math.pow(.94,dt);tilt*=Math.pow(.995,dt)}assembly.rotation.y=angle;assembly.rotation.x=tilt;fluid.position.y=push*.25;
 if(frame++%2===0){
  // Compact-support metaballs create liquid necks as moving wax masses merge and split.
  // No punched holes or fixed egg surface: all visible wax belongs to this density field.
  nodes.forEach((n,i)=>{const a=phase*.48+n.phase;n.x=Math.sin(a*.81+i*1.3)*(.31+Math.sin(phase*.29+i)*.08);n.y=Math.sin(a)*.72;n.z=Math.cos(a*.73+i)*.28;const size=.41+.055*Math.sin(phase*.67+i*1.7);n.rx=size;n.ry=(size*.64)*(1+.24*Math.cos(a));n.rz=size*.94});
  let index=0;
  for(let z=0;z<res;z++)for(let y=0;y<res;y++)for(let x=0;x<res;x++){
   const X=x/res*2-1,Y=y/res*2-1,Z=z/res*2-1;let density=0;
   for(const n of nodes){const dx=(X-n.x)/n.rx,dy=(Y-n.y)/n.ry,dz=(Z-n.z)/n.rz,q=dx*dx+dy*dy+dz*dz;if(q<1){const v=1-q;density+=v*v*v*3.8}}
   const bx=X/.79,by=(Y+.985)/.20,bz=Z/.77,q=bx*bx+by*by+bz*bz;if(q<1){const v=1-q;density+=v*v*v*4.1}
   field[index++]=density-.68;
  }
  fluid.update();
 }
 renderer.render(scene,camera);raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
 return()=>{cancelAnimationFrame(raf);observer.disconnect();renderer.domElement.removeEventListener('pointerdown',start);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',end);renderer.domElement.removeEventListener('pointercancel',end);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose())}});renderer.dispose();renderer.domElement.remove()};
 },[]);
 return <div style={{position:'relative',background:'radial-gradient(ellipse at 50% 42%,#eee8ef,#d6cedd)'}}><div ref={host} style={{position:'absolute',inset:0}} aria-label="Lava lamp: drag to rotate or move the floating wax"/>{failed&&<div role="img" aria-label="WebGL unavailable" style={{position:'absolute',top:'45%',left:'50%',fontSize:32,opacity:.5}}>◇</div>}</div>
}

