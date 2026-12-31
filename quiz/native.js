/* what the Android shell does for the game, done by the browser: storage, voice, sound and keeping the screen on */
(()=>{
window.__web=true;
const KEY='xq-docs';let docs={},rev=1,box=[],later=0,ring=0;
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in o)if(typeof o[k]==='string')docs[k]=o[k]}catch(e){}
const save=()=>{later=0;try{localStorage.setItem(KEY,JSON.stringify(docs))}catch(e){}};
const changed=()=>{rev++;if(!later)later=setTimeout(save,250);if(!ring)ring=setTimeout(()=>{ring=0;window.__hub&&window.__hub()},0)};
addEventListener('pagehide',save);

/* iPhone: sound starts only after a touch, and stops after a call or another app */
const Real=window.AudioContext||window.webkitAudioContext,ctx=new Set();
if(Real){window.AudioContext=window.webkitAudioContext=class extends Real{constructor(...a){super(...a);ctx.add(this)}close(){ctx.delete(this);return super.close()}}}
let talked=false;const wake=()=>{for(const c of ctx)if(c.state!=='running'&&c.state!=='closed')c.resume().catch(()=>{});if(!talked&&window.speechSynthesis){talked=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}};
for(const e of ['touchend','pointerup','keydown'])addEventListener(e,wake,{capture:true,passive:true});

/* the screen stays on while a game or a call is on */
let want=false,lock=null,busy=false;const hold=async()=>{if(!want||lock||busy||document.hidden||!navigator.wakeLock)return;busy=true;try{const l=lock=await navigator.wakeLock.request('screen');l.addEventListener('release',()=>{if(lock===l)lock=null})}catch(e){}busy=false;if(!want&&lock){lock.release().catch(()=>{});lock=null}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else hold()});addEventListener('pointerup',hold);

const TAG={no:'nb-NO',nb:'nb-NO',en:'en-GB',ar:'ar-SA',de:'de-DE',fr:'fr-FR',es:'es-ES'};let last=null;
window.Native={
  all:async()=>JSON.stringify({rev,docs}),
  set:async(k,v)=>{if(docs[k]===v||!(k in docs)&&Object.keys(docs).length>300)return;docs[k]=v;changed()},
  del:async k=>{if(k in docs){delete docs[k];changed()}},
  box:async()=>{const b=box;box=[];return JSON.stringify(b)},
  face(){},seen:async()=>'{}',shot:async()=>'',join:async()=>'',
  copy:t=>navigator.clipboard.writeText(t),
  meet(u){if(/^https:\/\/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})?$/.test(u||''))open(u,'_blank','noopener')},
  keep(m){want=m>0;if(want)hold();else if(lock){lock.release().catch(()=>{});lock=null}},
  say(t,lang,rate){const s=window.speechSynthesis;if(!s)return;try{const l=(lang||'en').slice(0,2),k=l==='nb'?'no':l,vs=s.getVoices(),ok=v=>{const x=v.lang.slice(0,2).toLowerCase();return x===k||k==='no'&&(x==='nb'||x==='nn')};const v=vs.find(v=>ok(v)&&v.default)||vs.find(ok);if(vs.length&&!v)return;s.cancel();const u=last=new SpeechSynthesisUtterance(t);u.lang=v?v.lang:TAG[k]||k;if(v)u.voice=v;u.rate=rate||1;s.speak(u)}catch(e){}}};

/* a link or a QR code with #12345678 goes straight to that game */
const go=()=>{const m=/^#(\d{8})$/.exec(location.hash);if(!m)return false;try{sessionStorage.setItem('xq-join',m[1]);sessionStorage.removeItem('xq-mode')}catch(e){}history.replaceState(null,'',location.pathname);return true};
go();addEventListener('hashchange',()=>{if(go())location.reload()});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
