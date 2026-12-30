import { load, setting, type Lang } from './store';

export interface Txt {
  de: string;
  ar: string;
}

export const lang = (): Lang => (document.documentElement.dataset.lang as Lang) || 'de';
export const t = (x: Txt | string) => (typeof x === 'string' ? x : x[lang()] || x.de);

export function applyLang(l: Lang) {
  const h = document.documentElement;
  h.dataset.lang = l;
  h.lang = l === 'ar' ? 'ar' : 'de';
  h.dir = l === 'ar' ? 'rtl' : 'ltr';
  setting('lang', l);
  window.dispatchEvent(new CustomEvent('lang'));
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** {…} → hervorgehobene Endung */
export const mark = (s: string) => esc(s).replace(/\{([^}]*)\}/g, '<mark class="sx">$1</mark>');
export const plain = (s: string) => s.replace(/[{}]/g, '');

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, any> = {}, ...kids: (Node | string | null | undefined | false)[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids) if (c != null && c !== false) el.append(c);
  return el;
}

/** Türkischer Text: immer LTR, Sprache tr (für Screenreader & Aussprache) */
export const trSpan = (s: string, cls = '') => h('bdi', { lang: 'tr', dir: 'ltr', class: `tr ${cls}`, html: mark(s) });

// --------------------------------------------------------- Sprachausgabe

let voices: SpeechSynthesisVoice[] = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('tr'));
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export const ttsAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const trVoices = () => voices;

/**
 * Macht Lerntext vorlesbar: Endungs-Markierungen, Pfeile, Pluszeichen usw. würden sonst
 * als „eksi“, „artı“, „eşittir“ … mitgesprochen.
 */
export function speakable(text: string) {
  return plain(text)
    .replace(/_{2,}/g, ' ')
    .replace(/[→←⇒=+·/|•✓✗]/g, ', ')
    .replace(/(^|[\s(,])[-–]+(?=\p{L})/gu, '$1') // „-de“ → „de“
    .replace(/(\p{L})[-–]+(?=[\s,.)]|$)/gu, '$1') // „gel-“ → „gel“
    .replace(/(\p{L})-(?=\p{L})/gu, '$1') // „ev-de“ → „evde“
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/[„“”"«»]/g, '')
    .replace(/\s*,\s*(,\s*)+/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/^[\s,]+|[\s,]+$/g, '')
    .trim();
}

let ttsWarned = false;
export function speak(text: string, rate?: number) {
  if (!ttsAvailable()) return toast({ de: 'Sprachausgabe wird von diesem Browser nicht unterstützt.', ar: 'المتصفح لا يدعم النطق.' });
  loadVoices(); // Stimmen werden manchmal erst spät geladen
  const all = speechSynthesis.getVoices();
  // Es gibt Stimmen, aber keine türkische → der Browser würde Türkisch mit deutscher/englischer Aussprache vorlesen (= Unsinn). Dann lieber nicht sprechen.
  if (all.length && !voices.length) {
    if (!ttsWarned) {
      ttsWarned = true;
      toast({ de: 'Keine türkische Stimme installiert – deshalb kein Vorlesen. Lösung: Microsoft Edge nutzen (hat türkische Online-Stimmen) oder in Windows „Einstellungen → Zeit & Sprache → Sprache → Türkçe → Sprachausgabe“ installieren.', ar: 'لا يوجد صوت تركي مثبّت – لذلك لا يوجد نطق. الحل: استخدم متصفح Edge أو ثبّت اللغة التركية مع ميزة النطق في إعدادات ويندوز.' }, 9000);
    }
    return;
  }
  const say = speakable(text);
  if (!say) return;
  const s = load().settings;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(say);
  u.lang = 'tr-TR';
  u.rate = rate ?? s.rate;
  const v = voices.find((x) => x.name === s.voice) || voices.find((x) => /natural|neural|online|google/i.test(x.name)) || voices[0];
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  }
  // Chrome verschluckt manchmal das Sprechen direkt nach cancel()
  setTimeout(() => speechSynthesis.speak(u), 30);
}

/** Spracherkennung (Chrome/Edge). Gibt erkannte Alternativen zurück. */
export function listen(): Promise<string[]> {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) return Promise.reject(new Error('unsupported'));
  return new Promise((resolve, reject) => {
    const r = new SR();
    r.lang = 'tr-TR';
    r.maxAlternatives = 5;
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e: any) => resolve([...e.results[0]].map((a: any) => a.transcript.trim()).filter(Boolean));
    r.onerror = (e: any) => reject(e.error);
    r.onnomatch = () => resolve([]);
    r.start();
  });
}
export const srAvailable = () => typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

// --------------------------------------------------------- Töne (WebAudio, kein Download)

let ac: AudioContext | null = null;
export function sound(kind: 'ok' | 'bad' | 'done') {
  if (!load().settings.sound) return;
  try {
    ac ||= new AudioContext();
    const notes = kind === 'ok' ? [660, 880] : kind === 'bad' ? [220, 180] : [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      const o = ac!.createOscillator();
      const g = ac!.createGain();
      o.type = kind === 'bad' ? 'triangle' : 'sine';
      o.frequency.value = f;
      const t0 = ac!.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g).connect(ac!.destination);
      o.start(t0);
      o.stop(t0 + 0.25);
    });
  } catch {
    /* kein Audio */
  }
}

// --------------------------------------------------------- Toast & Konfetti

export function toast(msg: Txt | string, ms = 3200) {
  let box = document.getElementById('toasts');
  if (!box) {
    box = h('div', { id: 'toasts', role: 'status', 'aria-live': 'polite' });
    document.body.append(box);
  }
  const el = h('div', { class: 'toast' }, t(msg));
  box.append(el);
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 400);
}

export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = h('canvas', { class: 'confetti' }) as HTMLCanvasElement;
  document.body.append(c);
  const ctx = c.getContext('2d')!;
  c.width = innerWidth;
  c.height = innerHeight;
  const colors = ['#0f9d8f', '#1e4fd8', '#d4472f', '#e9a93b', '#f5efe4'];
  const parts = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 200,
    y: innerHeight / 3,
    vx: (Math.random() - 0.5) * 14,
    vy: Math.random() * -14 - 4,
    r: Math.random() * 6 + 4,
    c: colors[(Math.random() * colors.length) | 0],
    a: Math.random() * Math.PI,
  }));
  let frame = 0;
  const tick = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      p.vy += 0.45;
      p.x += p.vx;
      p.y += p.vy;
      p.a += 0.2;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore();
    }
    if (++frame < 110) requestAnimationFrame(tick);
    else c.remove();
  };
  tick();
}

// --------------------------------------------------------- Türkische Tastatur

export function turkishKeys(input: HTMLInputElement | HTMLTextAreaElement) {
  const wrap = h('div', { class: 'trkeys', role: 'group', 'aria-label': 'Türkçe harfler' });
  for (const ch of ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü', 'â', "'"]) {
    wrap.append(
      h(
        'button',
        {
          type: 'button',
          class: 'key',
          tabindex: '-1',
          onmousedown: (e: Event) => e.preventDefault(),
          onclick: () => {
            const s = input.selectionStart ?? input.value.length;
            const e = input.selectionEnd ?? s;
            input.setRangeText(ch, s, e, 'end');
            input.dispatchEvent(new Event('input'));
            input.focus();
          },
        },
        ch,
      ),
    );
  }
  return wrap;
}

export function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0];

export const base = (p = '') => (document.documentElement.dataset.base || '/') + p.replace(/^\//, '');
