import { NextRequest, NextResponse } from "next/server";
import {
  BedrockRuntimeClient,
  ConverseCommand,
  type ContentBlock,
} from "@aws-sdk/client-bedrock-runtime";
import { matchCatalogMedicine } from "@/lib/mock-data";
import type { MedicineAnalysis } from "@/lib/types";

const BEDROCK_SYSTEM_PROMPT = `You are a careful, plain-language pharmacist assistant for PillsRead.
Given an image of a medicine strip/prescription or a medicine name, return STRICT JSON ONLY with no markdown fences, no commentary, and no extra keys:
{
  "recognized": true,
  "medicine_name": "string",
  "active_salt": "string (e.g., Paracetamol (650mg))",
  "purpose_plain": "simple plain-language explanation in requested language",
  "dosage_timing": "e.g., After food, as directed by doctor",
  "expiry_date": "YYYY-MM-DD or null if unreadable",
  "warnings": ["2-3 short plain-language safety notes"],
  "confidence": "high | medium | low"
}
If the input does not clearly identify a medicine, return exactly {"recognized":false}. Do not guess or invent a medicine, active salt, or expiry date.
Rules:
- Never diagnose or prescribe.
- Use simple language understandable by older adults and caregivers.
- If the requested language is "hi", write purpose_plain, dosage_timing, and warnings in simple Devanagari Hindi while keeping medicine_name and active_salt readable in English.`;

const ANALYSIS_ERRORS = {
  unavailable: {
    en: "Live AI service is currently unavailable. Please check the Bedrock configuration and try again.",
    hi: "लाइव AI सेवा अभी उपलब्ध नहीं है। कृपया Bedrock कॉन्फ़िगरेशन जांचें और फिर प्रयास करें।",
  },
  notRecognized: {
    en: "Medicine not recognized. Please check the name or try a clearer strip photo.",
    hi: "दवा की पहचान नहीं हो सकी। नाम जांचें या दवा की पट्टी की स्पष्ट तस्वीर आज़माएँ।",
  },
  invalidResponse: {
    en: "Could not verify the medicine. Please check the name or try a clearer strip photo.",
    hi: "दवा की पुष्टि नहीं हो सकी। नाम जांचें या दवा की पट्टी की स्पष्ट तस्वीर आज़माएँ।",
  },
} as const;

function analysisError(
  language: "en" | "hi",
  error: keyof typeof ANALYSIS_ERRORS,
  status: number
) {
  return NextResponse.json(
    { error: ANALYSIS_ERRORS[error][language] },
    { status }
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      query?: string;
      imageBase64?: string;
      imageMimeType?: string;
      language?: "en" | "hi";
      demo?: boolean;
    };

    const query = body.query?.trim() ?? "";
    const language = body.language === "hi" ? "hi" : "en";
    const imageBase64 = body.imageBase64 ?? "";
    const imageMimeType = body.imageMimeType ?? "image/jpeg";

    if (body.demo === true) {
      const sample = matchCatalogMedicine("Dolo 650");
      if (!sample) {
        return NextResponse.json(
          { error: "The sample medicine is unavailable." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ...sample,
        purpose_plain:
          language === "hi" && sample.purpose_plain_hi
            ? sample.purpose_plain_hi
            : sample.purpose_plain,
        dosage_timing:
          language === "hi" && sample.dosage_timing_hi
            ? sample.dosage_timing_hi
            : sample.dosage_timing,
        warnings:
          language === "hi" && sample.warnings_hi
            ? sample.warnings_hi
            : sample.warnings,
        source: "demo-catalog",
      });
    }

    if (!query && !imageBase64) {
      return NextResponse.json(
        { error: "Please upload a medicine photo or enter a medicine name." },
        { status: 400 }
      );
    }

    const hasAwsCreds = Boolean(
      process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    );

    if (
      !hasAwsCreds &&
      process.env.USE_BEDROCK_IAM_ROLE !== "true"
    ) {
      return analysisError(language, "unavailable", 503);
    }

    try {
      const region = process.env.AWS_REGION || "us-east-1";
      const modelId =
        process.env.BEDROCK_MODEL_ID ||
        "us.anthropic.claude-3-5-haiku-20241022-v1:0";

      const client = new BedrockRuntimeClient({ region });
      const content: ContentBlock[] = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.includes(",")
          ? imageBase64.split(",")[1]
          : imageBase64;
        const format = imageMimeType.includes("png")
          ? "png"
          : imageMimeType.includes("webp")
            ? "webp"
            : "jpeg";
        content.push({
          image: {
            format,
            source: {
              bytes: Buffer.from(cleanBase64, "base64"),
            },
          },
        });
      }

      content.push({
        text: query
          ? `Analyze the medicine "${query}". Requested output language: ${language}. Return strict JSON only.`
          : `Read this medicine strip or prescription photo carefully. Extract medicine_name, active_salt, expiry_date, and explain it in plain ${language === "hi" ? "Hindi" : "English"}. Return strict JSON only.`,
      });

      const command = new ConverseCommand({
        modelId,
        system: [{ text: BEDROCK_SYSTEM_PROMPT }],
        messages: [{ role: "user", content }],
        inferenceConfig: {
          maxTokens: 600,
          temperature: 0.1,
        },
      });

      const response = await client.send(command);
      const textOut =
        response.output?.message?.content
          ?.map((c) => ("text" in c ? c.text : ""))
          .join("")
          .trim() ?? "";

      const jsonMatch = textOut.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return analysisError(language, "invalidResponse", 502);
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        return analysisError(language, "invalidResponse", 502);
      }

      if (!isRecord(parsed)) {
        return analysisError(language, "invalidResponse", 502);
      }

      if (parsed.recognized === false || parsed.confidence === "low") {
        return analysisError(language, "notRecognized", 422);
      }

      const expiryDate = parsed.expiry_date;
      const confidence = parsed.confidence;
      if (
        parsed.recognized !== true ||
        typeof parsed.medicine_name !== "string" ||
        !parsed.medicine_name.trim() ||
        typeof parsed.active_salt !== "string" ||
        !parsed.active_salt.trim() ||
        typeof parsed.purpose_plain !== "string" ||
        typeof parsed.dosage_timing !== "string" ||
        (expiryDate !== null &&
          (typeof expiryDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate))) ||
        !isStringArray(parsed.warnings) ||
        (confidence !== "high" && confidence !== "medium")
      ) {
        return analysisError(language, "invalidResponse", 502);
      }

      return NextResponse.json({
        medicine_name: parsed.medicine_name,
        active_salt: parsed.active_salt,
        purpose_plain: parsed.purpose_plain,
        purpose_plain_hi:
          typeof parsed.purpose_plain_hi === "string"
            ? parsed.purpose_plain_hi
            : undefined,
        dosage_timing: parsed.dosage_timing,
        dosage_timing_hi:
          typeof parsed.dosage_timing_hi === "string"
            ? parsed.dosage_timing_hi
            : undefined,
        expiry_date: expiryDate,
        warnings: parsed.warnings,
        warnings_hi: isStringArray(parsed.warnings_hi)
          ? parsed.warnings_hi
          : undefined,
        confidence,
        source: "bedrock",
      } satisfies MedicineAnalysis);
    } catch (bedrockErr) {
      console.error("Bedrock medicine analysis failed:", bedrockErr);
      return analysisError(language, "unavailable", 503);
    }
  } catch (error) {
    console.error("analyze-medicine error:", error);
    return NextResponse.json(
      { error: "Could not analyze medicine. Please try again." },
      { status: 500 }
    );
  }
}
