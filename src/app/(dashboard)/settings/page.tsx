import { UserManagement } from "./user-management";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="animate-fade-up flex items-start gap-4">
        <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/10 shrink-0">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground/70 mt-0.5">
            Manage users and application settings
          </p>
        </div>
      </div>

      <UserManagement />
    </div>
  );
}
