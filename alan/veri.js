/* Okul verisi: giriş, öğrenci ve öğretmen alanı aynı kaydı okur. Tanıtım sürümünde her şey bu tarayıcıda durur. */
(function (kok) {
  'use strict';
  const { ADIM, DUNYA } = kok.Codemino, AN = 'codemino.okul', OT = 'codemino.oturum', SURUM = 1;
  const SIRA = ['uzay', 'galaksi', 'kutup', 'ciftlik'], SIFRE = ['ileri', 'sag', 'sol', 'tekrar'];
  const ADLAR = ['Ela', 'Kerem', 'Zeynep', 'Mert', 'Defne', 'Yusuf', 'Elif', 'Ömer', 'Asya', 'Emir', 'Nehir', 'Alp', 'Duru', 'Can', 'Lina', 'Aras', 'Eymen', 'Mira', 'Kuzey', 'İpek'];
  const SOY = ['Kaya', 'Demir', 'Yıldız', 'Şahin', 'Çelik', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Koç', 'Kurt', 'Polat', 'Güneş'];
  const zar = t => () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const kullanici = ad => ad.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, c => 'cgiosuai'['çğıöşüâî'.indexOf(c)]).trim().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
  const sifreUret = r => Array.from({ length: 4 }, () => SIFRE[Math.floor((r || Math.random)() * 4)]);
  const gun = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

  function ornek() {
    const siniflar = [['s3b', '3-B', 9, 1.5, 3], ['s4a', '4-A', 12, 4, 8], ['s5c', '5-C', 10, 6, 10], ['s6a', '6-A', 8, 8, 11]], ogr = [], r = zar(20261);
    let k = 0;
    siniflar.forEach(([sid, , n, az, takil]) => {
      for (let i = 0; i < n; i++, k++) {
        const o = { id: 'o' + k, sinif: sid, ad: ADLAR[k % 20] + ' ' + SOY[(k * 5 + 3) % 13], sifre: sifreUret(r), yildiz: {}, deneme: {}, kod: {}, avatar: SIRA[k % 4] };
        const bit = i % 3 === 0 ? takil : Math.min(12, Math.round(az + r() * 4));
        for (let a = 0; a < bit; a++) { o.yildiz[a] = r() > .4 ? 3 : r() > .4 ? 2 : 1; o.deneme[a] = 1 + Math.floor(r() * 4); }
        if (bit < 12) o.deneme[bit] = bit === takil ? 5 + Math.floor(r() * 5) : Math.floor(r() * 4);
        o.kullanici = kullanici(o.ad); ogr.push(o);
      }
    });
    const ada = { id: 'ada', sinif: 's4a', ad: 'Ada Yılmaz', kullanici: 'ada.yilmaz', sifre: ['ileri', 'ileri', 'sag', 'ileri'], yildiz: { 0: 3, 1: 3, 2: 2, 3: 3 }, deneme: { 0: 1, 1: 2, 2: 3, 3: 1 }, kod: {}, avatar: 'galaksi' };
    for (let a = 0; a < 4; a++) ada.kod[a] = JSON.parse(JSON.stringify(ADIM[a].cozum));
    ada.kod[2].splice(1, 0, { t: 'sol' }, { t: 'sag' });
    ogr.unshift(ada);
    return { surum: SURUM, siniflar: siniflar.map(([id, ad]) => ({ id, ad })), ogr, secili: 's4a',
      odev: [{ id: 'd1', sinif: 's4a', kime: 'tum', bas: 3, son: 5, baslik: 'Galaksi’yi bitir', tarih: gun(4) }, { id: 'd2', sinif: 's5c', kime: 'tum', bas: 6, son: 8, baslik: 'Kutup görevleri', tarih: gun(2) }, { id: 'd3', sinif: 's6a', kime: 'tum', bas: 9, son: 10, baslik: 'Koşullara giriş', tarih: gun(6) }],
      ogretmen: { ad: 'Ayşe Demir', brans: 'Bilişim Teknolojileri', eposta: 'ayse.demir@ornek.codemino', sifre: 'ornek-sinif', avatar: 'kutup' }, tt: {} };
  }
  let v = null;
  function oku() { if (v) return v; try { v = JSON.parse(localStorage.getItem(AN)); } catch {} if (!v || v.surum !== SURUM) { v = ornek(); yaz(); } return v; }
  function yaz() { try { localStorage.setItem(AN, JSON.stringify(v)); } catch {} }
  const Okul = {
    SIRA, SIFRE, oku, yaz, kullanici, sifreUret,
    yenile() { v = null; return oku(); },
    sifirla() { v = ornek(); yaz(); },
    sinif: id => oku().siniflar.find(s => s.id === id), ogrenci: id => oku().ogr.find(o => o.id === id),
    sinifOgr: id => oku().ogr.filter(o => o.sinif === id).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    biten: o => ADIM.filter((_, i) => o.yildiz[i]).length, yildiz: o => Object.values(o.yildiz).reduce((a, b) => a + b, 0),
    siradaki: o => { const i = ADIM.findIndex((_, i) => !o.yildiz[i]); return i < 0 ? 12 : i; },
    /* Kaçan ilmek: beş ve üstü denemeye rağmen bitmeyen adım */
    takildi: (o, i) => !o.yildiz[i] && (o.deneme[i] || 0) >= 5,
    odevAlan: d => Okul.sinifOgr(d.sinif).filter(o => d.kime === 'tum' || d.kime.includes(o.id)),
    odevBitti: (d, o) => { for (let i = d.bas; i <= d.son; i++) if (!o.yildiz[i]) return false; return true; },
    odevleri: o => oku().odev.filter(d => d.sinif === o.sinif && (d.kime === 'tum' || d.kime.includes(o.id))),
    aralik: d => d.bas === d.son ? `${d.bas + 1}. adım` : `${d.bas + 1}–${d.son + 1}. adımlar`,
    tarih: t => new Date(t + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }),
    gun,
    oturum() { try { return JSON.parse(localStorage.getItem(OT)); } catch { return null; } },
    girisYap(rol, id) { localStorage.setItem(OT, JSON.stringify({ rol, id })); },
    cikis() { localStorage.removeItem(OT); }
  };
  const K = 'Kolay', O = 'Orta', Z = 'Zor';
  /* Bölüm adları app.talent14.com/games ile aynı */
  kok.OYUNLAR = [
    ['uzay', 'Uzay Macerası', 'Mars’ta ilk komutlar', [['Hareketler 1 ve 2', K], ['Döngüler 1, 2, 3', O], ['Hata ayıklama', O]]],
    ['galaksi', 'Galaksi Macerası', 'Döngülere kolay başlangıç', [['Hareket', K], ['Uzay gemisi', K], ['Döngü, iç içe ve ileri döngü', K], ['Kodlama Saati', K]]],
    ['kutup', 'Kutup Macerası', 'Döngüler iç içe geçer', [['İç içe döngüler', O], ['While döngüsü 1 ve 2', O], ['Koşullar: if, if else', O], ['Hata ayıklama', O]]],
    ['ciftlik', 'Çiftlik Macerası', 'Tarlada karar verme', [['İç içe döngüler', O], ['While döngüsü 1 ve 2', O], ['Koşullar: if, if else', O], ['Hata ayıklama', O]]],
    ['ali', 'CodeAli', 'Kâşif Ali ile temeller', [['Temeller 1 ve 2', K], ['Döngüler ve while', O], ['if else', O]]],
    ['boo', 'CodeBoo', 'Değişkenler ve diziler', [['Temeller 1 ve 2', K], ['Temeller 3, değişkenler', O], ['Diziler', Z]]],
    ['cizz', 'CodeCizz', 'Kodla desen çizme', [['Bölüm 1 ve 2', K], ['Bölüm 3, 4, 5', O], ['Bölüm 6 ve 7', Z]]]
  ];
  kok.Okul = Okul;
})(window);
