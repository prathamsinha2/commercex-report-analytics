import { gmail_v1 } from "googleapis";
import { db } from "@/lib/db";
import { processedEmails, FILE_TYPE_CONFIG, type FileType } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export interface EmailSummary {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  fileType: FileType | null;
  attachmentCount: number;
  isProcessed: boolean;
}

function getHeader(
  headers: gmail_v1.Schema$MessagePartHeader[] | undefined,
  name: string
): string {
  return headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";
}

function classifyEmail(subject: string): FileType | null {
  for (const [key, config] of Object.entries(FILE_TYPE_CONFIG)) {
    if (config.subjectPattern.test(subject)) {
      return key as FileType;
    }
  }
  return null;
}

function countAttachments(payload: gmail_v1.Schema$MessagePart | undefined): number {
  if (!payload) return 0;
  let count = 0;
  const filename = payload.filename || "";
  if (filename && payload.body?.attachmentId) count++;
  for (const part of payload.parts || []) {
    count += countAttachments(part);
  }
  return count;
}

export async function listReportEmails(
  gmail: gmail_v1.Gmail,
  maxResults = 50
): Promise<EmailSummary[]> {
  // Search for emails by attachment filename
  const query =
    'has:attachment (filename:"B2C Outward" OR filename:"Return Order" OR filename:"Channel Inventory" OR filename:"Order Status" OR filename:"Vendor Inventory" OR filename:"Category Master" OR filename:"Buy Plan" OR filename:"Discount" OR filename:"Pricing" OR filename:"Catalog")';

  const res = await gmail.users.messages.list({
    userId: "me",
    q: query,
    maxResults,
  });

  const messages = res.data.messages || [];

  // Get processed email IDs
  const processed = await db.select().from(processedEmails);
  const processedIds = new Set(processed.map((p) => p.msgId));

  const emails: EmailSummary[] = [];

  for (const stub of messages) {
    if (!stub.id) continue;

    const msg = await gmail.users.messages.get({
      userId: "me",
      id: stub.id,
      format: "metadata",
      metadataHeaders: ["Subject", "From", "Date"],
    });

    const headers = msg.data.payload?.headers;
    const subject = getHeader(headers, "Subject");

    // Get full message for attachments
    const fullMsg = await gmail.users.messages.get({
      userId: "me",
      id: stub.id,
      format: "full",
    });

    // Classify by attachment filename (not subject)
    const attachments = findAttachmentParts(fullMsg.data.payload);
    const attachmentNames = attachments.map((a) => a.filename);
    let detectedType: FileType | null = null;
    for (const name of attachmentNames) {
      detectedType = classifyEmail(name);
      if (detectedType) break;
    }
    // Fall back to subject if no attachment matched
    if (!detectedType) {
      detectedType = classifyEmail(subject);
    }

    emails.push({
      id: stub.id,
      subject,
      from: getHeader(headers, "From"),
      date: getHeader(headers, "Date"),
      snippet: msg.data.snippet || "",
      fileType: detectedType,
      attachmentCount: attachments.length,
      isProcessed: processedIds.has(stub.id),
    });
  }

  return emails;
}

export function findAttachmentParts(
  payload: gmail_v1.Schema$MessagePart | undefined,
  extensions = [".zip", ".csv"]
): { filename: string; attachmentId: string }[] {
  if (!payload) return [];
  const parts: { filename: string; attachmentId: string }[] = [];

  const filename = payload.filename || "";
  if (
    filename &&
    payload.body?.attachmentId &&
    extensions.some((ext) => filename.toLowerCase().endsWith(ext))
  ) {
    parts.push({ filename, attachmentId: payload.body.attachmentId });
  }

  for (const child of payload.parts || []) {
    parts.push(...findAttachmentParts(child, extensions));
  }

  return parts;
}

export async function downloadAttachment(
  gmail: gmail_v1.Gmail,
  messageId: string,
  attachmentId: string
): Promise<Buffer> {
  const res = await gmail.users.messages.attachments.get({
    userId: "me",
    messageId,
    id: attachmentId,
  });

  const data = res.data.data || "";
  return Buffer.from(data, "base64url");
}
