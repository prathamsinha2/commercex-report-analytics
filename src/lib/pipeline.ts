import JSZip from "jszip";
import Papa from "papaparse";
import { gmail_v1 } from "googleapis";
import { db, pool } from "@/lib/db";
import {
  processedEmails,
  importLog,
  FILE_TYPE_CONFIG,
  type FileType,
} from "@/lib/db/schema";
import {
  findAttachmentParts,
  downloadAttachment,
} from "@/lib/gmail/emails";


// ── CSV extraction ─────────────────────────────────────

interface ParsedCSV {
  filename: string;
  rows: Record<string, unknown>[];
}

export async function extractCSVsFromZip(
  zipBytes: Buffer
): Promise<ParsedCSV[]> {
  const zip = await JSZip.loadAsync(zipBytes);
  const results: ParsedCSV[] = [];

  for (const [name, file] of Object.entries(zip.files)) {
    if (file.dir || !name.toLowerCase().endsWith(".csv")) continue;
    const text = await file.async("text");
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
    });
    results.push({ filename: name, rows: parsed.data });
  }

  return results;
}

export function parseCSVBuffer(
  buffer: Buffer,
  filename: string
): ParsedCSV {
  const text = buffer.toString("utf-8");
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });
  return { filename, rows: parsed.data };
}

// ── File type classification ───────────────────────────

export function classifyFile(
  filename: string,
  emailSubject?: string
): FileType | null {
  for (const [key, config] of Object.entries(FILE_TYPE_CONFIG)) {
    if (config.subjectPattern.test(filename)) {
      return key as FileType;
    }
  }
  if (emailSubject) {
    for (const [key, config] of Object.entries(FILE_TYPE_CONFIG)) {
      if (config.subjectPattern.test(emailSubject)) {
        return key as FileType;
      }
    }
  }
  return null;
}

// ── DB import (wipe & replace) ─────────────────────────

export async function importToTable(
  fileType: FileType,
  rows: Record<string, unknown>[],
  meta: {
    brand?: string;
    marketplace?: string;
    sourceEmailId?: string;
  }
) {
  if (rows.length === 0) return 0;

  const config = FILE_TYPE_CONFIG[fileType];
  const tableName = config.table;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Wipe existing data only for replace mode
    if (config.importMode === "replace") {
      await client.query(`DELETE FROM "${tableName}"`);
    }

    // Batch insert with content hash deduplication
    const BATCH_SIZE = 500;
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE);
      const placeholders: string[] = [];
      const values: (string | null)[] = [];
      let paramIdx = 1;

      for (const row of batch) {
        placeholders.push(
          `($${paramIdx}::jsonb, $${paramIdx + 1}, md5($${paramIdx}::jsonb::text), NOW(), $${paramIdx + 2})`
        );
        values.push(
          JSON.stringify(row),
          meta.brand || null,
          meta.sourceEmailId || null
        );
        paramIdx += 3;
      }

      await client.query(
        `INSERT INTO "${tableName}" (data, _brand, _content_hash, _imported_at, _source_email_id) VALUES ${placeholders.join(", ")} ON CONFLICT (_content_hash) DO NOTHING`,
        values
      );
    }

    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }

  return rows.length;
}

// ── Full email import pipeline ─────────────────────────

export interface ImportResult {
  emailId: string;
  subject: string;
  filesExtracted: number;
  rowsImported: number;
  fileType: FileType | null;
}

export async function importEmailAttachments(
  gmail: gmail_v1.Gmail,
  messageId: string,
  emailSubject: string,
  userId?: string
): Promise<ImportResult> {
  const msg = await gmail.users.messages.get({
    userId: "me",
    id: messageId,
    format: "full",
  });

  const attachmentParts = findAttachmentParts(msg.data.payload);
  let totalFiles = 0;
  let totalRows = 0;
  let detectedFileType: FileType | null = null;

  for (const part of attachmentParts) {
    const bytes = await downloadAttachment(gmail, messageId, part.attachmentId);

    let csvs: ParsedCSV[];
    if (part.filename.toLowerCase().endsWith(".zip")) {
      csvs = await extractCSVsFromZip(bytes);
    } else {
      csvs = [parseCSVBuffer(bytes, part.filename)];
    }

    for (const csv of csvs) {
      const fileType = classifyFile(csv.filename, emailSubject);
      if (!fileType) continue;

      detectedFileType = fileType;
      const rows = await importToTable(fileType, csv.rows, {
        sourceEmailId: messageId,
      });

      totalFiles++;
      totalRows += rows;

      await db.insert(importLog).values({
        source: "email",
        fileType,
        fileName: csv.filename,
        rowsImported: rows,
        importedBy: userId,
        emailMsgId: messageId,
      });
    }
  }

  // Mark email as processed
  await db.insert(processedEmails).values({
    msgId: messageId,
    subject: emailSubject,
    fileType: detectedFileType,
    filesExtracted: totalFiles,
    rowsImported: totalRows,
    importedBy: userId,
  });

  return {
    emailId: messageId,
    subject: emailSubject,
    filesExtracted: totalFiles,
    rowsImported: totalRows,
    fileType: detectedFileType,
  };
}
