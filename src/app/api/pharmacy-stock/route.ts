import { NextRequest, NextResponse } from "next/server";
import { amplifyRest, isAmplifyConfigured } from "@/lib/amplify";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      place_id: string;
      store_name: string;
      medicine_name: string;
      active_salt: string;
      in_stock?: boolean;
      verified_by_role?: "community" | "pharmacy";
    };

    if (!body.place_id || !body.store_name || !body.medicine_name) {
      return NextResponse.json(
        { error: "Missing required pharmacy stock fields." },
        { status: 400 }
      );
    }

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (isAmplifyConfigured() && token) {
      const inserted = await amplifyRest("/pharmacy_stock", {
        method: "POST",
        token,
        prefer: "return=representation",
        body: {
          place_id: body.place_id,
          store_name: body.store_name,
          medicine_name: body.medicine_name,
          active_salt: body.active_salt || body.medicine_name,
          in_stock: body.in_stock ?? true,
          verified_by_role: body.verified_by_role ?? "community",
        },
      });
      return NextResponse.json({
        saved: true,
        mode: "amplify-postgres",
        record: inserted,
      });
    }

    // Demo fallback confirmation
    return NextResponse.json({
      saved: true,
      mode: "demo",
      record: {
        ...body,
        in_stock: body.in_stock ?? true,
        verified_by_role: body.verified_by_role ?? "community",
        updated_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("pharmacy-stock error:", err);
    return NextResponse.json(
      { error: "Failed to record stock confirmation." },
      { status: 500 }
    );
  }
}
