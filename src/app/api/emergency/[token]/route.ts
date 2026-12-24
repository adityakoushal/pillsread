import { NextRequest, NextResponse } from "next/server";
import { amplifyRest, isAmplifyConfigured } from "@/lib/amplify";
import { INITIAL_DEMO_CABINET } from "@/lib/mock-data";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  if (!token) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  // 1. Live Amplify Gen 3 PostgreSQL RPC check
  if (
    isAmplifyConfigured() &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)
  ) {
    try {
      const rows = await amplifyRest<
        Array<{
          medicine_name: string;
          active_salt: string;
          dosage_timing: string | null;
          expiry_date: string | null;
        }>
      >("/rpc/get_emergency_medicines", {
        method: "POST",
        body: { p_token: token },
      });

      if (!rows || rows.length === 0) {
        return NextResponse.json(
          { expired: true, medicines: [] },
          { status: 404 }
        );
      }

      return NextResponse.json({
        expired: false,
        source: "amplify-postgres",
        medicines: rows,
      });
    } catch (err) {
      console.warn("Emergency RPC failed:", err);
    }
  }

  // 2. Demo share token support (matches client-side generated 24h demo links)
  if (token.startsWith("demo-")) {
    return NextResponse.json({
      expired: false,
      source: "demo",
      expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
      medicines: INITIAL_DEMO_CABINET.map((m) => ({
        medicine_name: m.medicine_name,
        active_salt: m.active_salt,
        dosage_timing: m.dosage_timing,
        expiry_date: m.expiry_date,
      })),
    });
  }

  return NextResponse.json({ expired: true, medicines: [] }, { status: 404 });
}
