"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload } from "lucide-react";
import { uploadCSV } from "./actions";
import { FILE_TYPE_CONFIG, type FileType } from "@/lib/db/schema";

const BRANDS = [
  "GAP",
  "Reliance Trends",
  "John Players",
  "Lee Cooper",
  "Performax",
];

const MARKETPLACES = [
  "Myntra",
  "Flipkart",
  "Amazon",
  "Nykaa",
  "Tatacliq",
  "Ajio",
];

export function UploadTab() {
  const [fileType, setFileType] = useState<FileType | "">("");
  const [brand, setBrand] = useState("");
  const [marketplace, setMarketplace] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const needsMarketplace =
    fileType === "discount_pricing" || fileType === "marketplace_catalog";

  const handleSubmit = async () => {
    if (!file || !fileType) return;
    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.set("file", file);
    formData.set("fileType", fileType);
    if (brand) formData.set("brand", brand);
    if (marketplace) formData.set("marketplace", marketplace);

    const result = await uploadCSV(formData);
    if (result.success) {
      setMessage({
        type: "success",
        text: `Uploaded ${result.rowsImported?.toLocaleString()} rows to ${FILE_TYPE_CONFIG[fileType].label}.`,
      });
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } else {
      setMessage({ type: "error", text: result.error || "Upload failed" });
    }
    setUploading(false);
  };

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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload CSV File</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File type selector */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              File Type
            </label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value as FileType | "")}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select file type...</option>
              {Object.entries(FILE_TYPE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label}
                </option>
              ))}
            </select>
          </div>

          {/* Brand selector */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Brand <span className="text-muted-foreground">(optional)</span>
            </label>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All brands / not applicable</option>
              {BRANDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Marketplace selector */}
          {needsMarketplace && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Marketplace
              </label>
              <select
                value={marketplace}
                onChange={(e) => setMarketplace(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select marketplace...</option>
                {MARKETPLACES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* File drop zone */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              CSV File
            </label>
            <div
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => inputRef.current?.click()}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {file ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to select a CSV file
                  </p>
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!file || !fileType || uploading}
            className="w-full"
          >
            {uploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Upload & Import"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
