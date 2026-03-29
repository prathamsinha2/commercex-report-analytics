"use server";

import { auth } from "@clerk/nextjs/server";
import { db, pool } from "@/lib/db";
import { importLog, processedEmails, FILE_TYPE_CONFIG, type FileType } from "@/lib/db/schema";
import { isGmailConnected, getGmailService } from "@/lib/gmail/client";
import { listReportEmails, type EmailSummary } from "@/lib/gmail/emails";
import { importEmailAttachments, type ImportResult, classifyFile, importToTable } from "@/lib/pipeline";
import { desc, sql } from "drizzle-orm";
import Papa from "papaparse";

// ── Gmail status ───────────────────────────────────────

export async function getGmailStatus(): Promise<{ connected: boolean }> {
  const connected = await isGmailConnected();
  return { connected };
}

// ── Disconnect Gmail ───────────────────────────────────

export async function disconnectGmail(): Promise<{ success: boolean }> {
  const { gmailCredentials } = await import("@/lib/db/schema");
  await db.delete(gmailCredentials);
  return { success: true };
}

// ── Sync emails ────────────────────────────────────────

export async function syncEmails(): Promise<{
  emails: EmailSummary[];
  error?: string;
}> {
  const gmail = await getGmailService();
  if (!gmail) {
    return { emails: [], error: "Gmail not connected" };
  }

  try {
    const emails = await listReportEmails(gmail);
    return { emails };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return { emails: [], error: msg };
  }
}

// ── Import selected emails ─────────────────────────────

export async function importEmails(
  messageIds: string[]
): Promise<{ results: ImportResult[]; error?: string }> {
  const { userId } = await auth();
  const gmail = await getGmailService();
  if (!gmail) {
    return { results: [], error: "Gmail not connected" };
  }

  const results: ImportResult[] = [];

  for (const msgId of messageIds) {
    try {
      // Get subject for classification
      const msg = await gmail.users.messages.get({
        userId: "me",
        id: msgId,
        format: "metadata",
        metadataHeaders: ["Subject"],
      });
      const subject =
        msg.data.payload?.headers?.find(
          (h) => h.name?.toLowerCase() === "subject"
        )?.value || "";

      const result = await importEmailAttachments(
        gmail,
        msgId,
        subject,
        userId || undefined
      );
      results.push(result);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Import failed";
      results.push({
        emailId: msgId,
        subject: "",
        filesExtracted: 0,
        rowsImported: 0,
        fileType: null,
      });
      console.error(`Failed to import ${msgId}:`, message);
    }
  }

  return { results };
}

// ── Upload CSV ─────────────────────────────────────────

export async function uploadCSV(formData: FormData): Promise<{
  success: boolean;
  rowsImported?: number;
  error?: string;
}> {
  const { userId } = await auth();
  const file = formData.get("file") as File | null;
  const fileType = formData.get("fileType") as FileType | null;
  const brand = formData.get("brand") as string | null;
  const marketplace = formData.get("marketplace") as string | null;

  if (!file || !fileType) {
    return { success: false, error: "File and file type are required" };
  }

  if (!(fileType in FILE_TYPE_CONFIG)) {
    return { success: false, error: "Invalid file type" };
  }

  try {
    const text = await file.text();
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
    });

    if (parsed.errors.length > 0) {
      return {
        success: false,
        error: `CSV parse errors: ${parsed.errors.map((e) => e.message).join(", ")}`,
      };
    }

    const rows = await importToTable(fileType, parsed.data, {
      brand: brand || undefined,
      marketplace: marketplace || undefined,
    });

    await db.insert(importLog).values({
      source: "upload",
      fileType,
      fileName: file.name,
      brand,
      marketplace,
      rowsImported: rows,
      importedBy: userId || undefined,
    });

    return { success: true, rowsImported: rows };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Upload failed";
    return { success: false, error: msg };
  }
}

// ── Import history ─────────────────────────────────────

export async function getImportHistory() {
  const logs = await db
    .select()
    .from(importLog)
    .orderBy(desc(importLog.importedAt))
    .limit(50);
  return logs;
}

// ── Table counts ───────────────────────────────────────

export async function getTableCounts(): Promise<
  Record<string, number | null>
> {
  const counts: Record<string, number | null> = {};

  for (const [key, config] of Object.entries(FILE_TYPE_CONFIG)) {
    try {
      const result = await pool.query(
        `SELECT COUNT(*) as count FROM "${config.table}"`
      );
      counts[key] = Number(result.rows[0]?.count ?? 0);
    } catch {
      counts[key] = null; // Table doesn't exist yet
    }
  }

  return counts;
}
