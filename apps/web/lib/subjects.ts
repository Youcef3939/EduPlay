export interface SubjectItem {
  id: string;
  name: string;
  description: string;
  active: boolean;
  badge?: string;
  icon: string;
  chapterTitle?: string;
  topics?: string[];
  estimatedTime?: string;
}

export const SUBJECTS: SubjectItem[] = [
  {
    id: "math",
    name: "Math",
    description: "Théorie des graphes : découvrez les graphes orientés, non orientés et leurs applications.",
    active: true,
    icon: "Calculator",
    chapterTitle: "Chapitre 1 : Graphes orientés et non orientés",
    topics: ["Sommets & Arêtes", "Degrés entrant / sortant", "Matrice d'adjacence", "Applications"],
    estimatedTime: "~15 min",
  },
  {
    id: "english",
    name: "English",
    description: "Build better study habits with practical strategies for planning, reading, and exam preparation.",
    active: true,
    icon: "BookOpen",
    chapterTitle: "Study Skills – Complete Course",
    topics: ["SMART Goals", "Time Management", "Active Reading"],
    estimatedTime: "~20 min",
  },
  {
    id: "informatique",
    name: "Informatique",
    description: "Fondements de l'informatique, systèmes et algorithmique de base.",
    active: true,
    icon: "Code",
    chapterTitle: "Introduction à l'informatique – Cours complet",
    topics: ["Architecture & Matériel", "Systèmes & Fichiers", "Algorithmique"],
    estimatedTime: "~20 min",
  },
  {
    id: "multimedia",
    name: "Multimedia",
    description: "Traitement de l'image, vidéo numérique et conception interactive.",
    active: true,
    icon: "Film",
    chapterTitle: "Chapitre 1 : Introduction aux systèmes multimédias",
    topics: ["Image vectorielle / matricielle", "Compression", "Numérisation"],
    estimatedTime: "~20 min",
  },
];
