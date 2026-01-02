export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  content: string; // Markdown-like text
  realWorldApplication: {
    title: string;
    description: string;
    icon: string; // lucide icon name
  };
  formulas: { label: string; latex: string }[];
  quiz: QuizQuestion;
  visualType: 'plot2d' | 'plot3d' | 'volume' | 'sequence' | 'surface' | 'taylor';
}

export interface Module {
  id: string;
  title: string;
  description: string;
  topics: Topic[];
  color: string;
}

export interface UserProgress {
  completedTopics: string[]; // array of topic IDs
  quizScores: Record<string, boolean>; // topicId -> passed
}