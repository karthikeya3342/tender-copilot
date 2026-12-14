import { NextRequest, NextResponse } from "next/server";
import { analyzeTenderPdf } from "@/app/actions/analyzePdf";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      fileBase64?: string;
      mimeType?: string;
    };

    if (!body.fileBase64) {
      return NextResponse.json(
        { tender: null, error: "Missing fileBase64" },
        { status: 400 }
      );
    }

    const result = await analyzeTenderPdf(
      body.fileBase64,
      body.mimeType || "application/pdf"
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/analyze-pdf] error:", err);
    return NextResponse.json(
      { tender: null, error: err instanceof Error ? err.message : "Failed to analyze PDF" },
      { status: 500 }
    );
  }
}
