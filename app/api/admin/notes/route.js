import {NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin-guard";
import {listNotes, upsertNote, deleteNote} from "@/lib/db";

const CATEGORIES = ["websites", "stores", "platforms", "personal", "apps"];
const slugOk = (s) => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({notes: await listNotes()});
}

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const n = await req.json().catch(() => null);
  if (!n || !slugOk(n.slug) || !n.title?.trim()) {
    return NextResponse.json({error: "Slug dan judul wajib diisi (slug: huruf kecil, angka, tanda hubung)."}, {status: 400});
  }
  if (!CATEGORIES.includes(n.category)) {
    return NextResponse.json({error: "Kategori tidak valid."}, {status: 400});
  }
  if (String(n.body || "").length > 120_000) {
    return NextResponse.json({error: "Isi catatan terlalu panjang."}, {status: 400});
  }
  const row = await upsertNote({...n, title: n.title.trim()});
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true, slug: row.slug});
}

export async function DELETE(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) return NextResponse.json({error: "Parameter slug wajib."}, {status: 400});
  await deleteNote(slug);
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true});
}
