// 馬券のQRコード（2つで190桁）から、会場・レース・買い目・金額を読む。
// 桁の並びは strangerxxxx/horceracing_ticket_qr_reader の解析結果をもとにした。
//   MIT License, Copyright (c) 2025 stranger  https://github.com/strangerxxxx/horceracing_ticket_qr_reader
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files
//   (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge,
//   publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so,
//   subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or
//   substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
const TICKET = (() => {
  const JRA = ['', '札幌', '函館', '福島', '新潟', '東京', '中山', '中京', '京都', '阪神', '小倉'];
  const NAR = { 13: '園田', 14: '姫路', 26: '名古屋', 36: '帯広', 38: '門別', 49: '盛岡', 50: '水沢', 56: '浦和', 57: '船橋', 61: '大井', 62: '川崎', 66: '笠松', 68: '金沢', 78: '高知', 80: '佐賀' };
  const BET = ['', '単勝', '複勝', '枠連', '枠単', '馬連', '馬単', 'ワイド', '3連複', '3連単'], WAY = ['', 'BOX', 'ながし', 'フォーメーション', ''];
  const need = b => b < 3 ? 1 : b < 8 ? 2 : 3, order = b => b === 4 || b === 6 || b === 9, frame = b => b === 3 || b === 4;

  // 買い目の点数。同じ馬の重なりを除き、着順を問わない式別は並べ替えて同じものを1つに数える
  function points(b, slots, multi) {
    const out = new Set(), add = a => out.add((order(b) ? a : [...a].sort((x, y) => x - y)).join());
    const go = (i, a) => {
      if (i < slots.length) { for (const n of slots[i]) if (frame(b) || !a.includes(n)) go(i + 1, [...a, n]); return; }
      add(a);
      if (multi) for (const [x, y, z] of [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) add([a[x], a[y], a[z]]);
    };
    go(0, []);
    return out.size;
  }
  const choose = (n, k) => k === 1 ? n : k === 2 ? n * (n - 1) / 2 : n * (n - 1) * (n - 2) / 6;

  function parse(s) {
    if (!/^\d{60,}$/.test(s)) return null;
    let i = 0;
    const take = n => { if (i + n > s.length) throw 0; const v = s.slice(i, i + n); i += n; return v; }, num = n => +take(n);
    const map = () => { const a = [], t = take(18); for (let k = 0; k < 18; k++) if (t[k] === '1') a.push(k + 1); return a; };
    try {
      const fmt = num(1), code = num(2), local = take(1) === '1';
      i += 2;
      const y = num(2);
      num(2); num(local ? 4 : 2);
      const r = num(2), way = num(1);
      i = local ? 50 : 42;
      const i0 = i;
      const place = code <= 10 ? JRA[code] : NAR[code], year = local ? (y <= 18 ? 2018 + y : 1988 + y) : 2000 + y;
      if (!place || r < 1 || r > 12) return null;
      const bets = [], ty = {}, add = (b, v) => { const t = BET[b]; ty[t] = [(ty[t]?.[0] || 0) + v, 0]; };
      let total = 0;
      if (way === 0 || way === 5) {
        for (let k = 0; k < 40; k++) {
          const b = num(1);
          if (!b) break;
          const c = need(b);
          let w = (fmt + 1) >> 1;
          if (fmt === 3 && (local ? [1, 2, 3, 5] : [3, 5, 7]).includes(b)) w++;
          const width = b === 6 || c > w || way === 5 ? c : w, no = Array.from({ length: width }, () => num(2)).slice(0, c);
          let both = false;
          if (local) {
            if (b < 3 && (fmt === 1 || way === 5)) i += 2;
            else if (b === 6) both = fmt === 1 ? s[49] === '2' : num(2) === 1;
          } else if (b < 3 || b === 6) both = num(2) === 1 && b === 6;
          const yen = num(5) * 100;
          total += yen * (both ? 2 : 1);
          add(b, yen * (both ? 2 : 1));
          bets.push(BET[b] + ' ' + no.join('-') + (both ? ' ウラ' : ''));
        }
      } else if (way === 1) {
        const b = num(1), no = Array.from({ length: fmt === 1 ? 5 : fmt === 3 ? 10 : 18 }, () => num(2)).filter(Boolean), yen = num(5) * 100;
        const c = choose(no.length, need(b));
        total = yen * c * (order(b) ? need(b) === 3 ? 6 : 2 : 1);
        bets.push(BET[b] + 'BOX ' + no.join(','));
      } else if (way === 2) {
        const b = num(1), kind = num(1);
        if (b === 9) {
          const m = [map(), map(), map()], yen = num(5) * 100, multi = take(1) === '1';
          total = yen * points(9, m, multi);
          bets.push('3連単ながし ' + m.map(x => x.join(',')).join('→') + (multi ? ' マルチ' : ''));
        } else if (b === 8 || (local ? b === 3 && fmt !== 1 : b === 6)) {
          const ax = [...map(), ...map()], m = map(), yen = num(5) * 100;
          total = yen * (b === 8 ? ax.length > 1 ? m.length : choose(m.length, 2) : m.length);
          bets.push(BET[b] + 'ながし ' + ax.join(',') + '-' + m.join(','));
        } else {
          const ax = num(2), yen = num(5) * 100, m = map();
          total = yen * m.length;
          bets.push(BET[b] + 'ながし ' + ax + '-' + m.join(','));
        }
        void kind;
      } else if (way === 3) {
        const b = num(1);
        i++;
        const m = [map(), map(), map()].filter(a => a.length), yen = num(5) * 100;
        total = yen * points(b, m, false);
        bets.push(BET[b] + ' ' + m.map(x => x.join(',')).join('-'));
      } else if (way === 4) {
        const b = num(1);
        i += 3;
        const c = num(2), yen = num(5) * 100;
        total = yen * c;
        bets.push(BET[b] + ' クイックピック' + c + '点');
      } else return null;
      if (way && way !== 5) add(+s[i0], total);
      if (!(total > 0) || total > 1e8 || bets.some(b => /undefined|NaN/.test(b))) return null;
      return { kind: code <= 10 ? 'JRA（中央）' : 'NAR（地方）', place, r, year, total, bets, ty };
    } catch { return null; }
  }

  // 2つのQRは順番がわからないので、両方の並びを試す
  function join(list) {
    const a = [...new Set(list)].filter(t => /^\d{90,}$/.test(t));
    for (const x of a) for (const y of a) if (x !== y) { const t = /^[1-9]\d{2}[01]0/.test(x) && parse(x + y); if (t) return t; }
    for (const x of a) { const t = parse(x); if (t) return t; }
    return null;
  }

  const V = 'https://cdn.jsdelivr.net/npm/zxing-wasm@2.2.4/dist/';
  let lib = null;
  const load = () => lib ||= new Promise((ok, ng) => {
    const s = document.createElement('script');
    s.src = V + 'iife/reader/index.js';
    s.onload = () => { ZXingWASM.prepareZXingModule({ overrides: { locateFile: p => V + 'reader/' + p } }); ok(ZXingWASM); };
    s.onerror = () => { lib = null; ng(); };
    document.head.append(s);
  });
  async function read(file) {
    const z = await load(), r = await z.readBarcodes(file, { formats: ['QRCode'], tryHarder: true, maxNumberOfSymbols: 8 });
    const q = [...new Set(r.map(x => x.text))].filter(t => /^\d{90,}$/.test(t));
    return q.length > 2 ? { many: true } : join(q);
  }
  return { parse, join, read };
})();
if (typeof window !== 'undefined') window.TK = TICKET;
if (typeof module !== 'undefined') module.exports = TICKET;
