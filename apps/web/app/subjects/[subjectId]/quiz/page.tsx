import { notFound } from "next/navigation";
import QuizRunner from "@/components/QuizRunner";
import { getQuizData } from "@/lib/content";
import { SUBJECTS } from "@/lib/subjects";

interface SubjectQuizPageProps {
  params: {
    subjectId: string;
  };
}

export function generateStaticParams() {
  return SUBJECTS.filter((subject) => subject.active && subject.id !== "math").map(
    (subject) => ({ subjectId: subject.id })
  );
}

export default function SubjectQuizPage({ params }: SubjectQuizPageProps) {
  const subject = SUBJECTS.find(
    (item) => item.id === params.subjectId && item.active
  );
  if (!subject) notFound();

  const quiz = getQuizData(subject.id);
  if (!quiz || quiz.questions.length === 0) notFound();

  return <QuizRunner quiz={quiz} />;
}
