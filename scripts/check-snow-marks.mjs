import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
let frame, effect;const handlers={},markLines=[];
function context(isMark){let path=[];const base={fillStyle:'',strokeStyle:'',globalAlpha:1,beginPath(){path=[]},moveTo(x,y){path.push([x,y])},lineTo(x,y){path.push([x,y])},stroke(){if(isMark)markLines.push({path:[...path],color:this.strokeStyle,alpha:this.globalAlpha})},createLinearGradient(){return {addColorStop(){}}}};return new Proxy(base,{get:(o,k)=>k in o?o[k]:(()=>{})});}
const canvas={clientWidth:1280,clientHeight:720,getBoundingClientRect:()=>({width:1280,height:720,left:0,top:0}),getContext:()=>context(false),addEventListener:(k,v)=>handlers[k]=v,removeEventListener(){},setPointerCapture(){}};
const marks={getContext:()=>context(true)};
const react={useRef:()=>({current:canvas}),useEffect:fn=>{effect=fn}};
const sandbox={exports:{},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:()=>null,jsxs:()=>null}:{default:()=>null},document:{createElement:()=>marks},ResizeObserver:class{observe(){}disconnect(){}},devicePixelRatio:1,requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){},Math};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/scenes/Snow.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,sandbox);
sandbox.exports.default();effect();
handlers.pointerdown({clientX:192,clientY:720*.43-14,pointerId:1});handlers.pointermove({clientX:500,clientY:350});handlers.pointerup();
frame(16);const early=markLines.flatMap(v=>v.path.map(p=>p[1]));assert(Math.min(...early)>-13,'An untouched upper wing appeared early');
for(let t=32;t<=640;t+=16)frame(t);
assert(Math.min(...markLines.flatMap(v=>v.path.map(p=>p[1]))) < -23,'Wing never filled during the sweep');
assert(markLines.every(v=>v.color==='#b5c9d2'&&v.alpha===1),'Marks must stay opaque and uniform');
console.log('PASS: opaque marks, no early upper wing, gradual completed sweep');
