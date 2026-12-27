{
const { $, $$, esc, I, yildizlar, avatar, ekran, atki } = Alan, { DUNYA, ADIM, say, patika: PT, yer, acik, bolumu } = Codemino, ot = Okul.oturum();
const ben = ot && ot.rol === 'ogrenci' && Okul.ogrenci(ot.id);
if (!ben) location.replace('../giris/?rol=ogrenci'); else basla();

function basla() {
  const ad = () => ben.ad.split(' ')[0], uc = () => ADIM.filter((_, i) => ben.yildiz[i] === 3).length, hepsi = (...l) => l.every(i => ben.yildiz[i]);
  const ROZET = [
    ['ilk', 'İlk ilmek', 'İlk adımı bitir', () => hepsi(0)], ['kose', 'Köşe ustası', 'Uzay’ın üç adımını bitir', () => hepsi(0, 1, 2)], ['dongu', 'Döngücü', 'Galaksi’nin üç adımını bitir', () => hepsi(3, 4, 5)], ['ic', 'İç içe', '7. ve 8. adımı bitir', () => hepsi(6, 7)],
    ['hata', 'Hata avcısı', '9. ve 12. adımdaki hatayı bul', () => hepsi(8, 11)], ['karar', 'Karar verici', '10. ve 11. adımı bitir', () => hepsi(9, 10)], ['kisa', 'Kısa kod', 'Beş adımda üç yıldız al', () => uc() >= 5], ['son', 'Patika sonu', 'On iki adımı bitir', () => Okul.biten(ben) === 12]
  ];
  const alinan = () => ROZET.filter(r => r[3]()), odevler = () => Okul.odevleri(ben), acikOdev = () => odevler().filter(d => !Okul.odevBitti(d, ben));
  const bildirim = () => [...acikOdev().map(d => [`Ödev: ${d.baslik}`, `${Okul.aralik(d)}, ${Okul.tarih(d.tarih)} gününe kadar`, PT(d.patika).id === 'kod' ? 'patika' : `oyun/${d.patika}/${bolumu(PT(d.patika), d.bas) + 1}`]), ...alinan().slice(-1).map(r => [`Rozet: ${r[1]}`, 'Rozetlerine eklendi', 'profil/rozet'])];
  const ustSag = () => `<a class="puan" href="#profil/atki">${I('yildiz')}<b id="puan"></b><span class="gz">yıldız</span></a>`;
  const puan = () => { const p = $('#puan'); if (p) p.textContent = Okul.yildiz(ben); };
  Alan.kabuk({ rol: 'ogrenci', bildirim, ustSag, menu: [['ana', 'Ana sayfa', 'i_ev'], ['patika', 'Patikam', 'i_patika'], ['oyunlar', 'Oyunlar', 'i_oyun'], ['defter', 'Kod defterim', 'i_defter'], ['profil', 'Profilim', 'i_atki']] });

  function ana() {
    const s = Okul.siradaki(ben), b = Okul.biten(ben), a = ADIM[Math.min(s, 11)], d = acikOdev()[0], sr = ROZET.find(r => !r[3]());
    const kart = [s < 12 ? { ust: 'Kaldığın yerden', baslik: `${s + 1}. ${a.ad}`, metin: a.gorev, git: 'adim/' + (s + 1), dugme: 'Devam et', fon: 'sahne_' + a.d, koyu: DUNYA[a.d].koyu, kisi: 'm_' + a.d } : { ust: 'Patika tamam', baslik: 'On iki adım bitti', metin: 'Üç yıldız almadığın adımları daha kısa kodla yeniden dene.', git: 'patika', dugme: 'Patikama bak', fon: 'sahne_galaksi', koyu: DUNYA.galaksi.koyu, kisi: 'm_galaksi' }];
    if (d) { const l = PT(d.patika).liste; let i = d.bas; while (i < d.son && ben.yildiz[l[i]]) i++; const w = ADIM[l[d.bas]].d; kart.push({ ust: 'Öğretmeninden ödev', baslik: esc(d.baslik), metin: `${Okul.aralik(d)}. Son gün ${Okul.tarih(d.tarih)}.`, git: `adim/${PT(d.patika).id}/${i + 1}`, dugme: 'Ödeve başla', fon: 'sahne_' + w, koyu: DUNYA[w].koyu, kisi: 'dost_ali' }); }
    if (!Okul.biten(ben, 'cizz')) kart.push({ ust: 'Yeni oyun', baslik: 'CodeCizz ile desen işle', metin: 'Uğur böceği senin kodunla ip çeker.', git: 'oyun/cizz', dugme: 'Oyunu aç', fon: 'sahne_cizz', koyu: DUNYA.cizz.koyu, kisi: 'dost_cizz' });
    if (sr) kart.push({ ust: 'Sıradaki rozet', baslik: sr[1], metin: sr[2] + '.', git: 'profil/rozet', dugme: 'Rozetlerime bak', fon: 'sahne_ciftlik', koyu: DUNYA.ciftlik.koyu, kisi: 'r_' + sr[0] });
    ekran().innerHTML = `<header class="bas"><h1>Merhaba, ${esc(ad())}!</h1><p>${b === 12 ? 'Atkın tamamlandı.' : `Atkında ${b} sıra var. ${12 - b} sıra daha örersen tamam.`}</p></header>
      <div class="ana"><section id="vitrin" aria-label="Senin için"></section><a class="kart atkikart" href="#profil/atki"><h2>Atkım</h2>${atki(ben)}<p><b>${b}/12</b> sıra</p></a>
      <section class="kart rafo"><div class="satirbas"><h2>Oyunlar</h2><a href="#oyunlar">Hepsine bak</a></div><div class="raf">${Codemino.SIRA.map(k => `<a href="#oyun/${k}" style="--r:${DUNYA[k].renk}">${I(avatar(k))}<b>${DUNYA[k].ad.replace(' Macerası', '')}</b></a>`).join('')}</div></section></div>`;
    Alan.vitrin($('#vitrin'), kart);
  }
  const isaret = i => acikOdev().some(d => Okul.odevAdim(d).includes(i)) && !ben.yildiz[i] ? 'Ödev' : '';
  function oyun(id, b) { ekran().innerHTML = Codemino.patikaSayfa(PT(id), b, ben.yildiz, { kok: '../', isaret }); }
  function patika() {
    const b = Okul.biten(ben), s = Okul.siradaki(ben);
    ekran().innerHTML = `<header class="bas"><h1>Patikam</h1><p>${b === 12 ? 'On iki adımın hepsi bitti.' : `${b} adım bitti. Sırada: ${ADIM[s].ad}.`}</p>${s < 12 ? `<a class="btn" href="#adim/${s + 1}">${s + 1}. adımdan devam et</a>` : ''}</header>` + Alan.harita(ben, { isaret });
  }
  function defter(n) {
    const l = ADIM.map((a, i) => i).filter(i => ben.kod[i]); let i = n ? +n - 1 : l.includes(3) ? 3 : l[l.length - 1];
    if (!l.length) { ekran().innerHTML = `<header class="bas"><h1>Kod defterim</h1><p>Çözdüğün her adımın kodu buraya yazılır.</p></header><div class="kart bos">${I('i_defter')}<h2>Defterin boş</h2><p>İlk adımı bitir, kodun ilk sayfaya yazılsın.</p><a class="btn" href="#adim/1">İlk adımı oyna</a></div>`; return; }
    if (!l.includes(i)) i = l[l.length - 1]; const p = ben.kod[i], a = ADIM[i], s = say(p);
    ekran().innerHTML = `<header class="bas"><h1>Kod defterim</h1><p>Çözdüğün adımların kodu, üç dilde yan yana.</p></header><div class="defter"><nav class="kart" aria-label="Sayfalar">${l.map(k => `<a href="#defter/${k + 1}" ${k === i ? 'aria-current="page"' : ''} style="--r:${DUNYA[ADIM[k].d].renk}"><b>${Codemino.adimNo(k, yer(k).no + 1)}</b><span>${ADIM[k].ad}<small>${yer(k).p.ad}</small></span></a>`).join('')}</nav>
      <section class="kart sayfa"><div class="satirbas"><h2>${Codemino.adimAdi(i, yer(i).no + 1)}</h2>${yildizlar(ben.yildiz[i])}</div><p>${a.gorev} <b>${s} blok kullandın${s > a.enaz ? `, ${a.enaz} blokla da oluyor` : ''}.</b></p>
      <div class="ucd"><div><h3>Blok</h3><div class="blokliste">${Alan.bloklar(p)}</div></div><div><h3>Python</h3><pre tabindex="0">${Alan.metin(p, 'py')}</pre></div><div><h3>JavaScript</h3><pre tabindex="0">${Alan.metin(p, 'js')}</pre></div></div>
      <div class="dug"><a class="btn" href="#adim/${yer(i).p.id}/${yer(i).no + 1}">${s > a.enaz ? 'Daha kısasını dene' : 'Yeniden oyna'}</a><button type="button" class="btn acik" id="kopya">Python’u kopyala</button></div></section></div>`;
    $('#kopya').onclick = () => navigator.clipboard.writeText(Codemino.kod(p, 'py').map(c => c.s).join('\n')).then(() => Alan.tost('Python kodu kopyalandı.'), () => Alan.tost('Kopyalanamadı. Kodu seçip kopyalayabilirsin.'));
  }
  function profil(sek = 'atki') {
    const S = { atki: 'Atkım', rozet: 'Rozetlerim', hesap: 'Hesabım' }; if (!S[sek]) sek = 'atki'; const b = Okul.biten(ben), al = alinan(); let g;
    if (sek === 'atki') g = `<div class="kart atkim"><div>${atki(ben, { yatay: true })}</div><div class="atkiyazi"><img src="../img/${avatar(ben.avatar)}.webp" alt=""><div><h2>${b === 12 ? 'Atkın tamam' : `${b} sıra örüldü`}</h2><p>Biten her adım bir sıra örer. Sıranın rengi dünyayı, sarı ilmekler yıldızlarını gösterir.</p><ul>${Okul.SIRA.map((d, u) => `<li style="--r:${Alan.RENK[d]}">${DUNYA[d].ad.split(' ')[0]}<b>${[0, 1, 2].filter(j => ben.yildiz[u * 3 + j]).length}/3</b></li>`).join('')}</ul></div></div></div>`;
    else if (sek === 'rozet') g = `<div class="rozetler">${ROZET.map(r => { const v = al.includes(r); return `<div class="kart${v ? '' : ' yokr'}">${I('r_' + r[0])}<h2>${r[1]}</h2><p>${v ? 'Kazandın' : r[2]}</p></div>`; }).join('')}</div>`;
    else g = `<form class="kart hesap"><fieldset><legend>Karakterin</legend><div class="avat">${['uzay', 'galaksi', 'kutup', 'ciftlik', 'ali', 'boo', 'cizz'].map(a => `<label><input type="radio" name="avatar" value="${a}" ${ben.avatar === a ? 'checked' : ''}><img src="../img/${avatar(a)}.webp" alt="${{ uzay: 'Uzay Codemino', galaksi: 'Galaksi Codemino', kutup: 'Kutup Codemino', ciftlik: 'Çiftlik Codemino', ali: 'CodeAli', boo: 'CodeBoo', cizz: 'CodeCizz' }[a]}"></label>`).join('')}</div></fieldset>
      <dl><div><dt>Kullanıcı adı</dt><dd>${esc(ben.kullanici)}</dd></div><div><dt>Sınıf</dt><dd>${esc(Okul.sinif(ben.sinif).ad)}</dd></div><div><dt>Blok şifre</dt><dd>Öğretmenin yeniler</dd></div></dl>
      <div class="dug"><button type="button" class="btn acik" id="sifirla">Örnek verileri sıfırla</button></div></form>`;
    ekran().innerHTML = `<header class="bas profbas"><img src="../img/${avatar(ben.avatar)}.webp" alt=""><div><h1>${esc(ben.ad)}</h1><p>${esc(Okul.sinif(ben.sinif).ad)} sınıfı, ${Okul.yildiz(ben)} yıldız, ${al.length} rozet</p></div></header><nav class="sekme" aria-label="Profil">${Object.entries(S).map(([k, n]) => `<a href="#profil/${k}" ${k === sek ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>` + g;
    if (sek !== 'hesap') return;
    $$('[name=avatar]').forEach(r => r.onchange = () => { ben.avatar = r.value; Okul.yaz(); $('.profbas img').src = `../img/${avatar(r.value)}.webp`; Alan.tost('Karakterin değişti.'); });
    $('#sifirla').onclick = () => Alan.kutu(`<h2>Örnek veriler sıfırlansın mı?</h2><p>Bu tarayıcıdaki yıldızlar, kodlar, sınıflar ve ödevler başlangıç hâline döner.</p><div class="dug"><button type="button" class="btn" id="evet">Sıfırla</button><button type="button" class="btn acik" data-kapat>Vazgeç</button></div>`, k => { $('#evet', k).onclick = () => { Okul.sifirla(); if (Okul.ogrenci(ben.id)) location.reload(); else { Okul.cikis(); location.href = '../giris/'; } }; });
  }
  Alan.odaKur({
    denendi(i) { if (!ben.yildiz[i]) { ben.deneme[i] = (ben.deneme[i] || 0) + 1; Okul.yaz(); } },
    bitti(i, y, p) {
      const once = alinan(), yeni = !ben.yildiz[i], od = acikOdev(); if (y >= (ben.yildiz[i] || 0)) { ben.yildiz[i] = y; if (p.length) ben.kod[i] = p; } Okul.yaz(); puan();
      const r = alinan().filter(x => !once.includes(x)), bo = od.filter(d => Okul.odevBitti(d, ben));
      return (yeni && i < 12 ? '<p class="ekle">Atkına bir sıra örüldü.</p>' : '') + r.map(x => `<p class="ekle roz">${I('r_' + x[0])}Yeni rozet: ${x[1]}</p>`).join('') + bo.map(d => `<p class="ekle">Ödev bitti: ${esc(d.baslik)}</p>`).join('');
    }
  });
  function adim(a, b) {
    const [p, n] = Alan.adres(a, b), i = p.liste[n]; if (p.id === 'kod') patika(); else { oyun(p.id, bolumu(p, n) + 1); Alan.yonlendir.onceki = `#oyun/${p.id}/${bolumu(p, n) + 1}`; }
    if (!acik(p, n, ben.yildiz) && !isaret(i)) { let k = n; while (!acik(p, k, ben.yildiz)) k--; location.replace(`#adim/${p.id}/${k + 1}`); return; } Alan.odaAc(p.id, n);
  }
  Alan.yonlendir({ ana, patika, oyunlar: () => Alan.oyunlar('Oyunlar', 'Bir oyun seç, bölümünü aç, oyna.', ben.yildiz), oyun, defter, profil, adim }, 'ana'); puan();
}
}
