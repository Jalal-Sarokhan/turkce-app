import type { Lesson } from '../data/types';
import { base } from './ui';

export interface VocabRow { tr: string; de: string; ar: string; lesson: string; level: string }
let p: Promise<{ lessons: Lesson[]; vocab: VocabRow[] }> | null = null;
export const getData = () => (p ||= fetch(base('data.json')).then((r) => r.json()));
