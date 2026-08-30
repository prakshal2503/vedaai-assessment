import { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import UploadZone from "./components/UploadZone";
import ProcessingScreen from "./components/ProcessingScreen";
import QuestionList from "./components/QuestionList";
import AnswerSheetViewer from "./components/AnswerSheetViewer";
import PanelToggle from "./components/PanelToggle";
import { fileToPageImages } from "./lib/pdfToImages";
import { extractQuestions, extractAnswers, gradeAnswer } from "./lib/groq";
import { mapAnswers } from "./lib/mapAnswers";
import type { MappedItem, Question, AnswerBlock } from "./lib/types";

type Step = "upload" | "processing" | "review";

function mergeMultiPageAnswers(raw: AnswerBlock[]): AnswerBlock[] {
  const merged: AnswerBlock[] = [];
  for (const a of raw) {
    const existing = merged.find(
      (m) => m.questionNumberGuess && a.questionNumberGuess && m.questionNumberGuess === a.questionNumberGuess
    );
    if (existing) {
      existing.text += " " + a.text;
      existing.bbox.push(...a.bbox);
    } else {
      merged.push({ ...a });
    }
  }
  return merged;
}

export default function App() {
  const [step, setStep] = useState<Step>("upload");
  const [questionFile, setQuestionFile] = useState<File | null>(null);
  const [answerFile, setAnswerFile] = useState<File | null>(null);
  const [stepLabel, setStepLabel] = useState("");
  const [items, setItems] = useState<MappedItem[]>([]);
  const [answerPageImages, setAnswerPageImages] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"Questions" | "Answer Sheet">("Questions");
  const [rightTab, setRightTab] = useState<"Marks" | "Suggestions">("Marks");
  const [error, setError] = useState<string | null>(null);

  async function handleExtract() {
    if (!questionFile || !answerFile) return;
    setStep("processing");
    setError(null);
    try {
      setStepLabel("Reading question paper...");
      const qPages = await fileToPageImages(questionFile);
      const qRaw = await extractQuestions(qPages.map((p) => p.base64));
      const questions: Question[] = qRaw.map((q: any, i: number) => ({
        id: `q_${i}_${(q.number ?? String(i)).replace(/\s+/g, "")}`,
        number: q.number ?? `${i + 1}`,
        text: q.text ?? "",
        page: q.page ?? 1,
        bbox: q.bbox
          ? { ...q.bbox, page: q.page ?? 1 }
          : { page: q.page ?? 1, x: 0, y: 0, width: 1000, height: 100 },
      }));

      setStepLabel("Reading answer sheet...");
      const aPages = await fileToPageImages(answerFile);
      setAnswerPageImages(aPages.map((p) => p.dataUrl));
      const aRaw = await extractAnswers(aPages.map((p) => p.base64));
      const rawAnswers: AnswerBlock[] = aRaw.map((a: any, i: number) => ({
        id: `a_${i}`,
        questionNumberGuess: a.questionNumberGuess ?? null,
        text: a.text ?? "",
        bbox: Array.isArray(a.bbox) ? a.bbox : [a.bbox].filter(Boolean),
      }));
      const answers = mergeMultiPageAnswers(rawAnswers);

      setStepLabel("Mapping answers to questions...");
      const mapped = mapAnswers(questions, answers);
      setItems(mapped);
      setActiveId(mapped.find((m) => m.question)?.id ?? null);
      setStep("review");
      gradeAll(mapped);
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "Something went wrong during extraction. Please try again.");
      setStep("upload");
    }
  }

  async function gradeAll(mapped: MappedItem[]) {
    for (const item of mapped) {
      if (item.status !== "mapped" || !item.question || !item.answer) continue;
      try {
        const grade = await gradeAnswer(item.question.text, item.answer.text);
        setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, grade } : it)));
      } catch (e) {
        console.error("grading failed for", item.id, e);
      }
    }
  }

  if (step === "upload") {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar title="Assess" />
          <main className="flex-1 bg-gradient-to-b from-gray-50 to-white flex flex-col items-center justify-center px-4">
            <div className="max-w-2xl w-full text-center">
              <h1 className="text-2xl font-semibold mb-2">
                Upload <span className="text-orange-500">Question Paper &amp; Answer Sheet</span>
              </h1>
              <p className="text-sm text-gray-400 mb-8">Upload both files to get started</p>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <UploadZone label="Question Paper" file={questionFile} onChange={setQuestionFile} />
                <UploadZone label="Answer Sheet" file={answerFile} onChange={setAnswerFile} />
              </div>
              {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
              <button
                disabled={!questionFile || !answerFile}
                onClick={handleExtract}
                className="px-6 py-3 rounded-full bg-black text-white text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors"
              >
                Extract →
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (step === "processing") {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar title="Assess" />
          <ProcessingScreen stepLabel={stepLabel} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar title="Review" />
        <div className="md:hidden sticky top-0 z-10 bg-white border-b p-3 flex justify-center">
          <PanelToggle options={["Questions", "Answer Sheet"]} active={mobileTab} onChange={(v) => setMobileTab(v as any)} dark />
        </div>
        <div className="grid md:grid-cols-[380px_1fr] gap-4 p-4 max-w-7xl mx-auto w-full flex-1">
          <div className={`${mobileTab === "Questions" ? "block" : "hidden"} md:block overflow-y-auto max-h-[80vh]`}>
            <div className="flex items-center justify-between mb-3 px-1">
              <p className="text-xs text-gray-400">{items.length} questions found</p>
            </div>
            <QuestionList items={items} activeId={activeId} onSelect={setActiveId} forceExpandAll={rightTab === "Suggestions"} />
          </div>
          <div className={`${mobileTab === "Answer Sheet" ? "block" : "hidden"} md:block`}>
            <div className="bg-black rounded-t-xl px-4 py-2.5 flex items-center justify-between">
              <span className="text-white text-sm font-medium">Answer Sheet</span>
              <PanelToggle options={["Marks", "Suggestions"]} active={rightTab} onChange={(v) => setRightTab(v as any)} dark />
            </div>
            <div className="bg-white rounded-b-xl p-4 border border-gray-100 max-h-[75vh] overflow-y-auto">
              <AnswerSheetViewer pageImages={answerPageImages} items={items} activeId={activeId} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}