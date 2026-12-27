{
const { DUNYA, ADIM, Oyun, PATIKA, patika, bolumu, bolumBas, acik, biten, sirada, kod } = Codemino, $ = s => document.querySelector(s), AN = 'codemino.patika';
let v = { yildiz: {}, ad: '' }; try { v = Object.assign(v, JSON.parse(localStorage.getItem(AN) || '{}')); } catch {}
const kaydet = () => { try { localStorage.setItem(AN, JSON.stringify(v)); } catch {} };
const yildiz = n => [1, 2, 3].map(i => `<img src="../img/yildiz.webp" alt="" class="${i <= n ? '' : 'yok'}">`).join('');
const ekran = $('#ekran'), oda = $('#oda'); let p = null, no = 0, oyun, onceki = '#oyunlar', dil = '';

function puan() { $('#puan').innerHTML = `<img src="../img/yildiz.webp" alt="Yıldız:">${Object.values(v.yildiz).reduce((a, b) => a + b, 0)}`; }
function hepsi() {
  const oy = PATIKA.filter(x => x.tur === 'oyun'), b = biten({ liste: ADIM.map((_, i) => i) }, v.yildiz); document.title = 'Patikalar · Codemino';
  ekran.innerHTML = `<div class="ic basl"><h1>Hangi patikaya çıkıyoruz?</h1><p class="giris">${b ? `${b} adım bitirdin.` : `Yedi oyun, ${oy.reduce((a, x) => a + x.bolum.length, 0)} bölüm.`} Bir karta dokun, bölümünü seç, oyna.</p></div>
    <div class="ic">${Codemino.kartlar(v.yildiz, { kok: '../', tur: 'oyun' })}<h2 class="karmab" id="karma">Karışık patikalar</h2><p class="giris karmag">Farklı oyunların adımları tek ipte. Aldığın yıldız asıl oyunda da sayılır.</p>${Codemino.kartlar(v.yildiz, { kok: '../', tur: 'karma' })}</div>`;
}
function oyunSayfa(id, b) {
  p = patika(id); document.title = p.ad + ' · Codemino'; const bit = biten(p, v.yildiz) === p.liste.length;
  ekran.innerHTML = Codemino.patikaSayfa(p, b, v.yildiz, { kok: '../' }) + (bit ? belge() : ''); const ad = $('#ad'); if (!ad) return;
  ad.oninput = () => { v.ad = ad.value; kaydet(); $('#belgeAd').textContent = v.ad || 'Adın Soyadın'; }; $('#yazdir').onclick = () => print(); if (ad.value) $('#belgeAd').textContent = v.ad;
}
function belge() {
  const t = p.liste.reduce((a, i) => a + v.yildiz[i], 0);
  return `<section class="bolum belgeb" id="belge" aria-labelledby="h-b"><div class="ic"><h2 id="h-b">Kod belgesi</h2><p class="giris">Adını yaz, belgeni yazdır.</p><label class="adgir" for="ad">Adını yaz<input id="ad" maxlength="32" autocomplete="off"></label>
    <div class="belgesat"><div class="belge"><img src="../img/logo.webp" alt="Codemino" width="604" height="120"><p>Kod belgesi</p><strong id="belgeAd">Adın Soyadın</strong><p>${p.ad} patikasının ${p.liste.length} adımını ${t} yıldızla tamamladı.</p><img class="yum" src="../img/yumak.webp" alt=""></div><img src="../img/${p.kisi}.webp" alt=""></div><div class="dug"><button class="btn" id="yazdir" type="button">Yazdır</button></div></div></section>`;
}
function kodYaz(id) {
  const k = $('#kodpen'); k.hidden = !dil; document.querySelectorAll('[data-dil]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dil === dil)); if (!dil) return;
  k.querySelector('b').textContent = dil === 'py' ? 'Python' : 'JavaScript'; const l = kod(oyun.program, dil); k.querySelector('pre').replaceChildren(...(l.length ? l : [{ s: 'Blok ekledikçe kod burada yazılır.' }]).map(c => { const s = document.createElement('span'); s.textContent = c.s; if (c.n && c.n.id === id) s.className = 'suan'; return s; }));
}
function ac(id, n) {
  p = patika(id); no = Math.max(0, Math.min(p.liste.length - 1, (+n || 1) - 1)); while (!acik(p, no, v.yildiz)) no--;
  if (!oda.open) { const b = bolumu(p, no) + 1; oyunSayfa(p.id, b); onceki = `#oyun/${p.id}/${b}`; } const i = p.liste[no], a = ADIM[i]; $('#son').hidden = true;
  $('#odaAd').textContent = `${no + 1}. ${a.ad}`; $('#odaKonu').textContent = `${p.ad}, ${a.konu.toLocaleLowerCase('tr')}`; $('#odaFon').src = `../img/sahne_${a.d}.webp`;
  if (!oda.open) oda.showModal(); oyun = oyun || new Oyun($('#oyun'), { yol: '../', bitti, degisti() { if (oyun) kodYaz(); }, satir: kodYaz }); oyun.yukle(i); oda.scrollTop = 0;
}
function bitti(i, y) {
  v.yildiz[i] = Math.max(y, v.yildiz[i] || 0); kaydet(); puan(); const b = bolumu(p, no); onceki = `#oyun/${p.id}/${b + 1}`;
  setTimeout(() => {
    if (!oda.open || p.liste[no] !== i) return; const son = no === p.liste.length - 1, bs = !son && bolumu(p, no + 1) !== b, tam = biten(p, v.yildiz) === p.liste.length;
    $('#yz').innerHTML = yildiz(y); $('#sonAd').textContent = ['', ADIM[i].d === 'cizz' ? 'Desen tamam' : 'Hedefe vardın', 'Çok iyi', 'En kısa kod'][y]; $('#sonNot').textContent = (y === 3 ? 'Üç yıldızın üçü de senin.' : `${ADIM[i].enaz} blokla çözersen üç yıldız alırsın.`) + (bs ? ` “${p.bolum[b].ad}” bölümünün sonuna geldin.` : '');
    $('#ileri').textContent = son ? (tam ? 'Belgeyi al' : 'Patikaya dön') : bs ? 'Sıradaki bölüm' : 'Sıradaki adım'; $('#son').hidden = false; $('#ileri').focus();
  }, 1300);
}
function git() {
  const eski = location.hash.match(/^#adim-(\d+)$/); if (eski) return location.replace('#adim/kod/' + eski[1]);
  const [h, a, b] = decodeURIComponent(location.hash.slice(1)).split('/'); if (h === 'adim') return ac(a, b);
  if (oda.open) { oda.onclose = null; oda.close(); oda.onclose = kapandi; if (oyun) oyun.tur++; }
  onceki = location.hash || '#oyunlar'; if (h === 'oyun') oyunSayfa(a, b); else if (h !== 'belge') hepsi(); if (h === 'karma') $('#karma').scrollIntoView(); else scrollTo(0, 0);
}
const kapandi = () => { if (oyun) oyun.tur++; if (/^#adim/.test(location.hash)) location.hash = onceki; }; oda.onclose = kapandi;
$('#kapat').onclick = () => oda.close();
$('#tekrar').onclick = () => { $('#son').hidden = true; oyun.yukle(p.liste[no]); };
$('#ileri').onclick = () => { if (no < p.liste.length - 1) location.hash = `#adim/${p.id}/${no + 2}`; else { const t = biten(p, v.yildiz) === p.liste.length; oda.close(); if (t) setTimeout(() => { const b = $('#belge'); if (b) b.scrollIntoView(); }, 80); } };
document.querySelectorAll('[data-dil]').forEach(b => b.onclick = () => { dil = dil === b.dataset.dil ? '' : b.dataset.dil; kodYaz(); });
let emin = 0; $('#sifirla').onclick = e => { if (!emin) { emin = 1; e.target.textContent = 'Emin misin? Yıldızlar silinir'; setTimeout(() => { emin = 0; e.target.textContent = 'İlerlememi sıfırla'; }, 4000); return; } v = { yildiz: {}, ad: '' }; kaydet(); puan(); git(); emin = 0; e.target.textContent = 'Sıfırlandı'; };
addEventListener('hashchange', git); puan(); git();
}
