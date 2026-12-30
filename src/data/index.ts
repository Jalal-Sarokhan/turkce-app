import { a1 } from './lessons/a1';
import { a2 } from './lessons/a2';
import { b1 } from './lessons/b1';
import type { Lesson, Level, Txt } from './types';

export const lessons: Lesson[] = [...a1, ...a2, ...b1];

export const levels: { id: Level; title: Txt; desc: Txt; color: string }[] = [
  {
    id: 'A1',
    title: { de: 'A1 · Grundlagen', ar: 'A1 · الأساسيات' },
    desc: { de: 'Alphabet, Zahlen, Kalender, „sein“, Fälle, Präsens, Vergangenheit', ar: 'الأبجدية، الأرقام، التقويم، فعل الكون، حروف الجر، المضارع، الماضي' },
    color: 'var(--c-a1)',
  },
  {
    id: 'A2',
    title: { de: 'A2 · Aufbau', ar: 'A2 · البناء' },
    desc: { de: 'İzafet, Aorist, Futur, Imperativ, -miş, Partizipien, Satzbau', ar: 'الإضافة، الزمن الواسع، المستقبل، الأمر، -miş، أسماء الفاعل، تركيب الجملة' },
    color: 'var(--c-a2)',
  },
  {
    id: 'B1',
    title: { de: 'B1 · Fortgeschritten', ar: 'B1 · متقدم' },
    desc: { de: 'Können, Verbalnomen, -makta, Kausativ, Passiv, Reflexiv', ar: 'الاستطاعة، المصادر، -makta، السببي، المجهول، المطاوعة' },
    color: 'var(--c-b1)',
  },
];

export const lessonById = (id: string) => lessons.find((l) => l.id === id);

/** Alle Vokabeln mit Lektion (Duplikate werden zusammengeführt) */
export function allVocab() {
  const map = new Map<string, { tr: string; de: string; ar: string; lesson: string; level: Level }>();
  for (const l of lessons) {
    for (const w of l.vocab) {
      const key = w.tr.toLocaleLowerCase('tr');
      if (!map.has(key)) map.set(key, { ...w, lesson: l.id, level: l.level });
    }
  }
  return [...map.values()];
}

/** Alle „Korrigiere den Satz“-Übungen */
export function allMistakes() {
  return lessons.flatMap((l) =>
    l.drills
      .filter((d) => d.t === 'fix')
      .map((d) => ({ ...(d as Extract<typeof d, { t: 'fix' }>), lesson: l.id, level: l.level, title: l.title })),
  );
}

export function stats() {
  const v = allVocab().length;
  const ex = lessons.reduce((n, l) => n + l.sections.reduce((m, s) => m + (s.ex?.length || 0), 0), 0);
  const drills = lessons.reduce((n, l) => n + l.drills.length, 0);
  return { lessons: lessons.length, vocab: v, examples: ex, drills, mistakes: allMistakes().length };
}

// ---------------------------------------------------------------- Inhaltsprüfung (läuft beim Build)
const GENS = new Set(['numbers', 'ordinal', 'clock', 'copula', 'plural', 'case-dat', 'case-loc', 'case-abl', 'case-acc', 'case-gen', 'case-ins', 'possess', 'simdiki', 'gecmis', 'mis', 'gelecek', 'genis', 'emir', 'istek', 'yeterlik', 'makta', 'participle-an', 'participle-dik', 'converb', 'causative', 'passive', 'copula-past', 'sifat', 'lazim']);
(function validate() {
  const errs: string[] = [];
  const ids = new Set<string>();
  const nonEmpty = (t: { de: string; ar: string } | undefined, where: string) => {
    if (t && (!t.de?.trim() || !t.ar?.trim())) errs.push(`${where}: leerer Text`);
  };
  for (const l of lessons) {
    if (ids.has(l.id)) errs.push(`Doppelte ID ${l.id}`);
    ids.add(l.id);
    nonEmpty(l.summary, l.id);
    l.sections.forEach((s, i) => {
      nonEmpty(s.h, `${l.id} §${i}`);
      nonEmpty(s.p, `${l.id} §${i} p`);
      nonEmpty(s.tip, `${l.id} §${i} tip`);
      s.table?.rows.forEach((r) => r.length !== s.table!.head.length && errs.push(`${l.id} §${i}: Tabellenzeile hat ${r.length} statt ${s.table!.head.length} Spalten`));
    });
    l.vocab.forEach((w) => (!w.tr || !w.de || !w.ar) && errs.push(`${l.id}: Vokabel unvollständig ${w.tr}`));
    l.drills.forEach((d, i) => {
      if (d.t === 'mc' && (d.a < 0 || d.a >= d.o.length)) errs.push(`${l.id} drill ${i}: Antwortindex`);
      if (d.t === 'fill' && !d.s.includes('___')) errs.push(`${l.id} drill ${i}: ___ fehlt`);
      if ((d.t === 'fill' || d.t === 'tr' || d.t === 'fix') && !d.a.length) errs.push(`${l.id} drill ${i}: keine Antwort`);
      if (d.t === 'fix' && (!d.de?.trim() || !d.ar?.trim())) errs.push(`${l.id} drill ${i}: „Korrigiere den Satz“ ohne Bedeutung (de/ar)`);
    });
    (l.gen || []).forEach((g) => !GENS.has(g) && errs.push(`${l.id}: unbekannter Generator ${g}`));
  }
  if (errs.length) throw new Error('Inhaltsfehler:\n' + errs.join('\n'));
})();
