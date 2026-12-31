// 統計の追加分：累計の折れ線、買い方別、自己ベスト、検索。入力欄の「買い方」もここで足す。
{
const A=window.app,$=i=>document.getElementById(i),esc=A.esc,sg=A.sg,yen=v=>v.toLocaleString('ja-JP')+'円',pct=v=>Math.round(v*100).toLocaleString('ja-JP')+'%';
// 選択肢にない買い方のための「その他」
const O='その他',H=['単勝','複勝','枠連','馬連','ワイド','馬単','3連複','3連単'],N=['単勝','複勝','枠連','枠単','馬連','馬単','ワイド','3連複','3連単'],
 TY={'JRA（中央）':[...H,'WIN5',O],'NAR（地方）':[...N,'トリプル馬単','5重勝単勝','7重勝単勝',O],高知ファイナル:[...N,O],競艇:['3連単','3連複','2連単','2連複','拡連複','単勝','複勝',O],競輪:['3連単','3連複','2車単','2車複','ワイド','2枠単','2枠複','Dokanto','チャリロト','5重勝単勝','7重勝単勝',O],オートレース:['3連単','3連複','2連単','2連複','ワイド','単勝','複勝','モトロト',O]},ALL=new Set(Object.values(TY).flat());
const norm=w=>{const s=String(w||'').normalize('NFKC').replace(/\s/g,'').replace('三連','3連').replace('二','2').replace(/五(?=重)/,'5').replace(/七(?=重)/,'7').replace(/式$/,'');return ALL.has(s)?s:s==='馬複'?'馬連':[[/トリプル/,'トリプル馬単'],[/win5/i,'WIN5'],[/モトロト/,'モトロト'],[/dokanto|ドカント/i,'Dokanto'],[/チャリロト/,'チャリロト'],[/5重勝/,'5重勝単勝'],[/7重勝/,'7重勝単勝']].find(x=>x[0].test(s))?.[1]||''};

$('quick').insertAdjacentHTML('afterend','<div id="btB"><label for="bt">買い方（なくても大丈夫です）</label><select id="bt"></select></div><div id="xtB"><label for="xt" id="xtL"></label><input id="xt" inputmode="decimal" autocomplete="off"></div>');
// 統計の画面。元からある表を、タブごとに分けて並べ直す
{const i=$('vSt').querySelector('.in'),y=$('year').parentNode,bk=i.querySelector('.bk'),box=(k,h='')=>`<div data-t="${k}" hidden>${h}</div>`;
 i.insertAdjacentHTML('afterbegin','<div id="stT" class="sg" role="group" aria-label="統計の見かた">'+[['t','推移'],['u','内訳'],['g','重賞'],['b','ベスト'],['q','さがす']].map(([k,t])=>`<button type="button" data-tb="${k}">${t}</button>`).join('')+'</div><div id="stC"><select id="fs" aria-label="見る種類"></select></div>'
 +box('t','<div id="lnB" hidden><h2 id="lnT"></h2><p id="lnV" role="status"></p><div id="ln"></div></div><p id="ln0" class="nt">この期間の記録はまだありません。</p>')
 +box('u','<div id="uT" role="group" aria-label="内訳の見かた"><button type="button" data-ub="k">種類</button><button type="button" data-ub="t">買い方</button><button type="button" data-ub="p">会場・お店</button></div><div data-v2="k"></div><div data-v2="t"><div id="byT"></div></div><div data-v2="p"><p id="p0" class="nt">会場やお店の記録はまだありません。</p></div>')
 +box('g','<p id="g0" class="nt">この期間の重賞の記録はまだありません。</p>')
 +box('b','<p class="nt">これまでの全部の記録からです。押すと、その日に移ります。</p><div id="bs"></div>')
 +box('q','<label for="q" id="qL">レース名、会場、メモなど</label><input id="q" type="search" autocomplete="off" placeholder="有馬記念 中山"><div id="qR" role="status"></div>'));
 const at=k=>i.querySelector(`[data-t="${k}"]`),v=k=>i.querySelector(`[data-v2="${k}"]`);
 $('stC').prepend($('per'));[...$('per').children].forEach((b,n)=>{b.ariaLabel=b.textContent;b.textContent=['月','年','全部'][n]});at('t').append($('byWb'),y);v('k').append($('kT'),$('byK'));v('p').append($('byPb'),$('byMb'));at('g').append($('byGb'));
 const f=$('flt').parentNode;$('flt').hidden=true;$('stC').append($('flt'));f.remove();
 // 記録の書き出しと機種変更は、設定の画面へ
 if(bk)$('seR').closest('.row').before(bk)}
document.head.insertAdjacentHTML('beforeend',`<style>
#list .rs{grid-column:1/-1;font-size:17px;color:var(--sub)}.rs summary{min-height:36px;line-height:1.5;padding:4px 0;cursor:pointer;overflow-wrap:anywhere}.rs summary b{color:var(--ink)}#list .rs div{display:flex;gap:14px;padding:3px 0 3px 18px}.rs div span:first-child{min-width:2.6em}.rs .ht{color:var(--ink);font-weight:700}#vSt{padding-top:14px;min-height:calc(100vh - 60px)}#vSt .in{display:block;max-width:760px}#vSt h2{font-size:22px;margin:0 0 10px!important}#vSt section,#vSt [data-t]>div{margin-bottom:28px}
.sg{display:flex;gap:0;border:2px solid var(--turf);border-radius:10px;overflow:hidden;margin-bottom:16px!important}.sg button{flex:1 1 auto;min-height:48px;padding:0 2px;border:0;border-radius:0;background:var(--bg);font-size:17px;font-weight:700;white-space:nowrap}.sg button+button{border-left:1px solid var(--line)}.sg [aria-pressed=true]{background:var(--turf);color:#fff}
#stC{display:flex;gap:8px;margin-bottom:20px}#stC[hidden],#stC [hidden]{display:none!important}#stC #per{display:flex;flex-wrap:nowrap;gap:4px;margin:0!important}#stC #per button{padding:0 11px;font-size:17px;white-space:nowrap}#fs{flex:1;width:0;min-width:0;font-size:17px;margin:0}#uT{display:flex;margin-bottom:6px!important;border-bottom:1px solid var(--line)}#uT button{flex:1;min-height:46px;padding:0 2px;border:0;border-bottom:4px solid transparent;border-radius:0;background:transparent;font-size:17px;font-weight:700;color:var(--sub);white-space:nowrap}#uT [aria-pressed=true]{color:var(--ink);border-color:var(--plus)}#kT{display:none}
#vSt .k{grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:12px 0;align-items:center;font-size:18px}#vSt .k>span:nth-child(2){grid-column:1/-1;grid-row:2;padding-left:0;font-size:16px;color:var(--sub)}#vSt .k b{grid-column:2;grid-row:1;min-width:0;font-size:19px}#vSt .kj small{font-size:16px;line-height:1.5}#vSt .kj .dot{font-weight:700}
#vSt #byW .k b{font-size:18px}#vSt #year button{font-size:18px;min-height:44px;grid-template-columns:2.6em minmax(0,1fr) auto}#vSt #year b{min-width:5.6em}
.gr2{display:grid;grid-template-columns:minmax(3em,max-content) minmax(0,1fr) max-content;align-items:center;gap:0 8px;margin:12px 0 16px;padding:10px;background:var(--bg);border:1px solid var(--line);border-radius:10px;font-size:16px}.gr2 span{max-width:7em;line-height:1.25;overflow-wrap:anywhere}.gr2 b{text-align:right;white-space:nowrap}.gr2>i{position:relative;display:block;height:36px;background:linear-gradient(var(--sub),var(--sub)) var(--z) 0/2px 100% no-repeat}.gr2 i i{position:absolute;top:8px;bottom:8px;min-width:3px;border-radius:3px;background:var(--plus)}.gr2 i i.l{background:var(--minus)}#q{width:100%;margin-bottom:12px}#qL{display:block;font-size:16px}#vSt .nt,#qR p,#vSt #byWb p{font-size:16px!important;color:var(--sub)}#lnV{font-size:17px;color:var(--sub)}#lnV b{font-size:24px;margin-left:8px}#ln svg{display:block;width:100%;overflow:visible;touch-action:pan-y}#ln text{font-size:15px;fill:var(--sub)}
.stx .sum,.stx #prev,.stx #next,.stx #now{display:none!important}.stx .hd2{display:none}
#vSe .bk{border-top:1px solid var(--line);padding-top:22px;margin-bottom:28px}</style>`);
let tab='t',sub='k';
function tabs(){for(const b of $('stT').children)b.setAttribute('aria-pressed',b.dataset.tb===tab);for(const b of $('uT').children)b.setAttribute('aria-pressed',b.dataset.ub===sub);
 for(const d of document.querySelectorAll('[data-t]'))d.hidden=d.dataset.t!==tab;for(const d of document.querySelectorAll('[data-v2]'))d.hidden=d.dataset.v2!==sub;
 $('stC').hidden=tab==='q';$('per').hidden=tab==='b';
 const st=!$('vSt').hidden,x=st&&(tab==='b'||tab==='q');document.body.classList.toggle('stx',x);if(x)$('ttl').textContent=tab==='b'?'自己ベスト':'記録をさがす'}
$('stT').onclick=e=>{const k=e.target.dataset.tb;if(k){tab=k;A.draw();scrollTo(0,0)}};
$('uT').onclick=e=>{const k=e.target.dataset.ub;if(k){sub=k;tabs()}};
$('fs').onchange=()=>[...$('flt').children].find(b=>b.dataset.f===$('fs').value)?.click();
addEventListener('hashchange',()=>tabs());

// 入力欄の「買い方」。内訳が2つ以上ある記録を直すときは「いろいろ」になる
let old=null;
const multi=()=>Object.keys(old?.ty||{}).length>1;
function kind(k,want){const l=TY[k]||[],v=want??$('bt').value;$('btB').hidden=!l.length;
 $('bt').innerHTML='<option value="">選ばない</option>'+(multi()?'<option value="*">いろいろ（今の内訳のまま）</option>':'')+l.map(t=>`<option>${t}</option>`).join('');$('bt').value=l.includes(v)||v==='*'&&multi()?v:'';ext(k)}
// 競馬などは当たったオッズ、パチンコは出玉、パチスロは枚数
const BALL={パチンコ:['出玉','玉','例 5200'],パチスロ:['獲得枚数','枚','例 2400']},odds=v=>(v/100).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+'倍';let xk='';
function ext(k){const b=BALL[k],o=TY[k],g=b?k:o?'o':'';$('xtB').hidden=!g;if(g!==xk){$('xt').value='';xk=g}if(g)$('xtL').textContent=(b?`${b[0]}（${b[1]}・`:'当たったオッズ（倍・')+'なくても大丈夫です）';$('xt').placeholder=b?b[2]:'例 29.0'}
const xnum=()=>{const t=$('xt').value.normalize('NFKC').replace(/[,\s倍玉枚]/g,'');return $('xtB').hidden||!t?0:/^\d{1,7}(\.\d{1,2})?$/.test(t)?+t:NaN};
// 記録に入れる形にする。オッズは100円あたりの配当（29.0倍なら2900）でそろえる
const extra=back=>{const v=xnum(),b=!!BALL[xk];return{best:b||!back?0:Math.round(v*100),out:b?Math.round(v):0}};
// その日に何レース買ったか。押すとレースごとの金額が出る。1レースだけでメモに番号があれば出さない
const races=r=>{const l=Object.entries(r.rs||{});if(!l.length||l.length===1&&(r.memo||'').includes(l[0][0]+'R'))return'';const h=l.filter(x=>x[1][1]>0).length;
 return`<details class="rs"><summary><b>${l.length}レース</b>${h&&!r.wait?`（${h}つ的中）`:''} ${l.map(([n])=>n+'R').join('・')}</summary>${l.map(([n,[b,k]])=>`<div${k?' class="ht"':''}><span>${n}R</span><span>${yen(b)}${r.wait?'':' → '+yen(k)}</span></div>`).join('')}</details>`};
const note=r=>r.out&&BALL[r.kind]?`${BALL[r.kind][0]} ${r.out.toLocaleString('ja-JP')}${BALL[r.kind][1]}`:r.best&&r.back&&TY[r.kind]?`オッズ ${odds(r.best)}`:'';
const load=(r,k)=>{old=r;const t=Object.keys(r?.ty||{});kind(k,t.length>1?'*':t[0]||'');$('xt').value=r?.out||(r?.best&&TY[k]?r.best/100:'')};
const value=(buy,back)=>{const v=$('bt').value;return $('btB').hidden||!v?{}:v==='*'?A.fixT(old?.ty,buy,back):{[v]:[buy,back]}};
const chk=()=>{if($('bt').value==='*'&&!Object.keys(value(A.num($('buy').value),A.num($('back').value))).length)$('bt').value=''};
$('buy').addEventListener('input',chk);$('back').addEventListener('input',chk);$('quick').addEventListener('click',chk);

const md=d=>d.replace(/^\d+-0?/,'').replace(/-0?/,'/'),ymd=d=>d.replace(/-0?/g,'/'),sh=v=>Math.abs(v)<1e4?v.toLocaleString('ja-JP'):(Math.round(v/1e3)/10).toLocaleString('ja-JP')+'万',m=v=>String(v).replace('-','−');
const byDay=a=>{const d=new Map;for(const r of a)d.set(r.date,(d.get(r.date)||0)+r.back-r.buy);return[...d].sort((x,y)=>x[0]<y[0]?-1:1)};
const T=d=>Date.parse(d+'T00:00:00Z')/864e5;
let last=null;
function line(){
 const{rows,name,per,Y,M}=last,days=byDay(rows);$('lnB').hidden=!days.length;$('ln0').hidden=!!days.length;if(!days.length)return;
 const p2=n=>String(n).padStart(2,'0'),from=per==='a'?days[0][0]:per==='y'?`${Y}-01-01`:`${Y}-${p2(M)}-01`,to=per==='a'?days.at(-1)[0]:per==='y'?`${Y}-12-31`:`${Y}-${p2(M)}-${new Date(Y,M,0).getDate()}`;
 const T1=per==='a'?'これまでの累計':name+'の累計';let s=0;const pts=days.map(([d,n])=>({d,n,s:s+=n})),W=Math.max(260,$('ln').clientWidth||320),HH=220,l=58,r=14,t=12,b=24;
 let hi=Math.max(0,...pts.map(p=>p.s)),lo=Math.min(0,...pts.map(p=>p.s));if(hi===lo)hi=1e3;
 const a=T(from),z=Math.max(a+1,T(to)),x=d=>l+(T(d)-a)/(z-a)*(W-l-r),y=v=>t+(hi-v)/(hi-lo)*(HH-t-b);
 const path=`M${x(from)} ${y(0)}`+pts.map(p=>`L${x(p.d).toFixed(1)} ${y(p.s).toFixed(1)}`).join(''),end=pts.at(-1),up=end.s>=0?'var(--plus)':'var(--minus)';
 const tick=[...new Set([hi,0,lo])].filter(v=>v===0||Math.abs(y(v)-y(0))>16),say=p=>{$('lnV').innerHTML=`${ymd(p.d)}まで<b class="${A.cls(p.s)}">${sg(p.s)}円</b>`};
 $('lnT').textContent=T1;
 $('ln').innerHTML=`<svg viewBox="0 0 ${W} ${HH}" height="${HH}" role="img" aria-label="${esc(T1)}の折れ線グラフ。${ymd(end.d)}までで${sg(end.s)}円">${tick.map(v=>`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" stroke="var(${v?'--line':'--sub'})"/><text x="${l-6}" y="${y(v)+4}" text-anchor="end">${m(sh(v))}</text>`).join('')}<path d="${path}L${x(end.d)} ${y(0)}Z" fill="${up}" opacity=".12"/><path d="${path}" fill="none" stroke="${up}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.length<32?pts.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.s)}" r="3.5" fill="${up}"/>`).join(''):''}<circle id="lnC" cx="${x(end.d)}" cy="${y(end.s)}" r="6" fill="${up}" stroke="var(--soft)" stroke-width="2"/><text x="${l}" y="${HH-4}">${per==='a'?ymd(from):md(from)}</text><text x="${W-r}" y="${HH-4}" text-anchor="end">${per==='a'?ymd(to):md(to)}</text></svg>`;
 say(end);
 // 指やマウスを当てたところの、その日までの累計を出す
 const at=e=>{const q=$('ln').getBoundingClientRect(),px=(e.clientX-q.left)/q.width*W,p=pts.reduce((g,p)=>Math.abs(x(p.d)-px)<Math.abs(x(g.d)-px)?p:g);say(p);$('lnC').setAttribute('cx',x(p.d));$('lnC').setAttribute('cy',y(p.s))};
 $('ln').onpointerdown=$('ln').onpointermove=at;
}
const row=(r,t,small,v,cl='')=>`<button type="button" class="k kj" data-jump="${esc(r.id)}"><span class="dot" ${A.c(r.kind)}>${esc(t)}<small>${esc(small).replace(/　(.*)$/,'　<span style="white-space:nowrap">$1</span>')}</small></span><b class="${cl}">${v}</b></button>`;
const title=r=>r.grade&&window.race?.name(r)||r.memo||[r.kind,r.kind.startsWith(r.place)?'':r.place,r.machine].filter(Boolean).join(' ');
function best(a){
 const w=a.filter(r=>r.back>0),out=[],top=f=>w.reduce((g,r)=>!g||f(r)>f(g)?r:g,null),inf=r=>`${ymd(r.date)} ${title(r)}`.slice(0,60);
 const b=top(r=>r.back);if(b)out.push(row(b,'最高払戻',inf(b),yen(b.back)));
 const od=w.filter(r=>r.best&&TY[r.kind]).reduce((g,r)=>!g||r.best>g.best?r:g,null);if(od)out.push(row(od,'最高オッズ',inf(od),odds(od.best)));
 for(const k in BALL){const x=a.filter(r=>r.kind===k&&r.out).reduce((g,r)=>!g||r.out>g.out?r:g,null);if(x)out.push(row(x,k==='パチンコ'?'最高出玉':'最多獲得枚数',`${ymd(x.date)} ${[x.place,x.machine].filter(Boolean).join(' ')||title(x)}`.slice(0,60),x.out.toLocaleString('ja-JP')+BALL[k][1]))}
 const v=w.filter(r=>r.buy&&r.back>r.buy).reduce((g,r)=>!g||r.back/r.buy>g.back/g.buy?r:g,null);if(v)out.push(row(v,'最高回収率',inf(v),pct(v.back/v.buy)));
 const d=byDay(a),on=x=>a.find(r=>r.date===x),g=d.reduce((g,x)=>x[1]>(g?.[1]||0)?x:g,null);if(g)out.push(row(on(g[0]),'1日の最高',ymd(g[0]),sg(g[1])+'円','p'));
 let n=0,mx=0,e='';for(const[x,s]of d){n=s>0?n+1:0;if(n>=mx&&n){mx=n;e=x}}if(mx>1)out.push(row(on(e),'連続プラス',`${ymd(e)}まで（遊んだ日で数えます）`,mx+'日'));
 $('bs').innerHTML=out.join('')||'<p class="nt">当たった記録が入ると、ここに出ます。</p>'}
function types(a){
 const t=new Map;let nb=0,nk=0;for(const r of a){if(!TY[r.kind])continue;const e=Object.entries(r.ty||{});if(!e.length){nb+=r.buy;nk+=r.back}for(const[k,[b,v]]of e){const o=t.get(k)||[0,0];t.set(k,[o[0]+b,o[1]+v])}}
 const l=[...t].sort((x,y)=>y[1][0]-x[1][0]);if(nb+nk)l.push(['買い方の記録なし',[nb,nk]]);
 $('byT').innerHTML=!t.size?'<p class="nt">買い方の記録はまだありません。入力のときに「買い方」を選ぶと、ここに出ます。</p>':l.map(([k,[b,v]])=>`<div class="k"><span>${esc(k)}</span><span>${b?`回収率 ${pct(v/b)}（${yen(b)} → ${yen(v)}）`:''}</span><b class="${A.cls(v-b)}">${sg(v-b)}円</b></div>`).join('')}
// 内訳の表を差額の多い順に並べ、上に見比べるグラフを出す。勝ちは右、負けは左に伸びる
function bars(id){const e=$(id),l=[...e.querySelectorAll('.k')].map(k=>{const b=k.querySelector('b'),t=b.textContent;return{k,c:b.className,m:t,dot:k.firstElementChild.style.cssText,v:Number(t.replace(/\D/g,''))*(/^[−-]/.test(t)?-1:1),t:k.firstElementChild.textContent}});if(!l.length)return;
 const no=x=>/なし$/.test(x.t);l.sort((a,b)=>no(a)-no(b)||b.v-a.v);for(const x of l)e.append(x.k);
 const g=l.slice(0,30);if(g.length<2)return;const mx=Math.max(...g.map(x=>x.v),0),mn=Math.min(...g.map(x=>x.v),0),w=mx-mn||1,z=-mn/w*100;
 e.insertAdjacentHTML('afterbegin',`<div class="gr2" style="--z:${z.toFixed(2)}%">`+g.map(x=>`<span>${esc(x.t.replace(/（.*?）/,'').replace('の指定なし','なし').replace('買い方の記録なし','記録なし'))}</span><i aria-hidden="true"><i class="${x.v<0?'l':''}" style="left:${(x.v<0?z+x.v/w*100:z).toFixed(2)}%;width:${(Math.abs(x.v)/w*100).toFixed(2)}%"></i></i><b class="${x.c}">${x.m}</b>`).join('')+'</div>')}
const flat=s=>String(s).normalize('NFKC').toLowerCase().replace(/三連/g,'3連');
function find(){
 const w=flat($('q').value).split(/\s+/).filter(Boolean);if(!w.length){$('qR').innerHTML='';return}
 const l=A.all.filter(r=>{const[y,mo,d]=r.date.split('-').map(Number),s=flat([r.date,`${y}/${mo}/${d} ${y}年${mo}月${d}日`,r.kind,r.place,r.machine,r.memo,r.grade?'重賞 '+(window.race?.grade(r)||''):'',Object.keys(r.ty||{}).join(' '),r.wait?'結果待ち':''].join(' '));return w.every(x=>s.includes(x))}).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.at-a.at),q=l.filter(r=>!r.wait),n=q.reduce((s,r)=>s+r.back-r.buy,0);
 $('qR').innerHTML=l.length?`<p>${l.length.toLocaleString()}件見つかりました。合計 ${sg(n)}円${l.length>50?'（新しい50件を出しています）':''}</p>`+l.slice(0,50).map(r=>row(r,title(r),`${ymd(r.date)}${r.place&&!title(r).includes(r.place)?' '+r.place:''}　${yen(r.buy)}${r.wait?' 購入':' → '+yen(r.back)}`,r.wait?'結果待ち':sg(r.back-r.buy)+'円',r.wait?'':A.cls(r.back-r.buy))).join(''):'<p>見つかりませんでした。</p>'}
$('q').oninput=find;$('q').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
let ww=innerWidth;addEventListener('resize',()=>{if(ww!==innerWidth&&last&&!$('vSt').hidden){ww=innerWidth;line()}});
window.stats={races,norm,kind,load,value,extra,note,bad:()=>Number.isNaN(xnum()),draw(o){last=o;if($('vSt').hidden)return;$('fs').innerHTML=[...$('flt').children].map(b=>`<option value="${esc(b.dataset.f)}"${b.getAttribute('aria-pressed')==='true'?' selected':''}>${esc(b.textContent)}</option>`).join('');$('g0').hidden=!$('byGb').hidden;$('p0').hidden=!$('byPb').hidden||!$('byMb').hidden;$('kT').hidden=$('byK').hidden=false;tabs();line();best(o.all);types(o.rows);for(const i of['byK','byT','byP','byM'])bars(i);find()}};
kind(A.kind);if(window.btWas)$('bt').value=window.btWas;if(window.xtWas)$('xt').value=window.xtWas;
A.draw();
}
