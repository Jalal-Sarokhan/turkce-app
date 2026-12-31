// Übungs-Engine: baut Aufgaben aus Lektionen/Generatoren und spielt eine Sitzung ab.
import { grade, normalize } from '../lib/turkish.js';
import type { Drill, Lesson } from '../data/types';
import { generate, type Item, choiceFrom, variants } from './generators';
import { addXp, lessonResult, load, logMistake, review, clearMistake } from './store';
import { confetti, h, lang, mark, plain, shuffle, sound, speak, t, toast, trSpan, turkishKeys, type Txt, listen, srAvailable } from './ui';

// --------------------------------------------------------- Aufgaben aus Daten

export function drillItem(d: Drill, src?: string): Item {
  switch (d.t) {
    case 'mc':
      return { k: 'choice', prompt: d.q, show: d.tr, options: d.o, answer: d.a, why: d.why, src };
    case 'fill':
      return { k: 'type', prompt: { de: 'Ergänze die Lücke', ar: 'أكمل الفراغ' }, show: d.s, sub: { de: d.de, ar: d.ar }, accept: d.a, why: d.why, speak: d.s.replace('___', d.a[0].replace(/^'/, "'")), src };
    case 'tr':
      return { k: 'type', prompt: { de: 'Übersetze ins Türkische', ar: 'ترجم إلى التركية' }, showTxt: { de: d.de, ar: d.ar }, accept: d.a, speak: d.a[0], src };
    case 'fix':
      return {
        k: 'type',
        prompt: { de: 'Der Satz hat Fehler – schreib ihn richtig auf Türkisch', ar: 'في الجملة أخطاء – اكتبها صحيحة بالتركية' },
        show: d.w,
        sub: { de: `Gemeint ist: „${d.de}“`, ar: `المقصود: «${d.ar}»` },
        hint: d.why,
        accept: d.a,
        why: d.why,
        speak: d.a[0],
        src,
        key: `fix:${d.w}`,
      };
  }
}

const okForOrder = (s: string) => {
  const p = plain(s);
  const n = p.split(/\s+/).length;
  return n >= 3 && n <= 10 && !/[→←=·/–]|\s-\s|\.\.\./.test(p);
};

export function exampleItems(l: Lesson): Item[] {
  const out: Item[] = [];
  for (const s of l.sections)
    for (const e of s.ex || []) {
      if (!okForOrder(e.tr) || !e.de) continue;
      const sentence = plain(e.tr).replace(/\s+/g, ' ').trim();
      const words = sentence.replace(/[.!?,;:]/g, '').split(' ');
      out.push({ k: 'order', prompt: { de: 'Bilde den Satz', ar: 'رتّب الجملة' }, sub: { de: e.de, ar: e.ar }, words, accept: [sentence], speak: sentence, src: l.id });
      if (words.length <= 7) out.push({ k: 'listen', prompt: { de: 'Hör zu und schreib, was du hörst', ar: 'استمع واكتب ما تسمعه' }, speak: sentence, accept: [sentence], sub: { de: e.de, ar: e.ar }, src: l.id });
    }
  return out;
}

export function vocabItems(l: Lesson, pool: { tr: string; de: string; ar: string }[]): Item[] {
  return l.vocab.map((w) => {
    const other = shuffle(pool.filter((x) => x.tr !== w.tr)).slice(0, 3);
    if (Math.random() < 0.5) {
      const opts = shuffle([w, ...other]);
      return { k: 'choice', prompt: { de: 'Was bedeutet …?', ar: 'ما معنى …؟' }, show: w.tr, options: opts.map((o) => `${o.de} · ${o.ar}`), answer: opts.indexOf(w), speak: w.tr, key: `v:${w.tr}`, src: l.id, optTxt: true };
    }
    return choiceFrom(w.tr, other.map((o) => o.tr), { prompt: { de: `Wie heißt „${w.de}“?`, ar: `كيف نقول «${w.ar}»؟` }, speak: w.tr, key: `v:${w.tr}`, src: l.id });
  });
}

export function lessonItems(l: Lesson, pool: { tr: string; de: string; ar: string }[], n = 14): Item[] {
  const drills = shuffle(l.drills.map((d) => drillItem(d, l.id)));
  const exs = shuffle(exampleItems(l)).slice(0, 3);
  const vocab = shuffle(vocabItems(l, pool)).slice(0, 4);
  const gens = (l.gen || []).length ? Array.from({ length: 3 }, (_, i) => generate(l.gen![i % l.gen!.length])) : [];
  const all = [...drills.slice(0, 7), ...exs, ...vocab, ...gens];
  return shuffle(all).slice(0, Math.max(n, drills.length));
}

// --------------------------------------------------------- Sitzung

export interface SessionOpts {
  title?: Txt;
  lessonId?: string;
  test?: boolean;
  onDone?: (r: { correct: number; total: number; pct: number; xp: number; log: { item: Item; ok: boolean }[] }) => void;
  again?: () => Item[] | Promise<Item[]>;
}

export function runSession(root: HTMLElement, items: Item[], opts: SessionOpts = {}) {
  if (!items.length) return;
  root.innerHTML = '';
  root.classList.add('session');
  const queue = items.slice();
  const total = items.length;
  let done = 0;
  let correct = 0;
  let xp = 0;
  let streakInRow = 0;
  const retried = new Set<Item>();
  const wrongList: { item: Item; given: string }[] = [];
  const log: { item: Item; ok: boolean }[] = [];

  const bar = h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total) }, h('i'));
  const close = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Schließen', onclick: () => root.dispatchEvent(new CustomEvent('close')) }, '✕');
  const combo = h('span', { class: 'combo' });
  const top = h('div', { class: 'session-top' }, close, bar, combo);
  const stage = h('div', { class: 'stage' });
  const foot = h('div', { class: 'session-foot' });
  root.append(top, stage, foot);

  const setBar = () => {
    (bar.firstChild as HTMLElement).style.width = `${(done / total) * 100}%`;
    bar.setAttribute('aria-valuenow', String(done));
  };

  function next() {
    setBar();
    const item = queue.shift();
    if (!item) return finish();
    render(item);
  }

  function render(item: Item) {
    stage.innerHTML = '';
    foot.innerHTML = '';
    foot.className = 'session-foot';
    const card = h('div', { class: 'qcard' });
    card.append(h('p', { class: 'qprompt' }, t(item.prompt)));
    const speakBtn = (txt: string, big = false) =>
      h('button', { type: 'button', class: big ? 'speak big' : 'speak', 'aria-label': 'Anhören', onclick: () => speak(txt) }, '🔊');

    if ('show' in item && item.show) {
      const row = h('div', { class: 'qshow' }, trSpan(item.show));
      // Kein 🔊 bei Lücken, Bausteinen („ev + -de“) und fehlerhaften Sätzen – sonst wird Unsinn vorgelesen
      const speakable = item.k !== 'listen' && !item.show.includes('___') && !item.show.includes('+') && !item.key?.startsWith('fix:');
      if (speakable) row.append(speakBtn(item.show));
      card.append(row);
    }
    if ('showTxt' in item && item.showTxt) card.append(h('div', { class: 'qshow txt' }, t(item.showTxt)));
    if (item.sub) card.append(h('p', { class: 'qsub' }, t(item.sub)));
    stage.append(card);

    const check = h('button', { class: 'btn primary wide', type: 'button', disabled: true }, t({ de: 'Prüfen', ar: 'تحقّق' }));
    foot.append(check);

    let getAnswer: () => string = () => '';
    let isRight: () => 'ok' | 'accent' | 'typo' | 'wrong' = () => 'wrong';
    let correctText = '';

    if (item.k === 'choice') {
      const list = h('div', { class: 'options', role: 'radiogroup' });
      let sel = -1;
      item.options.forEach((o, i) => {
        const b = h('button', { type: 'button', class: 'opt', role: 'radio', 'aria-checked': 'false', 'data-i': i },
          h('kbd', {}, String(i + 1)),
          item.optTxt ? h('span', {}, o) : trSpan(o));
        b.addEventListener('click', () => {
          sel = i;
          list.querySelectorAll('.opt').forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-checked', 'false'); });
          b.classList.add('sel');
          b.setAttribute('aria-checked', 'true');
          check.disabled = false;
          // Optionen NICHT vorlesen: Ablenker sind absichtlich falsche Formen
        });
        list.append(b);
      });
      card.append(list);
      getAnswer = () => item.options[sel] ?? '';
      isRight = () => (sel === item.answer ? 'ok' : 'wrong');
      correctText = item.options[item.answer];
    } else if (item.k === 'type' || item.k === 'listen') {
      if (item.k === 'listen') {
        card.append(h('div', { class: 'listen-row' }, speakBtn(item.speak, true), h('button', { type: 'button', class: 'speak slow', 'aria-label': 'Langsam', onclick: () => speak(item.speak, 0.6) }, '🐢')));
        setTimeout(() => speak(item.speak), 250);
      }
      const input = h('textarea', { class: 'answer', rows: '2', lang: 'tr', dir: 'ltr', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', placeholder: 'Türkçe yaz …' }) as HTMLTextAreaElement;
      if (item.k === 'type' && item.show?.includes('___')) input.rows = 1;
      input.addEventListener('input', () => (check.disabled = !input.value.trim()));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          if (!check.disabled) check.click();
        }
      });
      card.append(input, turkishKeys(input));
      if (item.k === 'type' && item.hint) {
        const hint = item.hint;
        const hb = h('button', { type: 'button', class: 'btn ghost sm hint-btn' }, '💡 ', t({ de: 'Hinweis', ar: 'تلميح' }));
        hb.addEventListener('click', () => hb.replaceWith(h('p', { class: 'why hint', html: mark(t(hint)) })));
        card.append(hb);
      }
      if (srAvailable() && item.k === 'type' && !item.show?.includes('___')) {
        card.append(h('button', { type: 'button', class: 'btn ghost sm mic', onclick: async () => {
          try {
            toast({ de: 'Sprich jetzt …', ar: 'تكلّم الآن …' }, 1800);
            const alts = await listen();
            if (!alts.length) { toast({ de: 'Nichts verstanden – bitte deutlich und etwas langsamer sprechen.', ar: 'لم أفهم – تكلّم بوضوح وببطء أكثر.' }); return; }
            // Unter den Erkennungs-Alternativen die beste nehmen (richtig > Akzent > Tippfehler > erste)
            const rank = { ok: 0, accent: 1, typo: 2, wrong: 3 } as const;
            const best = alts.slice().sort((a, b) => rank[grade(a, item.accept) as keyof typeof rank] - rank[grade(b, item.accept) as keyof typeof rank])[0];
            input.value = best;
            input.dispatchEvent(new Event('input'));
          } catch { toast({ de: 'Mikrofon nicht verfügbar.', ar: 'الميكروفون غير متاح.' }); }
        } }, '🎤 ', t({ de: 'Sprechen', ar: 'تحدّث' })));
      }
      setTimeout(() => input.focus({ preventScroll: true }), 60);
      getAnswer = () => input.value;
      const accept = item.k === 'type' && item.show?.includes('___') ? item.accept.map((a) => a.replace(/^'/, '')) : item.accept;
      isRight = () => {
        const val = item.k === 'type' && item.show?.includes('___') ? input.value.trim().replace(/^'/, '') : input.value;
        return grade(val, accept) as any;
      };
      correctText = item.accept[0];
    } else if (item.k === 'order') {
      const line = h('div', { class: 'order-line', 'aria-label': 'Dein Satz' });
      const bank = h('div', { class: 'order-bank' });
      const chosen: HTMLButtonElement[] = [];
      shuffle(item.words).forEach((w) => {
        const b = h('button', { type: 'button', class: 'chip', lang: 'tr' }, w) as HTMLButtonElement;
        b.addEventListener('click', () => {
          if (b.parentElement === bank) { line.append(b); chosen.push(b); speak(w, 1); }
          else { bank.append(b); chosen.splice(chosen.indexOf(b), 1); }
          check.disabled = chosen.length === 0;
        });
        bank.append(b);
      });
      card.append(line, bank);
      getAnswer = () => chosen.map((b) => b.textContent).join(' ');
      isRight = () => (normalize(getAnswer()) === normalize(item.accept[0]) ? 'ok' : 'wrong');
      correctText = item.accept[0];
    }

    const onKey = (e: KeyboardEvent) => {
      if (item.k === 'choice' && /^[1-4]$/.test(e.key) && !(e.target instanceof HTMLTextAreaElement)) {
        (card.querySelectorAll('.opt')[Number(e.key) - 1] as HTMLElement)?.click();
      } else if (e.key === 'Enter' && item.k !== 'type' && item.k !== 'listen' && !check.disabled && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        check.click();
      }
    };
    document.addEventListener('keydown', onKey);

    check.addEventListener('click', () => {
      document.removeEventListener('keydown', onKey);
      const res = isRight();
      const lenient = load().settings.lenient;
      const ok = res === 'ok' || (lenient && (res === 'accent' || res === 'typo'));
      card.querySelectorAll('button, textarea').forEach((x) => ((x as HTMLButtonElement).disabled = true));
      if (item.k === 'choice') {
        card.querySelectorAll('.opt').forEach((x, i) => {
          if (i === item.answer) x.classList.add('right');
          else if (x.classList.contains('sel')) x.classList.add('wrong');
        });
      }
      if (!retried.has(item)) log.push({ item, ok });
      done += ok || retried.has(item) ? 1 : 0;
      if (ok) {
        if (!retried.has(item)) correct++;
        streakInRow++;
        const gain = 10 + (streakInRow >= 5 ? 5 : 0);
        xp += gain;
        sound('ok');
        combo.textContent = streakInRow >= 3 ? `🔥 ${streakInRow}` : '';
        if (item.key?.startsWith('v:')) review(item.key, 2);
        if (item.key?.startsWith('fix:')) { clearMistake(correctText); clearMistake(item.key.slice(4)); }
      } else {
        streakInRow = 0;
        combo.textContent = '';
        sound('bad');
        if (item.key?.startsWith('v:')) review(item.key, 0);
        const given = getAnswer();
        wrongList.push({ item, given });
        const promptText = 'show' in item && item.show ? plain(item.show) : 'showTxt' in item && item.showTxt ? t(item.showTxt) : t(item.prompt);
        logMistake({ prompt: promptText, answer: plain(correctText), given, lesson: item.src, task: item.prompt, sub: item.sub });
        if (!retried.has(item)) {
          retried.add(item);
          queue.push(item);
        }
      }
      setBar();

      foot.className = `session-foot ${ok ? 'is-ok' : 'is-bad'}`;
      foot.innerHTML = '';
      const msgs = ok
        ? res === 'accent'
          ? { de: 'Fast perfekt – achte auf die türkischen Buchstaben!', ar: 'شبه ممتاز – انتبه للحروف التركية!' }
          : res === 'typo'
            ? { de: 'Richtig – mit kleinem Tippfehler.', ar: 'صحيح – مع خطأ إملائي بسيط.' }
            : pickPraise()
        : { de: 'Noch nicht ganz.', ar: 'ليس تماماً.' };
      const fb = h('div', { class: 'feedback' },
        h('strong', {}, (ok ? '✓ ' : '✗ ') + t(msgs)),
        (!ok || res !== 'ok') && item.k !== 'choice' ? h('div', { class: 'solution' }, h('span', {}, t({ de: 'Richtig: ', ar: 'الصحيح: ' })), trSpan(correctText)) : null,
        !ok && item.k === 'choice' ? h('div', { class: 'solution' }, h('span', {}, t({ de: 'Richtig: ', ar: 'الصحيح: ' })), item.optTxt ? h('span', {}, correctText) : trSpan(correctText)) : null,
        item.why ? h('p', { class: 'why', html: mark(t(item.why)) }) : null,
      );
      const say = (item as any).speak || (item.k === 'choice' && !item.optTxt ? correctText : '');
      if (say) fb.append(h('button', { type: 'button', class: 'speak', 'aria-label': 'Anhören', onclick: () => speak(say) }, '🔊'));
      const cont = h('button', { class: 'btn wide ' + (ok ? 'primary' : 'danger'), type: 'button', onclick: () => { document.removeEventListener('keydown', enterNext); next(); } }, t({ de: 'Weiter', ar: 'متابعة' }));
      foot.append(fb, cont);
      const enterNext = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); document.removeEventListener('keydown', enterNext); next(); } };
      setTimeout(() => document.addEventListener('keydown', enterNext), 50);
      cont.focus({ preventScroll: true });
      if (say && item.k !== 'listen') speak(say); // immer die RICHTIGE Form vorlesen
    });
  }

  function finish() {
    const pct = Math.round((correct / total) * 100);
    addXp(xp + (pct === 100 ? 20 : 0));
    if (opts.lessonId) lessonResult(opts.lessonId, pct);
    sound('done');
    if (pct >= 80) confetti();
    stage.innerHTML = '';
    foot.innerHTML = '';
    foot.className = 'session-foot';
    top.querySelector('.progress i')!.setAttribute('style', 'width:100%');
    const medal = pct === 100 ? '🏆' : pct >= 80 ? '🌟' : pct >= 50 ? '👍' : '💪';
    const res = h('div', { class: 'result' },
      h('div', { class: 'medal' }, medal),
      h('h2', {}, pct >= 80 ? t({ de: 'Harika! Çok iyi!', ar: 'رائع! Çok iyi!' }) : pct >= 50 ? t({ de: 'Gut gemacht – weiter so!', ar: 'أحسنت – تابع هكذا!' }) : t({ de: 'Übung macht den Meister.', ar: 'التمرين يصنع المعلّم.' })),
      h('div', { class: 'result-stats' },
        h('div', {}, h('b', {}, `${pct}%`), h('span', {}, t({ de: 'richtig', ar: 'صحيح' }))),
        h('div', {}, h('b', {}, `+${xp + (pct === 100 ? 20 : 0)}`), h('span', {}, 'XP')),
        h('div', {}, h('b', {}, `${correct}/${total}`), h('span', {}, t({ de: 'beim 1. Versuch', ar: 'من المحاولة الأولى' }))),
      ),
    );
    if (wrongList.length) {
      const ul = h('ul', { class: 'wrong-list' });
      for (const w of wrongList.slice(0, 12)) {
        const right = w.item.k === 'choice' ? w.item.options[w.item.answer] : w.item.accept[0];
        ul.append(h('li', {}, h('span', { class: 'given' }, w.given || '—'), h('span', {}, ' → '), w.item.k === 'choice' && w.item.optTxt ? h('span', {}, right) : trSpan(right)));
      }
      res.append(h('h3', {}, t({ de: 'Das wiederholen wir:', ar: 'هذا سنكرره:' })), ul);
    }
    const btns = h('div', { class: 'result-btns' });
    if (opts.again) btns.append(h('button', { type: 'button', class: 'btn', onclick: async () => { const it = await opts.again!(); if (it.length) runSession(root, it, opts); } }, '↻ ', t({ de: 'Nochmal', ar: 'مرة أخرى' })));
    btns.append(h('button', { type: 'button', class: 'btn primary', onclick: () => root.dispatchEvent(new CustomEvent('close')) }, t({ de: 'Fertig', ar: 'إنهاء' })));
    res.append(btns);
    stage.append(res);
    opts.onDone?.({ correct, total, pct, xp, log });
  }

  next();
}

const PRAISE: Txt[] = [
  { de: 'Doğru! Super!', ar: 'Doğru! ممتاز!' },
  { de: 'Aferin! Richtig.', ar: 'Aferin! صحيح.' },
  { de: 'Mükemmel!', ar: 'Mükemmel! رائع!' },
  { de: 'Çok güzel!', ar: 'Çok güzel! جميل جداً!' },
  { de: 'Harika!', ar: 'Harika! مذهل!' },
];
const pickPraise = () => PRAISE[(Math.random() * PRAISE.length) | 0];

/** Öffnet eine Sitzung als Vollbild-Overlay */
export function openSession(items: Item[], opts: SessionOpts = {}) {
  if (!items.length) {
    toast({ de: 'Keine Aufgaben gefunden.', ar: 'لا توجد تمارين.' });
    return;
  }
  const dlg = h('dialog', { class: 'session-dialog', 'aria-label': opts.title ? t(opts.title) : 'Übung' }) as HTMLDialogElement;
  const root = h('div');
  dlg.append(root);
  document.body.append(dlg);
  dlg.showModal();
  document.documentElement.classList.add('no-scroll');
  const closeIt = () => {
    speechSynthesis?.cancel?.();
    dlg.close();
    dlg.remove();
    document.documentElement.classList.remove('no-scroll');
    window.dispatchEvent(new CustomEvent('store'));
  };
  root.addEventListener('close', closeIt);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeIt(); });
  runSession(root, items, opts);
  void lang;
  void variants;
}
