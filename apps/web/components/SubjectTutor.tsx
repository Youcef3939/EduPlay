"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Bot,
  BookOpen,
  MessageCircle,
  Send,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import type { CourseData } from "@/lib/content";
import { SUBJECTS } from "@/lib/subjects";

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
  const [isOpen, setIsOpen] = useState(false);
  const courseSuggestions = subjectSuggestions[course.subjectId] ?? suggestions;
  const subjectName =
    SUBJECTS.find((subject) => subject.id === course.subjectId)?.name ?? "matière";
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

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <section
        id="subject-tutor-panel"
        role="dialog"
        aria-labelledby="subject-tutor-title"
        hidden={!isOpen}
        className={`${isOpen ? "flex" : "hidden"} fixed bottom-20 left-3 right-3 h-[min(38rem,calc(100dvh-7rem))] flex-col overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-2xl sm:left-auto sm:right-4 sm:w-[min(28rem,calc(100vw-2rem))]`}
      >
          <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900 px-4 py-4 text-white sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo-200">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Tuteur de {subjectName}
                </div>
                <h2 id="subject-tutor-title" className="truncate text-base font-black">
                  Besoin d&apos;aide ?
                </h2>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-indigo-100 md:inline-flex">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                Basé sur le cours
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fermer le tuteur"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-indigo-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-5">
            <div
              aria-live="polite"
              className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl bg-slate-50 p-3 sm:p-4"
            >
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex items-start gap-2.5 ${
                    message.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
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
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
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
              <div
                className="flex max-h-24 shrink-0 flex-wrap gap-2 overflow-y-auto"
                aria-label="Questions suggérées"
              >
                {courseSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => askQuestion(suggestion)}
                    className="rounded-full border border-indigo-100 bg-indigo-50/70 px-3 py-1.5 text-left text-xs font-bold text-indigo-800 transition-colors hover:border-indigo-300 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex shrink-0 gap-2">
              <label htmlFor="tutor-question" className="sr-only">
                Votre question sur ce cours
              </label>
              <input
                id="tutor-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Posez une question sur le cours..."
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-text placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                disabled={!question.trim()}
                aria-label="Envoyer la question"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-extrabold text-white shadow-soft transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="hidden sm:inline">Demander</span>
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <p className="shrink-0 text-center text-[11px] text-muted">
              Le tuteur répond uniquement à partir du contenu de cette matière.
            </p>
          </div>
      </section>

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          aria-controls="subject-tutor-panel"
          aria-label="Ouvrir le tuteur de matière"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-700 text-white shadow-xl ring-4 ring-white transition hover:-translate-y-1 hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
