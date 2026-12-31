// 読み取った明細を、重賞は1レースずつ、ほかは会場ごとの記録に分ける
{
const A=window.app;
const okN=v=>Number.isSafeInteger(v)&&v>=0&&v<1e9;
// 日程の表にない重賞は、名前の後ろに格付けを書いておく
const title=r=>{const n=String(r?.name||'').trim().slice(0,40),g=/^(J・G|Jpn|G)[1-3]$|^(SG|GP)$/.exec(String(r?.grade||''))?.[0];return window.race?.fin(n)?'高知ファイナル':n&&g&&!window.race?.find(n)?`${n}（${g}）`:n};
const split=A.split=o=>{
 const FIN='高知ファイナル',kind=o?.kind===FIN?A.KINDS[1]:A.KINDS.includes(o?.kind)?o.kind:'その他',PL=A.PL[kind]||[],T=okN(o?.buy)?{b:o.buy,k:okN(o.back)?o.back:0}:null,no=new Set;
 const rs=(Array.isArray(o?.races)?o.races:[]).map(r=>{let b=0,k=0,h=0,ty={};
  for(const x of Array.isArray(r?.bets)?r.bets:[]){const[n,u,v,w,q]=Array.isArray(x)?x:[];if(!okN(u)||!okN(v)||n>0&&no.has(n))continue;if(n>0)no.add(n);b+=u;k+=v;const t=window.stats?.norm(w);if(!t)ty=null;else if(ty)ty[t]=[(ty[t]?.[0]||0)+u,(ty[t]?.[1]||0)+v];if(u)h=Math.max(h,v/(okN(q)&&q>=100&&q<u&&t&&!/複勝|ワイド|拡連複/.test(t)?q:u)*100)}
  return{place:PL.includes(r?.place)?r.place:'',no:r?.r>0?r.r+'R':'',name:PL.length?title(r)||(kind===A.KINDS[1]&&r?.place==='高知'&&r.r===12?'高知ファイナル':''):'',hit:String(r?.hit||'').slice(0,60),best:k?Math.min(1e8,Math.round(Math.max(h,+r?.best||0))):0,cut:!!r?.cut,b,k,ty}}).filter(r=>r.b||r.k);
 const sum=l=>({b:l.reduce((a,r)=>a+r.b,0),k:l.reduce((a,r)=>a+r.k,0)}),S=sum(rs);
 // 買い方がわからない行が1つでもあれば、内訳は付けない
 const types=l=>{const m={};for(const r of l){if(!r.ty)return{};for(const[t,[a,z]]of Object.entries(r.ty))m[t]=[(m[t]?.[0]||0)+a,(m[t]?.[1]||0)+z]}return m};
 // レースごとの金額 {レース番号:[使った額,戻った額]}。会場が混ざるときや番号がわからないときは付けない
 const races=l=>{const m={};if(new Set(l.map(r=>r.place)).size>1)return m;for(const r of l){const n=parseInt(r.no);if(!n)return{};m[n]=[(m[n]?.[0]||0)+r.b,(m[n]?.[1]||0)+r.k]}return m};
 const names=[...new Set([...(Array.isArray(o?.places)?o.places:[]),...rs.map(r=>r.place)])].filter(p=>PL.includes(p));
 const hits=l=>l.filter(r=>r.hit).map(r=>`${r.no} ${r.hit} 的中`.trim()).join('、');
 // 高知の一番あとのレース。12Rなら必ず最終なので自動でファイナルにし、それより前なら確認画面のボタンで選んでもらう
 const last=l=>l.filter(r=>r.no&&!r.cut&&!r.name).sort((a,b)=>parseInt(b.no)-parseInt(a.no))[0];
 const fin=(l,place,x)=>{const t=kind===A.KINDS[1]&&place==='高知'&&!x.grade&&!x.warn&&!rs.some(r=>r.name==='高知ファイナル')&&last(l),g=t&&l.filter(r=>r.no===t.no);return t?{no:t.no,ty:types(g),rs:races(g),rt:types(l.filter(r=>r.no!==t.no)),rr:races(l.filter(r=>r.no!==t.no)),...sum(g),best:Math.max(...g.map(r=>r.best)),hit:g.map(r=>r.hit).filter(Boolean).join('、'),memo:hits(l.filter(r=>r.no!==t.no)),rest:Math.max(0,...l.filter(r=>r.no!==t.no).map(r=>r.best))}:undefined};
 const rec=(l,place,v,x={})=>({fin:fin(l,place,x),kind,place,buy:v.b,back:v.k,best:Math.max(0,...l.map(r=>r.best)),memo:hits(l).slice(0,200),ty:types(l),rs:races(l),grade:false,...x});
 const race=l=>rec(l,l[0].place,sum(l),{grade:l[0].name!==FIN,...(l[0].name===FIN?{kind:FIN,place:'高知'}:{}),memo:[l[0].name!==FIN&&l[0].name,l[0].place+l[0].no,...l.filter(r=>r.hit).map(r=>r.hit+' 的中')].filter(Boolean).join(' ').slice(0,200)});
 const by=(l,f)=>[...l.reduce((m,r)=>m.set(f(r),[...(m.get(f(r))||[]),r]),new Map).values()];
 const one=(v,warn)=>[rec(rs,names.join('・'),v,{warn})].filter(r=>r.buy||r.back);
 if(!rs.length)return T?one(T,''):[];
 const full=!T||S.b===T.b&&S.k===T.k;
 if(full){const G=rs.filter(r=>r.name),R=rs.filter(r=>!r.name);
  const out=[...by(R,r=>r.place).map(l=>rec(l,l[0].place,sum(l))),...by(G,r=>r.place+r.no+r.name).map(race)];
  if(!T&&rs.some(r=>r.cut))out[0].warn='写っていない行がありそうです。続きのスクショも一緒に選ぶと正確になります。';
  return out.map(r=>({...r,paper:!!o?.paper,wait:!!o?.paper&&!r.back}))}
 if(S.b>T.b||S.k>T.k)return one(T,'明細と総額が合わなかったので、総額だけを読み取りました。');
 // 一覧の一部しか写っていない。全部写っている重賞だけ分けて、残りは総額から引く
 const G=rs.filter(r=>r.name&&!r.cut),g=sum(G),rest=rs.filter(r=>!G.includes(r));
 return[rec(rest,names.join('・'),{b:T.b-g.b,k:T.k-g.k},{warn:names.length>1?'一覧の一部が写っていないので、会場ごとには分けていません。続きのスクショも一緒に選ぶと分かれます。':''}),...by(G,r=>r.place+r.no+r.name).map(race)].filter(r=>r.buy||r.back);
};
}
