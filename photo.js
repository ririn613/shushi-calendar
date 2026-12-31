// 日付の写っていない画像の、日付の見当をつける。画像の中に残っている撮影日、ファイル名の日付、画像が保存された日の順に見る。
// たった今の保存時刻は、選んだときに付いただけのことがあるので使わない
window.shotDay=async(f,today)=>{const ok=(y,m,d)=>{const t=new Date(+y,m-1,+d),p=n=>String(n).padStart(2,'0'),k=`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`;return t.getMonth()===m-1&&k<=today?k:''};
 try{const s=new TextDecoder('latin1').decode(await f.slice(0,131072).arrayBuffer()),x=s.search(/Exif\0\0|eXIf/),m=x>=0&&/(20\d\d):(\d\d):(\d\d) \d\d:\d\d:\d\d/.exec(s.slice(x,x+65536)),e=m&&ok(m[1],+m[2],m[3]);if(e)return{d:e,by:'スクショや写真を撮った日'}}catch{}
 const n=/(?:^|\D)(20\d\d)[-_.]?(0[1-9]|1[0-2])[-_.]?([0-2]\d|3[01])(?!\d)/.exec(f?.name||''),a=n&&ok(n[1],+n[2],n[3]);if(a)return{d:a,by:'画像の名前にある日'};
 const t=f?.lastModified,d=new Date(t),b=t>15e11&&Date.now()-t>6e4&&ok(d.getFullYear(),d.getMonth()+1,d.getDate());return b?{d:b,by:'画像が保存された日'}:null};
// 記録に付けるスクショ。保存先（window.photoStore）はページごとに違う。
{
const A=window.app,$=i=>document.getElementById(i),esc=A.esc,urls=new Map;
let S=null,target='',open=null,af='',ab=[];
const say=t=>{$('sm').hidden=!t;$('sm').textContent=t||''};
// 文字が読める大きさのまま、容量を小さくする
async function small(file){
 const u=URL.createObjectURL(file),i=new Image;
 try{i.src=u;await i.decode()}finally{URL.revokeObjectURL(u)}
 const k=Math.min(1,1400/i.naturalWidth,Math.sqrt(6e6/(i.naturalWidth*i.naturalHeight))),c=document.createElement('canvas');
 c.width=Math.max(1,i.naturalWidth*k);c.height=Math.max(1,i.naturalHeight*k);
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
 return new Promise((ok,ng)=>c.toBlob(b=>b?ok(b):ng(Error('blob')),'image/jpeg',.82));
}
const url=id=>{if(!urls.has(id))urls.set(id,Promise.resolve(S.url(id)).catch(()=>''));return urls.get(id)};
const pic=(r,p)=>`<button type="button" class="pic1" data-view="${esc(r.id)}" data-p="${esc(p)}" aria-label="スクショを見る"><img alt="" data-src="${esc(p)}"></button>`;
const P=window.photo={
 thumbs:r=>S&&r.pics?.length?`<span class="ph">${r.pics.map(p=>pic(r,p)).join('')}</span>`:'',
 btn:r=>S?`<button type="button" data-pic="${esc(r.id)}">画像追加</button>`:'',
 async add(files){const ids=[];for(const f of files)ids.push(await S.save(await small(f)));return ids},
 drop(ids){for(const p of ids||[]){urls.delete(p);Promise.resolve(S?.del(p)).catch(()=>{})}},
 // 統計の「残したスクショ」。勝った額の大きい順に並べる
 album(base){
  if(!S)return;ab=base;const all=base.filter(r=>r.pics?.length),ks=A.KS.order.filter(k=>all.some(r=>r.kind===k)),g=all.some(r=>r.grade),opt=[['','すべて'],...(g?[['重賞','重賞だけ']]:[]),...ks.map(k=>[k,k])];
  // 種類で絞る。スクショのある種類だけ並べ、選ぶ余地がなければ出さない
  if(!opt.some(([v])=>v===af))af='';
  $('alF').hidden=ks.length<2&&!g;$('alF').innerHTML=opt.map(([v,t])=>`<button type="button" ${ks.includes(v)?'class="dot" '+A.c(v):'style="--c:var(--turf)"'} data-af="${esc(v)}" aria-pressed="${v===af}">${esc(t)}</button>`).join('');
  const l=all.filter(r=>!af||(af==='重賞'?r.grade:r.kind===af)).sort((a,b)=>(b.back-b.buy)-(a.back-a.buy));
  $('alb').hidden=false;
  $('albL').innerHTML=l.map(r=>`<div>${pic(r,r.pics[0])}<b class="${A.cls(r.back-r.buy)}">${A.sg(r.back-r.buy)}円</b><small>${esc(r.date.replaceAll('-','/'))}<br>${esc(r.place||r.kind)}${r.pics.length>1?`（${r.pics.length}枚）`:''}</small><button type="button" class="jp" data-jump="${esc(r.id)}">カレンダーへ</button></div>`).join('')||'<p>まだありません。大勝ちしたときのスクショを残すと、勝った額の大きい順に並びます。</p>';
 },
 hydrate(){if(S)for(const i of document.querySelectorAll('img[data-src]:not([src])'))url(i.dataset.src).then(u=>{if(u)i.src=u})},
};
$('albL').insertAdjacentHTML('beforebegin','<fieldset id="alF" aria-label="見る種類" style="margin:10px 0 18px" hidden></fieldset>');
$('alF').onclick=e=>{const b=e.target.closest('[data-af]');if(!b)return;af=b.dataset.af;P.album(ab);P.hydrate();$('alF').querySelector('[aria-pressed=true]').focus()};
const shut=()=>$('pv').close();
// スクショ一覧から、その記録の日へ移る
const jump=id=>{const r=A.find(id);if(!r)return;if($('pv').open)shut();const s=()=>$($('dayL').hidden?'dayT':'dayL').scrollIntoView({block:'start'});A.go(r.date);addEventListener('hashchange',s,{once:true});location.hash='calendar'};
document.addEventListener('click',async e=>{
 const v=e.target.closest('[data-view]'),b=e.target.closest('[data-pic]');
 const j=e.target.closest('[data-jump]');if(j)jump(j.dataset.jump);
 if(b){target=b.dataset.pic;$('picF').click()}
 if(v){const r=A.find(v.dataset.view);if(!r)return;open={id:r.id,p:v.dataset.p};$('pvJ').hidden=!$('vCal').hidden;$('pvD').textContent='この画像を消す';
  $('pvT').textContent=`${r.date.replaceAll('-','/')}　${[r.kind,r.place,r.machine].filter(Boolean).join(' ')}　${A.sg(r.back-r.buy)}円`;
  $('pvI').removeAttribute('src');$('pvI').style.width='';$('pv').showModal();const u=await url(open.p);if(u)$('pvI').src=u;else $('pvT').textContent+='（画像が見つかりません）'}
});
$('picF').onchange=async e=>{
 const f=[...e.target.files];e.target.value='';if(!f.length)return;say('画像を保存しています…');
 try{const ids=await P.add(f),r=A.find(target);if(!r||!await A.savePics(r.id,[...(r.pics||[]),...ids])){P.drop(ids);throw 0}say('')}
 catch{say('画像を保存できませんでした。もう一度お試しください。')}
};
$('pvI').onclick=()=>{$('pvI').style.width=$('pvI').style.width?'':'250%'};
$('pvJ').onclick=()=>jump(open.id);$('pvX').onclick=shut;$('pv').onclick=e=>{if(e.target===$('pv'))shut()};
$('pvD').onclick=async()=>{
 if($('pvD').textContent!=='本当に消す'){$('pvD').textContent='本当に消す';return}
 const r=A.find(open.id);try{if(r&&await A.savePics(r.id,r.pics.filter(p=>p!==open.p)))P.drop([open.p]);shut()}catch{$('pvT').textContent='消せませんでした。もう一度お試しください。'}
};
window.photoStore.then(s=>{if(s){S=s;$('keepL').hidden=false;A.draw()}}).catch(()=>{});
}
