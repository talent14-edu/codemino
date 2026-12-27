/* Codemino oyun motoru: ana sayfa ve patika aynı motoru kullanır.
   Yönler: 0 = sağ alt, 1 = sol alt, 2 = sol üst, 3 = sağ üst. Sağa dön = +1.
   Harita: S başlangıç, G hedef, # engel, o yumak, . zemin, boşluk = zemin yok.
   CodeCizz adımlarında harita yoktur; hedef desen çözümün çizdiği çizgilerdir. */
(function (kok) {
  'use strict';
  const I = () => ({ t: 'ileri' }), SAG = () => ({ t: 'sag' }), SOL = () => ({ t: 'sol' });
  const T = (n, ...b) => ({ t: 'tekrar', n, b }), E = (...b) => ({ t: 'eger', b }), D = (b, d) => ({ t: 'degil', b, d });

  const DUNYA = {
    uzay:    { ad: 'Uzay Macerası',    konu: 'Hareketler',        renk: '#C8431B', koyu: '#4A1226', zemin: '#E98A4F', zemin2: '#DD7638', kenar: '#A84A1C' },
    galaksi: { ad: 'Galaksi Macerası', konu: 'Döngüler',          renk: '#6B4BC4', koyu: '#24134F', zemin: '#B9ABDD', zemin2: '#A796D3', kenar: '#6D5BA3' },
    kutup:   { ad: 'Kutup Macerası',   konu: 'İç içe döngüler',   renk: '#0F7C94', koyu: '#083B4C', zemin: '#E4F2F8', zemin2: '#CBE4EF', kenar: '#7FAFC4' },
    ciftlik: { ad: 'Çiftlik Macerası', konu: 'Koşullu ifadeler',  renk: '#2F8A3A', koyu: '#123F22', zemin: '#8CC859', zemin2: '#79B948', kenar: '#4C8530' },
    ali:     { ad: 'CodeAli',          konu: 'Temeller',          renk: '#5B6B1F', koyu: '#2A330C', zemin: '#C9B878', zemin2: '#BBA864', kenar: '#7F6F38' },
    boo:     { ad: 'CodeBoo',          konu: 'Değişken ve dizi',  renk: '#A3121C', koyu: '#4A0A1C', zemin: '#F0B7A4', zemin2: '#E6A28D', kenar: '#A85A4C' },
    cizz:    { ad: 'CodeCizz',         konu: 'Kodla çizim',       renk: '#6E1E86', koyu: '#33093F', zemin: '#FFF8EC', zemin2: '#F4E9D6', kenar: '#C9B48E' }
  };
  const RENKLER = { kirmizi: ['kırmızı', '#D3121A', '#ff8a8a'], mavi: ['mavi', '#1C74DB', '#a9cdff'], yesil: ['yeşil', '#23883B', '#9fdcae'], mor: ['mor', '#7B3FC4', '#d2b3f5'] };

  const ADIM = [
    { d: 'uzay', ad: 'İlk adımlar', konu: 'Hareketler', gorev: 'Codemino’yu hedefe ulaştır. Her “ilerle” bir kare yürütür.', blok: ['ileri'], enaz: 3, yon: 0,
      harita: ['#...#', 'S..G.', '..#..', '.#...'], cozum: [I(), I(), I()] },
    { d: 'uzay', ad: 'Köşeyi dön', konu: 'Hareketler', gorev: 'Kaya yolu kapatmış. Önce yürü, sonra sağa dön.', blok: ['ileri', 'sag', 'sol'], enaz: 5, yon: 0,
      harita: ['S..#.', '##..#', '..G..', '.#..#'], cozum: [I(), I(), SAG(), I(), I()] },
    { d: 'uzay', ad: 'Kayaların arası', konu: 'Hareketler', gorev: 'İki dönüş gerekiyor. Codemino’nun baktığı yöne dikkat et.', blok: ['ileri', 'sag', 'sol'], enaz: 7, yon: 0,
      harita: ['S.#..', '#.#.#', '#..G.', '.##..'], cozum: [I(), SAG(), I(), I(), SOL(), I(), I()] },
    { d: 'galaksi', ad: 'Aynı şeyi beş kez', konu: 'Döngü', gorev: 'Beş kez “ilerle” yazma. “Tekrar” içine bir tane koy.', blok: ['ileri', 'sag', 'sol', 'tekrar'], enaz: 2, yon: 0,
      harita: ['.#..#.', 'S....G', '..#...'], cozum: [T(5, I())] },
    { d: 'galaksi', ad: 'Merdiven', konu: 'Döngü', gorev: 'Merdivenin her basamağı aynı. Bir basamağı yaz, tekrarla.', blok: ['ileri', 'sag', 'sol', 'tekrar'], enaz: 5, yon: 0,
      harita: ['S.#.', '#..#', '.#..', '#.#G'], cozum: [T(3, I(), SAG(), I(), SOL())] },
    { d: 'galaksi', ad: 'Krater turu', konu: 'Döngü', gorev: 'Kraterin çevresini dolaş. Her kenar üç adım.', blok: ['ileri', 'sag', 'sol', 'tekrar'], enaz: 5, yon: 0,
      harita: ['S...', '###.', '###.', 'G...'], cozum: [T(3, I(), I(), I(), SAG())] },
    { d: 'kutup', ad: 'Buzun çevresi', konu: 'İç içe döngü', gorev: 'Döngünün içine bir döngü daha koy: kenar içeride, tur dışarıda.', blok: ['ileri', 'sag', 'sol', 'tekrar'], enaz: 4, yon: 0,
      harita: ['S....', '####.', '####.', '####.', 'G....'], cozum: [T(3, T(4, I()), SAG())] },
    { d: 'kutup', ad: 'Uzun basamaklar', konu: 'İç içe döngü', gorev: 'Her basamak üç ileri, iki yana. İki küçük döngü işini görür.', blok: ['ileri', 'sag', 'sol', 'tekrar'], enaz: 7, yon: 0,
      harita: ['S...#..', '.##.#.#', '#.#....', '..#.##.', '.#..#.G'], cozum: [T(2, T(3, I()), SAG(), T(2, I()), SOL())] },
    { d: 'kutup', ad: 'Hatayı bul', konu: 'Hata ayıklama', gorev: 'Kod hazır ama yanlış çalışıyor. Çalıştır, izle, düzelt.', blok: ['ileri', 'sag', 'sol', 'tekrar'], enaz: 6, yon: 0,
      harita: ['S..#.', '##...', '.##.G', '#..#.'], hazir: [T(2, I(), I(), SOL(), I(), SAG())], cozum: [T(2, I(), I(), SAG(), I(), SOL())] },
    { d: 'ciftlik', ad: 'Önün kapalıysa', konu: 'Koşullu ifade: if', gorev: 'Codemino karar versin: önü kapalıysa sağa dönsün, sonra ilerlesin.', blok: ['ileri', 'sag', 'sol', 'tekrar', 'eger'], enaz: 4, yon: 0,
      harita: ['S....', '.##..', '#..#.', '.#.#.', '..#.G'], cozum: [T(8, E(SAG()), I())] },
    { d: 'ciftlik', ad: 'Ya da yürü', konu: 'Koşullu ifade: if else', gorev: 'Önü kapalıysa dön, değilse yürü. Tek kural bütün tarlayı dolaştırır.', blok: ['ileri', 'sag', 'sol', 'tekrar', 'degil'], enaz: 4, yon: 0,
      harita: ['S....', '####.', 'G.##.', '.###.', '.....'], cozum: [T(17, D([SAG()], [I()]))] },
    { d: 'ciftlik', ad: 'Ters köşe', konu: 'Hata ayıklama', gorev: 'Bu kez yol sola kıvrılıyor. Kodda tek bir blok yanlış.', blok: ['ileri', 'sag', 'sol', 'tekrar', 'degil'], enaz: 4, yon: 1,
      harita: ['S.#..', '.#.G.', '.##..', '.#.#.', '.....'], hazir: [T(20, D([SAG()], [I()]))], cozum: [T(20, D([SOL()], [I()]))] }
  ];

  const BLOK = {
    ileri:  { ad: 'ilerle', py: 'ilerle()', js: 'ilerle();' },
    sag:    { ad: 'sağa dön', py: 'saga_don()', js: 'sagaDon();' },
    sol:    { ad: 'sola dön', py: 'sola_don()', js: 'solaDon();' },
    tekrar: { ad: 'tekrar', kap: 1 },
    eger:   { ad: 'eğer önü kapalıysa', kap: 1 },
    degil:  { ad: 'eğer / değilse', kap: 1 },
    surece: { ad: 'hedefe varana kadar', kap: 1 },
    topla:  { ad: 'yumağı al', py: 'yumagi_al()', js: 'yumagiAl();' },
    ata:    { ad: 'adım = sayı', yaz: ['adım =', 'n'], ilk: { n: 1 } },
    artir:  { ad: 'adım’ı artır', yaz: ['adım’ı', 'n', 'artır'], ilk: { n: 1 } },
    tekrarv: { ad: 'adım kez tekrar', kap: 1 },
    dizi:   { ad: 'liste', yaz: ['liste =', 'l'] },
    her:    { ad: 'listedeki her adım için', kap: 1 },
    ciz:    { ad: 'çiz', yaz: ['çiz', 'n'], ilk: { n: 1 } },
    cizv:   { ad: 'adım kadar çiz', py: 'ciz(adim)', js: 'ciz(adim);' },
    saga:   { ad: 'sağa dön', yaz: ['sağa', 'a', 'dön'], ilk: { a: 90 } },
    sola:   { ad: 'sola dön', yaz: ['sola', 'a', 'dön'], ilk: { a: 90 } },
    kalk:   { ad: 'kalemi kaldır', py: 'kalemi_kaldir()', js: 'kalemiKaldir();' },
    in:     { ad: 'kalemi indir', py: 'kalemi_indir()', js: 'kalemiIndir();' },
    renk:   { ad: 'ip rengi', yaz: ['ip rengi', 'r'], ilk: { r: 'kirmizi' } }
  };
  const ara = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => i + a), ACI = [30, 36, 45, 60, 72, 90, 108, 120, 135, 144, 180];
  const secenek = (t, p) => p === 'a' ? ACI.map(a => [a, a + '°']) : p === 'r' ? Object.keys(RENKLER).map(r => [r, RENKLER[r][0]]) : ara(1, t === 'tekrar' ? 20 : t === 'artir' ? 3 : 10).map(n => [n, n]);
  /* bloğun üstündeki yazı; sec verilirse sayılar seçilebilir kutu olur */
  const yazi = (n, sec) => { const k = (p, v) => { const l = secenek(n.t, p[0] === 'l' ? 'n' : p); return sec ? `<select data-id="${n.id}" data-p="${p}" aria-label="${BLOK[n.t].ad}">${l.map(([d, y]) => `<option value="${d}"${d === v ? ' selected' : ''}>${y}</option>`).join('')}</select>` : `<b>${(l.find(x => x[0] === v) || [0, v])[1]}</b>`; };
    if (n.t === 'tekrar') return k('n', n.n) + ' kez tekrar'; if (n.t === 'eger' || n.t === 'degil') return 'eğer önü kapalıysa'; const y = BLOK[n.t].yaz; if (!y) return BLOK[n.t].ad;
    return y.map(p => p === 'l' ? n.l.map((v, i) => k('l' + i, v)).join(' ') : p.length === 1 ? k(p, n[p]) : p).join(' '); };
  const IKON = {
    ileri: '<path d="M4 12h14M13 6l6 6-6 6"/>', sag: '<path d="M6 19v-6a6 6 0 0 1 6-6h7M15 3l4 4-4 4"/>', sol: '<path d="M18 19v-6a6 6 0 0 0-6-6H5M9 3 5 7l4 4"/>',
    tekrar: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>', eger: '<path d="M12 3v7M12 10 5 20M12 10l7 10"/>', degil: '<path d="M12 3v7M12 10 5 20M12 10l7 10"/>',
    surece: '<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>', topla: '<circle cx="12" cy="13" r="7"/><path d="M7 9c4 1 8 5 9 9M12 6V2"/>', ata: '<path d="M4 9h16v11H4zM8 9V5h8v4M9 14h6"/>', artir: '<path d="M12 5v14M5 12h14"/>', dizi: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    ciz: '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>', kalk: '<path d="M12 20V6M6 11l6-6 6 6M4 21h16"/>', in: '<path d="M12 3v13M6 11l6 6 6-6M4 21h16"/>', renk: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'
  };
  IKON.tekrarv = IKON.tekrar; IKON.her = IKON.dizi; IKON.cizv = IKON.ciz; IKON.saga = IKON.sag; IKON.sola = IKON.sol;
  const ikon = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[t]}</svg>`;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  const kopya = p => JSON.parse(JSON.stringify(p));
  const say = p => p.reduce((a, k) => a + 1 + (k.b ? say(k.b) : 0) + (k.d ? say(k.d) : 0), 0);

  function oku(adim) {
    if (adim.d === 'cizz') {
      const h = { bas: { x: 0, y: 0, yon: 0 }, kare: {}, ciz: null }, c = []; for (const a of yurut(adim.cozum, h)) if (a.tip === 'ciz' && a.kalem) c.push({ x0: a.x0, y0: a.y0, x: a.x, y: a.y, renk: a.renk });
      h.ciz = c; const X = c.flatMap(k => [k.x0, k.x]), Y = c.flatMap(k => [k.y0, k.y]); h.kutu = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; return h;
    }
    const kare = {}; let bas, hedef;
    adim.harita.forEach((s, y) => [...s].forEach((c, x) => {
      if (c === ' ') return; kare[x + ',' + y] = c;
      if (c === 'S') bas = { x, y, yon: adim.yon }; if (c === 'G') hedef = { x, y };
    }));
    return { kare, bas, hedef, en: Math.max(...adim.harita.map(s => s.length)), boy: adim.harita.length, yumak: adim.harita.join('').split('o').length - 1 };
  }
  /* Kodu adım adım yürütür; her olay {tip, dugum, x, y, yon, adim, sira}. h.ciz varsa CodeCizz çizimidir. */
  function* yurut(program, h) {
    const m = { ...h.bas, adim: 0, sira: -1, kalem: true, renk: 'kirmizi' }, alinan = new Set(), iz = []; let sinir = 0, liste = [];
    const kapali = () => { const k = h.kare[(m.x + DX[m.yon]) + ',' + (m.y + DY[m.yon])]; return !k || k === '#'; };
    const olay = (tip, n) => ({ tip, dugum: n, ...m, liste });
    function* ciz(n, boy) {
      const e = { x0: m.x, y0: m.y }, a = m.yon * Math.PI / 180; m.x += Math.cos(a) * boy; m.y += Math.sin(a) * boy;
      const c = { ...e, x: m.x, y: m.y, renk: m.renk }; if (m.kalem) iz.push(c); yield { ...olay('ciz', n), ...e };
    }
    function* blok(l) {
      for (const n of l) {
        if (++sinir > 600) { yield olay('sonsuz', n); return 'dur'; }
        if (n.t === 'ileri') {
          if (kapali()) { yield olay('carp', n); return 'dur'; }
          m.x += DX[m.yon]; m.y += DY[m.yon]; yield olay('yuru', n);
          if (m.x === h.hedef.x && m.y === h.hedef.y) { yield olay(alinan.size < h.yumak ? 'eksik' : 'hedef', n); return 'dur'; }
        } else if (n.t === 'sag' || n.t === 'sol') { m.yon = (m.yon + (n.t === 'sag' ? 1 : 3)) % 4; yield olay('don', n); }
        else if (n.t === 'topla') { const k = m.x + ',' + m.y; if (h.kare[k] !== 'o' || alinan.has(k)) { yield olay('yumakyok', n); return 'dur'; } alinan.add(k); yield { ...olay('topla', n), k }; }
        else if (n.t === 'ciz') yield* ciz(n, n.n); else if (n.t === 'cizv') yield* ciz(n, m.adim);
        else if (n.t === 'saga' || n.t === 'sola') { m.yon += n.t === 'saga' ? n.a : -n.a; yield olay('don', n); }
        else if (n.t === 'kalk' || n.t === 'in') { m.kalem = n.t === 'in'; yield olay('kalem', n); }
        else if (n.t === 'renk') { m.renk = n.r; yield olay('kalem', n); }
        else if (n.t === 'ata') { m.adim = n.n; yield olay('deger', n); }
        else if (n.t === 'artir') { m.adim += n.n; yield olay('deger', n); }
        else if (n.t === 'dizi') { liste = n.l; m.sira = -1; yield olay('deger', n); }
        else if (n.t === 'tekrar' || n.t === 'tekrarv') { for (let i = 0, k = n.t === 'tekrar' ? n.n : m.adim; i < k; i++) if ((yield* blok(n.b)) === 'dur') return 'dur'; }
        else if (n.t === 'her') { for (let i = 0; i < liste.length; i++) { m.adim = liste[i]; m.sira = i; yield olay('deger', n); if ((yield* blok(n.b)) === 'dur') return 'dur'; } }
        else if (n.t === 'surece') { /* aynı duruma ikinci kez gelen döngü hiç bitmez */
          const g = new Set(); for (;;) { const i = [m.x, m.y, m.yon, m.adim, alinan.size].join(); if (g.has(i)) { yield olay('sonsuz', n); return 'dur'; } g.add(i); if ((yield* blok(n.b)) === 'dur') return 'dur'; }
        } else { const k = kapali(); yield { ...olay('bak', n), kapali: k }; if ((yield* blok(k ? n.b : (n.d || []))) === 'dur') return 'dur'; }
      }
    }
    const s = yield* blok(program);
    if (h.ciz && s !== 'dur' && iz.length) yield { tip: ayniDesen(iz, h.ciz) ? 'hedef' : 'desen', ...m };
  }
  /* İki çizgi kümesi aynı deseni mi örtüyor: sıra ve parça sayısı önemsiz, renk önemli */
  function ayniDesen(a, b) {
    const yakin = (x, y, r, l) => l.some(c => { if (c.renk !== r) return false; const dx = c.x - c.x0, dy = c.y - c.y0, t = Math.max(0, Math.min(1, ((x - c.x0) * dx + (y - c.y0) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - c.x0 - t * dx, y - c.y0 - t * dy) < .06; });
    const ort = (p, q) => p.every(c => { const n = Math.ceil(Math.hypot(c.x - c.x0, c.y - c.y0) * 4); for (let i = 0; i <= n; i++) if (!yakin(c.x0 + (c.x - c.x0) * i / n, c.y0 + (c.y - c.y0) * i / n, c.renk, q)) return false; return true; });
    return ort(a, b) && ort(b, a);
  }
  function sonuc(program, adim) { let s = { tip: 'bos' }; for (const a of yurut(program, oku(adim))) s = a; return s.tip; }

  function kod(program, dil) {
    const c = [], py = dil === 'py';
    const git = (l, g) => {
      const b = '    '.repeat(g);
      if (!l.length && py) c.push({ s: b + 'pass' });
      l.forEach(n => {
        if (n.t === 'tekrar' || n.t === 'tekrarv') { const son = n.t === 'tekrar' ? n.n : 'adim', v = 'ijkmn'[g] || 'n'; c.push({ s: b + (py ? `for ${v} in range(${son}):` : `for (let ${v} = 0; ${v} < ${son}; ${v}++) {`), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (n.t === 'surece') { c.push({ s: b + (py ? 'while not hedefte():' : 'while (!hedefte()) {'), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (n.t === 'her') { c.push({ s: b + (py ? 'for adim in liste:' : 'for (adim of liste) {'), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (BLOK[n.t].yaz) c.push({ s: b + ({ ata: py ? `adim = ${n.n}` : `adim = ${n.n};`, artir: py ? `adim += ${n.n}` : `adim += ${n.n};`, dizi: `liste = [${(n.l || []).join(', ')}]` + (py ? '' : ';'), ciz: `ciz(${n.n})` + (py ? '' : ';'), saga: (py ? 'saga_don' : 'sagaDon') + `(${n.a})` + (py ? '' : ';'), sola: (py ? 'sola_don' : 'solaDon') + `(${n.a})` + (py ? '' : ';'), renk: (py ? 'ip_rengi' : 'ipRengi') + `("${(RENKLER[n.r] || [''])[0]}")` + (py ? '' : ';') })[n.t], n });
        else if (n.b) { c.push({ s: b + (py ? 'if onu_kapali():' : 'if (onuKapali()) {'), n }); git(n.b, g + 1); if (n.d) { c.push({ s: b + (py ? 'else:' : '} else {') }); git(n.d, g + 1); } if (!py) c.push({ s: b + '}' }); }
        else c.push({ s: b + BLOK[n.t][py ? 'py' : 'js'], n });
      });
    };
    if (!py) { const u = new Set(); (function g(l) { l.forEach(n => { u.add(n.t); if (n.b) g(n.b); if (n.d) g(n.d); }); })(program); if (['ata', 'her', 'tekrarv', 'cizv', 'artir'].some(t => u.has(t))) c.push({ s: 'let adim = 0;' }); if (u.has('dizi') || u.has('her')) c.push({ s: 'let liste = [];' }); }
    if (program.length) git(program, 0);
    return c;
  }

  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const NS = 'http://www.w3.org/2000/svg';
  const KW = 60, KH = 31;

  class Oyun {
    /* kutu: kapsayıcı; ayar: {yol, bitti(adimNo, yildiz), degisti(program), dil} */
    constructor(kutu, ayar) {
      this.k = kutu; this.a = Object.assign({ yol: '' }, ayar); this.calisiyor = false; this.no = 0;
      this.az = kok.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      kutu.classList.add('oyun');
      kutu.innerHTML = `<div class="tahta"><svg role="img"></svg><p class="degisken" hidden></p><p class="mesaj" role="status"></p></div>
        <div class="masa"><p class="gorev"></p><div class="dagarcik" role="group" aria-label="Kod blokları"></div>
        <div class="program" aria-label="Senin kodun"></div>
        <div class="alt"><button type="button" class="cal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span>Çalıştır</span></button><button type="button" class="temizle">Baştan</button><span class="sayac"></span></div></div>`;
      const q = s => kutu.querySelector(s);
      this.svg = q('svg'); this.mesaj = q('.mesaj'); this.deg = q('.degisken'); this.gorev = q('.gorev'); this.dag = q('.dagarcik'); this.prog = q('.program'); this.cal = q('.cal'); this.sayac = q('.sayac');
      this.cal.onclick = () => this.calistir();
      q('.temizle').onclick = () => this.yukle(this.no);
      this.dag.onclick = e => { const b = e.target.closest('[data-t]'); if (b) this.ekle(b.dataset.t); };
      this.prog.onclick = e => this.tikla(e);
      this.prog.onchange = e => { const s = e.target.closest('select'); if (s) { const n = this.bul(s.dataset.id), p = s.dataset.p; if (p[0] === 'l') n.l[+p.slice(1)] = +s.value; else n[p] = p === 'r' ? s.value : +s.value; this.yenile(); } };
    }
    yukle(no) {
      this.tur = (this.tur || 0) + 1; this.calisiyor = false; this.no = no; this.adim = ADIM[no]; this.h = oku(this.adim); this.d = DUNYA[this.adim.d];
      this.program = kopya(this.adim.hazir || []); this.hedefKap = null; this.deger();
      this.k.dataset.dunya = this.adim.d; this.gorev.textContent = this.adim.gorev;
      this.dag.innerHTML = this.adim.blok.map(t => `<button type="button" class="b b-${t}" data-t="${t}">${ikon(t)}<span>${BLOK[t].ad}</span></button>`).join('');
      this.ciz(); this.koy(this.h.bas); this.soyle(''); this.yenile();
    }
    soyle(m, tur) { this.mesaj.textContent = m; this.mesaj.dataset.tur = tur || ''; }
    gez(l, f, ust) { for (const n of l) { f(n, l, ust); if (n.b) this.gez(n.b, f, n); if (n.d) this.gez(n.d, f, n); } }
    bul(id) { let r; this.gez(this.program, n => { if (n.id === +id) r = n; }); return r; }
    ekle(t) {
      if (this.calisiyor) return;
      if (say(this.program) >= 20) return this.soyle('Kod çok uzadı. Tekrar eden kısmı döngüye al.', 'uyari');
      const n = { t, ...(BLOK[t].ilk || {}) }; if (t === 'tekrar') n.n = 3; if (BLOK[t].kap) n.b = []; if (t === 'degil') n.d = [];
      if (t === 'dizi') { let u = 3; this.gez(this.adim.cozum, c => { if (c.t === 'dizi') u = c.l.length; }); n.l = Array(u).fill(1); }
      this.kap().push(n); this.soyle(''); this.yenile(); if (n.b) { this.hedefKap = n.id + ':b'; this.yenile(); }
      this.prog.scrollTop = 1e4;
    }
    kap() { if (this.hedefKap) { const [i, k] = this.hedefKap.split(':'), n = this.bul(i); if (n) return n[k]; this.hedefKap = null; } return this.program; }
    tikla(e) {
      if (this.calisiyor) return;
      const s = e.target.closest('.sil'); if (s) { this.gez(this.program, (n, l) => { if (n.id === +s.dataset.id) setTimeout(() => { l.splice(l.indexOf(n), 1); this.soyle(''); this.yenile(); }); }); return; }
      const y = e.target.closest('.yuva'); if (y) { this.hedefKap = y.dataset.k || null; this.yenile(); }
    }
    yenile() {
      let id = 0; const eski = this.hedefKap && this.kap(); this.gez(this.program, n => { n.id = ++id; });
      if (eski) { this.hedefKap = null; this.gez(this.program, n => { if (n.b === eski) this.hedefKap = n.id + ':b'; if (n.d === eski) this.hedefKap = n.id + ':d'; }); }
      const yuva = (k, bos) => `<button type="button" class="yuva${(this.hedefKap || '') === k ? ' secili' : ''}" data-k="${k}" aria-label="Buraya blok ekle">${bos ? 'blok ekle' : '+'}</button>`;
      const liste = l => l.map(n => {
        const sil = `<button type="button" class="sil" data-id="${n.id}" aria-label="${BLOK[n.t].ad} bloğunu sil">×</button>`;
        if (!n.b) return `<div class="b b-${n.t}" data-id="${n.id}">${ikon(n.t)}<span>${yazi(n, 1)}</span>${sil}</div>`;
        const bas = `<span>${yazi(n, 1)}</span>`;
        return `<div class="kap b-${n.t}" data-id="${n.id}"><div class="kb">${ikon(n.t)}${bas}${sil}</div><div class="ki">${liste(n.b)}${yuva(n.id + ':b', !n.b.length)}</div>${n.d ? `<div class="kb"><span>değilse</span></div><div class="ki">${liste(n.d)}${yuva(n.id + ':d', !n.d.length)}</div>` : ''}<div class="ks"></div></div>`;
      }).join('');
      this.prog.innerHTML = `<div class="b b-basla"><span>başla</span></div>` + liste(this.program) + yuva('', !this.program.length);
      const s = say(this.program); this.sayac.textContent = `${s} blok, hedef ${this.adim.enaz}`;
      if (this.a.degisti) this.a.degisti(this.program, this.adim);
    }
    xy(x, y) { return [(x - y) * KW, (x + y) * KH]; }
    el(t, o, ust) { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); (ust || this.svg).append(e); return e; }
    /* değişken ve liste kutusu */
    deger(a) {
      const t = this.adim.blok, v = t.includes('ata') || t.includes('her') || t.includes('tekrarv'); this.deg.hidden = !v; if (!v) return;
      this.deg.innerHTML = `<span>adım <b>${a ? a.adim : 0}</b></span>` + (t.includes('dizi') ? `<span>liste ${a && a.liste.length ? a.liste.map((n, i) => `<b${i === a.sira ? ' class="var"' : ''}>${n}</b>`).join('') : '<b>boş</b>'}</span>` : '');
    }
    /* CodeCizz: kumaş üstünde soluk hedef desen, uğur böceği ipi çeker */
    cizKumas() {
      const { h, d } = this, B = 40, [x0, y0, x1, y1] = h.kutu, p = 2, ex = Math.max(0, 7 - (x1 - x0)) / 2, ey = Math.max(0, 5 - (y1 - y0)) / 2, X = Math.floor(x0 - p - ex), Y = Math.floor(y0 - p - ey), X1 = Math.ceil(x1 + p + ex), Y1 = Math.ceil(y1 + p + ey);
      this.B = B; const w = (X1 - X) * B, hh = (Y1 - Y) * B; this.svg.setAttribute('viewBox', `${X * B - 16} ${Y * B - 16} ${w + 32} ${hh + 40}`);
      this.svg.setAttribute('aria-label', `CodeCizz: ${this.adim.ad}. Kumaşta soluk çizgiyle hedef desen var.`); this.bobinR = 1;
      this.el('rect', { x: X * B - 8, y: Y * B, width: w + 16, height: hh + 14, rx: 26, fill: d.kenar }); this.el('rect', { x: X * B - 8, y: Y * B - 8, width: w + 16, height: hh + 12, rx: 26, fill: d.zemin });
      this.el('rect', { x: X * B + 2, y: Y * B + 2, width: w - 4, height: hh - 8, rx: 18, fill: 'none', stroke: d.kenar, 'stroke-width': 2.5, 'stroke-dasharray': '8 7' });
      let n = ''; for (let y = Y + 1; y < Y1; y++) for (let x = X + 1; x < X1; x++) n += `M${x * B} ${y * B}h.01`; this.el('path', { d: n, stroke: d.kenar, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .55 });
      h.ciz.forEach(c => this.el('path', { d: `M${c.x0 * B} ${c.y0 * B}L${c.x * B} ${c.y * B}`, fill: 'none', stroke: RENKLER[c.renk][1], 'stroke-opacity': .3, 'stroke-width': 9, 'stroke-linecap': 'round', class: 'golge' }));
      this.el('circle', { cx: 0, cy: 0, r: 8, fill: '#fff', stroke: d.koyu, 'stroke-width': 3 }); this.izG = this.el('g', {});
      const s = Math.min(1.5, Math.max(.8, Math.max(w / 1.35, hh) / 330)); this.m = this.el('g', { class: 'maymun bocek' }); this.mr = this.el('image', { href: this.a.yol + 'img/k_cizz.webp', x: -30 * s, y: -32 * s, width: 60 * s, height: 64 * s }, this.m); this.ustG = null;
    }
    ciz() {
      if (this.h.ciz) { this.svg.replaceChildren(); return this.cizKumas(); }
      const { h, d, adim } = this, w = (h.en + h.boy) * KW, Y = (h.en + h.boy) * KH, p = this.a.yol + 'img/';
      this.svg.replaceChildren(); this.svg.setAttribute('viewBox', `${-h.boy * KW - 14} ${-KH - 74} ${w + 28} ${Y + 74 + 40}`);
      this.svg.setAttribute('aria-label', `${d.ad}: ${adim.ad}. ${h.en} sütun, ${h.boy} satırlık oyun tahtası.`);
      this.katman = []; const zemin = this.el('g', {}), rozet = this.el('g', {}), ust = this.el('g', {}); this.ustG = ust;
      for (let y = 0; y < h.boy; y++) for (let x = 0; x < h.en; x++) {
        const c = h.kare[x + ',' + y]; if (!c) continue; const [a, b] = this.xy(x, y);
        const kose = (k, dy) => `M${a} ${b - KH * k + dy}L${a + KW * k} ${b + dy}L${a} ${b + KH * k + dy}L${a - KW * k} ${b + dy}Z`;
        this.el('path', { d: `M${a - KW} ${b}L${a} ${b + KH}L${a + KW} ${b}v15L${a} ${b + KH + 15}L${a - KW} ${b + 15}Z`, fill: d.kenar }, zemin);
        this.el('path', { d: kose(1, 0), fill: (x + y) % 2 ? d.zemin2 : d.zemin }, zemin);
        this.el('path', { d: kose(.84, 0), fill: 'none', stroke: '#fff', 'stroke-opacity': .6, 'stroke-width': 2.4, 'stroke-dasharray': '7 6', 'stroke-linecap': 'round' }, zemin);
        if (c === 'G') this.el('image', { href: p + 'hedef.webp', x: a - 40, y: b - 27, width: 80, height: 54, class: 'hedef', preserveAspectRatio: 'none' }, rozet);
        if (c === 'o') { const i = this.el('image', { href: p + 'yumak.webp', x: a - 24, y: b - 34, width: 48, height: 48, class: 'yumakc', 'data-k': x + ',' + y }, rozet); i.der = 0; }
        if (c === '#') { const i = this.el('image', { href: `${p}engel_${adim.d}.webp`, x: a - 40, y: b - 54, width: 80, height: 76 }, ust); i.der = x + y; }
      }
      this.izG = this.el('path', { d: '', class: 'iz' }, rozet); this.izG2 = this.el('path', { d: '', class: 'iz2' }, rozet);
      this.m = this.el('g', { class: 'maymun' }, ust);
      this.el('ellipse', { cx: 0, cy: 4, rx: 27, ry: 12, fill: '#000', opacity: .24 }, this.m);
      this.mr = this.el('image', { x: -46, y: -96, width: 92, height: 108 }, this.m);
      this.iz = [];
    }
    koy(m, iz = true) {
      if (this.h.ciz) {
        const B = this.B; if (iz && m.tip === 'ciz' && m.kalem) { const r = RENKLER[m.renk], d = `M${m.x0 * B} ${m.y0 * B}L${m.x * B} ${m.y * B}`; this.el('path', { d, class: 'iz', style: 'stroke:' + r[1] }, this.izG); this.el('path', { d, class: 'iz2', style: 'stroke:' + r[2] }, this.izG); }
        this.m.style.transform = `translate(${m.x * B}px,${m.y * B}px) rotate(${m.yon + 90}deg)`; this.m.style.opacity = m.kalem === false ? .55 : 1; return;
      }
      const [a, b] = this.xy(m.x, m.y);
      this.m.style.transform = `translate(${a}px,${b}px)`;
      const on = m.yon < 2; this.mr.setAttribute('href', `${this.a.yol}img/k_${this.adim.d}_${on ? 'on' : 'arka'}.webp`);
      this.mr.setAttribute('transform', m.yon === 0 || m.yon === 2 ? 'scale(-1,1)' : '');
      this.m.der = m.x + m.y + .5;
      [...this.ustG.children].sort((p, q) => p.der - q.der).forEach((e, i, l) => { if (this.ustG.children[i] !== e) this.ustG.insertBefore(e, this.ustG.children[i]); });
      if (iz) { this.iz.push([a, b]); const s = 'M' + this.iz.map(p => p.join(' ')).join('L'); this.izG.setAttribute('d', s); this.izG2.setAttribute('d', s); }
    }
    isikla(id) { this.k.querySelectorAll('.program .suan').forEach(e => e.classList.remove('suan')); if (id) { const e = this.prog.querySelector(`[data-id="${id}"]`); if (e) { e.classList.add('suan'); const r = e.offsetTop - this.prog.offsetTop; if (r < this.prog.scrollTop || r > this.prog.scrollTop + this.prog.clientHeight - 40) this.prog.scrollTop = r - 40; } } if (this.a.satir) this.a.satir(id); }
    async calistir() {
      if (this.calisiyor) return;
      if (!this.program.length) return this.soyle('Önce bir blok ekle.', 'uyari');
      const tur = ++this.tur, uzun = [...yurut(this.program, this.h)].length, hiz = this.az ? 90 : uzun > 40 ? Math.max(60, 9000 / uzun) : (this.program.some(n => n.b) ? 270 : 380);
      this.calisiyor = true; this.k.classList.add('calisiyor'); this.cal.disabled = true;
      this.ciz(); this.koy(this.h.bas); this.deger(); this.soyle('Kod çalışıyor'); this.m.style.transitionDuration = Math.min(300, hiz * .85) + 'ms'; let son = 'bos'; await bekle(180);
      for (const a of yurut(this.program, this.h)) {
        if (tur !== this.tur) break; son = a.tip;
        if (a.tip === 'hedef' || a.tip === 'desen') break;
        this.isikla(a.dugum.id); if (a.tip === 'sonsuz' || a.tip === 'eksik' || a.tip === 'yumakyok') break;
        if (a.tip === 'carp') { this.m.classList.add('carp'); break; }
        if (a.tip === 'deger') this.deger(a); if (a.tip === 'topla') { const y = this.svg.querySelector(`[data-k="${a.k}"]`); if (y) y.classList.add('alindi'); }
        if (a.tip === 'yuru' || a.tip === 'ciz' || a.tip === 'kalem') this.koy(a); else if (a.tip === 'don') this.koy(a, false);
        await bekle(a.tip === 'bak' ? hiz * .5 : hiz);
      }
      this.k.classList.remove('calisiyor'); this.cal.disabled = false; if (tur !== this.tur) return;
      this.calisiyor = false; this.isikla(0);
      if (this.a.denendi) this.a.denendi(this.no, son);
      if (son === 'hedef') {
        const s = say(this.program), y = s <= this.adim.enaz ? 3 : s <= this.adim.enaz + 2 ? 2 : 1; this.m.classList.add('sevin');
        const v = this.h.ciz ? 'Desen tamam' : 'Hedefe ulaştın'; this.soyle(y === 3 ? v + ', hem de en kısa kodla.' : `${v}. ${this.adim.enaz} blokla da oluyor.`, 'iyi');
        if (this.a.bitti) this.a.bitti(this.no, y);
      } else this.soyle(({ carp: 'Önü kapalıydı. Son bloğa bak ve düzelt.', sonsuz: 'Aynı yerde dönüp duruyor. Bu döngü hiç bitmez, içindeki blokları değiştir.', eksik: 'Hedefe vardın ama yolda yumak kaldı. Hepsini al.', yumakyok: 'Burada yumak yok. “Yumağı al” bloğunun yerini değiştir.', desen: this.adim.hazir ? 'Desen tutmadı. Soluk çizgiyle karşılaştır, yanlış bloğu bul.' : 'Desen tutmadı. Soluk çizgiyle senin ipini karşılaştır.' })[son]
        || (this.h.ciz ? 'Henüz hiçbir şey çizmedin. “Çiz” bloğu ekle.' : this.adim.hazir ? 'Hedefe varmadı. Hangi blok yanlış?' : 'Hedefe varmadı. Kodun biraz daha devam etmeli.'), 'uyari');
    }
  }
  const K = { DUNYA, ADIM, BLOK, RENKLER, Oyun, kod, say, sonuc, kopya, ikon, yazi };
  if (typeof module !== 'undefined') module.exports = K; else kok.Codemino = K;
})(typeof window !== 'undefined' ? window : globalThis);
