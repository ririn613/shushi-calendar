{
const $=i=>document.getElementById(i),FIN='高知ファイナル',KINDS=['JRA（中央）','NAR（地方）',FIN,'競艇','競輪','オートレース','パチンコ','パチスロ','宝くじ','その他'],KEY='shushi-calendar-v1';
const COL=['#2563c9','#a86400','#b0182b','#0e8599','#7c4ddb','#64740a','#d4570a','#8c5a6e','#c93683','#6b7670'],c=k=>`style="--c:${COL[KINDS.indexOf(k)]||'#6b7670'}"`;
// 種類の並び順と表示、画面の色。設定ページで変える
const KS={order:[...KINDS],hide:[],color:'',mode:''},SKEY='shushi-set-v1',setKS=o=>{const f=a=>[...new Set((Array.isArray(a)?a:[]).filter(k=>KINDS.includes(k)))],w=v=>/^[a-z]{0,10}$/.test(v||'')?v||'':'';
 const a=f(o?.order);if(a.length)KINDS.forEach((k,i)=>{if(!a.includes(k))a.splice(i?a.indexOf(KINDS[i-1])+1:0,0,k)});KS.order=a.length?a:[...KINDS];KS.hide=f(o?.hide);if(KS.hide.length>=KINDS.length)KS.hide=[];KS.color=w(o?.color);KS.mode=w(o?.mode);
 const d=document.documentElement;KS.color?d.dataset.c=KS.color:delete d.dataset.c;KS.mode?d.dataset.m=KS.mode:delete d.dataset.m};
try{setKS(JSON.parse(localStorage.getItem(SKEY)))}catch{}
const first=()=>KS.order.find(k=>!KS.hide.includes(k)),hideKind=()=>{if(!edit&&KS.hide.includes(kind)){kind=first();kinds()}};
const PL={[KINDS[0]]:['中山','東京','阪神','京都','中京','新潟','福島','小倉','札幌','函館'],[KINDS[1]]:['大井','川崎','船橋','浦和','門別','帯広','盛岡','水沢','金沢','笠松','名古屋','園田','姫路','高知','佐賀'],[FIN]:['高知'],競艇:['桐生','戸田','江戸川','平和島','多摩川','浜名湖','蒲郡','常滑','津','三国','びわこ','住之江','尼崎','鳴門','丸亀','児島','宮島','徳山','下関','若松','芦屋','福岡','唐津','大村'],競輪:['函館','青森','いわき平','弥彦','前橋','取手','宇都宮','大宮','西武園','京王閣','立川','松戸','千葉','川崎','平塚','小田原','伊東','静岡','名古屋','岐阜','大垣','豊橋','富山','松阪','四日市','福井','奈良','向日町','和歌山','岸和田','玉野','広島','防府','高松','小松島','高知','松山','小倉','久留米','武雄','佐世保','別府','熊本'],オートレース:['川口','伊勢崎','浜松','飯塚','山陽']};
const esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const pct=v=>Math.round(v*100).toLocaleString('ja-JP')+'%';
const yen=v=>v.toLocaleString('ja-JP')+'円',sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('ja-JP');
const short=v=>Math.abs(v)<10000?sg(v):(v>0?'+':'−')+(Math.floor(Math.abs(v)/1000)/10).toLocaleString('ja-JP')+'万';
const cls=v=>v>0?'p':v<0?'m':'',pad=n=>String(n).padStart(2,'0'),key=(y,m,d)=>y+'-'+pad(m)+'-'+pad(d);
const today=()=>{const d=new Date;return key(d.getFullYear(),d.getMonth()+1,d.getDate())};
const num=s=>{const t=String(s).normalize('NFKC').replace(/[,\s円¥]/g,'');return t===''?0:/^\d{1,9}$/.test(t)?+t:NaN};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const isDate=s=>{if(!/^\d{4}-\d\d-\d\d$/.test(s))return false;const[y,m,d]=s.split('-').map(Number),t=new Date(y,m-1,d);return t.getMonth()===m-1&&t.getDate()===d};
// 読み込みや取り込みのときに、壊れた記録を除く
const valid=r=>r&&isDate(String(r.date))&&Number.isInteger(r.buy)&&Number.isInteger(r.back)&&r.buy>=0&&r.back>=0;
// 買い方ごとの内訳 {買い方:[使った額,戻った額]}。合計が記録の金額と合わないものは使わない
const fixT=(t,b,k,re=/^[0-9A-Za-zぁ-んァ-ヶー一-龥]{2,8}$/)=>{const e=Object.entries(t&&typeof t==='object'&&!Array.isArray(t)?t:{}).filter(([n,v])=>re.test(n)&&Array.isArray(v)&&v.length===2&&v.every(x=>Number.isSafeInteger(x)&&x>=0)).slice(0,14),s=i=>e.reduce((a,[,v])=>a+v[i],0);
 if(!e.length||s(0)!==b)return{};return s(1)===k?Object.fromEntries(e):e.length===1?{[e[0][0]]:[b,k]}:k?{}:Object.fromEntries(e.map(([n,v])=>[n,[v[0],0]]))};
const fixR=(t,b,k)=>fixT(t,b,k,/^([1-9]|1[0-8])$/);
// 前の版で「高知ファイナル」とメモに入れた記録は、種類のほうへ移す
const up=r=>r.kind===KINDS[1]&&String(r.memo||'').startsWith(FIN)?{...r,kind:FIN,place:'高知',grade:false,memo:r.memo.slice(FIN.length).trim()}:r;
const tidy=q=>{const r=up(q);return({id:String(r.id||uid()),date:r.date,kind:KINDS.includes(r.kind)?r.kind:'その他',place:String(r.place||'').slice(0,40),machine:String(r.machine||'').slice(0,40),best:+r.best||0,rs:fixR(r.rs,r.buy,r.back),out:Number.isSafeInteger(r.out)&&r.out>0?r.out:0,pics:(Array.isArray(r.pics)?r.pics:[]).map(String).filter(p=>/^\w+$/.test(p)),memo:String(r.memo||'').slice(0,200),grade:r.grade===true,wait:r.wait===true,buy:r.buy,back:r.back,ty:fixT(r.ty,r.buy,r.back),at:+r.at||0})};
const parse=t=>{const d=JSON.parse(t);return(Array.isArray(d)?d:d.entries).filter(valid).map(tidy)};
const note=t=>{$('note').hidden=!t;$('noteT').textContent=t||''};
let all=[],broken=false;
function load(){try{const t=localStorage.getItem(KEY);all=t?parse(t):[];broken=false}catch{broken=true;note('この端末に保存した記録を読み込めませんでした。上書きを防ぐため、保存を止めています。')}}
// 別のタブで増えた記録を消さないよう、毎回読み直してから保存する
function change(f){load();if(broken)return false;const next=f(all);
 try{localStorage.setItem(KEY,JSON.stringify({v:1,entries:next}));all=next;return true}catch{note('この端末に保存できませんでした。空き容量か、プライベートモードになっていないかをご確認ください。');return false}}
const put=r=>change(a=>[...a.filter(x=>x.id!==r.id),r]);
let sel=today(),Y=+sel.slice(0,4),M=+sel.slice(5,7),kind=first(),edit=null,gone=null,tt=0,per='m';
const tot=a=>{const b=a.reduce((s,r)=>s+r.buy,0),k=a.reduce((s,r)=>s+r.back,0);return{b,k,n:k-b}};
// 会場・店・台の選択肢。店と台は手で入れた名前を覚えておいて選べるようにする
const NKEY='shushi-names-v1',SLOT=['パチンコ','パチスロ'],NEW='__new';
const names={shop:[],パチンコ:[],パチスロ:[]};
const addNames=o=>{for(const k in names)if(Array.isArray(o?.[k]))for(const x of o[k]){const v=String(x).trim().slice(0,40);if(v&&!names[k].includes(v))names[k].push(v)}};
const readNames=()=>{for(const k in names)names[k]=[];try{addNames(JSON.parse(localStorage.getItem(NKEY)))}catch{}};
const saveNames=()=>{try{localStorage.setItem(NKEY,JSON.stringify(names))}catch{note('名前を保存できませんでした。')}};
const slot=(id,k)=>id==='machine'?k:'shop';
const opts=(id,k)=>SLOT.includes(k)?names[slot(id,k)]:id==='machine'?null:PL[k];
const word=(id,k)=>id==='machine'?'台':SLOT.includes(k)?'お店':k==='競艇'?'競艇場':k==='競輪'?'競輪場':k==='オートレース'?'オートレース場':'競馬場';
function fill(id,k,v=''){const o=opts(id,k),free=SLOT.includes(k)&&id!=='pPlace',only=id!=='machine'&&PL[k]?.length===1;if(only)v=o[0];$(id+'B').hidden=!o||only;$(id+'T').textContent=word(id,k);
 $(id).innerHTML='<option value="">選ばない</option>'+[...(o||[]),...(o&&v&&!o.includes(v)?[v]:[])].map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')+(free?`<option value="${NEW}">＋ 新しく入れる</option>`:'');
 $(id).value=o?v:'';if(id!=='pPlace'){$(id+'N').hidden=true;$(id+'I').value='';$(id+'D').hidden=!(free&&o.includes(v))}}
const learn=id=>{const v=$(id+'I').value.trim();if(v){readNames();addNames({[slot(id,kind)]:[v]});saveNames()}fill(id,kind,v);return v};
const take=id=>$(id).value===NEW?learn(id):$(id).value;
for(const id of['place','machine']){
 $(id).onchange=()=>{const v=$(id).value;if(v===NEW){$(id+'N').hidden=false;$(id+'D').hidden=true;$(id+'I').focus()}else fill(id,kind,v)};
 $(id+'A').onclick=()=>learn(id);
 $(id+'I').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();learn(id)}};
 $(id+'D').onclick=()=>{const v=$(id).value,k=slot(id,kind);readNames();names[k]=names[k].filter(x=>x!==v);saveNames();fill(id,kind,'')};
}
const places=(p,m)=>{fill('place',kind,p);fill('machine',kind,m)};
const graded=k=>KINDS.indexOf(k)<6&&k!==FIN;
const kinds=()=>{const keep=i=>{const v=$(i+'B').hidden?'':$(i).value;return opts(i,kind)?.includes(v)?v:''};places(keep('place'),keep('machine'));$('grL').hidden=!graded(kind);$('wtL').hidden=!lot(kind);if(!lot(kind))waiting(false);$('kinds').innerHTML=KS.order.filter(k=>k===kind||!KS.hide.includes(k)).map(k=>`<button type="button" class="dot" ${c(k)} data-k="${k}" aria-pressed="${k===kind}">${k}</button>`).join('');window.stats?.kind(kind)};
const st=()=>document.body.classList.contains('st'),yr=()=>per==='y'&&st(),every=()=>per==='a'&&st()||document.body.classList.contains('sh');
// 統計で見る種類。「競馬」はJRAとNARの両方
let flt='';const hit=r=>!flt||flt==='重賞'&&r.grade||r.kind===flt||flt==='競馬'&&KINDS.indexOf(r.kind)<3;
const chips=a=>{const h=KS.order.filter(k=>k===flt||a.some(r=>r.kind===k)),l=[['','すべて'],...(flt==='競馬'||h.some(k=>KINDS.indexOf(k)<3)?[['競馬','競馬']]:[]),...(flt==='重賞'||a.some(r=>r.grade)?[['重賞','重賞だけ']]:[]),...h.map(k=>[k,k])];
 $('flt').innerHTML=l.map(([v,t])=>`<button type="button" ${KINDS.includes(v)?'class="dot" '+c(v):'style="--c:var(--turf)"'} data-f="${v}" aria-pressed="${v===flt}">${t}</button>`).join('')};
function draw(){show();window.photo?.hydrate();window.race?.draw(Y,M,sel)}
function show(){
 const pick=st()?all.filter(hit):all,wl=pick.filter(r=>r.wait),wd=new Set(wl.map(r=>r.date)),src=pick.filter(r=>!r.wait);chips(all);
 const rows=src.filter(r=>r.date.startsWith(Y+'-')),mo=rows.filter(r=>r.date.startsWith(Y+'-'+pad(M))),base=every()?src:yr()?rows:mo,t=tot(base),name=every()?'これまで全部':yr()?`${Y}年`:`${Y}年${M}月`;
 $('ttl').textContent=name;$('kT').textContent=name+'の種類別';$('kT').hidden=$('byK').hidden=KINDS.includes(flt);
 for(const b of $('per').children)b.setAttribute('aria-pressed',b.dataset.p===per);
 $('prev').hidden=$('next').hidden=every();
 $('prev').ariaLabel=yr()?'前の年':'前の月';$('next').ariaLabel=yr()?'次の年':'次の月';
 $('sNet').textContent=sg(t.n)+'円';$('sNet').className=t.n<0?'m':'';
 $('sBuy').textContent=yen(t.b);$('sBack').textContent=yen(t.k);$('sRate').textContent=t.b?pct(t.k/t.b):'−';
 const first=new Date(Y,M-1,1).getDay(),len=new Date(Y,M,0).getDate(),td=today();let h='<span></span>'.repeat(first);
 for(let d=1;d<=len;d++){const k=key(Y,M,d),a=mo.filter(r=>r.date===k),n=tot(a).n,ks=[...new Set(a.map(r=>r.kind))];
  h+=`<button data-d="${k}" class="${a.length?n<0?'md':'pd':''} ${k===sel?'sel':''} ${k===td?'td':''}" aria-pressed="${k===sel}" aria-label="${M}月${d}日${wd.has(k)?' 結果待ちあり':''}${a.length?' '+esc(ks.join('、'))+' '+sg(n)+'円':''}"><i>${d}</i>${window.race?.mark(k)||''}${window.share?.cal(a)||''}${!a.length&&wd.has(k)?'<b class="wt">待ち</b>':''}${a.length?`<em>${ks.map(x=>`<u ${c(x)}></u>`).join('')}${wd.has(k)?'<u style="--c:#f0b429"></u>':''}</em><b class="${cls(n)}">${innerWidth<600?short(n).replace('+',''):sg(n)}</b>`:''}</button>`}
 const fd=document.activeElement?.dataset?.d;$('cal').innerHTML=h;if(fd)$('cal').querySelector(`[data-d="${fd}"]`)?.focus();
 const p=sel.split('-').map(Number),day=all.filter(r=>r.date===sel).sort((a,b)=>b.grade-a.grade||a.at-b.at);
 const dn=`${p[1]}月${p[2]}日（${'日月火水木金土'[new Date(p[0],p[1]-1,p[2]).getDay()]}）`;$('dayL').hidden=!day.length;$('dayLT').textContent=dn+'の記録';$('dayT').innerHTML=`${dn}<span>収支入力</span>`;
 $('list').innerHTML=day.map(r=>{const[rn,mm]=window.race?.split(r)||['',r.memo],mk=(r.grade?`<mark>${window.race?.grade(r)||'重賞'}</mark>`:'')+(r.wait?'<mark class="wt">結果待ち</mark>':window.share?.badge(r)||'');return `<li><span class="dot" ${c(r.kind)}>${[r.kind.replace(/（.*/,''),r.kind.startsWith(r.place)?'':r.place,r.machine].filter(Boolean).map(t=>`<span class="nb">${esc(t)}</span>`).join(' ')}${rn?'':mk}</span><b class="${cls(r.back-r.buy)}">${r.wait?'':sg(r.back-r.buy)+'円'}</b>${rn?`<strong class="rn">${esc(rn)}${mk}</strong>`:''}<small>${r.wait?yen(r.buy)+' 購入':yen(r.buy)+' → '+yen(r.back)}${window.stats?.note(r)?'<br>'+window.stats.note(r):''}${mm?'<br>'+esc(mm):''}</small>${window.stats?.races(r)||''}${window.photo?.thumbs(r)||''}${r.wait?`<span class="wr"><input inputmode="numeric" data-v="1" aria-label="戻った額（円）" placeholder="戻った額"><button type="button" class="go" data-w="${esc(r.id)}">当たり</button><button type="button" data-w="${esc(r.id)}" data-l="1">はずれ</button></span>`:''}<span class="bt"><button data-e="${esc(r.id)}">直す</button><button data-x="${esc(r.id)}">消す</button>${window.photo?.btn(r)||''}${r.wait?'':window.share?.btn(r)||''}</span></li>`}).join('');
 $('save').textContent=edit?'直した内容で保存する':'記録する';$('cancel').hidden=!edit;
 $('byK').innerHTML=[...new Set(base.map(r=>r.kind))].sort((a,b)=>KS.order.indexOf(a)-KS.order.indexOf(b)).map(k=>[k,tot(base.filter(r=>r.kind===k))]).map(([k,v])=>`<div class="k"><span class="dot" ${c(k)}>${esc(k)}</span><span>${v.b?'回収率 '+pct(v.k/v.b):''}</span><b class="${cls(v.n)}">${sg(v.n)}円</b></div>`).join('')||'<p>記録はまだありません。</p>';
 window.photo?.album(base);
 $('byWb').hidden=!wl.length;$('byW').innerHTML=wl.sort((a,b)=>a.date<b.date?-1:1).map(r=>`<button type="button" class="k kj" data-jump="${esc(r.id)}"><span class="dot" ${c(r.kind)}>${esc(r.memo||r.kind)}<small>${r.date.slice(5).replace(/^0/,'').replace(/-0?/,'/')} ${esc(r.place)}</small></span><b>${yen(r.buy)}</b></button>`).join('');
 const gs=base.filter(r=>r.grade).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.at-a.at);$('byGb').hidden=!gs.length;
 $('byG').innerHTML=gs.map(r=>`<button type="button" class="k kj" data-jump="${esc(r.id)}"><span class="dot" ${c(r.kind)}>${esc(window.race?.name(r)||'重賞')}${window.race?.grade(r)?`<mark>${window.race.grade(r)}</mark>`:''}<small>${r.date.slice(5).replace(/^0/,'').replace(/-0?/,'/')}${r.place?' '+esc(r.place):''}　<span style="white-space:nowrap">${yen(r.buy)} → ${yen(r.back)}</span></small></span><b class="${cls(r.back-r.buy)}">${sg(r.back-r.buy)}円</b></button>`).join('');
 const group=(box,out,f,none)=>{const m=new Map;for(const r of base){if(!opts(f,r.kind))continue;const k=r.kind+'|'+r[f];m.set(k,[...(m.get(k)||[]),r])}
  $(box).hidden=!m.size;$(out).innerHTML=[...m.values()].map(a=>[a[0],tot(a)]).sort((a,b)=>b[1].b-a[1].b).map(([r,v])=>`<div class="k"><span class="dot" ${c(r.kind)}>${esc(r[f]||word(f,r.kind)+none)}</span><span>${v.b?'回収率 '+pct(v.k/v.b):''}</span><b class="${cls(v.n)}">${sg(v.n)}円</b></div>`).join('')};
 group('byPb','byP','place','の指定なし');group('byMb','byM','machine','の指定なし');
 const ms=[...Array(12)].map((_,i)=>tot(rows.filter(r=>r.date.startsWith(Y+'-'+pad(i+1))))),mx=Math.max(1,...ms.map(v=>Math.abs(v.n)));
 $('yT').textContent=`${Y}年の${flt||'合計'} ${sg(tot(rows).n)}円`;
 window.stats?.draw({rows:base,all:src,name,per:every()?'a':yr()?'y':'m',Y,M});
 $('year').innerHTML=ms.map((v,i)=>`<button data-m="${i+1}" class="${i+1===M?'cur':''}"><span>${i+1}月</span><span class="ax">${v.n?`<span class="${v.n<0?'l':'r'}" style="width:${Math.abs(v.n)/mx*100}%"></span>`:''}</span><b class="${cls(v.n)}">${v.b||v.k?sg(v.n)+'円':'−'}</b></button>`).join('');
}
// 結果待ち：当たりはずれが決まるまで集計に入れない。パチンコなど、その場で結果が出るものには出さない
const lot=k=>KINDS.indexOf(k)<6||k==='宝くじ',waiting=v=>{$('wt').checked=v;$('back').disabled=v;if(v)$('back').value=''};
const clear=()=>{edit=null;places();window.stats?.load(null,kind);$('buy').value=$('back').value=$('memo').value='';$('gr').checked=false;waiting(false);$('err').hidden=true;hideKind()};
function go(d){if(edit)clear();sel=d;Y=+d.slice(0,4);M=+d.slice(5,7);draw()}
const move=n=>{const d=new Date(Y,M-1+n,1),y=d.getFullYear(),m=d.getMonth()+1,t=today();go(t.startsWith(y+'-'+pad(m))?t:key(y,m,1))};
const fail=(t,i='err')=>{$(i).textContent=t;$(i).hidden=!t};
const check=(a,b)=>Number.isNaN(a+b)?'金額は数字で入れてください。':!a&&!b?'使った額か戻った額を入れてください。':'';
$('prev').onclick=()=>move(yr()?-12:-1);$('next').onclick=()=>move(yr()?12:1);$('now').onclick=()=>{if(every())per='m';go(today())};
$('per').onclick=e=>{const p=e.target.dataset.p;if(p){per=p;draw()}};
$('flt').onclick=e=>{const b=e.target.closest('[data-f]');if(b){flt=b.dataset.f;draw();$('flt').querySelector('[aria-pressed=true]').focus()}};
$('cal').onclick=e=>{const b=e.target.closest('[data-d]');if(b){go(b.dataset.d);if(innerWidth<=820)$($('dayL').hidden?'dayT':'dayL').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}};
// スマホではカレンダーを1画面ぴったりにするため、見出しの高さを測っておく
const fit=new ResizeObserver(()=>{const r=document.documentElement.style,t=document.querySelector('.tabs').offsetHeight;if(!t)return;
 r.setProperty('--tb',t+'px');r.setProperty('--hh',document.querySelector('header').offsetHeight+$('note').offsetHeight+t+'px')});fit.observe(document.querySelector('.tabs'));fit.observe(document.querySelector('header'));fit.observe($('note'));
$('year').onclick=e=>{const b=e.target.closest('[data-m]');if(b){per='m';move(+b.dataset.m-M);scrollTo(0,0)}};
$('kinds').onclick=e=>{const b=e.target.closest('[data-k]');if(b){kind=b.dataset.k;kinds();$('kinds').querySelector('[aria-pressed=true]').focus()}};
$('quick').innerHTML=[100,500,1000,5000].map(v=>`<button type="button" data-q="${v}">+${v.toLocaleString()}</button>`).join('');
$('quick').onclick=e=>{const q=e.target.dataset.q;if(q)$('buy').value=(num($('buy').value)||0)+ +q};
// 入力のしかた。選んだほうは次に開いた時も同じにする
const mode=(m,keep)=>{$('ent').dataset.m=m;for(const b of $('md').children)b.setAttribute('aria-pressed',b.dataset.m===m);if(keep)try{localStorage.setItem('shushi-mode',m)}catch{}};
const lastMode=()=>{try{return localStorage.getItem('shushi-mode')==='shot'?'shot':'hand'}catch{return'hand'}};
$('md').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;mode(b.dataset.m,true);};
mode(lastMode());
$('wt').onchange=()=>waiting($('wt').checked);
// メモに重賞の名前を入れたら、印も自動で付ける（外すこともできる）
$('memo').oninput=()=>{if(!$('grL').hidden&&window.race?.find($('memo').value))$('gr').checked=true};
$('cancel').onclick=()=>{clear();draw()};
$('list').onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.v){e.preventDefault();e.target.nextElementSibling.click()}};
$('list').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.w){const w=all.find(r=>r.id===b.dataset.w),i=b.parentNode.querySelector('input'),v=b.dataset.l?0:num(i.value);if(!w)return;if(!b.dataset.l&&!(v>0)){i.value='';i.placeholder='金額を入れてください';i.focus();return}if(edit===w.id)clear();put({...w,back:v,wait:false,ty:fixT(w.ty,w.buy,v),rs:fixR(w.rs,w.buy,v)});draw();return}
const r=all.find(r=>r.id===(b.dataset.e||b.dataset.x));if(!r)return;
 if(b.dataset.e){mode('hand');edit=r.id;kind=r.kind;kinds();places(r.place,r.machine);window.stats?.load(r,kind);$('buy').value=r.buy;$('back').value=r.back;$('memo').value=r.memo;$('gr').checked=r.grade;waiting(r.wait);draw();$('buy').focus();return}
 if(change(a=>a.filter(x=>x.id!==r.id))){if(edit===r.id)clear();draw();if(gone)window.photo?.drop(gone.pics);gone=r;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>{$('toast').hidden=true;if(gone===r){gone=null;window.photo?.drop(r.pics)}},8000)}};
$('undo').onclick=()=>{if(gone&&put(gone)){clearTimeout(tt);gone=null;$('toast').hidden=true;draw()}};
$('f').onsubmit=e=>{e.preventDefault();const buy=num($('buy').value),back=num($('back').value),x=check(buy,back)||(window.stats?.bad()?'オッズや玉数は数字で入れてください。':'');if(x)return fail(x);
 const old=all.find(r=>r.id===edit);if(put({id:old?.id||uid(),date:sel,kind,place:take('place'),machine:take('machine'),memo:$('memo').value.trim(),grade:!$('grL').hidden&&$('gr').checked,wait:$('wt').checked,buy,back,ty:window.stats?.value(buy,back)||{},rs:fixR(old?.rs,buy,back),pics:old?.pics||[],...(window.stats?.extra(back)||{best:0,out:0}),at:old?.at||Date.now()})){clear();draw()}};

// スクショ：読み取り → 「この内容でいいですか？」 → 記録
let queue=[],busy=false,shot='',cur=null,saving=false,into='pBuy';
const msg=t=>{$('sm').hidden=!t;$('sm').textContent=t||''};
$('pKind').innerHTML=KS.order.map(k=>`<option>${k}</option>`).join('');
const warn=()=>{const b=num($('pBuy').value),k=num($('pBack').value);$('pNet').textContent=$('pWt').checked?'結果待ち':Number.isNaN(b+k)?'':sg(k-b)+'円';$('pNet').className=cls(k-b);
 fail(all.some(r=>r.date===$('pDate').value&&r.buy===b&&r.back===k&&(b||k))?'同じ日・同じ金額の記録がすでにあります。':'','pDup')};
// 選んだ画像を全部読んでから、同じ一覧の続きは1つにまとめて確認してもらう
let ready=[],many=null;
async function next(){
 if(busy||!$('pend').hidden||!$('pm').hidden)return;
 if(ready.length){const j=ready.shift();return j.list?showMany(j):showOne(j)}
 if(!queue.length)return;
 busy=true;$('shot').disabled=true;const day=sel,fs=queue.splice(0),got=[];msg('文字の読み取りを準備しています。はじめての時は少し時間がかかります。');
 for(const[i,f]of fs.entries()){let r={date:'',kind:'',buy:0,back:0,place:'',found:[],rows:[]},bad=false;const tk=window.TK?TK.read(f).catch(()=>null):null;
  try{r=await OCR.read(f,today(),m=>{if(m.status==='recognizing text')msg(`スクショを読み取っています…${fs.length>1?`（${i+1}/${fs.length}枚目）`:` ${Math.round(m.progress*100)}%`}`)},PL)}catch{bad=true}
  const t=await tk;if(t){bad=false;r.rows=[];r.kind=t.kind||r.kind;if(t.many)r.many=true;else{r={...r,ticket:t,place:t.place,buy:t.total,back:0,found:[]};if(r.date)r.date=t.year+r.date.slice(4);if(!isDate(r.date)||r.date>today())r.date=''}}
  got.push({f,r,bad,day,g:!r.date&&day===today()?await window.shotDay?.(f,today()).catch(()=>null):null})}
 for(const g of got){const same=g.r.rows.length&&g.r.date&&ready.find(j=>j.same&&j.r.date===g.r.date&&String(j.r.total)===String(g.r.total));if(same)same.same.push(g);else ready.push(g.r.rows.length?{...g,same:[g]}:g)}
 for(const j of ready)if(j.same){const m=OCR.merge(j.same.map(g=>g.r)),R=new Map;
  for(const x of m.rows){const k=x.place+x.r;if(!R.has(k))R.set(k,{place:x.place,r:x.r,name:window.race?.at(j.r.date,x.place,x.r)||'',bets:[],hits:[]});const o=R.get(k);o.bets.push([x.no,x.buy,x.back,x.type,x.unit]);if(x.back)o.hits.push(x.type)}
  const l=m.full&&window.app.split?window.app.split({kind:j.r.kind,buy:j.r.total[0],back:j.r.total[1],places:[],races:[...R.values()].map(o=>({...o,hit:[...new Set(o.hits)].filter(Boolean).join('・')}))}):[];
  if(l.length>1)j.list=l.map(({fin,warn,paper,...r})=>({...r,date:j.r.date})).sort((a,b)=>b.grade-a.grade);
  else if(!m.full)j.part=true}
 busy=false;$('shot').disabled=false;msg('');next();
}
function showMany(j){many=j;$('keep2').checked=j.list.reduce((a,r)=>a+r.back-r.buy,0)>0;fail('','pmE');drawMany();mode('shot');$('pm').hidden=false;$('pm').scrollIntoView({block:'start'})}
function drawMany(){const l=many.list,o=all.filter(r=>r.date===l[0].date&&r.kind===l[0].kind),s=(a,k)=>a.reduce((n,r)=>n+r[k],0),T=many.r.total,dup=o.length&&s(o,'buy')===T[0]&&s(o,'back')===T[1];
 $('pmT').innerHTML=(dup?'<strong>同じ日・同じ金額の記録がすでにあります。</strong><br>':'')+`会場ごとに分けました。合計は画面の総額（${yen(T[0])} → ${yen(T[1])}）と合っています。`;
 $('pl').innerHTML=l.map(r=>`<li><span class="dot" ${c(r.kind)}>${esc(r.date.replaceAll('-','/'))}　${esc(r.place)}${r.grade?`<mark>${window.race?.grade(r)||'重賞'}</mark>`:''}</span><b class="${cls(r.back-r.buy)}">${sg(r.back-r.buy)}円</b><small>${yen(r.buy)} → ${yen(r.back)}${r.memo?'<br>'+esc(r.memo):''}</small></li>`).join('')}
$('pmN').onclick=()=>{$('pm').hidden=true;many=null;next()};
$('pmY').onclick=async()=>{if(saving||!many)return;let pics=[],lost=false;const l=many.list;
 if($('keep2').checked&&window.photo){saving=true;try{pics=await window.photo.add(many.same.map(g=>g.f))}catch{lost=true}saving=false}
 // 画像は一番勝った記録にだけ付ける
 const top=l.reduce((a,r)=>r.back-r.buy>a.back-a.buy?r:a),t=Date.now(),add=l.map((r,i)=>({...r,ty:fixT(r.ty,r.buy,r.back),rs:fixR(r.rs,r.buy,r.back),id:uid(),machine:'',pics:r===top?pics:[],at:t+i}));
 if(!change(a=>[...a,...add])){window.photo?.drop(pics);return fail('保存できませんでした。','pmE')}
 $('pm').hidden=true;go(l[0].date);many=null;await next();if(!busy&&$('pend').hidden&&$('pm').hidden)msg(lost?'記録しました。スクショは保存できませんでした。':'記録しました。')};
const pg=()=>{$('pGr').parentNode.hidden=!graded($('pKind').value)};
const pwt=v=>{$('pWt').checked=v;$('pBack').disabled=v;if(v)$('pBack').value=''};
$('pWt').onchange=()=>{pwt($('pWt').checked);warn();if(!$('pWt').checked)$('pBack').focus()};
let curT={};
function showOne({f,r,bad,day,part,g}){cur=f;curT=r.ticket?.ty||{};if(r.place==='高知'&&(r.ticket?.r===12||/高知12R/.test((r.text||'').normalize('NFKC').replace(/\s/g,''))||window.race?.fin('高知'+(r.text||'').replace(/\s/g,''))))r={...r,kind:FIN};
 URL.revokeObjectURL(shot);shot=URL.createObjectURL(f);$('pImg').src=shot;
 const gs=!r.date&&g?.d||'';$('pDate').value=r.date||gs||day;$('pKind').value=r.kind||kind;$('pBuy').value=r.buy||'';$('pBack').value=r.back||'';$('pMemo').value='';$('pGr').checked=false;const T=r.ticket,tn=T&&(window.race?.at(r.date,T.place,T.r)||window.race?.find((T.place==='高知'?'高知 ':'')+(r.text||'').replace(/\s/g,''))||'');if(T){$('pMemo').value=`${tn?tn+' ':''}${T.r}R ${T.bets.join('、')}`.slice(0,200);$('pGr').checked=!!tn}
 $('pWtL').hidden=!T;pwt(!!T);fill('pPlace',$('pKind').value,r.place);pg();
 $('pMsg').textContent=(T?'馬券のQRコードから、会場・レース・買い目・金額を読み取りました。日付は写真の文字から読んだので、馬券と見比べてください。払戻がわかっていれば、「結果待ち」を外して入れてください。':r.many?'馬券が2枚以上写っているようです。1枚ずつ撮った写真を選んでください。':bad?'文字を読み取れませんでした。通信の状態をご確認いただくか、画像を見ながら入れてください。':r.buy||r.back?'読み間違いがあるかもしれないので、画像と見比べてください。':'金額をうまく読み取れませんでした。画像を見ながら入れてください。')+(part?'一覧の一部しか読めなかったので、会場ごとには分けていません。続きのスクショもまとめて選ぶと分かれます。':'')+(r.date?'':`${T?'（':''}日付は読み取れなかったので、${gs?g.by:'選んでいる日'}にしています。違うときは直してください。${T?'）':''}`);
 $('pNums').innerHTML=r.found.map(v=>`<button type="button" data-v="${v}">${v.toLocaleString()}</button>`).join('');$('pN').hidden=!r.found.length;
 $('keep').checked=r.back>r.buy;into='pBuy';fail('','pErr');mode('shot');$('pend').hidden=false;warn();$('pend').scrollIntoView({block:'start'});
}
const add=fs=>{const a=[...fs].filter(f=>f.type.startsWith('image/'));if(!a.length)return;if($('vCal').hidden)location.hash='calendar';setTimeout(()=>{if($('pend').hidden)$('sm').scrollIntoView({block:'center'})},300);mode('shot');queue.push(...a);next()};
const shut=()=>{$('pend').hidden=true;$('pImg').removeAttribute('src');URL.revokeObjectURL(shot);next()};
$('shot').onclick=()=>$('file').click();
$('file').onchange=e=>{const a=[...e.target.files];e.target.value='';add(a)};
addEventListener('paste',e=>{const a=[...e.clipboardData?.files||[]].filter(f=>f.type.startsWith('image/'));if(a.length){e.preventDefault();add(a)}});
for(const i of['pBuy','pBack'])$(i).onfocus=()=>{into=i};
$('pend').oninput=e=>{warn();if(e.target===$('pMemo')&&window.race?.find($('pMemo').value))$('pGr').checked=true};$('pKind').onchange=()=>{fill('pPlace',$('pKind').value);pg()};
$('pNums').onclick=e=>{const v=e.target.dataset.v;if(v){$(into).value=v;into=into==='pBuy'?'pBack':'pBuy';warn()}};
$('pend').onsubmit=async e=>{e.preventDefault();if(saving)return;const buy=num($('pBuy').value),back=num($('pBack').value),d=$('pDate').value,x=isDate(d)?check(buy,back):'日付を入れてください。';if(x)return fail(x,'pErr');
 let pics=[],lost=false;if($('keep').checked&&window.photo){saving=true;try{pics=await window.photo.add([cur])}catch{lost=true}saving=false}
 if(put({pics,id:uid(),date:d,kind:$('pKind').value,place:$('pPlace').value,machine:'',memo:$('pMemo').value.trim(),grade:$('pGr').checked&&graded($('pKind').value),wait:$('pWt').checked,buy,back,ty:fixT(curT,buy,back),at:Date.now()})){go(d);shut();if($('pend').hidden&&$('pm').hidden&&!busy)msg(lost?'記録しました。スクショは保存できなかったので、記録の「画像追加」からお試しください。':'記録しました。')}else window.photo?.drop(pics)};
$('pNo').onclick=shut;

// バックアップ
$('out').onclick=async()=>{const photos={};try{const s=await window.photoStore;for(const r of all)for(const p of r.pics)photos[p]=await s.dump(p)}catch{}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({v:1,entries:all,names,photos,set:{...KS}},null,1)],{type:'application/json'}));a.download=`shushi-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);$('bk').textContent=`${all.length}件を書き出しました。`};
$('in').onclick=()=>$('inF').click();
$('inF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d,nm,ph,se;
 try{const t=await f.text();d=parse(t);({names:nm,photos:ph,set:se}=JSON.parse(t))}catch{$('bk').textContent='このファイルは読み込めませんでした。書き出したファイルを選んでください。';return}
 const had=new Set(all.map(r=>r.id)),fresh=d.filter(r=>!had.has(r.id));
 try{const s=await window.photoStore;for(const r of fresh)for(const p of r.pics)if(/^data:image\/(jpeg|png|webp);base64,/.test(ph?.[p]))await s.put(p,await(await fetch(ph[p])).blob())}catch{note('スクショの一部を取り込めませんでした。')}
 if(change(a=>[...a,...fresh])){if(se&&!localStorage.getItem(SKEY))window.sets?.use(se);readNames();addNames(nm);saveNames();kinds();$('bk').textContent=`${fresh.length}件を追加しました。${d.length-fresh.length?`すでにある${d.length-fresh.length}件はそのままです。`:''}`;draw()}};

// スクショはこの端末のデータベース（IndexedDB）に置く
window.photoStore=new Promise((ok,ng)=>{const q=indexedDB.open('shushi-photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>ok(q.result);q.onerror=()=>ng(q.error)}).then(d=>{
 const run=(m,f)=>new Promise((ok,ng)=>{const t=d.transaction('p',m),q=f(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>ng(t.error)});
 const get=id=>run('readonly',s=>s.get(id)),put=(id,b)=>run('readwrite',s=>s.put(b,id));
 return{put,async save(b){const id=uid();await put(id,b);return id},async url(id){const b=await get(id);return b?URL.createObjectURL(b):''},del:id=>run('readwrite',s=>s.delete(id)),
  async dump(id){const b=await get(id);return b&&new Promise(ok=>{const f=new FileReader;f.onload=()=>ok(f.result);f.readAsDataURL(b)})}};
});
window.photoStore.catch(()=>{});
window.app={KINDS,PL,KS,setKS(o){setKS(o);if($('kinds').innerHTML)hideKind();kinds();const v=$('pKind').value;$('pKind').innerHTML=KS.order.map(k=>`<option>${k}</option>`).join('');$('pKind').value=v;draw()},prefill(d,k,p,m){mode('hand');go(d);kind=k;kinds();places(p);const o=$('memo'),t=o.value.trim();if(!t||t===o.dataset.auto)o.value=m;else if(!t.includes(m))o.value=(t+' '+m).slice(0,200);o.dataset.auto=o.value===m?m:'';$('gr').checked=true},c,go,today,esc,cls,sg,draw,find:id=>all.find(r=>r.id===id),get all(){return all},get kind(){return kind},fixT,num,savePics(id,pics){const r=all.find(r=>r.id===id),ok=r&&put({...r,pics});draw();return ok}};
const view=()=>{const h=location.hash,s=h==='#stats',p=h==='#shots',q=h==='#races',e=h==='#settings';document.body.classList.toggle('st',s);document.body.classList.toggle('sh',p);document.body.classList.toggle('rc1',q||e);
 $('vCal').hidden=s||p||q||e;$('vSe').hidden=!e;$('vRc').hidden=!q;$('vSt').hidden=!s;$('vSh').hidden=!p;
 for(const[i,on]of[['tc',!s&&!p&&!q&&!e],['tr',q],['tp',p],['ts',s]])on?$(i).setAttribute('aria-current','page'):$(i).removeAttribute('aria-current');draw();scrollTo(0,0);if(q)window.race?.enter()};
note('');load();readNames();kinds();addEventListener('hashchange',view);view();
$('tc').addEventListener('click',()=>scrollTo(0,0));$('ts').addEventListener('click',()=>scrollTo(0,0));$('tr').addEventListener('click',()=>window.race?.enter());$('tp').addEventListener('click',()=>scrollTo(0,0));

addEventListener('storage',e=>{if(e.key===KEY){load();draw()}else if(e.key===NKEY)readNames()});
let wide=innerWidth<600;addEventListener('resize',()=>{if(wide!==innerWidth<600){wide=!wide;draw()}});
navigator.storage?.persist?.().catch(()=>{});
// iPhoneには自動の追加ボタンが出ないので、手順を案内する。LINEの中で開いているときは、先にSafariで開いてもらう
{const u=navigator.userAgent,line=/ Line\//i.test(u),K2='shushi-ios-tip';let shut=false;try{shut=localStorage.getItem(K2)==='1'}catch{}
 if(/iPhone|iPod/.test(u)&&!navigator.standalone&&!shut&&!location.hash.startsWith('#send=')){
  $('ios').hidden=false;$('iosA').hidden=!line;$('iosA').href=location.origin+location.pathname+'?openExternalBrowser=1';
  $('iosT').textContent=line?'LINEの中では追加できません。Safariで開いてから追加してください。':'下の「…」か共有ボタン（□に↑）→「共有」→「ホーム画面に追加」の順に押します。出ないときは「その他」の中にあります。追加したアイコンとSafariでは記録が別になるので、先に追加してから使い始めてください。';
  $('iosX').onclick=()=>{$('ios').hidden=true;try{localStorage.setItem(K2,'1')}catch{}}}}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
