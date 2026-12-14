import { LiteParse } from "@llamaindex/liteparse";
import { PDFParse } from "pdf-parse";
import { logger } from "./logger.js";
export async function extractPdfText(fileBase64) {
    const buffer = Buffer.from(fileBase64, "base64");
    try {
        const liteParser = new LiteParse({
            ocrEnabled: true,
            ocrBackend: "ocria-nano",
            outputFormat: "markdown",
        });
        const result = await liteParser.parse(buffer);
        const text = (result.text || "").trim();
        if (text.length > 0)
            return text;
    }
    catch (err) {
        logger.warn("LiteParse failed, falling back to pdf-parse", {
            reason: err instanceof Error ? err.message : "unknown",
        });
    }
    const parser = new PDFParse({ data: buffer });
    try {
        const data = await parser.getText();
        return (data.text || "").trim();
    }
    finally {
        await parser.destroy();
    }
}
//# sourceMappingURL=pdfText.js.map