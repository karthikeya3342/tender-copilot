import { LiteParse } from "@llamaindex/liteparse";
import { PDFParse } from "pdf-parse";

/**
 * Extracts structured Markdown/text from a base64-encoded PDF buffer using
 * LlamaIndex LiteParse + OCRia-nano-1 (CPU-native ONNX OCR & TableNet),
 * falling back to pdf-parse if native weights are unavailable.
 */
export async function extractPdfText(fileBase64: string): Promise<string> {
  const buffer = Buffer.from(fileBase64, "base64");

  try {
    const liteParser = new LiteParse({
      ocrEnabled: true,
      ocrBackend: "ocria-nano",
      outputFormat: "markdown",
    });
    const result = await liteParser.parse(buffer);
    const text = (result.text || "").trim();
    if (text.length > 0) return text;
  } catch (err) {
    console.warn("[pdfText] LiteParse (OCRia-nano-1) failed, falling back to pdf-parse:", err);
  }

  const parser = new PDFParse({ data: buffer });
  try {
    const data = await parser.getText();
    return (data.text || "").trim();
  } finally {
    await parser.destroy();
  }
}
