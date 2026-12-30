// Unendliche Übungen aus der Grammatik-Engine
import * as G from '../lib/turkish.js';
import type { Txt } from './ui';
import { pick, shuffle } from './ui';

export type Item =
  | { k: 'choice'; prompt: Txt; show?: string; showTxt?: Txt; sub?: Txt; options: string[]; answer: number; why?: Txt; speak?: string; key?: string; src?: string; optTxt?: boolean }
  | { k: 'type'; prompt: Txt; show?: string; showTxt?: Txt; sub?: Txt; hint?: Txt; accept: string[]; why?: Txt; speak?: string; key?: string; src?: string }
  | { k: 'order'; prompt: Txt; sub: Txt; words: string[]; accept: string[]; speak: string; src?: string }
  | { k: 'listen'; prompt: Txt; speak: string; accept: string[]; sub?: Txt; src?: string };

export const VERBS: [string, string, string][] = [
  ['gelmek', 'kommen', 'يأتي'],
  ['gitmek', 'gehen', 'يذهب'],
  ['yapmak', 'machen', 'يفعل'],
  ['okumak', 'lesen', 'يقرأ'],
  ['yazmak', 'schreiben', 'يكتب'],
  ['almak', 'nehmen, kaufen', 'يأخذ'],
  ['vermek', 'geben', 'يعطي'],
  ['görmek', 'sehen', 'يرى'],
  ['bilmek', 'wissen', 'يعرف'],
  ['içmek', 'trinken', 'يشرب'],
  ['yemek', 'essen', 'يأكل'],
  ['konuşmak', 'sprechen', 'يتكلم'],
  ['çalışmak', 'arbeiten', 'يعمل'],
  ['sevmek', 'lieben', 'يحب'],
  ['anlamak', 'verstehen', 'يفهم'],
  ['beklemek', 'warten', 'ينتظر'],
  ['oturmak', 'sitzen, wohnen', 'يجلس'],
  ['uyumak', 'schlafen', 'ينام'],
  ['başlamak', 'beginnen', 'يبدأ'],
  ['söylemek', 'sagen', 'يقول'],
  ['bulmak', 'finden', 'يجد'],
  ['açmak', 'öffnen', 'يفتح'],
  ['kapatmak', 'schließen', 'يغلق'],
  ['getirmek', 'bringen', 'يحضر'],
  ['öğrenmek', 'lernen', 'يتعلم'],
  ['izlemek', 'anschauen', 'يشاهد'],
  ['dinlemek', 'zuhören', 'يستمع'],
  ['koşmak', 'rennen', 'يركض'],
  ['gülmek', 'lachen', 'يضحك'],
  ['unutmak', 'vergessen', 'ينسى'],
  ['aramak', 'anrufen, suchen', 'يتصل / يبحث'],
  ['düşünmek', 'denken', 'يفكر'],
  ['yardım etmek', 'helfen', 'يساعد'],
  ['göndermek', 'schicken', 'يرسل'],
  ['beğenmek', 'mögen', 'يُعجب'],
  ['çıkmak', 'hinausgehen', 'يخرج'],
  ['girmek', 'eintreten', 'يدخل'],
  ['dönmek', 'zurückkehren', 'يعود'],
  ['ödemek', 'bezahlen', 'يدفع'],
  ['satmak', 'verkaufen', 'يبيع'],
];

export const NOUNS: [string, string, string][] = [
  ['ev', 'Haus', 'بيت'],
  ['okul', 'Schule', 'مدرسة'],
  ['araba', 'Auto', 'سيارة'],
  ['kitap', 'Buch', 'كتاب'],
  ['masa', 'Tisch', 'طاولة'],
  ['çarşı', 'Markt', 'سوق'],
  ['İstanbul', 'Istanbul', 'إسطنبول'],
  ['Ankara', 'Ankara', 'أنقرة'],
  ['Almanya', 'Deutschland', 'ألمانيا'],
  ['Suriye', 'Syrien', 'سوريا'],
  ['Türkiye', 'Türkei', 'تركيا'],
  ['ağaç', 'Baum', 'شجرة'],
  ['çocuk', 'Kind', 'طفل'],
  ['öğretmen', 'Lehrer', 'معلّم'],
  ['kapı', 'Tür', 'باب'],
  ['park', 'Park', 'حديقة عامة'],
  ['sokak', 'Gasse', 'زقاق'],
  ['mutfak', 'Küche', 'مطبخ'],
  ['dolap', 'Schrank', 'خزانة'],
  ['cami', 'Moschee', 'جامع'],
  ['hastane', 'Krankenhaus', 'مستشفى'],
  ['iş', 'Arbeit', 'عمل'],
  ['otobüs', 'Bus', 'حافلة'],
  ['uçak', 'Flugzeug', 'طائرة'],
  ['köprü', 'Brücke', 'جسر'],
  ['göz', 'Auge', 'عين'],
  ['süt', 'Milch', 'حليب'],
  ['renk', 'Farbe', 'لون'],
  ['saat', 'Uhr', 'ساعة'],
  ['oda', 'Zimmer', 'غرفة'],
];

const ADJ: [string, string, string][] = [
  ['öğretmen', 'Lehrer', 'معلّم'],
  ['öğrenci', 'Schüler', 'طالب'],
  ['doktor', 'Arzt', 'طبيب'],
  ['hasta', 'krank', 'مريض'],
  ['yorgun', 'müde', 'متعب'],
  ['mutlu', 'glücklich', 'سعيد'],
  ['üzgün', 'traurig', 'حزين'],
  ['evli', 'verheiratet', 'متزوج'],
  ['bekar', 'ledig', 'أعزب'],
  ['güzel', 'schön', 'جميل'],
  ['zayıf', 'dünn', 'نحيف'],
  ['güçlü', 'stark', 'قوي'],
  ['iyi', 'gut', 'بخير'],
  ['genç', 'jung', 'شاب'],
  ['Türk', 'Türke', 'تركي'],
  ['evde', 'zu Hause', 'في البيت'],
  ['işte', 'bei der Arbeit', 'في العمل'],
  ['erkek', 'Mann', 'رجل'],
  ['aktör', 'Schauspieler', 'ممثل'],
  ['çalışkan', 'fleißig', 'مجتهد'],
];

const P_DE = ['ich', 'du', 'er/sie', 'wir', 'ihr/Sie', 'sie (Pl.)'];
const P_AR = ['أنا', 'أنت', 'هو/هي', 'نحن', 'أنتم', 'هم'];
const POSS = ['benim', 'senin', 'onun', 'bizim', 'sizin', 'onların'];

const MODE_TXT: Record<string, Txt> = {
  pos: { de: 'positiv', ar: 'إثبات' },
  neg: { de: 'verneint', ar: 'نفي' },
  q: { de: 'Frage', ar: 'سؤال' },
  negq: { de: 'verneinte Frage', ar: 'سؤال منفي' },
};

const rnd = (n: number) => (Math.random() * n) | 0;

/** Plausible Falschformen: vertauschte Harmonievokale, d/t, Erweichung */
export function variants(correct: string, n = 3): string[] {
  const out = new Set<string>();
  const swaps: [RegExp, string[]][] = [
    [/ı/g, ['i', 'u']],
    [/i/g, ['ı', 'ü']],
    [/u/g, ['ü', 'ı']],
    [/ü/g, ['u', 'i']],
    [/a/g, ['e']],
    [/e/g, ['a']],
    [/d/g, ['t']],
    [/t/g, ['d']],
    [/ğ/g, ['k', 'g']],
    [/b/g, ['p']],
    [/c/g, ['ç']],
    [/y/g, ['']],
  ];
  // nur hinten (Endungen) verändern: letzte 5 Zeichen
  const cut = Math.max(0, correct.length - 6);
  const head = correct.slice(0, cut);
  const tail = correct.slice(cut);
  for (let tries = 0; tries < 60 && out.size < n; tries++) {
    const [re, reps] = pick(swaps);
    const matches = [...tail.matchAll(new RegExp(re.source, 'g'))];
    if (!matches.length) continue;
    const m = pick(matches);
    const w = head + tail.slice(0, m.index!) + pick(reps) + tail.slice(m.index! + 1);
    if (w !== correct && w.length > 1) out.add(w);
  }
  return [...out];
}

export function choiceFrom(correct: string, distract: string[], base: Omit<Extract<Item, { k: 'choice' }>, 'k' | 'options' | 'answer'>): Item {
  const opts = shuffle([correct, ...[...new Set(distract)].filter((d) => d && d !== correct).slice(0, 3)]);
  return { k: 'choice', options: opts, answer: opts.indexOf(correct), ...base };
}

const TENSE_IDS = ['simdiki', 'gecmis', 'mis', 'gelecek', 'genis', 'makta', 'yeterlik'] as const;

function tenseItem(tense: (typeof TENSE_IDS)[number] | 'emir' | 'istek'): Item {
  const [inf, de, ar] = pick(VERBS);
  let p = rnd(6);
  if (tense === 'emir') p = pick([1, 2, 4, 5]);
  const modes = tense === 'emir' ? ['pos', 'neg'] : tense === 'istek' ? ['pos', 'neg', 'q'] : tense === 'makta' ? ['pos', 'neg'] : ['pos', 'neg', 'q', 'negq'];
  const mode = pick(modes) as 'pos';
  const correct = G.conjugate(inf, tense, p, mode);
  const tinfo = G.TENSES.find((x) => x.id === tense)!;
  const others = [
    ...variants(correct),
    G.conjugate(inf, tense, (p + 1) % 6, mode),
    G.conjugate(inf, pick(TENSE_IDS.filter((x) => x !== tense)), p, mode),
  ].filter(Boolean);
  const prompt: Txt = {
    de: `Bilde: ${inf} (${de}) · ${PERSONS_TR[p]} · ${tinfo.de} · ${MODE_TXT[mode].de}`,
    ar: `صرّف: ${inf} (${ar}) · ${PERSONS_TR[p]} · ${tinfo.ar} · ${MODE_TXT[mode].ar}`,
  };
  const show = `${PERSONS_TR[p]} + ${inf}`;
  if (Math.random() < 0.5) return { k: 'type', prompt, show, accept: [correct], speak: `${PERSONS_TR[p]} ${correct}`, key: `gen:${tense}` };
  return choiceFrom(correct, others, { prompt, show, speak: `${PERSONS_TR[p]} ${correct}`, key: `gen:${tense}` });
}
const PERSONS_TR = G.PERSONS;

const CASE_TXT: Record<string, Txt> = {
  dat: { de: 'wohin / wem? (-e)', ar: 'إلى أين؟ (-e)' },
  loc: { de: 'wo? (-de)', ar: 'أين؟ (-de)' },
  abl: { de: 'woher? (-den)', ar: 'من أين؟ (-den)' },
  acc: { de: 'bestimmtes Objekt (-i)', ar: 'مفعول به معرّف (-i)' },
  gen: { de: 'Genitiv „des …“ (-in)', ar: 'المضاف إليه (-in)' },
  ins: { de: 'mit (-le)', ar: 'مع / بـ (-le)' },
  pl: { de: 'Plural (-ler)', ar: 'الجمع (-ler)' },
};

function caseItem(kase: 'dat' | 'loc' | 'abl' | 'acc' | 'gen' | 'ins' | 'pl'): Item {
  const [n, de, ar] = pick(NOUNS);
  const correct = G.decline(n, kase);
  const others = [...variants(correct), ...['dat', 'loc', 'abl', 'acc'].filter((c) => c !== kase).map((c) => G.decline(n, c as 'dat'))];
  const prompt: Txt = { de: `${n} (${de}) → ${CASE_TXT[kase].de}`, ar: `${n} (${ar}) ← ${CASE_TXT[kase].ar}` };
  if (Math.random() < 0.45) return { k: 'type', prompt, show: n, accept: [correct, correct.replace("'", '')], speak: correct, key: `gen:case-${kase}` };
  return choiceFrom(correct, others, { prompt, show: n, speak: correct, key: `gen:case-${kase}` });
}

function possItem(): Item {
  const [n, de, ar] = pick(NOUNS.filter((x) => !/^[A-ZİÇŞÖÜ]/.test(x[0])));
  const p = rnd(6);
  const correct = G.possess(n, p as 0);
  const others = [...variants(correct), G.possess(n, ((p + 1) % 6) as 0), G.possess(n, ((p + 2) % 6) as 0)];
  const prompt: Txt = { de: `${POSS[p]} + ${n} (${de})`, ar: `${POSS[p]} + ${n} (${ar})` };
  return Math.random() < 0.4
    ? { k: 'type', prompt, show: `${POSS[p]} ${n}`, accept: [correct, `${POSS[p]} ${correct}`], speak: `${POSS[p]} ${correct}`, key: 'gen:possess' }
    : choiceFrom(correct, others, { prompt, show: `${POSS[p]} ${n}`, speak: `${POSS[p]} ${correct}`, key: 'gen:possess' });
}

function copulaItem(past = false): Item {
  const [w, de, ar] = pick(ADJ);
  const p = rnd(6);
  const correct = past ? G.copulaPast(w, p) : G.copula(w, p);
  const others = [...variants(correct), past ? G.copula(w, p) : G.copulaPast(w, p), (past ? G.copulaPast : G.copula)(w, (p + 1) % 6)];
  const prompt: Txt = past
    ? { de: `„${P_DE[p]} war ${de}“`, ar: `«${P_AR[p]} كان ${ar}»` }
    : { de: `„${P_DE[p]} bin/ist … ${de}“`, ar: `«${P_AR[p]} … ${ar}»` };
  return choiceFrom(correct, others, { prompt, show: `${G.PERSONS[p]} + ${w}`, speak: `${G.PERSONS[p]} ${correct}`, key: past ? 'gen:copula-past' : 'gen:copula' });
}

function numberItem(): Item {
  const ranges = [10, 20, 100, 100, 1000, 10000, 100000, 2000000];
  const max = pick(ranges);
  const n = max <= 20 ? rnd(max + 1) : rnd(max) + 1;
  const w = G.numberToTurkish(n);
  const fmt = n.toLocaleString('de-DE');
  if (Math.random() < 0.5) {
    const opts = [n + 1, n - 1, n + 10, n * 10, Number(String(n).split('').reverse().join(''))].filter((x) => x >= 0 && x !== n).map((x) => G.numberToTurkish(x));
    return choiceFrom(w, shuffle(opts), { prompt: { de: `Wie sagt man ${fmt}?`, ar: `كيف نقول ${fmt}؟` }, showTxt: { de: fmt, ar: fmt }, speak: w, key: 'gen:numbers' });
  }
  const opts = [n + 1, n + 10, n - 10, n * 10, n + 100].filter((x) => x >= 0 && x !== n).map((x) => x.toLocaleString('de-DE'));
  const it = choiceFrom(fmt, shuffle(opts), { prompt: { de: 'Welche Zahl hörst/liest du?', ar: 'أي رقم تسمع/تقرأ؟' }, show: w, speak: w, key: 'gen:numbers' });
  (it as any).optTxt = true;
  return it;
}

function ordinalItem(): Item {
  const n = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 21, 25, 30, 40, 50, 60, 70, 80, 90, 100, 1000]);
  const c = G.ordinal(n);
  return choiceFrom(c, variants(c), { prompt: { de: `Ordnungszahl: ${n}.`, ar: `العدد الترتيبي: ${n}` }, showTxt: { de: `${n}.`, ar: `${n}.` }, speak: c, key: 'gen:ordinal' });
}

function clockItem(): Item {
  const h = rnd(12) + 1;
  const m = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 52, 8]);
  const type = Math.random() < 0.7 ? 'kac' : 'kacta';
  const c = G.timeToTurkish(h, m, type);
  const shown = `${h}:${String(m).padStart(2, '0')}`;
  const others = [G.timeToTurkish(h, (m + 15) % 60, type), G.timeToTurkish((h % 12) + 1, m, type), G.timeToTurkish(h, m, type === 'kac' ? 'kacta' : 'kac')];
  // typischer Fehler: falscher Fall (dörde ↔ dördü)
  const swapped = c.replace(/(\S+) (çeyrek|\S+) geçiyor/, (_, hw, mm) => `${G.decline(G.numberToTurkish(h).split(' ').pop()!, 'dat')} ${mm} geçiyor`);
  if (swapped !== c) others.unshift(swapped);
  return choiceFrom(c, others, {
    prompt: type === 'kac' ? { de: `Saat kaç? (${shown})`, ar: `كم الساعة؟ (${shown})` } : { de: `Saat kaçta? – um ${shown}`, ar: `في أي ساعة؟ – ${shown}` },
    showTxt: { de: `🕰️ ${shown}`, ar: `🕰️ ${shown}` },
    speak: c,
    key: 'gen:clock',
  });
}

function participleItem(kind: 'an' | 'dik'): Item {
  const [inf, de, ar] = pick(VERBS.filter((v) => !v[0].includes(' ')));
  if (kind === 'an') {
    const neg = Math.random() < 0.3;
    const c = G.participleAn(inf, neg);
    return choiceFrom(c, [...variants(c), G.participleDik(inf, 2), G.converbErek(inf)], {
      prompt: { de: `Partizip „der/die … ${neg ? 'nicht ' : ''}${de}“ (-an)`, ar: `اسم الفاعل «الذي ${neg ? 'لا ' : ''}${ar}» (-an)` },
      show: inf,
      speak: c,
      key: 'gen:participle-an',
    });
  }
  const p = rnd(6);
  const c = G.participleDik(inf, p);
  return choiceFrom(c, [...variants(c), G.participleDik(inf, (p + 1) % 6), G.participleAn(inf)], {
    prompt: { de: `„das, was ${P_DE[p]} … (${de})“ – ${POSS[p]} + -dik`, ar: `«الذي … ${P_AR[p]} (${ar})» – ${POSS[p]} + -dik` },
    show: `${POSS[p]} + ${inf}`,
    speak: c,
    key: 'gen:participle-dik',
  });
}

function converbItem(): Item {
  const [inf, de, ar] = pick(VERBS.filter((v) => !v[0].includes(' ')));
  const kind = pick(['erek', 'ip', 'madan'] as const);
  const c = kind === 'erek' ? G.converbErek(inf) : kind === 'ip' ? G.converbIp(inf) : G.converbMadan(inf);
  const label: Record<string, Txt> = {
    erek: { de: '-erek: „indem / …end“', ar: '-erek: الحال' },
    ip: { de: '-ip: „… und dann“', ar: '-ip: «ثم»' },
    madan: { de: '-madan: „ohne zu …“', ar: '-madan: «دون أن»' },
  };
  return choiceFrom(c, [...variants(c), G.converbErek(inf), G.converbIp(inf), G.converbMadan(inf)].filter((x) => x !== c), {
    prompt: { de: `${inf} (${de}) → ${label[kind].de}`, ar: `${inf} (${ar}) ← ${label[kind].ar}` },
    show: inf,
    speak: c,
    key: 'gen:converb',
  });
}

function voiceItem(kind: 'causative' | 'passive'): Item {
  const list = ['yapmak', 'yazmak', 'okumak', 'gülmek', 'uyanmak', 'değişmek', 'izlemek', 'büyümek', 'oturmak', 'temizlemek', 'içmek', 'düşmek', 'kalkmak', 'anlatmak', 'beklemek', 'bitirmek', 'göndermek', 'seçmek', 'bulmak', 'silmek', 'tamamlamak', 'kırmak', 'çözmek', 'almak', 'açmak', 'kesmek', 'sevmek', 'söylemek'];
  const inf = pick(list);
  const c = kind === 'causative' ? G.causative(inf) : G.passive(inf);
  const other = kind === 'causative' ? G.passive(inf) : G.causative(inf);
  return choiceFrom(c, [...variants(c), other], {
    prompt: kind === 'causative' ? { de: `Kausativ (machen lassen): ${inf}`, ar: `السببي (جعله يفعل): ${inf}` } : { de: `Passiv (gemacht werden): ${inf}`, ar: `المبني للمجهول: ${inf}` },
    show: inf,
    speak: c,
    key: `gen:${kind}`,
  });
}

const LI_NOUNS: [string, string, string, string, string][] = [
  ['şeker', 'mit Zucker', 'مع سكر', 'ohne Zucker', 'بدون سكر'],
  ['tuz', 'salzig', 'مالح', 'ungesalzen', 'بدون ملح'],
  ['balkon', 'mit Balkon', 'ببلكون', 'ohne Balkon', 'بدون بلكون'],
  ['eşya', 'möbliert', 'مفروش', 'unmöbliert', 'غير مفروش'],
  ['iş', 'beschäftigt (mit Arbeit)', 'مشغول', 'arbeitslos', 'عاطل'],
  ['su', 'wässrig, saftig', 'فيه ماء', 'ohne Wasser', 'بدون ماء'],
  ['akıl', 'klug', 'ذكي', 'dumm', 'غبي'],
  ['para', 'kostenpflichtig', 'مدفوع', 'kostenlos', 'مجاني'],
  ['renk', 'bunt', 'ملوّن', 'farblos', 'بلا لون'],
  ['bahçe', 'mit Garten', 'بحديقة', 'ohne Garten', 'بدون حديقة'],
  ['gözlük', 'mit Brille', 'بنظارة', 'ohne Brille', 'بدون نظارة'],
  ['süt', 'mit Milch', 'بالحليب', 'ohne Milch', 'بدون حليب'],
  ['şans', 'glücklich (hat Glück)', 'محظوظ', 'glücklos', 'سيئ الحظ'],
  ['ev', 'verheiratet', 'متزوج', 'obdachlos', 'بلا مأوى'],
];

function sifatItem(): Item {
  const [n, deW, arW, deWo, arWo] = pick(LI_NOUNS);
  const without = Math.random() < 0.5;
  const c = G.adjLi(n, without);
  return choiceFrom(c, [...variants(c), G.adjLi(n, !without), n + (without ? 'li' : 'sız')], {
    prompt: { de: `${n} → „${without ? deWo : deW}“`, ar: `${n} ← «${without ? arWo : arW}»` },
    show: n,
    speak: c,
    key: 'gen:sifat',
  });
}

function lazimItem(): Item {
  const [inf, de, ar] = pick(VERBS.filter((v) => !v[0].includes(' ')));
  const p = rnd(6);
  const neg = Math.random() < 0.25;
  const c = G.lazim(inf, p, neg);
  const prompt: Txt = {
    de: `„${P_DE[p]} muss ${neg ? 'nicht ' : ''}… (${de})“ → ${POSS[p]} … lazım`,
    ar: `«يجب ${neg ? 'ألّا ' : 'أن '}… ${P_AR[p]} (${ar})» ← ${POSS[p]} … lazım`,
  };
  if (Math.random() < 0.4) return { k: 'type', prompt, show: `${POSS[p]} + ${inf} + lazım`, accept: [c, `${POSS[p]} ${c}`], speak: `${POSS[p]} ${c}`, key: 'gen:lazim' };
  const stem = G.stemOf(inf);
  const word = c.split(' ')[0];
  const rest = word.slice(stem.length + 2);
  const wrongVowel = `${stem}m${G.h2(stem) === 'a' ? 'e' : 'a'}${rest.replace(/[ıi]/g, (x) => (x === 'ı' ? 'i' : 'ı'))} lazım`;
  return choiceFrom(c, [wrongVowel, G.lazim(inf, (p + 1) % 6, neg), G.lazim(inf, (p + 3) % 6, neg), `${inf} lazım`], {
    prompt,
    show: `${POSS[p]} + ${inf}`,
    speak: `${POSS[p]} ${c}`,
    key: 'gen:lazim',
  });
}

export function generate(gen: string): Item {
  switch (gen) {
    case 'sifat': return sifatItem();
    case 'lazim': return lazimItem();
    case 'numbers': return numberItem();
    case 'ordinal': return ordinalItem();
    case 'clock': return clockItem();
    case 'copula': return copulaItem();
    case 'copula-past': return copulaItem(true);
    case 'plural': return caseItem('pl');
    case 'case-dat': return caseItem('dat');
    case 'case-loc': return caseItem('loc');
    case 'case-abl': return caseItem('abl');
    case 'case-acc': return caseItem('acc');
    case 'case-gen': return caseItem('gen');
    case 'case-ins': return caseItem('ins');
    case 'possess': return possItem();
    case 'participle-an': return participleItem('an');
    case 'participle-dik': return participleItem('dik');
    case 'converb': return converbItem();
    case 'causative': return voiceItem('causative');
    case 'passive': return voiceItem('passive');
    case 'simdiki':
    case 'gecmis':
    case 'mis':
    case 'gelecek':
    case 'genis':
    case 'emir':
    case 'istek':
    case 'yeterlik':
    case 'makta':
      return tenseItem(gen);
  }
  return numberItem();
}

export const GEN_LABELS: Record<string, Txt> = {
  numbers: { de: 'Zahlen', ar: 'الأرقام' },
  ordinal: { de: 'Ordnungszahlen', ar: 'الأعداد الترتيبية' },
  clock: { de: 'Uhrzeit', ar: 'الساعة' },
  copula: { de: 'Personalendungen (sein)', ar: 'لواحق الضمائر' },
  'copula-past': { de: '„war“ (-dı)', ar: '«كان» (-dı)' },
  plural: { de: 'Plural', ar: 'الجمع' },
  'case-dat': { de: 'Dativ -e', ar: 'حالة الاتجاه -e' },
  'case-loc': { de: 'Lokativ -de', ar: 'حالة المكان -de' },
  'case-abl': { de: 'Ablativ -den', ar: 'حالة الابتداء -den' },
  'case-acc': { de: 'Akkusativ -i', ar: 'المفعول به -i' },
  'case-gen': { de: 'Genitiv -in', ar: 'المضاف إليه -in' },
  'case-ins': { de: 'mit -le', ar: 'مع -le' },
  possess: { de: 'Possessiv', ar: 'الملكية' },
  simdiki: { de: 'Präsens -iyor', ar: 'المضارع -iyor' },
  gecmis: { de: 'Vergangenheit -di', ar: 'الماضي -di' },
  mis: { de: 'Erzählvergangenheit -miş', ar: 'الماضي النقلي -miş' },
  gelecek: { de: 'Futur -ecek', ar: 'المستقبل -ecek' },
  genis: { de: 'Aorist', ar: 'الزمن الواسع' },
  emir: { de: 'Imperativ', ar: 'الأمر' },
  istek: { de: 'Optativ', ar: 'الطلب' },
  yeterlik: { de: 'Können -ebil', ar: 'الاستطاعة' },
  makta: { de: '-makta', ar: '-makta' },
  'participle-an': { de: 'Partizip -an', ar: 'اسم الفاعل -an' },
  'participle-dik': { de: 'Partizip -dik', ar: 'الصفة الفعلية -dik' },
  converb: { de: '-erek / -ip / -madan', ar: '-erek / -ip / -madan' },
  causative: { de: 'Kausativ', ar: 'السببي' },
  passive: { de: 'Passiv', ar: 'المجهول' },
  sifat: { de: '-li / -siz (mit / ohne)', ar: '-li / -siz (ذو / بدون)' },
  lazim: { de: 'müssen: -mesi lazım', ar: 'الوجوب: -mesi lazım' },
};
