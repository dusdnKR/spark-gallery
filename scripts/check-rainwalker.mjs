import sharp from 'sharp';import assert from 'node:assert/strict';
const {data}=await sharp('public/assets/rainwalker-original.svg').resize(220,370).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const roof=[];for(let x=0;x<220;x++){let top=-1;for(let y=0;y<95;y++)if(data[(y*220+x)*4+3]>128){top=y;break}roof.push(top)}
assert(roof.every(y=>y>=0),'Umbrella collision must cover all 220 columns');
assert(roof[20]>roof[70]&&roof[200]>roof[150],'Paint should flow down away from the centre');
console.log('PASS original umbrella alpha collision: 220 columns, sloping canopy');
