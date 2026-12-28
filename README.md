# Türkçe 🇹🇷 – meine Türkisch-App (A1 → B1)

**Live:** https://jalal-sarokhan.github.io/turkce-app/

Persönliche Lern-App, gebaut aus **meinem Notizbuch (58 Seiten)** und **4 Monaten Gemini-Übungen (389 Nachrichten)** –
mit Erklärungen auf **Deutsch und Arabisch**, Aussprache, Übungen und meinen echten Fehlern.
Statisch, schnell, offline-fähig, kostenlos auf GitHub Pages (gleiches Prinzip wie Venezia).

## Was drin ist

| Bereich | Inhalt |
|---|---|
| 🧭 **Lernpfad** | 46 Lektionen in der Reihenfolge meines Notizbuchs: Alphabet → Vokalharmonie → Zahlen … → Kausativ, Passiv, Reflexiv |
| 🎯 **Übungen** | Multiple Choice, Lückentext, Übersetzen (AR/DE → TR), Satzbau mit Wortkacheln, Hördiktat, Mikrofon |
| ∞ **Grammatik-Trainer** | Engine erzeugt endlos neue Aufgaben: Fälle, Possessiv, 10 Zeiten/Modi, Partizipien, Kausativ, Passiv, Zahlen, Uhrzeit |
| 🃏 **Vokabeln** | 500+ Wörter mit DE + AR, Karteikarten mit Spaced Repetition (SM-2) |
| 🩹 **Meine Fehler** | 70+ echte Fehler aus dem Gemini-Chat + automatisch gesammelte Fehler aus der App |
| 🔧 **Werkzeuge** | Konjugator, Deklinator, Zahl → Text, Uhrzeit |
| 🎓 **Prüfung** | Niveautest A1/A2/B1 mit druckbarem Zertifikat |
| 📄 **Spickzettel** | Alle Tabellen auf einer Seite (druckbar) |

Lernstand liegt nur im Browser (localStorage). Sicherung/Wiederherstellung unter **Einstellungen**.
Auf dem Handy: Seite öffnen → Browser-Menü → **„Zum Startbildschirm hinzufügen“** → läuft wie eine App, auch offline.

## Pflege in 5 Zeilen

### Neue Vokabel / neuer Beispielsatz
1. Datei öffnen: `src/data/lessons/a1.ts` (bzw. `a2.ts`, `b1.ts`).
2. In der passenden Lektion bei `vocab:` eine Zeile ergänzen: `v('kelime', 'Wort', 'كلمة'),`
3. Beispielsatz bei `ex:` ergänzen: `ex('Ev{de}yim.', 'Ich bin zu Hause.', 'أنا في البيت.'),` – `{…}` markiert die Endung.
4. Speichern → `git commit` → `git push`. GitHub baut und veröffentlicht automatisch (ca. 1 Minute).

### Neuer Fehler aus einem Chat
1. In der Lektion bei `drills:` ergänzen: `{ t: 'fix', w: 'falscher Satz', a: ['richtiger Satz'], why: T('Erklärung', 'الشرح') },`
2. Erscheint automatisch unter **Meine Fehler** und im Fehler-Training.

### Neue Lektion
1. Ein Objekt nach dem Muster der anderen Lektionen in `a1.ts`/`a2.ts`/`b1.ts` einfügen (eindeutige `id`).
2. `npm run build` prüft automatisch alle Inhalte und meldet Fehler (z. B. falsche Antwortnummer).

### Lokal starten (Entwickler)
```bash
npm install
npm run dev      # http://localhost:4321/turkce-app/
npm test         # Grammatik-Engine (300+ Formen)
npm run build    # Tests + Inhaltsprüfung + Build nach dist/
```

## Technik
- **Astro 5** (statische Seiten) + **Tailwind 4**, keine Server, keine Datenbank
- `src/lib/turkish.js` – eigene Morphologie-Engine (Vokalharmonie, Fıstıkçı Şahap, Ketchup-Regel, Konjugation, Zahlen, Uhrzeit), getestet in `tests/`
- Web Speech API für Aussprache (tr-TR) und Spracherkennung, Service Worker für Offline
- Schriften lokal eingebunden (Fraunces, Inter, IBM Plex Sans Arabic) – DSGVO-freundlich

## Quellen
TDK Güncel Türkçe Sözlük & Yazım Kılavuzu · Yunus Emre Enstitüsü (Yedi İklim) · İstanbul Yabancılar İçin Türkçe ·
Göksel & Kerslake, *Turkish: A Comprehensive Grammar* · Lewis, *Turkish Grammar* · GER/CEFR. Details in der App unter „Über & Quellen“.
