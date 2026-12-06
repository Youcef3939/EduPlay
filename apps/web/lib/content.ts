import fs from "fs";
import path from "path";
export { SUBJECTS } from "@/lib/subjects";
export type { SubjectItem } from "@/lib/subjects";

/**
 * Resolves the monorepo root by walking up from process.cwd()
 * until finding README.md and courses/ folder.
 */
export function getMonorepoRoot(): string {
  let currentDir = process.cwd();
  while (true) {
    const hasReadme = fs.existsSync(path.join(currentDir, "README.md"));
    const hasCourses = fs.existsSync(path.join(currentDir, "courses"));
    if (hasReadme && hasCourses) {
      return currentDir;
    }
    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      // Reached filesystem root, fallback to process.cwd()
      return process.cwd();
    }
    currentDir = parentDir;
  }
}

export interface CourseData {
  subjectId: string;
  heading: string;
  paragraphs: string[];
  summaryPoints: string[];
  image: {
    url: string;
    caption: string;
  } | null;
  video: {
    url: string | null;
    isAvailable: boolean;
  };
}

/**
 * Maps image filename base to a clean human-readable caption
 */
function getCaptionFromFileName(fileName: string): string {
  const base = path.basename(fileName, path.extname(fileName));
  const captionMap: Record<string, string> = {
    graphes_orientes: "Graphes orientés",
    study_skills: "Study Skills Overview",
    domaine_multimedia: "Domaines du Multimédia",
    types_de_medias: "Types de Médias",
  };
  if (captionMap[base]) return captionMap[base];
  return base
    .replace(/[_-]/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

/**
 * Loads course text, image, and video info from the monorepo root folders
 */
export function getCourseData(subjectId: string): CourseData | null {
  const root = getMonorepoRoot();
  const coursesDir = path.join(root, "courses", subjectId);
  if (!fs.existsSync(coursesDir)) {
    return null;
  }

  // Find course text file (.txt)
  const courseFiles = fs.readdirSync(coursesDir).filter((f) => f.endsWith(".txt"));
  if (courseFiles.length === 0) return null;

  const courseFilePath = path.join(coursesDir, courseFiles[0]);
  const rawContent = fs.readFileSync(courseFilePath, "utf-8");

  // Split lines into heading (first line) and paragraphs (split on blank lines)
  const lines = rawContent.split(/\r?\n/);
  const rawFirstLine = lines[0] || "Cours";
  // Remove markdown '#' prefix if present for clean title
  const heading = rawFirstLine.replace(/^#+\s*/, "").trim();

  // Remaining content starts after line 1
  const remainingText = lines.slice(1).join("\n").trim();
  // Split on blank lines
  const allParagraphs = remainingText
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const summaryHeadingIndex = allParagraphs.findIndex((paragraph) =>
    /^#{1,6}\s*(?:\d+[.)]?\s*)?(?:résumé|summary|synthèse|à retenir)(?:\s|$)/i.test(paragraph)
  );
  const summaryParagraphs: string[] = [];

  if (summaryHeadingIndex >= 0) {
    for (let index = summaryHeadingIndex + 1; index < allParagraphs.length; index += 1) {
      const paragraph = allParagraphs[index];
      if (/^#{1,6}\s/.test(paragraph)) break;
      summaryParagraphs.push(paragraph);
    }
  }

  let summaryPoints = summaryParagraphs
    .flatMap((paragraph) => paragraph.split(/\r?\n/))
    .map((line) => line.replace(/^\s*[-*•]\s*/, "").replace(/\*\*/g, "").trim())
    .filter(Boolean);

  if (summaryPoints.length === 0) {
    let currentSection = "";
    const sectionSummaries: string[] = [];

    for (const paragraph of allParagraphs) {
      const headingMatch = paragraph.match(/^#{1,2}\s+(.+)$/);
      if (headingMatch) {
        currentSection = headingMatch[1].replace(/^\d+[.)]?\s*/, "").trim();
        continue;
      }

      if (!currentSection || /^#{1,6}\s/.test(paragraph)) continue;
      const firstSentence = paragraph
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/^\s*[-*]\s+/gm, "")
        .replace(/\s+/g, " ")
        .match(/[^.!?]+[.!?]?/)?.[0]
        .trim();
      if (firstSentence) {
        sectionSummaries.push(`${currentSection} — ${firstSentence}`);
        currentSection = "";
      }
    }

    summaryPoints = sectionSummaries.slice(0, 6);
  }
  const summaryParagraphIndexes = new Set<number>();
  if (summaryHeadingIndex >= 0) {
    summaryParagraphIndexes.add(summaryHeadingIndex);
    for (let index = summaryHeadingIndex + 1; index < allParagraphs.length; index += 1) {
      if (/^#{1,6}\s/.test(allParagraphs[index])) break;
      summaryParagraphIndexes.add(index);
    }
  }
  const paragraphs = allParagraphs.filter((_, index) => !summaryParagraphIndexes.has(index));

  // Check for image
  let imageInfo: CourseData["image"] = null;
  const imagesDir = path.join(root, "media", subjectId, "images");
  if (fs.existsSync(imagesDir)) {
    const images = fs
      .readdirSync(imagesDir)
      .filter((f) => /\.(png|jpe?g|svg|webp)$/i.test(f));
    if (images.length > 0) {
      const imgFile = images[0];
      imageInfo = {
        url: `/media/${subjectId}/images/${imgFile}`,
        caption: getCaptionFromFileName(imgFile),
      };
    }
  }

  // Check for video link
  let videoInfo: CourseData["video"] = { url: null, isAvailable: false };
  const mediaDir = path.join(root, "media", subjectId);
  if (fs.existsSync(mediaDir)) {
    const videoFiles = fs
      .readdirSync(mediaDir)
      .filter((f) => f.includes("video_link") && f.endsWith(".txt"));
    if (videoFiles.length > 0) {
      const videoPath = path.join(mediaDir, videoFiles[0]);
      const linkContent = fs.readFileSync(videoPath, "utf-8").trim();
      if (linkContent && linkContent.startsWith("http")) {
        videoInfo = {
          url: linkContent,
          isAvailable: true,
        };
      }
    }
  }

  return {
    subjectId,
    heading,
    paragraphs,
    summaryPoints,
    image: imageInfo,
    video: videoInfo,
  };
}

export interface NormalizedQuestion {
  question: string;
  options: string[];
  answerIndex: number;
}

export interface NormalizedQuiz {
  subject: string;
  topic: string;
  questions: NormalizedQuestion[];
}

/**
 * Adapter function that takes raw JSON quiz data and normalizes it into:
 * { question: string, options: string[], answerIndex: number }[]
 */
export function normalizeQuizData(raw: any): NormalizedQuiz {
  const rawQuestions = Array.isArray(raw?.questions) ? raw.questions : [];
  const questions: NormalizedQuestion[] = rawQuestions.map((item: any) => {
    const questionText = String(item?.question || item?.title || "");
    const options: string[] = Array.isArray(item?.options)
      ? item.options.map((opt: any) => String(opt).trim())
      : [];
    // answer can be 0-based index or string match
    let answerIndex = 0;
    if (typeof item?.answer === "number") {
      answerIndex = item.answer;
    } else if (typeof item?.answerIndex === "number") {
      answerIndex = item.answerIndex;
    } else if (typeof item?.correctIndex === "number") {
      answerIndex = item.correctIndex;
    } else if (typeof item?.answer === "string") {
      const foundIdx = options.findIndex(
        (o: string) => o.toLowerCase() === String(item.answer).toLowerCase()
      );
      if (foundIdx >= 0) answerIndex = foundIdx;
    }

    return {
      question: questionText,
      options,
      answerIndex,
    };
  });

  return {
    subject: raw?.subject || "Math",
    topic: raw?.topic || raw?.title || "Quiz",
    questions,
  };
}

/**
 * Loads quiz data for a subject and returns normalized quiz
 */
export function getQuizData(subjectId: string): NormalizedQuiz | null {
  const root = getMonorepoRoot();
  const quizDir = path.join(root, "quizzes", subjectId);
  if (!fs.existsSync(quizDir)) return null;

  const quizFiles = fs.readdirSync(quizDir).filter((f) => f.endsWith(".json"));
  if (quizFiles.length === 0) return null;

  const quizFilePath = path.join(quizDir, quizFiles[0]);
  const rawJson = JSON.parse(fs.readFileSync(quizFilePath, "utf-8"));
  return normalizeQuizData(rawJson);
}
