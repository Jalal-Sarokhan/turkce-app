/**
 * Lokaler Lernstand (localStorage). Alles bleibt auf dem Gerät – kein Konto, kein Server.
 * Mit „Sichern / Wiederherstellen“ in den Einstellungen lässt sich der Stand auf ein anderes Gerät mitnehmen.
 */

export type Lang = 'de' | 'ar';
export type Theme = 'auto' | 'light' | 'dark';

export interface Card {
  /** Intervall in Tagen */
  i: number;
  /** Leichtigkeit (SM-2) */
  e: number;
  /** Wiederholungen in Folge richtig */
  r: number;
  /** fällig am (Tagesnummer) */
  d: number;
  /** wie oft falsch */
  l: number;
}

export interface Mistake {
  prompt: string;
  answer: string;
  given: string;
  lesson?: string;
  n: number;
  ts: number;
}

export interface State {
  v: 1;
  xp: number;
  days: Record<string, number>;
  streak: { n: number; last: string; best: number };
  lessons: Record<string, { best: number; done: number; ts: number }>;
  seen: Record<string, number>;
  cards: Record<string, Card>;
  mistakes: Record<string, Mistake>;
  fixed: Record<string, number>;
  tests: Record<string, { score: number; date: string; total: number }>;
  settings: { name: string; lang: Lang; theme: Theme; rate: number; goal: number; voice: string; lenient: boolean; sound: boolean };
}

const KEY = 'turkce:v1';

const fresh = (): State => ({
  v: 1,
  xp: 0,
  days: {},
  streak: { n: 0, last: '', best: 0 },
  lessons: {},
  seen: {},
  cards: {},
  mistakes: {},
  fixed: {},
  tests: {},
  settings: { name: 'Jalal Sarokhan', lang: 'de', theme: 'auto', rate: 0.9, goal: 50, voice: '', lenient: true, sound: true },
});

let cache: State | null = null;

export function load(): State {
  if (cache) return cache;
  let s = fresh();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      s = { ...s, ...parsed, settings: { ...s.settings, ...(parsed.settings || {}) }, streak: { ...s.streak, ...(parsed.streak || {}) } };
    }
  } catch {
    /* privater Modus o. ä. – mit leerem Stand weiter */
  }
  cache = s;
  return s;
}

export function save(s: State = load()) {
  cache = s;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* Speicher voll / blockiert */
  }
  window.dispatchEvent(new CustomEvent('store'));
}

export function update(fn: (s: State) => void) {
  const s = load();
  fn(s);
  save(s);
}

// --------------------------------------------------------- Datum

export const today = (d = new Date()) => {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
export const dayNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

// --------------------------------------------------------- XP & Serie

export function addXp(n: number) {
  update((s) => {
    const t = today();
    s.xp += n;
    s.days[t] = (s.days[t] || 0) + n;
    if (s.streak.last !== t) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      s.streak.n = s.streak.last === today(y) ? s.streak.n + 1 : 1;
      s.streak.last = t;
      s.streak.best = Math.max(s.streak.best, s.streak.n);
    }
  });
}

/** Aktuelle Serie (0, wenn gestern und heute nichts gelernt wurde) */
export function streak() {
  const s = load();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (s.streak.last === today() || s.streak.last === today(y)) return s.streak.n;
  return 0;
}

export const todayXp = () => load().days[today()] || 0;

// --------------------------------------------------------- Lektionen

export function lessonResult(id: string, pct: number) {
  update((s) => {
    const cur = s.lessons[id] || { best: 0, done: 0, ts: 0 };
    s.lessons[id] = { best: Math.max(cur.best, pct), done: cur.done + 1, ts: Date.now() };
  });
}

export function markSeen(id: string) {
  update((s) => {
    s.seen[id] = Date.now();
  });
}

// --------------------------------------------------------- Karteikarten (SM-2, vereinfacht)

export type Rating = 0 | 1 | 2 | 3; // nochmal · schwer · gut · leicht

export function review(key: string, rating: Rating) {
  update((s) => {
    const c = s.cards[key] || { i: 0, e: 2.5, r: 0, d: dayNo(), l: 0 };
    if (rating === 0) {
      c.r = 0;
      c.i = 0;
      c.l += 1;
      c.e = Math.max(1.3, c.e - 0.2);
    } else {
      c.r += 1;
      if (c.r === 1) c.i = rating === 3 ? 3 : 1;
      else if (c.r === 2) c.i = rating === 1 ? 3 : 6;
      else c.i = Math.round(c.i * (rating === 1 ? 1.2 : rating === 3 ? c.e * 1.3 : c.e));
      c.e = Math.max(1.3, c.e + (rating === 1 ? -0.15 : rating === 3 ? 0.15 : 0));
    }
    c.d = dayNo() + c.i;
    s.cards[key] = c;
  });
}

export function dueKeys(keys: string[]) {
  const s = load();
  const now = dayNo();
  return keys.filter((k) => s.cards[k] && s.cards[k].d <= now);
}

export function newKeys(keys: string[]) {
  const s = load();
  return keys.filter((k) => !s.cards[k]);
}

export function mastery(keys: string[]) {
  const s = load();
  return keys.filter((k) => s.cards[k] && s.cards[k].i >= 21).length;
}

// --------------------------------------------------------- Fehler

export function logMistake(m: Omit<Mistake, 'n' | 'ts'>) {
  update((s) => {
    const k = m.answer.toLocaleLowerCase('tr');
    const cur = s.mistakes[k];
    s.mistakes[k] = { ...m, n: (cur?.n || 0) + 1, ts: Date.now() };
  });
}

export function clearMistake(answer: string) {
  update((s) => {
    delete s.mistakes[answer.toLocaleLowerCase('tr')];
  });
}

export function markFixed(key: string) {
  update((s) => {
    s.fixed[key] = (s.fixed[key] || 0) + 1;
  });
}

// --------------------------------------------------------- Einstellungen

export function setting<K extends keyof State['settings']>(k: K, val: State['settings'][K]) {
  update((s) => {
    s.settings[k] = val;
  });
}

export function exportJson() {
  return JSON.stringify(load(), null, 1);
}

export function importJson(text: string) {
  const parsed = JSON.parse(text);
  if (!parsed || parsed.v !== 1) throw new Error('format');
  cache = null;
  localStorage.setItem(KEY, JSON.stringify(parsed));
  cache = null;
  load();
  window.dispatchEvent(new CustomEvent('store'));
}

export function resetAll() {
  cache = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent('store'));
}
