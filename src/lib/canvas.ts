import {useEffect,useRef} from 'react';
export function useCanvas(setup:(canvas:HTMLCanvasElement,ctx:CanvasRenderingContext2D)=>void|(()=>void)) {const ref=useRef<HTMLCanvasElement>(null);useEffect(()=>{const c=ref.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;return setup(c,ctx)},[]);return ref;}
export function fitCanvas(c:HTMLCanvasElement){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=r.width*d;c.height=r.height*d;c.getContext('2d')?.setTransform(d,0,0,d,0,0);return {w:r.width,h:r.height,dpr:d};}
