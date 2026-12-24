// The characters a .woff2 font has, read with Node alone, so the check also runs on Cloudflare's build machine
import {readFileSync} from 'fs';import {brotliDecompressSync} from 'zlib'
export function chars(file){
  const b=readFileSync(file);if(b.toString('latin1',0,4)!=='wOF2')throw Error(file+' is not a woff2')
  let p=48,at=0,cmap=-1;const num=()=>{let v=0,c;do{c=b[p++];v=v*128+(c&127)}while(c&128);return v}
  for(let i=b.readUInt16BE(12);i--;){const f=b[p++],tag=f&63,ver=f>>6;if(tag===63)p+=4
    let len=num();if((tag===10||tag===11)?ver!==3:ver!==0)len=num();if(tag===0)cmap=at;at+=len}
  if(cmap<0)throw Error(file+' has no cmap')
  const t=brotliDecompressSync(b.subarray(p,p+b.readUInt32BE(20))).subarray(cmap),out=new Set()
  for(let i=0;i<t.readUInt16BE(2);i++){const o=t.readUInt32BE(8+i*8),kind=t.readUInt16BE(o)
    if(kind===12)for(let g=0;g<t.readUInt32BE(o+12);g++){const q=o+16+g*12;for(let c=t.readUInt32BE(q);c<=t.readUInt32BE(q+4);c++)out.add(String.fromCodePoint(c))}
    if(kind===4){const n=t.readUInt16BE(o+6),end=o+14,start=end+n+2,delta=start+n,off=delta+n
      for(let s=0;s<n;s+=2)for(let c=t.readUInt16BE(start+s);c<=t.readUInt16BE(end+s)&&c<65535;c++){const r=t.readUInt16BE(off+s)
        const g=r?t.readUInt16BE(off+s+r+2*(c-t.readUInt16BE(start+s))):c;if(g&&((g+t.readUInt16BE(delta+s))&65535))out.add(String.fromCharCode(c))}}}
  return out}
