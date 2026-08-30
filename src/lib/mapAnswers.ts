import type { MappedItem, Question, AnswerBlock } from "./types";

function normalize(n: string) {
  return n.toLowerCase().replace(/\s+/g, "").replace(/[().]/g, "");
}

export function mapAnswers(questions: Question[], answers: AnswerBlock[]): MappedItem[] {
  const usedAnswers = new Set<number>();
  const items: MappedItem[] = [];

  for (const q of questions) {
    const idx = answers.findIndex(
      (a, i) => !usedAnswers.has(i) && a.questionNumberGuess && normalize(a.questionNumberGuess) === normalize(q.number)
    );
    if (idx !== -1) {
      usedAnswers.add(idx);
      items.push({ id: q.id, question: q, answer: answers[idx], status: "mapped" });
    } else {
      items.push({ id: q.id, question: q, answer: null, status: "unanswered" });
    }
  }

  answers.forEach((a, i) => {
    if (!usedAnswers.has(i)) {
      items.push({ id: a.id, question: null, answer: a, status: "unmatched" });
    }
  });

  return items;
}