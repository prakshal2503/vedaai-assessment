import { useEffect, useRef } from "react";
import type { MappedItem } from "../lib/types";
import { Check, X, HelpCircle } from "lucide-react";

function statusStyle(status: MappedItem["status"], grade?: MappedItem["grade"]) {
  if (status === "unmatched") return { border: "border-gray-300", bg: "bg-gray-200/30", badge: "bg-gray-400", Icon: HelpCircle };
  if (grade?.correct === true) return { border: "border-green-400", bg: "bg-green-300/20", badge: "bg-green-500", Icon: Check };
  if (grade?.correct === "partial") return { border: "border-orange-300", bg: "bg-orange-200/20", badge: "bg-orange-400", Icon: Check };
  if (grade?.correct === false) return { border: "border-red-400", bg: "bg-red-300/20", badge: "bg-red-500", Icon: X };
  return { border: "border-blue-300", bg: "bg-blue-200/20", badge: "bg-blue-400", Icon: Check };
}

export default function AnswerSheetViewer({
  pageImages, items, activeId,
}: { pageImages: string[]; items: MappedItem[]; activeId: string | null }) {
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeId]);

  if (!pageImages.length) return <p className="text-sm text-gray-400 p-6">No answer sheet pages to show.</p>;

  return (
    <div className="flex flex-col gap-4 items-center">
      {pageImages.map((src, pageIdx) => {
        const pageNum = pageIdx + 1;
        return (
          <div key={pageIdx} className="relative">
            <img src={src} alt={`Answer sheet page ${pageNum}`} className="w-full rounded-lg shadow-sm" />
            {items.filter((it) => it.answer).flatMap((it) =>
              (it.answer!.bbox || []).filter((b) => b.page === pageNum).map((b, i) => {
                const style = statusStyle(it.status, it.grade);
                const isActive = it.id === activeId;
                return (
                  <div key={`${it.id}_${i}`} ref={isActive ? activeRef : undefined}>
                    <div
                      className={`absolute border-2 rounded-md transition-all ${style.border} ${style.bg} ${isActive ? "ring-4 ring-orange-300/50" : ""}`}
                      style={{ left: `${(b.x / 1000) * 100}%`, top: `${(b.y / 1000) * 100}%`, width: `${(b.width / 1000) * 100}%`, height: `${(b.height / 1000) * 100}%` }}
                    />
                    <div
                      className={`absolute h-5 w-5 rounded-full ${style.badge} text-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 shadow`}
                      style={{ left: `${(b.x / 1000) * 100}%`, top: `${(b.y / 1000) * 100}%` }}
                    >
                      <style.Icon size={12} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        );
      })}
    </div>
  );
}