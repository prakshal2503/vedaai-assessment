export interface BBox { page: number; x: number; y: number; width: number; height: number; }
export interface Question { id: string; number: string; text: string; page: number; bbox: BBox; }
export interface AnswerBlock { id: string; questionNumberGuess: string | null; text: string; bbox: BBox[]; }
export interface Grade { correct: boolean | "partial"; score: number; feedback: string; }
export interface MappedItem {
  id: string;
  question: Question | null;
  answer: AnswerBlock | null;
  status: "mapped" | "unanswered" | "unmatched";
  grade?: Grade;
}