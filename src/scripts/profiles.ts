// Profilauswahl: mehrere Lernende auf einem Gerät, jeder mit eigenem Lernstand.
import { activeProfile, addProfile, load, profiles, profileXp, setting, switchProfile, updateProfile } from './store';
import { h, t, toast } from './ui';

const EMOJIS = ['🧑', '👩', '👨', '🧕', '👧', '👦', '👵', '👴', '🐱', '🦊', '🦁', '🌙', '⭐', '🌷', '⚽', '📚'];

function emojiPicker(current: string, onPick: (e: string) => void) {
  const wrap = h('div', { class: 'emoji-pick', role: 'radiogroup', 'aria-label': 'Symbol' });
  for (const e of EMOJIS) {
    const b = h('button', { type: 'button', class: 'emo-btn' + (e === current ? ' on' : ''), role: 'radio', 'aria-checked': String(e === current) }, e);
    b.addEventListener('click', () => {
      wrap.querySelectorAll('.emo-btn').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); });
      b.classList.add('on');
      b.setAttribute('aria-checked', 'true');
      onPick(e);
    });
    wrap.append(b);
  }
  return wrap;
}

function dialogShell(title: string) {
  const dlg = h('dialog', { class: 'profile-dialog', 'aria-label': title }) as HTMLDialogElement;
  const close = () => { dlg.close(); dlg.remove(); };
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  const head = h('div', { class: 'pd-head' }, h('h2', {}, title), h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Schließen', onclick: close }, '✕'));
  dlg.append(head);
  document.body.append(dlg);
  return { dlg, close };
}

function nameForm(opts: { submit: string; emoji: string; name?: string; onSave: (name: string, emoji: string) => void }) {
  let emoji = opts.emoji;
  const input = h('input', { type: 'text', maxlength: '40', required: true, placeholder: t({ de: 'Name', ar: 'الاسم' }), value: opts.name || '', autocomplete: 'off' }) as HTMLInputElement;
  const form = h('form', { class: 'pd-form' },
    h('label', { class: 'field' }, t({ de: 'Name', ar: 'الاسم' }), input),
    h('div', { class: 'field' }, h('span', {}, t({ de: 'Symbol', ar: 'الرمز' })), emojiPicker(emoji, (e) => (emoji = e))),
    h('button', { type: 'submit', class: 'btn primary wide' }, opts.submit),
  ) as HTMLFormElement;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return input.focus();
    opts.onSave(name, emoji);
  });
  setTimeout(() => input.focus(), 50);
  return form;
}

export function openProfiles() {
  const { dlg, close } = dialogShell(t({ de: 'Wer lernt gerade?', ar: 'من يتعلّم الآن؟' }));
  const body = h('div', { class: 'pd-body' });
  dlg.append(body);

  const renderList = () => {
    body.innerHTML = '';
    const p = profiles();
    body.append(h('p', { class: 'muted tiny' }, t({ de: 'Jedes Profil hat seinen eigenen Fortschritt, eigene Karteikarten, Fehler und Zertifikate.', ar: 'لكل ملف تقدّمه وبطاقاته وأخطاؤه وشهاداته الخاصة.' })));
    const list = h('div', { class: 'pd-list' });
    for (const pr of p.list) {
      const isActive = pr.id === p.active;
      list.append(
        h('button', {
          type: 'button',
          class: 'pd-item' + (isActive ? ' on' : ''),
          'aria-current': isActive ? 'true' : null,
          onclick: () => {
            if (isActive) return close();
            switchProfile(pr.id);
            location.reload();
          },
        },
          h('span', { class: 'pd-emo' }, pr.emoji),
          h('span', { class: 'pd-meta' }, h('b', {}, pr.name || t({ de: 'Ohne Namen', ar: 'بدون اسم' })), h('small', {}, `⭐ ${profileXp(pr.id).toLocaleString('de-DE')} XP`)),
          isActive ? h('span', { class: 'badge' }, t({ de: 'aktiv', ar: 'نشط' })) : h('span', { class: 'muted' }, '→'),
        ),
      );
    }
    body.append(list,
      h('button', { type: 'button', class: 'btn wide', onclick: renderAdd }, '＋ ', t({ de: 'Neues Profil', ar: 'ملف جديد' })),
      h('a', { class: 'tiny', href: (document.documentElement.dataset.base || '/') + 'ayarlar/', style: 'display:block;text-align:center;margin-top:10px' }, t({ de: 'Profile verwalten (umbenennen, löschen)', ar: 'إدارة الملفات (إعادة تسمية، حذف)' })),
    );
  };

  const renderAdd = () => {
    body.innerHTML = '';
    body.append(
      nameForm({
        submit: t({ de: 'Profil anlegen & starten', ar: 'إنشاء الملف والبدء' }),
        emoji: '🧑',
        onSave: (name, emoji) => {
          const lang = load().settings.lang;
          const theme = load().settings.theme;
          addProfile(name, emoji);
          setting('lang', lang);
          setting('theme', theme);
          location.reload();
        },
      }),
      h('button', { type: 'button', class: 'btn ghost wide sm', onclick: renderList, style: 'margin-top:8px' }, '← ', t({ de: 'Zurück', ar: 'رجوع' })),
    );
  };

  renderList();
  dlg.showModal();
}

/** Beim allerersten Besuch: nach dem Namen fragen (statt einen fremden Namen anzuzeigen). */
export function maybeWelcome() {
  try {
    const pr = activeProfile();
    if (pr.name || load().xp > 0 || sessionStorage.getItem('turkce:welcomed')) return;
    sessionStorage.setItem('turkce:welcomed', '1');
  } catch {
    return;
  }
  const { dlg, close } = dialogShell(t({ de: 'Hoş geldin! 👋', ar: 'أهلاً وسهلاً! 👋' }));
  dlg.append(
    h('div', { class: 'pd-body' },
      h('p', { class: 'muted' }, t({ de: 'Wie heißt du? Dein Name erscheint in der Begrüßung und auf deinen Zertifikaten. Dein Fortschritt wird nur auf diesem Gerät gespeichert.', ar: 'ما اسمك؟ يظهر اسمك في الترحيب وعلى شهاداتك. يُحفظ تقدّمك على هذا الجهاز فقط.' })),
      nameForm({
        submit: t({ de: 'Los geht’s', ar: 'لنبدأ' }),
        emoji: '🧑',
        onSave: (name, emoji) => {
          updateProfile(activeProfile().id, { emoji });
          setting('name', name);
          close();
          toast({ de: `Merhaba, ${name.split(' ')[0]}!`, ar: `Merhaba، ${name.split(' ')[0]}!` });
        },
      }),
    ),
  );
  dlg.showModal();
}
