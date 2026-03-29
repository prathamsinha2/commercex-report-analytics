import { redirect } from "next/navigation";

// TODO: Remove this redirect and restore the Dashboard page once other reports are activated
export default function DashboardPage() {
  redirect("/reports/bcbr");
}
