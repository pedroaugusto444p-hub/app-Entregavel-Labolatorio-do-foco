export interface Step {
  stepNum: number;
  title: string;
  instruction: string;
}

export interface CustomProject {
  projectName: string;
  analogVibe: string;
  difficulty: "Fácil" | "Médio" | "Avançado" | string;
  materialsUsed: string[];
  focusBlueprint: {
    objective: string;
    achievementScore: string;
    dopamineReset: string;
  };
  steps: Step[];
}

export interface Lesson {
  id: string;
  num: number;
  title: string;
  duration: string;
  action: string;
  materials: string[];
  cognitiveGoal: string; // O que ativará na mente da criança
  completed?: boolean;
}

export interface Module {
  id: string;
  num: number;
  name: string;
  objective: string;
  lessonsCount: number;
  lessons: Lesson[];
  reward: string;
  blockCondition: string;
  isUnlocked: boolean;
}

export interface Milestone {
  day: number;
  title: string;
  emotionalCheckpoint: string;
  ahaMoment: string;
  status: "pending" | "current" | "reached";
}

export interface SuccessMetric {
  name: string;
  value: number;
  target: number;
  unit: string;
  description: string;
}

export interface Trophy {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAt: string | null;
}
