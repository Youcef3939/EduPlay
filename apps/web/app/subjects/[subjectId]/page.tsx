import { notFound } from "next/navigation";
import CourseViewer from "@/components/CourseViewer";
import { getCourseData } from "@/lib/content";
import { SUBJECTS } from "@/lib/subjects";

interface SubjectPageProps {
  params: {
    subjectId: string;
  };
}

export function generateStaticParams() {
  return SUBJECTS.filter((subject) => subject.active && subject.id !== "math").map(
    (subject) => ({ subjectId: subject.id })
  );
}

export default function SubjectPage({ params }: SubjectPageProps) {
  const subject = SUBJECTS.find(
    (item) => item.id === params.subjectId && item.active
  );
  if (!subject) notFound();

  const course = getCourseData(subject.id);
  if (!course) notFound();

  return <CourseViewer course={course} />;
}
