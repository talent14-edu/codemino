/* Codemino oyun motoru: ana sayfa ve patika aynı motoru kullanır.
   Yönler: 0 = sağ alt, 1 = sol alt, 2 = sol üst, 3 = sağ üst. Sağa dön = +1.
   Harita: S başlangıç, G hedef, # engel, . zemin, boşluk = zemin yok. */
(function (kok) {
  'use strict';
  const I = () => ({ t: 'ileri' }), SAG = () => ({ t: 'sag' }), SOL = () => ({ t: 'sol' });
  const T = (n, ...b) => ({ t: 'tekrar', n, b }), E = (...b) => ({ t: 'eger', b }), D = (b, d) => ({ t: 'degil', b, d });

  const DUNYA = {
    uzay:    { ad: 'Uzay Macerası',    konu: 'Hareketler',        renk: '#C8431B', koyu: '#4A1226', zemin: '#E98A4F', zemin2: '#DD7638', kenar: '#A84A1C' },
    galaksi: { ad: 'Galaksi Macerası', konu: 'Döngüler',          renk: '#6B4BC4', koyu: '#24134F', zemin: '#B9ABDD', zemin2: '#A796D3', kenar: '#6D5BA3' },
    kutup:   { ad: 'Kutup Macerası',   konu: 'İç içe döngüler',   renk: '#0F7C94', koyu: '#083B4C', zemin: '#E4F2F8', zemin2: '#CBE4EF', kenar: '#7FAFC4' },
    ciftlik: { ad: 'Çiftlik Macerası', konu: 'Koşullu ifadeler',  renk: '#2F8A3A', koyu: '#123F22', zemin: '#8CC859', zemin2: '#79B948', kenar: '#4C8530' }
  };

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
    degil:  { ad: 'eğer / değilse', kap: 1 }
  };
  const IKON = {
    ileri: '<path d="M4 12h14M13 6l6 6-6 6"/>', sag: '<path d="M6 19v-6a6 6 0 0 1 6-6h7M15 3l4 4-4 4"/>', sol: '<path d="M18 19v-6a6 6 0 0 0-6-6H5M9 3 5 7l4 4"/>',
    tekrar: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>', eger: '<path d="M12 3v7M12 10 5 20M12 10l7 10"/>', degil: '<path d="M12 3v7M12 10 5 20M12 10l7 10"/>'
  };
  const ikon = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[t]}</svg>`;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  const kopya = p => JSON.parse(JSON.stringify(p));
  const say = p => p.reduce((a, k) => a + 1 + (k.b ? say(k.b) : 0) + (k.d ? say(k.d) : 0), 0);

  function oku(adim) {
    const kare = {}; let bas, hedef;
    adim.harita.forEach((s, y) => [...s].forEach((c, x) => {
      if (c === ' ') return; kare[x + ',' + y] = c;
      if (c === 'S') bas = { x, y, yon: adim.yon }; if (c === 'G') hedef = { x, y };
    }));
    return { kare, bas, hedef, en: Math.max(...adim.harita.map(s => s.length)), boy: adim.harita.length };
  }
  /* Kodu adım adım yürütür; her adım {tip, dugum, x, y, yon} */
  function* yurut(program, h) {
    const m = { ...h.bas }; let sinir = 0;
    const kapali = () => { const k = h.kare[(m.x + DX[m.yon]) + ',' + (m.y + DY[m.yon])]; return !k || k === '#'; };
    function* blok(liste) {
      for (const n of liste) {
        if (++sinir > 500) return 'dur';
        if (n.t === 'ileri') {
          if (kapali()) { yield { tip: 'carp', dugum: n, ...m }; return 'dur'; }
          m.x += DX[m.yon]; m.y += DY[m.yon]; yield { tip: 'yuru', dugum: n, ...m };
          if (m.x === h.hedef.x && m.y === h.hedef.y) { yield { tip: 'hedef', dugum: n, ...m }; return 'dur'; }
        } else if (n.t === 'sag' || n.t === 'sol') { m.yon = (m.yon + (n.t === 'sag' ? 1 : 3)) % 4; yield { tip: 'don', dugum: n, ...m }; }
        else if (n.t === 'tekrar') { for (let i = 0; i < n.n; i++) if ((yield* blok(n.b)) === 'dur') return 'dur'; }
        else { const k = kapali(); yield { tip: 'bak', dugum: n, kapali: k, ...m }; if ((yield* blok(k ? n.b : (n.d || []))) === 'dur') return 'dur'; }
      }
    }
    yield* blok(program);
  }
  function sonuc(program, adim) { let s = { tip: 'bos' }; for (const a of yurut(program, oku(adim))) s = a; return s.tip; }

  function kod(program, dil) {
    const c = [], py = dil === 'py';
    const git = (l, g) => {
      const b = '    '.repeat(g);
      if (!l.length && py) c.push({ s: b + 'pass' });
      l.forEach(n => {
        if (n.t === 'tekrar') { const v = 'ijkmn'[g] || 'n'; c.push({ s: b + (py ? `for ${v} in range(${n.n}):` : `for (let ${v} = 0; ${v} < ${n.n}; ${v}++) {`), n }); git(n.b, g + 1); if (!py) c.push({ s: b + '}' }); }
        else if (n.b) { c.push({ s: b + (py ? 'if onu_kapali():' : 'if (onuKapali()) {'), n }); git(n.b, g + 1); if (n.d) { c.push({ s: b + (py ? 'else:' : '} else {') }); git(n.d, g + 1); } if (!py) c.push({ s: b + '}' }); }
        else c.push({ s: b + BLOK[n.t][py ? 'py' : 'js'], n });
      });
    };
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
      kutu.innerHTML = `<div class="tahta"><svg role="img"></svg><p class="mesaj" role="status"></p></div>
        <div class="masa"><p class="gorev"></p><div class="dagarcik" role="group" aria-label="Kod blokları"></div>
        <div class="program" aria-label="Senin kodun"></div>
        <div class="alt"><button type="button" class="cal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span>Çalıştır</span></button><button type="button" class="temizle">Baştan</button><span class="sayac"></span></div></div>`;
      const q = s => kutu.querySelector(s);
      this.svg = q('svg'); this.mesaj = q('.mesaj'); this.gorev = q('.gorev'); this.dag = q('.dagarcik'); this.prog = q('.program'); this.cal = q('.cal'); this.sayac = q('.sayac');
      this.cal.onclick = () => this.calistir();
      q('.temizle').onclick = () => this.yukle(this.no);
      this.dag.onclick = e => { const b = e.target.closest('[data-t]'); if (b) this.ekle(b.dataset.t); };
      this.prog.onclick = e => this.tikla(e);
      this.prog.onchange = e => { const s = e.target.closest('select'); if (s) { this.bul(s.dataset.id).n = +s.value; this.yenile(); } };
    }
    yukle(no) {
      this.tur = (this.tur || 0) + 1; this.calisiyor = false; this.no = no; this.adim = ADIM[no]; this.h = oku(this.adim); this.d = DUNYA[this.adim.d];
      this.program = kopya(this.adim.hazir || []); this.hedefKap = null;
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
      const n = { t }; if (t === 'tekrar') { n.n = 3; n.b = []; } if (t === 'eger') n.b = []; if (t === 'degil') { n.b = []; n.d = []; }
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
        if (!n.b) return `<div class="b b-${n.t}" data-id="${n.id}">${ikon(n.t)}<span>${BLOK[n.t].ad}</span>${sil}</div>`;
        const bas = n.t === 'tekrar' ? `<label><select data-id="${n.id}" aria-label="Tekrar sayısı">${Array.from({ length: 20 }, (_, i) => `<option${i + 1 === n.n ? ' selected' : ''}>${i + 1}</option>`).join('')}</select> kez tekrar</label>` : '<span>eğer önü kapalıysa</span>';
        return `<div class="kap b-${n.t}" data-id="${n.id}"><div class="kb">${ikon(n.t)}${bas}${sil}</div><div class="ki">${liste(n.b)}${yuva(n.id + ':b', !n.b.length)}</div>${n.d ? `<div class="kb"><span>değilse</span></div><div class="ki">${liste(n.d)}${yuva(n.id + ':d', !n.d.length)}</div>` : ''}<div class="ks"></div></div>`;
      }).join('');
      this.prog.innerHTML = `<div class="b b-basla"><span>başla</span></div>` + liste(this.program) + yuva('', !this.program.length);
      const s = say(this.program); this.sayac.textContent = `${s} blok, hedef ${this.adim.enaz}`;
      if (this.a.degisti) this.a.degisti(this.program, this.adim);
    }
    xy(x, y) { return [(x - y) * KW, (x + y) * KH]; }
    el(t, o, ust) { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); (ust || this.svg).append(e); return e; }
    ciz() {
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
        if (c === '#') { const i = this.el('image', { href: `${p}engel_${adim.d}.webp`, x: a - 40, y: b - 54, width: 80, height: 76 }, ust); i.der = x + y; }
      }
      this.izG = this.el('path', { d: '', class: 'iz' }, rozet); this.izG2 = this.el('path', { d: '', class: 'iz2' }, rozet);
      this.m = this.el('g', { class: 'maymun' }, ust);
      this.el('ellipse', { cx: 0, cy: 4, rx: 27, ry: 12, fill: '#000', opacity: .24 }, this.m);
      this.mr = this.el('image', { x: -46, y: -96, width: 92, height: 108 }, this.m);
      this.iz = [];
    }
    koy(m, iz = true) {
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
      const tur = ++this.tur, hiz = this.az ? 90 : (this.program.some(n => n.b) ? 270 : 380);
      this.calisiyor = true; this.k.classList.add('calisiyor'); this.cal.disabled = true;
      this.ciz(); this.koy(this.h.bas); this.soyle('Kod çalışıyor'); let son = 'bos'; await bekle(180);
      for (const a of yurut(this.program, this.h)) {
        if (tur !== this.tur) break; son = a.tip;
        if (a.tip === 'hedef') break;
        this.isikla(a.dugum.id);
        if (a.tip === 'carp') { this.m.classList.add('carp'); break; }
        if (a.tip === 'yuru') this.koy(a); else if (a.tip === 'don') this.koy(a, false);
        await bekle(a.tip === 'bak' ? hiz * .5 : hiz);
      }
      this.k.classList.remove('calisiyor'); this.cal.disabled = false; if (tur !== this.tur) return;
      this.calisiyor = false; this.isikla(0);
      if (this.a.denendi) this.a.denendi(this.no, son);
      if (son === 'hedef') {
        const s = say(this.program), y = s <= this.adim.enaz ? 3 : s <= this.adim.enaz + 2 ? 2 : 1; this.m.classList.add('sevin');
        this.soyle(y === 3 ? 'Hedefe ulaştın, hem de en kısa kodla.' : `Hedefe ulaştın. ${this.adim.enaz} blokla da oluyor.`, 'iyi');
        if (this.a.bitti) this.a.bitti(this.no, y);
      } else this.soyle(son === 'carp' ? 'Önü kapalıydı. Son bloğa bak ve düzelt.' : this.adim.hazir ? 'Hedefe varmadı. Hangi blok yanlış yöne götürüyor?' : 'Hedefe varmadı. Kodun biraz daha devam etmeli.', 'uyari');
    }
  }
  const K = { DUNYA, ADIM, BLOK, Oyun, kod, say, sonuc, kopya, ikon };
  if (typeof module !== 'undefined') module.exports = K; else kok.Codemino = K;
})(typeof window !== 'undefined' ? window : globalThis);
