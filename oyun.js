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
  const RENKLER = { kirmizi: ['kırmızı', '#D3121A', '#ff8a8a'], mavi: ['mavi', '#1C74DB', '#a9cdff'], yesil: ['yeşil', '#23883B', '#9fdcae'], mor: ['mor', '#7B3FC4', '#d2b3f5'], sari: ['sarı', '#E5A800', '#ffe08a'], siyah: ['siyah', '#2b2530', '#8d8594'], beyaz: ['beyaz', '#ffffff', '#e8e2f0'], karisik: ['karışık', '#D3121A', '#ff8a8a'] };
  const KARISIK = ['kirmizi', 'sari', 'yesil', 'mavi', 'mor'];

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
    renk:   { ad: 'ip rengi', yaz: ['ip rengi', 'r'], ilk: { r: 'kirmizi' } },
    /* orijinal bölümlerin blokları; fn = koddaki ad (fn'deki _ JavaScript'te büyük harfe döner) */
    geri:    { ad: 'geri dön', fn: 'geri_don' },
    yuru:    { ad: 'adım ilerle', yaz: ['n', 'adım ilerle'], ilk: { n: 1 }, fn: 'ilerle' },
    kaya:    { ad: 'kayayı parçala', fn: 'parcala' },
    buz:     { ad: 'buzu kır', fn: 'buzu_kir' },
    kristal: { ad: 'kristal topla', fn: 'kristal_topla' },
    balik:   { ad: 'balık topla', fn: 'balik_topla' },
    besle:   { ad: 'pengueni besle', fn: 'besle' },
    odun:    { ad: 'odun topla', fn: 'odun_topla' },
    sondur:  { ad: 'ateşi söndür', fn: 'sondur' },
    misir:   { ad: 'mısır topla', yaz: ['n', 'mısır topla'], ilk: { n: 1 }, fn: 'misir_topla' },
    domates: { ad: 'domates topla', yaz: ['n', 'domates topla'], ilk: { n: 1 }, fn: 'domates_topla' },
    mantar:  { ad: 'mantar topla', fn: 'mantar_topla' },
    sula:    { ad: 'domatesi sula', fn: 'sula' },
    al:      { ad: 'balya al', fn: 'balya_al' },
    koy:     { ad: 'balyayı bırak', fn: 'balya_birak' },
    yukari:  { ad: 'yukarı git', fn: 'yukari' }, asagi: { ad: 'aşağı git', fn: 'asagi' }, sagagit: { ad: 'sağa git', fn: 'saga' }, solagit: { ad: 'sola git', fn: 'sola' },
    gemi1:   { ad: 'Codemino’ya geç', fn: 'codemino_sec' }, gemi2: { ad: 'öbür gemiye geç', fn: 'gemi_sec' },
    sart:    { ad: 'eğer …', kap: 1, ilk: { k: '' } },
    sarty:   { ad: 'eğer … değilse', kap: 2, ilk: { k: '' } },
    surek:   { ad: '… sürece', kap: 1, ilk: { k: '' } },
    sayi:    { ad: 'i ile say', kap: 1, yaz: ['i =', 'p', '’den', 'q', '’e, artış', 's'], ilk: { p: 1, q: 3, s: 1 } },
    dega:    { ad: 'a =', yaz: ['a =', 'n'], ilk: { n: 1 } }, degb: { ad: 'b =', yaz: ['b =', 'n'], ilk: { n: 1 } }, degx: { ad: 'x =', yaz: ['x =', 'u'], ilk: { u: 100 } },
    arta:    { ad: 'a’ya ekle', yaz: ['a’ya', 'n', 'ekle'], ilk: { n: 1 } }, artb: { ad: 'b’ye ekle', yaz: ['b’ye', 'n', 'ekle'], ilk: { n: 1 } }, artx: { ad: 'x’e ekle', yaz: ['x’e', 'u', 'ekle'], ilk: { u: 20 } },
    fn1:     { ad: 'fonksiyon 1 yaz', kap: 1 }, fn2: { ad: 'fonksiyon 2 yaz', kap: 1 },
    cag1:    { ad: 'fonksiyon 1’i yap', fn: 'fonksiyon1' }, cag2: { ad: 'fonksiyon 2’yi yap', fn: 'fonksiyon2' }, cagx: { ad: 'fonksiyon 1, x =', yaz: ['fonksiyon 1, x =', 'u'], ilk: { u: 100 }, fn: 'fonksiyon1' },
    /* CodeCizz: uzunluklar birim, 50 birim = bir nokta aralığı */
    ilg:     { ad: 'birim ileri', yaz: ['u', 'birim ileri'], ilk: { u: 100 }, fn: 'ileri' }, gerg: { ad: 'birim geri', yaz: ['u', 'birim geri'], ilk: { u: 100 }, fn: 'geri' },
    yays:    { ad: 'sağa yay', yaz: ['sağa', 'a', 'yay, yarıçap', 'u'], ilk: { a: 180, u: 100 }, fn: 'sag_yay' }, yayl: { ad: 'sola yay', yaz: ['sola', 'a', 'yay, yarıçap', 'u'], ilk: { a: 180, u: 100 }, fn: 'sol_yay' },
    nokta:   { ad: 'nokta koy', yaz: ['r', 'nokta, çap', 'u'], ilk: { r: 'mavi', u: 50 }, fn: 'nokta' }, kutu: { ad: 'kare koy', yaz: ['r', 'kare, kenar', 'u'], ilk: { r: 'yesil', u: 50 }, fn: 'kare' },
    dolgu:   { ad: 'içini boya', yaz: ['içini', 'r', 'boya'], ilk: { r: 'sari' }, fn: 'boya' }, zipla: { ad: 'noktaya zıpla', yaz: ['x', 'x', 'y', 'y', 'noktasına zıpla'], ilk: { x: 0, y: 0 }, fn: 'zipla' },
    kalem:   { ad: 'kalem', yaz: ['kalem', 'r', 'kalınlık', 'w'], ilk: { r: 'kirmizi', w: 5 }, fn: 'kalem' },
    hop:     { ad: 'zıpla', fn: 'zipla' }
  };
  /* koşullar: [eğer yazısı, sürece yazısı, koddaki ad] */
  const KOSUL = {
    on: ['önünde yol varsa', 'önünde yol olduğu sürece', 'onunde_yol()'], sagyol: ['sağında yol varsa', 'sağında yol olduğu sürece', 'saginda_yol()'], solyol: ['solunda yol varsa', 'solunda yol olduğu sürece', 'solunda_yol()'],
    balik: ['balık varsa', 'balık olduğu sürece', 'balik_var()'], ac: ['penguen açsa', 'penguen aç olduğu sürece', 'penguen_ac()'], buz: ['önünde buz varsa', 'önünde buz olduğu sürece', 'onunde_buz()'],
    odun: ['odun varsa', 'odun olduğu sürece', 'odun_var()'], ates: ['ateş varsa', 'ateş olduğu sürece', 'ates_var()'], tahta: ['tahta yoldaysa', 'tahta yolda olduğu sürece', 'tahta_yol()'], tas: ['taş yoldaysa', 'taş yolda olduğu sürece', 'tas_yol()'],
    olgun: ['domates kızarmışsa', 'domates kızarmış olduğu sürece', 'domates_kirmizi()'], ham: ['domates yeşilse', 'domates yeşil olduğu sürece', 'domates_yesil()'],
    kirmizi: ['mantar kırmızıysa', 'mantar kırmızı olduğu sürece', 'kirmizi()'], benekli: ['mantar benekliyse', 'mantar benekli olduğu sürece', 'benekli()'], mor: ['mantar morsa', 'mantar mor olduğu sürece', 'mor()'],
    kirveben: ['mantar kırmızı ve benekliyse', 'mantar kırmızı ve benekli olduğu sürece', 'kirmizi() and benekli()'], morveben: ['mantar mor ve benekliyse', 'mantar mor ve benekli olduğu sürece', 'mor() and benekli()'], kirveyamor: ['mantar kırmızı veya morsa', 'mantar kırmızı veya mor olduğu sürece', 'kirmizi() or mor()'],
    b0: ['balya sayısı 0’dan büyükse', 'balya sayısı 0’dan büyük olduğu sürece', 'balya_sayisi() > 0'], b1: ['balya sayısı 1’den büyükse', 'balya sayısı 1’den büyük olduğu sürece', 'balya_sayisi() > 1'], b2: ['balya sayısı 2’den büyükse', 'balya sayısı 2’den büyük olduğu sürece', 'balya_sayisi() > 2'], b3: ['balya sayısı 3’ten büyükse', 'balya sayısı 3’ten büyük olduğu sürece', 'balya_sayisi() > 3'],
    x5: ['x 5’ten küçükse', 'x 5’ten küçük olduğu sürece', 'x < 5']
  };
  const ESYA = { k: 'kristal', f: 'balik', q: 'balik', w: 'odun', W: 'odun', m: 'misir', d: 'domates', n: 'mantar' };
  const hesap = (v, m) => { if (typeof v === 'number') return v; const e = /^([a-z]|\d+)(?:([-+*/])([a-z]|\d+))?$/.exec(v) || [0, '0'], o = s => /\d/.test(s) ? +s : m[s] || 0, a = o(e[1]), b = e[2] && o(e[3]); return !e[2] ? a : e[2] === '+' ? a + b : e[2] === '-' ? a - b : e[2] === '*' ? a * b : a / b; };
  const ara = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => i + a), ACI = [30, 36, 45, 60, 72, 90, 108, 120, 135, 144, 180];
  const BIRIM = [10, 20, 30, 50, 60, 75, 100, 150, 200];
  const degerler = (l, p, s = new Set()) => { for (const n of l || []) { if (p in n) s.add(n[p]); if (n.b) degerler(n.b, p, s); if (n.d) degerler(n.d, p, s); } return s; };
  const sirali = l => [...new Set(l)].sort((a, b) => (typeof a === 'string') - (typeof b === 'string') || a - b).map(n => [n, n]);
  const secenek = (t, p, adim) => {
    const ek = adim && adim.o ? [...degerler(adim.cozum, p)] : [];
    if (p === 'a') return sirali([...ACI, ...ek]).map(([a]) => [a, a + '°']);
    if (p === 'r') return Object.keys(RENKLER).filter(r => adim && adim.o ? r !== 'karisik' || ek.includes(r) : ['kirmizi', 'mavi', 'yesil', 'mor'].includes(r)).map(r => [r, RENKLER[r][0]]);
    if (p === 'k') return [['', 'seç'], ...(adim && adim.kosul || Object.keys(KOSUL)).map(k => [k, KOSUL[k][t === 'surek' ? 1 : 0]])];
    if (p === 'u') return sirali([...BIRIM, ...ek]); if (p === 'w') return sirali([2, 5, 10, ...ek]); if (p === 'x' || p === 'y') return sirali([-100, -50, 0, 50, 100, ...ek]);
    if (p === 's') return sirali([-2, -1, 1, 2, ...ek]);
    if (adim && adim.o) return sirali([...(t === 'arta' || t === 'artb' ? [-3, -2, -1, 1, 2, 3] : ara(t === 'dega' || t === 'degb' ? 0 : 1, 10)), ...ek, ...(t === 'dega' || t === 'arta' || t === 'degb' || t === 'artb' ? [] : adim.deg || [])]);
    return ara(1, t === 'tekrar' ? 20 : t === 'artir' ? 3 : 10).map(n => [n, n]);
  };
  /* bloğun üstündeki yazı; sec verilirse sayılar seçilebilir kutu olur */
  const yazi = (n, sec, adim) => {
    const k = (p, v) => { const l = secenek(n.t, p[0] === 'l' ? 'n' : p, adim); return sec ? `<select data-id="${n.id}" data-p="${p}" aria-label="${BLOK[n.t].ad}">${l.map(([d, y]) => `<option value="${d}"${d === v ? ' selected' : ''}>${y}</option>`).join('')}</select>` : `<b>${(l.find(x => x[0] === v) || [0, v])[1]}</b>`; };
    if (n.t === 'tekrar') return k('n', n.n) + ' kez tekrar'; if (n.t === 'eger' || n.t === 'degil') return 'eğer önü kapalıysa'; if (n.t === 'sart' || n.t === 'sarty') return 'eğer ' + k('k', n.k); if (n.t === 'surek') return k('k', n.k);
    const y = BLOK[n.t].yaz; if (!y) return BLOK[n.t].ad; if (n.t === 'zipla') return `x ${k('x', n.x)} y ${k('y', n.y)} noktasına zıpla`;
    return y.map(p => p === 'l' ? n.l.map((v, i) => k('l' + i, v)).join(' ') : p.length === 1 ? k(p, n[p]) : p).join(' ').replace(/ ’/g, '’');
  };
  const IKON = {
    ileri: '<path d="M4 12h14M13 6l6 6-6 6"/>', sag: '<path d="M6 19v-6a6 6 0 0 1 6-6h7M15 3l4 4-4 4"/>', sol: '<path d="M18 19v-6a6 6 0 0 0-6-6H5M9 3 5 7l4 4"/>',
    tekrar: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>', eger: '<path d="M12 3v7M12 10 5 20M12 10l7 10"/>', degil: '<path d="M12 3v7M12 10 5 20M12 10l7 10"/>',
    surece: '<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>', topla: '<circle cx="12" cy="13" r="7"/><path d="M7 9c4 1 8 5 9 9M12 6V2"/>', ata: '<path d="M4 9h16v11H4zM8 9V5h8v4M9 14h6"/>', artir: '<path d="M12 5v14M5 12h14"/>', dizi: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    ciz: '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>', kalk: '<path d="M12 20V6M6 11l6-6 6 6M4 21h16"/>', in: '<path d="M12 3v13M6 11l6 6 6-6M4 21h16"/>', renk: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'
  };
  Object.assign(IKON, {
    geri: '<path d="M7 20V9a5 5 0 0 1 10 0v11M13 16l4 4 4-4"/>', kaya: '<path d="M4 20l9-9M9 5l3-2 9 9-2 3zM4 6h.01M7 10h.01"/>', kristal: '<path d="M7 4h10l4 6-9 11L3 10zM3 10h18M12 21 9 10l3-6 3 6z"/>', balik: '<path d="M3 12c4-6 11-6 14 0-3 6-10 6-14 0zM17 12l4-4v8zM8 11h.01"/>', besle: '<path d="M4 12h16a8 8 0 0 1-16 0zM9 8V4M15 8V4"/>',
    odun: '<path d="M3 9h14v6H3zM17 9a3 3 0 0 1 0 6M6 12h6"/>', sondur: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM4 4l16 16"/>', misir: '<path d="M12 3c4 3 4 12 0 16-4-4-4-13 0-16zM12 21c-5 0-8-3-8-8M12 21c5 0 8-3 8-8"/>', domates: '<circle cx="12" cy="14" r="7"/><path d="M12 7V3M8 6l4 2 4-2"/>', mantar: '<path d="M3 12a9 8 0 0 1 18 0zM9 12v6a3 3 0 0 0 6 0v-6"/>', sula: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    al: '<path d="M5 13h14v7H5zM12 10V3M8 6l4-4 4 4"/>', koy: '<path d="M5 13h14v7H5zM12 2v8M8 7l4 4 4-4"/>', yukari: '<path d="M12 20V5M6 11l6-6 6 6"/>', asagi: '<path d="M12 4v15M6 13l6 6 6-6"/>', sagagit: '<path d="M4 12h15M13 6l6 6-6 6"/>', solagit: '<path d="M20 12H5M11 6l-6 6 6 6"/>', gemi1: '<path d="M12 3c4 3 5 8 5 12H7c0-4 1-9 5-12zM9 19l3 2 3-2"/>',
    fn1: '<path d="M9 20c3 0 2-16 6-16M8 11h8"/>', zipla: '<path d="M4 19c1-9 11-13 15-5M19 8v6h-6"/>', nokta: '<circle cx="12" cy="12" r="6" fill="currentColor"/>', kutu: '<path d="M6 6h12v12H6z" fill="currentColor"/>', yays: '<path d="M5 19A12 12 0 0 1 19 7M14 4l5 3-3 5"/>', yayl: '<path d="M19 19A12 12 0 0 0 5 7M10 4 5 7l3 5"/>'
  });
  [['yuru', 'ileri'], ['buz', 'kaya'], ['gemi2', 'gemi1'], ['sart', 'eger'], ['sarty', 'eger'], ['surek', 'surece'], ['sayi', 'tekrar'], ['dega', 'ata'], ['degb', 'ata'], ['degx', 'ata'], ['arta', 'artir'], ['artb', 'artir'], ['artx', 'artir'], ['fn2', 'fn1'], ['cag1', 'fn1'], ['cag2', 'fn1'], ['cagx', 'fn1'], ['ilg', 'ciz'], ['gerg', 'ciz'], ['dolgu', 'renk'], ['kalem', 'renk'], ['hop', 'zipla']].forEach(([a, b]) => { IKON[a] = IKON[b]; });
  IKON.tekrarv = IKON.tekrar; IKON.her = IKON.dizi; IKON.cizv = IKON.ciz; IKON.saga = IKON.sag; IKON.sola = IKON.sol;
  const ikon = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[t]}</svg>`;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  const kopya = p => JSON.parse(JSON.stringify(p));
  const say = p => p.reduce((a, k) => a + 1 + (k.b ? say(k.b) : 0) + (k.d ? say(k.d) : 0), 0);

  function oku(adim) {
    if (adim.o && adim.d !== 'cizz') {
      const kare = {}, e = {}; adim.harita.forEach((s, y) => { for (let x = 0; x * 2 < s.length; x++) { const c = s[x * 2], n = s[x * 2 + 1]; if (c === ' ') continue; const k = x + ',' + y; kare[k] = c; if (c !== '.' && c !== 't') e[k] = { c, n: +n || 0 }; } });
      const [hx, hy] = adim.hedef || [-9, -9];
      return { o: 1, kare, e, bas: { x: adim.bas[0], y: adim.bas[1], yon: adim.yon || 0, gx: adim.gemi ? adim.gemi[0] : 0, gy: adim.gemi ? adim.gemi[1] : 0 }, hedef: { x: hx, y: hy }, duz: adim.d === 'galaksi', oku: !!adim.oku, balya: adim.balya || 0, mantar: adim.mantar || '', en: Math.max(...adim.harita.map(s => s.length / 2)), boy: adim.harita.length, yumak: 0 };
    }
    if (adim.d === 'cizz') {
      const h = { bas: { x: 0, y: 0, yon: adim.o ? -90 : 0 }, kare: {}, ciz: null }, c = []; for (const a of yurut(adim.cozum, h)) if (a.tip === 'ciz' && a.kalem) c.push({ x0: a.x0, y0: a.y0, x: a.x, y: a.y, renk: a.renk, w: a.w }); else if (a.tip === 'sekil') c.push(a.sekil);
      h.ciz = c; const X = c.flatMap(k => k.p ? k.p.map(q => q[0]) : k.cap ? [k.x - k.cap / 2, k.x + k.cap / 2] : [k.x0, k.x]), Y = c.flatMap(k => k.p ? k.p.map(q => q[1]) : k.cap ? [k.y - k.cap / 2, k.y + k.cap / 2] : [k.y0, k.y]); h.kutu = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; return h;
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
    const m = { ...h.bas, adim: 0, sira: -1, kalem: true, renk: h.bas.yon === -90 ? 'mavi' : 'kirmizi', w: 0, a: 0, b: 0, i: 0, x_: 0, gemi: 1, elde: 0, tasinan: 0 }, E = {}, fon = {}, alinan = new Set(), iz = []; let sinir = 0, liste = [];
    const V = v => typeof v === 'number' ? v : hesap(v, { a: m.a, b: m.b, i: m.i, x: m.x_ }); let ks = 0, yol = [[m.x, m.y]]; for (const k in h.e || {}) E[k] = { ...h.e[k] };
    const bura = () => E[m.x + ',' + m.y], on = (d = 0) => { const y = (m.yon + d + 4) % 4; return (m.x + DX[y]) + ',' + (m.y + DY[y]); }, kati = e => e && 'KXshA'.includes(e.c), istenen = e => e.c === 'n' ? h.mantar.includes(e.n) && !e.bitti : 'kfqwWpPyYmdD'.includes(e.c) && e.n > 0;
    const KOS = { on: () => !!h.kare[on()], sagyol: () => !!h.kare[on(1)], solyol: () => !!h.kare[on(-1)], balik: e => e && 'fq'.includes(e.c) && e.n > 0, ac: e => e && 'pP'.includes(e.c) && e.n > 0, buz: () => (E[on()] || {}).c === 'K', odun: e => e && 'wW'.includes(e.c) && e.n > 0, ates: e => e && 'yY'.includes(e.c) && e.n > 0,
      tahta: () => 'tWY'.includes(h.kare[m.x + ',' + m.y]), tas: () => !'tWY'.includes(h.kare[m.x + ',' + m.y]), olgun: e => e && (e.c === 'd' && e.n > 0 || e.c === 'D' && !e.n), ham: e => e && e.c === 'D' && e.n > 0, kirmizi: e => e && e.c === 'n' && e.n < 3, benekli: e => e && e.c === 'n' && e.n > 1, mor: e => e && e.c === 'n' && e.n === 4, kirveben: e => e && e.c === 'n' && e.n === 2, morveben: e => e && e.c === 'n' && e.n === 4, kirveyamor: e => e && e.c === 'n' && [1, 2, 4].includes(e.n), x5: () => m.x_ < 5 };
    const kos = k => { if (k[0] === 'b' && k[1] >= '0' && k[1] <= '9') { const s = Object.values(E).find(e => e.c === 's'); return !!s && s.n > +k[1]; } const e = bura(); return !!(KOS[k] && KOS[k](e && !e.bitti ? e : null)); };
    const varis = () => { if (h.duz) return Object.values(E).some(istenen) ? '' : 'hedef'; if (h.oku || h.balya || m.x !== h.hedef.x || m.y !== h.hedef.y) return ''; const e = bura(); if (e && istenen(e)) return ''; return Object.values(E).some(istenen) ? 'eksik' : 'hedef'; };
    const RK = r => r === 'karisik' ? KARISIK[ks++ % 5] : r;
    /* orijinal bölümlerin blokları */
    function* ozel(n) {
      const t = n.t, e = bura(), hata = tip => olay(tip, n);
      if (t === 'geri') { m.yon = (m.yon + 2) % 4; yield olay('don', n); }
      else if (t === 'yuru') { const s = V(n.n); if (!(s > 0)) return; for (let i = 0; i < s; i++) { const k = on(); if (!h.kare[k] || kati(E[k])) { yield hata('carp'); return 'dur'; } m.x += DX[m.yon]; m.y += DY[m.yon]; yield olay('yuru', n); } const v = varis(); if (v) { yield hata(v); return 'dur'; } }
      else if (t === 'hop') { m.x += 2 * DX[m.yon]; m.y += 2 * DY[m.yon]; yield olay('yuru', n); }
      else if (t === 'kaya' || t === 'buz') { const k = on(), f = E[k]; if (!f || f.c !== 'K') { yield hata('kayayok'); return 'dur'; } delete E[k]; yield { ...olay('esya', n), k, e: null }; }
      else if (t === 'al' || t === 'koy') { const k = on(), f = E[k], al = t === 'al'; if (!f || f.c !== (al ? 's' : 'h') || (al ? m.elde || !f.n : !m.elde || (f.dolu || 0) >= f.n)) { yield hata('esyayok'); return 'dur'; } if (al) { f.n--; m.elde = 1; } else { f.dolu = (f.dolu || 0) + 1; m.elde = 0; m.tasinan++; } yield { ...olay('esya', n), k, e: f }; }
      else if (t === 'yukari' || t === 'asagi' || t === 'sagagit' || t === 'solagit') {
        const y = ['sagagit', 'asagi', 'solagit', 'yukari'].indexOf(t), iki = m.gemi === 2, X = (iki ? m.gx : m.x) + DX[y], Y = (iki ? m.gy : m.y) + DY[y], k = X + ',' + Y; if (!iki) m.yon = y;
        if (!h.kare[k] || kati(E[k]) || (iki ? X === m.x && Y === m.y : h.bas.gx + h.bas.gy && X === m.gx && Y === m.gy)) { yield hata('carp'); return 'dur'; }
        if (iki) { m.gx = X; m.gy = Y; } else { m.x = X; m.y = Y; } yield olay('yuru', n); const c = E[k];
        if (!iki && c && c.c === 'k' && c.n) { c.n = 0; yield { ...olay('esya', n), k, e: c, hizli: 1 }; if (varis()) { yield hata('hedef'); return 'dur'; } }
      } else if (t === 'gemi1' || t === 'gemi2') { m.gemi = t === 'gemi1' ? 1 : 2; yield olay('gemi', n); }
      else if (t === 'sart' || t === 'sarty') { if (!n.k) { yield hata('kosulyok'); return 'dur'; } const k = kos(n.k); yield { ...olay('bak', n), kapali: k }; return yield* blok(k ? n.b : n.d || []); }
      else if (t === 'surek') { if (!n.k) { yield hata('kosulyok'); return 'dur'; } for (let g = 0; kos(n.k); g++) { if (g > 60 || !n.b.length) { yield hata('sonsuz'); return 'dur'; } if ((yield* blok(n.b)) === 'dur') return 'dur'; } }
      else if (t === 'sayi') { const p = V(n.p), q = V(n.q), s = V(n.s) || 1; for (let i = p, g = 0; s > 0 ? i <= q : i >= q; i += s) { if (++g > 60) break; m.i = i; yield olay('deger', n); if ((yield* blok(n.b)) === 'dur') return 'dur'; } }
      else if (t === 'dega' || t === 'degb') { m[t[3]] = V(n.n); yield olay('deger', n); } else if (t === 'arta' || t === 'artb') { m[t[3]] += V(n.n); yield olay('deger', n); } else if (t === 'degx') { m.x_ = V(n.u); yield olay('deger', n); } else if (t === 'artx') { m.x_ += V(n.u); yield olay('deger', n); }
      else if (t === 'fn1' || t === 'fn2') return; else if (t === 'cag1' || t === 'cag2' || t === 'cagx') { const f = fon[t === 'cag2' ? 'fn2' : 'fn1']; if (!f) { yield hata('fonyok'); return 'dur'; } if (t === 'cagx') m.x_ = V(n.u); yield olay('deger', n); return yield* blok(f); }
      else if (t === 'ilg' || t === 'gerg') { yield* ciz(n, V(n.u) / 50 * (t === 'ilg' ? 1 : -1)); yol.push([m.x, m.y]); }
      else if (t === 'yays' || t === 'yayl') { const y = t === 'yays' ? 1 : -1, a = V(n.a), r = V(n.u) / 50, p = Math.max(1, Math.round(a / 15)), d = a / p, b = 2 * r * Math.sin(d * Math.PI / 360); for (let i = 0; i < p; i++) { m.yon += y * d / 2; for (const o of ciz(n, b)) yield { ...o, hizli: 1 }; m.yon += y * d / 2; yol.push([m.x, m.y]); } yield olay('don', n); }
      else if (t === 'nokta' || t === 'kutu' || t === 'dolgu') { const sekil = { tur: t, x: m.x, y: m.y, cap: V(n.u || 0) / 50, renk: RK(n.r) }; if (t === 'dolgu') { sekil.p = yol; const X = yol.map(q => q[0]), Y = yol.map(q => q[1]); sekil.x = (Math.min(...X) + Math.max(...X)) / 2; sekil.y = (Math.min(...Y) + Math.max(...Y)) / 2; sekil.cap = Math.max(...X) - Math.min(...X) + Math.max(...Y) - Math.min(...Y); yol = [[m.x, m.y]]; } iz.push(sekil); yield { ...olay('sekil', n), sekil }; }
      else if (t === 'zipla') { m.x = V(n.x) / 50; m.y = -V(n.y) / 50; yol = [[m.x, m.y]]; yield olay('kalem', n); }
      else if (t === 'kalem') { m.renk = RK(n.r); m.w = n.w; m.kalem = true; if (!n.surer) yol = [[m.x, m.y]]; yield olay('kalem', n); }
      else if (t === 'misir' || t === 'domates') { const s = V(n.n); for (let i = 0; i < s; i++) { if (!e || e.c !== t[0] || !e.n) { yield hata('esyayok'); return 'dur'; } e.n--; yield { ...olay('esya', n), k: m.x + ',' + m.y, e }; } const v = varis(); if (v) { yield hata(v); return 'dur'; } }
      else { /* tek tek toplanan, beslenen, sulanan, söndürülen */
        const c = { kristal: 'k', balik: 'fq', odun: 'wW', besle: 'pP', sondur: 'yY', sula: 'D', mantar: 'n' }[t]; if (!e || !c.includes(e.c) || !e.n || e.bitti) { yield hata('esyayok'); return 'dur'; }
        if (t === 'mantar') { if (!h.mantar.includes(e.n)) { yield hata('yanlismantar'); return 'dur'; } e.bitti = 1; } else e.n--; yield { ...olay('esya', n), k: m.x + ',' + m.y, e }; const v = varis(); if (v) { yield hata(v); return 'dur'; }
      }
    }
    const kapali = () => { const k = h.kare[(m.x + DX[m.yon]) + ',' + (m.y + DY[m.yon])]; return !k || k === '#' || !!h.o && kati(E[on()]); };
    const olay = (tip, n) => ({ tip, dugum: n, ...m, liste });
    function* ciz(n, boy) {
      const e = { x0: m.x, y0: m.y }, a = m.yon * Math.PI / 180; m.x += Math.cos(a) * boy; m.y += Math.sin(a) * boy;
      const c = { ...e, x: m.x, y: m.y, renk: m.renk, w: m.w }; if (m.kalem) iz.push(c); yield { ...olay('ciz', n), ...e };
    }
    function* blok(l) {
      for (const n of l) {
        if (++sinir > (h.o || h.bas.yon === -90 ? 2500 : 600)) { yield olay('sonsuz', n); return 'dur'; }
        if (n.t === 'ileri') {
          if (kapali()) { yield olay('carp', n); return 'dur'; }
          m.x += DX[m.yon]; m.y += DY[m.yon]; yield olay('yuru', n);
          if (h.o) { const v = varis(); if (v) { yield olay(v, n); return 'dur'; } } else if (m.x === h.hedef.x && m.y === h.hedef.y) { yield olay(alinan.size < h.yumak ? 'eksik' : 'hedef', n); return 'dur'; }
        } else if (n.t === 'sag' || n.t === 'sol') { m.yon = (m.yon + (n.t === 'sag' ? 1 : 3)) % 4; yield olay('don', n); }
        else if (n.t === 'topla') { const k = m.x + ',' + m.y; if (h.kare[k] !== 'o' || alinan.has(k)) { yield olay('yumakyok', n); return 'dur'; } alinan.add(k); yield { ...olay('topla', n), k }; }
        else if (n.t === 'ciz') yield* ciz(n, n.n); else if (n.t === 'cizv') yield* ciz(n, m.adim);
        else if (n.t === 'saga' || n.t === 'sola') { m.yon += n.t === 'saga' ? n.a : -n.a; yield olay('don', n); }
        else if (n.t === 'kalk' || n.t === 'in') { m.kalem = n.t === 'in'; yield olay('kalem', n); }
        else if (n.t === 'renk') { m.renk = n.r; yield olay('kalem', n); }
        else if (n.t === 'ata') { m.adim = n.n; yield olay('deger', n); }
        else if (n.t === 'artir') { m.adim += n.n; yield olay('deger', n); }
        else if (n.t === 'dizi') { liste = n.l; m.sira = -1; yield olay('deger', n); }
        else if (n.t === 'tekrar' || n.t === 'tekrarv') { const dis = m.i; for (let i = 0, k = n.t === 'tekrar' ? V(n.n) : m.adim; i < k; i++) { if (h.o || h.bas.yon === -90) m.i = i; if ((yield* blok(n.b)) === 'dur') return 'dur'; } m.i = dis; }
        else if (n.t === 'her') { for (let i = 0; i < liste.length; i++) { m.adim = liste[i]; m.sira = i; yield olay('deger', n); if ((yield* blok(n.b)) === 'dur') return 'dur'; } }
        else if (n.t === 'surece') { /* aynı duruma ikinci kez gelen döngü hiç bitmez */
          const g = new Set(); for (;;) { const i = [m.x, m.y, m.yon, m.adim, alinan.size, h.o ? JSON.stringify(E) : ''].join(); if (g.has(i)) { yield olay('sonsuz', n); return 'dur'; } g.add(i); if ((yield* blok(n.b)) === 'dur') return 'dur'; }
        } else if (n.t !== 'eger' && n.t !== 'degil') { if ((yield* ozel(n)) === 'dur') return 'dur'; }
        else { const k = kapali(); yield { ...olay('bak', n), kapali: k }; if ((yield* blok(k ? n.b : (n.d || []))) === 'dur') return 'dur'; }
      }
    }
    program.forEach(n => { if (n.t === 'fn1' || n.t === 'fn2') fon[n.t] = n.b; });
    const s = yield* blok(program);
    if (s !== 'dur' && h.oku) yield { tip: 'hedef', ...m }; if (s !== 'dur' && h.balya) yield { tip: m.tasinan === h.balya && !m.elde ? 'hedef' : 'balyaeksik', ...m };
    if (h.ciz && s !== 'dur' && iz.length) yield { tip: ayniDesen(iz, h.ciz) ? 'hedef' : 'desen', ...m };
  }
  /* İki çizgi kümesi aynı deseni mi örtüyor: sıra ve parça sayısı önemsiz, renk önemli */
  function ayniDesen(a, b) {
    const yakin = (x, y, r, l) => l.some(c => { if (c.renk !== r[0] || (c.w || 0) !== (r[1] || 0)) return false; const dx = c.x - c.x0, dy = c.y - c.y0, t = Math.max(0, Math.min(1, ((x - c.x0) * dx + (y - c.y0) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - c.x0 - t * dx, y - c.y0 - t * dy) < .06; });
    const sk = l => l.filter(c => c.tur).map(c => c.tur + c.renk + Math.round(c.cap * 5)).sort().join(); const A = a.filter(c => c.tur), B = b.filter(c => c.tur); if (sk(a) !== sk(b)) return false;
    if (!A.every(c => B.some(d => d.tur === c.tur && d.renk === c.renk && Math.hypot(c.x - d.x, c.y - d.y) < .1))) return false; a = a.filter(c => !c.tur); b = b.filter(c => !c.tur);
    const ort = (p, q) => p.every(c => { const n = Math.ceil(Math.hypot(c.x - c.x0, c.y - c.y0) * 4); for (let i = 0; i <= n; i++) if (!yakin(c.x0 + (c.x - c.x0) * i / n, c.y0 + (c.y - c.y0) * i / n, [c.renk, c.w], q)) return false; return true; });
    return ort(a, b) && ort(b, a);
  }
  function sonuc(program, adim) { let s = { tip: 'bos' }; for (const a of yurut(program, oku(adim))) s = a; return s.tip; }

  function kod(program, dil) {
    const c = [], py = dil === 'py', js = s => s.replace(/_(.)/g, (_, h) => h.toUpperCase()), xli = JSON.stringify(program).includes('"cagx"');
    const git = (l, g) => {
      const b = '    '.repeat(g);
      if (!l.length && py) c.push({ s: b + 'pass' });
      l.forEach(n => {
        if (n.t === 'tekrar' || n.t === 'tekrarv') { const son = n.t === 'tekrar' ? n.n : 'adim', v = 'ijkmn'[g] || 'n'; c.push({ s: b + (py ? `for ${v} in range(${son}):` : `for (let ${v} = 0; ${v} < ${son}; ${v}++) {`), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (n.t === 'sart' || n.t === 'sarty' || n.t === 'surek') { let k = n.k ? KOSUL[n.k][2] : '?'; if (!py) k = js(k).replace(' and ', ' && ').replace(' or ', ' || '); const w = n.t === 'surek' ? 'while' : 'if'; c.push({ s: b + (py ? `${w} ${k}:` : `${w} (${k}) {`), n }); git(n.b, g + 1); if (n.d) { c.push({ s: b + (py ? 'else:' : '} else {') }); git(n.d, g + 1); } if (!py) c.push({ s: b + '}' }); }
        else if (n.t === 'sayi') { const ar = n.s < 0; c.push({ s: b + (py ? `for i in range(${n.p}, ${typeof n.q === 'number' ? n.q + (ar ? -1 : 1) : n.q + ' + 1'}${n.s === 1 ? '' : ', ' + n.s}):` : `for (let i = ${n.p}; i ${ar ? '>=' : '<='} ${n.q}; i += ${n.s}) {`), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (n.t === 'fn1' || n.t === 'fn2') { const ad = 'fonksiyon' + n.t[2], x = xli && n.t === 'fn1' ? 'x' : ''; c.push({ s: b + (py ? `def ${ad}(${x}):` : `function ${ad}(${x}) {`), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (/^(deg|art)[abx]$/.test(n.t)) c.push({ s: b + `${n.t[3]} ${n.t[0] === 'd' ? '=' : '+='} ${n.t[3] === 'x' ? n.u : n.n}` + (py ? '' : ';'), n });
        else if (BLOK[n.t].fn) { const p = (BLOK[n.t].yaz || []).filter(p => p.length === 1 && p in n && p !== 'l'), q = n.t === 'zipla' ? ['x', 'y'] : [...new Set(p)]; c.push({ s: b + (py ? BLOK[n.t].fn : js(BLOK[n.t].fn)) + '(' + q.map(p => p === 'r' ? `"${RENKLER[n.r][0]}"` : n[p]).join(', ') + ')' + (py ? '' : ';'), n }); }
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

  const DUR_SOZ = {
    kayayok: 'Önünde kırılacak bir şey yok. Bloğun yerini değiştir.', esyayok: 'Burada bu iş yapılamaz. Karedeki eşyaya ve sayısına bak.', kosulyok: 'Bir koşul boş kaldı. Kutudan birini seç.', fonyok: 'Çağırdığın fonksiyon yazılmamış. Önce onu yaz.',
    yanlismantar: 'Bu mantar listede yok. Koşulu yeniden oku.', balyaeksik: 'Balyaların hepsi palete taşınmadı. Kod biraz daha devam etmeli.'
  };
  const DUR = { ...DUR_SOZ, sonsuz: 1, eksik: 1, yumakyok: 1 };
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
      this.prog.onchange = e => { const s = e.target.closest('select'); if (s) { const n = this.bul(s.dataset.id), p = s.dataset.p; if (p[0] === 'l') n.l[+p.slice(1)] = +s.value; else n[p] = /^-?\d+$/.test(s.value) ? +s.value : s.value; this.yenile(); } };
    }
    yukle(no) {
      this.tur = (this.tur || 0) + 1; this.calisiyor = false; this.no = no; this.adim = ADIM[no]; this.h = oku(this.adim); this.d = DUNYA[this.adim.d];
      this.program = kopya(this.adim.hazir || []); this.hedefKap = null; this.okuma = this.adim.oku ? { i: 0, hata: 0, ust: 0, m: { ...this.h.bas } } : null; this.k.classList.toggle('okuma', !!this.okuma); this.deger();
      this.k.dataset.dunya = this.adim.d; this.gorev.textContent = this.adim.gorev;
      this.dag.innerHTML = this.adim.blok.map(t => `<button type="button" class="b b-${t}" data-t="${t}">${ikon(t)}<span>${BLOK[t].ad}</span></button>`).join('');
      this.ciz(); this.koy(this.h.bas); this.soyle(''); this.yenile();
    }
    soyle(m, tur) { this.mesaj.textContent = m; this.mesaj.dataset.tur = tur || ''; }
    gez(l, f, ust) { for (const n of l) { f(n, l, ust); if (n.b) this.gez(n.b, f, n); if (n.d) this.gez(n.d, f, n); } }
    bul(id) { let r; this.gez(this.program, n => { if (n.id === +id) r = n; }); return r; }
    ekle(t) {
      if (this.calisiyor) return; if (this.okuma) return this.oynat(t);
      if (say(this.program) >= Math.max(20, this.adim.enaz + 8)) return this.soyle('Kod çok uzadı. Tekrar eden kısmı döngüye al.', 'uyari');
      const n = { t, ...(BLOK[t].ilk || {}) }; if (t === 'tekrar') n.n = 3; if (BLOK[t].kap) n.b = []; if (t === 'degil' || BLOK[t].kap === 2) n.d = []; if ('k' in n && this.adim.kosul && this.adim.kosul.length === 1) n.k = this.adim.kosul[0];
      if (t === 'dizi') { let u = 3; this.gez(this.adim.cozum, c => { if (c.t === 'dizi') u = c.l.length; }); n.l = Array(u).fill(1); }
      if (t === 'tekrar' && this.adim.o) n.n = 2; if (t === 'fn1' || t === 'fn2') { if (this.program.some(x => x.t === t)) return this.soyle('Bu fonksiyonu zaten yazdın. İçini doldur, sonra çağır.', 'uyari'); let i = 0; while (this.program[i] && /^fn/.test(this.program[i].t)) i++; this.program.splice(i, 0, n); } else this.kap().push(n); this.soyle(''); this.yenile(); if (n.b) { this.hedefKap = n.id + ':b'; this.yenile(); }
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
        if (!n.b) return `<div class="b b-${n.t}" data-id="${n.id}">${ikon(n.t)}<span>${yazi(n, 1, this.adim)}</span>${sil}</div>`;
        const bas = `<span>${yazi(n, 1, this.adim)}</span>`;
        return `<div class="kap b-${n.t}" data-id="${n.id}"><div class="kb">${ikon(n.t)}${bas}${sil}</div><div class="ki">${liste(n.b)}${yuva(n.id + ':b', !n.b.length)}</div>${n.d ? `<div class="kb"><span>değilse</span></div><div class="ki">${liste(n.d)}${yuva(n.id + ':d', !n.d.length)}</div>` : ''}<div class="ks"></div></div>`;
      }).join('');
      if (this.okuma) return this.okuYaz();
      this.prog.innerHTML = `<div class="b b-basla"><span>başla</span></div>` + liste(this.program) + yuva('', !this.program.length);
      const s = say(this.program); this.sayac.textContent = `${s} blok, hedef ${this.adim.enaz}`;
      if (this.a.degisti) this.a.degisti(this.program, this.adim);
    }
    /* CodeBoo: kod hazır, oyuncu satırları okuyup hareketi kendisi seçer */
    okuYaz(kotu) {
      const { kod: l, iz } = this.adim.oku, o = this.okuma, son = kotu ? iz[o.i] : iz[o.i - 1];
      this.prog.innerHTML = `<ol class="okukod">${l.map((s, i) => `<li${i === son ? ` class="${kotu ? 'bak' : 'suan'}"` : ''}>${s.replace(/</g, '&lt;')}</li>`).join('')}</ol>`;
      const e = this.prog.querySelector('.suan,.bak'); if (e) { const r = e.offsetTop - this.prog.offsetTop; if (r < this.prog.scrollTop || r > this.prog.scrollTop + this.prog.clientHeight - 40) this.prog.scrollTop = r - 40; }
      this.sayac.textContent = `${o.i}/${iz.length} hareket`; if (this.a.degisti) this.a.degisti(this.program, this.adim);
    }
    oynat(t) {
      const o = this.okuma, c = this.adim.cozum, m = o.m; if (o.i >= c.length) return;
      if (c[o.i].t !== t) {
        o.hata++; o.ust++; this.okuYaz(o.ust > 1); this.m.classList.remove('carp'); void this.mr.getBoundingClientRect(); this.m.classList.add('carp');
        this.soyle(o.ust > 1 ? 'Sarı satırı oku, sıra onda.' : 'Kod burada başka bir şey söylüyor. Sıradaki satırı bul.', 'uyari'); if (this.a.denendi) this.a.denendi(this.no, 'yanlis'); return;
      }
      if (t === 'sag' || t === 'sol') m.yon = (m.yon + (t === 'sag' ? 1 : 3)) % 4; else { const k = t === 'hop' ? 2 : 1; m.x += k * DX[m.yon]; m.y += k * DY[m.yon]; }
      o.i++; o.ust = 0; this.m.classList.remove('carp'); this.m.style.transitionDuration = '260ms'; this.koy(m, t !== 'sag' && t !== 'sol'); this.okuYaz(); this.soyle('');
      if (o.i < c.length) return; const y = !o.hata ? 3 : o.hata < 3 ? 2 : 1; this.m.classList.add('sevin'); this.soyle(y === 3 ? 'Kodu hiç şaşmadan okudun.' : `Kod bitti. ${o.hata} kez şaştın, hatasız okursan üç yıldız.`, 'iyi');
      if (this.a.denendi) this.a.denendi(this.no, 'hedef'); if (this.a.bitti) this.a.bitti(this.no, y);
    }
    /* orijinal bölümlerin tahta eşyaları */
    esya(k, e) {
      const g = this.es[k]; if (!g) return; const c = e && e.c, n = e && e.n, ad = !e ? '' : { k: 'kristal', K: '', X: 'gok', f: 'balik', q: 'balik', p: 'penguen', P: 'penguen', w: 'odun', W: 'odun', y: n ? 'ates' : 'kul', Y: n ? 'ates' : 'kul', m: 'misir', d: 'domates', D: n ? 'ham' : 'domates', n: 'm' + n, s: 'balya', h: 'palet', i: 'iksir' + n, a: 'alev' + n }[c];
      const yok = !e || e.bitti || 'kfqwWmds'.includes(c) && !n; g.classList.toggle('alindi', yok); if (yok) return;
      const p = this.a.yol + 'img/', b = c === 'K' ? 86 : c === 'X' ? 60 : c === 'h' ? 78 : c === 's' ? 66 : c === 'p' || c === 'P' ? 66 : 56, u = this.h.duz ? b / 2 - 2 : c === 'K' ? 24 : c === 'h' ? 26 : 14;
      const yaz = c === 'h' ? `${e.dolu || 0}/${n}` : 'KXnia'.includes(c) || c === 'D' || !n ? '' : (c === 'q' || c === 'P') && !e.gor ? '?' : n > 1 || c === 's' ? n : '';
      g.innerHTML = `<image href="${p}${c === 'K' ? 'engel_' + this.adim.d : 'e_' + ad}.webp" x="${-b / 2}" y="${u - b}" width="${b}" height="${b}"/>` + (c === 'h' ? Array.from({ length: Math.min(3, e.dolu || 0) }, (_, i) => `<image href="${p}e_balya.webp" x="${-28 + (i % 2) * 14 - 2}" y="${-46 - i * 15}" width="46" height="46"/>`).join('') : '') +
        (yaz !== '' ? `<g transform="translate(${b / 2 - 3} ${u - b + 9})"><rect x="${yaz.length > 2 ? -17 : -12}" y="-12" width="${yaz.length > 2 ? 34 : 24}" height="24" rx="12"/><text y="6">${yaz}</text></g>` : '');
    }
    xy(x, y) { if (this.h.duz) return [x * 64, y * 64]; return [(x - y) * KW, (x + y) * KH]; }
    el(t, o, ust) { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); (ust || this.svg).append(e); return e; }
    /* değişken ve liste kutusu */
    deger(a) {
      if (this.adim.o) { const g = [...(this.adim.deg || [])]; if (this.adim.blok.some(b => /x$/.test(b))) g.push('x'); this.deg.hidden = !g.length; this.deg.innerHTML = g.map(k => `<span>${k} <b>${a ? a[k === 'x' ? 'x_' : k] : 0}</b></span>`).join(''); return; }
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
      h.ciz.forEach(c => c.tur ? this.sekil(c, this.svg, 1) : this.el('path', { d: `M${c.x0 * B} ${c.y0 * B}L${c.x * B} ${c.y * B}`, fill: 'none', stroke: RENKLER[c.renk][1], 'stroke-opacity': c.renk === 'beyaz' ? .9 : .3, 'stroke-width': this.kalin(c.w), 'stroke-linecap': 'round', class: 'golge' }));
      this.el('circle', { cx: 0, cy: 0, r: 8, fill: '#fff', stroke: d.koyu, 'stroke-width': 3 }); this.izG = this.el('g', {});
      const s = Math.min(1.5, Math.max(.8, Math.max(w / 1.35, hh) / 330)); this.m = this.el('g', { class: 'maymun bocek' }); this.mr = this.el('image', { href: this.a.yol + 'img/k_cizz.webp', x: -30 * s, y: -32 * s, width: 60 * s, height: 64 * s }, this.m); this.ustG = null;
    }
    kalin(w) { return w ? 4 + w * .9 : 9; }
    sekil(c, ust, soluk) {
      const B = this.B, r = RENKLER[c.renk], o = { fill: r[1], class: soluk ? 'golge' : 'sekil', opacity: soluk ? (c.renk === 'beyaz' ? .8 : .28) : 1 }, R = c.cap * B;
      if (c.tur === 'dolgu') return this.el('path', { ...o, d: 'M' + c.p.map(q => `${q[0] * B} ${q[1] * B}`).join('L') + 'Z' }, ust);
      if (c.tur === 'nokta') this.el('circle', { ...o, cx: c.x * B, cy: c.y * B, r: R / 2 }, ust); else this.el('rect', { ...o, x: c.x * B - R / 2, y: c.y * B - R / 2, width: R, height: R, rx: 4 }, ust);
    }
    /* Galaksi Macerası'nın orijinal bölümleri üstten görünen düz tahtadadır, iki gemi olabilir */
    cizDuz() {
      const { h, d, adim } = this, S = 64; this.svg.replaceChildren(); this.svg.setAttribute('viewBox', `-46 -56 ${h.en * S + 28} ${h.boy * S + 42}`); this.svg.setAttribute('aria-label', `${d.ad}: ${adim.ad}. ${h.en} sütun, ${h.boy} satırlık oyun tahtası.`);
      const zemin = this.el('g', {}), rozet = this.el('g', {}), ust = this.el('g', {}); this.ustG = ust; this.es = {}; this.el('rect', { x: -40, y: -36, width: h.en * S + 16, height: h.boy * S + 16, rx: 20, fill: d.kenar }, zemin); this.el('rect', { x: -40, y: -42, width: h.en * S + 16, height: h.boy * S + 14, rx: 20, fill: d.zemin2 }, zemin);
      for (let y = 0; y < h.boy; y++) for (let x = 0; x < h.en; x++) { const k = x + ',' + y; if (!h.kare[k]) continue; this.el('rect', { x: x * S - 30, y: y * S - 30, width: 60, height: 60, rx: 10, fill: (x + y) % 2 ? d.zemin2 : d.zemin }, zemin); this.el('rect', { x: x * S - 25, y: y * S - 25, width: 50, height: 50, rx: 7, fill: 'none', stroke: '#fff', 'stroke-opacity': .45, 'stroke-width': 2, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }, zemin);
        if (h.e[k]) { const g = this.es[k] = this.el('g', { class: 'esya', transform: `translate(${x * S} ${y * S})` }, rozet); this.esya(k, h.e[k]); g.der = 0; } }
      this.izG = this.el('path', { d: '', class: 'iz' }, rozet); this.izG2 = this.el('path', { d: '', class: 'iz2' }, rozet); this.iz = [];
      if (adim.gemi) { this.g2 = this.el('g', { class: 'maymun gemi2' }, ust); this.g2.der = 0; this.el('circle', { r: 31, class: 'halka' }, this.g2); this.el('image', { href: this.a.yol + 'img/e_gemi.webp', x: -31, y: -33, width: 62, height: 62 }, this.g2); } else this.g2 = null;
      this.m = this.el('g', { class: 'maymun' }, ust); if (adim.gemi) this.el('circle', { r: 31, class: 'halka' }, this.m); this.mr = this.el('image', { x: -32, y: -43, width: 64, height: 75 }, this.m);
    }
    ciz() {
      if (this.h.duz) return this.cizDuz(); if (this.h.ciz) { this.svg.replaceChildren(); return this.cizKumas(); }
      const { h, d, adim } = this, w = (h.en + h.boy) * KW, Y = (h.en + h.boy) * KH, p = this.a.yol + 'img/';
      this.svg.replaceChildren(); this.svg.setAttribute('viewBox', `${-h.boy * KW - 14} ${-KH - 74} ${w + 28} ${Y + 74 + 40}`);
      this.svg.setAttribute('aria-label', `${d.ad}: ${adim.ad}. ${h.en} sütun, ${h.boy} satırlık oyun tahtası.`);
      this.es = {}; const zemin = this.el('g', {}), rozet = this.el('g', {}), ust = this.el('g', {}); this.ustG = ust;
      for (let y = 0; y < h.boy; y++) for (let x = 0; x < h.en; x++) {
        const c = h.kare[x + ',' + y]; if (!c) continue; const [a, b] = this.xy(x, y);
        const kose = (k, dy) => `M${a} ${b - KH * k + dy}L${a + KW * k} ${b + dy}L${a} ${b + KH * k + dy}L${a - KW * k} ${b + dy}Z`;
        this.el('path', { d: `M${a - KW} ${b}L${a} ${b + KH}L${a + KW} ${b}v15L${a} ${b + KH + 15}L${a - KW} ${b + 15}Z`, fill: d.kenar }, zemin);
        this.el('path', { d: kose(1, 0), fill: h.o && 'tWY'.includes(c) ? ((x + y) % 2 ? '#B9793B' : '#C78A4A') : (x + y) % 2 ? d.zemin2 : d.zemin }, zemin);
        this.el('path', { d: kose(.84, 0), fill: 'none', stroke: '#fff', 'stroke-opacity': .6, 'stroke-width': 2.4, 'stroke-dasharray': '7 6', 'stroke-linecap': 'round' }, zemin);
        if (h.o) {
          if (h.hedef.x === x && h.hedef.y === y && !adim.donus && !h.balya) this.el('image', { href: p + 'hedef.webp', x: a - 40, y: b - 27, width: 80, height: 54, class: 'hedef', preserveAspectRatio: 'none' }, rozet);
          const k = x + ',' + y; if (h.e[k]) { const g = this.es[k] = this.el('g', { class: 'esya', transform: `translate(${a} ${b})` }, ust); g.der = x + y + (h.oku ? -.1 : .1); this.esya(k, h.e[k]); } continue;
        }
        if (c === 'G') this.el('image', { href: p + 'hedef.webp', x: a - 40, y: b - 27, width: 80, height: 54, class: 'hedef', preserveAspectRatio: 'none' }, rozet);
        if (c === 'o') { const i = this.el('image', { href: p + 'yumak.webp', x: a - 24, y: b - 34, width: 48, height: 48, class: 'yumakc', 'data-k': x + ',' + y }, rozet); i.der = 0; }
        if (c === '#') { const i = this.el('image', { href: `${p}engel_${adim.d}.webp`, x: a - 40, y: b - 54, width: 80, height: 76 }, ust); i.der = x + y; }
      }
      this.izG = this.el('path', { d: '', class: 'iz' }, rozet); this.izG2 = this.el('path', { d: '', class: 'iz2' }, rozet);
      this.m = this.el('g', { class: 'maymun' }, ust);
      this.el('ellipse', { cx: 0, cy: 4, rx: 27, ry: 12, fill: '#000', opacity: .24 }, this.m);
      this.mr = this.el('image', { x: -46, y: -96, width: 92, height: 108 }, this.m); this.yuk = h.balya ? this.el('image', { href: p + 'e_balya.webp', x: -27, y: -128, width: 54, height: 54, style: 'display:none' }, this.m) : null;
      this.iz = [];
    }
    koy(m, iz = true) {
      if (this.h.ciz) {
        const B = this.B; if (m.tip === 'sekil') { this.sekil(m.sekil, this.izG); } if (iz && m.tip === 'ciz' && m.kalem) { const kl = this.kalin(m.w), r = RENKLER[m.renk], d = `M${m.x0 * B} ${m.y0 * B}L${m.x * B} ${m.y * B}`; this.el('path', { d, class: 'iz', style: `stroke:${r[1]};stroke-width:${kl}` }, this.izG); this.el('path', { d, class: 'iz2', style: `stroke:${r[2]};stroke-width:${kl * .4}` }, this.izG); }
        this.m.style.transform = `translate(${m.x * B}px,${m.y * B}px) rotate(${m.yon + 90}deg)`; this.m.style.opacity = m.kalem === false ? .55 : 1; return;
      }
      const [a, b] = this.xy(m.x, m.y); if (this.yuk) this.yuk.style.display = m.elde ? '' : 'none';
      if (this.h.duz) {
        if (this.g2) { const [c, e] = this.xy(m.gx, m.gy); this.g2.style.transform = `translate(${c}px,${e}px)`; this.g2.classList.toggle('etkin', m.gemi === 2); this.m.classList.toggle('etkin', m.gemi !== 2); }
        this.m.style.transform = `translate(${a}px,${b}px)`; this.mr.setAttribute('href', `${this.a.yol}img/k_galaksi_${m.yon === 3 ? 'arka' : 'on'}.webp`); this.mr.setAttribute('transform', m.yon === 0 ? 'scale(-1,1)' : '');
        if (iz && m.gemi !== 2) { this.iz.push([a, b]); const s = 'M' + this.iz.map(p => p.join(' ')).join('L'); this.izG.setAttribute('d', s); this.izG2.setAttribute('d', s); } return;
      }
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
      const tur = ++this.tur, uzun = [...yurut(this.program, this.h)].filter(a => !a.hizli).length, hiz = this.az ? 90 : uzun > 40 ? Math.max(this.adim.o ? 25 : 60, 9000 / uzun) : (this.program.some(n => n.b) ? 270 : 380);
      this.calisiyor = true; this.k.classList.add('calisiyor'); this.cal.disabled = true;
      this.ciz(); this.koy(this.h.bas); this.deger(); this.soyle('Kod çalışıyor'); this.m.style.transitionDuration = Math.min(300, hiz * .85) + 'ms'; let son = 'bos', parca = 0; await bekle(180);
      for (const a of yurut(this.program, this.h)) {
        if (tur !== this.tur) break; son = a.tip;
        if (a.tip === 'hedef' || a.tip === 'desen') break;
        this.isikla(a.dugum.id); if (DUR[a.tip]) break;
        if (a.tip === 'carp') { (this.g2 && a.gemi === 2 ? this.g2 : this.m).classList.add('carp'); break; }
        if (a.tip === 'deger') this.deger(a); if (a.tip === 'topla') { const y = this.svg.querySelector(`[data-k="${a.k}"]`); if (y) y.classList.add('alindi'); }
        if (a.tip === 'esya') { if (a.e) a.e.gor = 1; this.esya(a.k, a.e); this.koy(a, false); if (a.hizli) continue; }
        if (a.tip === 'gemi') this.koy(a, false); if (a.tip === 'yuru' || a.tip === 'ciz' || a.tip === 'sekil' || a.tip === 'kalem') this.koy(a); else if (a.tip === 'don') this.koy(a, false);
        if (a.hizli && ++parca % 4) continue;
        await bekle(a.hizli ? hiz * .4 : a.tip === 'bak' ? hiz * .5 : hiz);
      }
      this.k.classList.remove('calisiyor'); this.cal.disabled = false; if (tur !== this.tur) return;
      this.calisiyor = false; this.isikla(0);
      if (this.a.denendi) this.a.denendi(this.no, son);
      if (son === 'hedef') {
        const s = say(this.program), y = s <= this.adim.enaz ? 3 : s <= this.adim.enaz + 2 ? 2 : 1; this.m.classList.add('sevin');
        const v = this.h.ciz ? 'Desen tamam' : this.h.duz ? 'Bütün kristaller sende' : this.h.balya ? 'Balyalar yerinde' : 'Hedefe ulaştın'; this.soyle(y === 3 ? v + ', hem de kısa kodla.' : `${v}. ${this.adim.enaz} blokla da oluyor.`, 'iyi');
        if (this.a.bitti) this.a.bitti(this.no, y);
      } else this.soyle(({ carp: 'Önü kapalıydı. Son bloğa bak ve düzelt.', sonsuz: 'Aynı yerde dönüp duruyor. Bu döngü hiç bitmez, içindeki blokları değiştir.', eksik: this.adim.o ? 'Hedefe vardın ama yolda iş kaldı. Hepsini bitir.' : 'Hedefe vardın ama yolda yumak kaldı. Hepsini al.', ...DUR_SOZ, yumakyok: 'Burada yumak yok. “Yumağı al” bloğunun yerini değiştir.', desen: this.adim.hazir ? 'Desen tutmadı. Soluk çizgiyle karşılaştır, yanlış bloğu bul.' : 'Desen tutmadı. Soluk çizgiyle senin ipini karşılaştır.' })[son]
        || (this.h.duz ? 'Kod bitti ama kristal kaldı. Biraz daha devam etmeli.' : this.h.ciz ? 'Henüz hiçbir şey çizmedin. “Çiz” bloğu ekle.' : this.adim.hazir ? 'Hedefe varmadı. Hangi blok yanlış?' : 'Hedefe varmadı. Kodun biraz daha devam etmeli.'), 'uyari');
    }
  }
  const yurutBasit = (p, a) => [...yurut(p, oku(a))].filter(o => 'x' in o);
  const K = { DUNYA, ADIM, BLOK, KOSUL, RENKLER, Oyun, yurutBasit, kod, say, sonuc, kopya, ikon, yazi };
  if (typeof module !== 'undefined') module.exports = K; else kok.Codemino = K;
})(typeof window !== 'undefined' ? window : globalThis);
