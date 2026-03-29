"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mail, Check, RefreshCw, Download, Unplug } from "lucide-react";
import { getGmailStatus, syncEmails, importEmails, disconnectGmail } from "./actions";
import { FILE_TYPE_CONFIG } from "@/lib/db/schema";
import type { EmailSummary } from "@/lib/gmail/emails";

export function EmailSyncTab() {
  const [connected, setConnected] = useState<boolean | null>(null);
  const [emails, setEmails] = useState<EmailSummary[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [syncing, setSyncing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    getGmailStatus().then((s) => setConnected(s.connected));
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setMessage(null);
    const result = await syncEmails();
    if (result.error) {
      setMessage({ type: "error", text: result.error });
    } else {
      setEmails(result.emails);
      setSelected(new Set());
    }
    setSyncing(false);
  };

  const handleImport = async () => {
    if (selected.size === 0) return;
    setImporting(true);
    setMessage(null);

    const result = await importEmails(Array.from(selected));
    if (result.error) {
      setMessage({ type: "error", text: result.error });
    } else {
      const totalRows = result.results.reduce(
        (sum, r) => sum + r.rowsImported,
        0
      );
      const totalFiles = result.results.reduce(
        (sum, r) => sum + r.filesExtracted,
        0
      );
      setMessage({
        type: "success",
        text: `Imported ${totalFiles} files, ${totalRows.toLocaleString()} rows from ${result.results.length} emails.`,
      });
      // Re-sync to update statuses
      const updated = await syncEmails();
      if (!updated.error) setEmails(updated.emails);
      setSelected(new Set());
    }
    setImporting(false);
  };

  const handleDisconnect = async () => {
    if (!confirm("Disconnect Gmail? You can reconnect anytime.")) return;
    await disconnectGmail();
    setConnected(false);
    setEmails([]);
    setSelected(new Set());
    setMessage({ type: "success", text: "Gmail disconnected." });
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllNew = () => {
    const newIds = emails
      .filter((e) => !e.isProcessed && e.fileType)
      .map((e) => e.id);
    setSelected(new Set(newIds));
  };

  if (connected === null) {
    return (
      <Card>
        <CardContent className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Connect Gmail</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Connect your Gmail account to sync report emails from Increff and
            other sources.
          </p>
          <a
            href="/api/auth/gmail"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Mail className="mr-2 h-4 w-4" />
            Connect Gmail
          </a>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button onClick={handleSync} disabled={syncing}>
          {syncing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          {syncing ? "Syncing..." : "Sync Emails"}
        </Button>

        {emails.length > 0 && (
          <>
            <Button variant="outline" size="sm" onClick={selectAllNew}>
              Select All New
            </Button>
            <Button
              onClick={handleImport}
              disabled={importing || selected.size === 0}
            >
              {importing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              {importing
                ? "Importing..."
                : `Import Selected (${selected.size})`}
            </Button>
          </>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={handleDisconnect}
          className="text-destructive hover:text-destructive ml-auto"
        >
          <Unplug className="mr-1.5 h-3.5 w-3.5" />
          Disconnect Gmail
        </Button>
      </div>

      {emails.length === 0 && !syncing && (
        <Card>
          <CardContent className="flex items-center justify-center py-12 text-sm text-muted-foreground">
            Click &quot;Sync Emails&quot; to fetch report emails from Gmail.
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {emails.map((email) => (
          <Card
            key={email.id}
            className={`cursor-pointer transition-colors ${
              selected.has(email.id)
                ? "ring-2 ring-primary"
                : email.isProcessed
                  ? "opacity-60"
                  : ""
            }`}
            onClick={() =>
              !email.isProcessed && email.fileType && toggleSelect(email.id)
            }
          >
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex-shrink-0">
                {email.isProcessed ? (
                  <div className="h-5 w-5 rounded border bg-green-100 flex items-center justify-center">
                    <Check className="h-3 w-3 text-green-600" />
                  </div>
                ) : (
                  <div
                    className={`h-5 w-5 rounded border ${
                      selected.has(email.id)
                        ? "bg-primary border-primary"
                        : "border-input"
                    } flex items-center justify-center`}
                  >
                    {selected.has(email.id) && (
                      <Check className="h-3 w-3 text-primary-foreground" />
                    )}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">
                  {email.subject}
                </div>
                <div className="text-xs text-muted-foreground">
                  {email.from} &middot; {email.date} &middot;{" "}
                  {email.attachmentCount} attachment
                  {email.attachmentCount !== 1 ? "s" : ""}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {email.fileType && (
                  <Badge variant="secondary" className="text-xs">
                    {FILE_TYPE_CONFIG[email.fileType].label}
                  </Badge>
                )}
                {email.isProcessed ? (
                  <Badge
                    variant="outline"
                    className="text-xs text-green-600 border-green-200"
                  >
                    Imported
                  </Badge>
                ) : email.fileType ? (
                  <Badge className="text-xs">New</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-orange-600">
                    Unknown type
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
