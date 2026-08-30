import type { MappedItem } from "../lib/types";
import { ChevronDown } from "lucide-react";

function scoreChip(item: MappedItem) {
  if (item.status === "unanswered") return <span className="text-xs text-gray-400 px-2 py-1">Not answered</span>;
  if (item.status === "unmatched") return <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">Unmatched</span>;
  if (!item.grade) return <span className="text-xs text-gray-300 px-2 py-1">Grading...</span>;
  const pct = item.grade.score / 10;
  const color = pct >= 0.8 ? "text-green-600 bg-green-50" : pct > 0 ? "text-orange-500 bg-orange-50" : "text-red-500 bg-red-50";
  return <span className={`text-xs font-medium px-2 py-1 rounded-md ${color}`}>{item.grade.score}/10</span>;
}

export default function QuestionList({
  items, activeId, onSelect, forceExpandAll,
}: { items: MappedItem[]; activeId: string | null; onSelect: (id: string) => void; forceExpandAll: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const isActive = item.id === activeId || forceExpandAll;
        const label = item.question?.number ?? "?";
        const text = item.question?.text ?? item.answer?.text ?? "(No matching question)";
        return (
          <div
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`rounded-xl border p-4 cursor-pointer transition-colors ${isActive && item.id === activeId ? "border-orange-400 bg-orange-50/40" : "border-gray-200 bg-white"}`}
          >
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 rounded-full bg-black text-white text-xs flex items-center justify-center shrink-0">{label}</div>
              <p className="flex-1 text-sm line-clamp-2">{text}</p>
              {scoreChip(item)}
              <ChevronDown size={16} className={`transition-transform ${isActive ? "rotate-180" : ""}`} />
            </div>
            {isActive && item.grade && (
              <div className="mt-3 bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                <p className="font-semibold text-gray-800 mb-1">AI Feedback</p>
                {item.grade.feedback}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}