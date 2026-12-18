import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/env";

export async function GET() {
  const { isConfigured } = getSupabaseConfig();

  return NextResponse.json({
    status: "ok",
    service: "avshdh-organics",
    supabaseConfigured: isConfigured,
    timestamp: new Date().toISOString(),
  });
}
