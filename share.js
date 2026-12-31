// 記録を1枚の画像にして送る。スマホの共有画面が使えるページではLINEなどを選べる。
// 使えないページ（Claudeの中）では、絵を見せて、LINE・ショートメール・コピーは文章で送る。
{
const A=window.app,$=i=>document.getElementById(i),FONT='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif';
let rec=null,blob=null,turn=0;
const yen=v=>v.toLocaleString('ja-JP')+'円',rate=r=>r.buy?Math.round(r.back/r.buy*100).toLocaleString('ja-JP')+'%':'';
const place=r=>[r.kind,r.place,r.machine].filter(Boolean).join(' '),day=r=>{const[y,m,d]=r.date.split('-').map(Number);return`${y}年${m}月${d}日（${'日月火水木金土'[new Date(y,m-1,d).getDay()]}）`};
const words=r=>[day(r),place(r),stamps(r).filter(s=>s[1]&&!s[3]).map(([t,s])=>`【${t==='帯'?'帯！'+s:t+s}】`).join(''),$('svM').checked?r.memo:'',`${yen(r.buy)} → ${yen(r.back)}`,`${A.sg(r.back-r.buy)}円${rate(r)?`（回収率${rate(r)}）`:''}`].filter(Boolean).join('\n');
const pics=async r=>{if(!$('svP').checked)return[];const s=await window.photoStore,out=[];for(const p of r.pics||[]){const i=new Image;i.src=await s.url(p);await i.decode();out.push(i)}return out};
// 長い文字は、幅に収まるまで小さくするか、2行に分ける
function fit(g,t,x,y,w,size,weight){do g.font=`${weight} ${size}px ${FONT}`;while(g.measureText(t).width>w&&(size-=2)>24);g.fillText(t,x,y)}
function wrap(g,t,w,max){const out=[''];for(const c of t){if(g.measureText(out.at(-1)+c).width>w){if(out.length===max){out[max-1]=out[max-1].slice(0,-1)+'…';break}out.push('')}out[out.length-1]+=c}return out}
async function make(){
 const r=rec,my=++turn;blob=null;$('svS').disabled=true;$('svW').textContent=words(r);
 $('svL').href='https://line.me/R/share?text='+encodeURIComponent(words(r));$('svT').href='sms:?&body='+encodeURIComponent(words(r));$('svG').href=SEND+pack(r);
 $('svE').textContent='画像を作っています…';
 try{
  await Promise.all([700,900].map(w=>document.fonts.load(`${w} 40px "Zen Kaku Gothic New"`,'収支円').catch(()=>{})));
  const im=await pics(r);if(my!==turn)return;
  const W=1080,c=document.createElement('canvas'),g=c.getContext('2d'),net=r.back-r.buy,win=net>=0;
  // 券のような絵。本物の投票券と間違えないよう、ロゴ・番号・バーコードの類は入れない
  g.font=`700 38px ${FONT}`;const memo=[...(r.machine?wrap(g,r.machine,720,1):[]),...($('svM').checked&&r.memo?wrap(g,r.memo.replace(/\s+/g,' '),720,3):[])];
  const sts=stamps(r),SZ=sts.length>2?.74:1,SW=SZ<1?158:216;const col=/--c:(#\w+)/.exec(A.c(r.kind))[1],X=40,Y=40,TW=W-80,TH=610+memo.length*54,CUT=X+170,top=Y+TH+50,hs=im.map(i=>Math.min(2600,(W-80)*i.naturalHeight/i.naturalWidth));
  c.width=W;c.height=top-10+hs.reduce((a,h)=>a+h+40,0);
  g.fillStyle=win?'#0d5c39':'#4a5550';g.fillRect(0,0,W,c.height);
  // 券の形：四隅を丸め、ミシン目の上下を半円に切り欠く
  const shape=()=>{const R=26,N=24,b=Y+TH,e=X+TW;g.beginPath();g.moveTo(X+R,Y);g.lineTo(CUT-N,Y);g.arc(CUT,Y,N,Math.PI,0,true);g.lineTo(e-R,Y);g.arcTo(e,Y,e,Y+R,R);g.lineTo(e,b-R);g.arcTo(e,b,e-R,b,R);g.lineTo(CUT+N,b);g.arc(CUT,b,N,0,Math.PI,true);g.lineTo(X+R,b);g.arcTo(X,b,X,b-R,R);g.lineTo(X,Y+R);g.arcTo(X,Y,X+R,Y,R);g.closePath()};
  g.save();g.shadowColor='#0007';g.shadowBlur=26;g.shadowOffsetY=10;g.fillStyle='#fffdf4';shape();g.fill();g.restore();
  g.save();shape();g.clip();
  // 地紋
  g.strokeStyle=col;g.globalAlpha=.13;g.lineWidth=2;for(let k=-6;k<TH/16+6;k++){g.beginPath();for(let x=CUT;x<=X+TW;x+=8)g.lineTo(x,Y+k*16+Math.sin(x/46+k*.35)*22);g.stroke()}g.globalAlpha=1;
  // 半券
  g.fillStyle=col;g.fillRect(X,Y,CUT-X,TH);g.fillStyle='#fff';g.textAlign='center';
  const v=[...r.kind.replace(/（.*/,'')],vs=Math.min(84,(TH-190)/v.length-8);g.font=`900 ${vs}px ${FONT}`;v.forEach((ch,n)=>{const cy=Y+90+vs*.8+n*(vs+8);if(ch==='ー'){g.save();g.translate(X+85,cy-vs*.36);g.rotate(Math.PI/2);g.fillText(ch,0,vs*.36);g.restore()}else g.fillText(ch,X+85,cy)});
  g.font=`700 24px ${FONT}`;g.fillText('収支',X+85,Y+TH-62);g.fillText('カレンダー',X+85,Y+TH-32);g.textAlign='left';
  g.setLineDash([4,13]);g.lineCap='round';g.lineWidth=7;g.strokeStyle='#fffdf4';g.beginPath();g.moveTo(CUT,Y+38);g.lineTo(CUT,Y+TH-32);g.stroke();g.setLineDash([]);
  const L=CUT+48,RW=X+TW-L-44,ink='#1b1b1b';
  g.fillStyle='#6a5d48';fit(g,day(r),L,Y+74,RW-(SZ<1?SW*3-10:sts.length>1?425:215),36,700);
  g.fillStyle=ink;fit(g,r.place||r.kind,L,Y+158,RW-(SZ<1?SW*3-10:215+(sts.length-1)*SW),76,900);
  let my2=Y+262;g.font=`700 38px ${FONT}`;memo.forEach(t=>{g.fillText(t,L,my2);my2+=54});
  // 差額
  const by=Y+TH-392+(memo.length?26:0);g.fillStyle=win?'#c1121f':'#33413a';g.fillStyle=win?'#0b6b40':'#c62a16';fit(g,`${A.sg(net)}円`,L-4,by+170,RW,150,900);
  g.fillStyle=ink;g.fillRect(L,by+212,RW,4);
  [['使った額',yen(r.buy)],['戻った額',yen(r.back)],['回収率',rate(r)||'−']].forEach(([t,w],n)=>{const x=L+n*(RW/3);g.fillStyle='#6a5d48';g.font=`700 28px ${FONT}`;g.fillText(t,x,by+262);g.fillStyle=ink;fit(g,w,x,by+320,RW/3-16,50,900)});
  // 万馬券は金色のギザギザ、100万円以上は帯封の付いた札束、ほかは丸い判子
  sts.forEach(([st,sub,hot,pct],n)=>{const cx=X+TW-(SZ<1?100:128)-n*SW,cy=Y+120;
   g.save();g.translate(cx,cy);g.scale(SZ,SZ);g.rotate(pct&&net>0?.12:-.2);g.textAlign='center';
   const text=(t,y,w,z)=>{do g.font=`900 ${z}px ${FONT}`;while(g.measureText(t).width>w&&(z-=2)>16);g.fillText(t,0,y+z*.36)};
   if(st==='帯'){
    g.scale(1.06,1.06);g.shadowColor='#0005';g.shadowBlur=10;g.shadowOffsetY=5;for(let k=5;k>=0;k--){g.fillStyle=k%2?'#cdbb8c':'#e6d8b0';g.fillRect(-94+k*2,-52+k*6,188,92)}g.shadowColor='transparent';
    g.fillStyle='#efe4c4';g.fillRect(-94,-52,188,92);g.strokeStyle='#b39a5c';g.lineWidth=3;g.strokeRect(-84,-42,168,72);
    g.fillStyle='#fff';g.fillRect(-44,-54,88,128);g.strokeStyle='#c1121f';g.lineWidth=4;g.beginPath();g.moveTo(-38,-54);g.lineTo(-38,74);g.moveTo(38,-54);g.lineTo(38,74);g.stroke();
    g.fillStyle='#c1121f';text('帯',-10,68,62);text(sub,46,68,24)}
   else if(hot){g.beginPath();for(let k=0;k<48;k++){const a=k*Math.PI/24,R=k%2?92:108;g.lineTo(Math.cos(a)*R,Math.sin(a)*R)}g.closePath();
    const gd=g.createLinearGradient(-90,-90,90,90);gd.addColorStop(0,'#ffe58a');gd.addColorStop(.5,'#f5b921');gd.addColorStop(1,'#d98c00');g.shadowColor='#0005';g.shadowBlur=10;g.shadowOffsetY=4;g.fillStyle=gd;g.fill();g.shadowColor='transparent';
    g.strokeStyle='#c1121f';g.lineWidth=5;g.beginPath();g.arc(0,0,83,0,7);g.stroke();g.fillStyle='#c1121f';text(st,-20,146,54);text(sub,32,120,42)}
   else{g.globalAlpha=.86;g.strokeStyle=g.fillStyle=net>0?pct?'#1c57b5':'#d01f2e':'#5c6862';g.lineWidth=9;g.beginPath();g.arc(0,0,88,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,74,0,7);g.stroke();if(sub){text(st,-22,122,48);text(sub,28,110,40)}else text(st,0,126,58)}
   g.restore();g.textAlign='left'});
  g.restore();
  let y=top-10;im.forEach((i,n)=>{const h=hs[n],sh=i.naturalHeight*Math.min(1,h/((W-80)*i.naturalHeight/i.naturalWidth));g.fillStyle='#fff';g.fillRect(40,y,W-80,h);g.drawImage(i,0,0,i.naturalWidth,sh,40,y,W-80,h);y+=h+40});
  const b=await new Promise((ok,ng)=>c.toBlob(b=>b?ok(b):ng(Error()),im.length?'image/jpeg':'image/png',.88));if(my!==turn)return;
  blob=b;URL.revokeObjectURL($('svI').src);$('svI').src=URL.createObjectURL(b);$('svE').textContent=$('svG').hidden?'':'「絵を送る」を押すとブラウザが開き、そこからLINEなどに送れます。';$('svS').disabled=false;
 }catch{if(my===turn)$('svE').textContent='画像を作れませんでした。「LINEに文字で送る」をお使いください。'}
}
// スタンプは金額から自動で決める（[文字, 下の文字, 金色か]）
const KN=r=>A.KINDS.indexOf(r.kind),man=v=>Math.floor(v/1e4);
// 100円あたりの配当。スクショから読めた額か、全体の倍率（これより高い券が必ずある）の大きいほう
const per=r=>KN(r)<6&&KN(r)>=0?Math.max(r.best||0,r.buy?r.back/r.buy*100:0):0;
// パチンコは1玉4円、パチスロは1枚20円で割る。レートがこれより低ければ、実際の玉数・枚数はもっと多い。出玉を入れてあれば、そちらを使う
const big=r=>{const n=man(per(r)),k=KN(r),u={パチンコ:[4,'万発'],パチスロ:[20,'万枚']}[r.kind];
 if(u){const m=man(r.out||r.back/u[0]);return r.back>r.buy&&m>=1?[(m>1?m:'')+u[1],'出た！',1]:null}
 return r.back&&n>=1?[(n>1?n:'')+'万'+(k<3?'馬券':k===3?'舟券':'車券'),'的中！',1]:null};
const stamps=r=>{const net=r.back-r.buy,k=KN(r),n=man(r.back),hit=k>=0&&k<6?'的中！':r.kind==='宝くじ'?'当せん！':'勝ち！',out=[];
 if(r.back>=1e6)out.push(['帯',n+'万円',1]);const b=big(r);if(b)out.push(b);
 if(!out.length)out.push(net>0?n?[n+'万円',hit]:[hit.slice(0,-1)]:net===0?['トントン']:r.back?['おしい','回収'+rate(r),0,1]:['残念']);
 // 回収率のスタンプ。勝ったときは別に押し、負けたときは「おしい」の下に入れる（4つ目の印は、文章では省くため）
 if(net>0&&r.buy)out.push([Math.round(r.back/r.buy*100).toLocaleString('ja-JP')+'%','回収！',0,1]);return out};
const file=()=>new File([blob],`shushi-${rec.date}.${blob.type==='image/png'?'png':'jpg'}`,{type:blob.type});
const canShare=()=>{try{return !window.claude&&!!navigator.canShare?.({files:[new File(['x'],'x.png',{type:'image/png'})]})}catch{return false}};
// カレンダーのマスに押す判子。その日に勝った記録のうち、いちばん派手なものを1つ
const seal=l=>{const w=l.filter(r=>!r.wait&&r.back>r.buy).map(r=>{const b=big(r);if(r.back>=1e6)return[3,r.back,'帯',man(r.back)+'万'];
  if(b){const m=/^(\d*万)(.+)$/.exec(b[0]);return[2,per(r)||r.back,m[1],m[2]]}return[1,r.back,r.kind==='宝くじ'?'当':KN(r)<6?'的':'勝',r.kind==='宝くじ'?'せん':KN(r)<6?'中':'ち']}).sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0];
 return w?`<span class="seal${w[0]>1?' au':''}" aria-hidden="true"><span>${w[2]}</span><span>${w[3]}</span></span>`:''};
window.share={cal:seal,badge:r=>stamps(r).filter(s=>s[2]).map(([t,s])=>`<mark class="hot">${A.esc(t==='帯'?'帯 '+s:t)}</mark>`).join(''),btn:r=>`<button type="button" data-share="${A.esc(r.id)}">共有</button>`};
const show=r=>{rec=r;$('svPL').hidden=!r.pics?.length||!!window.claude;$('svP').checked=false;$('svML').hidden=!r.memo;$('svM').checked=!r.id&&!!r.memo;$('svI').removeAttribute('src');
 $('svS').hidden=!canShare();$('svG').hidden=!window.claude;$('svW').hidden=true;$('svT').hidden=false;if(!$('sv').open)$('sv').showModal();make()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-share]'),r=b&&A.find(b.dataset.share);if(r)show(r)});
// Claudeの中からは画像を送れないので、公開ページに中身を渡して、そちらで絵を作って送る。
// # より後ろはサーバーに送られない。受け取った側は記録には残さない
const SEND='https://ririn613.github.io/shushi-calendar/#send=';
const pack=r=>encodeURIComponent(JSON.stringify([r.date,A.KINDS.includes(r.kind)?r.kind:'その他',r.place||'',r.machine||'',r.buy,r.back,r.best||0,$('svM').checked?(r.memo||'').slice(0,120):'',r.out||0]));
function receive(){
 if(window.claude||!location.hash.startsWith('#send='))return;
 const t=location.hash.slice(6);history.replaceState(null,'','#calendar');
 try{const[date,kind,place,machine,buy,back,best,memo,out]=JSON.parse(decodeURIComponent(t)),n=v=>Number.isInteger(v)&&v>=0&&v<1e10,w=(v,k)=>String(v||'').slice(0,k);
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!A.KINDS.includes(kind)||!n(buy)||!n(back))throw 0;
  show({id:'',date,kind,place:w(place,40),machine:w(machine,40),buy,back,best:+best||0,out:n(out)?out:0,memo:w(memo,120),pics:[]})}catch{}
}
addEventListener('hashchange',receive);
$('svP').onchange=$('svM').onchange=make;
$('svS').onclick=async()=>{try{await navigator.share({files:[file()]})}catch(e){if(e?.name!=='AbortError')$('svE').textContent='送れませんでした。「LINEに文字で送る」をお使いください。'}};
$('svC').onclick=async()=>{try{await navigator.clipboard.writeText(words(rec));$('svE').textContent='コピーしました。送りたいアプリに貼り付けてください。'}catch{$('svE').textContent='コピーできませんでした。'}};
$('svX').onclick=()=>$('sv').close();$('sv').onclick=e=>{if(e.target===$('sv'))$('sv').close()};
// LINEの中のブラウザではホーム画面に置けないので、LINEで送るリンクには外のブラウザで開く印を付ける。
// アプリそのものを人に教える。送るのは公開ページのリンクだけで、記録は含まない
const APP=SEND.split('#')[0],say='収支カレンダー\n競馬やパチンコなどの収支をつけられる無料のカレンダーです。\n'+APP,LINE=APP+'?openExternalBrowser=1',tip='\n\nホーム画面に置けます。\niPhone：Safariで開いて、共有 →「ホーム画面に追加」\nAndroid：Chromeで開いて、︙ →「ホーム画面に追加」';
$('apL').href='https://line.me/R/share?text='+encodeURIComponent(say.replace(APP,LINE)+tip);$('apT').href='sms:?&body='+encodeURIComponent(say+tip);
$('apB').onclick=()=>$('ap').showModal();$('apX').onclick=()=>$('ap').close();$('ap').onclick=e=>{if(e.target===$('ap'))$('ap').close()};
// 文字を入れている間は下のメニューを隠す。すぐ戻すと、押そうとしたボタンに重なって押せなくなるので、少し待ってから戻す
const typing=()=>!!document.activeElement?.matches('input:not([type=file],[type=checkbox])');
document.addEventListener('focusin',()=>{if(typing())document.body.classList.add('ty')});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!typing())document.body.classList.remove('ty')},400));
// カレンダーの金額が枠より広いときは、収まるまで縮める。端末の文字の大きさに左右されないよう、文字サイズではなく倍率で合わせる
const cal=$('cal'),sq=()=>{const l=[...cal.querySelectorAll('button>b')];for(const b of l)b.style.transform='';for(const[b,k]of l.map(b=>[b,b.clientWidth/b.scrollWidth]))if(k<1){b.style.transformOrigin='0 50%';b.style.transform=`scale(${(k*.98).toFixed(3)})`}};
new MutationObserver(sq).observe(cal,{childList:true});new ResizeObserver(sq).observe(cal);document.fonts?.ready.then(sq);document.fonts?.addEventListener?.('loadingdone',sq);
A.draw();receive();sq();
}
