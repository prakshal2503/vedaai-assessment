import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export interface PageImage { base64: string; dataUrl: string }

export async function fileToPageImages(file: File): Promise<PageImage[]> {
  if (file.type === "application/pdf") return pdfToImages(file);
  return [await imageFileToPageImage(file)];
}

async function pdfToImages(file: File): Promise<PageImage[]> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const pages: PageImage[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 0.85 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
    const dataUrl = canvas.toDataURL("image/jpeg", 0.55);
    pages.push({ base64: dataUrl.split(",")[1], dataUrl });
  }
  return pages;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function imageFileToPageImage(file: File): Promise<PageImage> {
  const rawDataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const img = await loadImage(rawDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext("2d")!.drawImage(img, 0, 0);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
  return { base64: dataUrl.split(",")[1], dataUrl };
}