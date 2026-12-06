"use client";

import { FormEvent, useState } from "react";
import {
  Bot,
  BookOpen,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import type { CourseData } from "@/lib/content";

interface SubjectTutorProps {
  course: CourseData;
}

interface TutorMessage {
  role: "assistant" | "user";
  content: string;
  source?: string;
}

const suggestions = [
  "Quelle est la différence entre un graphe orienté et non orienté ?",
  "Comment calculer le degré d'un sommet ?",
  "À quoi sert une matrice d'adjacence ?",
];

const subjectSuggestions: Record<string, string[]> = {
  english: [
    "What does SMART stand for?",
    "How does the Pomodoro Technique work?",
    "What is the difference between skimming and scanning?",
  ],
  informatique: [
    "Quelles sont les quatre opérations principales d'un ordinateur ?",
    "Quelle est la différence entre le matériel et le logiciel ?",
    "Quel est le rôle d'un système d'exploitation ?",
  ],
  multimedia: [
    "Quels sont les cinq types de médias ?",
    "Quelle est la différence entre hypertexte et hypermédia ?",
    "À quoi sert la compression ?",
  ],
};

const stopWords = new Set([
  "avec", "dans", "des", "du", "elle", "elles", "est", "et", "explique", "entre",
  "faire", "fait", "la", "le", "les", "moi", "mon", "ma", "mes", "où",
  "par", "pour", "que", "quel", "quelle", "quels", "quelles", "qui", "quoi",
  "son", "sa", "ses", "sur", "une", "un", "utilise", "comment", "pourquoi",
  "peux", "peut", "tu", "vous", "est-ce", "c'est", "y", "a", "does", "stand",
  "mean", "means", "tell", "show", "for", "the", "and", "what", "is", "are",
  "this", "that", "how", "why", "when", "which", "where", "with", "from",
  "have", "has", "can", "could", "would", "should", "do", "did",
]);

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function cleanMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^\s*[-*]\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function findLessonAnswer(course: CourseData, question: string) {
  const terms = normalizeText(question)
    .match(/[a-z0-9]+/g)
    ?.filter((term) => term.length > 2 && !stopWords.has(term)) ?? [];
  const uniqueTerms = Array.from(new Set(terms));

  if (uniqueTerms.length === 0) return null;

  let currentHeading = course.heading;
  let currentContent: string[] = [];
  const sections: Array<{ heading: string; content: string[] }> = [];
  course.paragraphs.forEach((paragraph) => {
    const headingMatch = paragraph.match(/^#{1,6}\s*(.+)$/);
    if (headingMatch) {
      if (currentContent.length > 0) {
        sections.push({ heading: currentHeading, content: currentContent });
      }
      currentHeading = cleanMarkdown(headingMatch[1]);
      currentContent = [];
      return;
    }

    const content = cleanMarkdown(paragraph);
    if (content) currentContent.push(content);
  });
  if (currentContent.length > 0) {
    sections.push({ heading: currentHeading, content: currentContent });
  }

  const matches = sections
    .map((section) => {
      const content = section.content.join("\n\n");
      const searchableText = normalizeText(`${section.heading} ${content}`);
      const sectionTerms = new Set(searchableText.match(/[a-z0-9]+/g) ?? []);
      const score = uniqueTerms.reduce(
        (total, term) => total + (sectionTerms.has(term) ? 1 : 0),
        0
      );
      return { ...section, content, score };
    })
    .filter((section) => section.score > 0)
    .sort((first, second) => second.score - first.score)
    .slice(0, 2);

  if (matches.length === 0) return null;

  return {
    content: matches.map((match) => match.content).join("\n\n"),
    source: Array.from(new Set(matches.map((match) => match.heading))).join(" · "),
  };
}

export default function SubjectTutor({ course }: SubjectTutorProps) {
  const [question, setQuestion] = useState("");
  const courseSuggestions = subjectSuggestions[course.subjectId] ?? suggestions;
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      role: "assistant",
      content: `Salut ! Je peux t'aider à comprendre « ${course.heading} ». Pose-moi une question et je chercherai la réponse dans ton cours.`,
    },
  ]);

  const askQuestion = (rawQuestion: string) => {
    const trimmedQuestion = rawQuestion.trim();
    if (!trimmedQuestion) return;

    const answer = findLessonAnswer(course, trimmedQuestion);
    setMessages((currentMessages) => [
      ...currentMessages,
      { role: "user", content: trimmedQuestion },
      answer
        ? {
            role: "assistant",
            content: answer.content,
            source: answer.source,
          }
        : {
            role: "assistant",
            content: "Je ne trouve pas cette réponse dans le contenu de ce chapitre. Essaie avec un mot-clé du cours, comme « sommet », « degré » ou « matrice ».",
          },
    ]);
    setQuestion("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askQuestion(question);
  };

  return (
    <section
      aria-labelledby="subject-tutor-title"
      className="my-10 overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-card"
    >
      <div className="flex flex-col gap-4 bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900 px-6 py-6 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <Bot className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ton compagnon d&apos;étude
            </div>
            <h2 id="subject-tutor-title" className="text-xl font-black sm:text-2xl">
              Une question sur ce chapitre ?
            </h2>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-indigo-100 sm:self-auto">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Réponses tirées du cours
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-7">
        <div
          aria-live="polite"
          className="max-h-80 space-y-4 overflow-y-auto rounded-2xl bg-slate-50 p-4 sm:p-5"
        >
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex items-start gap-3 ${
                message.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  message.role === "user"
                    ? "bg-indigo-100 text-primary"
                    : "bg-white text-indigo-700 shadow-sm"
                }`}
                aria-hidden="true"
              >
                {message.role === "user" ? (
                  <UserRound className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  message.role === "user"
                    ? "rounded-tr-sm bg-primary text-white"
                    : "rounded-tl-sm border border-slate-200 bg-white text-slate-700"
                }`}
              >
                <p className="whitespace-pre-line text-sm leading-relaxed">
                  {message.content}
                </p>
                {message.source && (
                  <p className="mt-2 border-t border-slate-100 pt-2 text-xs font-bold text-indigo-600">
                    Dans le cours : {message.source}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2" aria-label="Questions suggérées">
            {courseSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => askQuestion(suggestion)}
                className="rounded-full border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-left text-xs font-bold text-indigo-800 transition-colors hover:border-indigo-300 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2 sm:gap-3">
          <label htmlFor="tutor-question" className="sr-only">
            Votre question sur ce cours
          </label>
          <input
            id="tutor-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ex. : À quoi sert une matrice d'adjacence ?"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-text placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={!question.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-extrabold text-white shadow-soft transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
          >
            <span className="hidden sm:inline">Demander</span>
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <p className="text-center text-xs text-muted">
          Le tuteur se base uniquement sur le contenu de cette matière.
        </p>
      </div>
    </section>
  );
}
