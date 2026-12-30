/** Zweisprachiger Text: Deutsch + Arabisch */
export interface Txt {
  de: string;
  ar: string;
}

/** Beispielsatz. Im Türkischen markiert {…} die Endung / den wichtigen Teil. */
export interface Example {
  tr: string;
  de: string;
  ar: string;
}

export interface Vocab {
  tr: string;
  de: string;
  ar: string;
}

export interface Table {
  head: string[];
  rows: string[][];
}

export interface Section {
  h: Txt;
  p?: Txt;
  table?: Table;
  ex?: Example[];
  tip?: Txt;
}

export type Drill =
  | { t: 'mc'; q: Txt; tr?: string; o: string[]; a: number; why?: Txt }
  | { t: 'fill'; s: string; a: string[]; de: string; ar: string; why?: Txt }
  | { t: 'tr'; de: string; ar: string; a: string[] }
  /** Korrigiere den Satz: w = fehlerhafter Satz, de/ar = was gemeint ist (Pflicht, sonst unlösbar), a = richtige Fassungen */
  | { t: 'fix'; w: string; de: string; ar: string; a: string[]; why?: Txt };

/** Generatoren der Grammatik-Engine (src/lib/turkish.js) für unendliche Übungen */
export type Gen =
  | 'numbers'
  | 'ordinal'
  | 'clock'
  | 'copula'
  | 'plural'
  | 'case-dat'
  | 'case-loc'
  | 'case-abl'
  | 'case-acc'
  | 'case-gen'
  | 'case-ins'
  | 'possess'
  | 'simdiki'
  | 'gecmis'
  | 'mis'
  | 'gelecek'
  | 'genis'
  | 'emir'
  | 'istek'
  | 'yeterlik'
  | 'makta'
  | 'participle-an'
  | 'participle-dik'
  | 'converb'
  | 'causative'
  | 'passive'
  | 'copula-past'
  | 'sifat'
  | 'lazim';

export type Level = 'A1' | 'A2' | 'B1';

export interface Lesson {
  id: string;
  level: Level;
  icon: string;
  title: { tr: string; de: string; ar: string };
  summary: Txt;
  /** optionaler Quellenhinweis (wird nicht angezeigt) */
  source?: Txt;
  sections: Section[];
  vocab: Vocab[];
  drills: Drill[];
  gen?: Gen[];
}

export const T = (de: string, ar: string): Txt => ({ de, ar });
export const ex = (tr: string, de: string, ar: string): Example => ({ tr, de, ar });
export const v = (tr: string, de: string, ar: string): Vocab => ({ tr, de, ar });
