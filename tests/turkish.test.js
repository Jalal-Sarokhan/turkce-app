import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/lib/turkish.js';

const eq = (a, b) => assert.equal(a, b);

test('Vokalharmonie', () => {
  eq(T.decline('ev', 'pl'), 'evler');
  eq(T.decline('kitap', 'pl'), 'kitaplar');
  eq(T.decline('saat', 'pl'), 'saatler');
  eq(T.decline('harf', 'pl'), 'harfler');
  eq(T.decline('rol', 'acc'), 'rolü');
  eq(T.decline('kalp', 'acc'), 'kalbi');
});

test('Fälle', () => {
  const cases = {
    ev: ['evi', 'eve', 'evde', 'evden', 'evin', 'evle'],
    kitap: ['kitabı', 'kitaba', 'kitapta', 'kitaptan', 'kitabın', 'kitapla'],
    araba: ['arabayı', 'arabaya', 'arabada', 'arabadan', 'arabanın', 'arabayla'],
    okul: ['okulu', 'okula', 'okulda', 'okuldan', 'okulun', 'okulla'],
    çocuk: ['çocuğu', 'çocuğa', 'çocukta', 'çocuktan', 'çocuğun', 'çocukla'],
    renk: ['rengi', 'renge', 'renkte', 'renkten', 'rengin', 'renkle'],
    İstanbul: ["İstanbul'u", "İstanbul'a", "İstanbul'da", "İstanbul'dan", "İstanbul'un", "İstanbul'la"],
    Ankara: ["Ankara'yı", "Ankara'ya", "Ankara'da", "Ankara'dan", "Ankara'nın", "Ankara'yla"],
    Ahmet: ["Ahmet'i", "Ahmet'e", "Ahmet'te", "Ahmet'ten", "Ahmet'in", "Ahmet'le"],
  };
  for (const [w, forms] of Object.entries(cases)) {
    ['acc', 'dat', 'loc', 'abl', 'gen', 'ins'].forEach((c, i) => eq(T.decline(w, c), forms[i]));
  }
  eq(T.decline('ağaç', 'acc'), 'ağacı');
  eq(T.decline('şurup', 'acc'), 'şurubu');
  eq(T.decline('kart', 'acc'), 'kartı');
  eq(T.decline('top', 'acc'), 'topu');
  eq(T.decline('saat', 'acc'), 'saati');
  eq(T.decline('dolap', 'loc'), 'dolapta');
  eq(T.decline('raf', 'loc'), 'rafta');
  eq(T.decline('kafes', 'abl'), 'kafesten');
  eq(T.decline('ben', 'dat'), 'bana');
  eq(T.decline('ben', 'abl'), 'benden');
  eq(T.decline('su', 'acc'), 'suyu');
  eq(T.decline('iş', 'loc'), 'işte');
});

test('Possessiv', () => {
  eq([0, 1, 2, 3, 4, 5].map((p) => T.possess('kedi', p)).join(' '), 'kedim kedin kedisi kedimiz kediniz kedileri');
  eq([0, 1, 2, 3, 4, 5].map((p) => T.possess('masa', p)).join(' '), 'masam masan masası masamız masanız masaları');
  eq([0, 1, 2, 3, 4, 5].map((p) => T.possess('öğretmen', p)).join(' '), 'öğretmenim öğretmenin öğretmeni öğretmenimiz öğretmeniniz öğretmenleri');
  eq([0, 1, 2, 3, 4, 5].map((p) => T.possess('öykü', p)).join(' '), 'öyküm öykün öyküsü öykümüz öykünüz öyküleri');
  eq(T.possess('kitap', 0), 'kitabım');
  eq(T.possess('ayakkabı', 2), 'ayakkabısı');
  eq(T.possess('renk', 2), 'rengi');
});

test('Kopula (Personalendungen)', () => {
  eq(T.copula('öğretmen', 0), 'öğretmenim');
  eq(T.copula('öğrenci', 0), 'öğrenciyim');
  eq(T.copula('hasta', 0), 'hastayım');
  eq(T.copula('evde', 0), 'evdeyim');
  eq(T.copula('iyi', 0), 'iyiyim');
  eq(T.copula('bekar', 0), 'bekarım');
  eq(T.copula('erkek', 0), 'erkeğim');
  eq(T.copula('mutlu', 0), 'mutluyum');
  eq(T.copula('üzgün', 0), 'üzgünüm');
  eq(T.copula('güçlü', 5), 'güçlüler');
  eq(T.copula('aktör', 1), 'aktörsün');
  eq(T.copula('doktor', 3), 'doktoruz');
  eq(T.copulaPast('tavşan', 2), 'tavşandı');
  eq(T.copulaPast('zayıf', 0), 'zayıftım');
  eq(T.copulaPast('hasta', 2), 'hastaydı');
  eq(T.copulaPast('öğrenci', 3), 'öğrenciydik');
  eq(T.copulaPast('yok', 5), 'yoklardı');
});

const all = (inf, tense, mode) => [0, 1, 2, 3, 4, 5].map((p) => T.conjugate(inf, tense, p, mode)).join(', ');

test('Präsens -iyor', () => {
  eq(all('gelmek', 'simdiki'), 'geliyorum, geliyorsun, geliyor, geliyoruz, geliyorsunuz, geliyorlar');
  eq(all('almak', 'simdiki', 'neg'), 'almıyorum, almıyorsun, almıyor, almıyoruz, almıyorsunuz, almıyorlar');
  eq(all('gitmek', 'simdiki', 'q'), 'gidiyor muyum, gidiyor musun, gidiyor mu, gidiyor muyuz, gidiyor musunuz, gidiyorlar mı');
  eq(T.conjugate('başlamak', 'simdiki', 2), 'başlıyor');
  eq(T.conjugate('söylemek', 'simdiki', 2), 'söylüyor');
  eq(T.conjugate('anlamak', 'simdiki', 2), 'anlıyor');
  eq(T.conjugate('yemek', 'simdiki', 2), 'yiyor');
  eq(T.conjugate('demek', 'simdiki', 2), 'diyor');
  eq(T.conjugate('okumak', 'simdiki', 0), 'okuyorum');
  eq(T.conjugate('etmek', 'simdiki', 0), 'ediyorum');
  eq(T.conjugate('yardım etmek', 'simdiki', 0), 'yardım ediyorum');
  eq(T.conjugate('görmek', 'simdiki', 0, 'negq'), 'görmüyor muyum');
});

test('Vergangenheit -di', () => {
  eq(all('gelmek', 'gecmis'), 'geldim, geldin, geldi, geldik, geldiniz, geldiler');
  eq(all('yapmak', 'gecmis'), 'yaptım, yaptın, yaptı, yaptık, yaptınız, yaptılar');
  eq(T.conjugate('gitmek', 'gecmis', 0), 'gittim');
  eq(T.conjugate('görmek', 'gecmis', 2), 'gördü');
  eq(T.conjugate('okumak', 'gecmis', 3), 'okuduk');
  eq(T.conjugate('gelmek', 'gecmis', 2, 'neg'), 'gelmedi');
  eq(T.conjugate('anlamak', 'gecmis', 4, 'q'), 'anladınız mı');
  eq(T.conjugate('çıkmak', 'gecmis', 5), 'çıktılar');
});

test('Erzählvergangenheit -miş', () => {
  eq(all('gelmek', 'mis'), 'gelmişim, gelmişsin, gelmiş, gelmişiz, gelmişsiniz, gelmişler');
  eq(T.conjugate('aramak', 'mis', 0), 'aramışım');
  eq(T.conjugate('okumak', 'mis', 5), 'okumuşlar');
  eq(T.conjugate('ödemek', 'mis', 0, 'q'), 'ödemiş miyim');
  eq(T.conjugate('aramak', 'mis', 2, 'negq'), 'aramamış mı');
});

test('Futur', () => {
  eq(all('yazmak', 'gelecek'), 'yazacağım, yazacaksın, yazacak, yazacağız, yazacaksınız, yazacaklar');
  eq(all('bilmek', 'gelecek'), 'bileceğim, bileceksin, bilecek, bileceğiz, bileceksiniz, bilecekler');
  eq(T.conjugate('okumak', 'gelecek', 0), 'okuyacağım');
  eq(T.conjugate('gitmek', 'gelecek', 2), 'gidecek');
  eq(T.conjugate('yemek', 'gelecek', 2), 'yiyecek');
  eq(T.conjugate('evlenmek', 'gelecek', 2, 'negq'), 'evlenmeyecek mi');
  eq(T.conjugate('gelmek', 'gelecek', 0, 'neg'), 'gelmeyeceğim');
});

test('Aorist', () => {
  eq(all('gelmek', 'genis'), 'gelirim, gelirsin, gelir, geliriz, gelirsiniz, gelirler');
  eq(all('yapmak', 'genis', 'neg'), 'yapmam, yapmazsın, yapmaz, yapmayız, yapmazsınız, yapmazlar');
  eq(all('gitmek', 'genis', 'neg'), 'gitmem, gitmezsin, gitmez, gitmeyiz, gitmezsiniz, gitmezler');
  eq(T.conjugate('okumak', 'genis', 0), 'okurum');
  eq(T.conjugate('uyumak', 'genis', 3), 'uyuruz');
  eq(T.conjugate('gitmek', 'genis', 2), 'gider');
  eq(T.conjugate('tatmak', 'genis', 2), 'tadar');
  eq(T.conjugate('etmek', 'genis', 2), 'eder');
  eq(T.conjugate('yapmak', 'genis', 2), 'yapar');
  eq(T.conjugate('çıkmak', 'genis', 0), 'çıkarım');
  eq(T.conjugate('silmek', 'genis', 3), 'sileriz');
  eq(T.conjugate('bitirmek', 'genis', 0), 'bitiririm');
  eq(T.conjugate('kapatmak', 'genis', 1), 'kapatırsın');
  eq(T.conjugate('dinlenmek', 'genis', 2), 'dinlenir');
  eq(T.conjugate('almak', 'genis', 2), 'alır');
  eq(T.conjugate('bilmek', 'genis', 2), 'bilir');
  eq(T.conjugate('bulmak', 'genis', 2), 'bulur');
  eq(T.conjugate('görmek', 'genis', 2), 'görür');
  eq(T.conjugate('vermek', 'genis', 2), 'verir');
  eq(T.conjugate('olmak', 'genis', 2), 'olur');
  eq(T.conjugate('içmek', 'genis', 2), 'içer');
  eq(T.conjugate('sevmek', 'genis', 2), 'sever');
  eq(T.conjugate('konuşmak', 'genis', 3), 'konuşuruz');
  eq(T.conjugate('çalışmak', 'genis', 2, 'neg'), 'çalışmaz');
  eq(T.conjugate('evlenmek', 'genis', 1, 'q'), 'evlenir misin');
  eq(T.conjugate('anlatmak', 'genis', 1, 'q'), 'anlatır mısın');
  eq(T.conjugate('sevmek', 'genis', 1, 'negq'), 'sevmez misin');
  eq(T.conjugate('içmek', 'genis', 0, 'neg'), 'içmem');
  eq(T.conjugate('hissetmek', 'genis', 2), 'hisseder');
  eq(T.conjugate('yemek', 'genis', 2), 'yer');
});

test('Formelles Präsens -makta', () => {
  eq(T.conjugate('gitmek', 'makta', 0), 'gitmekteyim');
  eq(T.conjugate('gelmek', 'makta', 2), 'gelmekte');
  eq(T.conjugate('almak', 'makta', 3), 'almaktayız');
});

test('Imperativ', () => {
  eq([1, 2, 4, 5].map((p) => T.conjugate('yapmak', 'emir', p)).join(' '), 'yap yapsın yapın yapsınlar');
  eq([1, 2, 4, 5].map((p) => T.conjugate('gitmek', 'emir', p)).join(' '), 'git gitsin gidin gitsinler');
  eq([1, 2, 4, 5].map((p) => T.conjugate('okumak', 'emir', p)).join(' '), 'oku okusun okuyun okusunlar');
  eq([1, 2, 4, 5].map((p) => T.conjugate('görmek', 'emir', p)).join(' '), 'gör görsün görün görsünler');
  eq(T.conjugate('yemek', 'emir', 4), 'yiyin');
  eq(T.conjugate('demek', 'emir', 4), 'deyin');
  eq(T.conjugate('çıkmak', 'emir', 4, 'neg'), 'çıkmayın');
  eq(T.conjugate('kaçmak', 'emir', 2, 'neg'), 'kaçmasın');
  eq(T.conjugate('yükseltmek', 'emir', 1, 'neg'), 'yükseltme');
});

test('Optativ', () => {
  eq(all('yazmak', 'istek'), 'yazayım, yazasın, yaza, yazalım, yazasınız, yazalar');
  eq(all('getirmek', 'istek'), 'getireyim, getiresin, getire, getirelim, getiresiniz, getireler');
  eq(T.conjugate('okumak', 'istek', 0), 'okuyayım');
  eq(T.conjugate('gitmek', 'istek', 0, 'q'), 'gideyim mi');
  eq(T.conjugate('almak', 'istek', 0, 'neg'), 'almayayım');
  eq(T.conjugate('almak', 'istek', 3, 'neg'), 'almayalım');
  eq(T.conjugate('yapmak', 'istek', 3, 'q'), 'yapalım mı');
});

test('Fähigkeit -ebil', () => {
  eq(T.conjugate('gelmek', 'yeterlik', 0), 'gelebilirim');
  eq(T.conjugate('yapmak', 'yeterlik', 1), 'yapabilirsin');
  eq(T.conjugate('okumak', 'yeterlik', 2), 'okuyabilir');
  eq(T.conjugate('gitmek', 'yeterlik', 0), 'gidebilirim');
  eq(all('gelmek', 'yeterlik', 'neg'), 'gelemem, gelemezsin, gelemez, gelemeyiz, gelemezsiniz, gelemezler');
  eq(T.conjugate('yapmak', 'yeterlik', 1, 'neg'), 'yapamazsın');
  eq(T.conjugate('gelmek', 'yeterlik', 0, 'q'), 'gelebilir miyim');
  eq(T.conjugate('gelmek', 'yeterlik', 0, 'negq'), 'gelemez miyim');
  eq(T.abilityPast('gitmek', 3), 'gidebildik');
  eq(T.abilityPast('gitmek', 3, true), 'gidemedik');
  eq(T.abilityPast('gelmek', 3, true), 'gelemedik');
});

test('Müssen -meli', () => {
  eq(T.conjugate('getirmek', 'gereklilik', 2), 'getirmeli');
  eq(T.conjugate('gitmek', 'gereklilik', 0), 'gitmeliyim');
  eq(T.conjugate('okumak', 'gereklilik', 1), 'okumalısın');
  eq(T.conjugate('almak', 'gereklilik', 5), 'almalılar');
});

test('Partizipien und Konverben', () => {
  eq(T.participleAn('gelmek'), 'gelen');
  eq(T.participleAn('okumak'), 'okuyan');
  eq(T.participleAn('yapmak', true), 'yapmayan');
  eq(T.participleAn('ağlamak'), 'ağlayan');
  eq(T.participleAn('gitmek'), 'giden');
  eq(T.participleDik('beğenmek', 0), 'beğendiğim');
  eq(T.participleDik('beğenmek', 1), 'beğendiğin');
  eq(T.participleDik('beğenmek', 3), 'beğendiğimiz');
  eq(T.participleDik('yapmak', 0), 'yaptığım');
  eq(T.participleDik('okumak', 0), 'okuduğum');
  eq(T.participleDik('göndermek', 1), 'gönderdiğin');
  eq(T.participleDik('sipariş etmek', 0), 'sipariş ettiğim');
  eq(T.participleDik('çözmek', 3), 'çözdüğümüz');
  eq(T.converbErek('gülmek'), 'gülerek');
  eq(T.converbErek('koşmak'), 'koşarak');
  eq(T.converbErek('ağlamak'), 'ağlayarak');
  eq(T.converbErek('gitmek'), 'giderek');
  eq(T.converbIp('almak'), 'alıp');
  eq(T.converbIp('gitmek'), 'gidip');
  eq(T.converbIp('uğramak'), 'uğrayıp');
  eq(T.converbIp('yürümek'), 'yürüyüp');
  eq(T.converbIp('izlemek'), 'izleyip');
  eq(T.converbMadan('görmek'), 'görmeden');
  eq(T.converbMadan('okumak'), 'okumadan');
  eq(T.verbalNoun('gülmek', 'is'), 'gülüş');
  eq(T.verbalNoun('kullanmak', 'is'), 'kullanış');
  eq(T.verbalNoun('yürümek', 'is'), 'yürüyüş');
  eq(T.verbalNoun('yüzmek', 'ma'), 'yüzme');
});

test('Diathesen', () => {
  eq(T.causative('yapmak'), 'yaptırmak');
  eq(T.causative('gelmek'), 'geldirmek');
  eq(T.causative('yazmak'), 'yazdırmak');
  eq(T.causative('okumak'), 'okutmak');
  eq(T.causative('ölmek'), 'öldürmek');
  eq(T.causative('kesmek'), 'kestirmek');
  eq(T.causative('uyanmak'), 'uyandırmak');
  eq(T.causative('değişmek'), 'değiştirmek');
  eq(T.causative('izlemek'), 'izletmek');
  eq(T.causative('büyümek'), 'büyütmek');
  eq(T.causative('yükselmek'), 'yükseltmek');
  eq(T.causative('oturmak'), 'oturtmak');
  eq(T.causative('temizlemek'), 'temizletmek');
  eq(T.causative('etmek'), 'ettirmek');
  eq(T.causative('içmek'), 'içirmek');
  eq(T.causative('düşmek'), 'düşürmek');
  eq(T.causative('kalkmak'), 'kaldırmak');
  eq(T.causative('kaldırmak'), 'kaldırtmak');
  eq(T.causative('anlatmak'), 'anlattırmak');
  eq(T.causative('beklemek'), 'bekletmek');
  eq(T.passive('yapmak'), 'yapılmak');
  eq(T.passive('seçmek'), 'seçilmek');
  eq(T.passive('göndermek'), 'gönderilmek');
  eq(T.passive('bozmak'), 'bozulmak');
  eq(T.passive('silmek'), 'silinmek');
  eq(T.passive('bulmak'), 'bulunmak');
  eq(T.passive('tamamlamak'), 'tamamlanmak');
  eq(T.passive('okumak'), 'okunmak');
  eq(T.passive('kırmak'), 'kırılmak');
  eq(T.passive('çözmek'), 'çözülmek');
  eq(T.passive('almak'), 'alınmak');
});

test('Zahlen', () => {
  eq(T.numberToTurkish(0), 'sıfır');
  eq(T.numberToTurkish(15), 'on beş');
  eq(T.numberToTurkish(76), 'yetmiş altı');
  eq(T.numberToTurkish(100), 'yüz');
  eq(T.numberToTurkish(1000), 'bin');
  eq(T.numberToTurkish(1993), 'bin dokuz yüz doksan üç');
  eq(T.numberToTurkish(53823), 'elli üç bin sekiz yüz yirmi üç');
  eq(T.numberToTurkish(33954), 'otuz üç bin dokuz yüz elli dört');
  eq(T.numberToTurkish(1859326), 'bir milyon sekiz yüz elli dokuz bin üç yüz yirmi altı');
  eq(T.numberToTurkish(100000), 'yüz bin');
  eq(T.numberToTurkish(2000000000), 'iki milyar');
  eq(T.ordinal(1), 'birinci');
  eq(T.ordinal(2), 'ikinci');
  eq(T.ordinal(3), 'üçüncü');
  eq(T.ordinal(4), 'dördüncü');
  eq(T.ordinal(6), 'altıncı');
  eq(T.ordinal(9), 'dokuzuncu');
  eq(T.ordinal(10), 'onuncu');
  eq(T.ordinal(25), 'yirmi beşinci');
  eq(T.ordinal(40), 'kırkıncı');
  eq(T.ordinal(60), 'altmışıncı');
  eq(T.ordinal(100), 'yüzüncü');
  eq(T.ordinal(1000), 'bininci');
  eq(T.ordinal(1000000), 'bir milyonuncu');
});

test('Uhrzeit', () => {
  eq(T.timeToTurkish(4, 15), 'Saat dördü çeyrek geçiyor.');
  eq(T.timeToTurkish(4, 45), 'Saat beşe çeyrek var.');
  eq(T.timeToTurkish(4, 52), 'Saat beşe sekiz var.');
  eq(T.timeToTurkish(3, 30), 'Saat üç buçuk.');
  eq(T.timeToTurkish(9, 0), 'Saat dokuz.');
  eq(T.timeToTurkish(9, 0, 'kacta'), 'Saat dokuzda.');
  eq(T.timeToTurkish(6, 10, 'kacta'), 'Saat altıyı on geçe.');
  eq(T.timeToTurkish(11, 40, 'kacta'), 'Saat on ikiye yirmi kala.');
  eq(T.timeToTurkish(0, 0), 'Saat on iki.');
  eq(T.timeToTurkish(13, 5), 'Saat biri beş geçiyor.');
});

test('Antwortbewertung', () => {
  eq(T.grade('Ben öğrenciyim.', ['Ben öğrenciyim']), 'ok');
  eq(T.grade('ben ogrenciyim', ['Ben öğrenciyim']), 'accent');
  eq(T.grade('Ankaraya gidiyorum', ["Ankara'ya gidiyorum"]), 'ok');
  eq(T.grade('Ben öğrenciym', ['Ben öğrenciyim']), 'typo');
  eq(T.grade('Ben öğretmenim', ['Ben öğrenciyim']), 'wrong');
  eq(T.grade('İSTANBUL', ['istanbul']), 'ok');
});

test('-li/-siz und lazım', () => {
  eq(T.adjLi('şeker'), 'şekerli');
  eq(T.adjLi('şeker', true), 'şekersiz');
  eq(T.adjLi('tuz'), 'tuzlu');
  eq(T.adjLi('tuz', true), 'tuzsuz');
  eq(T.adjLi('göz'), 'gözlü');
  eq(T.adjLi('eşya'), 'eşyalı');
  eq(T.adjLi('iş', true), 'işsiz');
  eq(T.adjLi('su', true), 'susuz');
  eq(T.lazim('gitmek', 0), 'gitmem lazım');
  eq(T.lazim('gelmek', 2), 'gelmesi lazım');
  eq(T.lazim('çalışmak', 1), 'çalışman lazım');
  eq(T.lazim('okumak', 3), 'okumamız lazım');
  eq(T.lazim('gitmek', 4), 'gitmeniz lazım');
  eq(T.lazim('gelmek', 5), 'gelmeleri lazım');
  eq(T.lazim('gitmek', 0, true), 'gitmemem lazım');
});
