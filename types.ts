export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  image?: string; // Base64 string for generated images
  correction?: string; // Feedback from teacher
  timestamp: number;
}

export enum ExamState {
  IDLE = 'IDLE',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  EXAM_IN_PROGRESS = 'EXAM_IN_PROGRESS',
  GRADING = 'GRADING',
  RESULTS = 'RESULTS'
}

export interface MaturaTopic {
  id: string;
  name: string;
  prompt: string;
}

export interface ExamResult {
  score: number; // 1 to 5
  feedback: string;
  tips: string[];
}