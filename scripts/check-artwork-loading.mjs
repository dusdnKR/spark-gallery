import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
for(const scene of ['Paint','Troll']){
 let effect,frame,cleanup;const images=[],states=[],draws=[];
 const ctx=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),drawImage:(...args)=>draws.push(args),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:(()=>{})});
 const canvas={clientWidth:1280,clientHeight:720,style:{},getBoundingClientRect:()=>({width:1280,height:720,left:0,top:0}),getContext:()=>ctx,addEventListener(){},removeEventListener(){}};
 const react={useRef:v=>({current:v===null?canvas:v}),useState:v=>[v,s=>states.push(s)],useEffect:fn=>effect=fn};
 const scope={exports:{},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:()=>null,jsxs:()=>null}:{default:()=>null},document:{createElement:()=>({...canvas})},Image:class{constructor(){this.naturalWidth=220;this.naturalHeight=370;images.push(this)}},ImageData:class{constructor(data){this.data=data}},ResizeObserver:class{observe(){}disconnect(){}},devicePixelRatio:1,requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){},performance:{now:()=>0},Uint8ClampedArray,Math};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/scenes/'+scene+'.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,scope);
 scope.exports.default();cleanup=effect();for(let t=16;t<=1600;t+=16)frame(t);
 assert(!states.includes('ready'),scene+' prematurely ready');
 images[0].onerror();assert.equal(states.at(-1),'error');
 images[0].onload();assert.equal(states.at(-1),'ready');frame(1616);assert(draws.length>0);
 const late=images[0].onload;cleanup();const n=states.length;late();assert.equal(states.length,n,scene+' updated after unmount');
 console.log('PASS '+scene+': delayed load, error, ready and unmount lifecycle');
}
