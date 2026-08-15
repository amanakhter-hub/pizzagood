import { requireAdmin } from "@/lib/session";
import { AdminDashboard } from "@/components/AdminDashboard";

export default async function AdminPage() {
  await requireAdmin();
  return <AdminDashboard />;
}
