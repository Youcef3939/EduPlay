"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  PlayCircle,
  BookOpen,
  HelpCircle,
  Sparkles,
  Network,
  ArrowLeftRight,
  Table2,
  Compass,
  CircleDot,
} from "lucide-react";

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    const isYouTube = hostname === "youtube.com" || hostname.endsWith(".youtube.com");
    const isShortUrl = hostname === "youtu.be";

    if (!isYouTube && !isShortUrl) return null;

    const videoId = isShortUrl
      ? parsedUrl.pathname.slice(1)
      : parsedUrl.searchParams.get("v");
    if (videoId && /^[\w-]+$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
    }

    const playlistId = parsedUrl.searchParams.get("list");
    if (isYouTube && parsedUrl.pathname === "/playlist" && playlistId) {
      return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(
        playlistId
      )}&rel=0&modestbranding=1`;
    }
  } catch {
    return null;
  }

  return null;
}
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { CourseData } from "@/lib/content";
import { SUBJECTS } from "@/lib/subjects";
import SubjectTutor from "@/components/SubjectTutor";

gsap.registerPlugin(useGSAP);

const summaryIcons = [Network, ArrowLeftRight, CircleDot, Compass, Table2];

interface CourseViewerProps {
  course: CourseData;
}

interface LessonLevel {
  title: string;
  paragraphs: string[];
}

function getLessonLevels(paragraphs: string[], courseTitle: string): LessonLevel[] {
  const levels: LessonLevel[] = [];
  let currentLevel: LessonLevel | null = null;

  paragraphs.forEach((paragraph) => {
    const headingMatch = paragraph.match(/^##\s+(.+)$/);
    if (headingMatch) {
      if (currentLevel) levels.push(currentLevel);
      currentLevel = { title: headingMatch[1].trim(), paragraphs: [] };
    } else if (currentLevel) {
      currentLevel.paragraphs.push(paragraph);
    } else if (paragraph.trim()) {
      currentLevel = { title: courseTitle, paragraphs: [paragraph] };
    }
  });

  if (currentLevel) levels.push(currentLevel);
  return levels;
}

export default function CourseViewer({ course }: CourseViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const levels = getLessonLevels(course.paragraphs, course.heading);
  const subject = SUBJECTS.find((item) => item.id === course.subjectId);
  const progressKey = `eduplay-course-progress-${course.subjectId}`;
  const [activeLevelIndex, setActiveLevelIndex] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);

  useEffect(() => {
    try {
      const savedProgress = window.localStorage.getItem(progressKey);
      if (!savedProgress) return;

      const parsedProgress: unknown = JSON.parse(savedProgress);
      if (!Array.isArray(parsedProgress)) return;

      const validProgress = Array.from(
        new Set(
          parsedProgress.filter(
            (index): index is number =>
              Number.isInteger(index) && index >= 0 && index < levels.length
          )
        )
      );
      setCompletedLevels(validProgress);
      const firstIncomplete = levels.findIndex(
        (_, index) => !validProgress.includes(index)
      );
      setActiveLevelIndex(firstIncomplete === -1 ? 0 : firstIncomplete);
    } catch (error) {
      console.error("Could not load course progress:", error);
    }
  }, [levels.length, progressKey]);

  const completedCount = completedLevels.length;
  let highestUnlockedLevel = 0;
  while (
    highestUnlockedLevel < levels.length - 1 &&
    completedLevels.includes(highestUnlockedLevel)
  ) {
    highestUnlockedLevel += 1;
  }
  const activeLevel = levels[activeLevelIndex];

  const completeActiveLevel = () => {
    if (!activeLevel) return;

    const nextCompletedLevels = Array.from(
      new Set([...completedLevels, activeLevelIndex])
    ).sort((first, second) => first - second);
    setCompletedLevels(nextCompletedLevels);

    try {
      window.localStorage.setItem(progressKey, JSON.stringify(nextCompletedLevels));
    } catch (error) {
      console.error("Could not save course progress:", error);
    }

    if (activeLevelIndex < levels.length - 1) {
      setActiveLevelIndex(activeLevelIndex + 1);
    }
  };

  useGSAP(
    () => {
      // Respect prefers-reduced-motion
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      // Heading and paragraphs fade up one after another (stagger 0.08s, duration < 0.6s)
      gsap.from(
        [
          ".course-header",
          ".course-media",
          ".course-video-box",
          ".course-paragraph-item",
          ".course-footer-cta",
        ],
        {
          y: 20,
          opacity: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full"
    >
      {/* Navigation Breadcrumb */}
      <div className="mb-8">
        <Link
          href="/subjects"
          className="inline-flex items-center gap-2 text-base font-semibold text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux matières</span>
        </Link>
      </div>

      {/* Main Course Card */}
      <article className="course-container bg-white rounded-2xl shadow-card border border-slate-100 p-6 sm:p-10 mb-10">
        {/* Header Badge & Title */}
        <div className="course-header mb-8 pb-6 border-b border-slate-100">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-primary font-bold text-sm mb-3">
            <BookOpen className="w-4 h-4" />
            <span>{subject?.name ?? "Cours"} • {course.heading}</span>
          </div>
          <h1 className="course-heading text-3xl sm:text-4xl font-black text-text tracking-tight leading-tight">
            {course.heading}
          </h1>
        </div>

        {course.summaryPoints.length > 0 && (
          <section
            aria-labelledby="course-summary-title"
            className="course-summary relative mb-10 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-6 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-indigo-100/70 blur-2xl" />
            <div className="relative">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 shadow-sm ring-1 ring-indigo-100">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    L&apos;essentiel à retenir
                  </div>
                  <h2
                    id="course-summary-title"
                    className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl"
                  >
                    Le chapitre, en {course.summaryPoints.length} idées clés
                  </h2>
                </div>
                <span className="rounded-2xl border border-amber-200 bg-amber-100/80 px-3.5 py-2 text-sm font-extrabold text-amber-900">
                  Révision express
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {course.summaryPoints.map((point, index) => {
                  const SummaryIcon = summaryIcons[index % summaryIcons.length];
                  return (
                    <div
                      key={`${index}-${point}`}
                      className="flex items-start gap-3 rounded-2xl border border-white/90 bg-white/90 p-4 shadow-sm"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                        <SummaryIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <p className="pt-1 text-sm font-semibold leading-relaxed text-slate-700">
                        {point}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <SubjectTutor course={course} />

        {/* Course Media (Image) */}
        {course.image && (
          <figure className="course-media my-8 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-soft">
            <div className="relative w-full max-h-[480px] overflow-hidden rounded-xl flex items-center justify-center bg-white p-2">
              <img
                src={course.image.url}
                alt={course.image.caption}
                className="max-h-[420px] w-auto max-w-full object-contain rounded-lg shadow-sm"
              />
            </div>
            <figcaption className="mt-3.5 text-center text-sm sm:text-base font-bold text-slate-700">
              Illustration : {course.image.caption}
            </figcaption>
          </figure>
        )}

        {/* Video Resource Section */}
        <div className="course-video-box my-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-soft flex-shrink-0">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-text text-lg leading-tight">
                Vidéo explicative du cours
              </h3>
              <p className="text-sm text-muted">
                Visionnez le cours complet en vidéo pour renforcer votre compréhension.
              </p>
            </div>
          </div>

          {course.video.isAvailable && course.video.url && getYouTubeEmbedUrl(course.video.url) ? (
            <div className="relative w-full rounded-2xl overflow-hidden border border-indigo-100 shadow-soft bg-black"
              style={{ aspectRatio: "16/9" }}>
              <iframe
                src={getYouTubeEmbedUrl(course.video.url)!}
                title={`Vidéo explicative : ${course.heading}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 p-5 rounded-2xl bg-slate-100 border border-slate-200 text-muted font-semibold">
              <PlayCircle className="w-5 h-5 opacity-50" />
              <span>Vidéo coming soon</span>
            </div>
          )}
        </div>

        {activeLevel && (
          <section
            aria-labelledby="lesson-level-title"
            className="course-paragraphs mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft"
          >
            <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-900 p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-200">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Parcours d&apos;apprentissage
                  </div>
                  <h2 id="lesson-level-title" className="text-2xl font-black sm:text-3xl">
                    Niveau {activeLevelIndex + 1} :{" "}
                    {activeLevel.title.replace(/^\d+[.)]?\s*/, "")}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-indigo-100">
                    Avance à ton rythme : valide un niveau pour débloquer le suivant.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-right">
                  <p className="text-2xl font-black">
                    {completedCount}
                    <span className="text-indigo-200">/{levels.length}</span>
                  </p>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                    niveaux validés
                  </p>
                </div>
              </div>

              <div
                className="mt-6 h-2 overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-label="Progression du cours"
                aria-valuemin={0}
                aria-valuemax={levels.length}
                aria-valuenow={completedCount}
              >
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-500"
                  style={{
                    width: `${levels.length ? (completedCount / levels.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-5 sm:px-7">
              <div
                className="flex gap-3 overflow-x-auto pb-2"
                aria-label="Niveaux du chapitre"
              >
                {levels.map((level, index) => {
                  const isCompleted = completedLevels.includes(index);
                  const isLocked = index > highestUnlockedLevel;
                  const isActive = index === activeLevelIndex;

                  return (
                    <button
                      key={`${index}-${level.title}`}
                      type="button"
                      disabled={isLocked}
                      aria-current={isActive ? "step" : undefined}
                      aria-label={`Niveau ${index + 1} : ${level.title}${
                        isCompleted ? ", terminé" : isLocked ? ", verrouillé" : ""
                      }`}
                      onClick={() => setActiveLevelIndex(index)}
                      className={`flex min-w-32 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                        isActive
                          ? "border-indigo-300 bg-white text-indigo-800 shadow-sm"
                          : isLocked
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                            : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                          isCompleted
                            ? "bg-emerald-100 text-emerald-700"
                            : isActive
                              ? "bg-primary text-white"
                              : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : isLocked ? (
                          <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="max-w-32 text-xs font-extrabold leading-tight">
                        {level.title.replace(/^\d+[.)]?\s*/, "")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-3">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                  Niveau {activeLevelIndex + 1} sur {levels.length}
                </span>
                {completedLevels.includes(activeLevelIndex) && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Niveau validé
                  </span>
                )}
              </div>

              <div className="space-y-5">
                {activeLevel.paragraphs.map((paragraph, index) => (
                  <LessonParagraph
                    key={`${activeLevelIndex}-${index}`}
                    paragraph={paragraph}
                    index={index}
                  />
                ))}
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setActiveLevelIndex(Math.max(0, activeLevelIndex - 1))}
                  disabled={activeLevelIndex === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Niveau précédent
                </button>
                <button
                  type="button"
                  onClick={completeActiveLevel}
                  disabled={completedLevels.includes(activeLevelIndex)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-extrabold text-white shadow-soft transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-default disabled:bg-emerald-600"
                >
                  {completedLevels.includes(activeLevelIndex) ? (
                    <>
                      Niveau validé
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </>
                  ) : activeLevelIndex === levels.length - 1 ? (
                    <>
                      Terminer le chapitre
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Valider et continuer
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Bottom Call to Action for Quiz */}
        <div className="course-footer-cta mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-muted">
            <HelpCircle className="w-5 h-5 text-accent flex-shrink-0" />
            <span className="text-base font-medium">
              Prêt à tester ce que vous avez retenu de ce chapitre ?
            </span>
          </div>

          <Link
            href={`/subjects/${course.subjectId}/quiz`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 py-4 px-8 rounded-xl bg-accent hover:bg-amber-600 text-white font-extrabold text-lg sm:text-xl shadow-soft hover:shadow-lg transition-all duration-200 active:scale-95 flex-shrink-0"
          >
            <span>Start quiz</span>
            <ArrowRight className="w-6 h-6" />
          </Link>
        </div>
      </article>
    </div>
  );
}

function renderInlineMarkdown(text: string, keyPrefix: string | number) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${index}`} className="font-extrabold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return part;
  });
}

function LessonParagraph({
  paragraph,
  index,
}: {
  paragraph: string;
  index: number;
}) {
  const subheading = paragraph.match(/^#{3,6}\s+(.+)$/);
  if (subheading) {
    return (
      <h3 className="pt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
        {subheading[1].trim()}
      </h3>
    );
  }

  const lines = paragraph.split(/\r?\n/).filter((line) => line.trim());
  const isList = lines.length > 0 && lines.every((line) => /^\s*[-*]\s+/.test(line));
  const isTable =
    lines.length > 1 &&
    lines[0].includes("|") &&
    /^\|?\s*:?-{3,}/.test(lines[1]);

  if (isList) {
    return (
      <ul className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-base leading-relaxed text-slate-700 sm:p-6">
        {lines.map((line, lineIndex) => (
          <li key={lineIndex} className="flex gap-3">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
            <span>
              {renderInlineMarkdown(
                line.replace(/^\s*[-*]\s+/, ""),
                `${index}-${lineIndex}`
              )}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (isTable) {
    const parseRow = (line: string) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim());
    const headers = parseRow(lines[0]);
    const rows = lines.slice(2).map(parseRow);

    return (
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <thead className="bg-indigo-50 text-indigo-950">
            <tr>
              {headers.map((header, headerIndex) => (
                <th
                  key={headerIndex}
                  scope="col"
                  className="border-b border-indigo-100 px-4 py-3 font-extrabold"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="odd:bg-white even:bg-slate-50">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border-b border-slate-100 px-4 py-3 text-slate-700 last:border-0"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (lines.some((line) => /^\s*[-*]\s+/.test(line))) {
    const blocks: Array<{ type: "text" | "list"; lines: string[] }> = [];
    lines.forEach((line) => {
      const type = /^\s*[-*]\s+/.test(line) ? "list" : "text";
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock?.type === type) {
        lastBlock.lines.push(line);
      } else {
        blocks.push({ type, lines: [line] });
      }
    });

    return (
      <div className="space-y-3">
        {blocks.map((block, blockIndex) =>
          block.type === "list" ? (
            <ul
              key={blockIndex}
              className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-base leading-relaxed text-slate-700 sm:p-6"
            >
              {block.lines.map((line, lineIndex) => (
                <li key={lineIndex} className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span>
                    {renderInlineMarkdown(
                      line.replace(/^\s*[-*]\s+/, ""),
                      `${index}-${blockIndex}-${lineIndex}`
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p
              key={blockIndex}
              className="whitespace-pre-line text-base leading-relaxed text-slate-700 sm:text-lg"
            >
              {block.lines.map((line, lineIndex) => (
                <span key={lineIndex}>
                  {renderInlineMarkdown(line, `${index}-${blockIndex}-${lineIndex}`)}
                  {lineIndex < block.lines.length - 1 && <br />}
                </span>
              ))}
            </p>
          )
        )}
      </div>
    );
  }

  return (
    <p className="whitespace-pre-line text-base leading-relaxed text-slate-700 sm:text-lg">
      {renderInlineMarkdown(paragraph, index)}
    </p>
  );
}

