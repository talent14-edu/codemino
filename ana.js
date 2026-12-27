{
const { DUNYA, ADIM, Oyun, kod, ikon, yazi } = Codemino, $ = s => document.querySelector(s);
const SIRA = ['uzay', 'galaksi', 'kutup', 'ciftlik'];

/* hero */
const hero = $('.hero'); let dunya = 'uzay', no = 0; const biten = new Set();
SIRA.forEach((d, i) => { const g = new Image(); g.alt = ''; g.dataset.d = d; if (i) g.loading = 'lazy'; else g.fetchPriority = 'high'; g.src = `img/sahne_${d}.webp`; hero.prepend(g); });
$('#dunyalar').innerHTML = SIRA.map(d => `<button type="button" data-d="${d}"><img src="img/m_${d}.webp" alt="" width="700" height="1000">${DUNYA[d].ad.split(' ')[0]}</button>`).join('');
let sonKod = null;
const oyun = new Oyun($('#oyun'), {
  bitti(n) { biten.add(n); asama(); },
  degisti(p, a) { sonKod = p; dilYaz(p.length ? p : ADIM[9].cozum, !p.length); },
  satir(id) { if (!satirda) isik(id); }
});
function asama() {
  $('#asamalar').innerHTML = ADIM.slice(0, 12).map((a, i) => a.d === dunya ? `<button type="button" data-n="${i}" aria-pressed="${i === no}" class="${biten.has(i) ? 'tamam' : ''}" aria-label="${a.ad}" title="${a.ad}">${i % 3 + 1}</button>` : '').join('');
}
function git(d, n) {
  dunya = d; no = n; hero.querySelectorAll(':scope>img').forEach(i => i.classList.toggle('var', i.dataset.d === d));
  document.querySelectorAll('#dunyalar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === d));
  $('#ipucu').textContent = `${DUNYA[d].ad}: ${DUNYA[d].konu.toLocaleLowerCase('tr')}`; asama(); oyun.yukle(n);
}
$('#dunyalar').onclick = e => { const b = e.target.closest('button'); if (b) git(b.dataset.d, SIRA.indexOf(b.dataset.d) * 3); };
$('#asamalar').onclick = e => { const b = e.target.closest('button'); if (b) git(dunya, +b.dataset.n); };

/* üç dil */
let satirda = 0;
function dilYaz(p, ornek) {
  p = p.map ? p : []; let id = 0; const num = l => l.forEach(n => { n.id = ++id; if (n.b) num(n.b); if (n.d) num(n.d); }); if (ornek) { p = Codemino.kopya(p); num(p); }
  const bl = l => l.map(n => !n.b ? `<div class="b b-${n.t}" data-id="${n.id}">${ikon(n.t)}<span>${yazi(n)}</span></div>` : `<div class="kap b-${n.t}" data-id="${n.id}"><div class="kb">${ikon(n.t)}<span>${yazi(n)}</span></div><div class="ki">${bl(n.b)}</div>${n.d ? `<div class="kb"><span>değilse</span></div><div class="ki">${bl(n.d)}</div>` : ''}<div class="ks"></div></div>`).join('');
  $('#dBlok').innerHTML = bl(p);
  for (const [d, e] of [['py', '#dPy'], ['js', '#dJs']]) $(e).replaceChildren(...kod(p, d).map(c => { const s = document.createElement('span'); s.textContent = c.s; if (c.n) s.dataset.id = c.n.id; return s; }));
  $('#dilNot').textContent = ornek ? 'Tahtada henüz blok yok. Bu örnek, Çiftlik’teki “Önün kapalıysa” adımından.' : 'Tahtadaki kodun burada.';
}
function isik(id) { document.querySelectorAll('.uc .suan').forEach(e => e.classList.remove('suan')); if (id) document.querySelectorAll(`.uc [data-id="${id}"]`).forEach(e => e.classList.add('suan')); }
$('#satirsatir').onclick = async e => {
  const t = ++satirda, l = [...document.querySelectorAll('#dPy [data-id]')].map(x => x.dataset.id);
  for (const id of l) { if (t !== satirda) return; isik(id); await new Promise(r => setTimeout(r, 650)); }
  if (t === satirda) { isik(0); satirda = 0; }
};

/* oyunlar: kart açılınca bölümler, bölüme dokununca o patika */
const { PATIKA, patika } = Codemino;
const li = p => p.bolum.map((b, i) => `<li><a href="patika/#oyun/${p.id}/${i + 1}">${b.ad}<small>${b.zorluk}</small></a></li>`).join('');
const serit = $('#serit');
serit.innerHTML = SIRA.map((d, i) => { const p = patika(d); return `<article class="${i ? '' : 'acik'}" style="--r:${p.renk};--k:${p.koyu}"><img class="fon" src="img/sahne_${d}.webp" alt="" loading="lazy"><img class="kis" src="img/m_${d}.webp" alt="" loading="lazy"><button type="button" aria-expanded="${!i}">${p.ad}</button><div class="ayr"><h3>${p.ad}</h3><p>${p.aciklama}</p><ul>${li(p)}</ul></div></article>`; }).join('');
serit.onclick = e => { const b = e.target.closest('button'); if (!b) return; serit.querySelectorAll('article').forEach(a => { const s = a === b.parentElement; a.classList.toggle('acik', s); a.querySelector('button').setAttribute('aria-expanded', s); }); };
$('#dostlar').innerHTML = ['ali', 'boo', 'cizz'].map(d => { const p = patika(d); return `<article class="dost" style="--r:${p.renk}"><img src="img/dost_${d}.webp" alt="" loading="lazy"><div><h3>${p.ad}</h3><p>${p.aciklama}</p><ul>${li(p)}</ul></div></article>`; }).join('');
$('#karma').innerHTML = Codemino.kartlar(null, { kok: '', tur: 'karma' }).replaceAll('href="#oyun/', 'href="patika/#oyun/');

/* patika önizleme: ilk altı adım, bükümlü ip */
const P = [[90, 90], [300, 70], [505, 130], [560, 320], [350, 350], [140, 400]];
let yol = `M${P[0]}`; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i]; yol += i === 3 ? `C${a + 150} ${b + 10} ${c + 110} ${d - 60} ${c} ${d}` : `C${(a + c) / 2} ${b + (i % 2 ? -50 : 50)} ${(a + c) / 2} ${d + (i % 2 ? 50 : -50)} ${c} ${d}`; }
let ilerleme = {}; try { ilerleme = JSON.parse(localStorage.getItem('codemino.patika') || '{}'); } catch {}
$('#yol').innerHTML = `<svg viewBox="0 0 660 500" aria-hidden="true"><path d="${yol}C40 430 40 480 20 520" fill="none" stroke="#9E0B14" stroke-width="17" stroke-linecap="round"/><path d="${yol}C40 430 40 480 20 520" fill="none" stroke="#D3121A" stroke-width="12" stroke-linecap="round"/><path d="${yol}C40 430 40 480 20 520" fill="none" stroke="#ff8d8d" stroke-width="5" stroke-dasharray="4 11" stroke-linecap="round"/></svg>` +
  P.map(([x, y], i) => { const a = ADIM[i], w = DUNYA[a.d], k = !Codemino.acik(patika('kod'), i, ilerleme.yildiz || {}); return `<a class="durak${k ? ' kilit' : ''}" href="patika/#adim/kod/${i + 1}" style="left:${x / 6.6}%;top:${y / 5}%;--r:${w.renk};--k:${w.koyu}">${k ? '<img src="img/kilit.webp" alt="Kilitli:">' : `<b>${i + 1}</b>`}<span class="et">${a.ad}</span></a>`; }).join('');

/* öğretmen örneği */
$('#sinif').innerHTML = [['Defne', 5, 4, 2], ['Kerem', 4, 3, 1], ['Zeynep', 5, 5, 2], ['Ali Efe', 3, 2, 3]].map(s => `<tr><td>${s[0]}</td>${s.slice(1).map(n => `<td><span class="ilm" role="img" aria-label="5 üzerinden ${n}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'd' : ''}"></i>`).join('')}</span></td>`).join('')}</tr>`).join('');

$('#ag').innerHTML = [['okumino.app', '<img src="img/l_okumino.webp" alt="Okumino">', 'Türkçe okuma'], ['readmino.app', 'Readmino', 'İngilizce okuma'], ['bilgin.app', '<img src="img/l_bilgin.webp" alt="Bilgin">', 'Maarif temalı dersler'], ['ai-galaxy.app', 'AI-GALAXY', 'Yapay zekâ okuryazarlığı'], ['talent14.com', 'Talent14', 'Dijital beceri seti'], ['talentcup.org', 'TalentCup', 'Öğrenci yarışmaları']].map(a => `<a href="https://${a[0]}"><span class="lg">${a[1]}</span>${a[2]}</a>`).join('');

$('#sorular').innerHTML = [
  ['Hangi yaşlar için uygun?', 'Uzay ve Galaksi, okumaya yeni geçen çocuklarla bile oynanır; bloklar simgelidir. Kutup, Çiftlik ve CodeAli döngü ile koşulu bilenler için. CodeBoo’daki değişken ve dizi bölümleri ortaokula daha yakındır.'],
  ['Çocuğun önceden kodlama bilmesi gerekir mi?', 'Hayır. İlk görev üç “ilerle” bloğundan oluşur. Her adım tek bir yeni fikir ekler.'],
  ['Python ve JavaScript ne zaman devreye giriyor?', 'Oyun ekranındaki Python ve JavaScript düğmeleri, dizilen blokların yazılı hâlini yanda açar. Çocuk ilk günden kod karşılığını görür.'],
  ['Hangi cihazlarda çalışır?', 'Güncel bir tarayıcısı olan bilgisayar, tablet ve akıllı tahtada. Kurulum gerekmez.'],
  ['Bu sitedeki patika kayıt istiyor mu?', 'İstemiyor. İlerleme yalnızca kullandığınız tarayıcıda saklanır, hiçbir yere gönderilmez.'],
  ['Codemino’ya nasıl erişiriz?', 'Bütün patikalar bu sitede açılır, hemen oynayabilirsiniz. Giriş sayfasındaki örnek hesaplarla öğrenci ve öğretmen alanlarını gezebilir, okulunuz için demo isteyebilirsiniz.']
].map((s, i) => `<details${i ? '' : ' open'}><summary>${s[0]}</summary><p>${s[1]}</p></details>`).join('');

$('#form').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target), g = k => (f.get(k) || '').toString().trim() || '-';
  location.href = `mailto:info@ai-la.ai?subject=${encodeURIComponent('Codemino demo talebi: ' + g('okul'))}&body=${encodeURIComponent(`Merhaba,\n\nCodemino için demo rica ediyorum.\n\nAd soyad: ${g('ad')}\nGörev: ${g('gorev')}\nOkul: ${g('okul')}\nÖğrenci sayısı: ${g('sayi')}\n`)}`;
  $('#f-not').textContent = 'E-posta uygulamanız açılmadıysa info@ai-la.ai adresine yazabilirsiniz.';
};
git('uzay', 0);
}
