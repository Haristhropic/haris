import NotesArchive from "@/components/site/NotesArchive";
import {getNotes} from "@/lib/server/content";

export const metadata = {title: "Field Notes — On Building Websites, Stores & Apps"};
export const revalidate = 60;

export default async function NotesPage() {
  const notes = await getNotes();
  return (
    <>
      <section className="page-head">
        <p className="meta-s">Field notes</p>
        <h1 className="notes-h1">How real projects<br />get built.</h1>
        <p className="page-lead notes-lead">Notes on cloud architecture, DevOps pipelines, security and running web apps in production, written from real projects.</p>
      </section>
      <NotesArchive notes={notes} />
    </>
  );
}
