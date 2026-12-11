/* O service worker com fetch e cache simulados: só resposta boa entra no cache; com erro do servidor
   ou sem rede, vale a cópia guardada do mesmo endereço. Uso: node testes/sw.js */
const fs=require('fs');const A=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'..','sw.js'),'utf8');
const store=new Map();const listeners={};
const cache={put:(r,v)=>{store.set(r.url||r,v);return Promise.resolve();},addAll:()=>Promise.resolve()};
const caches={open:()=>Promise.resolve(cache),match:r=>Promise.resolve(store.get(typeof r==='string'?new URL(r,'https://x.io/brew/').href:r.url)),keys:()=>Promise.resolve([])};
let nextResp;const fetch=()=>nextResp instanceof Error?Promise.reject(nextResp):Promise.resolve(nextResp);
const self={addEventListener:(t,f)=>listeners[t]=f,skipWaiting(){},clients:{claim(){}}};
new Function('self','caches','fetch','location',src)(self,caches,fetch,{origin:'https://x.io'});
const R=(status,body)=>({ok:status>=200&&status<300,status,body,clone(){return R(status,body);}});
async function go(url,mode){const waits=[];let resp;const e={request:{method:'GET',url,mode,destination:mode==='navigate'?'document':''},respondWith:p=>resp=p,waitUntil:p=>waits.push(p)};
 listeners.fetch(e);const out=await resp;await Promise.all(waits);return out;}
(async()=>{
 const doc='https://x.io/brew/brew.html',ico='https://x.io/brew/icon-192.png';
 nextResp=R(200,'versão boa');A.equal((await go(doc,'navigate')).body,'versão boa');A.equal(store.get(doc).body,'versão boa');
 nextResp=R(404,'erro');A.equal((await go(doc,'navigate')).body,'versão boa','404 deve servir a cópia');A.equal(store.get(doc).body,'versão boa','404 não pode entrar');
 nextResp=new Error('offline');A.equal((await go(doc,'navigate')).body,'versão boa');
 nextResp=R(503,'x');A.equal((await go(ico,'no-cors')).body,'x');A.ok(!store.has(ico),'erro de asset não entra');
 nextResp=R(200,'png');A.equal((await go(ico,'no-cors')).body,'png');A.equal(store.get(ico).body,'png');
 nextResp=new Error('offline');A.equal((await go(ico,'no-cors')).body,'png');
 nextResp=R(404,'nada');A.equal((await go('https://x.io/brew/outra.html','navigate')).body,'nada','404 de outra página não vira o app');
 console.log('sw OK');
})().catch(e=>{console.error(e);process.exit(1)});
