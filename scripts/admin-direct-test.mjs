import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../assets/js/index.js',import.meta.url),'utf8');
const destination='https://www.mediafire.com/file/fixture/file.zip/file';
const raw='https://official.dickynews.com/?module=link&v='+Buffer.from(JSON.stringify({url:destination})).toString('base64url');
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}};
const session=storage(), local=storage();
async function page(search='',status=200,sessionStore=session,localStore=local){
 const els=new Map();const get=id=>{if(!els.has(id))els.set(id,{style:{},addEventListener:(event,cb)=>{get(id).click=cb}});return els.get(id)};
 const buttons=['link-gb','link-mb','link-delta','link-litex','link-wa-enhancer-ori','link-wa-enhancer-biz'].map(get);
 let init,requests=0,cleaned=false;
 const doc={referrer:'',getElementById:get,querySelectorAll:()=>buttons,addEventListener:(_,cb)=>{init=cb}};
 const window={location:{search,pathname:'/',hash:''},addEventListener:()=>{}};
 const links=Object.fromEntries(['gb_WA_pro','mb_WA','delta_WA','lite_x_WA','wa_enhancer_ori','wa_enhancer_biz','video_tutorial','zarchiver','WA_root_detail'].map(k=>[k,raw]));
 let release;const pending=new Promise(r=>release=r);
 const click=()=>{let blocked=false;buttons[0].click({preventDefault:()=>blocked=true});return blocked};
 vm.runInNewContext(code,{document:doc,window,URL,URLSearchParams,Date,Number,JSON,atob,TextDecoder,Uint8Array,localStorage:localStore,sessionStorage:sessionStore,history:{replaceState:()=>cleaned=true},LINK_SETTINGS:links,AOS:{init:()=>{}},fetch:async()=>{requests++;await pending;return {ok:status===200,json:async()=>({success:status===200,expires_in:28800})}}});
 const done=init();
 if(search.includes('ticket=')){assert.equal(click(),true,'must block while verifying');assert.equal(cleaned,true);}
 release();await done;
 return {click,button:buttons[0],block:get('block-screen'),requests};
}
let p=await page('?admin_direct=1&ticket='+ 'a'.repeat(48));assert.equal(p.requests,1);assert.equal(p.button.href,destination);assert.equal(p.click(),false);assert.equal(p.button.target,'_blank');
p=await page();assert.equal(p.requests,0);assert.equal(p.button.href,destination);assert.equal(p.click(),false);
p=await page('',200,storage());assert.equal(p.button.href,raw);assert.equal(p.click(),true);
p=await page('?admin_direct=1&ticket='+ 'b'.repeat(48),401);assert.equal(p.button.href,raw);assert.equal(p.click(),true);
p=await page('?admin_direct=1');assert.equal(p.click(),true);
session.setItem('dickynews_admin_direct_until',Date.now()-1);p=await page();assert.equal(p.click(),true);
p=await page('?method=bypass');assert.equal(p.click(),false);assert.equal(p.button.href,raw+'&method=bypass');
console.log('PASS: valid ticket, pending guard, reload, separate tab, rejected ticket, expiry, unchanged public and VIP paths');
