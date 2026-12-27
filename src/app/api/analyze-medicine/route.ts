import { NextRequest, NextResponse } from "next/server";
import {
  BedrockRuntimeClient,
  ConverseCommand,
  type ContentBlock,
} from "@aws-sdk/client-bedrock-runtime";
import { matchCatalogMedicine } from "@/lib/mock-data";
import { getExpiryInfo } from "@/lib/utils";
import type {
  MedicineExpiryStatus,
  MedicineLookupErrorCode,
  MedicineLookupFailure,
  MedicineLookupSuccess,
} from "@/lib/types";

const BEDROCK_SYSTEM_PROMPT = `You are a careful, plain-language pharmacist assistant for PillsRead.
First determine whether the input image or text is an actual pharmaceutical medicine, such as a medicine strip, package, tablet, syrup, or capsule.
Return STRICT JSON ONLY, in the requested language where applicable, with no markdown fences, commentary, or extra keys. The first three properties must be isMedicine, confidence, and reason:
{
  "isMedicine": true,
  "confidence": "high",
  "reason": "briefly explain why this is identifiable as a medicine",
  "name": "medicine name",
  "activeSalt": "active ingredient and strength",
  "expiryDate": "YYYY-MM-DD or null if unreadable",
  "status": "Safe",
  "uses": "plain-language explanation",
  "timing": "plain-language timing, without prescribing",
  "warnings": ["short safety notes"]
}
If the text is random or gibberish, or the image is not clearly an actual medicine or its packaging, set isMedicine to false and set name, activeSalt, expiryDate, status, uses, timing, and warnings to null. Include confidence and a brief reason.
For a readable expiryDate, status must be exactly "Safe", "Expiring Soon", or "Expired". Use null for status when expiryDate is null. confidence must be exactly "high", "medium", or "low".
Never guess, invent, or fall back to a medicine, active salt, or expiry date. An unreadable expiry must be null; never estimate it.
Rules:
- Never diagnose or prescribe.
- Use simple language understandable by older adults and caregivers.
- If the requested language is "hi", write uses, timing, and warnings in simple Devanagari Hindi while keeping name and activeSalt readable in English.`;

function analysisError(
  code: MedicineLookupErrorCode,
  message: string,
  status: number,
  reason?: string
) {
  const response: MedicineLookupFailure = {
    isMedicine: false,
    code,
    message,
    ...(reason ? { reason } : {}),
  };
  return NextResponse.json(
    response,
    { status }
  );
}

function notMedicineResponse(isImage: boolean, reason?: string) {
  return analysisError(
    isImage ? "not_medicine_image" : "not_found",
    isImage
      ? "This does not look like a medicine strip."
      : "Medicine not found",
    422,
    reason
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isConfidence(value: unknown): value is "high" | "medium" | "low" {
  return value === "high" || value === "medium" || value === "low";
}

function isValidExpiryDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function getMedicineExpiryStatus(
  expiryDate: string | null
): MedicineExpiryStatus {
  const status = getExpiryInfo(expiryDate).status;
  if (status === "unknown") return null;
  if (status === "expiring") return "Expiring Soon";
  return status === "safe" ? "Safe" : "Expired";
}

function isClearlyInvalidTextQuery(query: string): boolean {
  const trimmed = query.trim();
  if (trimmed.length < 3) return true;

  const letters = trimmed.match(/\p{L}/gu) ?? [];
  if (letters.length === 0) return true;

  const latinLetters = letters
    .filter((letter) => /^[a-z]$/i.test(letter))
    .join("")
    .toLowerCase();
  const containsNonLatinLetters = latinLetters.length !== letters.length;

  return (
    !containsNonLatinLetters &&
    latinLetters.length >= 3 &&
    /^[bcdfghjklmnpqrstvwxyz]+$/.test(latinLetters) &&
    latinLetters !== "bcg"
  );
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
        return analysisError(
          "analysis_error",
          "The sample medicine is unavailable.",
          500
        );
      }

      return NextResponse.json({
        ...sample,
        isMedicine: true,
        reason: "Explicit sample demo data.",
        status: getMedicineExpiryStatus(sample.expiry_date),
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

    if (query && !imageBase64 && isClearlyInvalidTextQuery(query)) {
      return notMedicineResponse(false);
    }

    if (!query && !imageBase64) {
      return notMedicineResponse(false);
    }

    if (
      imageBase64 &&
      !["image/jpeg", "image/png", "image/webp"].includes(
        imageMimeType.toLowerCase()
      )
    ) {
      return notMedicineResponse(true);
    }

    const hasStaticAwsCreds = Boolean(
      process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    );

    // Amplify SSR may provide credentials through the SDK's default provider chain.
    if (
      process.env.NODE_ENV !== "production" &&
      !hasStaticAwsCreds &&
      process.env.USE_BEDROCK_IAM_ROLE !== "true"
    ) {
      const message =
        language === "hi"
          ? "लाइव AI सेवा अभी उपलब्ध नहीं है। कृपया Bedrock कॉन्फ़िगरेशन जांचें और फिर प्रयास करें।"
          : "Live AI service is currently unavailable. Please check the Bedrock configuration and try again.";
      return analysisError("service_unavailable", message, 503);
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
          ? `Determine whether "${query}" is a real pharmaceutical medicine. Requested output language: ${language}. Return the required JSON only.`
          : `Determine whether this image shows a real pharmaceutical medicine, medicine strip, or package. If it does, read the label and return the required JSON in ${language === "hi" ? "Hindi" : "English"}.`,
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
        return analysisError(
          "invalid_response",
          "Could not verify the medicine. Please try again.",
          502
        );
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        return analysisError(
          "invalid_response",
          "Could not verify the medicine. Please try again.",
          502
        );
      }

      if (!isRecord(parsed)) {
        return analysisError(
          "invalid_response",
          "Could not verify the medicine. Please try again.",
          502
        );
      }

      if (parsed.isMedicine === false) {
        if (!isConfidence(parsed.confidence) || typeof parsed.reason !== "string") {
          return analysisError(
            "invalid_response",
            "Could not verify the medicine. Please try again.",
            502
          );
        }
        return notMedicineResponse(Boolean(imageBase64), parsed.reason);
      }

      const expiryDate = parsed.expiryDate;
      const confidence = parsed.confidence;
      const status = parsed.status;
      if (confidence === "low") {
        return notMedicineResponse(
          Boolean(imageBase64),
          typeof parsed.reason === "string" ? parsed.reason : undefined
        );
      }

      if (
        parsed.isMedicine !== true ||
        typeof parsed.reason !== "string" ||
        !parsed.reason.trim() ||
        !isConfidence(confidence) ||
        confidence === "low" ||
        typeof parsed.name !== "string" ||
        !parsed.name.trim() ||
        typeof parsed.activeSalt !== "string" ||
        !parsed.activeSalt.trim() ||
        typeof parsed.uses !== "string" ||
        typeof parsed.timing !== "string" ||
        (expiryDate !== null && !isValidExpiryDate(expiryDate)) ||
        (expiryDate === null
          ? status !== null
          : status !== "Safe" &&
            status !== "Expiring Soon" &&
            status !== "Expired") ||
        !isStringArray(parsed.warnings)
      ) {
        return analysisError(
          "invalid_response",
          "Could not verify the medicine. Please try again.",
          502
        );
      }

      const analysis: MedicineLookupSuccess = {
        isMedicine: true,
        confidence,
        reason: parsed.reason,
        medicine_name: parsed.name,
        active_salt: parsed.activeSalt,
        purpose_plain: parsed.uses,
        purpose_plain_hi:
          typeof parsed.uses_hi === "string"
            ? parsed.uses_hi
            : undefined,
        dosage_timing: parsed.timing,
        dosage_timing_hi:
          typeof parsed.timing_hi === "string"
            ? parsed.timing_hi
            : undefined,
        expiry_date: expiryDate,
        status: getMedicineExpiryStatus(expiryDate),
        warnings: parsed.warnings,
        warnings_hi: isStringArray(parsed.warnings_hi)
          ? parsed.warnings_hi
          : undefined,
        source: "bedrock",
      };
      return NextResponse.json(analysis);
    } catch (bedrockErr) {
      console.error("Bedrock medicine analysis failed:", bedrockErr);
      const message =
        language === "hi"
          ? "लाइव AI सेवा अभी उपलब्ध नहीं है। कृपया Bedrock कॉन्फ़िगरेशन जांचें और फिर प्रयास करें।"
          : "Live AI service is currently unavailable. Please check the Bedrock configuration and try again.";
      return analysisError("service_unavailable", message, 503);
    }
  } catch (error) {
    console.error("analyze-medicine error:", error);
    return analysisError(
      "analysis_error",
      "Could not analyze medicine. Please try again.",
      500
    );
  }
}
