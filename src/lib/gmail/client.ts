import { google } from "googleapis";
import { db } from "@/lib/db";
import { gmailCredentials } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

const SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"];

function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/gmail/callback`
  );
}

export function getAuthUrl() {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });
}

export async function exchangeCode(code: string) {
  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}

export async function getGmailService() {
  const creds = await db
    .select()
    .from(gmailCredentials)
    .orderBy(desc(gmailCredentials.id))
    .limit(1);

  if (!creds.length) return null;

  const client = getOAuthClient();
  client.setCredentials({
    access_token: creds[0].accessToken,
    refresh_token: creds[0].refreshToken,
  });

  // Auto-refresh and update stored token
  client.on("tokens", async (tokens) => {
    if (tokens.access_token) {
      // Update the latest credential row
      const latest = await db
        .select({ id: gmailCredentials.id })
        .from(gmailCredentials)
        .orderBy(desc(gmailCredentials.id))
        .limit(1);
      if (latest.length > 0) {
        await db
          .update(gmailCredentials)
          .set({
            accessToken: tokens.access_token,
            updatedAt: new Date(),
          })
          .where(eq(gmailCredentials.id, latest[0].id));
      }
    }
  });

  return google.gmail({ version: "v1", auth: client });
}

export async function storeTokens(
  accessToken: string,
  refreshToken: string,
  userId?: string
) {
  // Wipe old credentials and store new ones (single Gmail account)
  await db.delete(gmailCredentials);
  await db.insert(gmailCredentials).values({
    accessToken,
    refreshToken,
    updatedBy: userId,
  });
}

export async function isGmailConnected() {
  const creds = await db
    .select()
    .from(gmailCredentials)
    .limit(1);
  return creds.length > 0;
}
