import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/server/auth";
import {listMessages} from "@/lib/server/db";
import PageHead from "@/components/admin/PageHead";
import MessagesInbox from "@/components/admin/MessagesInbox";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  if (!(await isAdmin())) redirect("/admin");
  const messages = await listMessages();
  const unread = messages.filter((m) => !m.read).length;
  const sub = messages.length === 0
    ? "Belum ada pesan masuk."
    : unread
      ? `${unread} pesan belum dibaca dari ${messages.length} total.`
      : `Semua ${messages.length} pesan sudah dibaca.`;
  return (
    <>
      <PageHead eyebrow="Kotak masuk" title="Pesan" sub={sub} />
      <MessagesInbox initial={messages} />
    </>
  );
}
