// 設定ページ。保存先は、Claudeの中ではカレンダーの保存先、それ以外ではこの端末
{
const A=window.app,$=i=>document.getElementById(i),SKEY='shushi-set-v1',own=!!window.claude?.use;
const C=[['','緑','#0d5c39'],['blue','青','#164a94'],['navy','紺','#1d2b53'],['wine','赤','#8a1c2b'],['purple','紫','#55308d'],['pink','ピンク','#a8326a'],['brown','茶','#6b4420'],['black','黒','#22272b']],M=[['','自動'],['light','明るい'],['dark','暗い']];
let dirty=0,doc=null,ok=false,late=false,tm=0;
const say=t=>{$('seE').textContent=t};
const local=()=>{try{localStorage.setItem(SKEY,JSON.stringify(A.KS));return true}catch{return false}};
function save(){const l=local();clearTimeout(tm);
 if(!own){say(l?'':'保存できませんでした。');return}
 // 保存先を読み終わるまでは書かない。読む前に書くと、別の端末の設定を消してしまうため
 if(!ok){late=true;return}
 const n=++dirty;tm=setTimeout(async()=>{try{await doc.set({...A.KS,names:structuredClone(A.names)});say('')}catch{say('保存できませんでした。通信の状態をご確認ください。')}if(n===dirty)dirty=0},400)}
function draw(){const K=A.KS;
 $('seK').innerHTML=K.order.map((k,i)=>{const on=!K.hide.includes(k);return`<li class="${on?'':'off'}"><span class="dot" ${A.c(k)}>${k}</span><label class="ck"><input type="checkbox" data-h="${k}"${on?' checked':''}${on&&K.hide.length===K.order.length-1?' disabled':''}>表示</label><button type="button" data-u="${i}" data-n="-1" aria-label="${k}を上へ"${i?'':' disabled'}>↑</button><button type="button" data-u="${i}" data-n="1" aria-label="${k}を下へ"${i<K.order.length-1?'':' disabled'}>↓</button></li>`}).join('');
 $('seC').innerHTML=C.map(([v,t,x])=>`<button type="button" data-c="${v}" aria-pressed="${v===K.color}"><i style="--x:${x}"></i>${t}</button>`).join('');
 $('seM').innerHTML=M.map(([v,t])=>`<button type="button" data-l="${v}" aria-pressed="${v===K.mode}">${t}</button>`).join('');
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=(C.find(x=>x[0]===K.color)||C[0])[2]}
const use=(o,quiet)=>{A.setKS({...A.KS,...o});draw();if(!quiet)save();else local()};
$('seK').onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const i=+b.dataset.u,n=+b.dataset.n,o=[...A.KS.order];[o[i],o[i+n]]=[o[i+n],o[i]];use({order:o});
 const q=s=>$('seK').querySelector(`[data-u="${i+n}"][data-n="${s}"]`),t=q(n);(t.disabled?q(-n):t).focus()};
$('seK').onchange=e=>{const k=e.target.dataset.h;if(k){use({hide:e.target.checked?A.KS.hide.filter(x=>x!==k):[...A.KS.hide,k]});$('seK').querySelector(`[data-h="${k}"]`)?.focus()}};
$('seC').onclick=e=>{const b=e.target.closest('[data-c]');if(b)use({color:b.dataset.c})};
$('seM').onclick=e=>{const b=e.target.closest('[data-l]');if(b)use({mode:b.dataset.l})};
$('seR').onclick=()=>{use({order:[],hide:[],color:'',mode:''});say('最初の設定に戻しました。')};
window.sets={save,use};draw();
if(own)(async()=>{try{const db=await window.claude.use('db');if(!db)return;doc=db.doc('settings/main');
 doc.onSnapshot(s=>{if(s.metadata?.fromCache&&!s.exists)return;const v=s.exists?s.data():null;
  if(late){late=false;ok=true;if(v?.names)A.setNames(v.names);save();return}
  // こちらの変更がまだ保存されていない間は、古い内容で上書きしない
  if(dirty)return;
  const had=ok;ok=ok||!s.metadata?.fromCache;
  // 自分で保存した分が返ってきただけなら、描き直さない
  const same=x=>JSON.stringify([x.order,x.hide,x.color||'',x.mode||'']);
  if(v){if(JSON.stringify(v.names)!==JSON.stringify(A.names))A.setNames(v.names);if(same(v)!==same(A.KS))use(v,true)}else if(!had&&ok&&localStorage.getItem(SKEY))save()},()=>say('設定の保存先につながりません。'))}catch{}})();
}
