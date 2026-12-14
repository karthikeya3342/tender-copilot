import { NextRequest, NextResponse } from "next/server";
import { checkDocumentCompliance } from "@/app/actions/compliance";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      fileBase64?: string;
      mimeType?: string;
      mandatoryDocs?: string[];
    };

    if (!body.fileBase64 || !Array.isArray(body.mandatoryDocs)) {
      return NextResponse.json(
        { pass: false, found: [], missing: body.mandatoryDocs ?? [] },
        { status: 400 }
      );
    }

    const result = await checkDocumentCompliance(
      body.fileBase64,
      body.mimeType || "application/pdf",
      body.mandatoryDocs
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/compliance] error:", err);
    return NextResponse.json(
      { pass: false, found: [], missing: [] },
      { status: 500 }
    );
  }
}
