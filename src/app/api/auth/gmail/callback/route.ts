import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { exchangeCode, storeTokens } from "@/lib/gmail/client";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json(
      { error: "No authorization code" },
      { status: 400 }
    );
  }

  try {
    const { userId } = await auth();
    const tokens = await exchangeCode(code);

    if (!tokens.access_token || !tokens.refresh_token) {
      return NextResponse.json(
        { error: "Missing tokens from Google" },
        { status: 500 }
      );
    }

    await storeTokens(
      tokens.access_token,
      tokens.refresh_token,
      userId || undefined
    );

    return NextResponse.redirect(
      new URL("/import", request.nextUrl.origin)
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json(
      { error: "Token exchange failed", detail: message },
      { status: 500 }
    );
  }
}
