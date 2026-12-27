{
const { DUNYA, ADIM, Oyun } = Codemino, $ = s => document.querySelector(s), SIRA = ['uzay', 'galaksi', 'kutup', 'ciftlik'], AN = 'codemino.patika';
let v = { yildiz: {}, ad: '' }; try { v = Object.assign(v, JSON.parse(localStorage.getItem(AN) || '{}')); } catch {}
const kaydet = () => { try { localStorage.setItem(AN, JSON.stringify(v)); } catch {} };
const acik = i => i === 0 || v.yildiz[i - 1] || v.yildiz[i], sira = () => { const i = ADIM.findIndex((_, i) => !v.yildiz[i]); return i < 0 ? 12 : i; };
const yildiz = n => [1, 2, 3].map(i => `<img src="../img/yildiz.webp" alt="" class="${i <= n ? '' : 'yok'}">`).join('');
const YER = [[14, 56], [50, 30], [84, 58]], IP = 'M-10 40C0 60 6 56 14 56C30 56 34 30 50 30C68 30 68 58 84 58C96 58 100 50 112 44';
$('#unite').innerHTML = SIRA.map(d => `<a href="#${d}">${DUNYA[d].ad.split(' ')[0]}</a>`).join('') + '<a href="#belge">Belge</a>';

function ciz() {
  const s = sira(), top = Object.values(v.yildiz).reduce((a, b) => a + b, 0), bit = Object.keys(v.yildiz).length;
  $('#puan').innerHTML = `<img src="../img/yildiz.webp" alt="Yıldız:">${top} / 36`;
  $('#durum').textContent = bit === 12 ? 'On iki adımın hepsi bitti. Belgen aşağıda hazır.' : bit ? `${bit} adım bitti, ${12 - bit} adım kaldı.` : 'Dört dünya, on iki adım. İlki seni bekliyor.';
  $('#siradaki').textContent = bit === 12 ? 'Belgeyi gör' : bit ? `${s + 1}. adımdan devam et` : 'İlk adımı oyna';
  $('#yollar').innerHTML = SIRA.map((d, u) => {
    const w = DUNYA[d];
    return `<section class="unite" id="${d}" style="--r:${w.renk};--k:${w.koyu}"><img src="../img/sahne_${d}.webp" alt=""${u ? ' loading="lazy"' : ''}><div class="ic"><div><h2>${w.ad}</h2><p>${w.konu}</p></div><div class="yol"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[['#7d0810', 17], ['#D3121A', 12], ['#ff8d8d', 5]].map((c, i) => `<path d="${IP}" fill="none" stroke="${c[0]}" stroke-width="${c[1]}" stroke-linecap="round" vector-effect="non-scaling-stroke"${i === 2 ? ' stroke-dasharray="4 11"' : ''}/>`).join('')}</svg>` +
      YER.map(([x, y], j) => { const i = u * 3 + j, a = ADIM[i], ok = acik(i), y3 = v.yildiz[i]; return `<button type="button" class="durak${ok ? '' : ' kilit'}${i === s ? ' simdi' : ''}" data-i="${i}" ${ok ? '' : 'disabled'} aria-label="${i + 1}. adım: ${a.ad}${ok ? (y3 ? `, ${y3} yıldız` : '') : ', kilitli'}" style="left:${x}%;top:${y}%">${y3 ? `<span class="yl">${yildiz(y3)}</span>` : ''}${ok ? `<b>${i + 1}</b>` : '<img src="../img/kilit.webp" alt="">'}${i === s ? `<img class="may" src="../img/m_${d}.webp" alt="">` : ''}<span class="et">${a.ad}</span></button>`; }).join('') + '</div></div></section>';
  }).join('');
  const tam = bit === 12; $('#belgeKart').classList.toggle('bekliyor', !tam); $('#yazdir').hidden = !tam; $('#adl').hidden = !tam;
  $('#belgeNot').textContent = tam ? 'Adını yaz, belgeni yazdır.' : `Belge on iki adım bitince açılır. ${12 - bit} adım kaldı.`;
  $('#belgeMetin').textContent = tam ? `Kod Patikası’nın on iki adımını ${top} yıldızla tamamladı. Hareket, döngü, koşul ve hata ayıklama görevlerini çözdü.` : 'Kod Patikası’nın on iki adımını tamamlayanlara verilir.';
  $('#belgeAd').textContent = v.ad || 'Adın Soyadın'; $('#ad').value = v.ad;
}
const oda = $('#oda'); let oyun, no = 0;
function ac(i) {
  if (i > 11 || !acik(i)) return; no = i; const a = ADIM[i]; $('#son').hidden = true;
  $('#odaAd').textContent = `${i + 1}. ${a.ad}`; $('#odaKonu').textContent = `${DUNYA[a.d].ad}, ${a.konu.toLocaleLowerCase('tr')}`; $('#odaFon').src = `../img/sahne_${a.d}.webp`;
  if (!oda.open) oda.showModal(); oyun = oyun || new Oyun($('#oyun'), { yol: '../', bitti }); oyun.yukle(i); oda.scrollTop = 0; history.replaceState(null, '', '#adim-' + (i + 1));
}
function bitti(i, y) {
  v.yildiz[i] = Math.max(y, v.yildiz[i] || 0); kaydet(); ciz();
  setTimeout(() => { if (!oda.open || no !== i) return; $('#yz').innerHTML = yildiz(y); $('#sonAd').textContent = ['', 'Hedefe vardın', 'Çok iyi', 'En kısa kod'][y]; $('#sonNot').textContent = y === 3 ? 'Üç yıldızın üçü de senin.' : `${ADIM[i].enaz} blokla çözersen üç yıldız alırsın.`; $('#ileri').textContent = i === 11 ? 'Belgeyi al' : 'Sıradaki adım'; $('#son').hidden = false; $('#ileri').focus(); }, 1300);
}
$('#yollar').onclick = e => { const b = e.target.closest('.durak'); if (b) ac(+b.dataset.i); };
$('#siradaki').onclick = () => sira() > 11 ? $('#belge').scrollIntoView() : ac(sira());
$('#kapat').onclick = () => oda.close();
oda.onclose = () => { history.replaceState(null, '', location.pathname); const b = $(`.durak[data-i="${no}"]`); if (b) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); } };
$('#tekrar').onclick = () => ac(no);
$('#ileri').onclick = () => { if (no === 11) { oda.close(); $('#belge').scrollIntoView(); } else ac(no + 1); };
$('#ad').oninput = e => { v.ad = e.target.value; kaydet(); $('#belgeAd').textContent = v.ad || 'Adın Soyadın'; };
$('#yazdir').onclick = () => print();
let emin = 0; $('#sifirla').onclick = e => { if (!emin) { emin = 1; e.target.textContent = 'Emin misin? Yıldızlar silinir'; setTimeout(() => { emin = 0; e.target.textContent = 'Patikayı sıfırla'; }, 4000); return; } v = { yildiz: {}, ad: '' }; kaydet(); ciz(); };
ciz(); const m = location.hash.match(/^#adim-(\d+)$/); if (m) ac(Math.min(+m[1] - 1, sira()));
}
