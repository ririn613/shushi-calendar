// スクショの文字認識。画像はこの端末の中だけで処理し、どこにも送らない。
const OCR = (() => {
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const JRA = ['中山', '阪神', '東京', '京都', '中京', '新潟', '福島', '小倉', '札幌', '函館'];
  const NAR = ['大井', '川崎', '船橋', '浦和', '門別', '帯広', '盛岡', '水沢', '金沢', '笠松', '名古屋', '園田', '姫路', '高知', '佐賀'];
  const AMT = '\\d{1,3}(?:[,.、]{1,2}\\d{3})+|\\d{3,}';
  const n = s => +s.replace(/\D/g, '');
  const has = (t, a) => a.filter(x => t.includes(x));

  // 読み取った文字から、日付・種類・金額を推測する
  function parse(raw, today, pos = [], venues = {}) {
    const text = raw.normalize('NFKC'), flat = text.replace(/\s/g, '');
    const src = pos.length ? pos : text.split('\n').map(t => ({ t, at: null }));
    const lines = src.filter(l => !/限度|可能|残高|チャージ|精算/.test(l.t.replace(/\s/g, '')));
    // 「的中」と同じ列にある金額は払戻、それ以外は買った額とみなす
    const wins = [];
    for (const l of lines) if (l.at) for (const m of l.t.matchAll(/的\s*中/g)) wins.push([l.at[m.index].x0, l.at[m.index + m[0].length - 1].x1]);
    const found = [];
    let buy = 0, back = 0;
    for (const l of lines)
      for (const m of l.t.matchAll(/(\d{1,3}(?:[,.、 ]{1,2}\d{3})+|\d+)\s*[円由田戸]/g)) {
        const v = n(m[1]);
        if (v < 100 || v > 99999999) continue;
        found.push(v);
        const before = l.t.slice(0, m.index);
        if (/各\s*$/.test(before)) continue;
        const x0 = l.at?.[m.index].x0, x1 = l.at?.[m.index + m[0].length - 1].x1;
        const won = wins.some(w => x1 > w[0] && x0 < w[1]) || /払\s*戻[^\d]*$/.test(before);
        if (won) back += v; else buy += v;
      }
    const pick = re => { const m = flat.match(re); return m ? n(m[1]) : null; };
    const tb = pick(new RegExp(`(?:総購入|総投票|購入金額合計|購入合計|合計購入|投票金額合計)\\D{0,8}(${AMT})`));
    const tk = pick(new RegExp(`(?:総払戻|払戻金額合計|払戻合計|合計払戻)\\D{0,8}(${AMT})`));
    if (tb !== null) { buy = tb; back = tk ?? 0; }

    let date = '';
    const ok = (y, m, d) => {
      const s = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, t = new Date(y, m - 1, d);
      return t.getMonth() === m - 1 && t.getDate() === d && s <= today ? s : '';
    };
    const full = flat.match(/(20\d\d)[年\/.-](\d{1,2})[月\/.-](\d{1,2})/);
    if (full) date = ok(+full[1], +full[2], +full[3]);
    if (!date) {
      const md = flat.match(/(\d{1,2})月(\d{1,2})日/) || text.match(/(?:^|\D)(\d{1,2})\/(\d{1,2})(?=\D)/);
      if (md) { const y = +today.slice(0, 4); date = ok(y, +md[1], +md[2]) || ok(y - 1, +md[1], +md[2]); }
    }

    const j = has(flat, JRA), r = has(flat, NAR);
    let kind = '';
    if (/宝くじ|ロト[67]|ミニロト|ナンバーズ/.test(flat)) kind = '宝くじ';
    else if (/オートレース|オートレーズ|AutoRace|山陽オート|川口オート|浜松オート|飯塚オート|伊勢崎オート/i.test(flat)) kind = 'オートレース';
    else if (/競輪|KEIRIN|車券/i.test(flat)) kind = '競輪';
    else if (/競艇|ボートレース|BOATRACE|テレボート|舟券/i.test(flat)) kind = '競艇';
    else if (r.length > j.length || /楽天競馬|SPAT4|オッズパーク/i.test(flat)) kind = 'NAR（地方）';
    else if (j.length) kind = 'JRA（中央）';
    const place = (kind.startsWith('NAR') ? r : kind.startsWith('JRA') ? j : has(flat, venues[kind] || []).filter(x => x.length > 1).slice(0, 1)).join('・');
    return { date, kind, buy, back, place, total: tb !== null ? [tb, tk ?? 0] : null, found: [...new Set(tb ? [tb, ...(tk ? [tk] : [])] : found)].slice(0, 16) };
  }

  const load = src => new Promise((ok, ng) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ng; document.head.append(s); });

  // 小さい画面の文字は、白黒にして大きくすると読みやすくなる
  async function prep(file) {
    const url = URL.createObjectURL(file), i = new Image();
    try { i.src = url; await i.decode(); } finally { URL.revokeObjectURL(url); }
    const W = i.naturalWidth, H = i.naturalHeight, sh = Math.min(1, Math.sqrt(12e6 / (W * H)));
    const a = document.createElement('canvas');
    a.width = W * sh; a.height = H * sh;
    const ag = a.getContext('2d', { willReadFrequently: true });
    ag.drawImage(i, 0, 0, a.width, a.height);
    const d = ag.getImageData(0, 0, a.width, a.height);
    unrule(d.data, a.width, a.height);
    ag.putImageData(d, 0, 0);
    const k = a.width < 1300 ? Math.min(2, Math.sqrt(12e6 / (a.width * a.height))) : 1;
    if (k <= 1) return a;
    const c = document.createElement('canvas');
    c.width = a.width * k; c.height = a.height * k;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, c.width, c.height);
    return c;
  }

  // 表の罫線があると数字を読み落とすので、長くまっすぐな線を周りの色で消す
  function unrule(p, W, H) {
    const g = new Uint8Array(W * H), min = 60;
    for (let i = 0; i < g.length; i++) g[i] = p[i * 4] * .299 + p[i * 4 + 1] * .587 + p[i * 4 + 2] * .114;
    const out = g.slice();
    for (const [N, L, a, b] of [[H, W, W, 1], [W, H, 1, W]])
      for (let y = 1; y < N - 1; y++)
        for (let x = 0, run = 0; x <= L; x++) {
          const i = y * a + x * b;
          if (x < L && Math.abs(g[i] - g[i - a]) > 12 && Math.abs(g[i] - g[i + a]) > 12) { run++; continue; }
          if (run > min) for (let k = x - run; k < x; k++) out[y * a + k * b] = g[(y - 1) * a + k * b];
          run = 0;
        }
    for (let i = 0; i < g.length; i++) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = out[i];
  }

  // 「収支」画面の一覧（日付・買い目・金額の2段組み）を1行ずつ読む。会場と件番号は小さいので、その欄だけ切り出して読み直す
  async function rows(w, c, ls) {
    const out = [], num = m => m ? n(m[1]) : NaN;
    const k = document.createElement('canvas'), g = k.getContext('2d');
    const cell = async (x, y, W, H, white) => {
      k.width = W + 40; k.height = H + 40; g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.drawImage(c, x, y, W, H, 20, 20, W, H);
      await w.setParameters({ tessedit_char_whitelist: white });
      return (await w.recognize(k)).data.text.normalize('NFKC').replace(/\s/g, '');
    };
    await w.setParameters({ tessedit_pageseg_mode: '7' });
    try {
      for (let i = 0; i < ls.length - 1; i++) {
        const m = /\d{1,2}\/\d{1,3}\(\s*[日月火水木金土]\s*\)/.exec(ls[i].t);
        if (!m || !/円/.test(ls[i].t)) continue;
        const b = ls[i].at.slice(m.index, m.index + m[0].length), x0 = b[0].x0, W = b.at(-1).x1 - x0, y0 = Math.min(...b.map(q => q.y0)), y1 = Math.max(...b.map(q => q.y1)), H = y1 - y0;
        if (y1 + H > c.height) continue;
        const A = ls[i].t.slice(m.index + m[0].length), B = ls[i + 1].t;
        const type = (/単勝|複勝|枠連|馬連|ワイド|馬単|[3三]連複|[3三]連単/.exec(A.replace(/\s/g, '')) || [''])[0];
        const pay = num(/(\d[\d,.]*)\s*円\s*$/.exec(B)), one = num(/(?:複|単|連|ド|勝)[^\d]*(\d[\d,.]*)\s*円/.exec(A)), many = /[x×]\s*(\d+)\s*件/.exec(B);
        const v = /^(..)(\d{1,2})R/.exec(await cell(x0 - 4, y1 + H * .05, W * 1.02, H * .85, [...new Set(JRA.join(''))].join('') + 'R0123456789'));
        const no = +(await cell(x0 - W * .78, y1 - H * .55, W * .6, H * 1.1, '0123456789'));
        out.push({ y: y0, no, type, buy: one * (many ? +many[1] : 1), unit: one, back: pay, place: v && JRA.includes(v[1]) ? v[1] : '', r: v ? +v[2] : 0 });
      }
    } finally { await w.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '' }); }
    if (out.length < 2) return [];
    // 件番号は1つずつ増えるので、並びの位置と多数決でそろえる
    const gap = out.slice(1).map((r, i) => r.y - out[i].y).sort((a, b) => a - b)[(out.length - 1) >> 1], cnt = {};
    out.forEach(r => { r.i = Math.round((r.y - out[0].y) / gap); if (r.no) cnt[r.no - r.i] = (cnt[r.no - r.i] || 0) + 1; });
    const [off, votes] = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0] || [0, 0];
    if (votes < out.length / 2) return [];
    return out.map(({ y, i, ...r }) => ({ ...r, no: i + +off }));
  }

  // 何枚かに分かれた一覧をつなぐ。1件目から抜けがなく、総額とぴったり合ったときだけ使う
  function merge(list) {
    const m = new Map, T = list[0].total;
    for (const r of list.flatMap(x => x.rows)) if (r.place && r.r && Number.isFinite(r.buy + r.back) && !m.has(r.no)) m.set(r.no, r);
    const a = [...m.values()].sort((x, y) => x.no - y.no), s = k => a.reduce((t, r) => t + r[k], 0);
    return { rows: a, full: !!T && a.length > 0 && a.every((r, i) => r.no === i + 1) && s('buy') === T[0] && s('back') === T[1] };
  }

  let worker = null, progress = () => {};
  async function read(file, today, onProgress, venues) {
    progress = onProgress;
    if (!worker) {
      worker = (async () => {
        if (!window.Tesseract) await load(CDN + 'tesseract.js@7.0.0/dist/tesseract.min.js');
        const w = await Tesseract.createWorker('jpn', 1, {
          workerPath: CDN + 'tesseract.js@7.0.0/dist/worker.min.js',
          corePath: CDN + 'tesseract.js-core@7.0.0',
          langPath: CDN + '@tesseract.js-data/jpn@1.0.0/4.0.0_best_int',
          logger: m => progress(m)
        });
        await w.setParameters({ tessedit_pageseg_mode: '6' });
        return w;
      })();
      worker.catch(() => { worker = null; });
    }
    const w = await worker, c = await prep(file), r = await w.recognize(c, {}, { text: true, blocks: true });
    const ls = (r.data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines)).map(l => {
      let t = ''; const at = [];
      for (const q of l.words) for (const ch of q.text.normalize('NFKC') + ' ') { t += ch; for (let i = 0; i < ch.length; i++) at.push(q.bbox); }
      return { t, at };
    });
    const res = parse(r.data.text, today, ls, venues);
    res.text = r.data.text;
    try { res.rows = res.total && res.kind.startsWith('JRA') ? await rows(w, c, ls) : []; } catch { res.rows = []; }
    return res;
  }
  return { read, parse, merge };
})();
if (typeof module !== 'undefined') module.exports = OCR;
