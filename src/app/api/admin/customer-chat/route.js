import { NextResponse } from "next/server";
import { getCurrentUser, USER_ROLES } from "@/lib/auth";
import { getUnifiedCustomerChat } from "@/services/chat.service";

export async function GET(request) {
  try {
    const { user, profile } = await getCurrentUser();
    if (!user || profile?.role !== USER_ROLES.ADMIN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email") || "";
    const userId = searchParams.get("userId") || null;

    const chat = await getUnifiedCustomerChat({ email, userId });
    return NextResponse.json(chat);
  } catch {
    return NextResponse.json({
      timeline: [],
      latestTicketId: null,
      latestQuotationId: null,
    });
  }
}
