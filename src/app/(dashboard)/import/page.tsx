import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmailSyncTab } from "./email-sync-tab";
import { UploadTab } from "./upload-tab";
import { HistoryTab } from "./history-tab";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Import Data</h1>
        <p className="text-sm text-muted-foreground">
          Sync emails or upload CSV files manually
        </p>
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
