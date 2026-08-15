import { requireActiveSubscription } from "@/lib/session";
import { ChatPanel } from "@/components/chat/ChatPanel";

export default async function ChatPage() {
  await requireActiveSubscription();
  return <ChatPanel />;
}
