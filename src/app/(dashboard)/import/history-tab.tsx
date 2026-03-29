"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { getImportHistory, getTableCounts } from "./actions";
import { FILE_TYPE_CONFIG } from "@/lib/db/schema";

export function HistoryTab() {
  const [history, setHistory] = useState<Awaited<
    ReturnType<typeof getImportHistory>
  > | null>(null);
  const [counts, setCounts] = useState<Record<string, number | null> | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getImportHistory(), getTableCounts()]).then(([h, c]) => {
      setHistory(h);
      setCounts(c);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table row counts */}
      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-5">
        {Object.entries(FILE_TYPE_CONFIG).map(([key, config]) => (
          <Card key={key}>
            <CardContent className="p-3">
              <div className="text-xs text-muted-foreground truncate">
                {config.label}
              </div>
              <div className="text-lg font-bold">
                {counts?.[key] != null
                  ? counts[key]!.toLocaleString()
                  : "—"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Import history table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Imports</CardTitle>
        </CardHeader>
        <CardContent>
          {!history || history.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-8">
              No imports yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead>File Type</TableHead>
                  <TableHead>File Name</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead className="text-right">Rows</TableHead>
                  <TableHead>Imported At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge
                        variant={
                          log.source === "email" ? "default" : "secondary"
                        }
                        className="text-xs"
                      >
                        {log.source}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {FILE_TYPE_CONFIG[
                        log.fileType as keyof typeof FILE_TYPE_CONFIG
                      ]?.label || log.fileType}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {log.fileName || "—"}
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.brand || "—"}
                    </TableCell>
                    <TableCell className="text-sm text-right">
                      {log.rowsImported?.toLocaleString() || 0}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {log.importedAt
                        ? new Date(log.importedAt).toLocaleString()
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
