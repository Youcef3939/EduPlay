import { getQuizData, SUBJECTS } from "@/lib/content";
import LandingClientView from "@/components/LandingClientView";
import type { NormalizedQuestion } from "@/lib/content";

export default function HomePage() {
  const fallbackQuestion: NormalizedQuestion = {
    question: "Un graphe est composé de quels éléments ?",
    options: [
      "Des sommets et des arêtes",
      "Des nombres et des lettres",
      "Des lignes et des couleurs",
      "Des matrices uniquement",
    ],
    answerIndex: 0,
  };
  const quizQuestions = SUBJECTS.filter((subject) => subject.active).flatMap(
    (subject) => {
      const question = getQuizData(subject.id)?.questions[0];
      return question
        ? [{ subjectId: subject.id, subjectName: subject.name, question }]
        : [];
    }
  );

  if (quizQuestions.length === 0) {
    quizQuestions.push({
      subjectId: "math",
      subjectName: "Math",
      question: fallbackQuestion,
    });
  }

  return (
    <LandingClientView
      quizQuestions={quizQuestions}
      subjects={SUBJECTS}
    />
  );
}
