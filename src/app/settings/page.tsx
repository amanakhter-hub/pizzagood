import { requireAuth } from "@/lib/session";
import { SettingsForm, SettingsNav } from "@/components/SettingsForm";

export default async function SettingsPage() {
  const user = await requireAuth();

  return (
    <div className="min-h-screen">
      <SettingsNav />
      <main className="max-w-2xl mx-auto px-6 py-8">
        <SettingsForm
          agentStatus={user.agentInstance?.status || "none"}
          hasApiKey={user.apiKeys.length > 0}
        />
      </main>
    </div>
  );
}
