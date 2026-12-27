{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { BLOK, ikon } = Codemino, kok = $('.kapili'), yur = $('#yuruyen');
let rol = 'ogrenci', dizi = [], giriyor = false;
const YER = { ogrenci: 27.2, ogretmen: 70 };
function yuru(x) { const s = parseFloat(yur.style.left) || 50; yur.style.setProperty('--yon', x > s ? -1 : 1); yur.style.left = x + '%'; }
function sec(r, odak) {
  if (giriyor) return; rol = r; kok.dataset.rol = r; $('#fOgr').hidden = r !== 'ogrenci'; $('#fOgt').hidden = r !== 'ogretmen';
  $$('button[data-rol]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rol === r)); $('#doldur').textContent = r === 'ogrenci' ? 'Örnek öğrenciyi doldur' : 'Örnek öğretmeni doldur';
  history.replaceState(null, '', '?rol=' + r); yur.src = '../img/k_uzay_on.webp'; ciz(); if (odak) $(r === 'ogrenci' ? '#kul' : '#eposta').focus();
}
function ciz() {
  $('#yuvalar').innerHTML = [0, 1, 2, 3].map(i => dizi[i] ? `<button type="button" class="b b-${dizi[i]}" data-i="${i}" aria-label="${i + 1}. blok: ${BLOK[dizi[i]].ad}, kaldır">${ikon(dizi[i])}</button>` : `<span>${i + 1}</span>`).join('');
  yuru(rol === 'ogrenci' ? 52 - dizi.length * 6.2 : 70);
}
$('#tuslar').innerHTML = Okul.SIFRE.map(t => `<button type="button" class="b b-${t}" data-t="${t}">${ikon(t)}<span>${BLOK[t].ad}</span></button>`).join('');
$('#tuslar').onclick = e => { const b = e.target.closest('[data-t]'); if (!b || giriyor || dizi.length > 3) return; dizi.push(b.dataset.t); $('#uOgr').textContent = ''; ciz(); };
$('#yuvalar').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !giriyor) { dizi.splice(+b.dataset.i, 1); ciz(); } };
$$('button[data-rol]').forEach(b => b.onclick = () => sec(b.dataset.rol, true));
$('#doldur').onclick = () => { const v = Okul.yenile(); if (rol === 'ogrenci') { const a = v.ogr.find(o => o.id === 'ada'); $('#kul').value = a.kullanici; dizi = [...a.sifre]; $('#uOgr').textContent = ''; ciz(); } else { $('#eposta').value = v.ogretmen.eposta; $('#sifre').value = v.ogretmen.sifre; $('#uOgt').textContent = ''; } };
function hata(k, m) { $(k).textContent = m; yur.classList.remove('sars'); void yur.offsetWidth; yur.classList.add('sars'); }
function gir(id, yol) {
  giriyor = true; Okul.girisYap(rol, id); yuru(YER[rol]);
  const git = () => { location.href = yol; }; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return git();
  setTimeout(() => { yur.src = '../img/k_uzay_arka.webp'; $$('.isik')[rol === 'ogrenci' ? 0 : 1].classList.add('var'); yur.classList.add('gir'); }, 350); setTimeout(git, 1250);
}
$('#fOgr').onsubmit = e => {
  e.preventDefault(); if (giriyor) return; const ad = Okul.kullanici($('#kul').value), o = Okul.yenile().ogr.find(o => o.kullanici === ad);
  if (!ad) { $('#kul').focus(); return hata('#uOgr', 'Önce kullanıcı adını yaz.'); }
  if (dizi.length < 4) return hata('#uOgr', `Şifren dört blok. ${4 - dizi.length} blok daha ekle.`);
  if (!o || o.sifre.join() !== dizi.join()) { dizi = []; ciz(); return hata('#uOgr', 'Kullanıcı adı ya da şifre tutmadı. Blokları yeniden diz.'); }
  gir(o.id, '../ogrenci/');
};
$('#fOgt').onsubmit = e => {
  e.preventDefault(); if (giriyor) return; const t = Okul.yenile().ogretmen;
  if ($('#eposta').value.trim().toLowerCase() !== t.eposta || $('#sifre').value !== t.sifre) return hata('#uOgt', 'Bu tanıtımda yalnız örnek öğretmen hesabı açılır. Aşağıdaki düğme bilgileri doldurur.');
  gir('ogretmen', '../ogretmen/');
};
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
sec(new URLSearchParams(location.search).get('rol') === 'ogretmen' ? 'ogretmen' : 'ogrenci');
}
