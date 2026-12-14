import { logger } from "./logger.js";

function ensurePdfJsGlobals(): void {
  const g = globalThis as Record<string, unknown>;
  if (typeof g.DOMMatrix === "undefined") {
    g.DOMMatrix = class DOMMatrix {
      a = 1;
      b = 0;
      c = 0;
      d = 1;
      e = 0;
      f = 0;
    };
  }
}

export async function extractPdfText(fileBase64: string): Promise<string> {
  const buffer = Buffer.from(fileBase64, "base64");

  try {
    const { LiteParse } = await import("@llamaindex/liteparse");
    const liteParser = new LiteParse({
      ocrEnabled: true,
      ocrBackend: "ocria-nano",
      outputFormat: "markdown",
    });
    const result = await liteParser.parse(buffer);
    const text = (result.text || "").trim();
    if (text.length > 0) return text;
  } catch (err) {
    logger.warn("LiteParse failed or unavailable, falling back to pdf-parse", {
      reason: err instanceof Error ? err.message : "unknown",
    });
  }

  ensurePdfJsGlobals();
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const data = await parser.getText();
    return (data.text || "").trim();
  } finally {
    await parser.destroy();
  }
}
