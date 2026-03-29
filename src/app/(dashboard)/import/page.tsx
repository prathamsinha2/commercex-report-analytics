import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmailSyncTab } from "./email-sync-tab";
import { UploadTab } from "./upload-tab";
import { HistoryTab } from "./history-tab";
import { FileDown } from "lucide-react";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div className="animate-fade-up flex items-start gap-4">
        <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/10 shrink-0">
          <FileDown className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Import Data</h1>
          <p className="text-sm text-muted-foreground/70 mt-0.5">
            Sync emails or upload CSV files manually
          </p>
        </div>
      </div>

      <Tabs defaultValue="emails">
        <TabsList>
          <TabsTrigger value="emails">Sync Emails</TabsTrigger>
          <TabsTrigger value="upload">Upload CSV</TabsTrigger>
          <TabsTrigger value="history">Import History</TabsTrigger>
        </TabsList>

        <TabsContent value="emails" className="mt-4">
          <EmailSyncTab />
        </TabsContent>

        <TabsContent value="upload" className="mt-4">
          <UploadTab />
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <HistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
