import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

const VISION_MODEL = "qwen/qwen3.6-27b";

function toImageMessage(b64List: string[]) {
  return b64List.map((b64) => ({
    type: "image_url" as const,
    image_url: { url: `data:image/jpeg;base64,${b64}` },
  }));
}

function cleanJson(raw: string) {
  let cleaned = raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  cleaned = cleaned.replace(/```json|```/g, "").trim();
  const start = cleaned.search(/[[{]/);
  const end = Math.max(cleaned.lastIndexOf("]"), cleaned.lastIndexOf("}"));
  return start !== -1 && end !== -1 ? cleaned.slice(start, end + 1) : cleaned;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithRetry(params: any, retries = 4): Promise<any> {
  try {
    return await groq.chat.completions.create(params);
  } catch (err: any) {
    const msg = err?.message || "";
    const match = msg.match(/try again in ([\d.]+)s/i);
    if (match && retries > 0) {
      const waitMs = Math.ceil(parseFloat(match[1]) * 1000) + 800;
      console.warn(`Rate limited, waiting ${waitMs}ms before retry... (${retries} retries left)`);
      await sleep(waitMs);
      return callWithRetry(params, retries - 1);
    }
    throw err;
  }
}

export async function extractQuestions(pageImages: string[]) {
  const allQuestions: any[] = [];
  for (let i = 0; i < pageImages.length; i++) {
    const prompt = `
Page ${i + 1} of a scanned question paper. Extract every question on THIS page, in printed order.
- Preserve original numbering exactly (e.g. "1", "2(a)", "11 (b)").
- Each labelled sub-part is a SEPARATE entry.
- Bounding box normalized 0-1000 (x,y = top-left, width, height). Approximate is fine.
No explanation. Output JSON only, nothing else:
[{"number": "1", "text": "...", "bbox": {"x":0,"y":0,"width":0,"height":0}}]
`;
    const res = await callWithRetry({
      model: VISION_MODEL,
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...toImageMessage([pageImages[i]])] }],
      temperature: 0.7,
      max_completion_tokens: 2500,
     reasoning_effort: "none",
    });
    const raw = res.choices[0].message.content ?? "[]";
    try {
      const parsed = JSON.parse(cleanJson(raw));
      parsed.forEach((q: any) => allQuestions.push({ ...q, page: i + 1 }));
    } catch {
      console.error("Bad JSON on question-paper page", i + 1, raw.slice(0, 200));
    }
    if (i < pageImages.length - 1) await sleep(3000);
  }
  return allQuestions;
}

export async function extractAnswers(pageImages: string[]) {
  const allAnswers: any[] = [];
  for (let i = 0; i < pageImages.length; i++) {
    const prompt = `
Page ${i + 1} of a scanned handwritten answer sheet. Identify distinct answer blocks on THIS page.
- If a question number/label is visibly written near it, extract as questionNumberGuess (e.g. "11(b)"). Else null.
- Transcribe handwriting as best you can.
- bbox normalized 0-1000 (x,y = top-left, width, height). Pad slightly.
No explanation. Output JSON only, nothing else:
[{"questionNumberGuess":"11(b)","text":"...","bbox":{"x":0,"y":0,"width":0,"height":0}}]
`;
    const res = await callWithRetry({
      model: VISION_MODEL,
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...toImageMessage([pageImages[i]])] }],
      temperature: 0.7,
      max_completion_tokens: 2500,
      reasoning_effort: "none",
    });
    const raw = res.choices[0].message.content ?? "[]";
    try {
      const parsed = JSON.parse(cleanJson(raw));
      parsed.forEach((a: any) => allAnswers.push({ ...a, bbox: [{ ...a.bbox, page: i + 1 }] }));
    } catch {
      console.error("Bad JSON on answer-sheet page", i + 1, raw.slice(0, 200));
    }
    if (i < pageImages.length - 1) await sleep(3000);
  }
  return allAnswers;
}

export async function gradeAnswer(questionText: string, answerText: string) {
  const prompt = `
Question: "${questionText}"
Student's answer: "${answerText}"
Evaluate briefly and fairly. Output JSON only:
{"correct": true, "score": 8, "feedback": "1-2 sentence feedback"}
(correct: true | false | "partial", score: 0-10)
`;
  const res = await callWithRetry({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  });
  const raw = res.choices[0].message.content ?? "{}";
  try {
    return JSON.parse(cleanJson(raw));
  } catch {
    throw new Error("Bad JSON from grading: " + raw.slice(0, 300));
  }
}