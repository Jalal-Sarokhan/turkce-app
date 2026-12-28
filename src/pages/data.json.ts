import type { APIRoute } from 'astro';
import { lessons, allVocab } from '../data';

// Alle Inhalte als eine Datei – wird von Üben, Vokabeln, Fehler und Prüfung geladen (und offline gecacht).
export const GET: APIRoute = () =>
  new Response(JSON.stringify({ lessons, vocab: allVocab() }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
