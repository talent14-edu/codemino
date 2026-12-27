/* Bütün patikalar: 7 oyun + karışık patikalar. Kart ızgarası ve patika sayfası burada çizilir;
   açık patika sayfası, öğrenci ve öğretmen alanı aynı parçaları kullanır. */
(function (K) {
  'use strict';
  const { DUNYA, ADIM } = K, SIRA = ['uzay', 'galaksi', 'kutup', 'ciftlik', 'ali', 'boo', 'cizz'];
  const ACIKLAMA = {
    uzay: 'Mars’ta ilk komutlar: yürü, dön, tekrarla.', galaksi: 'Gemini yönet, kristalleri topla, kodu kısalt.', kutup: 'Balıkları topla, penguenleri besle, döngüleri iç içe kur.', ciftlik: 'Mısır, domates, mantar. Değişken, koşul ve fonksiyon.',
    ali: 'Kâşif Ali odun toplar, ateşi söndürür.', boo: 'Kod hazır gelir, Boo’yu satır satır sen oynatırsın.', cizz: 'Uğur böceği Cizz kodla ip çeker, kumaşa desen işler.'
  };
  const KISI = d => ({ ali: 'dost_ali', boo: 'dost_boo', cizz: 'dost_cizz' })[d] || 'm_' + d;
  const KS = { kod: ['#D3121A', '#5C0710', 'galaksi', 'r_son'], yedi: ['#C94406', '#4A1A05', 'boo', 'yumak7'], dongu: ['#6B4BC4', '#24134F', 'galaksi', 'r_dongu'], karar: ['#2F8A3A', '#123F22', 'ciftlik', 'r_karar'], hata: ['#0F7C94', '#083B4C', 'kutup', 'r_hata'], ek: ['#A3121C', '#4A0A1C', 'uzay', 'r_kisa'] };
  const PATIKA = SIRA.map(d => ({ id: d, tur: 'oyun', ad: DUNYA[d].ad, aciklama: ACIKLAMA[d], renk: DUNYA[d].renk, koyu: DUNYA[d].koyu, sahne: d, kisi: KISI(d), bolum: K.OYUN_BOLUM[d] }))
    .concat(K.KARMA.map(([id, ad, aciklama, b]) => ({ id, tur: 'karma', ad, aciklama, renk: KS[id][0], koyu: KS[id][1], sahne: KS[id][2], kisi: KS[id][3], bolum: b.map(([ad, zorluk, adim]) => ({ ad, zorluk, adim })) })));
  PATIKA.forEach(p => { p.liste = p.bolum.flatMap(b => b.adim); });
  const patika = id => PATIKA.find(p => p.id === id) || PATIKA.find(p => p.id === 'kod');
  /* adımın asıl yeri: ilk 12 Kod Patikası, gerisi kendi oyunu */
  const yer = i => { const p = i < 12 ? patika('kod') : patika(ADIM[i].d).liste.includes(i) ? patika(ADIM[i].d) : patika('ek'); return { p, no: p.liste.indexOf(i) }; };
  const bolumu = (p, no) => { let t = 0; for (let b = 0; b < p.bolum.length; b++) { t += p.bolum[b].adim.length; if (no < t) return b; } return 0; };
  const bas = (p, b) => p.bolum.slice(0, b).reduce((a, x) => a + x.adim.length, 0);
  /* Her bölümün ilk adımı baştan açıktır; içeride adımlar sırayla açılır. */
  const acik = (p, no, y) => { const b = bolumu(p, no); return no === bas(p, b) || !!y[p.liste[no]] || !!y[p.liste[no - 1]]; };
  const biten = (p, y) => p.liste.filter(i => y[i]).length;
  const sirada = (p, y) => p.liste.findIndex(i => !y[i]);
  /* orijinal bölümlerin adımları kendi bölümü içinde numaralıdır */
  const adimNo = (i, n) => { const m = ADIM[i].o && /(\d+)\. adım$/.exec(ADIM[i].ad); return m ? +m[1] : n; };
  const adimAdi = (i, n) => ADIM[i].o ? ADIM[i].ad : `${n}. ${ADIM[i].ad}`;
  const sonYazi = (i, y) => { const a = ADIM[i]; return [['', a.oku ? 'Kod bitti' : a.d === 'cizz' ? 'Desen tamam' : 'Hedefe vardın', 'Çok iyi', a.oku ? 'Şaşmadan okudun' : a.o ? 'Kısa kod' : 'En kısa kod'][y], y === 3 ? 'Üç yıldızın üçü de senin.' : a.oku ? 'Hiç şaşmadan okursan üç yıldız alırsın.' : `${a.enaz} blokla çözersen üç yıldız alırsın.`]; };
  const yildizlar = (n, kok) => `<span class="yz3" role="img" aria-label="${n} yıldız">${[1, 2, 3].map(i => `<img src="${kok}img/yildiz.webp" alt="" class="${i <= n ? '' : 'yok'}">`).join('')}</span>`;

  function kartlar(y, { kok, tur, not }) {
    return `<div class="pkartlar ${tur}">${PATIKA.filter(p => p.tur === tur).map(p => { const b = y ? biten(p, y) : 0, n = p.liste.length;
      return `<a class="pkart" href="#oyun/${p.id}" style="--r:${p.renk};--k:${p.koyu}"><img class="fon" src="${kok}img/sahne_${p.sahne}.webp" alt="" loading="lazy"><img class="kis" src="${kok}img/${p.kisi}.webp" alt="" loading="lazy"><b>${p.ad}</b><span>${p.aciklama}</span><small>${not ? not(p) : b === n ? 'Tamamlandı' : b ? `${b}/${n} adım` : `${p.bolum.length} bölüm, ${n} adım`}</small>${y && b ? `<i style="--o:${b / n}"></i>` : ''}</a>`; }).join('')}</div>`;
  }
  const NOKTA = { 3: [[17, 60], [50, 34], [83, 60]], 4: [[13, 60], [38, 32], [63, 62], [88, 32]] };
  function ip(n) { const p = [[-1, 47], ...n, [114, n[n.length - 1][1] > 45 ? 40 : 56]]; return 'M' + p[0].join(' ') + p.slice(1).map((q, i) => { const o = p[i], m = (o[0] + q[0]) / 2; return `C${m} ${o[1]} ${m} ${q[1]} ${q[0]} ${q[1]}`; }).join(''); }
  /* dörtten çok adım: ip satır satır gidip gelir */
  function yilan(n) {
    const R = n <= 10 ? 2 : 3, C = Math.ceil(n / R), N = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / C), c = i % C; return [9 + 82 * (r % 2 ? C - 1 - c : c) / (C - 1), (r + .5) / R * 100 + (c % 2 ? -3 : 3)]; });
    let s = `M-2 ${N[0][1]}`, o = [-2, N[0][1]]; N.forEach((q, i) => { if (i && i % C === 0) { const x = o[0] + (o[0] > 50 ? 12 : -12); s += `C${x} ${o[1]} ${x} ${q[1]} ${q[0]} ${q[1]}`; } else { const m = (o[0] + q[0]) / 2; s += `C${m} ${o[1]} ${m} ${q[1]} ${q[0]} ${q[1]}`; } o = q; });
    return [N, s];
  }
  /* ayar: {kok, geri, hepsi, isaret(i), dugme(p, b)} */
  function sayfa(p, bno, y, ayar) {
    const s = sirada(p, y); let b = bno ? Math.min(p.bolum.length, Math.max(1, +bno || 1)) - 1 : s < 0 ? 0 : bolumu(p, s); const B = p.bolum[b], ilk = bas(p, b), sik = !NOKTA[B.adim.length], [N, YOL] = sik ? yilan(B.adim.length) : [NOKTA[B.adim.length], ip(NOKTA[B.adim.length])], kok = ayar.kok, I = (n, c) => `<img ${c ? `class="${c}"` : ''} src="${kok}img/${n}.webp" alt="">`;
    const simdi = ayar.hepsi ? -1 : B.adim.findIndex(i => !y[i]), sh = p.id === 'kod' || p.id === 'ek' ? ADIM[B.adim[0]].d : p.sahne, bit = biten(p, y);
    return `<div class="psayfa" style="--r:${p.renk};--k:${p.koyu}">${I('sahne_' + sh, 'fon')}
      <aside><a class="geril" href="${ayar.geri || '#oyunlar'}">← Bütün oyunlar</a><div class="pbas">${I(p.kisi)}<div><h1>${p.ad}</h1><p>${p.aciklama}</p></div></div>
      <nav aria-label="${p.ad} bölümleri">${p.bolum.map((x, j) => { const t = x.adim.filter(i => y[i]).length, n = x.adim.length; return `<a href="#oyun/${p.id}/${j + 1}" ${j === b ? 'aria-current="page"' : ''}><b>${x.ad}</b><small>${x.zorluk}</small><span class="ilmk${n > 6 ? ' cok' : ''}" role="img" aria-label="${n} adımdan ${t} tanesi bitti">${x.adim.map(i => `<i class="${y[i] ? 'd' : ''}"></i>`).join('')}</span></a>`; }).join('')}</nav></aside>
      <section><header><h2>${B.ad}</h2><p>${B.adim.length} adım, ${B.zorluk.toLocaleLowerCase('tr')}</p></header><div class="yol ${sik ? `sik s${N.length <= 10 ? 2 : 3}` : `n${N.length}`}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[['#7d0810', 17], ['#D3121A', 12], ['#ff8d8d', 5]].map((c, i) => `<path d="${YOL}" fill="none" stroke="${c[0]}" stroke-width="${c[1]}" vector-effect="non-scaling-stroke"${i === 2 ? ' stroke-dasharray="4 11"' : ''}/>`).join('')}</svg>` +
      B.adim.map((i, j) => { const a = ADIM[i], no = ilk + j, im = ayar.isaret ? ayar.isaret(i) : '', ac = ayar.hepsi || acik(p, no, y) || im === 'Ödev', y3 = !ayar.hepsi && y[i], e = ac ? 'a' : 'span';
        return `<${e} ${ac ? `href="#adim/${p.id}/${no + 1}"` : 'role="img"'} class="durak${ac ? '' : ' kilit'}${j === simdi ? ' simdi' : ''}" style="left:${N[j][0]}%;top:${N[j][1]}%;--r:${DUNYA[a.d].renk};--k:${DUNYA[a.d].koyu}" title="${a.ad}" aria-label="${a.o ? a.ad : `${no + 1}. adım: ${a.ad}`}${y3 ? `, ${y3} yıldız` : ac ? '' : ', kilitli'}${im ? ', ' + im : ''}">${y3 ? yildizlar(y3, kok) : ''}${ac ? `<b>${sik ? j + 1 : no + 1}</b>` : I('kilit')}${j === simdi ? I(KISI(a.d), 'may') : ''}${sik && !im ? '' : `<span class="et">${sik ? '' : a.ad}${im ? `<em>${im}</em>` : ''}</span>`}</${e}>`; }).join('') + `</div>
      <div class="pdip">${ayar.dugme ? ayar.dugme(p, b, ilk) : simdi >= 0 ? `<a class="btn" href="#adim/${p.id}/${ilk + simdi + 1}">${simdi ? 'Devam et' : 'Bölüme başla'}</a>` : b < p.bolum.length - 1 ? `<a class="btn" href="#oyun/${p.id}/${b + 2}">Sıradaki bölüm</a>` : '<a class="btn" href="#oyunlar">Başka bir oyun seç</a>'}<span>${ayar.hepsi ? '' : `${bit}/${p.liste.length} adım bitti`}</span></div></section></div>`;
  }
  Object.assign(K, { PATIKA, patika, yer, bolumu, bolumBas: bas, acik, biten, sirada, kartlar, patikaSayfa: sayfa, adimNo, adimAdi, sonYazi, KISI, SIRA });
})(window.Codemino);
