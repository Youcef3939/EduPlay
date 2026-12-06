"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calculator,
  BookOpen,
  Code,
  Film,
  Lock,
  ArrowRight,
  GraduationCap,
  Search,
  Bell,
  Clock,
  Check,
  BookMarked,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import type { SubjectItem } from "@/lib/content";

interface SubjectsListProps {
  subjects: SubjectItem[];
}

export default function SubjectsList({ subjects }: SubjectsListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "active" | "coming">("all");
  const [notifiedSubjects, setNotifiedSubjects] = useState<Record<string, boolean>>({});
  const activeSubjects = subjects.filter((subject) => subject.active);
  const activeSubjectCount = activeSubjects.length;
  const upcomingSubjectCount = subjects.length - activeSubjectCount;
  const topicCount = activeSubjects.reduce(
    (total, subject) => total + (subject.topics?.length ?? 0),
    0
  );

  const handleNotifyToggle = (id: string) => {
    setNotifiedSubjects((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filter and search logic
  const filteredSubjects = subjects.filter((subject) => {
    // Tab filter
    if (filterTab === "active" && !subject.active) return false;
    if (filterTab === "coming" && subject.active) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = subject.name.toLowerCase().includes(q);
      const matchDesc = subject.description.toLowerCase().includes(q);
      const matchTopics = subject.topics?.some((t) => t.toLowerCase().includes(q));
      return matchName || matchDesc || matchTopics;
    }

    return true;
  });

  const getIcon = (iconName: string, className = "h-7 w-7 text-indigo-700") => {
    switch (iconName) {
      case "Calculator":
        return <Calculator className={className} />;
      case "BookOpen":
        return <BookOpen className={className} />;
      case "Code":
        return <Code className={className} />;
      case "Film":
        return <Film className={className} />;
      default:
        return <GraduationCap className={className} />;
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 px-6 py-8 text-white shadow-xl sm:px-10 sm:py-11">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative max-w-4xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-100">
              <BookOpen className="h-4 w-4 text-amber-300" />
              Votre espace d&apos;apprentissage
            </div>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Choisissez votre prochaine{" "}
              <span className="bg-gradient-to-r from-amber-200 to-orange-300 bg-clip-text text-transparent">
                découverte.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-indigo-100 sm:text-lg">
              Explorez les matières, avancez à votre rythme et vérifiez vos acquis avec des activités interactives.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-bold text-white">
                {activeSubjectCount} matières disponibles
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-bold text-white">
                {topicCount} thèmes à explorer
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-bold text-white">
                Leçons, tuteur et quiz
              </span>
            </div>
        </div>
      </section>

      <section aria-labelledby="subjects-heading" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-indigo-600">
              Le catalogue
            </p>
            <h2 id="subjects-heading" className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Explorez les matières
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Chaque parcours réunit des notions clés, des leçons guidées et un quiz pour réviser.
            </p>
          </div>
          <span className="text-sm font-bold text-slate-500">
            {filteredSubjects.length} résultat{filteredSubjects.length === 1 ? "" : "s"}
          </span>
        </div>

      {/* Search & filter controls */}
      <div className="filter-bar-container flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
        {/* Filter Chips */}
        <div className="flex w-full items-center gap-2 overflow-x-auto pb-1 sm:w-auto sm:pb-0">
          <button
            onClick={() => setFilterTab("all")}
            aria-pressed={filterTab === "all"}
            className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              filterTab === "all"
                ? "bg-indigo-600 text-white shadow-soft"
                : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
            }`}
          >
            Toutes ({subjects.length})
          </button>
          <button
            onClick={() => setFilterTab("active")}
            aria-pressed={filterTab === "active"}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              filterTab === "active"
                ? "bg-indigo-600 text-white shadow-soft"
                : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Disponibles ({activeSubjectCount})</span>
          </button>
          {upcomingSubjectCount > 0 && (
            <button
              onClick={() => setFilterTab("coming")}
              aria-pressed={filterTab === "coming"}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                filterTab === "coming"
                  ? "bg-indigo-600 text-white shadow-soft"
                  : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>À venir ({upcomingSubjectCount})</span>
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Rechercher une matière"
            placeholder="Rechercher une matière..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:gap-6">
        {filteredSubjects.map((subject) => {
          const theme = {
            math: {
              icon: "bg-blue-50 text-blue-700",
              bar: "from-blue-500 to-indigo-500",
              tag: "bg-blue-50 text-blue-800",
              button: "bg-blue-600 hover:bg-blue-700",
            },
            english: {
              icon: "bg-emerald-50 text-emerald-700",
              bar: "from-emerald-400 to-teal-500",
              tag: "bg-emerald-50 text-emerald-800",
              button: "bg-emerald-600 hover:bg-emerald-700",
            },
            informatique: {
              icon: "bg-sky-50 text-sky-700",
              bar: "from-sky-400 to-cyan-500",
              tag: "bg-sky-50 text-sky-800",
              button: "bg-sky-600 hover:bg-sky-700",
            },
            multimedia: {
              icon: "bg-amber-50 text-amber-700",
              bar: "from-amber-400 to-orange-500",
              tag: "bg-amber-50 text-amber-800",
              button: "bg-amber-600 hover:bg-amber-700",
            },
          }[subject.id] ?? {
            icon: "bg-indigo-50 text-indigo-700",
            bar: "from-indigo-500 to-violet-500",
            tag: "bg-indigo-50 text-indigo-800",
            button: "bg-indigo-600 hover:bg-indigo-700",
          };

          if (subject.active) {
            return (
              <article
                key={subject.id}
                className="group relative flex min-h-[370px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl"
              >
                <div className={`h-1.5 bg-gradient-to-r ${theme.bar}`} />
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${theme.icon} transition-transform duration-300 group-hover:scale-105`}>
                      {getIcon(subject.icon)}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Disponible
                    </span>
                  </div>

                  {subject.chapterTitle && (
                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                      <BookMarked className="h-3.5 w-3.5" />
                      <span>{subject.chapterTitle}</span>
                    </div>
                  )}
                  <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
                    {subject.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {subject.description}
                  </p>

                  {subject.topics && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {subject.topics.map((topic) => (
                        <span
                          key={topic}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${theme.tag}`}
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {subject.estimatedTime ?? "Cours interactif"}
                      </span>
                      {subject.topics && (
                        <span>{subject.topics.length} notions</span>
                      )}
                    </div>
                    <Link
                      href={`/subjects/${subject.id}`}
                      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${theme.button}`}
                    >
                      Commencer
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          }

          const isNotified = notifiedSubjects[subject.id];

          return (
            <article
              key={subject.id}
              className="flex min-h-[320px] flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50 p-6 opacity-80 transition hover:opacity-100"
            >
              <div>
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200">
                    {getIcon(subject.icon, "h-7 w-7 text-slate-500")}
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    <span>{subject.badge || "À venir"}</span>
                  </div>
                </div>

                {subject.chapterTitle && (
                  <div className="mb-1 text-xs font-bold text-slate-400">
                    {subject.chapterTitle}
                  </div>
                )}

                <h3 className="text-2xl font-black text-slate-700">
                  {subject.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                  {subject.description}
                </p>

                {subject.topics && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {subject.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-400"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-200/80 pt-5">
                <span className="text-xs font-semibold text-slate-400">
                  Bientôt disponible
                </span>

                <button
                  onClick={() => handleNotifyToggle(subject.id)}
                  aria-pressed={isNotified}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                    isNotified
                      ? "bg-green-50 text-success border border-green-200 shadow-sm"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                  }`}
                >
                  {isNotified ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>M&apos;avertir (Actif)</span>
                    </>
                  ) : (
                    <>
                      <Bell className="h-3.5 w-3.5" />
                      <span>M&apos;avertir</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Empty Search State */}
      {filteredSubjects.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
          <HelpCircle className="w-12 h-12 text-muted mx-auto mb-3" />
          <h3 className="text-xl font-bold text-text">Aucune matière trouvée</h3>
          <p className="text-muted text-sm mt-1">
            Essayez de modifier votre recherche ou réinitialisez les filtres.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setFilterTab("all");
            }}
            className="mt-4 px-4 py-2 bg-indigo-50 text-primary font-bold text-sm rounded-xl"
          >
            Réinitialiser
          </button>
        </div>
      )}
      </section>

      <aside className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5 text-amber-950 sm:p-6">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-amber-400 text-white shadow-sm">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div>
          <h3 className="mb-1 text-base font-extrabold">
            Astuce d&apos;apprentissage EduPlay
          </h3>
          <p className="text-sm leading-relaxed text-amber-900/90">
            Avancez niveau par niveau, demandez au tuteur d&apos;expliquer les notions difficiles, puis vérifiez ce que vous avez retenu avec le quiz de la matière.
          </p>
        </div>
      </aside>
    </div>
  );
}
