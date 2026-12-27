/* Öğrenci ve öğretmen alanının ortak parçaları: kabuk, vitrin, patika haritası, oyun odası, atkı. */
(function (kok) {
  'use strict';
  const { DUNYA, ADIM, Oyun, kod, ikon, kopya, yazi, patika, bolumu, acik } = Codemino, { SIRA } = Okul;
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const I = (n, alt = '') => `<img src="../img/${n}.webp" alt="${alt}">`;
  const yildizlar = n => `<span class="yz3" role="img" aria-label="${n} yıldız">${[1, 2, 3].map(i => `<img src="../img/yildiz.webp" alt="" class="${i <= n ? '' : 'yok'}">`).join('')}</span>`;
  const avatar = a => ({ ali: 'dost_ali', boo: 'dost_boo', cizz: 'dost_cizz' })[a] || 'm_' + a;
  const ekran = () => $('#ekran');

  function kabuk({ rol, menu, ustSag, bildirim }) {
    document.body.className = 'alan ' + rol;
    document.body.innerHTML = `<a class="atla" href="#ekran">İçeriğe geç</a><aside class="yan"><a class="logo" href="../" aria-label="Codemino web sitesi"><img src="../img/logo.webp" alt="Codemino" width="604" height="120"></a>
      <nav aria-label="Menü">${menu.map(([h, ad, ik]) => `<a href="#${h}" data-h="${h}">${I(ik)}<span>${ad}</span></a>`).join('')}</nav>
      <p class="tanitim">Tanıtım sürümü. Sınıf ve öğrenciler örnektir, veriler bu tarayıcıda kalır.</p><button type="button" class="cikis">Çıkış yap</button></aside>
      <div class="govde"><div class="ustsag">${ustSag()}<button type="button" class="zil" aria-expanded="false" aria-controls="bildirim">${I('i_zil')}<i hidden></i><span class="gz">Bildirimler</span></button><button type="button" class="cikis mobil">Çıkış</button><div class="bildirim" id="bildirim" hidden></div></div><main id="ekran" tabindex="-1"></main></div><div class="tost" role="status" aria-live="polite"></div>`;
    $$('.cikis').forEach(b => b.onclick = () => { Okul.cikis(); location.href = '../giris/?rol=' + rol; });
    const z = $('.zil'), kutu = $('#bildirim'), OK = 'codemino.okundu.' + rol; let okundu = ''; try { okundu = localStorage.getItem(OK) || ''; } catch {}
    const tazele = () => { const l = bildirim(), imza = l.map(b => b[0]).join('|'); const n = $('.zil i'); n.hidden = !l.length || imza === okundu; n.textContent = l.length; kutu.innerHTML = `<b>Bildirimler</b>` + (l.map(b => `<a href="#${b[2]}"><strong>${esc(b[0])}</strong><small>${esc(b[1])}</small></a>`).join('') || '<p>Yeni bildirim yok.</p>'); return imza; };
    const ac = a => { kutu.hidden = !a; z.setAttribute('aria-expanded', a); if (a) { okundu = tazele(); try { localStorage.setItem(OK, okundu); } catch {} $('.zil i').hidden = true; } };
    z.onclick = () => ac(kutu.hidden); kutu.onclick = e => { if (e.target.closest('a')) ac(false); };
    document.addEventListener('click', e => { if (!e.target.closest('.ustsag')) ac(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !kutu.hidden) { ac(false); z.focus(); } });
    kabuk.tazele = tazele; tazele();
  }
  function yonlendir(yollar, varsayilan) {
    let ilk = true;
    const git = () => {
      clearInterval(vitrin.sayac); const [h, ...p] = decodeURIComponent(location.hash.slice(1)).split('/'); const f = yollar[h] || yollar[varsayilan], ad = yollar[h] ? h : varsayilan;
      if (oda && $('#oda').open && ad !== 'adim') $('#oda').close();
      f(...p); const m = { oyun: 'oyunlar', adim: /^#oyun/.test(yonlendir.onceki || '') ? 'oyunlar' : 'patika', ders: 'teachtech', 'odev-ver': 'siniflar', odevler: 'siniflar' }[ad] || ad;
      $$('.yan nav a').forEach(a => a.dataset.h === m ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (ad !== 'adim') { yonlendir.onceki = location.hash || '#' + varsayilan; if (!ilk) { scrollTo(0, 0); ekran().focus({ preventScroll: true }); } } ilk = false; kabuk.tazele();
    };
    addEventListener('hashchange', git); git(); yonlendir.git = git;
  }
  function tost(m) { const t = $('.tost'); t.textContent = m; t.classList.add('var'); clearTimeout(tost.s); tost.s = setTimeout(() => t.classList.remove('var'), 3600); }
  function kutu(icerik, kur, sinif = '') {
    const d = document.createElement('dialog'); d.className = 'kutu ' + sinif; d.innerHTML = `<button type="button" class="kapat" data-kapat aria-label="Kapat">×</button>` + icerik; document.body.append(d);
    d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d || e.target.closest('[data-kapat]')) d.close(); }; if (kur) kur(d); d.showModal(); return d;
  }

  /* vitrin: 6 saniyede bir döner, üstüne gelince ya da odaklanınca durur */
  function vitrin(kap, s) {
    kap.classList.add('vitrin'); kap.setAttribute('aria-roledescription', 'karusel');
    kap.innerHTML = s.map((x, i) => `<article class="${i ? '' : 'var'}" ${i ? 'inert' : ''} style="--k:${x.koyu}"><img class="fon" src="../img/${x.fon}.webp" alt=""><div><small>${x.ust}</small><h2>${x.baslik}</h2><p>${x.metin}</p>${x.git ? `<a class="btn" href="#${x.git}">${x.dugme}</a>` : ''}</div>${x.kisi ? `<img class="kis" src="../img/${x.kisi}.webp" alt="">` : ''}</article>`).join('') + `<div class="nokta">${s.map((x, i) => `<button type="button" aria-label="${i + 1}. kart: ${x.ust}" aria-pressed="${!i}"></button>`).join('')}</div>`;
    let no = 0, dur = false; const goster = n => { no = n; $$('article', kap).forEach((a, i) => { a.classList.toggle('var', i === n); a.inert = i !== n; }); $$('.nokta button', kap).forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };
    $$('.nokta button', kap).forEach((b, i) => b.onclick = () => goster(i));
    kap.onmouseenter = kap.onfocusin = () => dur = true; kap.onmouseleave = kap.onfocusout = () => dur = false;
    clearInterval(vitrin.sayac); if (s.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) vitrin.sayac = setInterval(() => dur || document.hidden || goster((no + 1) % s.length), 6000);
  }

  /* atkı: her biten adım üç sıra ilmek, yıldızlar sarı ilmek */
  const RENK = { uzay: '#E0602A', galaksi: '#7B5AD6', kutup: '#1391AC', ciftlik: '#3E9B48', ali: '#8A9A35', boo: '#D3313B', cizz: '#9A3DB8' };
  function atki(o, { yatay } = {}) {
    const S = 10, w = 15, h = 11, B = 3 * h, G = S * w, biten = Okul.biten(o), v = (x, y, r) => `<path d="M${x + 2} ${y}q5 3 5.5 11M${x + w - 2} ${y}q-5 3-5.5 11" stroke="${r}"/>`;
    let ic = '', y = 14; for (let s = 0; s < 9; s++) ic += `<path d="M${s * 17 + 7} 14v-12" stroke="#D3121A" stroke-width="5"/>`;
    ADIM.slice(0, 12).forEach((a, i) => {
      if (!o.yildiz[i]) return; const r = RENK[a.d]; let g = `<rect y="${y}" width="${G}" height="${B}" fill="${DUNYA[a.d].koyu}"/>`;
      for (let sr = 0; sr < 3; sr++) for (let c = 0; c < S; c++) g += v(c * w, y + sr * h, sr === 1 && [2, 5, 8].slice(0, o.yildiz[i]).includes(c) ? '#FFC629' : r);
      ic += `<g><title>${i + 1}. ${a.ad}, ${o.yildiz[i]} yıldız</title>${g}</g>`; y += B;
    });
    const son = y; ic += `<g><rect x="-16" y="${son + 3}" width="${G + 32}" height="8" rx="4" fill="#C98B4B"/><circle cx="${G + 16}" cy="${son + 7}" r="8" fill="#9A5E26"/>${Array.from({ length: S }, (_, c) => `<path d="M${c * w + 3} ${son + 2}q4.500 16 9 0" stroke="#D3121A" stroke-width="4"/>`).join('')}</g>`;
    const kalan = 12 - biten; if (kalan) ic += `<rect x="2" y="${son + 18}" width="${G - 4}" height="${kalan * B - 4}" rx="6" fill="none" stroke="#b9a7bd" stroke-width="2.500" stroke-dasharray="7 7"/>`;
    const H = 14 + 12 * B + 22; return `<svg class="atki${yatay ? ' yatay' : ''}" viewBox="${yatay ? `0 0 ${H} ${G + 36}` : `-18 0 ${G + 44} ${H}`}" role="img" aria-label="Atkı: 12 sıradan ${biten} tanesi örüldü"><g fill="none" stroke-width="5.500" stroke-linecap="round"${yatay ? ` transform="translate(0 ${G + 18}) rotate(-90)"` : ''}>${ic}</g></svg>`;
  }

  /* patika haritası: dört dünya, tek ip */
  const YER = [[[27, 27], [71, 51], [30, 77]], [[30, 77], [71, 51], [27, 27]]];
  const IP = ['M-4 24C10 24 14 27 27 27C60 27 78 34 71 51C64 66 26 58 30 77C34 90 84 76 104 76', 'M-4 76C10 76 14 80 30 77C70 72 80 66 71 51C62 38 24 42 27 27', 'C32 14 84 24 104 24'];
  function harita(o, { hepsi, isaret = () => '' } = {}) {
    const s = o ? Okul.siradaki(o) : -1;
    return `<div class="harita">${SIRA.map((d, u) => `<section style="--r:${DUNYA[d].renk};--k:${DUNYA[d].koyu}"><img class="fon" src="../img/sahne_${d}.webp" alt=""><h2>${DUNYA[d].ad.split(' ')[0]}<small>${DUNYA[d].konu}</small></h2><div class="yol"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[['#7d0810', 15], ['#D3121A', 10], ['#ff8d8d', 4]].map((c, i) => `<path d="${u === 1 ? IP[1] + IP[2] : IP[u % 2]}" fill="none" stroke="${c[0]}" stroke-width="${c[1]}" vector-effect="non-scaling-stroke"${i === 2 ? ' stroke-dasharray="4 11"' : ''}/>`).join('')}</svg>` +
      YER[u % 2].map(([x, y], j) => { const i = u * 3 + j, a = ADIM[i], y3 = o && o.yildiz[i], im = isaret(i), ac = hepsi || acik(patika('kod'), i, o ? o.yildiz : {}) || im === 'Ödev';
        return `<${ac ? `a href="#adim/kod/${i + 1}"` : 'span'} class="durak${ac ? '' : ' kilit'}${i === s ? ' simdi' : ''}" style="left:${x}%;top:${y}%" ${ac ? '' : 'role="img"'} aria-label="${i + 1}. adım: ${a.ad}${y3 ? `, ${y3} yıldız` : ac ? '' : ', kilitli'}${im ? ', ' + im : ''}">${y3 ? yildizlar(y3) : ''}${ac ? `<b>${i + 1}</b>` : I('kilit')}${i === s ? `<img class="may" src="../img/m_${d}.webp" alt="">` : ''}<span class="et">${a.ad}${im ? `<em>${im}</em>` : ''}</span></${ac ? 'a' : 'span'}>`; }).join('') + '</div></section>').join('')}</div>`;
  }

  /* aynı kodun üç dildeki hâli */
  function bloklar(l) { return l.map(n => !n.b ? `<div class="b b-${n.t}" data-id="${n.id}">${ikon(n.t)}<span>${yazi(n)}</span></div>` : `<div class="kap b-${n.t}" data-id="${n.id}"><div class="kb">${ikon(n.t)}<span>${yazi(n)}</span></div><div class="ki">${bloklar(n.b)}</div>${n.d ? `<div class="kb"><span>değilse</span></div><div class="ki">${bloklar(n.d)}</div>` : ''}<div class="ks"></div></div>`).join(''); }
  const metin = (p, d) => kod(p, d).map(c => `<span${c.n ? ` data-id="${c.n.id}"` : ''}>${esc(c.s)}</span>`).join('') || '<span class="bosk">Blok ekledikçe kod burada yazılır.</span>';

  /* oyun odası */
  let oda = null, no = 0, p = null, sira = 0, oyun = null, dil = '';
  function odaKur(ayar) {
    const d = document.createElement('dialog'); d.id = 'oda'; d.setAttribute('aria-labelledby', 'odaAd');
    d.innerHTML = `<img class="fon" alt=""><div class="oust"><button type="button" class="geri">← Geri</button><h2 id="odaAd"></h2><span class="konu"></span><div class="araclar">${ayar.cozum ? '<button type="button" class="coz">Çözümü göster</button>' : ''}<button type="button" data-dil="py" aria-pressed="false">Python</button><button type="button" data-dil="js" aria-pressed="false">JavaScript</button></div></div>
      <div class="oic"><div id="oyun"></div><aside class="kodpen" hidden><b></b><pre tabindex="0" aria-label="Kodun yazılı hâli"></pre></aside></div><div class="son" hidden><div></div></div>`;
    document.body.append(d); oda = ayar;
    const yazDil = () => { $('.kodpen', d).hidden = !dil; $$('[data-dil]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.dil === dil)); if (dil) { $('.kodpen b', d).textContent = dil === 'py' ? 'Python' : 'JavaScript'; $('.kodpen pre', d).innerHTML = metin(oyun.program, dil); } };
    oyun = new Oyun($('#oyun', d), { yol: '../', degisti() { if (oyun) yazDil(); }, satir(id) { $$('.kodpen .suan', d).forEach(e => e.classList.remove('suan')); if (id) $$(`.kodpen [data-id="${id}"]`, d).forEach(e => e.classList.add('suan')); },
      denendi: ayar.denendi, bitti(i, y) { const ek = ayar.bitti ? ayar.bitti(i, y, kopya(oyun.program)) : ''; setTimeout(() => { if (!d.open || no !== i) return; const s = $('.son', d); s.firstElementChild.innerHTML = `${yildizlar(y)}<h2>${Codemino.sonYazi(i, y)[0]}</h2><p>${Codemino.sonYazi(i, y)[1]}</p>${ek || ''}<div class="dug">${sira < p.liste.length - 1 ? `<a class="btn" href="#adim/${p.id}/${sira + 2}">${bolumu(p, sira) === bolumu(p, sira + 1) ? 'Sıradaki adım' : 'Sıradaki bölüm'}</a>` : '<button type="button" class="btn" data-bitir>Patikaya dön</button>'}<button type="button" class="btn acik" data-tekrar>Yeniden dene</button></div>`; s.hidden = false; $('.btn', s).focus(); }, 1300); } });
    d.onclick = e => { const t = e.target.closest('[data-dil],.coz,.geri,[data-tekrar],[data-bitir]'); if (!t) return;
      if (t.dataset.dil) { dil = dil === t.dataset.dil ? '' : t.dataset.dil; yazDil(); }
      else if (t.matches('.coz')) { if (ADIM[no].oku) { oyun.okuYaz(1); return oyun.soyle('Sıra sarı satırda.'); } oyun.yukle(no); oyun.program = kopya(ADIM[no].cozum); oyun.yenile(); oyun.soyle('Çözüm hazır. Çalıştır’a basıp birlikte izleyin.'); }
      else if (t.matches('[data-tekrar]')) { $('.son', d).hidden = true; oyun.yukle(no); } else d.close(); };
    d.onclose = () => { oyun.tur++; if (/^#adim/.test(location.hash)) location.hash = yonlendir.onceki || '#patika'; };
  }
  function odaAc(pid, s) {
    const d = $('#oda'); p = patika(pid); sira = s; no = p.liste[s]; const a = ADIM[no]; if (yonlendir.onceki && /^#oyun/.test(yonlendir.onceki)) yonlendir.onceki = `#oyun/${p.id}/${bolumu(p, s) + 1}`;
    $('.son', d).hidden = true; $('#odaAd').textContent = Codemino.adimAdi(no, s + 1); $$('[data-dil]', d).forEach(b => b.hidden = !!a.oku); if (a.oku) dil = ''; $('.konu', d).textContent = `${p.ad}, ${a.konu.toLocaleLowerCase('tr')}`; $('.fon', d).src = `../img/sahne_${a.d}.webp`;
    if (!d.open) d.showModal(); oyun.yukle(no); d.scrollTop = 0;
  }
  function oyunlar(baslik, alt, y, not) {
    const k = tur => Codemino.kartlar(y, { kok: '../', tur, not });
    ekran().innerHTML = `<header class="bas"><h1>${baslik}</h1><p>${alt}</p></header>${k('oyun')}<h2 class="karmab">Karışık patikalar</h2>${k('karma')}`;
  }
  /* adres "adim/5" (Kod Patikası) ya da "adim/uzay/5" olabilir */
  const adres = (a, b) => { const q = patika(b === undefined ? 'kod' : a), n = Math.max(0, Math.min(q.liste.length - 1, (+(b === undefined ? a : b) || 1) - 1)); return [q, n]; };
  kok.Alan = { $, $$, esc, I, yildizlar, avatar, ekran, kabuk, yonlendir, tost, kutu, vitrin, atki, harita, bloklar, metin, odaKur, odaAc, oyunlar, adres, RENK };
})(window);
