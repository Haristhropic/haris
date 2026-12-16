import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/server/auth";
import {listNotes, listMedia} from "@/lib/server/db";
import PageHead from "@/components/admin/PageHead";
import NotesEditor from "@/components/admin/NotesEditor";

export const dynamic = "force-dynamic";

export default async function AdminNotesPage() {
  if (!(await isAdmin())) redirect("/admin");
  const [notes, media] = await Promise.all([listNotes(), listMedia()]);
  return (
    <>
      <PageHead eyebrow="Konten" title="Certificates" sub="Sertifikat: nama, penerbit, skill, gambar dokumen dan detail." />
      <NotesEditor initial={notes} media={media} />
    </>
  );
}
