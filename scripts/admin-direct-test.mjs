import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../assets/js/index.js',import.meta.url),'utf8');
const destination='https://www.mediafire.com/file/fixture/file.zip/file';
const raw='https://official.dickynews.com/?module=link&v='+Buffer.from(JSON.stringify({url:destination})).toString('base64url');
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}};
const session=storage(), local=storage();
async function page(search='',status=200,sessionStore=session,localStore=local,linkSettings=null,expiresIn=28800){
 const els=new Map();const get=id=>{if(!els.has(id))els.set(id,{style:{},addEventListener:(event,cb)=>{get(id).click=cb}});return els.get(id)};
 const buttons=['link-gb','link-mb','link-delta','link-litex','link-wa-enhancer-ori','link-wa-enhancer-biz'].map(get);
 let init,requests=0,cleaned=false;
 const doc={referrer:'',getElementById:get,querySelectorAll:()=>buttons,addEventListener:(_,cb)=>{init=cb}};
 const window={location:{search,pathname:'/',hash:''},addEventListener:()=>{}};
 const links=linkSettings||Object.fromEntries(['gb_WA_pro','mb_WA','delta_WA','lite_x_WA','wa_enhancer_ori','wa_enhancer_biz','video_tutorial','zarchiver','WA_root_detail'].map(k=>[k,raw]));
 let release;const pending=new Promise(r=>release=r);
 const click=(index=0)=>{let blocked=false;buttons[index].click({preventDefault:()=>blocked=true});return blocked};
 vm.runInNewContext(code,{document:doc,window,URL,URLSearchParams,Date,Number,JSON,atob,TextDecoder,Uint8Array,localStorage:localStore,sessionStorage:sessionStore,history:{replaceState:()=>cleaned=true},LINK_SETTINGS:links,AOS:{init:()=>{}},fetch:async()=>{requests++;await pending;return {ok:status===200,json:async()=>({success:status===200,expires_in:expiresIn})}}});
 const done=init();
 if(search.includes('ticket=')){assert.equal(click(),true,'must block while verifying');assert.equal(cleaned,true);}
 release();await done;
 return {click,buttons,button:buttons[0],block:get('block-screen'),requests};
}
let p=await page('?admin_direct=1&ticket='+ 'a'.repeat(48));assert.equal(p.requests,1);assert.equal(p.button.href,destination);assert.equal(p.click(),false);assert.equal(p.button.target,'_blank');
p=await page();assert.equal(p.requests,0);assert.equal(p.button.href,destination);assert.equal(p.click(),false);
p=await page('',200,storage());assert.equal(p.button.href,raw);assert.equal(p.click(),true);
p=await page('?admin_direct=1&ticket='+ 'b'.repeat(48),401);assert.equal(p.button.href,raw);assert.equal(p.click(),true);
p=await page('?admin_direct=1');assert.equal(p.click(),true);
session.setItem('dickynews_admin_direct_until',Date.now()-1);p=await page();assert.equal(p.click(),true);
p=await page('?method=bypass');assert.equal(p.click(),false);assert.equal(p.button.href,raw+'&method=bypass');
// Test the exact mix of old/new formats currently published on the live landing page.
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const published=JSON.parse(html.match(/const LINK_SETTINGS = (\{[\s\S]*?\});/)[1].replace(/(^|\n)(\s*)(\w+):/g,'$1$2"$3":'));
const targets=['gb_WA_pro','mb_WA','delta_WA','lite_x_WA','wa_enhancer_ori','wa_enhancer_biz'];
const expected=targets.map(key=>{
 const payload=Buffer.from(new URL(published[key]).searchParams.get('v'),'base64url').toString('utf8');
 let link=payload;
 try{link=JSON.parse(payload).url}catch{}
 return new URL(link).href;
});
const ticket='?admin_direct=1&ticket='+ 'c'.repeat(48);
p=await page(ticket,200,storage(),storage(),published);
for(const [i,target] of targets.entries()){
 assert.equal(p.buttons[i].href,expected[i],target+' must open its published destination directly');
 assert.equal(p.click(i),false,target+' must allow verified admin navigation');
 assert.equal(p.buttons[i].target,'_blank');
}
p=await page('',200,storage(),storage(),published);
for(const [i,target] of targets.entries()){
 assert.equal(p.buttons[i].href,published[target],target+' public flow must retain the unlocker');
 assert.equal(p.click(i),true);
}
// Explicit fixtures guarantee legacy support even after newer publications replace these URLs.
const encode=(url,json=false)=>'https://official.dickynews.com/?module=link&v='+Buffer.from(json?JSON.stringify({url}):url).toString('base64url');
const fixture={...published,gb_WA_pro:encode(destination),mb_WA:encode(destination,true),delta_WA:encode('https://www.mediafire.com.evil.example/file/fixture'),lite_x_WA:encode('http://www.mediafire.com/file/fixture'),wa_enhancer_ori:encode('https://github.com/Dev4Mod/waenhancer'),wa_enhancer_biz:encode('https://github.com/Dev4Mod/waenhancer',true)};
p=await page(ticket,200,storage(),storage(),fixture);
assert.equal(p.buttons[0].href,destination);
assert.equal(p.buttons[1].href,destination);
assert.equal(p.buttons[2].href,fixture.delta_WA,'unapproved host must not be decoded');
assert.equal(p.buttons[3].href,fixture.lite_x_WA,'insecure protocol must not be decoded');
assert.equal(p.buttons[4].href,'https://github.com/Dev4Mod/waenhancer');
assert.equal(p.buttons[5].href,'https://github.com/Dev4Mod/waenhancer');
p=await page(ticket,200,storage(),storage(),published,0);
assert.equal(p.click(),true,'zero-duration response must not grant admin mode');
console.log('PASS: all six published destinations, JSON and legacy payloads, allowlist, valid ticket, pending guard, reload, separate tab, rejected ticket, expiry, unchanged public and VIP paths');
