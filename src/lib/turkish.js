// @ts-check
/**
 * Türkisch-Morphologie-Engine (ohne Abhängigkeiten, läuft im Browser und in Node-Tests).
 * Regeln nach Türk Dil Kurumu (TDK) / Standard-Lehrwerken (Yedi İklim, İstanbul Yabancılar İçin Türkçe).
 *
 * Enthält: Vokalharmonie (2er/4er), Fıstıkçı-Şahap-Assimilation, Konsonantenerweichung (Kaçtı/„Ketchup“),
 * Nomen-Deklination, Possessiv, Verbkonjugation (alle in der App gelernten Zeiten & Modi),
 * Zahlwörter, Ordnungszahlen und Uhrzeit.
 */

export const VOWELS = 'aeıioöuü';
export const BACK = 'aıou';
export const FRONT = 'eiöü';
/** Stimmlose Konsonanten – Merksatz „Fıstıkçı Şahap“ */
export const VOICELESS = 'fstkçşhp';

const lower = (/** @type {string} */ s) => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
const isVowel = (/** @type {string} */ c) => VOWELS.includes(c);

/**
 * Lehnwörter, deren Endungen trotz hinterem Vokal vorne gebildet werden
 * (z. B. saat → saatler, harf → harfi, rol → rolü). Aus dem Notizbuch: „Harfler, saatler, haller …“
 */
export const FRONT_EXCEPTIONS = new Set([
  'saat', 'harf', 'hayal', 'hal', 'kalp', 'rol', 'misal', 'sembol', 'gol', 'metal', 'seyahat', 'alkol',
  'meşgul', 'ideal', 'petrol', 'protokol', 'dikkat', 'kabul', 'istikbal', 'hakikat', 'sanat', 'cemaat',
  'saadet', 'hayat', 'kontrol', 'futbol', 'şefkat', 'emsal', 'ihtimal', 'idrak', 'helal', 'hilal', 'usul',
  'kemal', 'celal', 'jalal', 'meal', 'santral', 'mahsul', 'sual', 'hal', 'istiklal', 'kalp',
]);

/** Einsilbige Wörter, die trotzdem erweichen (Ausnahmen zur Grundregel) */
const SOFTEN_MONO = new Set(['renk', 'cenk', 'uç', 'dip', 'kurt', 'yurt', 'genç', 'cep', 'dert', 'kap', 'kalp', 'dört', 'harp']);
/** Mehrsilbige Wörter, die NICHT erweichen (Ausnahmen) */
const NO_SOFTEN = new Set(['saat', 'hukuk', 'devlet', 'millet', 'sanat', 'cumhuriyet', 'adalet', 'kuvvet', 'hayvanat', 'seyahat', 'dikkat', 'hakikat', 'cemaat', 'hayat', 'merhamet', 'nasihat', 'ticaret', 'ziyaret', 'şefkat', 'saadet', 'kabahat', 'rahat', 'hasret', 'kudret', 'nimet', 'izzet', 'kısmet', 'ahmet', 'mehmet', 'otobüs', 'kaset', 'bilet', 'paket', 'market', 'raket', 'roket', 'ceket', 'kibrit', 'sepet', 'kart', 'park', 'üst', 'alt', 'ast', 'bulut', 'sanat', 'tabiat', 'hürriyet', 'şikayet', 'şikâyet', 'ahenk']);
const SOFT_MAP = /** @type {Record<string,string>} */ ({ p: 'b', ç: 'c', t: 'd', k: 'ğ' });

/** Silbenzahl = Anzahl Vokale */
export function syllables(/** @type {string} */ w) {
  return [...lower(w)].filter(isVowel).length;
}

/** Letzter Vokal (berücksichtigt Lehnwort-Ausnahmen) */
export function lastVowel(/** @type {string} */ word) {
  const w = lower(word.trim().split(/\s+/).pop() || '');
  const chars = [...w].filter(isVowel);
  let v = chars[chars.length - 1] || 'e';
  if (FRONT_EXCEPTIONS.has(w)) v = /** @type {Record<string,string>} */ ({ a: 'e', ı: 'i', o: 'ö', u: 'ü' })[v] || v;
  return v;
}

/** Zweifache Vokalharmonie: a / e */
export function h2(/** @type {string} */ word) {
  return BACK.includes(lastVowel(word)) ? 'a' : 'e';
}

/** Vierfache Vokalharmonie: ı / i / u / ü */
export function h4(/** @type {string} */ word) {
  const v = lastVowel(word);
  return /** @type {Record<string,string>} */ ({ a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' })[v];
}

export function endsWithVowel(/** @type {string} */ w) {
  return isVowel(lower(w).slice(-1));
}
export function endsVoiceless(/** @type {string} */ w) {
  return VOICELESS.includes(lower(w).slice(-1));
}

/** Eigennamen (Großbuchstabe am Anfang) bekommen einen Apostroph: Ankara'ya */
function isProper(/** @type {string} */ w) {
  return /^[A-ZÇĞİÖŞÜ]/.test(w.trim());
}

/**
 * Konsonantenerweichung vor vokalisch anlautender Endung: kitap → kitab-, çocuk → çocuğ-, renk → reng-.
 * Gilt nicht für Eigennamen (Ahmet'i) und für Ausnahmewörter.
 */
export function soften(/** @type {string} */ word) {
  if (isProper(word)) return word;
  const w = lower(word);
  const last = w.slice(-1);
  if (!SOFT_MAP[last]) return word;
  const lastWord = w.split(/\s+/).pop() || w;
  if (NO_SOFTEN.has(lastWord)) return word;
  const mono = syllables(lastWord) <= 1;
  if (mono && !SOFTEN_MONO.has(lastWord)) return word;
  if (w.endsWith('nk')) return word.slice(0, -1) + 'g';
  return word.slice(0, -1) + SOFT_MAP[last];
}

function join(/** @type {string} */ stem, /** @type {string} */ suffix) {
  return isProper(stem) ? `${stem}'${suffix}` : stem + suffix;
}

// ---------------------------------------------------------------- Nomen

export const CASES = ['nom', 'acc', 'dat', 'loc', 'abl', 'gen', 'ins'];

/**
 * Nomen deklinieren.
 * @param {string} word
 * @param {'nom'|'acc'|'dat'|'loc'|'abl'|'gen'|'ins'|'pl'} kase
 */
export function decline(word, kase) {
  const w = word.trim();
  const lw = lower(w);
  const V = endsWithVowel(w);
  const T = endsVoiceless(w) ? 't' : 'd';
  switch (kase) {
    case 'nom':
      return w;
    case 'pl':
      return join(w, 'l' + h2(w) + 'r');
    case 'acc':
      if (lw === 'su') return 'suyu';
      if (lw === 'ne') return 'neyi';
      return V ? join(w, 'y' + h4(w)) : join(soften(w), h4(w));
    case 'dat':
      if (lw === 'ben') return 'bana';
      if (lw === 'sen') return 'sana';
      if (lw === 'su') return 'suya';
      return V ? join(w, 'y' + h2(w)) : join(soften(w), h2(w));
    case 'loc':
      return join(w, T + h2(w));
    case 'abl':
      return join(w, T + h2(w) + 'n');
    case 'gen':
      if (lw === 'ben') return 'benim';
      if (lw === 'biz') return 'bizim';
      if (lw === 'su') return 'suyun';
      return V ? join(w, 'n' + h4(w) + 'n') : join(soften(w), h4(w) + 'n');
    case 'ins':
      return V ? join(w, 'yl' + h2(w)) : join(w, 'l' + h2(w));
    default:
      return w;
  }
}

/**
 * Possessivendung (iyelik eki)
 * @param {string} word
 * @param {0|1|2|3|4|5} person  0=benim 1=senin 2=onun 3=bizim 4=sizin 5=onların
 */
export function possess(word, person) {
  const w = word.trim();
  if (lower(w) === 'su') return ['suyum', 'suyun', 'suyu', 'suyumuz', 'suyunuz', 'suları'][person];
  const V = endsWithVowel(w);
  const u = h4(w);
  const a = h2(w);
  const base = V ? w : soften(w);
  switch (person) {
    case 0: return join(base, (V ? '' : u) + 'm');
    case 1: return join(base, (V ? '' : u) + 'n');
    case 2: return join(base, (V ? 's' : '') + u);
    case 3: return join(base, (V ? '' : u) + 'm' + u + 'z');
    case 4: return join(base, (V ? '' : u) + 'n' + u + 'z');
    case 5: return join(w, 'l' + a + 'r' + (a === 'a' ? 'ı' : 'i'));
  }
  return w;
}

/** Personalendung für Nominalsätze (ben öğretmenim, sen hastasın …) */
export function copula(/** @type {string} */ word, /** @type {number} */ person) {
  const w = word.trim();
  const V = endsWithVowel(w);
  const u = h4(w);
  const a = h2(w);
  const base = V ? w : soften(w);
  switch (person) {
    case 0: return base + (V ? 'y' : '') + u + 'm';
    case 1: return w + 's' + u + 'n';
    case 2: return w;
    case 3: return base + (V ? 'y' : '') + u + 'z';
    case 4: return w + 's' + u + 'n' + u + 'z';
    case 5: return w + 'l' + a + 'r';
  }
  return w;
}

/** Vergangenheit des Nominalsatzes: -(y)dı (öğretmendim, hastaydı …) */
export function copulaPast(/** @type {string} */ word, /** @type {number} */ person) {
  const w = word.trim();
  const V = endsWithVowel(w);
  const T = endsVoiceless(w) ? 't' : 'd';
  const u = h4(w);
  const di = (V ? 'y' : '') + T + u;
  const end = ['m', 'n', '', 'k', 'n' + u + 'z', ''][person];
  if (person === 5) return w + 'l' + h2(w) + 'rd' + (h2(w) === 'a' ? 'ı' : 'i');
  return w + di + end;
}

// ---------------------------------------------------------------- Verben

/** Verben, deren Stamm-t vor Vokal zu d wird */
const T_TO_D = new Set(['git', 'et', 'tat', 'güt', 'seyret', 'dinlet']);
/** Einsilbige Verben mit Aorist auf -ır/-ir/-ur/-ür (die „13 Ausnahmen“) */
export const AORIST_IR = new Set(['al', 'bil', 'bul', 'dur', 'gel', 'gör', 'kal', 'ol', 'öl', 'san', 'var', 'ver', 'vur']);

export const PERSONS = ['ben', 'sen', 'o', 'biz', 'siz', 'onlar'];

/** Infinitiv → Stamm (gelmek → gel, etmek → et; „yardım etmek“ → „yardım et“) */
export function stemOf(/** @type {string} */ inf) {
  const s = inf.trim();
  if (/m[ae]k$/.test(s)) return s.slice(0, -3);
  return s;
}

/** Stamm vor Vokal (git → gid, et → ed, tat → tad). Gilt für zusammengesetzte Verben (rahatsız et → rahatsız ed). */
function vStem(/** @type {string} */ stem) {
  const parts = stem.split(' ');
  const v = parts.pop() || '';
  const lv = lower(v);
  let r = v;
  if (T_TO_D.has(lv) || (lv.endsWith('et') && syllables(lv) > 1 && /(seyret|hisset|affet|reddet|hallet|kaybet|zannet|terket|şükret|sabret|hapset)$/.test(lv))) r = v.slice(0, -1) + 'd';
  return [...parts, r].join(' ');
}

function lastWord(/** @type {string} */ s) {
  return s.split(' ').pop() || s;
}

/** Verb-Person-Endungen Typ 1 (Präsens, Aorist, Futur, miş, -makta): -(y)ım, -sın, Ø, -(y)ız, -sınız, -lar */
function persona(/** @type {string} */ form, /** @type {number} */ p) {
  const V = endsWithVowel(form);
  const u = h4(form);
  const a = h2(form);
  switch (p) {
    case 0: return form + (V ? 'y' : '') + u + 'm';
    case 1: return form + 's' + u + 'n';
    case 2: return form;
    case 3: return form + (V ? 'y' : '') + u + 'z';
    case 4: return form + 's' + u + 'n' + u + 'z';
    case 5: return form + 'l' + a + 'r';
  }
  return form;
}

/** Fragepartikel mı/mi/mu/mü nach Form, mit Personalendung */
function question(/** @type {string} */ form, /** @type {number} */ p) {
  const u = h4(form);
  const mi = 'm' + u;
  switch (p) {
    case 0: return `${form} ${mi}y${u}m`;
    case 1: return `${form} ${mi}s${u}n`;
    case 2: return `${form} ${mi}`;
    case 3: return `${form} ${mi}y${u}z`;
    case 4: return `${form} ${mi}s${u}n${u}z`;
    case 5: {
      const pl = form + 'l' + h2(form) + 'r';
      return `${pl} m${h4(pl)}`;
    }
  }
  return form;
}

/** Präsensstamm: gel → geli, başla → başlı, oku → oku, ye → yi, git → gidi */
function iyorStem(/** @type {string} */ stem) {
  const parts = stem.split(' ');
  let v = parts.pop() || '';
  const lv = lower(v);
  if (lv === 'ye') v = 'yi';
  else if (lv === 'de') v = 'di';
  else if (/[ae]$/.test(lv)) {
    const rest = v.slice(0, -1);
    v = rest + h4(rest);
  } else if (!endsWithVowel(lv)) {
    v = vStem(v) + h4(v);
  }
  return [...parts, v].join(' ');
}

/** Negationsstamm: gel → gelme, al → alma */
function neg(/** @type {string} */ stem) {
  return stem + 'm' + h2(stem);
}

/** Aorist-Vokal (positiv) */
export function aoristForm(/** @type {string} */ stem) {
  const w = lower(lastWord(stem));
  if (endsWithVowel(w)) {
    if (w === 'ye') return stem.slice(0, -2) + 'yer';
    if (w === 'de') return stem.slice(0, -2) + 'der';
    return stem + 'r';
  }
  const vs = vStem(stem);
  // zusammengesetzte et-Verben (hisset, affet …) verhalten sich wie „et“ → eder
  if (vs !== stem && w.endsWith('et')) return vs + 'er';
  if (syllables(w) === 1 && !AORIST_IR.has(w)) return vs + h2(w) + 'r';
  return vs + h4(w) + 'r';
}

/** -(y)acak/-(y)ecek mit Erweichung vor Vokal */
function futureStem(/** @type {string} */ stem) {
  const w = lower(lastWord(stem));
  let base;
  if (w === 'ye') base = stem.slice(0, -2) + 'yiy';
  else if (w === 'de') base = stem.slice(0, -2) + 'diy';
  else if (endsWithVowel(w)) base = stem + 'y';
  else base = vStem(stem);
  const a = h2(w);
  return base + a + 'c' + a + 'k';
}

function futurePersona(/** @type {string} */ f, /** @type {number} */ p) {
  // gelecek + im → geleceğim (k → ğ vor Vokal)
  if (p === 0 || p === 3) return persona(f.slice(0, -1) + 'ğ', p).replace(/ğy/, 'ğ');
  return persona(f, p);
}

/** -dı/-di/-du/-dü bzw. -tı… nach stimmlosen Konsonanten */
function diSuffix(/** @type {string} */ form) {
  return (endsVoiceless(form) ? 't' : 'd') + h4(form);
}

/** Vergangenheits-Endungen Typ 2: -m, -n, Ø, -k, -nız, -lar */
function pastPersona(/** @type {string} */ di, /** @type {number} */ p) {
  const u = h4(di);
  return di + ['m', 'n', '', 'k', 'n' + u + 'z', 'l' + h2(di) + 'r'][p];
}

/**
 * Alle in der App verwendeten Zeiten/Modi.
 * @typedef {'simdiki'|'gecmis'|'mis'|'gelecek'|'genis'|'emir'|'istek'|'yeterlik'|'makta'|'gereklilik'} Tense
 * @typedef {'pos'|'neg'|'q'|'negq'} Mode
 */
export const TENSES = /** @type {const} */ ([
  { id: 'simdiki', tr: 'Şimdiki zaman', de: 'Präsens (-iyor)', ar: 'المضارع المستمر' },
  { id: 'gecmis', tr: 'Görülen geçmiş zaman', de: 'Vergangenheit (-di)', ar: 'الماضي الشهودي' },
  { id: 'mis', tr: 'Öğrenilen geçmiş zaman', de: 'Erzählvergangenheit (-miş)', ar: 'الماضي النقلي' },
  { id: 'gelecek', tr: 'Gelecek zaman', de: 'Futur (-ecek)', ar: 'المستقبل' },
  { id: 'genis', tr: 'Geniş zaman', de: 'Aorist (-ir/-er)', ar: 'الزمن الواسع' },
  { id: 'makta', tr: 'Şimdiki zaman (resmî)', de: 'Formelles Präsens (-makta)', ar: 'المضارع الرسمي' },
  { id: 'emir', tr: 'Emir kipi', de: 'Imperativ', ar: 'فعل الأمر' },
  { id: 'istek', tr: 'İstek kipi', de: 'Optativ (-eyim, -elim)', ar: 'صيغة الطلب' },
  { id: 'yeterlik', tr: 'Yeterlik fiili', de: 'Können (-ebil)', ar: 'الاستطاعة' },
  { id: 'gereklilik', tr: 'Gereklilik kipi', de: 'Müssen (-meli)', ar: 'الوجوب' },
]);

/**
 * Konjugiert ein Verb.
 * @param {string} infinitive z. B. „gelmek“, „yardım etmek“
 * @param {Tense} tense
 * @param {number} p Person 0–5
 * @param {Mode} [mode]
 * @returns {string}
 */
export function conjugate(infinitive, tense, p, mode = 'pos') {
  const stem = stemOf(infinitive);
  const isNeg = mode === 'neg' || mode === 'negq';
  const isQ = mode === 'q' || mode === 'negq';
  const w = lower(lastWord(stem));

  switch (tense) {
    case 'simdiki': {
      const base = isNeg ? stem + 'm' + h4(stem) + 'yor' : iyorStem(stem) + 'yor';
      return isQ ? question(base, p) : persona(base, p);
    }
    case 'gecmis': {
      const b = isNeg ? neg(stem) : stem; // -di beginnt mit Konsonant → keine Erweichung
      const di = b + diSuffix(b);
      const form = pastPersona(di, p);
      return isQ ? `${form} m${h4(form)}` : form;
    }
    case 'mis': {
      const b = isNeg ? neg(stem) : stem;
      const f = b + 'm' + h4(b) + 'ş';
      return isQ ? question(f, p) : persona(f, p);
    }
    case 'gelecek': {
      const f = isNeg ? neg(stem) + 'y' + h2(stem) + 'c' + h2(stem) + 'k' : futureStem(stem);
      if (isQ) return question(f, p);
      return futurePersona(f, p);
    }
    case 'genis': {
      if (!isNeg) {
        const f = aoristForm(stem);
        return isQ ? question(f, p) : persona(f, p);
      }
      const n = neg(stem); // gelme / alma
      const a = h2(stem);
      if (!isQ) {
        return [n + 'm', n + 'zs' + h4(n + 'z') + 'n', n + 'z', n + 'y' + h4(n) + 'z', n + 'zs' + h4(n + 'z') + 'n' + h4(n + 'z') + 'z', n + 'zl' + a + 'r'][p];
      }
      return question(n + 'z', p);
    }
    case 'makta': {
      const b = isNeg ? neg(stem) : stem;
      const f = b + 'm' + h2(b) + 'kt' + h2(b);
      return isQ ? question(f, p) : persona(f, p);
    }
    case 'emir': {
      // ben/biz gibt es im Imperativ nicht → Optativ wird verwendet
      const b = isNeg ? neg(stem) : stem;
      const vb = isNeg ? b : vStem(stem);
      const u = h4(b);
      const V = endsWithVowel(b);
      let y = V ? 'y' : '';
      let vb2 = vb;
      if (!isNeg && w === 'ye') { vb2 = stem.slice(0, -2) + 'yi'; y = 'y'; }
      if (!isNeg && w === 'de') { vb2 = stem; y = 'y'; }
      const forms = ['', b, b + 's' + u + 'n', '', vb2 + y + h4(vb2) + 'n', b + 's' + u + 'nl' + h2(b) + 'r'];
      if (p === 0 || p === 3) return '';
      return isQ ? `${forms[p]} m${h4(forms[p])}` : forms[p];
    }
    case 'istek': {
      const b = isNeg ? neg(stem) : stem;
      let base;
      if (!isNeg && w === 'ye') base = stem.slice(0, -2) + 'yiy';
      else if (!isNeg && w === 'de') base = stem.slice(0, -2) + 'diy';
      else base = endsWithVowel(b) ? b + 'y' : vStem(b);
      const a = h2(b);
      const e = base + a;
      const forms = [e + 'y' + h4(e) + 'm', e + 's' + h4(e) + 'n', e, e + 'l' + h4(e) + 'm', e + 's' + h4(e) + 'n' + h4(e) + 'z', e + 'l' + a + 'r'];
      return isQ ? `${forms[p]} m${h4(forms[p])}` : forms[p];
    }
    case 'yeterlik': {
      // positiv: gelebilirim; negativ: gelemem (Aorist-Negation von -e)
      let base;
      if (w === 'ye') base = stem.slice(0, -2) + 'yiy';
      else if (w === 'de') base = stem.slice(0, -2) + 'diy';
      else base = endsWithVowel(stem) ? stem + 'y' : vStem(stem);
      const a = h2(stem);
      if (!isNeg) {
        const f = base + a + 'bilir';
        return isQ ? question(f, p) : persona(f, p);
      }
      const n = base + a + 'm' + a; // geleme
      if (!isQ) return [n + 'm', n + 'zs' + h4(n + 'z') + 'n', n + 'z', n + 'y' + h4(n) + 'z', n + 'zs' + h4(n + 'z') + 'n' + h4(n + 'z') + 'z', n + 'zl' + a + 'r'][p];
      return question(n + 'z', p);
    }
    case 'gereklilik': {
      const b = isNeg ? neg(stem) : stem;
      const a = h2(b);
      const f = b + 'm' + a + 'l' + (a === 'a' ? 'ı' : 'i');
      return isQ ? question(f, p) : persona(f, p);
    }
  }
  return stem;
}

/** Vergangene Fähigkeit: gelebildim / gelemedim */
export function abilityPast(/** @type {string} */ inf, /** @type {number} */ p, neg = false) {
  const stem = stemOf(inf);
  const w = lower(lastWord(stem));
  let base;
  if (w === 'ye') base = stem.slice(0, -2) + 'yiy';
  else if (w === 'de') base = stem.slice(0, -2) + 'diy';
  else base = endsWithVowel(stem) ? stem + 'y' : vStem(stem);
  const a = h2(stem);
  const b = neg ? base + a + 'm' + a : base + a + 'bil';
  return pastPersona(b + diSuffix(b), p);
}

// ---------------------------------------------------------------- Partizipien & Konverben

/** Partizip -(y)an/-(y)en: gelen, okuyan, yapan */
export function participleAn(/** @type {string} */ inf, neg = false) {
  const stem = stemOf(inf);
  const b = neg ? neg_(stem) : stem;
  const w = lower(lastWord(b));
  if (!neg && w === 'ye') return b.slice(0, -2) + 'yiyen';
  if (!neg && w === 'de') return b.slice(0, -2) + 'diyen';
  return (endsWithVowel(b) ? b + 'y' : vStem(b)) + h2(b) + 'n';
}
function neg_(/** @type {string} */ s) { return neg(s); }

/** Partizip -dık + Possessiv: beğendiğim, gittiğin, yaptığımız */
export function participleDik(/** @type {string} */ inf, /** @type {number} */ p, negative = false) {
  const stem = stemOf(inf);
  const b = negative ? neg(stem) : stem;
  const T = endsVoiceless(b) ? 't' : 'd';
  const u = h4(b);
  const dig = b + T + u + 'ğ';
  return [dig + u + 'm', dig + u + 'n', dig + u, dig + u + 'm' + u + 'z', dig + u + 'n' + u + 'z', b + T + u + 'kl' + h2(b) + 'r' + (h2(b) === 'a' ? 'ı' : 'i')][p];
}

/** Konverb -(y)arak/-(y)erek: gülerek, koşarak */
export function converbErek(/** @type {string} */ inf) {
  const stem = stemOf(inf);
  const w = lower(lastWord(stem));
  if (w === 'ye') return stem.slice(0, -2) + 'yiyerek';
  if (w === 'de') return stem.slice(0, -2) + 'diyerek';
  const a = h2(stem);
  return (endsWithVowel(stem) ? stem + 'y' : vStem(stem)) + a + 'r' + a + 'k';
}

/** Konverb -(y)ıp: alıp, gidip, okuyup */
export function converbIp(/** @type {string} */ inf) {
  const stem = stemOf(inf);
  const w = lower(lastWord(stem));
  if (w === 'ye') return stem.slice(0, -2) + 'yiyip';
  if (w === 'de') return stem.slice(0, -2) + 'deyip';
  return (endsWithVowel(stem) ? stem + 'y' : vStem(stem)) + h4(stem) + 'p';
}

/** Konverb -madan/-meden: görmeden, okumadan */
export function converbMadan(/** @type {string} */ inf) {
  const stem = stemOf(inf);
  const a = h2(stem);
  return stem + 'm' + a + 'd' + a + 'n';
}

/** Verbalnomen -ma/-me, -(y)ış/-(y)iş */
export function verbalNoun(/** @type {string} */ inf, /** @type {'ma'|'is'} */ type) {
  const stem = stemOf(inf);
  if (type === 'ma') return stem + 'm' + h2(stem);
  const w = lower(lastWord(stem));
  if (w === 'ye') return stem.slice(0, -2) + 'yiyiş';
  if (w === 'de') return stem.slice(0, -2) + 'deyiş';
  return (endsWithVowel(stem) ? stem + 'y' : vStem(stem)) + h4(stem) + 'ş';
}

// ---------------------------------------------------------------- Diathesen (Çatı)

const CAUSATIVE_IRREG = /** @type {Record<string,string>} */ ({
  iç: 'içir', düş: 'düşür', piş: 'pişir', doğ: 'doğur', kalk: 'kaldır', gör: 'göster', ye: 'yedir',
  de: 'dedirt', kork: 'korkut', bat: 'batır', kaç: 'kaçır', uç: 'uçur', yat: 'yatır', art: 'artır',
  ak: 'akıt', bit: 'bitir', şiş: 'şişir', taş: 'taşır', çık: 'çıkar', kop: 'kopar', it: 'ittir', git: 'götür',
  geç: 'geçir', duy: 'duyur', em: 'emzir', otur: 'oturt', anla: 'anlat',
});

/** Kausativ (Ettirgen): yap → yaptır, oku → okut, gül → güldür */
export function causative(/** @type {string} */ inf) {
  const stem = stemOf(inf);
  const w = lower(lastWord(stem));
  const head = stem.slice(0, stem.length - w.length);
  if (CAUSATIVE_IRREG[w]) return head + CAUSATIVE_IRREG[w] + 'm' + h2(CAUSATIVE_IRREG[w]) + 'k';
  let c;
  if (endsWithVowel(w) || (syllables(w) > 1 && /[rl]$/.test(w))) c = stem + 't';
  else c = stem + (endsVoiceless(w) ? 't' : 'd') + h4(w) + 'r';
  return c + 'm' + h2(c) + 'k';
}

/** Passiv (Edilgen): yap → yapıl, oku → okun, bul → bulun */
export function passive(/** @type {string} */ inf) {
  const stem = stemOf(inf);
  const w = lower(lastWord(stem));
  let p;
  if (endsWithVowel(w)) p = stem + 'n';
  else if (w.endsWith('l')) p = stem + h4(w) + 'n';
  else p = vStem(stem) + h4(w) + 'l';
  if (w === 'ye') p = stem.slice(0, -2) + 'yen';
  if (w === 'de') p = stem.slice(0, -2) + 'den';
  return p + 'm' + h2(p) + 'k';
}

// ---------------------------------------------------------------- Zahlen

const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

function under1000(/** @type {number} */ n) {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  const out = [];
  if (h) out.push(h === 1 ? 'yüz' : `${ONES[h]} yüz`);
  if (t) out.push(TENS[t]);
  if (o) out.push(ONES[o]);
  return out.join(' ');
}

/** Zahl → Türkisch: 1993 → „bin dokuz yüz doksan üç“ */
export function numberToTurkish(/** @type {number} */ n) {
  if (!Number.isFinite(n)) return '';
  if (n === 0) return 'sıfır';
  if (n < 0) return 'eksi ' + numberToTurkish(-n);
  n = Math.floor(n);
  const scales = [
    [1e12, 'trilyon'],
    [1e9, 'milyar'],
    [1e6, 'milyon'],
    [1e3, 'bin'],
  ];
  const out = [];
  for (const [v, name] of /** @type {[number,string][]} */ (scales)) {
    const q = Math.floor(n / v);
    if (q) {
      if (v === 1e3 && q === 1) out.push('bin');
      else out.push(`${under1000(q)} ${name}`);
      n %= v;
    }
  }
  if (n) out.push(under1000(n));
  return out.join(' ');
}

/** Ordnungszahl: 3 → üçüncü, 25 → yirmi beşinci */
export function ordinal(/** @type {number} */ n) {
  const w = numberToTurkish(n);
  const fixed = w.endsWith('dört') ? w.slice(0, -4) + 'dörd' : w;
  return fixed + (endsWithVowel(fixed) ? 'nc' : h4(fixed) + 'nc') + h4(fixed);
}

/** Distributiv / Bruch u. ä. nicht benötigt. */

// ---------------------------------------------------------------- Uhrzeit

function hourWord(/** @type {number} */ h) {
  return numberToTurkish(h % 12 || 12);
}

/**
 * Uhrzeit auf Türkisch.
 * @param {number} h 0–23
 * @param {number} m 0–59
 * @param {'kac'|'kacta'} type „Saat kaç?“ (Wie spät?) oder „Saat kaçta?“ (Um wie viel Uhr?)
 */
export function timeToTurkish(h, m, type = 'kac') {
  const cur = hourWord(h);
  const next = hourWord(h + 1);
  if (m === 0) return type === 'kac' ? `Saat ${cur}.` : `Saat ${decline(cur, 'loc')}.`;
  if (m === 30) return type === 'kac' ? `Saat ${cur} buçuk.` : `Saat ${cur} buçukta.`;
  if (m < 30) {
    const mins = m === 15 ? 'çeyrek' : numberToTurkish(m);
    return type === 'kac' ? `Saat ${decline(cur, 'acc')} ${mins} geçiyor.` : `Saat ${decline(cur, 'acc')} ${mins} geçe.`;
  }
  const left = 60 - m;
  const mins = left === 15 ? 'çeyrek' : numberToTurkish(left);
  return type === 'kac' ? `Saat ${decline(next, 'dat')} ${mins} var.` : `Saat ${decline(next, 'dat')} ${mins} kala.`;
}

// ---------------------------------------------------------------- Vergleich von Antworten

/** Normalisiert eine Antwort für den Vergleich (Groß/Klein, Satzzeichen, Leerzeichen, Apostrophe). */
export function normalize(/** @type {string} */ s) {
  return lower(s)
    .replace(/[’‘`´]/g, "'")
    .replace(/[.,!?¿¡;:"“”()«»…–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Entfernt türkische Sonderzeichen (für den „fast richtig“-Hinweis) */
export function stripDiacritics(/** @type {string} */ s) {
  return normalize(s).replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/'/g, '');
}

/**
 * Bewertet eine Antwort.
 * @param {string} given
 * @param {string[]} accepted
 * @returns {'ok'|'accent'|'typo'|'wrong'}
 */
export function grade(given, accepted) {
  const g = normalize(given);
  if (!g) return 'wrong';
  const gNoApos = g.replace(/'/g, '');
  for (const a of accepted) {
    const n = normalize(a);
    if (g === n || gNoApos === n.replace(/'/g, '')) return 'ok';
  }
  const gs = stripDiacritics(given);
  for (const a of accepted) if (gs === stripDiacritics(a)) return 'accent';
  for (const a of accepted) {
    const n = stripDiacritics(a);
    if (n.length > 6 && levenshtein(gs, n) <= 1) return 'typo';
  }
  return 'wrong';
}

export function levenshtein(/** @type {string} */ a, /** @type {string} */ b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

// ---------------------------------------------------------------- Adjektivbildung & Notwendigkeit

/** -lı/-li/-lu/-lü (mit) bzw. -sız/-siz/-suz/-süz (ohne): şekerli, tuzsuz */
export function adjLi(/** @type {string} */ noun, without = false) {
  const w = noun.trim();
  const u = h4(w);
  return without ? w + 's' + u + 'z' : w + 'l' + u;
}

/** „X muss …“: benim gitmem lazım, onun gelmesi lazım */
export function lazim(/** @type {string} */ inf, /** @type {number} */ p, negative = false) {
  const stem = stemOf(inf);
  const base = negative ? stem + 'm' + h2(stem) + 'm' + h2(stem) : stem + 'm' + h2(stem);
  return `${possess(base, /** @type {0} */ (p))} lazım`;
}
