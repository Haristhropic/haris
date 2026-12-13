import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/admin-guard";
import {listMessages} from "@/lib/db";
import PageHead from "@/components/admin/PageHead";
import MessagesInbox from "@/components/admin/MessagesInbox";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  if (!(await isAdmin())) redirect("/admin");
  const messages = await listMessages();
  const unread = messages.filter((m) => !m.read).length;
  return (
    <>
      <PageHead eyebrow="Kotak masuk" title="Pesan" sub={unread ? `${unread} pesan belum dibaca dari ${messages.length} total.` : `Semua ${messages.length} pesan sudah dibaca.`} />
      <MessagesInbox initial={messages} />
    </>
  );
}
