/* IARACING · guarda o jogo no aparelho.
   Abre na hora com a cópia guardada e, por trás, confere se há versão nova no site. Se houver, guarda e avisa o jogo.
   Só cuida da página do jogo e do three.js. Ranking e salas online sempre vão para a internet. */
const C='iaracing-1',CASA=new URL('./',self.location).href,LIB='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const valida=async r=>{if(!r||!r.ok||r.redirected&&new URL(r.url).origin!==self.location.origin)return null;const b=await r.clone().arrayBuffer();return b.byteLength>3e5&&new TextDecoder().decode(b.slice(0,3000)).includes('IAracing')?b:null};
const guarda=async(c,b)=>c.put(CASA,new Response(b,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
const iguais=(a,b)=>{if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true};
let conf=0;
// a página que pediu pode ainda estar abrindo: espera ela existir antes de avisar
async function avisa(id){for(let i=0;id&&i<100&&!await self.clients.get(id);i++)await new Promise(r=>setTimeout(r,200));for(const q of await self.clients.matchAll({includeUncontrolled:true,type:'window'}))q.postMessage({ia:'nova'})}
async function confere(id){const agora=Date.now();if(agora-conf<20000)return;conf=agora;try{const r=await fetch(CASA,{cache:'no-cache'}),b=await valida(r);if(!b)return;const c=await caches.open(C),v=await c.match(CASA);if(v&&iguais(await v.arrayBuffer(),b))return;await guarda(c,b);if(v)await avisa(id)}catch(e){}}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C);try{const r=await fetch(LIB,{mode:'cors'});if(r.ok)await c.put(LIB,r)}catch(x){}try{const b=await valida(await fetch(CASA));if(b)await guarda(c,b)}catch(x){}})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('iaracing-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 if(q.url===LIB){e.respondWith((async()=>{const c=await caches.open(C),v=await c.match(LIB);if(v)return v;const r=await fetch(LIB,{mode:'cors'});if(r.ok)c.put(LIB,r.clone());return r})());return}
 const u=new URL(q.url);u.hash='';u.search='';if(q.mode!=='navigate'||u.href!==CASA&&u.href!==CASA+'index.html')return;
 e.respondWith((async()=>{const c=await caches.open(C),v=await c.match(CASA);if(v){e.waitUntil(confere(e.resultingClientId));return v}const r=await fetch(q),b=await valida(r);if(b)e.waitUntil(guarda(c,b));return r})())});
