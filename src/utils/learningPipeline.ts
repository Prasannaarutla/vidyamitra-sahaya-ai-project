// Lightweight learning pipeline utilities using free/on-device options where possible
// - Translation via LibreTranslate public instances (with graceful fallback)
// - Heuristic summarization, flashcards, and quiz generation (no API keys required)
// - Text-to-Speech via browser SpeechSynthesis

export type GeneratedQuiz = {
  title: string;
  questions: { question: string; options: string[]; correct: number }[];
};

export type GeneratedFlashcard = { front: string; back: string };

const LIBRE_ENDPOINTS = [
  'https://libretranslate.com',
  'https://translate.astian.org',
  'https://libretranslate.de'
];

const LANG_MAP: Record<string, string> = {
  English: 'en',
  Hindi: 'hi',
  Telugu: 'te',
  Tamil: 'ta',
  Bengali: 'bn',
  Marathi: 'mr',
  Kannada: 'kn',
  Gujarati: 'gu',
  Punjabi: 'pa',
  Malayalam: 'ml',
  Odia: 'or',
  Urdu: 'ur',
  // Bhojpuri may not be fully supported; fallback to Hindi if unavailable
  Bhojpuri: 'hi',
};

export async function translateText(text: string, targetLanguageName: string): Promise<string> {
  const target = LANG_MAP[targetLanguageName] || 'en';
  for (const base of LIBRE_ENDPOINTS) {
    try {
      const res = await fetch(`${base}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: 'auto', target, format: 'text' }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.translatedText) return data.translatedText as string;
    } catch (_) {
      // try next endpoint
    }
  }
  return text; // Fallback
}

export function summarizeHeuristic(text: string, maxSentences = 3): string {
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  return sentences.slice(0, maxSentences).join(' ');
}

function pickKeywords(text: string, count = 8): string[] {
  const stopwords = new Set([
    'the','is','are','a','an','and','or','of','to','in','on','for','with','by','from','as','that','this','these','those','be','been','was','were','it','its','at','we','you','your','our','their','they','he','she','his','her','them','i'
  ]);
  const freq: Record<string, number> = {};
  text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w && !stopwords.has(w) && w.length > 2)
    .forEach(w => (freq[w] = (freq[w] || 0) + 1));
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([w]) => w);
}

export function generateFlashcards(text: string, count = 6): GeneratedFlashcard[] {
  const keys = pickKeywords(text, count * 2);
  const sentences = text.split(/(?<=[.!?])\s+/);
  const cards: GeneratedFlashcard[] = [];
  for (let i = 0; i < keys.length && cards.length < count; i++) {
    const k = keys[i];
    const s = sentences.find(sen => sen.toLowerCase().includes(k));
    if (s) cards.push({ front: k.charAt(0).toUpperCase() + k.slice(1), back: s.trim() });
  }
  return cards;
}

export function generateQuiz(text: string, count = 4): GeneratedQuiz {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.split(' ').length > 5);
  const quiz: GeneratedQuiz = { title: 'Quick Check', questions: [] };
  const keywords = pickKeywords(text, count * 3);

  for (let i = 0; i < sentences.length && quiz.questions.length < count; i++) {
    const s = sentences[i];
    const key = keywords.find(k => s.toLowerCase().includes(k));
    if (!key) continue;
    const blanked = s.replace(new RegExp(key, 'i'), '____');

    // naive options: correct keyword + random other keywords
    const optionsPool = [key, ...keywords.filter(k => k !== key).slice(0, 6)];
    const unique = Array.from(new Set(optionsPool)).slice(0, 4);
    while (unique.length < 4) unique.push('None of the above');

    // shuffle
    for (let j = unique.length - 1; j > 0; j--) {
      const r = Math.floor(Math.random() * (j + 1));
      [unique[j], unique[r]] = [unique[r], unique[j]];
    }

    const correct = unique.indexOf(key);
    quiz.questions.push({ question: blanked, options: unique.map(o => o.charAt(0).toUpperCase() + o.slice(1)), correct: Math.max(0, correct) });
  }

  if (quiz.questions.length === 0) {
    quiz.questions.push({
      question: 'What is the main topic discussed?',
      options: ['Concept A', 'Concept B', 'Concept C', 'Concept D'],
      correct: 0,
    });
  }

  return quiz;
}

export function speakText(text: string, langCode = 'en'): { stop: () => void } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { stop: () => {} };
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang?.toLowerCase().startsWith(langCode.toLowerCase()));
  if (preferred) utter.voice = preferred;
  utter.lang = preferred?.lang || langCode;
  utter.rate = 0.95;
  utter.pitch = 1.0;
  window.speechSynthesis.speak(utter);
  return { stop: () => window.speechSynthesis.cancel() };
}
