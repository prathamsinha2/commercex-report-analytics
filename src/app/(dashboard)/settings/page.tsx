import { UserManagement } from "./user-management";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage users and application settings
        </p>
      </div>

      <UserManagement />
    </div>
  );
}
