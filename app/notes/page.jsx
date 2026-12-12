import NotesArchive from "@/components/NotesArchive";

export const metadata = {title: "Field Notes — On Building Websites, Stores & Apps"};

export default function NotesPage() {
  return (
    <>
      <section className="page-head">
        <p className="meta-s">Field notes</p>
        <h1 className="notes-h1">How real projects<br />get built.</h1>
        <p className="page-lead notes-lead">The decisions behind the interface, the engineering underneath, and what each project taught me — written from the work itself.</p>
      </section>
      <NotesArchive />
    </>
  );
}
